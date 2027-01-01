// ==== hld.lb ====
MORE({id:"hld.lb",
wk:{t:"Why does the broken server get the most visitors?",
h:`<p>A site has 4 servers: A, B, C and D. Every 10 ms a new request arrives. A healthy server needs 80 ms to build a page, and it can work on several pages at the same time.</p>
<p>Now D loses its connection to the database. It still runs, and when the load balancer asks for <code>/health</code>, D still says that all is well. But every real request gets an error from D, after only 1 ms. How many of the next 80 requests fail?</p>`,
steps:[
["1. The obvious way: take turns", `<p>Round robin sends the requests to A, B, C, D, A, B, C, D and so on. Every fourth one goes to D, so 20 of the 80 fail. That's a quarter, just as D is a quarter of the servers.</p>
<p>Round robin is blind. It doesn't see which server is busy, and it doesn't see which one is broken. Least connections does see which server is busy. So is it better here?</p>`],
["2. What to carry along: the open requests", `<p>For least connections, the load balancer keeps one number for each server: how many requests are <b>open</b> there. Open means sent, but not answered yet. A new request goes to the server with the smallest number. If several are equal, the first one in the alphabet gets it.</p>
<p>That's a good rule while every server does real work: a small number then means "I have time". But D has a small number for another reason: it gives up after 1 ms.</p>`],
["3. Trace it", `<p>The columns A to D show how many requests are open there when the next one arrives.</p>
<table class="trace"><tr><th>no.</th><th>A</th><th>B</th><th>C</th><th>D</th><th>goes to</th><th>answer</th></tr>
<tr><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>A</td><td>page</td></tr>
<tr><td>2</td><td>1</td><td>0</td><td>0</td><td>0</td><td>B</td><td>page</td></tr>
<tr><td>3</td><td>1</td><td>1</td><td>0</td><td>0</td><td>C</td><td>page</td></tr>
<tr><td>4</td><td>1</td><td>1</td><td>1</td><td>0</td><td>D</td><td><b>error</b></td></tr>
<tr><td>5</td><td>1</td><td>1</td><td>1</td><td>0</td><td>D</td><td><b>error</b></td></tr>
<tr><td>6</td><td>1</td><td>1</td><td>1</td><td>0</td><td>D</td><td><b>error</b></td></tr>
<tr><td>7</td><td>1</td><td>1</td><td>1</td><td>0</td><td>D</td><td><b>error</b></td></tr>
<tr><td>8</td><td>1</td><td>1</td><td>1</td><td>0</td><td>D</td><td><b>error</b></td></tr>
<tr><td>9</td><td>0</td><td>1</td><td>1</td><td>0</td><td>A</td><td>page</td></tr>
<tr><td>10</td><td>1</td><td>0</td><td>1</td><td>0</td><td>B</td><td>page</td></tr>
<tr><td>11</td><td>1</td><td>1</td><td>0</td><td>0</td><td>C</td><td>page</td></tr>
<tr><td>12</td><td>1</td><td>1</td><td>1</td><td>0</td><td>D</td><td><b>error</b></td></tr></table>
<p>At number 4, A, B and C are each working on a page. D has nothing to do, so it gets the request. 10 ms later it has nothing to do again, and gets the next one. A isn't finished until number 9 arrives.</p>
<p>In 80 ms, 8 requests arrive. A, B and C get one each, and the other 5 go to D. So in 80 requests there are 50 errors, not 20. <b>To least connections, the broken server looks like the fastest one.</b></p>`],
["4. The repair: count the errors as well", `<p>A layer 7 load balancer can read every answer. So let it keep a second number for each server: how many errors came from there <b>in a row</b>. A good page sets it back to 0. After 3 errors in a row, the server gets no more requests.</p>
<p>D gets the requests 4, 5 and 6. Then it's out, and A, B and C share the rest: 3 errors instead of 50. This is called a <b>passive health check</b>. Nobody asks the server anything: the load balancer only watches the real requests. Many load balancers can do this, but often you have to switch it on.</p>
<p>A better <code>/health</code>, one that also asks the database, would find this failure too. But a check rarely tests everything that a real page needs.</p>`],
["5. The code", `<pre><code class="py">def errors(n, takes, limit=float("inf")):
    ends = {s: [] for s in takes}        # when its requests end
    bad = dict.fromkeys(takes, 0)        # errors in a row
    total = 0
    for now in range(0, 10 * n, 10):     # a request every 10 ms
        open_now = {s: sum(t &gt; now for t in ends[s])
                    for s in takes if bad[s] &lt; limit}
        s = min(open_now, key=open_now.get)  # least connections
        ends[s].append(now + takes[s])
        if s == "D":                     # D gives only errors
            bad[s] += 1
            total += 1
        else:
            bad[s] = 0
    return total

times = {"A": 80, "B": 80, "C": 80, "D": 1}   # in ms
errors(80, times), errors(80, times, limit=3)  # -&gt; (50, 3)</code></pre>
<p>A request is still open if it ends later than <code>now</code>. A server that has reached the limit isn't in <code>open_now</code>, so <code>min</code> can't choose it.</p>`],
["6. Is least connections a bad rule, then?", `<p>No. It depends on <b>how</b> a server fails. Change the time of D in <code>times</code>, and count the errors in 80 requests again, without a limit:</p>
<table class="trace"><tr><th>D's error comes after</th><th>round robin</th><th>least connections</th></tr>
<tr><td>1 ms</td><td>20</td><td>50</td></tr>
<tr><td>80 ms</td><td>20</td><td>20</td></tr>
<tr><td>1,000 ms</td><td>20</td><td>2</td></tr></table>
<p>If D hangs and answers late, its requests stay open, and it gets hardly any new ones. So least connections protects you from a <b>slow</b> server, but not from one that <b>fails fast</b>. And the busier the others are, the more requests go to D: if twice as many arrive in the same time, 65 of 80 fail.</p>`],
["7. The cases to test", `<p>The load balancer keeps two small numbers for each server. That costs next to nothing. But think of these cases:</p>
<ul><li><b>The broken server is the first in the alphabet.</b> Then it also wins when several are equal. Without a limit, all 80 requests fail. Many load balancers let equal servers take turns, and then it's 50 again.</li>
<li><b>The error is the visitor's fault</b>, such as a wrong address (404). Don't count it. Otherwise a few wrong links in a row can take out a healthy server.</li>
<li><b>D is repaired.</b> It gets no requests, so it can't show that it's well. After a while, send it a few again as a test.</li>
<li><b>The 3 visitors with an error.</b> Another server could try again for them. That's fine for a page that they only read. But after "Pay now", nobody knows for sure whether the money has moved, and a second try could make them pay twice.</li></ul>
<p>So if you choose least connections in an interview, add: "A server that fails fast would attract requests, so I also count its errors."</p>`]]},
faq:[
["Isn't the load balancer itself too slow for all that traffic?", `<p>Usually not. It does very little with each request: choose a server and pass the request on. Building the page is far more work, so one load balancer can feed many servers. When one isn't enough, you run several, and DNS spreads the visitors over them. You need a second one anyway, in case the first one breaks.</p>`],
["Load balancer, reverse proxy, API gateway: what's the difference?", `<p>They are names for jobs, and one program can do all three. A reverse proxy stands in front of servers and passes requests on, even if there is only one server. A load balancer chooses between several servers of the same kind. An API gateway is a reverse proxy for APIs: it usually also checks who is calling, limits how often they may call, and sends each path to the right service.</p>`],
["What if all servers seem to be broken at the same time?", `<p>This can happen when they all share one database, and the database is slow for a moment. Every server fails its check or gives errors, and nobody is left. Some load balancers then answer with an error. Others send requests to all servers anyway, because it's unlikely that all of them broke in the same moment. A check that asks the database is still useful: it finds the one server that has lost its connection. But find out what yours does in this case, and set an alarm.</p>`],
["Does HTTPS end at the load balancer?", `<p>At layer 7, yes. To read the path or a cookie, it has to decrypt the request. Then it talks to the server over a second connection, which you can encrypt as well. At layer 4 it doesn't have to: it passes the encrypted data on without reading it, and the server decrypts it.</p>`],
["How does my server find out who the visitor is?", `<p>Behind a layer 7 load balancer, the connection comes from the load balancer, so the server sees only that address. The load balancer writes the address of the visitor into a header, usually <code>X-Forwarded-For</code>. But anybody can send such a header. Trust only the entry that your own load balancer has added.</p>`]],
myth:[
["Hashing the visitor's address shares the work fairly", `It sends the same address to the same server, nothing more. A whole office, or many customers of one mobile network, can share a single address. Then they all end up at one server. Hashing a user id is fairer, but one very busy user still stays on one server.`],
["Several addresses in DNS do the same job as a load balancer", `Plain DNS spreads visitors, but it doesn't check whether a server is alive. And many devices remember an old address for a while, so some visitors still end up at the dead server. Big sites use both: DNS leads to a load balancer, and that one checks the servers.`],
["A new server takes over its share immediately", `Only of what is new. A connection that stays open, as in a chat, stays on the server where it began. So the old servers can be full for a long time. And with least connections, the new server gets nearly all new connections at first, because it has none yet. That can be too much for a server that has just started.`]]});
// ==== hld.caching ====
MORE({id:"hld.caching",
wk:{t:"Two people change one price: what does the cache say afterwards?",
h:`<p>A shop keeps its prices in a database, and a copy of each price in the cache. Ana and Ben change the price of the same lamp at almost the same moment: Ana to 12 euros, Ben to 15. Each change has two steps: first the database, then the cache. What can the shop show afterwards?</p>`,
steps:[
["1. The obvious way: write the new price into both", `<p>Ana writes 12 into the database, then 12 into the cache. Ben does the same with 15. If one of them has finished before the other begins, the copy is right. You test it, and it works.</p>
<p>But two programs that run at the same time don't wait for each other. Their steps can mix. So don't ask "does it work?". Ask "does it work in <b>every order</b>?"</p>`],
["2. What to carry along: whose turn it is", `<p>Write an order as four letters. The first time a letter comes, this person writes into the database. The second time, into the cache. So <code>ABBA</code> means:</p>
<ol><li>Ana: 12 into the database.</li><li>Ben: 15 into the database.</li><li>Ben: 15 into the cache.</li><li>Ana: 12 into the cache. Her second step comes late.</li></ol>
<p>Now the database says 15, but the shop shows 12. There are only six such orders, so try them all.</p>`],
["3. Trace all six orders", `<table class="trace"><tr><th>order</th><th>database</th><th>cache</th><th>result</th></tr>
<tr><td>AABB</td><td>15</td><td>15</td><td>right</td></tr><tr><td>ABAB</td><td>15</td><td>15</td><td>right</td></tr>
<tr><td>ABBA</td><td>15</td><td>12</td><td><b>wrong</b></td></tr><tr><td>BAAB</td><td>12</td><td>15</td><td><b>wrong</b></td></tr>
<tr><td>BABA</td><td>12</td><td>12</td><td>right</td></tr><tr><td>BBAA</td><td>12</td><td>12</td><td>right</td></tr></table>
<p>Two of the six go wrong. The shop then shows the wrong price until the entry expires. Without a TTL, it can stay wrong until somebody changes the price again. You'll hardly notice this in a test, because it needs two changes in the same moment.</p>`],
["4. Delete instead of writing", `<p>Change only the second step: don't write the new price into the cache, <b>delete</b> the entry. Then it doesn't matter who comes last. After two deletes the cache is just as empty as after one, and the next reader fetches the right price from the database.</p>
<pre><code class="py">from itertools import permutations

def wrong_orders(second_step):
    price, wrong = {"A": 12, "B": 15}, 0
    for order in set(permutations("AABB")):
        database = cache = None
        seen = set()
        for who in order:
            if who not in seen:          # first turn
                database = price[who]
                seen.add(who)
            elif second_step == "write":
                cache = price[who]
            else:
                cache = None             # delete the entry
        if cache not in (None, database):
            wrong += 1
    return wrong

wrong_orders("write"), wrong_orders("delete")  # -&gt; (2, 0)</code></pre>`],
["5. One gap is left: a slow reader", `<p>Now a reader R comes in while a writer W changes the price from 10 to 12. The entry has just expired, so the cache is empty. R first reads the database, then stores in the cache what it has read. W first writes into the database, then deletes the entry.</p>
<table class="trace"><tr><th>order</th><th>database</th><th>cache</th><th>result</th></tr>
<tr><td>RRWW</td><td>12</td><td>empty</td><td>right</td></tr><tr><td>RWRW</td><td>12</td><td>empty</td><td>right</td></tr>
<tr><td>RWWR</td><td>12</td><td>10</td><td><b>wrong</b></td></tr><tr><td>WRRW</td><td>12</td><td>empty</td><td>right</td></tr>
<tr><td>WRWR</td><td>12</td><td>12</td><td>right</td></tr><tr><td>WWRR</td><td>12</td><td>12</td><td>right</td></tr></table>
<p>One order is still wrong: R reads the old price, W does both its steps, and only then does R store what it has read. That's rare, because R has to be slower than the whole change. A TTL makes sure that even this mistake ends.</p>`],
["6. The cost, and the cases to test", `<p>A delete costs one slow read, because the next reader has to go to the database. If very many people look at the lamp, let one of them fetch the price while the others wait.</p>
<p>Then test a crash between the two steps. The database has the new price, and nobody deletes the old copy. If nobody changes the price again, only the TTL ends the mistake. That's why you want both: delete at every change, and a TTL for the day when the delete doesn't happen.</p>`]]},
faq:[
["Can I delete the cache entry first, and then write into the database?", `<p>Better not. After the delete, the old price is still in the database for a moment. A reader who comes now finds the cache empty, fetches the old price and stores it again. Try all orders of one reader and one writer, as in the worked example: four of six go wrong instead of one. So write into the database first, then delete.</p>`],
["How do I choose the TTL?", `<p>Ask how long a wrong answer does no harm. For a price, that's perhaps a minute. For a list of countries, a day. For a busy entry, even a few seconds help a lot: with 1,000 reads a second and a TTL of 10 seconds, only one read in 10,000 has to go to the database.</p>`],
["Is a hit rate of 90% good?", `<p>Look at the misses, because they are what the database feels. At 90%, 10 of 100 reads go to the database. At 95%, only 5 do. The two hit rates look almost the same, but the database has half the work. Whether 90% is good depends on one thing: can your database easily answer the rest?</p>`],
["What happens when the cache breaks?", `<p>All reads go to the database. If 95% of them were hits before, the database suddenly gets 20 times as many, and usually it isn't built for that. So run a second copy of the cache that can take over. And let only as many requests through to the database as it can bear, even if some people then see an error.</p>`],
["A dict in my program, or a shared cache such as Redis?", `<p>A dict in the memory of the app server is the fastest: there's no network in between. But ten servers have at least ten copies, which can disagree, and a restart empties them. A shared cache costs a short trip over the network. In return, all servers see the same entry, and one delete is enough. For a few very busy keys, people use both.</p>`]],
myth:[
["A cache always makes things faster", `A miss is slower than before: first you look into the cache, and then you go to the database anyway. Say the cache takes 1 ms and the database 20. With a hit rate of 5%, you gain nothing on average. A cache pays off when many people ask for the same things.`],
["When the TTL is over, the cache fetches the new value itself", `With cache-aside, nothing is fetched at that moment. The entry only stops being valid. The next reader misses, goes to the database and stores the new value. If nobody asks, nobody fetches it.`],
["With a TTL of one hour, an entry stays for one hour", `That's the longest it can stay, not a promise. When the memory is full, the cache removes entries earlier (eviction), and after a restart it can be empty. So never keep something only in the cache if you can't get it back.`],
["LRU removes the oldest entry", `It removes the entry that nobody has <i>used</i> for the longest time. An entry that came first but was read a second ago stays. Removing the oldest one is a different rule: FIFO, first in, first out.`]]});
// ==== hld.cdn ====
MORE({id:"hld.cdn",
wk:{t:"One article, five addresses: why does the edge miss so often?",
h:`<p>A news site shares one article in many places. To count where its readers come from, it gives each link its own ending, such as <code>?from=mail</code>. The page stays the same. But the article also exists in French, with <code>?lang=fr</code>. Six requests arrive at the same edge:</p>
<ol><li><code>/news/42?from=mail</code></li><li><code>/news/42?from=chat</code></li><li><code>/news/42?from=mail</code></li><li><code>/news/42?lang=fr&amp;from=mail</code></li><li><code>/news/42?from=chat&amp;lang=fr</code></li><li><code>/news/42</code></li></ol>
<p>How often does the edge have to ask your server, the origin?</p>`,
steps:[
["1. The obvious way: the whole address is the key", `<p>An edge keeps each answer under a <b>cache key</b>. If it finds the key, and the copy isn't too old, that's a hit. If not, that's a miss, and it asks the origin. Many CDNs take the whole address (the URL) as the key, with everything after the question mark, unless you tell them something else.</p>
<p>So <code>?from=mail</code> and <code>?from=chat</code> are two different things for the edge, although the page is the same. The six requests have five different addresses, and only request 3 is a hit. In the end the edge holds five copies of two pages, and your server has done the same work again and again.</p>`],
["2. The opposite: only the path is the key", `<p>So ignore everything after the question mark. The key is <code>/news/42</code>, six times, and only the first request is a miss. But look at requests 4 and 5. Two people asked for French and got the English page, because that one was stored first.</p>
<p>A miss only costs time. A wrong page is a mistake. So a key can be too long, and it can be too short.</p>`],
["3. What to carry along: one question", `<p>Ask about each part of the address: <b>would the server send something else if this part were different?</b></p>
<ul><li><code>from</code>: no. Leave it out of the key.</li><li><code>lang</code>: yes. It belongs in the key.</li></ul>
<p>Then sort the parts that are left. Otherwise <code>?lang=fr&amp;size=big</code> and <code>?size=big&amp;lang=fr</code> would be two keys for one page.</p>`],
["4. Trace all three keys", `<table class="trace"><tr><th>request</th><th>whole address</th><th>path only</th><th>path and lang</th></tr>
<tr><td>1</td><td>miss</td><td>miss</td><td>miss</td></tr><tr><td>2</td><td>miss</td><td>hit</td><td>hit</td></tr>
<tr><td>3</td><td>hit</td><td>hit</td><td>hit</td></tr><tr><td>4</td><td>miss</td><td><b>wrong</b></td><td>miss</td></tr>
<tr><td>5</td><td>miss</td><td><b>wrong</b></td><td>hit</td></tr><tr><td>6</td><td>miss</td><td>hit</td><td>hit</td></tr>
<tr><td>good hits</td><td>1</td><td>3</td><td>4</td></tr></table>
<p>The last key has the most good hits and not one wrong answer. There are two pages, so there are two misses. It can't be better than that.</p>`],
["5. The code", `<pre><code class="py">from urllib.parse import parse_qsl, urlsplit

def cache_key(address, keep=("lang",)):
    url = urlsplit(address)
    parts = [p for p in parse_qsl(url.query) if p[0] in keep]
    return url.path, tuple(sorted(parts))

def hits(addresses, key):
    stored, count = set(), 0
    for a in addresses:
        if key(a) in stored:
            count += 1
        stored.add(key(a))
    return count

six = ["/news/42" + end for end in (
    "?from=mail", "?from=chat", "?from=mail",
    "?lang=fr&amp;from=mail", "?from=chat&amp;lang=fr", "")]
hits(six, str), hits(six, cache_key)  # -&gt; (1, 4)</code></pre>
<p>The key of request 5 is <code>("/news/42", (("lang", "fr"),))</code>. With <code>str</code> the address stays as it is: that's the first way.</p>
<p>But don't trust the number of hits alone. With only the path as the key, <code>hits</code> gives 5, more than any other key, and two of the five are the wrong page.</p>`],
["6. What it brings, and the cases to test", `<p>Real links are often worse than these six: some carry a different number for every reader. Then hardly any address comes twice. With the whole address as the key, the edge has almost no hits, and your server has to build nearly every page.</p>
<p>Test <code>/news/42?page=2</code>. The function leaves <code>page</code> out, because it isn't in the list. For the edge, page 1 and page 2 are now the same, and people get whichever was stored first. So whoever adds a parameter that changes the page must add it to the list as well. And a page made for one person gets no key at all: an edge must not store it.</p>`]]},
faq:[
["If the edge answers, how do I still count my visitors?", `<p>Your server doesn't see the requests that an edge answers. So count somewhere else. Most CDNs can give you logs with the full address of every request. Or a small script in the page reports each visit. Both still see <code>from=mail</code>, even if it isn't in the cache key.</p>`],
["What's the difference between <code>no-cache</code> and <code>no-store</code>?", `<p><code>no-store</code> means: don't keep this at all. Use it for private data. <code>no-cache</code> sounds the same, but it means: you may keep it, but ask the server before you use it again. If nothing has changed, the server only sends a short "not modified" (304), without the content. That fits <code>index.html</code>: always up to date, and still quick.</p>`],
["A CDN or Redis: aren't both just caches?", `<p>Yes, but in different places and for different things. A CDN is close to the visitor. It keeps complete answers, such as a picture or a page, that are the same for many people. Redis is close to your app servers. It keeps the pieces from which they build an answer, even for a single person. Many sites use both, one behind the other.</p>`],
["Does a small site need a CDN?", `<p>Ask where your visitors are and what they load. If they live near your server and the pages are light, you'll hardly notice a difference. It's worth it when people far away load pictures or videos, or when one link in the news can bring thousands of visitors at the same time. It has a price too: one more place where an old copy can hide when you look for a mistake.</p>`],
["How can I see whether an answer came from the CDN?", `<p>Look at its headers, in the network tab of your browser or with <code>curl -I</code> and the address. Many CDNs add a line with <code>HIT</code> or <code>MISS</code>. And the header <code>Age</code> says how many seconds old the copy is. Load the same address twice: if <code>Age</code> grows, you are looking at a stored copy.</p>`]],
myth:[
["A purge removes the old file everywhere", `It only empties the edges. The copies in your visitors' browsers stay until their <code>max-age</code> is over, and you can't reach them. So give a file with a fixed name a short <code>max-age</code>. Only a file whose name changes with its content gets a long one.`],
["With HTTPS, the CDN can't read what it delivers", `It can. The visitor's encrypted connection ends at the edge, because the edge must read the request to find the right copy. Then it opens a second connection to your server. So you have to trust the company that runs your CDN.`],
["Only pictures and videos belong on a CDN", `Everything does that is the same for many people, even if it changes all the time. Let the edges keep the score of a football match for one second. However many people ask, your server then gets only about one request a second from each edge.`],
["<code>max-age=600</code> means ten minutes from the moment I get the file", `By the HTTP standard, the time runs from the moment when your server sent the file, or last confirmed it. If the copy has been at the edge for eight minutes, the browser may use it for only two more. The header <code>Age</code> tells the browser how much of the time is already gone.`]]});
// ==== hld.sqlnosql ====
MORE({id:"hld.sqlnosql",
wk:{t:"Two questions about the same orders, and only one of them scales",
h:`<p>An online shop keeps its orders in a key-value store on 4 machines, "because that scales". There are eight orders so far, each with a customer (c) and a product (p):</p>
<p><code>c1&nbsp;p3</code>, <code>c2&nbsp;p5</code>, <code>c3&nbsp;p3</code>, <code>c4&nbsp;p8</code>, <code>c5&nbsp;p2</code>, <code>c6&nbsp;p3</code>, <code>c7&nbsp;p5</code>, <code>c7&nbsp;p3</code></p>
<p>Two questions come in all day long:</p>
<ol><li>What has customer c7 ordered?</li><li>Who has ordered product p3?</li></ol>
<p>What does each of them cost?</p>`,
steps:[
["1. The obvious way: one key, the customer", `<p>The key decides which machine an order goes to. Here the rule is: divide the number by 4, and what is left over is the machine. Real stores work it out from the key in a similar way.</p>
<table class="trace"><tr><th>machine</th><th>orders, by customer</th></tr>
<tr><td>0</td><td>c4 p8</td></tr><tr><td>1</td><td>c1 p3, c5 p2</td></tr>
<tr><td>2</td><td>c2 p5, c6 p3</td></tr><tr><td>3</td><td>c3 p3, c7 p5, c7 p3</td></tr></table>
<p>Question 1 is easy. 7 divided by 4 leaves 3, so you ask machine 3 and read the two orders of c7. The other machines have nothing to do. That's what "it scales" means: twice as many machines can answer twice as many questions like this one, if the customers are spread evenly.</p>`],
["2. The second question has no key", `<p>Question 2 doesn't say which customer. So you can't work out the machine. You have to ask all four, and each one reads all its orders: together 8 orders for 4 results. In a shop with 8 million orders, that's 8 million.</p>
<p>More machines can share this work, but there is just as much of it, and every question of this kind keeps all of them busy.</p>`],
["3. What to carry along: one copy for each question", `<p>With such a store, you write down the questions first. Then each question gets its own copy of the data, stored by what the question knows. Question 2 knows the product. So store every order a second time, by product:</p>
<table class="trace"><tr><th>machine</th><th>orders, by product</th></tr>
<tr><td>0</td><td>p8 c4</td></tr><tr><td>1</td><td>p5 c2, p5 c7</td></tr>
<tr><td>2</td><td>p2 c5</td></tr><tr><td>3</td><td>p3 c1, p3 c3, p3 c6, p3 c7</td></tr></table>
<p>Now everybody who has ordered p3 is on machine 3.</p>`],
["4. Trace the cost", `<table class="trace"><tr><th>request</th><th>one copy</th><th>two copies</th></tr>
<tr><td>question 1</td><td>1 machine, 2 orders</td><td>1 machine, 2 orders</td></tr>
<tr><td>question 2</td><td>4 machines, 8 orders</td><td>1 machine, 4 orders</td></tr>
<tr><td>new order</td><td>1 write</td><td>2 writes</td></tr></table>
<p>Now both questions read only what they return, however big the shop gets. You pay when an order comes in: it has to be written twice. And keep an eye on machine 3. If everybody orders p3, this one machine gets all the work (a hot key).</p>`],
["5. The code", `<pre><code class="py">def save(store, key, order):
    machine = store[key % len(store)]
    machine.setdefault(key, []).append(order)

def by_key(store, key):            # machines asked, orders read
    return 1, len(store[key % len(store)].get(key, []))

def by_search(store):              # no key: ask all, read all
    read = sum(len(o) for m in store for o in m.values())
    return len(store), read

customers, products = [{}, {}, {}, {}], [{}, {}, {}, {}]
for c, p in [(1, 3), (2, 5), (3, 3), (4, 8),
             (5, 2), (6, 3), (7, 5), (7, 3)]:
    save(customers, c, (c, p))
    save(products, p, (c, p))      # the second copy

by_search(customers), by_key(products, 3)  # -&gt; ((4, 8), (1, 4))</code></pre>
<p>That's question 2, first with one copy and then with two.</p>`],
["6. The cases to test, and what SQL does differently", `<p>Test a crash between the two <code>save</code> lines. One copy has the order, the other one doesn't, and the two answers contradict each other. (Some stores can write the second copy for you, such as DynamoDB with a global secondary index. That copy is then usually a moment behind.) And test a new question: what sold best in May? It needs a third copy, or it reads everything.</p>
<p>A relational database has one table, and an index for each question:</p>
<pre><code>CREATE INDEX by_customer ON orders (customer);
CREATE INDEX by_product ON orders (product);</code></pre>
<p>An index is an extra list too, but the database looks after it: the order and its indexes change together, or not at all. And a new question is only a new query, although it can be slow until you add an index for it. The price: all writes usually go through one machine. So begin with SQL. Take the other way when one machine can't keep up, and when the questions are few and fixed.</p>`]]},
faq:[
["What does NoSQL actually mean?", `<p>Today people read it as "not only SQL". It's a name for very different databases that have one thing in common: they aren't relational. So "we use NoSQL" says as little as "we don't travel by car". In an interview, name the kind that you mean: key-value, document, wide-column or graph.</p>`],
["What's the difference between a key-value store and a document store?", `<p>In a plain key-value store, the value is a closed box. You put it in and take it out by its key, and the store doesn't look inside. A document store does look inside. You can search by a field, put an index on it, or change only that field. If you always fetch things by their id, a key-value store is enough.</p>`],
["Is a wide-column store the same as a columnar database?", `<p>No, only the names are alike. A wide-column store such as Cassandra spreads the keys over many machines, so it can take very many writes. And it keeps the rows of one key together, which is good for "the last 20 messages of this chat". A columnar database such as ClickHouse keeps all values of one column together. That's good for adding up one column over millions of rows. The first is made for running an app, the second for reports.</p>`],
["Is Redis a database or a cache?", `<p>It can be both. It's a key-value store that keeps everything in memory. It can save to disk as well, but with its default settings it does so only from time to time, so a crash can cost you the newest changes. For a cache that's fine. Orders and payments belong in a database that has saved each change before it says "done".</p>`],
["May I answer \"I'd start with PostgreSQL\"?", `<p>Yes, if you add the reason and the limit. For example: "Orders and payments belong together, and we'll ask many different questions. 500 writes a second are fine for one primary. If we get near its limit, I'd move the click log out first, because it's written all the time and only read by user and day." This says more than the name of a product.</p>`]],
myth:[
["NoSQL is faster than SQL", `To fetch one row by its key, both usually need only a few milliseconds or less, because the key leads straight to it. A key-value store wins when there are more requests than one machine can take. It loses when it has to search through everything.`],
["Without a schema, I don't have to think about the shape of my data", `Then your code has to know it. Old documents keep their old shape until somebody changes them, so every program that reads them must understand both. Most SQL databases refuse a row that doesn't fit. A document store takes it, unless you switch such checks on.`],
["NoSQL databases have no transactions", `Several do. DynamoDB and MongoDB, for example, can change several entries together or not at all. But that costs extra, and both set limits, for example to the size or the time of a transaction. If nearly every request needs one, a relational database fits better.`],
["Joins are slow, so avoid them", `A join that finds a few rows through an index is quick. It gets slow when it has to read millions of rows, or when the index is missing. Copying the data instead has a price as well: every copy must be kept right.`]]});
// ==== hld.typeahead ====
MORE({id:"hld.typeahead",
wk:{t:"The lights go out. When does the search box know?",
h:`<p>A town has a website with a search box. Its suggestions were worked out last night, from the searches of the last 7 days. For everything that begins with <code>po</code>, the list says: post office 1,680 searches, pool opening hours 840, pottery class 336. The box shows the best two.</p>
<p>At 18:40 the power fails in half the town. Last week, nobody searched for <code>power cut</code>. Now more and more people do, on their phones. How soon can the box suggest it?</p>`,
steps:[
["1. The obvious way: work out all lists again", `<p>The lists are from last night, so run last night's job again, right now. It reads all searches of a whole week and finds the best suggestions for every beginning: for p, for po, for pos and so on. Say that takes 40 minutes. Then the new lists are ready at 19:20, and perhaps the light is back by then.</p>
<p>Running the job all day long doesn't help. The box would always be at least 40 minutes behind, and nearly everything the job works out would be the same as before.</p>`],
["2. What to carry along: the last ten minutes", `<p>Leave the big lists alone. Put a <b>small list</b> next to them (a trending layer): who searched for what in the last ten minutes. A new search goes in at once, and after ten minutes it drops out again. So this list stays small, and it is always up to date.</p>
<p>For every letter that somebody types, the box asks both. The big list knows what people usually want. The small list knows what is going on right now.</p>`],
["3. Compare only numbers of the same kind", `<p>It is 18:50. In the last ten minutes there were 30 searches for "power cut". Put this 30 next to 1,680, 840 and 336, and it comes last. But those are the searches of a week, and the 30 are from ten minutes. So turn both into <b>searches per hour</b>. A week has 7 × 24 = 168 hours: divide by 168. Ten minutes are a sixth of an hour: multiply by 6.</p>
<table class="trace"><tr><th>search</th><th>7 days</th><th>per hour</th><th>10 min</th><th>per hour</th></tr>
<tr><td>post office</td><td>1,680</td><td>10</td><td>2</td><td>12</td></tr>
<tr><td>pool opening hours</td><td>840</td><td>5</td><td>0</td><td>0</td></tr>
<tr><td>pottery class</td><td>336</td><td>2</td><td>0</td><td>0</td></tr>
<tr><td>power cut</td><td>0</td><td>0</td><td>30</td><td>180</td></tr>
<tr><td>pony rides</td><td>0</td><td>0</td><td>4</td><td>24</td></tr></table>
<p>A suggestion has earned its place if it is always popular, or if it is popular now. So give each one the <b>larger</b> of its two numbers. (You could also add the two, with a weight for each. What matters is that they have the same unit.) The power cut is first, with 180. But second is "pony rides", with 24. Why ponies?</p>`],
["4. One person must not decide for the whole town", `<p>All four searches for "pony rides" came from Lea. She found nothing and tried again and again. In a small list every single search weighs a lot, so Lea has pushed the post office out of the box, for everybody. Somebody could also do this on purpose, to advertise a shop.</p>
<p>So add two rules. In these ten minutes, <b>count each person only once</b>. And let a query count only when at least <b>five different people</b> have searched for it. Then the ponies are gone. The post office has only 2 people in the small list, so it keeps its usual 10 per hour, and that is enough for second place.</p>`],
["5. Minute by minute", `<p>At 19:10 the light comes back. From then on, nobody searches for "power cut" any more:</p>
<table class="trace"><tr><th>time</th><th>people in the last 10 minutes</th><th>per hour</th><th>the box shows</th></tr>
<tr><td>18:42</td><td>2</td><td>too few</td><td>post office, pool opening hours</td></tr>
<tr><td>18:43</td><td>4</td><td>too few</td><td>post office, pool opening hours</td></tr>
<tr><td>18:44</td><td>7</td><td>42</td><td>power cut, post office</td></tr>
<tr><td>18:50</td><td>30</td><td>180</td><td>power cut, post office</td></tr>
<tr><td>19:10</td><td>40</td><td>240</td><td>power cut, post office</td></tr>
<tr><td>19:18</td><td>8</td><td>48</td><td>power cut, post office</td></tr>
<tr><td>19:19</td><td>4</td><td>too few</td><td>post office, pool opening hours</td></tr></table>
<p>Four minutes after the light went out, the box knows it. Nobody had to tell it, and no big list was built again. Nine minutes after the light is back, the suggestion disappears by itself.</p>`],
["6. The code", `<pre><code class="py">WEEK, WINDOW, MIN_PEOPLE = 7 * 24, 10, 5      # hours, minutes, people
usual = {"po": {"post office": 1680, "pool opening hours": 840,
                "pottery class": 336}}        # searches in 7 days

def suggest(prefix, recent, now, show=2):
    rate = {q: n / WEEK for q, n in usual.get(prefix, {}).items()}
    people = {}
    for minute, person, query in recent:
        if now - WINDOW &lt; minute &lt;= now and query.startswith(prefix):
            people.setdefault(query, set()).add(person)
    for query, who in people.items():
        if len(who) &gt;= MIN_PEOPLE:
            per_hour = len(who) * 60 / WINDOW
            rate[query] = max(rate.get(query, 0), per_hour)
    return sorted(rate, key=rate.get, reverse=True)[:show]

recent = [(2, "Lea", "pony rides")] * 4       # minutes after 18:40
for m, new in enumerate([1, 1, 2, 3, 3, 4, 4, 4, 4, 4], 1):
    recent += [(m, f"{m}-{i}", "power cut") for i in range(new)]

suggest("po", recent, 4)  # -&gt; ['power cut', 'post office']</code></pre>`],
["7. Cost, and the cases to test", `<p>Each letter costs one look into the big list, one into the small list, and the sorting of a few suggestions. The big job still runs only once a night. The code above goes through the whole small list every time. A big website would let another program do that every few seconds and keep the result ready, one short list for each beginning. And it would put each minute on a pile of its own. Then the oldest pile can be thrown away as a whole.</p>
<p>Test a query that is in both lists: it must appear only once. Test an empty small list: if the small counter fails, the box must work as before, only without the news. And test a bad word. Nobody has checked yet what is new today, so the filter must look at the small list too, not only at the lists of last night.</p>`]]},
faq:[
["Debouncing often waits 150 to 300 ms. How can the list still come within 100 ms?", `<p>It can't: the wait comes on top. With a wait of 300 ms and an answer that takes 100, the list appears after 400. But a short wait saves little. Somebody who types 40 words a minute presses a key about every 300 ms, so with a wait of 100 ms nearly every key still sends a request. So you trade: fewer requests, or a faster list. A cache in the browser helps with both. If it knows the list for these letters already, it needs no request, and so no wait either.</p>`],
["Must it be a trie, or is a plain table enough?", `<p>A table is enough. The key is what was typed, such as "pyt", and the value is the finished list. That is one look-up, it is easy to spread over many machines, and any key-value store can hold it. A trie writes shared beginnings only once, which can save space, but you have to build it and split it up yourself. In an interview, name both and say which one you take. What makes it fast is the same in both: the finished list is already waiting.</p>`],
["A list for every beginning: doesn't that need a gigantic memory?", `<p>Less than it seems. Take 50 million different queries with 20 letters each. That is up to a billion beginnings. But after "how to tie a ti" perhaps only one query is left, and then no list is needed at all. And if the next letter rules out no query, the list stays the same. So you need one list for each fork in the tree, and 50 million queries make fewer than 50 million forks. With ten numbers of 4 bytes in each list, that is 2 GB. The text of the queries is 1 GB. Even with the tree around it, this fits on one server.</p>`],
["The answer for \"pyt\" arrives after the one for \"pyth\". What does the box show?", `<p>Without care, the wrong list: the older answer comes last and replaces the newer one. Nothing guarantees that answers arrive in the order of the questions. So the browser has to compare: does this answer belong to what is in the box right now? If not, it isn't shown. It can still go into the cache, because it is the right one as soon as somebody deletes the "h". Many programs also cancel the old request when they send a new one.</p>`],
["What if somebody types \"pyht\" instead of \"pyth\"?", `<p>Then hardly any query begins like this, and the list is short or empty. Take that as a signal to look up everything that is one mistake away: two letters swapped, one missing, one too many or one wrong. For four letters that is about 230 look-ups, so don't do it after every key. The logs help too. Many people make the same mistake and then correct it. So you can store "pyht" in advance, with the list of "pyth".</p>`]],
myth:[
["The first letter is the hardest one for the servers", `Most queries lie below it, that is true. But its list was worked out in advance, so it costs one look, like any other. And in English there are only 36 first letters and digits, so their finished lists can wait in every browser and in every cache nearby. Most of these requests need never reach your servers.`],
["To get the top 10 of all, I merge the top 10 of each log server", `A query can be in 11th place on every single server. Then it is in none of the lists, and still it can be number one in total. So first bring all counts of the same query to one place and add them up. Only then take the best.`],
["The suggestion with the most clicks is the best one", `It gets many clicks because it is at the top. If these clicks count like typed searches, it tends to stay there, and a better one further down hardly gets a chance. So a search that somebody has typed out should count more than a click on the first suggestion.`],
["Searches in the log have no names on them, so all of them can be shown", `People type names, phone numbers and sometimes even a password into a search box. So a query may become a suggestion only when several different people have searched for it. Then a secret that only one person has typed never shows up there.`]]});
// ==== hld.dropbox ====
MORE({id:"hld.dropbox",
wk:{t:"One small word at the front: how much has to be sent?",
h:`<p>A short story is on a server, cut into pieces of about 10 letters (a space counts as a letter):</p>
<p><code>the cat slept all day and in the evening it went out to catch a mouse</code></p>
<p>Now you add one word near the beginning: the <b>small</b> cat slept. Only pieces that the server doesn't have yet must be sent. How many pieces is that?</p>`,
steps:[
["1. The obvious way: a cut after every 10 letters", `<p>Cut both texts in the same way and compare. In the table, _ stands for a space.</p>
<table class="trace"><tr><th>piece</th><th>before</th><th>after</th></tr>
<tr><td>1</td><td>the_cat_sl</td><td>the_small_</td></tr>
<tr><td>2</td><td>ept_all_da</td><td>cat_slept_</td></tr>
<tr><td>3</td><td>y_and_in_t</td><td>all_day_an</td></tr>
<tr><td>4</td><td>he_evening</td><td>d_in_the_e</td></tr>
<tr><td>5</td><td>_it_went_o</td><td>vening_it_</td></tr>
<tr><td>6</td><td>ut_to_catc</td><td>went_out_t</td></tr>
<tr><td>7</td><td>h_a_mouse</td><td>o_catch_a_</td></tr>
<tr><td>8</td><td></td><td>mouse</td></tr></table>
<p>Not one piece is the same as before, so all 8 new pieces must be sent. You have added 6 letters, and 75 are on their way. The pieces have saved nothing.</p>`],
["2. Why one word breaks everything", `<p>The cuts are at fixed places: after letter 10, 20, 30 and so on. The new word pushes all later letters 6 places to the right. So other letters now lie between the same cuts.</p>
<p>The same happens to a big file. A file of 1,000 MB has 250 pieces of 4 MB. Put one single byte in at the front, and every one of them is new.</p>`],
["3. Cut where the content says so", `<p>If you cut a story after every full stop, a new word changes only its own sentence. The next full stop moves along with its sentence. But a photo or a program has no sentences. So make your own full stops, with a rule that <b>looks only at the content, never at the position</b>. This is called content-defined chunking.</p>
<p>For example this one: take the last three letters as numbers (a = 1, b = 2, …, z = 26, a space = 0) and add them up. If the sum can be divided by 9, cut here. The rule looks strange, but everybody who has these letters finds the same cuts. After "the cat sle", the last three letters are s, l and e: 19 + 12 + 5 = 36, and that is 4 × 9. So there is a cut.</p>`],
["4. Trace the new text", `<table class="trace"><tr><th>piece</th><th>its last three letters</th><th>send?</th></tr>
<tr><td>the_small_cat_sle</td><td>19 + 12 + 5 = 36</td><td>yes</td></tr>
<tr><td>pt_</td><td>16 + 20 + 0 = 36</td><td>no</td></tr>
<tr><td>all_day_and_</td><td>14 + 4 + 0 = 18</td><td>no</td></tr>
<tr><td>in_the_ev</td><td>0 + 5 + 22 = 27</td><td>no</td></tr>
<tr><td>ening_it_went_ou</td><td>0 + 15 + 21 = 36</td><td>no</td></tr>
<tr><td>t_to_c</td><td>15 + 0 + 3 = 18</td><td>no</td></tr>
<tr><td>atch_a</td><td>8 + 0 + 1 = 9</td><td>no</td></tr>
<tr><td>_mouse</td><td>21 + 19 + 5 = 45</td><td>no</td></tr></table>
<p>The old text gives the same pieces, only the first one was "the_cat_sle". Behind the new word, the groups of three letters are soon the same as before. So all later cuts fall between the same letters. Only one piece is sent: 17 letters instead of 75.</p>`],
["5. The code", `<pre><code class="py">import hashlib

def number(ch):                        # a = 1 ... z = 26, a space = 0
    return ord(ch) - 96 if ch != " " else 0

def by_length(text, n=10):
    return [text[i:i + n] for i in range(0, len(text), n)]

def by_content(text):
    out, start = [], 0
    for i in range(2, len(text)):
        if sum(map(number, text[i - 2:i + 1])) % 9 == 0:
            out.append(text[start:i + 1])        # cut after letter i
            start = i + 1
    return [p for p in out + [text[start:]] if p]

def to_send(old, new, cut):
    name = lambda piece: hashlib.sha256(piece.encode()).hexdigest()
    on_server = {name(p) for p in cut(old)}
    return [p for p in cut(new) if name(p) not in on_server]

old = ("the cat slept all day and in the evening "
       "it went out to catch a mouse")
new = old.replace("the cat", "the small cat")
sent = {cut.__name__: len(to_send(old, new, cut))
        for cut in (by_length, by_content)}
sent  # -&gt; {'by_length': 8, 'by_content': 1}</code></pre>`],
["6. What real programs add", `<p>This rule cuts after about every ninth letter. For pieces of about 4 MB, you need a rule that is true only once in about 4 million bytes. But chance also makes some very short pieces and some very long ones. And in a file full of zeros every sum is 0, so there would be a cut after every byte. So there are two limits, for example: never cut before 1 MB, always cut at 8 MB.</p>
<p>Real programs also look at more than three bytes, often at a few dozen, and mix them better than a sum does. To stay fast, they don't start from nothing at every step. The new byte goes in, the oldest one goes out. That is a <b>rolling hash</b>.</p>`],
["7. Cost, and the cases to test", `<p>Cutting goes through the file once, and so does working out the names: O(n). The laptop does that on its own. What you save is the slow part, the sending.</p>
<p>Test a change in the middle, one at the very end, and a word that is taken out. Test a change right in front of a cut: it can remove the cut, or make a new one. In this text, one more letter anywhere makes one to three new pieces, never more. And test a file that hasn't changed: nothing may be sent.</p>`]]},
faq:[
["Fixed pieces or pieces by content: which one do I say in an interview?", `<p>Start with fixed pieces. They are simple, and often they are enough. Photos and films usually don't change any more, a log only gets longer at the end, and many databases overwrite parts of their file in place. In all these cases the old cuts still fit. Then say what breaks them: something is put in or taken out in the middle. For such files, and for backups of many similar files, cuts by content are worth the extra work.</p>`],
["Why 4 MB? Smaller pieces would send even less.", `<p>Yes, but somebody has to keep the list. Take 10 GB of files. In pieces of 4 MB, that is 2,500 names of 32 bytes, so 80 KB. In pieces of 4 KB it is 2.5 million names, so 80 MB, for one person, and the server has to look up each of them. So you trade: big pieces for big files that rarely change, smaller ones where people change a lot. 4 MB is a usual middle way, not a law.</p>`],
["What if two different pieces get the same name?", `<p>Then one file would be damaged, and nobody would notice. With a name of 256 bits this doesn't happen by chance. Even with a billion billion pieces, the risk is smaller than 1 in a billion billion billion billion. But somebody could try it on purpose. For old hash functions such as MD5, people know how to build two different files with the same hash. So take SHA-256.</p>`],
["I delete a file. May the server throw its pieces away?", `<p>Not immediately. The same piece may belong to an older version, to another file, or to somebody else. So from time to time, a job looks for pieces that are in no list any more. Even those are kept for some days. A laptop may be in the middle of an upload: the server has just said "I have this piece already", and the list that needs it comes a moment later. If the piece disappeared in between, the new file would have a hole.</p>`],
["Two people changed the same file. Why doesn't the app mix both changes?", `<p>It sees only bytes, not what they mean. A plain text can be compared line by line, as git does it, and changes that are a few lines apart can be joined. But a photo or a spreadsheet that is mixed from two versions may not even open. So the safe way is to keep both and let a person decide. An online editor, as in the next lesson, can do more: it sees single changes such as "put an x here", not finished files.</p>`]],
myth:[
["My files are in the synced folder, so I have a backup", `Sync copies mistakes too. If you delete a folder, or a virus makes it unreadable, the same soon happens on your other devices. The version history can help, but often it goes back only for a limited time. A backup is a separate copy that doesn't follow along.`],
["A small change always means a small upload", `Not in a compressed file, and a .docx or .xlsx is one. One changed word usually changes most of the compressed bytes behind it, in the same part of the file. So many pieces are new, however cleverly you cut.`],
["The version with the later time is the newer one", `Clocks can be wrong, and a change made offline may arrive days later. What counts is the version that a change started from. If it started from version 7 and the server still has 7, it becomes 8. If the server already has 9, it's a conflict, whatever the clocks say.`],
["Whoever knows the hash of a piece must have the piece", `A hash can be passed on, and lists of hashes leak. Suppose the server says "I have that one already" and puts the piece into your file. Then you can download something that you never had. So some services share pieces only within one account, or you must prove first that you hold the content.`]]});
// ==== hld.docs ====
MORE({id:"hld.docs",
wk:{t:"Two phones without a network change the same word",
h:`<p>Ana and Ben share a note. It says <code>cat</code>. Then both lose the network, Ana on a train and Ben in a lift. Ana makes it <code>carts</code>: she puts an r behind the a, and an s at the end. Ben makes it <code>chat!</code>: he puts an h behind the c, and a ! at the end. Then the network is back. How do both phones get the same text?</p>`,
steps:[
["1. The obvious way: send the position", `<p>Each phone tells the other what it did, and where. The first letter stands at 0. Ana's phone sends "r at 2, s at 4". Ben's phone sends "h at 1, ! at 4". Each one does what it is told:</p>
<table class="trace"><tr><th>after</th><th>Ana's phone</th><th>Ben's phone</th></tr>
<tr><td>own changes</td><td>carts</td><td>chat!</td></tr>
<tr><td>the other's first</td><td>charts</td><td>chrat!</td></tr>
<tr><td>the other's second</td><td>char!ts</td><td>chrast!</td></tr></table>
<p>Both know the same four changes, and still they show different texts. "r at 2" was right for the text that Ana saw. On Ben's phone, the letters had already moved.</p>`],
["2. Names instead of positions", `<p>Give every letter a <b>name that never changes</b>. The old letters are called 1, 2 and 3. A new letter gets a number that is one higher than the highest its phone has seen, and behind it a mark that no other phone has: A for Ana's, B for Ben's. So Ana's new letters are 4A and 5A, and Ben's are 4B and 5B. Even without a network, the two can never give the same name.</p>
<p>A change no longer says where, but <b>behind whom</b>: "r is called 4A and stands behind 2". On every phone, 2 is the letter a, wherever it stands by now.</p>`],
["3. Two letters behind the same one", `<p>One case is still open. Ana's s and Ben's ! both stand behind 3, the letter t. Which of them comes first? All phones must decide alike, without asking each other. So take a rule: <b>the bigger name comes first</b>. Compare the numbers. If they are equal, compare the marks: B comes later in the alphabet than A, so it is bigger. That makes 5B bigger than 5A: the ! comes first, then the s.</p>
<p>Why the bigger one? If you go back behind the t later and type something, it must appear right there, in front of what stood there before. And what is typed later has a bigger number.</p>`],
["4. Trace it on both phones", `<table class="trace"><tr><th>phone</th><th>change</th><th>text</th></tr>
<tr><td>Ana</td><td>4A: r behind 2</td><td>cart</td></tr>
<tr><td>Ana</td><td>5A: s behind 3</td><td>carts</td></tr>
<tr><td>Ana</td><td>4B: h behind 1</td><td>charts</td></tr>
<tr><td>Ana</td><td>5B: ! behind 3</td><td>chart!s</td></tr>
<tr><td>Ben</td><td>4B: h behind 1</td><td>chat</td></tr>
<tr><td>Ben</td><td>5B: ! behind 3</td><td>chat!</td></tr>
<tr><td>Ben</td><td>4A: r behind 2</td><td>chart!</td></tr>
<tr><td>Ben</td><td>5A: s behind 3</td><td>chart!s</td></tr></table>
<p>The order was different, the text is the same. Look at the last row. When the s arrives at Ben's phone, the ! stands behind the t already. 5B is bigger than 5A, so the s goes past it.</p>`],
["5. The code", `<pre><code class="py">def insert(text, name, letter, behind):
    names = [n for n, ch in text]
    at = names.index(behind) + 1
    while at &lt; len(text) and names[at] &gt; name:
        at += 1                          # bigger names come first
    text.insert(at, (name, letter))

def phone(changes):
    text = [((1, ""), "c"), ((2, ""), "a"), ((3, ""), "t")]
    for name, letter, behind in changes:
        insert(text, name, letter, behind)
    return "".join(letter for name, letter in text)

ana = [((4, "A"), "r", (2, "")), ((5, "A"), "s", (3, ""))]
ben = [((4, "B"), "h", (1, "")), ((5, "B"), "!", (3, ""))]
phone(ana + ben), phone(ben + ana)  # -&gt; ('chart!s', 'chart!s')</code></pre>`],
["6. Deleting: the letter goes, the name stays", `<p>Ana sees the strange text and deletes the !. At the same moment, Ben types a second ! behind the first one: 6B, behind 5B. If Ana's phone had thrown 5B out of its list, it couldn't know where 6B belongs.</p>
<p>So only the letter is taken away. The name stays in the list, as an invisible place that others can still point to. This is called a <b>tombstone</b>. In the end both phones show "chart!s" again: the first ! is gone, the second one is there.</p>`],
["7. The price, and the cases to test", `<p>Such a list is a <b>CRDT</b>. It needs no server that puts the changes in order, and it still works after days without a network. You pay with memory: a letter often needs only one byte, but its name and its neighbour's name take many more. So libraries keep letters that were typed in one go together, as one block.</p>
<p>And equal doesn't mean sensible. Nobody wanted "chart!s". The method makes sure that everybody sees the same, but it doesn't know what the words mean. That part is up to people.</p>
<p>Test every order in which the changes can arrive: the text must always be the same. Let a change arrive twice: it may count only once. Let a change arrive before the letter that it stands behind: it has to wait.</p>`]]},
faq:[
["Does every single letter travel over the network on its own?", `<p>Usually not. While one message is on its way, the next letters wait, and then they leave together as one change: "put hello at 12". If the way there and back takes 100 ms, that is at most ten messages a second, however fast you type. The cursors of the others can come even less often, because nobody minds if a cursor is a little late. Only your own screen has to be fast, and there your letters appear without asking anybody.</p>`],
["What does undo do when others have typed in the meantime?", `<p>It takes back <b>your</b> last change, not the last change of all. The program makes a new change that does the opposite, and moves it past everything that has come since, like any other change. Say you typed a word at position 20, and then somebody put 10 letters in front of it. Your undo deletes at position 30. And if somebody has deleted your word already, there is nothing left to take back.</p>`],
["Could I store each paragraph on its own and let the last one who saves it win?", `<p>For many programs that is enough, and much simpler. In a drawing program, two people rarely change the colour of the same circle in the same second. If they do, one colour wins, and not much is lost. In running text it's different. If two people write in the same paragraph, the one who saves last wipes out the other's sentence. So ask what can get lost, and use the heavy methods only for the text itself.</p>`],
["I write offline for two days. What happens when I'm back?", `<p>Your client sends its changes, and says which version they started from. The server moves them past everything that others have done since, so it must still have all of that in its log. In the end everybody has the same text, but perhaps not a good one. You may have polished a paragraph that somebody else has rewritten or deleted. No method can know what you both meant. So show people what was joined, and keep the old versions.</p>`],
["Do the tombstones stay in the document forever?", `<p>They can go when nobody will ever point to them again. For that, every device with a copy must have seen the deletion, and must not have old changes waiting. If a phone lies in a drawer for a year, that can take a year. One way out is a time limit: a device that was away for longer has to load the text again, and its old changes need a person to look at them. If a server keeps an eye on all devices, cleaning up is easier.</p>`]],
myth:[
["With a fast connection, two people never get in each other's way", `Every message takes some time, for example 50 ms. What both type within this time, they type without knowing of each other. A faster network makes such moments rarer, but in a text with many writers they still happen, and a single one is enough to make two copies different.`],
["If all copies are equal, the text is right", `The method makes all copies equal. It can't know whether the text makes sense. Two people see the typing error "teh". Both take out the e and put a new one behind the h. Now every screen says "thee". That is why editors show the cursors of the others: you see where somebody is working and keep away.`],
["A CRDT means that I need no server", `You need none to put changes in order. But somebody has to keep the document while all devices are off, pass on changes to people who come later, and check who may read and write. That is usually still a server.`],
["The server only has to keep the newest text", `A change can arrive that was made for version 10 while the server is at 14 already. To move it to the right place, the server must know what happened in 11, 12, 13 and 14. So it also keeps the list of changes, at least back to the oldest version that somebody may still be working on.`]]});
// ==== hld.ticketmaster ====
MORE({id:"hld.ticketmaster",
wk:{t:"A million people, 50,000 seats: how many may go in each minute?",
h:`<p>A sale starts at 10:00, and a million people are in the virtual waiting room. A test has shown that the booking service is fast with up to 6,000 shoppers at the same time. With more, it gets slow. A shopper takes 2 seats and is finished after 4 minutes. In the end, one of five leaves without paying, and the seats are free again.</p>
<p>How many people may go in each minute? And what do you tell the person with the number 40,000?</p>`,
steps:[
["1. The obvious way: open the door", `<p>Then a million people are inside instead of 6,000. Every answer takes longer and longer. People press reload, and that makes even more work. In the end hardly anybody can buy, although all the seats are there.</p>
<p>The next idea is to let 6,000 in, wait until they are finished, and then let in the next 6,000. That is much better. But all 6,000 load the seat map in the same second, and 4 minutes later they all pay at the same time. The service goes from one wave to the next.</p>`],
["2. Turn the wave into a stream", `<p>Let the same number of people in every minute. If x people go in each minute and each stays 4 minutes, then soon there are 4 groups inside: the ones who have just come, and those from one, two and three minutes ago. So:</p>
<p><b>people inside = people per minute × minutes that they stay</b></p>
<p>6,000 = x × 4, so x = 1,500 a minute, or 25 a second. This rule is called <b>Little's law</b>. You need it whenever something comes in, stays for a while and leaves: people in a shop, or requests in a server.</p>`],
["3. Who still gets a seat?", `<p>Each person takes 2 seats, but one of five gives them back. So on average, one person uses up 2 × 0.8 = 1.6 seats. The seats are enough for 50,000 / 1.6 = 31,250 people.</p>
<p>The person with the number 40,000 would reach the door after 40,000 / 1,500, so about 27 minutes, and find nothing. And the last of the million would wait 11 hours. So say it at once: "For your number there will probably be no seats left." That isn't nice, but it is fair.</p>`],
["4. Minute by minute", `<table class="trace"><tr><th>minute</th><th>inside</th><th>sold</th><th>free</th></tr>
<tr><td>1</td><td>1,500</td><td>0</td><td>47,000</td></tr>
<tr><td>2</td><td>3,000</td><td>0</td><td>44,000</td></tr>
<tr><td>4</td><td>6,000</td><td>0</td><td>38,000</td></tr>
<tr><td>5</td><td>6,000</td><td>2,400</td><td>35,600</td></tr>
<tr><td>10</td><td>6,000</td><td>14,400</td><td>23,600</td></tr>
<tr><td>19</td><td>6,000</td><td>36,000</td><td>2,000</td></tr>
<tr><td>20</td><td>5,800</td><td>38,400</td><td>0</td></tr>
<tr><td>21</td><td>4,600</td><td>40,800</td><td>0</td></tr>
<tr><td>25</td><td>920</td><td>48,160</td><td>0</td></tr>
<tr><td>40</td><td>0</td><td>50,000</td><td>0</td></tr></table>
<p>In minute 5 the first group comes out and the next 1,500 go in. So as long as there are enough seats, 6,000 people are inside. Now look at minute 20. No seat is free any more, but only 38,400 are sold. The other 11,600 are only held, and some of them will come back. So don't write "sold out" yet. After this minute, another 1,446 people still get in.</p>`],
["5. The code", `<pre><code class="py">def sale(seats=50_000, room=6_000, stay=4, each=2):
    free, people, minute = seats, 0, 0
    inside = [0] * stay                # one number for each minute
    while free &gt;= each or sum(inside):
        minute += 1
        done = inside.pop(0)           # they came 4 minutes ago
        free += done // 5 * each       # one of five didn't pay
        new = min(room // stay,        # an even stream
                  room - sum(inside),  # only if there is room
                  free // each)        # only if there are seats
        inside.append(new)
        free -= new * each
        people += new
    return minute, people

sale()  # -&gt; (40, 31246)</code></pre>
<p>After 40 minutes everything is sold, and 31,246 people have been inside. That is nearly the 31,250 from step 3. The rest is rounding.</p>`],
["6. When something goes wrong", `<p>Suppose the card company gets slow, and suddenly everybody stays 8 minutes. If you still let in 1,500 a minute, there will soon be 8 × 1,500 = 12,000 people inside. That is twice as many as the service can bear, and just when it is in trouble already.</p>
<p>That is why the code also counts who is inside. If fewer people come out, fewer go in, and the door closes by itself. So 1,500 a minute is only the plan. The number of people inside is the limit.</p>`],
["7. Cost, and the cases to test", `<p>The door itself has little to do. It keeps two numbers, "people inside" and "the next number to let in", however many are waiting. So it can cope with a million people, and the booking service never notices them.</p>
<p>Test an odd number of seats: everybody here wants two, so one seat is left over, and the sale must still end. Test a sale where nobody pays. The code above would never stop then, because it acts as if the queue had no end. So also count who is still waiting. And let the payment get slow in the middle: there must never be more than 6,000 inside.</p>`]]},
faq:[
["What if my hold ends while I'm paying?", `<p>Then your money could be gone, and the seat could belong to somebody else. So the last step must ask once more: is this hold still mine? To make a "no" rare, the server can give the hold a few more minutes, once, when the payment begins. And it doesn't take the money immediately. First the amount is only reserved on your card, then the seat becomes yours, and then the money is taken. If the seat is gone, the reservation is cancelled, and nothing has to be paid back.</p>`],
["Why can I click a seat that is already gone?", `<p>Because your seat map is like a photo, a few seconds old. To keep it exact for everybody, every change would have to go to thousands of screens at once, and it would still be old when you press the button. So the map is only a hint. The truth is in the database, and it is asked when you click: the row changes only if the seat is still free. If not, you see "just taken" and a new map.</p>`],
["A million people keep asking whether it's their turn. Doesn't that break the waiting room?", `<p>Not if they all ask the same thing. The server publishes one number for everybody: "we are letting in up to number 12,000". This tiny file can wait in a CDN near the people, and it is renewed every few seconds. Each browser knows its own number and compares. So of a million questions, only a few reach your servers. The number of each person is signed, so that nobody can invent a better one, and the door checks this.</p>`],
["Why do shops offer \"best seats\" when I could choose on the map?", `<p>On the map, everybody clicks the same seats in the first rows. One person wins, the others have to try again, and each try is work for the database. If the server chooses, it gives each buyer different seats, and nearly every try succeeds. It can also look for four seats side by side and avoid single seats that nobody wants. Choosing on the map is nicer, so you can offer both.</p>`],
["How do I test that no seat is ever sold twice?", `<p>Let 1,000 test buyers go for the same 10 seats at the same moment, again and again. Then count: exactly 10 sales, each seat once, and nobody has paid without getting a seat. Do it again and stop a server in the middle. And add a safety net: in the table of sold tickets, the database allows each pair of event and seat only once (a unique constraint). Then even a bug in your code can't sell a seat twice.</p>`]],
myth:[
["If the shop can't keep up, I just add more servers", `They help to show pages. But all buyers want the same rows in the database, and only one at a time can change a row. With more servers, even more people push at the same place. What helps is to let fewer people in at once, and to split the seats, for example by block.`],
["I have the lock, so the seat is mine", `A lock in Redis usually runs out after a set time. If your program hangs for longer than that, somebody else can get the lock, and your program doesn't notice. So the database has the last word: it writes "sold" only if the hold is still yours at that moment.`],
["One more number, \"seats left\", costs nothing", `Then every sale has to change the same row, one after the other. If each change takes 5 ms, only 200 sales a second are possible, although all the seats are different. So let this number be a little old: count again every few seconds and keep the result in a cache.`],
["A long hold is kinder to the buyers", `Only to those who are inside. If they stay twice as long, only half as many can go in per minute. And seats that nobody pays for come back later. So a hold should be long enough to find the card and type in its number, and not much longer.`]]});
