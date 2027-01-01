// ==== net.tcpudp ====
MORE({id:"net.tcpudp",
wk:{t:"One lost packet on a call: how much sound is missing?",
h:`<p>On a call, the app cuts your voice into pieces of 20 ms and sends each piece in its own packet. Packet 1 leaves at 20 ms, packet 2 at 40 ms, and so on. The trip to the other phone takes 50 ms. There, each piece is played 100 ms after it was sent. This short wait is there because some packets take a little longer than others. (The place where they wait is called a jitter buffer.)</p>
<p>Packet 3 gets lost. How much of the sound is missing with TCP, and how much with UDP?</p>`,
steps:[
["1. The obvious choice: TCP", `<p>"TCP sends a lost packet again, so nothing is missing." For a file, that's right. But a call has a clock. Each piece of sound has one moment when it must be played, and a piece that comes later is as useless as a lost one. So don't ask "does it arrive?". Ask <b>"does it arrive in time?"</b></p>`],
["2. When does packet 3 come again?", `<p>Nobody tells the sender that a packet was lost. It has to find out. The classic rule is called <b>fast retransmit</b>: when the same ACK has come back three more times ("three duplicate ACKs"), the sender doesn't wait any longer and resends the packet that the ACK asks for. (TCP really counts bytes. Counting packets is easier to follow.)</p>
<ol><li>Packet 2 arrives, and its ACK says "now I need packet 3". That's normal.</li><li>Packets 4, 5 and 6 arrive, and each time the ACK says the same: "I need packet 3".</li><li>Packet 6 left at 120 ms and arrives at 170 ms. Its ACK is back at 220 ms. That's the third repeat, so packet 3 is sent again.</li><li>The copy arrives at 270 ms.</li></ol>
<p>That is 210 ms after packet 3 first left: 60 ms until packet 6 leaves, and three trips of 50 ms (there, back, and there again). But this piece had to be played at 160 ms.</p>`],
["3. What to carry along", `<p>For each packet you need two times: when it must be played, and <b>when the app gets it</b>.</p>
<ul><li>UDP hands over each packet as soon as it arrives. A lost one never comes.</li><li>TCP hands over everything in order. Whatever arrives after the gap waits until the gap is filled, here until 270 ms.</li></ul>`],
["4. Trace it", `<p>All times are in ms. The last two columns say when the app gets the packet.</p>
<table class="trace"><tr><th>packet</th><th>play at</th><th>UDP</th><th>TCP</th></tr>
<tr><td>1</td><td>120</td><td>70</td><td>70</td></tr><tr><td>2</td><td>140</td><td>90</td><td>90</td></tr>
<tr><td>3</td><td>160</td><td>never</td><td>270 late</td></tr><tr><td>4</td><td>180</td><td>130</td><td>270 late</td></tr>
<tr><td>5</td><td>200</td><td>150</td><td>270 late</td></tr><tr><td>6</td><td>220</td><td>170</td><td>270 late</td></tr>
<tr><td>7</td><td>240</td><td>190</td><td>270 late</td></tr><tr><td>8</td><td>260</td><td>210</td><td>270 late</td></tr>
<tr><td>9</td><td>280</td><td>230</td><td>270</td></tr><tr><td>10</td><td>300</td><td>250</td><td>270</td></tr></table>
<p>With UDP, one piece is missing: 20 ms. The app can usually hide such a small gap, for example by repeating the sound just before it. With TCP, six pieces come too late: 120 ms. Packets 4 to 8 had arrived in time, but they were stuck behind packet 3.</p>`],
["5. The code", `<pre><code class="py">def too_late(protocol, trip, wait, lost=3, count=10):
    every = 20                            # ms between packets
    copy = (lost + 3) * every + 3 * trip  # when it comes again
    late = 0
    for n in range(1, count + 1):
        sent = n * every
        ready = sent + trip
        if protocol == "UDP" and n == lost:
            ready = float("inf")          # never
        elif protocol == "TCP" and n &gt;= lost:
            ready = max(ready, copy)      # behind the gap
        if ready &gt; sent + wait:
            late += 1
    return late

too_late("TCP", 50, 100), too_late("UDP", 50, 100)  # -&gt; (6, 1)</code></pre>
<p><code>copy</code> is the calculation from step 2. It holds for any trip, as long as at least three packets follow the lost one.</p>`],
["6. The cost, and when it is worth paying", `<p>TCP keeps its promise, but the lost packet now needs 210 ms instead of 50, and everything behind it waits too. You could let the other phone wait longer before it plays. With 250 ms, <code>too_late("TCP", 50, 250)</code> is 0, while UDP still misses one piece. But on a call nobody wants such a long wait: you'd often start talking at the same moment. For a film it doesn't matter, because the player can load many seconds ahead. And a file has no clock at all. It only has to be complete.</p>
<p>So neither of the two is better. It depends on what a late packet is still worth.</p>`],
["7. The cases to test", `<p><b>A short trip.</b> With 10 ms, the copy comes only 90 ms after the first try, and TCP is never late. So a test in your home network can look fine, although a call to another continent stutters.</p>
<p><b>The last packet is lost.</b> No later packets arrive, so no ACK is repeated. TCP then has to wait until a timer runs out, and that usually takes even longer. The code above doesn't cover this case.</p>`]]},
faq:[
["Do I choose between TCP and UDP when I build a web app?", `<p>Usually not. You use HTTP, and its version decides: HTTP/1.1 and HTTP/2 run over TCP, HTTP/3 runs over QUIC and so over UDP. Databases and email normally use TCP. The choice is yours when your own code talks to the network directly, through a socket. In Python's <code>socket</code> module, <code>SOCK_STREAM</code> gives you TCP and <code>SOCK_DGRAM</code> gives you UDP.</p>`],
["What happens if an ACK gets lost?", `<p>Usually nobody notices. An ACK says: "I have everything before this number." The next ACK says the same and more, so the lost one isn't needed. Only if no other ACK comes, the sender's timer runs out, and it sends the data again. The receiver sees from the number that it has this data already. It throws the copy away and sends another ACK. So within one connection, your program never gets anything twice.</p>`],
["Does a film from a streaming site come over UDP?", `<p>Not the way a call does. A film is cut into pieces of a few seconds, and your player fetches them over HTTP: over TCP, or over QUIC, which sends lost data again too. The player keeps some of the film in store, so there's time to send a lost packet again. A call can't have such a store: nobody can send what you haven't said yet.</p>`],
["Can TCP and UDP both use port 443?", `<p>Yes. Each of the two has its own set of ports, so TCP 443 and UDP 443 are two different doors. A web server that offers HTTP/3 usually opens both. That matters for firewalls, because a rule names the protocol and the port. If only TCP 443 is open, the site still works, but over HTTP/2 or HTTP/1.1: HTTP/3 needs UDP.</p>`],
["Does UDP have other advantages than a short delay?", `<p>Yes. It keeps messages whole: what you send in one go arrives in one go, or not at all. It needs no connection, so a DNS server can answer a great many people without remembering anything about them. And inside a network, one packet can go to many receivers at once (multicast). A TCP connection always has exactly two ends.</p>`]],
myth:[
["TCP guarantees that my data arrives", `If the cable is cut, nothing arrives, not even with TCP. The promise is smaller: what arrives has no gaps and is in the right order. If the connection breaks, you normally get an error. And when <code>send</code> returns, your data may still be in a buffer on your own computer. To know that an order was stored, let the other program answer.`],
["UDP checks nothing, so data can arrive damaged", `UDP has a checksum, like TCP. A packet that doesn't pass the check is thrown away, and nobody is told. So damaged data is rarely the problem with UDP. The problem is data that is missing, comes twice or comes in another order.`],
["UDP has no brakes, so I can send as fast as I like", `You can try. But if you send more than the line can carry, the routers throw packets away: yours, and also those of other people on that line. UDP leaves the braking to your program. A video app measures the losses and lowers the picture quality, and QUIC has its own congestion control.`],
["A TCP connection is a fixed path through the network", `The connection lives in the two computers at its ends: they keep numbers, buffers and timers for it. (A firewall or a router with NAT often keeps a note too.) No line is reserved. Each packet is passed on by itself, so two packets of one connection can take different ways and overtake each other. That's one reason why TCP has to put them in order.`]]});
// ==== net.http ====
MORE({id:"net.http",
wk:{t:"The lunch menu, seven days: what has to travel each day?",
h:`<p>Your school puts the lunch menu on its website as a picture of 300 kB. You open the page once a day for a week, always at the same time. On the morning of day 3, before you look, the kitchen changes the picture. Its address stays the same: <code>/menu.png</code>.</p>
<p>How often does the picture have to travel to your phone? And do you always see the right one? (The page around it is small, so we count only the picture.)</p>`,
steps:[
["1. The obvious way: fetch it every day", `<p>The server can say <code>Cache-Control: no-store</code>. That means: keep nothing. Then the browser fetches the picture seven times, 7 × 300 = 2,100 kB. You always see the right menu. But on five of the seven days, the very same picture had already travelled the day before.</p>`],
["2. Keep it, and ask whether it is still right", `<p>Now the server sends the version along, in a header called <b>ETag</b>. The browser keeps the picture and the ETag. The next day it asks with a condition: "Send it only if it isn't v1 any more." This is the request:</p>
<pre><code>GET /menu.png HTTP/1.1
Host: school.example
If-None-Match: "v1"</code></pre>
<p>And this is the response:</p>
<pre><code>HTTP/1.1 304 Not Modified
Cache-Control: no-cache
ETag: "v1"</code></pre>
<p>304 means that nothing has changed: a few lines, and no picture. If it has changed, the response is a 200 with the new picture and its new ETag. The word <code>no-cache</code> means: you may keep it, but ask before you use it.</p>`],
["3. Don't even ask", `<p>The question still costs a trip to the server and back, every day. The server can make that unnecessary too, with <code>Cache-Control: max-age=259200</code>. The number is in seconds: three days. During this time the browser uses its copy without asking anybody. After that it asks as in step 2, and the three days start again.</p>
<p>So the browser carries two notes along with each copy: <b>which version it is</b>, and <b>until when it may be used without asking</b>.</p>`],
["4. Trace the three ways", `<p><b>200</b>: the picture travels. <b>304</b>: only a short answer. <b>none</b>: no request, the copy is used. <b>old</b>: no request, but the copy is out of date. With max-age, the copy from day 1 may be used on days 2 and 3. On day 4 the three days are over.</p>
<table class="trace"><tr><th>day</th><th>server</th><th>no-store</th><th>no-cache</th><th>max-age</th></tr>
<tr><td>1</td><td>v1</td><td>200</td><td>200</td><td>200</td></tr><tr><td>2</td><td>v1</td><td>200</td><td>304</td><td>none</td></tr>
<tr><td>3</td><td>v2</td><td>200</td><td>200</td><td><b>old</b></td></tr><tr><td>4</td><td>v2</td><td>200</td><td>304</td><td>200</td></tr>
<tr><td>5</td><td>v2</td><td>200</td><td>304</td><td>none</td></tr><tr><td>6</td><td>v2</td><td>200</td><td>304</td><td>none</td></tr>
<tr><td>7</td><td>v2</td><td>200</td><td>304</td><td>304</td></tr></table>
<p>On day 3 the last way is quiet and wrong: you read the old menu. The server can't warn you, because in HTTP a server only speaks when it is asked.</p>`],
["5. The code", `<pre><code class="py">def week(keep, days=7, change=3):
    copy, until, log = None, 0, []
    for day in range(1, days + 1):
        server = "v2" if day &gt;= change else "v1"
        if copy and day &lt; until:           # don't ask
            log.append("none" if copy == server else "old")
            continue
        log.append(304 if copy == server else 200)
        if keep is not None:
            copy, until = server, day + keep
    return log

week(3)  # -&gt; [200, 'none', 'old', 200, 'none', 'none', 304]</code></pre>
<p><code>keep</code> is the max-age in days. <code>week(None)</code> keeps nothing, like <code>no-store</code>. <code>week(0)</code> keeps the copy but asks every time, like <code>no-cache</code>.</p>`],
["6. What each way costs", `<p>Now count for each way: the requests, the kB of pictures that travelled, and the days with an old picture.</p>
<table class="trace"><tr><th>way</th><th>requests</th><th>kB</th><th>old days</th></tr>
<tr><td>no-store</td><td>7</td><td>2,100</td><td>0</td></tr><tr><td>no-cache</td><td>7</td><td>600</td><td>0</td></tr>
<tr><td>max-age</td><td>3</td><td>600</td><td>1</td></tr></table>
<p>An ETag saves <b>data</b>. A max-age saves <b>trips</b> too, and you pay with copies that may be out of date.</p>
<p>You can have both. Put the version into the name: <code>menu-v2.png</code>, with a max-age of a year. What this name stands for never changes, so nobody has to ask. Only the small page that names the picture gets <code>no-cache</code>. When it says <code>menu-v3.png</code>, the browser fetches the new one. Many websites do this with their scripts: <code>app.3f2a.js</code>.</p>`],
["7. The cases to test", `<p>Let the picture change on another day. With <code>week(3, change=2)</code> you see an old menu on two days. With <code>week(3, change=4)</code> you never do, because the copy has just run out. So one test can look fine by luck: try every day.</p>
<p>And test a picture that never changes. With <code>no-cache</code> it must travel exactly once.</p>`]]},
faq:[
["Why does a request name the host? I'm already connected to the server.", `<p>You are connected to an address, and behind one address there can be hundreds of websites. The line <code>Host: school.example</code> says which of them you want. In HTTP/1.1 it is required, and a request without it gets a 400. HTTP/2 and HTTP/3 send the same thing in a field called <code>:authority</code>.</p>`],
["Where can I see real requests and answers?", `<p>In your browser. Open the developer tools (often with F12), choose "Network" and load the page again. Each line is one request. Click on it, and you see method, status code and headers. In a terminal, <code>curl -v https://example.com</code> shows the same for one request: lines with <code>&gt;</code> were sent, lines with <code>&lt;</code> came back.</p>`],
["Path, query, header or body: where does a value belong?", `<p>The <b>path</b> names the thing: <code>/orders/7</code>. The <b>query</b> says which part of a list you want: <code>?status=open&amp;page=2</code>. A <b>header</b> says something about the request itself: who you are, or which format you understand. The <b>body</b> is the content, such as the new order. Keep passwords and login tokens out of path and query, because addresses end up in log files.</p>`],
["Cookie, session, token: what's the difference?", `<p>A cookie is a way to carry something: a short text that the browser keeps and sends along by itself. Session and token are two ways to know who is asking. With a session, the text is a random number, and the server looks up whom it belongs to. With a signed token, the text itself says who you are, and the server only checks the signature and the date. A token can travel in a cookie or in the <code>Authorization</code> header.</p>`],
["What if the server sends no <code>Cache-Control</code> at all?", `<p>Then the browser may decide for itself. If the answer says when the file was last changed, the browser often uses its copy for a while without asking. So visitors can see an old version, and nobody has chosen that. It's better to say it each time: <code>no-cache</code> for pages, a long <code>max-age</code> for files whose name changes with every version.</p>`]],
myth:[
["POST is safer than GET, because the data isn't in the address", `Without HTTPS, both can be read on the way. With HTTPS, both are encrypted, including the path and the query. The difference comes later: addresses stay in the browser history and in the log files of servers. So keep secrets out of the address, and use HTTPS for everything.`],
["Stateless means that the server stores nothing", `It can store a lot: accounts, orders, prices. What it doesn't remember is the conversation. Each request is treated as if it were the first, so it has to say again who is asking. The gain: any of ten servers can answer it.`],
["What stands in a header can be trusted", `Anybody can write any header with a small program: another browser name, another address, even <code>X-Role: admin</code>. So a server may only believe what it can check: a session number that is in its own list, or a token with a valid signature.`],
["A 304 costs nothing", `It saves the content, not the trip: there is still a request and an answer. It may not even save work. If the server has to build the whole page first to find out its ETag, it has as much to do as for a 200. Only a copy that may be used without asking saves the trip too.`]]});
// ==== net.httpcodes ====
MORE({id:"net.httpcodes",
wk:{t:"Two minutes of trouble: why do visitors see the error for five?",
h:`<p>A website shows when the next bus comes. A cache stands in front of the server. It may keep a good page for 5 minutes and give it to everybody who asks. Once a minute, somebody asks.</p>
<p>In minutes 6 and 7 the server can't reach its database. It sends a page that says "Sorry, something went wrong". For how many minutes do visitors see this page? That depends on a single number.</p>`,
steps:[
["1. The obvious way: a 200, and the page explains", `<p>"People can read what's wrong, so why care about the code?" The server sends the error page like any other page, with a 200. But not every reader is a person. The cache and the monitoring don't understand "Sorry, something went wrong". They look at the number, and the number says that all is well.</p>`],
["2. What the cache does with the number", `<ul><li><b>200</b>: a good page. Keep it for 5 minutes.</li><li><b>503</b>: an error. Pass it on, but don't keep it. (By the rules of HTTP, a cache may keep a 503 only if the server says so.)</li></ul>
<p>The cache carries two things along: <b>its copy</b>, and <b>the minute when the copy runs out</b>. It doesn't understand what is written on the page. Only the number can tell it that this is an error.</p>`],
["3. Trace it", `<p>The good page from minute 1 lasts until the end of minute 5. In minute 6 the cache has to ask again, and just then the server is in trouble. The last two columns show what visitors see: once the server sends its error page with a 200, once with a 503.</p>
<table class="trace"><tr><th>minute</th><th>server</th><th>with 200</th><th>with 503</th></tr>
<tr><td>5</td><td>fine</td><td>good</td><td>good</td></tr><tr><td>6</td><td>trouble</td><td><b>error</b></td><td><b>error</b></td></tr>
<tr><td>7</td><td>trouble</td><td><b>error</b></td><td><b>error</b></td></tr><tr><td>8</td><td>fine</td><td><b>error</b></td><td>good</td></tr>
<tr><td>9</td><td>fine</td><td><b>error</b></td><td>good</td></tr><tr><td>10</td><td>fine</td><td><b>error</b></td><td>good</td></tr>
<tr><td>11</td><td>fine</td><td>good</td><td>good</td></tr></table>
<p>With the 200, the cache keeps the error page like any other. From minute 8 the server is fine, but nobody asks it before minute 11. With the 503, the cache asks again every minute, and gets the good page as soon as there is one.</p>`],
["4. Even better: show the old page once more", `<p>The right number makes more possible. In minute 6 the cache still has its old copy. When it gets a 503, it can show that copy again: bus times from a few minutes ago are better than an error. The server allows this with one more word in the header of the good page: <code>Cache-Control: max-age=300, stale-if-error=600</code>. After the copy has run out, the cache may still show it for 600 seconds if the server sends an error. Not every cache knows this rule. But without an honest number, no cache can follow it.</p>`],
["5. The code", `<pre><code class="py">def errors(code, old_page=False, down=(6, 7)):
    copy, until, seen = None, 0, []
    for minute in range(1, 12):
        if minute &lt; until:
            seen.append(copy)             # nobody asks the server
            continue
        page, number = "good", 200
        if minute in down:
            page, number = "error", code
        if number == 200:                 # all the cache looks at
            copy, until = page, minute + 5
        elif old_page and copy:
            page = copy                   # better than an error
        seen.append(page)
    return seen.count("error")

errors(200), errors(503), errors(503, True)  # -&gt; (5, 2, 0)</code></pre>`],
["6. Who else believes the number", `<p>The monitoring counts the answers of the server. With the 200 it sees three requests in these 11 minutes and no error: 100% success, while people at the bus stop read "Sorry". With the 503 it sees four requests and two errors, and it can call somebody.</p>
<p>The app on your phone believes it too. After a 200 it looks for bus times in the page and finds none. After a 503 it knows that it should try again later.</p>`],
["7. The cost, and the cases to test", `<p>Honesty has a price. With the 503, more requests reach a server that is already in trouble. So send <code>Retry-After</code> along, and polite clients wait. Some caches can also keep an error for a few seconds, to protect the server.</p>
<p>Test <code>errors(503, down=(3, 4))</code>: it gives 0, because the good copy is still valid. So a cache can hide trouble from you too. In these two minutes nobody asks the server, so it doesn't even send a 503 that somebody could count. That's why the monitoring should also ask the server directly, past the cache.</p>`]]},
faq:[
["Several things are wrong at once. Which code do I send?", `<p>The first check that fails decides. A usual order: Who are you (401)? May you do this (403, or 404 to hide it)? Can I read what you sent, and does it make sense (400, 422)? Does it fit what is stored right now (409, 412)? The reason for this order: a stranger should learn nothing about your data. "This booking is already paid" is only for somebody who may see the booking.</p>`],
["The server is switched off. Which code do I get?", `<p>None. A code is written by a server, and here nobody answers. Your program gets a different kind of error. If only the server program is stopped, the machine itself refuses at once: "connection refused". If the whole machine is off, usually nothing comes back until your program stops waiting (a timeout). It's different when a proxy or load balancer stands in front. That one is still alive and answers in its place, with a 502, 503 or 504.</p>`],
["301, 302, 303, 307, 308: how do I choose?", `<p>Ask two questions. Is the move for ever? And must a POST stay a POST? For ever: 301, or 308 if the method must stay. For now: 302, or 307 if the method must stay. A 303 is for the moment after a form: "your order is saved, now fetch the page that shows it". If you aren't sure, start with a temporary one, because browsers remember 301 and 308.</p>`],
["Where do I say what exactly went wrong?", `<p>In the body, together with the right code. The number is for everybody in between: caches, proxies, monitoring. The body is for the app and its user. Send a fixed word that a program can compare, such as <code>date_in_past</code>, and a sentence for people. There is a standard form for this, called problem details (<code>application/problem+json</code>). But never send the internal error text of your program, because it shows attackers how your server is built.</p>`],
["Should the monitoring worry about 4xx?", `<p>Not about a single one: somebody has mistyped an address. But look at sudden jumps. Many 401 right after a release? Perhaps the login is broken. Many 404? Perhaps a link on your own page is wrong. Many 429? One client asks too often, or your limit is too low. So let a rising share of 5xx ring an alarm, and watch 4xx for changes.</p>`]],
myth:[
["If the answer is a 404 or 500, my program stops with an error", `Often it doesn't. For many tools an answer is an answer, whatever its number. In JavaScript, <code>fetch</code> doesn't fail after a 500. The program goes on and tries to read the error page as if it were data. So check the code yourself, for example with <code>response.ok</code>.`],
["A 2xx means that the work is done", `Not always. 202 only says: "I've written it down and will do it later." It can still fail. That's why a good 202 comes with an address where the client can ask how far the job is.`],
["The words after the number are important", `<code>Not Found</code> is only there for people. Programs look at the 404, and HTTP/2 and HTTP/3 don't send the words at all. So never let a program compare the text.`],
["404 means that the page is gone for good", `It only means: "I have nothing here right now", or even "I won't tell you". It doesn't say whether that will change. If you have removed something on purpose and for ever, 410 (Gone) says so.`]]});
// ==== net.handshake ====
MORE({id:"net.handshake",
wk:{t:"Why three messages? Try it with two",
h:`<p>In TCP, each side numbers its bytes and starts at a number of its own. <b>SYN 700</b> means: "I'd like to open a connection, and my numbers start at 700." In this example the server always starts at 300.</p>
<p>The line isn't perfect. Messages get lost, and sometimes an old one turns up late. Now four SYNs reach the server:</p>
<ol><li>SYN 100 is an old one that was stuck on the way. The client got no answer, gave up and started again with 700.</li><li>SYN 700 is the new try of the same client.</li><li>SYN 520 comes from a second client. The server's answer to it gets lost.</li><li>SYN 880 comes from a third client. All goes well.</li></ol>
<p>How many messages does a handshake need, so that the server knows which connections are real?</p>`,
steps:[
["1. The obvious way: one question, one answer", `<p>The client says: "I start at 700." The server answers: "Got it. I start at 300." From then on, it treats the connection as open. Two messages, and both numbers are known. On a perfect line that would be enough.</p>
<p>But what does the server really know? It has sent its 300, and nobody has told it that the 300 arrived. It can't even tell whether the SYN was a new one or an old one.</p>`],
["2. Count what has to be said", `<p>Each side has a number to tell, and each number needs a "got it":</p>
<ol><li>Client: I start at 700.</li><li>Server: got your 700.</li><li>Server: I start at 300.</li><li>Client: got your 300.</li></ol>
<p>That makes four. The two in the middle go in the same direction, so they fit into one message: the SYN-ACK. Four become three. With only two messages, the last "got it" is missing.</p>`],
["3. What to carry along: has the third message come?", `<p>The server's "got it" is a number: one more than the number in the SYN. So the answer to SYN 700 says 701. The client compares that with its own number.</p>
<ul><li>It fits: the client sends an <b>ACK</b>.</li><li>It doesn't fit: the client sends a <b>RST</b>. That means "I don't want this connection", and the server forgets it.</li><li>The answer got lost: the client sends <b>nothing</b>.</li></ul>
<p>With three messages, the server waits for the ACK before it counts a connection as open. With two there is no such check: the connection counts as open as soon as the server has answered. (Even a RST would already be a third message.)</p>`],
["4. Trace the four SYNs", `<p><b>client</b>: the number that the client uses now. <b>third</b>: the third message. The last two columns count the connections that are open for the server so far, with two messages and with three. (In this small model, each SYN is a connection of its own.)</p>
<table class="trace"><tr><th>SYN</th><th>client</th><th>third</th><th>with 2</th><th>with 3</th></tr>
<tr><td>100</td><td>700</td><td>RST</td><td>1</td><td>0</td></tr><tr><td>700</td><td>700</td><td>ACK</td><td>2</td><td>1</td></tr>
<tr><td>520</td><td>520</td><td>none</td><td>3</td><td>1</td></tr><tr><td>880</td><td>880</td><td>ACK</td><td>4</td><td>2</td></tr></table>
<p>With two messages the server believes in four connections, but only two are real. For the other two it keeps memory ready, and it may even start to send data that nobody can use. With three messages it counts right. And SYN 520 isn't lost for ever: after a moment without an ACK, the server sends its answer again.</p>`],
["5. The code", `<pre><code class="py">def open_on_server(syns, messages):
    count = 0
    for number, client, reply_arrives in syns:
        third = None                      # what the client sends
        if reply_arrives:
            got = number + 1              # as in the SYN-ACK
            third = "ACK" if got == client + 1 else "RST"
        if messages == 2 or third == "ACK":
            count += 1
    return count

syns = [(100, 700, True), (700, 700, True),
        (520, 520, False), (880, 880, True)]
open_on_server(syns, 2), open_on_server(syns, 3)  # -&gt; (4, 2)</code></pre>
<p>Each entry says: the number in the SYN, the number that the client uses now, and whether the server's answer reaches it.</p>`],
["6. The cost: three messages, but one round trip", `<p>After the third message, the client doesn't wait. Its first data can follow at once, or even travel in the same packet. So the data leaves after one trip there and back, exactly as with two messages. The third message makes the server sure. When the client speaks first, as in HTTP, it costs no extra time.</p>
<p>The one round trip stays. If it takes 90 ms, you wait 90 ms before you can ask anything, for every new connection. That's why programs keep connections open and use them again.</p>`],
["7. The cases to test", `<p><b>The third message gets lost.</b> For the client the connection is open, so it sends its data. That does no harm, because every later packet carries the same "got your 300". The first one that arrives makes the server sure.</p>
<p><b>The third message never comes,</b> again and again. Attackers do this on purpose: a SYN flood. The server keeps a note for each SYN, until there's no room left for real clients. With SYN cookies it keeps no note at all until the third message has arrived.</p>`]]},
faq:[
["Why don't both sides start counting at 0?", `<p>For two reasons. A packet from an earlier connection may turn up late. If every connection started at 0, its number could fit into the new one, and old data would land in the middle of it. And a stranger could guess the numbers and slip in packets. So each side picks a start that is hard to guess, and the handshake tells it to the other side.</p>`],
["HTTP keep-alive and TCP keepalive: is that the same thing?", `<p>No, only the names are alike. HTTP keep-alive means: don't close the connection after this answer, because the next request will use it too. That saves handshakes. TCP keepalive means: when nothing has been sent for a long time, send a tiny packet to see whether the other side is still there. That finds dead connections. A program usually has to switch it on.</p>`],
["What does \"connection reset by peer\" mean?", `<p>The other side has sent a RST in the middle of a connection. Often its program crashed or was restarted, or it had closed the connection while you were still sending. A firewall or load balancer on the way can send a RST too. "Connection refused" is also a RST, but at the very beginning: nobody listens on that port. So with a "reset" there was a connection, and somebody has broken it off.</p>`],
["How many connections does a pool need?", `<p>Multiply the requests per second by the seconds that each one takes (Little's law). With 200 requests a second and 0.05 seconds each, 200 × 0.05 = 10 connections are busy on average. Add some for busy moments. But don't take hundreds to be on the safe side. The server at the other end has to look after all of them, and a database gets slower when too many work at the same time.</p>`],
["Why does closing take four messages, if opening takes three?", `<p>At the start, the server puts its "got it" and its own number into one message. At the end that often doesn't work. A FIN says: "I have nothing more to send." But the other side may still have something to send. So it confirms the FIN at once and sends its own FIN later, when it is done. If it is done already, both travel together, and then closing takes three messages too.</p>`]],
myth:[
["A server can have at most 65,535 connections, one for each port", `The server needs one port for all of them, for example 443. A connection is known by four things together: both addresses and both ports. Every client brings its own pair, so there is room for far more. Ports run out on the side that opens many connections to the same server. On the server itself, the limits are memory and the number of open files.`],
["If the connection opens, the program on the other side is working", `The operating system answers the handshake, not the program. If the program hangs, connections still open, until the queue of waiting ones is full. So a health check shouldn't only connect. It should ask for something and look at the answer.`],
["If the line breaks, both sides notice it at once", `No message arrives that could tell them. Whoever sends gets no ACK, tries again for a while, and then gets an error. Whoever only waits for data can wait for hours. That's why programs set a time limit, or send a small sign of life now and then.`],
["The handshake checks who is on the other side", `It only checks that somebody answers at this address. It doesn't check who that is, and all the data that follows could be read on the way. Both are the job of TLS, which comes after the TCP handshake.`]]});
// ==== net.tls ====
MORE({id:"net.tls",
wk:{t:"Nobody can read it. Can somebody still change it?",
h:`<p>You're buying a used bicycle for 100, and you pay with your phone. The app sends the bank the order <code>PAY 100</code>, encrypted. App and bank already share a secret key from the handshake.</p>
<p>Your phone is in the seller's Wi-Fi, and the seller is the attacker. They can't read the message. But they can change it, copy it and send it again. And they know what's in it: they know the price, and they use the same app. Is encryption enough?</p>`,
steps:[
["1. The obvious way: lock it, and feel safe", `<p>A common way to encrypt: from the key, both sides calculate the same long row of numbers that look random (the keystream). A letter is a number too. The app mixes each letter with the next number of the row, using the operation XOR. (It compares two numbers bit by bit and writes a 1 wherever they differ.) What makes XOR handy: mix a second time with the same number, and the letter is back.</p>
<p>The attacker sees numbers without meaning. "Nobody can read it" is true. But the bank unlocks whatever arrives, and believes it.</p>`],
["2. Change it without reading it", `<p>The attacker looks at place 5: that's the first digit of the amount. A "1" is stored as 49 and a "9" as 57. 49 XOR 57 = 8. In bits that's 1000: a single 1, so the two differ in one place only. That is all the attacker needs: not the key, and not even the number of the row in this place, which is 212.</p>
<table class="trace"><tr><th>who</th><th>calculates</th><th>result</th></tr>
<tr><td>app</td><td>49 XOR 212</td><td>229</td></tr><tr><td>attacker</td><td>229 XOR 8</td><td>237</td></tr>
<tr><td>bank</td><td>237 XOR 212</td><td>57</td></tr></table>
<p>57 is a "9". The bank reads <code>PAY 900</code>, and nothing looks wrong.</p>`],
["3. A tag that only the key can make", `<p>So the message needs a <b>tag</b>: a short value, calculated from the key and from every byte of the locked text. If a single bit changes, a different tag would be right, and nobody can calculate it without the key. The bank calculates the tag itself, compares, and closes the connection if the two are different.</p>`],
["4. What to carry along: the number of the message", `<p>Now the attacker changes nothing, and sends the whole message twice. The tag is right, the second time too. So the bank pays twice.</p>
<p>That's why both sides <b>count the messages</b>, and this sequence number goes into the tag as well. It doesn't have to be sent, because both know it. The copy carries the tag for message 0. But the bank is waiting for message 1, so the tag doesn't fit.</p>`],
["5. Trace the attacks", `<p>How much does the bank pay? Right would be 100.</p>
<table class="trace"><tr><th>attack</th><th>only locked</th><th>with tag</th><th>tag and number</th></tr>
<tr><td>none</td><td>100</td><td>100</td><td>100</td></tr><tr><td>digit changed</td><td><b>900</b></td><td>0</td><td>0</td></tr>
<tr><td>sent twice</td><td><b>200</b></td><td><b>200</b></td><td>100</td></tr></table>
<p>0 means that the bank has noticed the change and closed the connection. So the attacker can still disturb you. But they can't make the bank do anything that you didn't ask for.</p>`],
["6. The code", `<pre><code class="py">import hashlib, hmac

def mix(key, n, data):                  # locks, and unlocks again
    row = hashlib.shake_256(key + bytes([n])).digest(len(data))
    return bytes(a ^ b for a, b in zip(data, row))

def make_tag(key, n, locked):
    return hmac.digest(key, bytes([n]) + locked, "sha256")

def bank(key, arrived, tags=True, counts=True):
    orders = []
    for locked, tag in arrived:
        n = len(orders) if counts else 0
        right = make_tag(key, n, locked)
        if tags and not hmac.compare_digest(tag, right):
            break                       # close the connection
        orders.append(mix(key, n, locked))
    return orders

key = b"from the handshake"
locked = mix(key, 0, b"PAY 100")        # the app
tag = make_tag(key, 0, locked)
fake = bytearray(locked)                # the attacker, without key
fake[4] ^= ord("1") ^ ord("9")
sent = [(fake, tag)]
bank(key, sent, tags=False), bank(key, sent)  # -&gt; ([b'PAY 900'], [])</code></pre>
<p><code>n</code> is the number of the message: it changes the row and the tag. Try <code>sent = [(locked, tag)] * 2</code>, the same message twice. The bank takes one order, but with <code>counts=False</code> it takes two.</p>
<p>This is a toy that shows the idea. Never build your own encryption: use the TLS library of your language. Real TLS uses methods such as AES-GCM, which lock and tag in one step (AEAD).</p>`],
["7. The cost, and the cases to test", `<p>TLS cuts the data into records of up to 16,384 bytes. With the usual methods, each record gets a tag of 16 bytes. That's a small price.</p>
<p>Also test this: the first of two orders is thrown away, or the two change places. Both times the number doesn't fit, and the bank stops. But if the last one is thrown away, nothing arrives that could look wrong. So the app has to wait for the bank's answer.</p>
<p>And one attack beats every tag. If you have agreed on the key with the attacker instead of the bank, everything fits perfectly. That's why the app checks the certificate before it sends any order.</p>`]]},
faq:[
["SSL or TLS: what's the difference?", `<p>They are the old and the new name of one family. SSL came first. All its versions have known holes, and today's browsers don't accept them any more. What runs now is TLS, in version 1.2 or 1.3. People still say "SSL certificate", and they mean an ordinary certificate for TLS. If you may choose, take 1.3, and allow nothing older than 1.2.</p>`],
["Can my school or company read what I do on HTTPS pages?", `<p>That depends on the device. On your own phone they usually see the name of the site, when you load something and how much, but not what you read or type. On a computer that belongs to them, they can install a root certificate of their own. Then a box on the way can open the traffic, read it and lock it again, and your browser doesn't warn you. The same is possible on your phone if you install such a certificate for their Wi-Fi.</p>`],
["Who decides which certificate authorities I trust?", `<p>The makers of your browser or operating system. They ship a list of root certificates, check the CAs on it, and throw out those that break the rules. Nearly every CA on the list can sign for any name, so one careless CA is a danger for everybody. That's why new certificates are written into public logs. There, the owner of a name can find certificates that they never ordered.</p>`],
["My site has no passwords. Does it still need HTTPS?", `<p>Yes. Without TLS, anybody on the way can change the page: put in advertising, a wrong phone number, or a script that attacks your visitors. They can also see exactly what everybody reads. Besides, browsers mark plain HTTP as not secure, and some functions, such as access to the camera, only work with HTTPS. A certificate can be had for free.</p>`],
["Why does a certificate run out?", `<p>Because things change: a name gets a new owner, or a private key gets stolen. A certificate can be declared invalid early, but not every client checks that reliably. So the date is the safety net. The longest time that is allowed is getting shorter, step by step. So let a program fetch the next certificate. If a person has to remember it, one morning every visitor sees a warning.</p>`]],
myth:[
["If somebody copies the certificate, they can pretend to be my site", `The certificate isn't secret: the server sends it to every visitor. What must stay secret is the <b>private key</b> that belongs to it. In the handshake the server has to sign something new with this key, and a copied certificate is no help there.`],
["HTTPS makes a site slow", `A new connection costs one more round trip with TLS 1.3. After that, processors encrypt so quickly that you don't notice it. And browsers use HTTP/2 and HTTP/3 only with encryption, so the site with HTTPS is often the faster one.`],
["With HTTPS, my data is safe on the server too", `TLS protects the way and nothing else. At the end of the way the data is unlocked, often already at a load balancer in front of the server. How it is stored after that is a different question: hash the passwords, and encrypt what has to stay secret.`],
["A VPN makes HTTPS unnecessary", `A VPN protects your data only as far as the VPN server. From there on it travels as if there were no VPN, and the VPN provider can read everything that you send without HTTPS. HTTPS protects the whole way to the website.`]]});
// ==== net.internet ====
MORE({id:"net.internet",
wk:{t:"The same photo, the same cables: 12 seconds or 4?",
h:`<p>You send a photo of 4 MB to a friend. It has to cross three links, one after the other: your Wi-Fi, the cable of the provider, and your friend's Wi-Fi. Each link carries 1 MB per second. And a router has to take in a whole packet before it can send it on: this is called store and forward. After how many seconds is the photo there?</p>`,
steps:[
["1. The obvious way: the photo in one piece", `<p>Real packets are far smaller. But let's pretend that they aren't, and send the photo as it is. Link 1 needs 4 seconds for it. Only then does the first router have the whole photo and can send it on.</p>
<table class="trace"><tr><th>second</th><th>link 1</th><th>link 2</th><th>link 3</th></tr>
<tr><td>1 to 4</td><td>photo</td><td>free</td><td>free</td></tr>
<tr><td>5 to 8</td><td>free</td><td>photo</td><td>free</td></tr>
<tr><td>9 to 12</td><td>free</td><td>free</td><td>photo</td></tr></table>
<p>That makes 12 seconds. Look at the columns: at every moment, two of the three links have nothing to do. And the one that works is blocked for everybody else. A short "I'm late" from your sister has to wait behind 4 MB.</p>`],
["2. Cut the photo, and let the pieces overlap", `<p>Now cut the photo into 4 pieces of 1 MB. A router no longer waits for the photo, only for one piece. While piece 1 is on link 2, piece 2 can already use link 1.</p>
<p>What do you have to carry along? One number for each link: <b>when is it free again?</b> A piece can start on a link when two things are true: the piece has arrived there, and the link is free. So it starts at the later of these two times.</p>`],
["3. Trace it", `<table class="trace"><tr><th>second</th><th>link 1</th><th>link 2</th><th>link 3</th></tr>
<tr><td>1</td><td>piece 1</td><td>free</td><td>free</td></tr>
<tr><td>2</td><td>piece 2</td><td>piece 1</td><td>free</td></tr>
<tr><td>3</td><td>piece 3</td><td>piece 2</td><td>piece 1</td></tr>
<tr><td>4</td><td>piece 4</td><td>piece 3</td><td>piece 2</td></tr>
<tr><td>5</td><td>free</td><td>piece 4</td><td>piece 3</td></tr>
<tr><td>6</td><td>free</td><td>free</td><td>piece 4</td></tr></table>
<p>6 seconds instead of 12, with the same cables and the same photo. In seconds 3 and 4, all three links work at the same time. That is the whole trick.</p>`],
["4. The code", `<pre><code class="py">def arrival(pieces, links, seconds):
    free = [0] * links     # when is each link free again?
    for p in range(pieces):
        ready = 0          # when is this piece at link k?
        for k in range(links):
            start = max(ready, free[k])
            ready = start + seconds   # it has crossed link k
            free[k] = ready
    return ready

arrival(1, 3, 4), arrival(4, 3, 1)  # -&gt; (12, 6)</code></pre>
<p>The first call is the photo in one piece: 1 piece, 3 links, 4 seconds on each link. The second call is the photo in 4 pieces, with 1 second for each.</p>`],
["5. How small should a piece be?", `<p>So cut it even smaller? There is a price. Every packet needs its own addresses and numbers at the front, the headers: at least 20 bytes for IP and 20 for TCP. So a packet with 1,460 bytes of the photo is 1,500 bytes long, and one link needs 0.0015 seconds for it. Give such numbers to the code, here <code>arrival(2740, 3, 0.0015)</code>, and you get:</p>
<table class="trace"><tr><th>photo bytes in each packet</th><th>packets</th><th>seconds</th></tr>
<tr><td>4,000,000</td><td>1</td><td>12.00</td></tr>
<tr><td>1,000,000</td><td>4</td><td>6.00</td></tr>
<tr><td>1,460</td><td>2,740</td><td>4.11</td></tr>
<tr><td>100</td><td>40,000</td><td>5.60</td></tr>
<tr><td>10</td><td>400,000</td><td>20.00</td></tr></table>
<p>Too big is slow, and too small is slow as well. In the last line, 40 of every 50 bytes are headers. On most networks a packet may have up to 1,500 bytes, headers included. So 1,460 at most are left for the photo, and that is close to the best you can do here.</p>`],
["6. Two more gains, and the price", `<ul><li><b>Less to repeat.</b> If a packet gets lost, 1,460 bytes are sent again, and not 4 MB.</li>
<li><b>Room for others.</b> Your sister's message fits between two packets of the photo. As long as no queue has built up, it waits at each link only for the packet that is just being sent, 1.5 milliseconds at most. In step 1 it had to wait for the whole photo, up to 4 seconds.</li></ul>
<p>The price is 40 of 1,500 bytes, less than 3%, and a router that has to choose the next hop 2,740 times instead of once.</p>`],
["7. A formula, and the cases to test", `<p>When one piece crosses one link, call that a step. With n pieces and k links, you wait for n + k − 1 steps: the first piece needs k steps, and after that, one more piece arrives in every step. (It would be n × k steps if each piece waited until the one before it has arrived.)</p>
<p>Test it with only <b>one link</b>: 4 pieces then need 4 seconds, just like the photo in one piece. So cutting is faster only because several links can work at the same time. And think of links with different speeds: then the slowest one sets the pace.</p>
<p>Here you counted only the time to push a packet onto a link, the transmission delay. Two things come on top. A signal needs time for the distance, the propagation delay. And TCP starts slowly, because it first has to find out how much the links can carry.</p>`]]},
faq:[
["My Wi-Fi shows full bars, but no page loads. How can that be?", `<p>The bars only tell you about the first link: the radio between your device and your own router. Behind the router come many more links, and one of them can be down, often the line from your home to the provider. So Wi-Fi isn't the internet. It's only the first few metres of the way. If the other devices at home have the same problem, look at the router or the line, not at your phone.</p>`],
["Who owns the internet, and who gets my money?", `<p>Nobody owns the whole. But every network in it belongs to somebody: a provider, a company, a university. You pay your provider. Your provider pays bigger networks to carry its traffic further, or it swaps traffic with other networks for free, often at an internet exchange point. A few organisations hand out names and addresses, so that none is given twice. Your data doesn't run through them.</p>`],
["Can the networks in between read what I send?", `<p>They always see the two addresses on a packet: without them, they couldn't pass it on. They can read the content only if it isn't encrypted. With HTTPS it is. So the Wi-Fi in a café sees which server you talk to, and usually the name of the site too, but not what you read or type there.</p>`],
["What's the difference between a packet and a frame?", `<p>A packet travels the whole way and has the IP addresses of both ends on it. A frame is its wrapping inside one network, with the MAC addresses of two neighbours. A router takes the packet out of the old frame and puts it into a new one for the next link. So one packet crosses the world, in a new frame after every router.</p>`]],
myth:[
["Data for other continents goes by satellite", `Nearly all of it goes through cables on the sea floor: they carry far more. And a satellite that stays above one place is about 36,000 km up, so the trip up and down alone takes about a quarter of a second. Newer ones fly much lower and answer faster. But they too are mostly for places without a good cable: ships, planes, remote villages.`],
["If a packet gets lost, something is broken", `Routers throw packets away when more arrive than a link can carry and the queue is full. TCP notices the gap, sends the data again and slows down. So a little loss is normal. It is one way for the network to say "not so fast".`],
["While I'm connected to a website, a line is reserved for me", `That is how old phone calls worked. A TCP connection exists only in the two computers at the ends: both remember what was sent and what has arrived. The routers in the middle of the internet see only single packets.`],
["A router has to know every computer in the world", `It knows directions for whole blocks of addresses, just as a post office sorts by area and not by name. Your router at home needs even less: whatever isn't at home goes to the provider.`]]});
// ==== net.url ====
MORE({id:"net.url",
wk:{t:"You make the photo half as big. Why isn't the page faster?",
h:`<p>Somebody opens the page of a small hat shop for the first time. This is what the browser has to do:</p>
<ol><li>DNS takes 30 ms, then TCP 50 ms, then TLS 50 ms.</li>
<li>It loads the HTML: 120 ms. The HTML names three files: <code>main.css</code> (60 ms), <code>app.js</code> (90 ms) and the photo <code>hat.jpg</code> (400 ms).</li>
<li>It loads <code>more.css</code>: 60 ms. This file isn't named in the HTML, only in <code>main.css</code>.</li>
<li>It draws the first view, with text and buttons: 20 ms. For that it needs all the CSS and the script. The photo may come later.</li></ol>
<p>After how many milliseconds is the first view there? And which step would you make faster?</p>`,
steps:[
["1. The obvious way: add up all the times", `<p>30 + 50 + 50 + 120 + 60 + 90 + 400 + 60 + 20 = 880 ms, and nearly half of that is the photo. So you make the photo half as big and expect to save 200 ms. Then you measure again: the first view doesn't come a single millisecond earlier.</p>
<p>What went wrong? Adding up is right only when every step waits for the one before. DNS, TCP, TLS and the HTML do that. But as soon as the HTML is there, the browser asks for three files <b>at the same time</b>.</p>`],
["2. What to carry along: when is each step done?", `<p>For every step, ask: what must be there before it can start? And carry along one number for each step: <b>the time when it is done</b>. Then two rules are enough:</p>
<ul><li>A step starts when the last thing that it needs is done.</li><li>It is done when its own time has passed on top of that.</li></ul>
<p>It's like cooking. Rice and vegetables can cook side by side, but you can't serve before the slower one is ready.</p>`],
["3. Trace it", `<table class="trace"><tr><th>step</th><th>needs</th><th>start</th><th>done</th></tr>
<tr><td>dns</td><td>nothing</td><td>0</td><td>30</td></tr>
<tr><td>tcp</td><td>dns</td><td>30</td><td>80</td></tr>
<tr><td>tls</td><td>tcp</td><td>80</td><td>130</td></tr>
<tr><td>html</td><td>tls</td><td>130</td><td>250</td></tr>
<tr><td>main.css</td><td>html</td><td>250</td><td>310</td></tr>
<tr><td>app.js</td><td>html</td><td>250</td><td>340</td></tr>
<tr><td>hat.jpg</td><td>html</td><td>250</td><td>650</td></tr>
<tr><td>more.css</td><td>main.css</td><td>310</td><td>370</td></tr>
<tr><td>view</td><td>main.css more.css app.js</td><td>370</td><td>390</td></tr></table>
<p>The first view is there after 390 ms, not after 880. The photo needs 260 ms more, but the first view doesn't wait for it.</p>`],
["4. The code", `<pre><code class="py">def load(steps):
    done = {}
    for name, needs, ms in steps:
        start = max((done[n] for n in needs), default=0)
        done[name] = start + ms
    return done

steps = [("dns", [], 30), ("tcp", ["dns"], 50),
         ("tls", ["tcp"], 50), ("html", ["tls"], 120),
         ("main.css", ["html"], 60), ("app.js", ["html"], 90),
         ("hat.jpg", ["html"], 400),
         ("more.css", ["main.css"], 60),
         ("view", ["main.css", "more.css", "app.js"], 20)]
load(steps)["view"]  # -&gt; 390</code></pre>
<p><code>default=0</code> is for DNS, which needs nothing. And the list has to name each step after the steps that it needs. Otherwise <code>done[n]</code> isn't there yet.</p>`],
["5. Find the chain that decides", `<p>Start at the end and ask: which of the things that it needs came last? Ask the same about that step, and so on. The view waited for <code>more.css</code> (370). The script (340) and <code>main.css</code> (310) were there earlier. <code>more.css</code> waited for <code>main.css</code>, that one for the HTML, and before that came TLS, TCP and DNS.</p>
<p>Add up only these: 20 + 60 + 60 + 120 + 50 + 50 + 30 = 390. This longest chain is called the <b>critical path</b>. Only time that you save on it can bring the first view forward. The photo isn't on it.</p>`],
["6. Try out the improvements", `<table class="trace"><tr><th>change</th><th>first view</th><th>saved</th></tr>
<tr><td>hat.jpg takes half as long</td><td>390</td><td>0</td></tr>
<tr><td>app.js takes half as long</td><td>390</td><td>0</td></tr>
<tr><td>more.css is named in the HTML</td><td>360</td><td>30</td></tr>
<tr><td>app.js and more.css, both changes</td><td>330</td><td>60</td></tr></table>
<p>One more line in the HTML is the first change that helps. The browser now hears about <code>more.css</code> 60 ms earlier and loads both CSS files side by side. Why does it save only 30 ms, then? Because now the script comes last. So the smaller script, which brought nothing before, is suddenly worth it. <b>After every change, look for the longest chain again.</b></p>
<p>And the smaller photo? It isn't useless: the photo itself is there after 450 ms and not after 650. So first say what should be faster.</p>`],
["7. In real life, and the cases to test", `<p>The network tab in the developer tools of your browser draws each file as a bar. This picture is called a waterfall. Look for stairs: a file that starts only when another one ends.</p>
<p>Test the example with a file from <b>another host</b>. It needs its own DNS, TCP and TLS first. If <code>more.css</code> came from there, with the same times as above, 130 ms more would be on the critical path, and the first view would come after 520 ms.</p>
<p>Test a script with <code>defer</code> as well. This word in the HTML tells the browser to run the script only when it has read the whole HTML. The first view doesn't have to wait for such a script, so take it out of the needs. Here, that alone changes nothing, because the script wasn't the last to arrive.</p>
<p>Two things are left out here. A browser often starts on the files while the HTML is still coming in. And the files share the line, so a very big photo can slow down the others after all. The code itself is quick: it looks at each step and at each need once.</p>`]]},
faq:[
["What if I type words and not an address?", `<p>Then the browser makes an address out of them. If the text doesn't look like a web address, it opens your search engine, with your words in the query part of the URL. After that, all the steps of this lesson run for the page of the search engine. Many browsers also send your letters there while you are still typing, to show suggestions. So something happens even before you press Enter.</p>`],
["With HTTPS, can others see the full address that I open?", `<p>On the way they can see the host, but not the path and the query: those are inside the encrypted request. The host name usually shows up twice, in the DNS question and at the start of the TLS handshake. But the full address is usually kept at both ends: in the history of your browser and in the log files of the server. So never put a password into a URL.</p>`],
["Does every picture need all these steps again?", `<p>Usually not, if it comes from the same host: the connection is open already, so only the HTTP step is left. A picture from another host, such as an ad service, needs everything: a DNS question, a TCP connection and a TLS handshake. That happens for every new host, not for every picture. It's one reason why pages with many ads are slow.</p>`],
["Why does <code>http://</code> turn into <code>https://</code> by itself?", `<p>There are two ways. The server can answer the http request with a redirect: "come back with https". That costs extra round trips. Or the browser changes the address itself, before it sends anything: because the site asked for it on an earlier visit (HSTS), because the site is on a list inside the browser, or because the browser tries https first everywhere, as many newer ones do.</p>`],
["What's the difference between a URL, a host and a domain?", `<p>Take <code>https://shop.example.com/cart</code>. The whole thing is the URL. <code>shop.example.com</code> is the host: the name that DNS looks up. <code>example.com</code> is the domain: the part that somebody has registered and pays for. The owner can put as many hosts under it as they like, such as <code>shop</code> or <code>mail</code>, and each can be on another machine.</p>`]],
myth:[
["If the address starts with https, I can trust the site", `It means that nobody on the way can read along, and that the server really belongs to exactly this name. It doesn't say who is behind the name. Thieves can register one that looks almost right, and get a valid certificate for it. So read the name, letter by letter.`],
["In a private window, nobody sees which sites I open", `The steps are the same: a DNS question, a connection, a request. So your provider and the network at work see as much as before, and the site still sees your IP address. The window hides your visits only on your own device: close it, and its history and cookies are gone. It also starts without old files, so developers use it to see a first visit.`],
["With a faster internet contract, every page opens faster", `It shortens the download of big files. Small files mostly wait for round trips, and more megabits don't make those shorter: the distance counts. If the server is far away, a copy of the site near you helps much more. That is what a CDN is for.`],
["The server that answers is the one where the shop's program runs", `Often it's a CDN or a load balancer. It takes the call, usually does the TLS handshake too, and passes on what it can't answer itself. So the address that you get from DNS often says nothing about where the program really runs.`]]});
// ==== net.osi ====
MORE({id:"net.osi",
wk:{t:"84 bytes arrive at a server: which program are they for?",
h:`<p>This is what the network card of a server hands to the operating system: a row of bytes, without gaps or names. Each pair of digits is one byte, written in hexadecimal: after 9, the digits go on with a to f. There are ten bytes in each line, so that you can count.</p>
<pre><code>02 00 00 00 00 01 02 00 00 00
00 02 08 00 45 00 00 46 1c 46
40 00 39 06 bf 26 c6 33 64 07
cb 00 71 0a c9 3a 00 50 00 00
03 e9 00 00 13 89 80 18 01 f6
b4 9b 00 00 01 01 08 0a 00 a1
b2 c3 00 d4 e5 f6 47 45 54 20
2f 20 48 54 54 50 2f 31 2e 30
0d 0a 0d 0a</code></pre>
<p>Somewhere in there is a short web request. Which program has to get it, and what does it say?</p>`,
steps:[
["1. The obvious way: cut at fixed places", `<p>Without extras, the headers have 14 bytes for Ethernet, 20 for IP and 20 for TCP. (Ethernet also has 4 bytes at the very end, a checksum. The network card has taken them off already.) So skip the first 54 bytes and read the rest. What isn't text stays a number here:</p>
<pre><code>01 01 08 0a 00 a1 b2 c3
00 d4 e5 f6 GET / HTTP/1.0</code></pre>
<p>The request is there, but with 12 strange bytes in front of it. This TCP header has 32 bytes and not 20, because it carries two time stamps as an extra. That is very common. And the next frame can be different again: a UDP header, for example, has only 8 bytes.</p>`],
["2. What to carry along: where am I, and who reads next?", `<p>The bytes themselves hold the answer. For every header you can find out <b>how long it is, and what comes after it</b>. Count from 0 at the start of each header:</p>
<ul><li><b>Ethernet</b> has 14 bytes here. Bytes 12 and 13 say what is inside: <code>08 00</code> means IPv4.</li>
<li><b>IPv4:</b> the second digit of byte 0 is the length, in steps of 4 bytes. Byte 9 says what is inside: <code>06</code> means TCP.</li>
<li><b>TCP:</b> the first digit of byte 12 is the length, again in steps of 4 bytes. Bytes 2 and 3 are the port that it goes to, and a port stands for a program: <code>00 50</code> is 80, the web server.</li></ul>
<p>So carry two things along: the place where the next header starts, and who can read it.</p>`],
["3. Trace it", `<p>Follow it in the bytes above. "At" is the byte where a header starts, counted from 0. Byte 14, for example, is the fifth one in the second line: <code>45</code>. Its second digit is 5. And byte 9 of the IP header is byte 14 + 9 = 23, the fourth one in the third line: <code>06</code>.</p>
<table class="trace"><tr><th>at</th><th>header</th><th>length</th><th>inside</th></tr>
<tr><td>0</td><td>Ethernet</td><td>14</td><td>08 00: IPv4</td></tr>
<tr><td>14</td><td>IPv4</td><td>5 × 4 = 20</td><td>06: TCP</td></tr>
<tr><td>34</td><td>TCP</td><td>8 × 4 = 32</td><td>00 50: port 80</td></tr>
<tr><td>66</td><td>none</td><td>18</td><td>GET / HTTP/1.0</td></tr></table>
<p>Each row starts where the row above ends: 0 + 14 = 14, then 14 + 20 = 34, then 34 + 32 = 66. The rest is for the web server: a request for the start page, <code>/</code>. You see 14 characters there, not 18, because the last 4 bytes are two line ends, which you can't see.</p>`],
["4. The code", `<pre><code class="py">def ethernet(h):
    return 14, {0x0800: ipv4}.get(h[12] * 256 + h[13])

def ipv4(h):
    return h[0] % 16 * 4, {6: tcp}.get(h[9])

def tcp(h):
    port = h[2] * 256 + h[3]
    return h[12] // 16 * 4, {80: "web server"}.get(port)

def unwrap(frame):
    at, layer = 0, ethernet
    while callable(layer):       # a function reads the next header
        size, layer = layer(frame[at:])
        at += size
    return layer, frame[at:]

frame = bytes.fromhex(
    "0200000000010200000000020800450000461c4640003906bf26c633"
    "6407cb00710ac93a0050000003e900001389801801f6b49b00000101"
    "080a00a1b2c300d4e5f6474554202f20485454502f312e300d0a0d0a")
program, data = unwrap(frame)
program, data.decode().strip()  # -&gt; ('web server', 'GET / HTTP/1.0')</code></pre>
<p>Every small function gives back two things: the length of its header, and who comes next. For the second one, <code>get</code> looks up a number in a small table. <code>h[0] % 16</code> is the second digit of a byte, <code>h[12] // 16</code> is the first. Two bytes make one number: the first times 256, plus the second.</p>`],
["5. What this has to do with layers", `<p>Look at the three small functions. <code>ipv4</code> doesn't know whether the packet came over a cable or through the air. <code>tcp</code> doesn't know how long the IP header was. Each one reads its own header and names the next. And <code>unwrap</code> knows none of the details.</p>
<p>Now change something. IPv6 arrives? Write one function, and add one entry to <code>ethernet</code>: its number is <code>86 dd</code>. UDP? One function, and one entry in <code>ipv4</code>: its number is 17, in the bytes <code>11</code>. Everything else stays as it is. <b>That is what layers are for.</b></p>
<p>And the numbers in "layer 2" or "layer 3" say how far somebody unwraps. A switch stops after the first header, a router after the second. A load balancer on layer 4 reads the third, and one on layer 7 reads the request itself.</p>`],
["6. Cost, and the cases to test", `<p>Each small function looks at a few bytes only, however much data is inside. But <code>frame[at:]</code> copies the whole rest each time. A real system leaves the bytes where they are and only remembers the place. Test these frames:</p>
<ul><li><b>An unknown number.</b> Then <code>get</code> gives <code>None</code>, and the loop ends: nobody here can read on. A real computer throws such a packet away, sometimes with an error message to the sender.</li>
<li><b>A frame that stops too early.</b> If only 20 bytes arrive, byte 9 of the IP header is missing, and Python stops with an IndexError. If 60 arrive, nothing stops: the code reports an empty request, although a part of the TCP header is missing.</li>
<li><b>A frame with a VLAN tag.</b> Some networks mark each frame with 4 more bytes in front of the IP header. Bytes 12 and 13 are then <code>81 00</code>. With one more small function, and an entry for it in <code>ethernet</code>, the code can read these frames too.</li>
<li><b>A length that lies.</b> Anybody can send you such bytes. In a language that doesn't check, the program would then read memory that isn't part of the packet. Real security holes came from that. So compare every length with the bytes that have really arrived.</li></ul>`]]},
faq:[
["Why does nobody talk about layers 5 and 6?", `<p>Their jobs exist. Layer 5 starts and ends a conversation, and layer 6 looks after the form of the data, such as encoding and encryption. But on the internet the program does this itself, often with a library. So the TCP/IP model puts 5, 6 and 7 together into one layer. That's why you hear about layers 2, 3, 4 and 7 every day, and hardly ever about 5 and 6.</p>`],
["Where are these layers in my computer?", `<p>In different places. HTTP and TLS belong to the program, for example your browser. TCP, UDP and IP are part of the operating system, so every program can use them. Ethernet and Wi-Fi are the job of the network card and its driver. The door between the program and the system is called a socket: the program puts bytes in, and the layers below do the rest.</p>`],
["If every device has a MAC address, why do we need IP addresses?", `<p>A MAC address says which device it is, but not where it is. It's like a name without a street. To find a name anywhere in the world, every router would need a list of all devices. IP addresses are given out in blocks, so a router needs only one line for a whole network. IP finds the right network, and the MAC address finds the device inside it.</p>`],
["How does my laptop know the MAC address of the router?", `<p>It asks. The router's IP address is in the network settings of the laptop. So the laptop sends a question to everybody in the local network: "Who has 192.168.1.1?" The router answers with its MAC address, and the laptop remembers it for a while. This is called ARP. IPv6 does the same job with Neighbor Discovery.</p>`],
["Can I ping port 443?", `<p>No. Ping uses ICMP, which sits directly in an IP packet: that is layer 3. Ports belong to TCP and UDP, one layer higher. So ping can show that a machine answers, but it says nothing about a port. To test a port, try to open a connection to it, for example with <code>nc -vz example.com 443</code>.</p>`]],
myth:[
["Every device works on exactly one layer", `The number only says how far a device reads to do its job. A router decides by the IP header (layer 3), but it also has to receive frames (2) and signals (1). Your laptop has all the layers. And one box can do several jobs: the router at home is a switch too.`],
["The server answers ping, so the website is fine", `Ping only shows that layers 1 to 3 work. The web server may be stopped: then the connection is refused (layer 4). Or it runs but has a bug: then you get an error 500 (layer 7). A layer that works says nothing about the layers above it.`],
["TCP/IP is one protocol", `It's the name of a whole family: IP, TCP, UDP, ICMP and more. It's called after its two best-known members. A video call over UDP is TCP/IP as well, although there is no TCP in it.`],
["Every protocol belongs to exactly one layer", `The model is a map, and some protocols don't fit. TLS sits between TCP and HTTP. ARP connects layers 2 and 3. QUIC does the work of TCP and TLS together. In an interview, say what a protocol does and what it runs on. That counts more than the number.`]]});
