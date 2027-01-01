// ==== net.ip ====
MORE({id:"net.ip",
wk:{t:"256 addresses, four groups: who gets which block?",
h:`<p>A school has one network, <code>192.168.10.0/24</code>, with 256 addresses. Now it wants to keep four groups apart, each in a network of its own: 20 cameras, 100 laptops, 50 phones, and a link between 2 routers. (The numbers already include the router that each group needs.) Which block of addresses does each group get?</p>`,
steps:[
["1. The obvious way: four equal pieces", `<p>Four groups, so cut the network into four. Each piece has 64 addresses, a /26. But the first address of a block (network) and the last one (broadcast) can't be used, so 62 are left. That's too few for 100 laptops. And the 2 routers would get 62 addresses and use 2 of them.</p>
<p>So the blocks need different sizes. That is allowed: every block can have its own number after the slash. (Network people call this VLSM, variable-length subnet masks.)</p>`],
["2. Two rules for every block", `<p><b>The size is a power of two:</b> 4, 8, 16, 32, 64, 128 and so on, because each free bit doubles it. Take the smallest one that holds the devices plus 2. So 20 cameras need 32 addresses, 100 laptops need 128, 50 phones need 64, and 2 routers need 4.</p>
<p><b>It starts at a multiple of its size.</b> A block of 128 can start at .0 or at .128, but not at .32. Why? All its addresses must be the same in the front bits. From .32 to .159, they aren't: .127 is <code>01111111</code> and .128 is <code>10000000</code>, so already the first of these eight bits is different.</p>`],
["3. One after the other, and why that fails", `<p>What do you have to carry along? One number: <b>the first address that is still free</b>. Round it up to the next multiple of the size, and there the block starts. Take the groups in the order of the list:</p>
<table class="trace"><tr><th>group</th><th>size</th><th>free from</th><th>gets</th></tr>
<tr><td>20 cameras</td><td>32 (/27)</td><td>.0</td><td>.0 to .31</td></tr>
<tr><td>100 laptops</td><td>128 (/25)</td><td>.32</td><td>.128 to .255</td></tr>
<tr><td>50 phones</td><td>64 (/26)</td><td>none</td><td>no room</td></tr></table>
<p>It doesn't fit, although the four blocks together need only 32 + 128 + 64 + 4 = 228 addresses. The laptops couldn't start at .32, so there is a gap from .32 to .127.</p>`],
["4. The biggest group first", `<p>You could go back and fill the gap. But it's easier not to make one:</p>
<table class="trace"><tr><th>group</th><th>size</th><th>free from</th><th>gets</th></tr>
<tr><td>100 laptops</td><td>128 (/25)</td><td>.0</td><td>.0 to .127</td></tr>
<tr><td>50 phones</td><td>64 (/26)</td><td>.128</td><td>.128 to .191</td></tr>
<tr><td>20 cameras</td><td>32 (/27)</td><td>.192</td><td>.192 to .223</td></tr>
<tr><td>2 routers</td><td>4 (/30)</td><td>.224</td><td>.224 to .227</td></tr></table>
<p>Now nothing has to be rounded up. After a block of 128, the next free address is a multiple of 128, so it's also a multiple of 64, of 32 and of 4. That leaves no gaps, so this order works whenever the sizes add up to 256 or less. Here .228 to .255 stay free for later. The biggest block that still fits there has 16 addresses, from .240 on.</p>`],
["5. The code", `<pre><code class="py">def plan(groups, total=256):
    free, blocks = 0, []
    for devices in sorted(groups, reverse=True):
        size, prefix = 4, 30
        while size &lt; devices + 2:
            size, prefix = size * 2, prefix - 1
        start = -(-free // size) * size    # round up
        if start + size &gt; total:
            return None                    # no room
        blocks.append(f".{start}/{prefix}")
        free = start + size
    return blocks

plan([20, 100, 50, 2])  # -&gt; ['.0/25', '.128/26', '.192/27', '.224/30']</code></pre>
<p>The blocks come back with the biggest group first: 100, 50, 20, 2. In the <code>while</code> loop you see the rule once more: one bit less for the network, and the block is twice as big. And <code>//</code> always rounds down, so the two minus signs make it round up.</p>`],
["6. Cost, and the cases to test", `<p>The code sorts the groups, O(n log n), and goes through them once. The real cost comes later: a block can't easily grow, because its neighbour starts right behind it. So plan for the devices of the next few years, not only for those of today.</p>
<ul><li><b>62 or 63 devices.</b> 62 + 2 is exactly 64. With one more, the group needs 128 addresses.</li>
<li><b>Two groups of 126.</b> They fill the network up to the last address.</li>
<li><b>Groups of 100, 100 and 50.</b> No order helps, because the sizes add up to 320. The answer is <code>None</code>: you need a bigger network, for example a /23.</li>
<li><b>A link between 2 routers</b> may also be a /31: two addresses, and both can be used. This special rule is only for links with two ends, and the code doesn't know it.</li>
<li><b>In a cloud</b>, the provider keeps a few more addresses in every block for itself. Then "plus 2" isn't enough.</li></ul>`]]},
faq:[
["My laptop says 192.168.1.40, but a website shows me another address. Which one is right?", `<p>Both. 192.168.1.40 is a private address. It works only inside your home, and many other homes use the same one. When a packet leaves your home, your router puts a public address in its place. Websites see that one, and it's the same for all the devices in your home. This is called NAT, and it gets its own lesson later.</p>`],
["What do /32 and /0 mean?", `<p>In a /32, all 32 bits are fixed, so it's exactly one address. You often see it in firewall rules that let in a single machine. In a /0, no bit is fixed, so it's every IPv4 address there is. <code>0.0.0.0/0</code> in such a rule means "the whole internet". Before you open a port for it, ask yourself whether really everybody should get in.</p>`],
["Can two programs use the same port?", `<p>Normally two programs can't wait for connections on the same port of the same address. The second one gets the error "address already in use". But one server program can have thousands of connections on port 443 at the same time. Each of them comes from another client address or another client port, and that keeps them apart. This is what the 5-tuple is for.</p>`],
["What's the difference between 127.0.0.1 and 0.0.0.0?", `<p><code>127.0.0.1</code>, also called localhost, always means "this computer itself" (inside a container: the container itself). <code>0.0.0.0</code> isn't the address of a machine. If a server program listens on it, that means "on all addresses of this computer". So a test server on 127.0.0.1 can be reached only from your own laptop. On 0.0.0.0, others in the network can reach it too, if no firewall stops them.</p>`],
["Who gives my laptop its address?", `<p>In most networks, a DHCP server does. At home, that is usually your router. The laptop joins and asks everybody: "Who has an address for me?" It gets one for a limited time, together with the prefix length, the address of the router and the address of a DNS server. Servers often have a fixed address instead, because others must be able to find them.</p>`]],
myth:[
["An address that ends in .0 or .255 can't belong to a device", `That's right in a /24. But what counts is where the block starts and ends. In 10.0.0.0/23, the addresses 10.0.0.255 and 10.0.1.0 lie in the middle, and devices can use them. In 192.168.1.0/26, on the other hand, .63 is the last address and can't be used.`],
["Port 443 always means HTTPS", `A port number is an agreement, not a law. A program can wait on any free port, and some people run SSH on 443 to get through a firewall. The number tells you what to expect. What is really there, you only find out by talking to it.`],
["The /24 travels along with every packet", `A packet carries two addresses, but no prefix length. That is a setting in each device, which uses it to decide "directly or through the router?". So two laptops in one network can have different settings by mistake. Then some connections work and others don't, and that is hard to find.`],
["An IP address shows who somebody is", `It belongs to a network, and a device often has it only for a while. Behind one address there can be a family, an office or thousands of phone customers. A website can look up the provider and guess roughly the region. But which customer had the address at that moment, only the provider knows.`]]});
// ==== net.dns ====
MORE({id:"net.dns",
wk:{t:"The move on Friday: who still ends up at the old server?",
h:`<p>On Friday at 18:00 your shop moves to a new server, and you change its A record. The TTL is 24 hours. Three busy resolvers serve your customers. On Thursday they asked for your address at these times: London at 19:02, Sydney at 06:04, Lima at 16:01 (all on your clock). Each has so many users that it asks again as soon as its copy has run out.</p>
<p>Until when does each of them send people to the old server? And what could you have done?</p>`,
steps:[
["1. The obvious way: change the record, and done", `<p>At 18:00 you change the record. You open the shop on your laptop, and there is the new site. So you switch the old server off. Soon customers from London, Sydney and Lima call: they can't open the shop.</p>
<p>Why did it work for you? Your resolver had no copy of the address, so it had to ask and got the new one. The other three still have a copy, and it says: old server. Your own test shows only what your own resolver knows.</p>`],
["2. What to carry along: until when is the copy good?", `<p>Nobody tells a resolver that a record has changed. It asks only when it has no copy, or when its copy has run out. So carry one time along for each resolver: <b>until when is its copy good?</b> That is the time when it asked, plus the TTL that it got with the answer.</p>
<p>If this time comes before the move, the resolver asks again and gets the old address once more. The first question after the move brings the new one.</p>`],
["3. Trace it", `<table class="trace"><tr><th>resolver</th><th>asks</th><th>gets</th><th>good until</th></tr>
<tr><td>London</td><td>Thu 19:02</td><td>old</td><td>Fri 19:02</td></tr>
<tr><td>London</td><td>Fri 19:02</td><td>new</td><td>Sat 19:02</td></tr>
<tr><td>Sydney</td><td>Thu 06:04</td><td>old</td><td>Fri 06:04</td></tr>
<tr><td>Sydney</td><td>Fri 06:04</td><td>old</td><td>Sat 06:04</td></tr>
<tr><td>Sydney</td><td>Sat 06:04</td><td>new</td><td>Sun 06:04</td></tr>
<tr><td>Lima</td><td>Thu 16:01</td><td>old</td><td>Fri 16:01</td></tr>
<tr><td>Lima</td><td>Fri 16:01</td><td>old</td><td>Sat 16:01</td></tr>
<tr><td>Lima</td><td>Sat 16:01</td><td>new</td><td>Sun 16:01</td></tr></table>
<p>After the move, London is wrong for about 1 hour, Sydney for about 12 and Lima for about 22. That has nothing to do with the distance. It only depends on when each one asked for the last time before the move. In the worst case it takes a whole TTL.</p>`],
["4. The second try: lower the TTL one hour before", `<p>"Then make the TTL shorter first", says a friend. So imagine that you set it to 5 minutes on Friday at 17:00, and change the address at 18:00. What gets better for these three? Nothing at all.</p>
<p>They asked before 17:00, so they hold copies that are good for 24 hours. And because the copies are good, they don't ask, and don't hear about the 5 minutes until it's too late. <b>A copy keeps the TTL that it came with.</b></p>`],
["5. Lower it one whole TTL earlier", `<p>No copy lives longer than 24 hours. So lower the TTL more than 24 hours before the move, for example on Thursday at 17:00. By Friday at 17:00 every old copy has run out, and all new ones live only 5 minutes. Until when does each resolver give out the old address?</p>
<table class="trace"><tr><th>resolver</th><th>TTL stays at 24 hours</th><th>5 min, set 1 hour before</th><th>5 min, set 25 hours before</th></tr>
<tr><td>London</td><td>Fri 19:02</td><td>Fri 19:02</td><td>Fri 18:02</td></tr>
<tr><td>Sydney</td><td>Sat 06:04</td><td>Sat 06:04</td><td>Fri 18:04</td></tr>
<tr><td>Lima</td><td>Sat 16:01</td><td>Sat 16:01</td><td>Fri 18:01</td></tr></table>
<p>Now nobody is wrong for more than 5 minutes. The rule: <b>first lower the TTL, then wait for one whole old TTL, then move.</b></p>`],
["6. The code", `<pre><code class="py">DAY = 24 * 60            # all times in minutes, from Thursday 0:00
MOVE = DAY + 18 * 60     # Friday, 18:00

def minutes_late(asked, lowered):
    now = asked
    while now &lt; MOVE:              # it gets the old address
        ttl = 5 if now &gt;= lowered else DAY
        now += ttl                 # then it asks again
    return now - MOVE

def late(lowered):                 # London, Sydney, Lima
    asked = [19 * 60 + 2, 6 * 60 + 4, 16 * 60 + 1]
    return [minutes_late(a, lowered) for a in asked]

late(MOVE - 60), late(MOVE - 25 * 60)  # -&gt; ([62, 724, 1321], [2, 4, 1])</code></pre>
<p><code>lowered</code> is the moment when you set the TTL to 5 minutes. The result says for how many minutes after the move each resolver still gives out the old address: 724 minutes are 12 hours and 4 minutes.</p>`],
["7. The price, and the cases to test", `<p>With a TTL of 5 minutes, a busy resolver asks 288 times a day and not once. And more visitors have to wait for a fresh answer. So raise the TTL again when the move is over.</p>
<ul><li><b>A resolver without a copy.</b> It gets the new address at once. That was your own resolver in step 1.</li>
<li><b>TTL lowered 23 hours before.</b> One hour too late: whoever asked in the hour before that can still be wrong for up to an hour.</li>
<li><b>The new server has a fault.</b> You change the record back, and while the TTL is low, nearly everybody is back within 5 minutes.</li>
<li><b>Programs that don't stick to the TTL.</b> They exist. So leave the old server on until nobody asks it any more.</li></ul>`]]},
faq:[
["Is www.example.com the same as example.com?", `<p>For DNS they are two different names, and each one needs its own record. Most owners lead both to the same website, for example with a CNAME for <code>www</code>. The web server then often sends the browser from one name to the other, so that everybody ends up with the same one. If a record is missing, the site opens with www and not without it, or the other way round.</p>`],
["Can DNS send a name to port 3000, or to a path like /blog?", `<p>Don't count on it. An A record holds an address and nothing else, so the browser takes the usual port: 443 for https. (SRV records can name a port, but browsers don't read them. The newer HTTPS records can too, but not every browser goes by it.) The path goes to the web server later, inside the request. If your program listens on port 3000, put a web server or a load balancer in front of it. That one listens on 443 and passes the requests on.</p>`],
["I've bought a domain. Why doesn't my website appear?", `<p>So far you only own the name. Even if your web server runs already, two more things must be right. First, the servers for your ending, such as <code>.com</code>, must know which name servers are responsible for your domain: those are the NS records, and you set them where you bought the name. Second, your records must be on these name servers, such as an A record with the address of your web server. Often one company does both, but they are two different jobs.</p>`],
["I've created the record, but my laptop says that the name doesn't exist. Why?", `<p>Perhaps you tried the name before the record was there. Resolvers also remember the answer "this name doesn't exist" (NXDOMAIN) for a while. The SOA record of the domain says for how long. So wait, or ask the authoritative server directly with <code>dig @ns1.example.com</code> and the name. Next time, create the record first and try the name afterwards.</p>`],
["Who finds the address of ns1.example.com, if that server knows everything about example.com?", `<p>That looks like a circle: to ask ns1.example.com, you need its address, and only ns1.example.com knows it. The <code>.com</code> servers break the circle. They store the address of this name server too, and send it along when they say whom to ask next. Such an extra address is called a glue record.</p>`]],
myth:[
["A DNS change is sent out to all servers in the world", `Nobody sends anything to the resolvers. Each one keeps its own copy and asks again when the TTL is over. So with a TTL of 300 seconds, a changed A record needs about five minutes. The famous two days belong to another change: for the name servers of a domain, <code>.com</code> gives out a TTL of 48 hours.`],
["Every website has its own IP address", `Many sites can share one address. The browser sends the name along, in the TLS handshake and in the <code>Host</code> header, so the server knows which site you want. And a big site has many addresses. So an address alone often doesn't tell you which site it is.`],
["There are only 13 root servers", `There are 13 names, from a to m. Behind each name stand several machines, more than a thousand in total and spread over the world. Your question goes to one that is near in the network. Resolvers don't even need them often, because they keep the answers of the root for a long time.`],
["A faster DNS server makes my downloads faster", `DNS is asked before the connection starts. After that, the data flows without it. A quicker resolver can save some milliseconds each time you open a new name, but your line doesn't get any faster.`]]});
// ==== net.proxy ====
MORE({id:"net.proxy",
wk:{t:"Two slow phones, and nobody else gets a turn",
h:`<p>On a website you can send in a photo, and the app makes a small copy of it. Behind the site there are two <b>workers</b>. A worker is a running copy of the app, and it looks after one visitor at a time.</p>
<p>Four people press "Send" at the same moment. Ana and Ben are at the beach and have a bad line: their photos need 9 seconds to arrive. Cleo and Dev have a good line: 1 second. After that, the work takes 1 second for each photo. When is Cleo's photo done?</p>`,
steps:[
["1. The obvious way: the phones talk to the app", `<p>A worker takes the next visitor, waits until the whole photo has arrived, and does the work. Ana and Ben come first, so they get the two workers. All times are in seconds, and "starts" is the moment when a worker turns to this visitor.</p>
<table class="trace"><tr><th>visitor</th><th>upload</th><th>starts</th><th>done</th></tr>
<tr><td>Ana</td><td>9</td><td>0</td><td>10</td></tr>
<tr><td>Ben</td><td>9</td><td>0</td><td>10</td></tr>
<tr><td>Cleo</td><td>1</td><td>10</td><td>12</td></tr>
<tr><td>Dev</td><td>1</td><td>10</td><td>12</td></tr></table>
<p>Cleo has a good line and still waits 12 seconds, because two strangers at the beach have a bad one. (Can't the photo come in while Cleo is waiting? Only a first small piece of it. There's no room for more until a worker starts to read.)</p>`],
["2. What do the workers do all that time?", `<p>"Both workers are busy, so we need more of them." Many people think of that first. But look closer. Of the 10 seconds for Ana, the worker <b>works</b> for 1. For the other 9 it waits for the next piece of the photo.</p>
<p>More workers would help. But each one needs memory of its own, only to wait. And if a thousand people at the beach send a photo, you'd need a thousand. So ask another question: <b>who else could do the waiting?</b></p>`],
["3. Two connections instead of one", `<p>Put a reverse proxy in front. It doesn't let Ana's connection through to the app. It has <b>two connections</b>: one with the phone, and later one of its own with the app. So each side can go at its own speed.</p>
<p>The proxy collects the photo until all of it is there. Only then does it ask the app, and hands over everything in one go. The two stand next to each other, so that takes almost no time: we count it as 0. Collecting like this is called <b>buffering</b>. (nginx does it unless you tell it not to. In some other proxies you have to switch it on.)</p>
<p>To work out the times, carry one number along for each worker: <b>when is it free again?</b> That's when its last photo is done. The work on a photo starts when two things are true: the photo is complete, and a worker is free.</p>`],
["4. Trace it", `<table class="trace"><tr><th>visitor</th><th>there at</th><th>starts</th><th>done</th></tr>
<tr><td>Cleo</td><td>1</td><td>1</td><td>2</td></tr>
<tr><td>Dev</td><td>1</td><td>1</td><td>2</td></tr>
<tr><td>Ana</td><td>9</td><td>9</td><td>10</td></tr>
<tr><td>Ben</td><td>9</td><td>9</td><td>10</td></tr></table>
<p>Cleo waits 2 seconds and not 12. The photo that is complete first goes first, so a quick phone overtakes a slow one. Ana and Ben lose nothing: they are done after 10 seconds, as before. And from second 2 to second 9, both workers are free for other visitors.</p>`],
["5. The code", `<pre><code class="py">def done_at(phones, proxy, work=1, workers=2):
    free = [0] * workers          # when is each one free again?
    done = {}
    order = sorted(phones, key=phones.get) if proxy else phones
    for who in order:
        w = free.index(min(free))          # who is free first?
        if proxy:
            ready = max(free[w], phones[who])
        else:
            ready = free[w] + phones[who]
        free[w] = done[who] = ready + work
    return done

phones = {"Ana": 9, "Ben": 9, "Cleo": 1, "Dev": 1}
[done_at(phones, p)["Cleo"] for p in (False, True)]  # -&gt; [12, 2]</code></pre>
<p><code>ready</code> is the moment when a worker is there and the whole photo too. With the proxy, the photos are sorted by the time when they are complete. The rest of the difference is <code>+</code> or <code>max</code>. Without the proxy, you wait for a worker and <b>then</b> for the photo. With it, you wait for both <b>at the same time</b>.</p>`],
["6. What it costs", `<p>Somebody still waits for Ana's phone. But for the proxy that's cheap. It doesn't need a worker for each phone: one thread can watch thousands of connections, and acts only when something arrives. (How that works is part of the lesson about sockets.) What it needs is room for the photos, in memory or on the disk, until they are complete.</p>
<p>The second price: the app hears about a photo only when all of it is there. It can't say "that's too big" after the first few bytes. So give the proxy a limit for the size.</p>
<p>Big answers work the same way in the other direction. The app hands them over at once, and the proxy passes them on as slowly as the phone needs. But some answers should appear bit by bit, such as a chat answer that is typed out word by word. For those, you switch the buffering off.</p>`],
["7. The cases to test", `<ul><li><b>Only quick phones.</b> With Cleo and Dev alone, both ways take 2 seconds. The proxy brings nothing here.</li>
<li><b>Slow work.</b> Let every photo arrive in 1 second, and let the work take 9. The last one is done after 20 seconds without the proxy, and after 19 with it. A proxy takes the waiting off the app, not the work.</li>
<li><b>Slow on purpose.</b> An attacker opens connections and sends one byte now and then. Without a proxy, two of them are enough to block this app. A proxy has room for many of them, and you can give it a time limit after which it hangs up.</li>
<li><b>An app that can wait cheaply itself,</b> with <code>asyncio</code> or Node.js for example. Then slow phones don't block it, and you need other reasons for a proxy.</li></ul>`]]},
faq:[
["My app can already answer browsers. Why do people put nginx in front of it?", `<p>Because the two are good at different things. The app does the real work: orders, prices, accounts. The proxy does the work around it: it looks after the certificate, sends pictures and scripts without asking the app, collects slow uploads, and refuses what is too big. You can also restart one copy of the app after the other, and your visitors hardly notice. And the small server that comes with many web frameworks is only made for trying things out on your own computer.</p>`],
["Is a VPN just another word for a forward proxy?", `<p>No, although both send your traffic through another computer. A VPN usually takes everything that your device sends, whatever program it comes from, and encrypts it as far as the VPN server. A forward proxy usually handles only web traffic, and only from programs that are set up to use it. The way to the proxy isn't always encrypted. With both, whoever runs the computer in the middle can see which sites you visit.</p>`],
["How can the school's proxy block a site if HTTPS is encrypted?", `<p>By its name. Before the encrypted conversation starts, the browser has to tell the proxy where it wants to go: <code>CONNECT games.example:443</code>. The proxy looks the name up in its list. If it's allowed, the proxy opens the connection, and from then on it only passes on bytes that it can't read. So it can block a whole site, but not a single page of it. To see more, the owner has to install a root certificate of their own on every device.</p>`],
["If TLS ends at the reverse proxy, what protects the data behind it?", `<p>Often nothing, unless you do something about it. From the proxy to the servers the data then travels as plain text, and somebody who gets into that network can read it. So the proxy can encrypt it again for this last part. That takes a little computing time. The other way is a layer 4 proxy that opens nothing: then only the server can read the data. But such a proxy can't keep copies or choose a server by the path.</p>`],
["At work, my browser opens every site, but <code>git</code> and <code>curl</code> don't get out. Why?", `<p>The company probably lets traffic out only through its forward proxy. The browser finds the proxy in the settings of the computer. Many command line tools don't look there. They read variables that you set in the terminal. The two most important ones: <code>HTTPS_PROXY</code> is the address of the proxy, and <code>NO_PROXY</code> lists the names that they should reach directly. If you then get a certificate error, the proxy probably opens HTTPS, and the tool has to know the company's root certificate too.</p>`]],
myth:[
["A reverse proxy works backwards, from the server to the client", `Requests go the same way as always: from the client to the server. "Reverse" only means that the roles are swapped. The proxy stands in for the servers, and not for the clients.`],
["With a proxy in front, nobody can reach my server directly", `Only if you close the direct way. If the server still answers on its own address, whoever finds it can go round the proxy and all its filters and limits, and write any <code>X-Forwarded-For</code> they like. So let the firewall accept connections from the proxy only.`],
["My app's log shows nothing, so the request never arrived", `Perhaps the proxy answered it: from its cache, with a 502, or with a 413 because the upload was too big. (nginx refuses more than 1 MB until you change that.) So read the log of the proxy too. It helps if the proxy gives each request a number and the app writes it down.`],
["Behind a forward proxy, I'm invisible", `The website usually sees the address of the proxy and not yours. But your login and your cookies still say who you are. And the owner of the proxy can see every site that you visit through it. You aren't invisible, you only trust somebody else.`]]});
// ==== net.troubleshoot ====
MORE({id:"net.troubleshoot",
wk:{t:"The shop works for you, but not for three customers",
h:`<p>Since yesterday, some customers of a shop see a warning instead of the start page: the certificate has expired. You try it on your laptop, and the shop opens. So you ask around, and for five people you write down what they use:</p>
<ul><li>Ana: <b>warning</b>. Phone, mobile network, IPv6, public DNS.</li>
<li>Ben: <b>warning</b>. Phone, home network, IPv6, public DNS.</li>
<li>Dev: <b>warning</b>. Phone, home network, IPv6, provider's DNS.</li>
<li>You: works. Laptop, office network, IPv4, provider's DNS.</li>
<li>Cleo: works. Phone, home network, IPv4, provider's DNS.</li></ul>
<p>(Public DNS means a resolver that everybody may use, in place of the provider's own. Whether somebody uses IPv4 or IPv6, a "what is my IP" website can tell them.) What is broken?</p>`,
steps:[
["1. The obvious way: try it yourself", `<p>You go through the layers from the bottom up. <code>dig</code> gives the right address. The port is open. The certificate is good for two more months. The answer is 200. Everything is fine, so you restart the web server, just in case. The warnings go on.</p>
<p>None of these tests was wrong. But they all tested the way from <b>your</b> laptop, and that way was never broken. Test from the place where it fails. And if you can't go there, compare.</p>`],
["2. What does each report tell you?", `<p>At first, everything that these people use is a suspect: the phone, the network, the kind of address, the DNS server. Then there are two rules:</p>
<ul><li><b>It fails</b> for somebody. Then the cause is one of the things that this person uses. Cross out all the others.</li>
<li><b>It works</b> for somebody. Then all the things that this person uses are fine. Cross them out.</li></ul>
<p>So carry one thing along: <b>the list of suspects that are left</b>. (This is right as long as there's only one cause. More about that at the end.)</p>`],
["3. Trace it", `<table class="trace"><tr><th>who</th><th>shop</th><th>cleared</th><th>suspects</th></tr>
<tr><td>Ana</td><td>fails</td><td>start</td><td>phone, mobile, IPv6, public DNS</td></tr>
<tr><td>Ben</td><td>fails</td><td>mobile</td><td>phone, IPv6, public DNS</td></tr>
<tr><td>Dev</td><td>fails</td><td>public DNS</td><td>phone, IPv6</td></tr>
<tr><td>you</td><td>works</td><td>nothing</td><td>phone, IPv6</td></tr>
<tr><td>Cleo</td><td>works</td><td>phone</td><td>IPv6</td></tr></table>
<p>Stop for a moment after Dev. Three people see the warning, and all three use a phone. "So it's the phones!" Many searches go wrong right here. Only Cleo shows that phones are fine: <b>the people for whom it works are just as important</b>. And your own test? It cleared nothing, because you use neither of the two suspects.</p>`],
["4. The code", `<pre><code class="py">def suspects(fails, works):
    left = set.intersection(*fails)    # what all of them use
    for things in works:
        left = left - things           # it works with these
    return left

fails = [{"phone", "mobile", "IPv6", "public DNS"},
         {"phone", "home", "IPv6", "public DNS"},
         {"phone", "home", "IPv6", "provider DNS"}]
works = [{"laptop", "office", "IPv4", "provider DNS"},
         {"phone", "home", "IPv4", "provider DNS"}]
suspects(fails, works)  # -&gt; {'IPv6'}</code></pre>
<p>The two rules are the two lines with a comment. The order of the reports doesn't matter.</p>`],
["5. From a suspect to a proof", `<p>A suspect isn't a proof. Perhaps these three share something that you never asked about. So test it, and <b>change only this one thing</b>. You take a computer that has both kinds of address and type two commands (the output is shortened):</p>
<pre><code>$ curl -4 -I https://shop.example
HTTP/2 200
$ curl -6 -I https://shop.example
curl: (60) SSL certificate problem:
certificate has expired</code></pre>
<p>It's the same computer, the same network and the same minute. Only the kind of address is different. Now it's proven.</p>`],
["6. From the suspect to the cause", `<p>Where does a computer get the shop's IPv6 address? From DNS, but from a record of its own: A is for IPv4, AAAA is for IPv6.</p>
<pre><code>$ dig +short A shop.example
203.0.113.20
$ dig +short AAAA shop.example
2001:db8::7</code></pre>
<p><code>2001:db8::7</code> is the <b>old server</b>. When the shop moved last month, somebody changed the A record and forgot the AAAA record. The old server went on working, so nobody noticed. Yesterday its certificate ran out.</p>
<p>In step 1, <code>dig</code> showed you only half: if you don't name a type, it asks for the A record. And look where the fault is. The warning came from TLS, but the cause is in DNS, at the very bottom. <b>An error tells you who noticed the trouble, not who caused it.</b></p>`],
["7. The cost, and the cases to test", `<p>Comparing costs nothing. Asking people costs time, so ask for the things in which they differ: network, kind of address, DNS, country, device, logged in or not.</p>
<ul><li><b>Several suspects are left.</b> Find somebody who uses only one of them, or change one thing yourself, as in step 5.</li>
<li><b>No suspect is left.</b> Then there are two faults at once, or only two things together cause the trouble, or a report is wrong, or the cause isn't on your list. Sort the reports by the exact error, and compare again inside each group.</li>
<li><b>It comes and goes.</b> Then "works" may be luck. Let people try ten times.</li>
<li><b>After the repair,</b> test with <code>-6</code> again. Resolvers keep the old record until its TTL is over, so some people still get the warning for a while.</li></ul>`]]},
faq:[
["How do I find out whether the fault is on my side or on theirs?", `<p>Change one end at a time. First open another website. If that fails too, the fault is probably on your side or at your provider. If it works, try the broken site on another device, and then in another network: switch your phone from Wi-Fi to mobile data. If the site opens there, look at your own network. If it fails everywhere, the fault is most likely on their side, and you can't repair it. Big services often have a status page where you can look.</p>`],
["If I can remember only one command, which one?", `<p><code>curl -v https://shop.example</code>. It goes through all the layers in one go and writes each one down: which address it found, whether the connection opened, which certificate came, what it asked and what the server answered. The last line that looks good tells you how far it got. Then take the special tool for the next layer: <code>dig</code> for DNS, <code>nc</code> for the port, <code>openssl</code> for the certificate.</p>`],
["How do I test a new server before DNS points to it?", `<p>Not with <code>https://203.0.113.20</code>. Then the certificate usually doesn't fit, and the server doesn't know which of its sites you want. Keep the name, and replace only the answer of DNS: <code>curl --resolve shop.example:443:203.0.113.20 https://shop.example</code>. For a browser, a line in the <code>hosts</code> file of your computer does the same. In this way you can also test a single server behind a load balancer.</p>`],
["The error only comes now and then. How do I catch it?", `<p>One good test proves nothing then. Let a small script ask every few seconds, and write down the time, the status code and how long it took. After an hour, look for a pattern. About every third request fails? Perhaps one of three servers is broken. Always at the full hour? Look for a job that starts then. Only after a quiet night? Perhaps a firewall forgets connections that nobody uses.</p>`],
["Connect timeout and read timeout: what's the difference?", `<p>With a connect timeout, not even the first "hello" was answered. Nobody is there, or a firewall swallows the packets, and the server hasn't seen your request. With a read timeout, the connection was open and your request was sent, but no answer came in time. So the way usually works, and the server is slow or stuck, for example behind a slow database. Be careful then: the work may be done all the same. Don't just send a payment again.</p>`]],
myth:[
["After the restart it works again, so the problem is solved", `The cause is still there, and it can come back. The restart has also wiped out traces: open connections, what was in memory, sometimes even logs. If you have to restart because people are waiting, save what you can see first, and go on looking for the cause afterwards.`],
["Nobody has changed anything, so nothing can be broken", `Some things run out by themselves: certificates, passwords, disk space. And often somebody else did change something: the provider, a partner, the cloud. So don't only ask "what did we change?". Ask "what is different from yesterday?".`],
["1% packet loss does no harm: 99% arrive", `TCP usually takes a lost packet as a sign that the line is full, and slows down each time. On a long way, 1% loss can push a fast download down to a small part of its speed. (Newer methods such as BBR suffer less.) So a little loss is worth a look.`],
["With the firewall switched off it works, so leave it off", `That was only the test, and it says: a rule is missing. The firewall's log can often tell you the same without opening anything. So switch it on again, and allow exactly what is needed: this port, from these addresses. An open door is open for everybody.`]]});
// ==== net.http2 ====
MORE({id:"net.http2",
wk:{t:"One big photo, two small files: who waits for whom?",
h:`<p>A page has a big photo at the top and a menu below it. So the browser asks for three files, in this order: <code>photo.jpg</code>, <code>menu.css</code> and <code>menu.js</code>. The photo has 8 pieces, the style file has 1, and the script has 2. They all come over one connection, and the line carries one piece after the other: one at time 1, the next at time 2, and so on.</p>
<p>The menu works only when both of its files are complete. When is that?</p>`,
steps:[
["1. The obvious way: one file after the other", `<p>On a connection with HTTP/1.1, the answers come whole, in the order of the questions. The photo comes at the times 1 to 8, the style file at 9, and the script at 10 and 11.</p>
<p>The menu needs only three pieces, and it waits until 11 for them. In truth it's even longer. The browser asks for the next file only when the last one is complete, so each file also costs a trip to the server and back. We leave these trips out here.</p>
<p>(A browser opens about six such connections. But when six big files are on their way, the next one has to wait just like this.)</p>`],
["2. Why doesn't HTTP/1.1 mix them?", `<p>Because the browser couldn't sort the pieces. In HTTP/1.1 an answer is a row of bytes, and nothing on it says which file it belongs to. The browser only knows: the first answer is for the first question.</p>
<p>HTTP/2 puts a <b>label</b> on every piece. Each question with its answer is a <b>stream</b> and has a number. A piece with this number on it is called a <b>frame</b>. Now the pieces of different files may come in any order, and the browser puts each one into the right box.</p>`],
["3. What to carry along", `<p>The server keeps <b>a queue of files</b>, and for each one how many pieces are still to be sent. It takes the file at the front and sends one piece of it. If something is left, the file goes to the back of the queue. So the files take turns.</p>
<p>The browser keeps <b>one box for each stream</b>, and puts each piece into the box with its number.</p>`],
["4. Trace it", `<p>The queue starts as photo, css, js. After the first piece it is css, js, photo, and so on. The last three columns count the pieces in the browser's boxes. Bold means: the file is complete.</p>
<table class="trace"><tr><th>time</th><th>piece of</th><th>photo</th><th>css</th><th>js</th></tr>
<tr><td>1</td><td>photo</td><td>1</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td>css</td><td>1</td><td><b>1</b></td><td>0</td></tr>
<tr><td>3</td><td>js</td><td>1</td><td><b>1</b></td><td>1</td></tr>
<tr><td>4</td><td>photo</td><td>2</td><td><b>1</b></td><td>1</td></tr>
<tr><td>5</td><td>js</td><td>2</td><td><b>1</b></td><td><b>2</b></td></tr>
<tr><td>6 to 11</td><td>photo</td><td><b>8</b></td><td><b>1</b></td><td><b>2</b></td></tr></table>
<p>The menu works at 5 and not at 11. The photo pays for it: it's complete at 11 and not at 8.</p>`],
["5. The code", `<pre><code class="py">def done_at(files, mixed):
    queue, clock, done = list(files), 0, {}
    while queue:
        name, left = queue.pop(0)          # whose turn is it?
        send = 1 if mixed else left        # one piece, or all
        clock += send
        if left &gt; send:
            queue.append((name, left - send))   # to the back
        else:
            done[name] = clock
    return done

files = [("photo", 8), ("css", 1), ("js", 2)]
done_at(files, mixed=True)  # -&gt; {'css': 2, 'js': 5, 'photo': 11}</code></pre>
<p>With <code>mixed=False</code> you get HTTP/1.1: the photo at 8, the style file at 9, the script at 11.</p>`],
["6. Not a faster line, but a better order", `<p>Look at the end: the last piece arrives at 11, whatever you do. The line carries one piece at a time, and there are eleven. So HTTP/2 doesn't make the line faster. It decides <b>who waits for whom</b>. And taking turns isn't even the best order:</p>
<table class="trace"><tr><th>order</th><th>photo</th><th>css</th><th>js</th></tr>
<tr><td>one by one</td><td>8</td><td>9</td><td>11</td></tr>
<tr><td>taking turns</td><td>11</td><td>2</td><td>5</td></tr>
<tr><td>urgent first</td><td>11</td><td>1</td><td>3</td></tr></table>
<p>In the last row, the server sends the two small files first, because the page needs them most. The server doesn't know what the page needs, so the browser says how urgent each file is, in a header called <code>priority</code>. But it's only a wish, and not every server follows it.</p>`],
["7. The cost, and the cases to test", `<p>Each frame begins with 9 bytes for its length, its kind and the number of its stream. After that come up to 16,384 bytes of content, or more if the receiver allows it. So the labels cost next to nothing.</p>
<ul><li><b>Two files of the same size.</b> Take two scripts with 5 pieces each. One by one, they are complete at 5 and 10. Taking turns, at 9 and 10. So mixing makes one of them later and the other not a bit earlier.</li>
<li><b>The small files first.</b> If the browser asks for them before the photo, HTTP/1.1 is just as good here: 1, 3 and 11. But a browser often hears about a small file only when the big one is already on its way. With HTTP/2, the small one can still overtake.</li>
<li><b>A lost packet.</b> All streams share one TCP connection, and TCP holds back everything behind a gap. The labels don't help then. That's the part that HTTP/3 changes.</li></ul>`]]},
faq:[
["Stream, frame, packet: what's the difference?", `<p>A <b>stream</b> is one question with its answer. It's cut into <b>frames</b>, and each frame carries the number of its stream. TCP knows nothing about either of them. It puts the bytes into <b>packets</b>, just as they fit. So one packet can hold frames of several streams, and a big frame can need several packets. That's why, over TCP, one lost packet can hold up streams that have nothing to do with it.</p>`],
["Do I have to change my program to use HTTP/2 or HTTP/3?", `<p>Usually not. Methods, status codes and headers mean the same as before. You switch the new version on where the browsers arrive: in the web server, the load balancer or the CDN. Your app behind it can go on speaking HTTP/1.1. Two small things are different on the line: header names are always in small letters, and the words after the status code ("Not Found") are gone. So your code shouldn't depend on either of them.</p>`],
["How does the browser know which version a server speaks?", `<p>It asks during the TLS handshake. The browser sends a list, "I speak h2 and http/1.1", and the server picks one. That costs no extra trip, and it's called ALPN. HTTP/3 is different, because it needs UDP. The server mentions it in a header of an earlier answer (<code>Alt-Svc</code>) or in DNS, and then the browser tries it. The network tab of your browser can show you the protocol of each request.</p>`],
["Since we use HTTP/2, one of our servers does almost all the work. Why?", `<p>Your load balancer probably shares out connections, not requests. A layer 4 load balancer picks a server once, when a connection opens. With HTTP/2, a client sends all its requests over one connection and keeps it open, so they all land on the same server. With thousands of visitors, that evens out. But when only a few services call each other, one server is busy and the others have little to do. A layer 7 load balancer helps, because it picks a server for each request.</p>`],
["Is HTTP/1.1 out of date?", `<p>No. It's easy to build and to read, and almost every tool speaks it. Between a proxy and an app in the same data centre, a trip takes so little time that waiting for your turn hardly matters. And for one big download, there's nothing to mix. HTTP/2 pays off where a browser far away loads many files, and HTTP/3 most of all where packets get lost on the way.</p>`]],
myth:[
["HTTP/3 runs over UDP, so parts of a page can get lost", `UDP is only the envelope. Inside it, QUIC numbers its packets, confirms them and sends lost data again, just as TCP does. Why UDP, then? Because many routers and firewalls on the way let only TCP and UDP through. A completely new kind of packet wouldn't get far.`],
["My load balancer speaks HTTP/2, so my app gets HTTP/2 as well", `Each connection has a version of its own. The browser can speak HTTP/2 with the load balancer, while the load balancer speaks HTTP/1.1 with your app. For a website that's fine. But gRPC needs HTTP/2 on the whole way, so check that part too.`],
["<code>curl -v</code> shows me lines of text, so HTTP/2 is text", `The tool translates it for you. On the line, HTTP/2 is binary: frames with numbers in front, and compressed headers. So you can't type a request by hand into <code>nc</code> any more, as you can with HTTP/1.1. Use tools that know the protocol, such as <code>curl</code> or your browser.`],
["HTTP/2 works only with HTTPS", `The standard also allows it without encryption, and services inside a data centre sometimes use it that way. But browsers speak HTTP/2 only over TLS. So for a website the sentence is true in practice. For HTTP/3 it's always true: TLS is built into QUIC.`]]});
// ==== net.sockets ====
MORE({id:"net.sockets",
wk:{t:"One slow phone, and the chat gets slow for everybody",
h:`<p>A chat server sends every message to three phones, one after the other: first to Ana, then to Ben, then to Cleo. Every second, somebody writes something: message 1 at second 1, message 2 at second 2, and so on.</p>
<p>Ben is sitting in a train, and the line to Ben's phone carries only one message in 3 seconds. After ten minutes, even the newest message on each of the three phones is more than six minutes old. But the server has almost nothing to do. What is going on?</p>`,
steps:[
["1. The obvious way: send to one after the other", `<p>This is the loop that sends a message. At your desk, with three phones, it works perfectly:</p>
<pre><code>for phone in phones:
    phone.sendall(message)</code></pre>
<p>When the chat gets slow, many people think: "The server is too weak." But its processor has almost nothing to do. The server isn't working, it's waiting. The question is: for whom?</p>`],
["2. What sendall really does", `<p>It doesn't bring the message to Ben. It only puts the bytes into the <b>send buffer</b>, a piece of memory that the operating system keeps for each connection. From there the system sends them, as fast as the line allows. A message leaves the buffer only when Ben's phone has confirmed it.</p>
<p>So <code>sendall</code> is usually done at once, even if the line is slow. But if the buffer is full, it waits for room. And the whole loop waits with it: Cleo, who comes after Ben, and every message after this one.</p>
<p>In this example, the buffer has room for 4 messages. (Real ones often hold much more. That's why the fault doesn't show in a short test.)</p>`],
["3. What to carry along", `<p>Write down for each message <b>when it leaves Ben's buffer</b>. The line needs 3 seconds for it, and it can only start when the message before it is gone.</p>
<p>A new message finds room when the message 4 places before it has left. Until then, <code>sendall</code> waits.</p>`],
["4. Trace it", `<p>The second column says how many messages are in Ben's buffer when the server comes with the next one. The last column says when this message leaves the buffer. All times are in seconds.</p>
<table class="trace"><tr><th>no.</th><th>in the buffer</th><th>to Cleo at</th><th>late by</th><th>gone at</th></tr>
<tr><td>1</td><td>0</td><td>1</td><td>0</td><td>4</td></tr>
<tr><td>2</td><td>1</td><td>2</td><td>0</td><td>7</td></tr>
<tr><td>3</td><td>2</td><td>3</td><td>0</td><td>10</td></tr>
<tr><td>4</td><td>2</td><td>4</td><td>0</td><td>13</td></tr>
<tr><td>5</td><td>3</td><td>5</td><td>0</td><td>16</td></tr>
<tr><td>6</td><td>4, full</td><td>7</td><td>1</td><td>19</td></tr>
<tr><td>7</td><td>4, full</td><td>10</td><td>3</td><td>22</td></tr>
<tr><td>8</td><td>4, full</td><td>13</td><td>5</td><td>25</td></tr>
<tr><td>9</td><td>4, full</td><td>16</td><td>7</td><td>28</td></tr></table>
<p>Look at message 6. The buffer is full, so it waits for message 2, which is 4 places before it. That one is gone at 7, and only then does Cleo get message 6.</p>
<p>For five seconds all is well. Then the buffer is full, and from now on the server gets rid of only one message in 3 seconds: as many as Ben's line takes. With every message, the delay grows by 2 seconds. <b>The slowest phone sets the pace for everybody.</b></p>`],
["5. The code", `<pre><code class="py">def late(n, trip=3, room=4):
    gone = []              # when each message leaves the buffer
    now = 0
    for message in range(1, n + 1):
        now = max(now, message)           # written at this second
        if message &gt; room:
            now = max(now, gone[-room])   # sendall waits for room
        start = max(now, gone[-1]) if gone else now
        gone.append(start + trip)
    return now - n         # Cleo gets message n this much later

[late(n) for n in (5, 6, 9, 60)]  # -&gt; [0, 1, 7, 109]</code></pre>
<p><code>gone[-room]</code> is the time when the message 4 places before leaves. Message 60, which somebody writes after one minute, comes almost two minutes late.</p>`],
["6. The repair: never wait for one phone", `<p>Give each phone a <b>waiting list of its own</b> in your program. A new message goes on every list, and that takes almost no time. Then the server gives each phone only as much as its buffer can take. (With an event loop, the system reports which sockets have room.) Now Ana and Cleo get every message at once, whatever Ben's line does.</p>
<p>But Ben's list grows: one message comes each second, and one leaves only every 3 seconds. After an hour, about 2,400 are waiting. With a thousand such phones, each in a different chat, and 1 kB for each message, that's 2.4 GB, and in the end the server runs out of memory. So <b>every list needs a limit</b>. What happens at the limit depends on what an old message is still worth:</p>
<ul><li><b>A chat:</b> close Ben's connection. The phone connects again later and asks for what it has missed.</li>
<li><b>A live score:</b> throw away the old ones and keep only the newest.</li>
<li><b>A file for one person:</b> wait. Nobody else is held up.</li></ul>
<p>When a slow receiver holds up the sender, it's called <b>backpressure</b>. In an interview, say where it builds up and what you do about it.</p>`],
["7. The cases to test", `<ul><li><b>A line that is just quick enough.</b> With <code>trip=1</code>, nothing is ever late. The trouble starts only when more comes in than goes out.</li>
<li><b>A bigger buffer.</b> With <code>room=100</code>, the chat runs well for two and a half minutes, and then it gets slow in the same way. A buffer helps against a short break, not against a line that is always too slow.</li>
<li><b>A thread for each client.</b> That doesn't help if each thread sends to everybody. Sooner or later, all of them are stuck at Ben.</li>
<li><b>The train goes into a tunnel.</b> Now nothing is confirmed any more, and <code>sendall</code> can wait for many minutes. So every call that can wait needs a time limit.</li></ul>`]]},
faq:[
["Socket, port, connection: what's the difference?", `<p>A <b>port</b> is a number: it says which program on a computer is meant. A <b>connection</b> is the link between two programs, known by both addresses and both ports. A <b>socket</b> is what your program holds in its hand: its own end of a connection. (A listening socket has no partner. It waits for new ones.) So a web server can have one port, thousands of connections, and a socket for each of them.</p>`],
["The server needs a fixed port. What about the client?", `<p>Any free one will do. The server's port must be known, because others have to find it. But the client speaks first, and the server answers to the address and port that it sees. So if you call <code>connect</code> without <code>bind</code>, the operating system picks a free port with a high number. That's how two programs on your laptop can talk to the same server without getting mixed up: same address, two different ports.</p>`],
["How long does <code>recv</code> wait?", `<p>For ever, if you don't say anything else. When the other computer loses its power, no message comes that could tell you, and your program just goes on waiting. So set a limit, for example <code>sock.settimeout(10)</code>. After 10 seconds without data you get an exception, and you decide what to do. Look for this setting in your libraries too: the Python library <code>requests</code> has no time limit until you give it one.</p>`],
["What does a server look like with UDP?", `<p>It's shorter. There are no connections, so there's no <code>listen</code> and no <code>accept</code>. One socket is enough for everybody: <code>data, addr = sock.recvfrom(2048)</code> gives you one message of up to 2,048 bytes and its sender, and <code>sock.sendto(answer, addr)</code> sends one back. Messages stay whole, so you don't need framing. But they can get lost, come twice or change places, and your program has to live with that.</p>`],
["Will I ever write socket code at work?", `<p>Rarely. For websites and APIs you use an HTTP library, for a database its driver. They use sockets inside. You need sockets yourself for a protocol of your own, for example in a game or for a machine. But it often helps to know them: "connection refused", "broken pipe", time limits, full buffers and "too many open files" (each socket counts as one) all come from this level.</p>`]],
myth:[
["After <code>accept()</code>, the conversation goes on at a new port", `At a new socket, yes, but not at a new port. On the server's side, all of them use the port that the clients called, for example 443. The operating system tells them apart by the address and port of the client. That's why a firewall has to open only this one port.`],
["<code>recv(1024)</code> waits until 1,024 bytes are there", `1024 is only the most that you want to have. <code>recv</code> returns as soon as anything is there, even a single byte. If you need exactly 1,024 bytes, call it again and again, and collect the pieces until you have enough.`],
["<code>listen(5)</code> means that at most five clients can be connected", `The number is only for those who wait at the door: their handshake is done, but your program hasn't called <code>accept</code> for them yet. After that they don't count any more. A server with a short queue can have thousands of clients, if it accepts them quickly.`],
["An event loop makes a program faster", `It makes waiting cheap, not working. While the loop calculates something for one client, all the others stand still. So it's right for a chat, where most clients are silent most of the time. Work that keeps the processor busy is better spread over several processes.`]]});
// ==== net.nat ====
MORE({id:"net.nat",
wk:{t:"Both routers let in only answers, so who can start the call?",
h:`<p>Cleo and Dev want to make a video call. Cleo's laptop is at home behind a router, and Dev's phone is at home behind another one. The packets should go straight from one to the other: that's the shortest way, and nobody has to pay for a server in the middle.</p>
<p>But both routers let in only answers: packets from an address and port that somebody inside has already written to. So who can start?</p>`,
steps:[
["1. The obvious way: send it to Dev's address", `<p>Dev's phone has the address 192.168.1.31. That's no help to Cleo, because it counts only inside Dev's home. In Cleo's home, the printer may have the same one.</p>
<p>So Cleo's laptop takes the public address of Dev's router. The packet gets there, but nobody inside has written to Cleo, so the router has no entry for it and throws it away. If Dev starts, the same happens at Cleo's router.</p>`],
["2. Ask somebody outside for your own address", `<p>There's a second problem: Cleo's laptop doesn't know under which address and port the world sees it. The router changes them on the way out and doesn't tell the laptop.</p>
<p>So the laptop sends a packet to a server on the internet and asks: "Where did this come from?" The answer is: "From 203.0.113.7, port 40001." Such a server is called a <b>STUN server</b>. Dev's phone asks too and gets 198.51.100.20, port 50001.</p>
<p>Now each of them has to learn the other one's address. The server of the chat app passes it on. That works, because both have connected to this server themselves.</p>`],
["3. What to carry along", `<p>Write down for each router <b>whom it lets in</b>. A packet that goes <i>out</i> makes the entry: when Cleo writes to Dev, Cleo's router lets Dev in from then on.</p>
<p>And here is the trick: the entry is there even if the packet is thrown away at the other end.</p>`],
["4. Trace it", `<p>Now both send to each other, again and again. The two columns in the middle show whom the routers let in once this packet is on its way. (They also let in the STUN server. The table leaves it out.)</p>
<table class="trace"><tr><th>packet</th><th>Cleo's router lets in</th><th>Dev's router lets in</th><th>arrives?</th></tr>
<tr><td>Cleo to Dev</td><td>Dev</td><td>nobody</td><td>no</td></tr>
<tr><td>Dev to Cleo</td><td>Dev</td><td>Cleo</td><td>yes</td></tr>
<tr><td>Cleo to Dev</td><td>Dev</td><td>Cleo</td><td>yes</td></tr></table>
<p>The first packet is lost, but it has opened Cleo's own router for Dev. So Dev's packet gets in. On its way out, it has opened Dev's router for Cleo, and now the way is free in both directions. This is called <b>hole punching</b>.</p>`],
["5. The code", `<pre><code class="py">def arrived(packets):
    sent, result = set(), []
    for src, dst in packets:
        sent.add((src, dst))               # opens the sender's router
        result.append((dst, src) in sent)  # has dst written before?
    return result

cleo, dev = "203.0.113.7:40001", "198.51.100.20:50001"
packets = [(cleo, dev), (dev, cleo), (cleo, dev)]

arrived(packets)  # -&gt; [False, True, True]</code></pre>
<p>One set is enough for both routers. A packet gets in if the set has the same pair the other way round. It doesn't matter who starts.</p>`],
["6. When it fails: a new port for every partner", `<p>The trick needs a router that uses the same port for Dev as for the STUN server. Some routers take a new port for every partner. This is called a <b>symmetric NAT</b>. If both routers do it, the addresses from the STUN server are worth nothing:</p>
<table class="trace"><tr><th>packet</th><th>from port</th><th>to port</th><th>arrives?</th></tr>
<tr><td>Cleo to Dev</td><td>40002</td><td>50001</td><td>no</td></tr>
<tr><td>Dev to Cleo</td><td>50002</td><td>40001</td><td>no</td></tr>
<tr><td>Cleo to Dev</td><td>40002</td><td>50001</td><td>no</td></tr></table>
<p>Dev sends to port 40001, but there only the STUN server is let in. The port for Dev is 40002. But Cleo's laptop doesn't know that, so it can't tell Dev. The other way round, it's the same.</p>
<p>What still works is a server in the middle, a <b>TURN server</b>. Both sides connect to it, and it passes every packet on. That's the expensive way: with 2 Mbit/s in each direction, it receives 1.8 GB in an hour and has to send out just as much. So apps try the direct way first.</p>`],
["7. The cases to test", `<ul>
<li><b>Both are in the same home.</b> Then the private addresses usually work, and apps try these first.</li>
<li><b>Only one router takes new ports.</b> Then it depends on the other one. If it checks only the address and not the port, the call still gets through.</li>
<li><b>A long silence.</b> The entries run out, and the way is closed again. So both sides keep sending small packets, even when nobody speaks.</li>
<li><b>IPv6.</b> Nobody changes the addresses, but the firewall in a home router usually lets in only answers too. So both sides still have to send.</li>
</ul>`]]},
faq:[
["What does \"NAT type: strict\" on my games console mean?", `<p>The console has tested how your router treats packets from outside. "Strict" usually means: only the exact address and port that your console has written to may answer, or the router takes a new port for every partner. So your console can't connect directly to some of the other players. Often it helps to switch on UPnP in the router. Then the console can ask the router to open a port. The price: every other program in your home can ask for that too.</p>`],
["How can I reach my computer at home when I'm somewhere else?", `<p>Three ways are common. A forwarding rule in the router is quick, but everybody on the internet can knock at that port. With a VPN server in your router, only somebody with the key gets in. Or your computer at home makes the first step: it stays connected to a server outside, and you come in through this connection. The first two need a public address of your own. The third one works without it.</p>`],
["How can I see whether my provider uses carrier-grade NAT?", `<p>Compare two IPv4 addresses: the one that your router shows for its internet side, and the one that a "what is my IP" website shows. If they differ, there's a second NAT on the way, usually at your provider. An address between 100.64.0.0 and 100.127.255.255 in your router is a clear sign, because this range is reserved for it. Then a forwarding rule in your own router isn't enough: the packets are already stopped at the second NAT.</p>`],
["Is a router with NAT a kind of proxy?", `<p>No, though both stand in the middle and hide the addresses behind them. NAT changes only addresses and ports. There's still one connection, from your laptop to the website, and the router needn't understand what is sent. A proxy ends your connection and opens a second one of its own. So it can do more, for example answer from a cache or refuse a request. But for that it has to understand the protocol, for example HTTP.</p>`],
["How does the router know that a connection is over?", `<p>With TCP it can read along: when both sides have said goodbye, it soon deletes the entry. UDP has no goodbye. There the router only has a clock: if nothing has passed for a while, the entry goes. For TCP it needs the clock too, because a laptop that loses its Wi-Fi can't say goodbye. In home routers, this time is usually much shorter for UDP than for TCP.</p>`]],
myth:[
["Behind one public address, 65,535 connections are the limit", `Not in total. Many NATs also look at who sends the answer. Then one port can serve two connections at once, if they go to two different servers. The ports run out only when very many connections go to the same server. That does happen, for example when a whole company uses one service.`],
["I opened the port for my friends, so only they can use it", `A normal forwarding rule looks only at the port, not at who is knocking. And there are programs that search the whole internet for open ports, day and night. So what listens there needs a password and the latest updates. Delete the rule when you don't need it any more.`],
["A server in a private subnet can't give data away", `The NAT gateway stops those who want to come in, not those who want to go out. A harmful program on that server can send your data to any address on the internet. If this mustn't happen, limit the way out as well: allow only the destinations that the server needs.`],
["NAT needs ports, so a ping can't get through", `It can. A ping has no port, but it carries another number, which comes back in the answer. The router uses that one in the same way. Any number will do for NAT, as long as the other side sends it back unchanged.`]]});
// ==== net.routing ====
MORE({id:"net.routing",
wk:{t:"A cable breaks, and two routers send packets in circles",
h:`<p>Three routers stand in a row: A, B and C. Behind C is a school. Every 30 seconds, each router tells its neighbours how many steps (hops) it is to the school: C says 1, B says 2, A says 3. That's all they say.</p>
<p>Then a digger cuts the cable between B and C. Now the school can't be reached from A or B. But for three minutes, they go on sending packets for it back and forth between them. Why?</p>`,
steps:[
["1. The obvious way: believe the neighbour", `<p>B notices that the cable is dead and deletes its line for the school. A moment later, A's next message comes in: "3 steps to the school."</p>
<p>That looks like a way round the damage. So B writes down: 4 steps, via A. From now on, B sends packets for the school to A.</p>`],
["2. What the number doesn't say", `<p>A's 3 steps are A, B, C. They lead <b>through B itself</b>, and over the broken cable. But A only says "3", and B can't see from a number which way it means.</p>`],
["3. What to carry along", `<p>Each router keeps one line for the school: <b>how many steps, and via whom</b>. When a neighbour says <i>n</i>, the new number would be <i>n</i> + 1. A router takes it in two cases:</p>
<ul>
<li>It's smaller than its own number, or it had no way at all.</li>
<li>It comes from the neighbour that it sends to anyway. Then it counts even if it's worse, because the way leads through this neighbour.</li>
</ul>
<p>RIP works like this, an old protocol of the distance-vector kind.</p>`],
["4. Trace it", `<p>A and B take turns. Each row shows both lines after the message has arrived.</p>
<table class="trace"><tr><th>message</th><th>A's line</th><th>B's line</th></tr>
<tr><td>none yet</td><td>3 via B</td><td>no way</td></tr>
<tr><td>A says 3</td><td>3 via B</td><td>4 via A</td></tr>
<tr><td>B says 4</td><td>5 via B</td><td>4 via A</td></tr>
<tr><td>A says 5</td><td>5 via B</td><td>6 via A</td></tr>
<tr><td>B says 6</td><td>7 via B</td><td>6 via A</td></tr>
<tr><td>A says 7</td><td>7 via B</td><td>8 via A</td></tr></table>
<p>Each believes the other and adds 1. This is called <b>counting to infinity</b>. In RIP, "infinity" is 16: it means that a place can't be reached. B gets there with the 13th message, after three minutes.</p>
<p>Until then, A sends each packet for the school to B, and B sends it back. Only the <b>TTL</b> ends that: each router takes off 1, and at 0 the packet is thrown away. If a packet comes to A with 64, it crosses this one cable 63 times.</p>`],
["5. The first repair: don't tell B what you know from B", `<p>A may not offer B a way that leads via B. So A says nothing about the school, and B knows at once that no way is left. This is called <b>split horizon</b>, and RIP uses it.</p>
<p>In a ring of three routers it isn't enough. There, B's own old way can come back to B via the two others, and neither of them has broken the rule.</p>`],
["6. The better repair: say the whole way", `<p>If A says "A, B, C" and not only "3", B finds its own name in the list and refuses. Let's add a second way, a longer one via D, E and F:</p>
<pre><code class="py">def choose(me, offers):
    good = [way for way in offers if me not in way]
    return [me] + min(good, key=len) if good else None

offers = [["A", "B", "C"], ["D", "E", "F", "C"]]

choose("B", offers)  # -&gt; ['B', 'D', 'E', 'F', 'C']</code></pre>
<p>The way via A is shorter, but it leads back to B. So B takes the longer one via D. Without D, the answer is <code>None</code>: B knows at once that the school can't be reached.</p>
<p>BGP does this between the networks of the internet: each offer carries the list of networks on the way. The price is longer messages. OSPF solves it differently: every router gets the whole map and works out the ways itself.</p>`],
["7. The cases to test", `<ul>
<li><b>The cable is mended.</b> C says 1, B writes down 2, and with B's next message A writes down 3. Good news needs one message per router. Only bad news is slow.</li>
<li><b>There's another way, but a long one.</b> If A can also get there in 8 steps, the counting stops as soon as the number via B is higher than that.</li>
<li><b>A limit other than 16.</b> With 64, B needs 15 minutes. With 8, it needs only one, but then no place may be more than 7 steps away.</li>
<li><b>Messages at once, not every 30 seconds.</b> Then the counting is over much sooner. But the routers still count.</li>
<li><b>The news is still on its way.</b> For a moment, some routers have the new table and others the old one. Then short circles can happen with OSPF and BGP too. That's why every packet has a TTL.</li>
</ul>`]]},
faq:[
["Does my laptop have a routing table too?", `<p>Yes, a short one. It mostly says two things: send directly to everything in your own network, and send the rest to the router (the default route). To see it, type <code>ip route</code> on Linux, <code>netstat -rn</code> on a Mac or <code>route print</code> on Windows. Look again while a VPN is on: usually there are new lines, and they lead your packets into the VPN.</p>`],
["Does my router at home use OSPF or BGP?", `<p>Usually neither. It has only one way out, so there's nothing to compare: the default route leads to your provider. OSPF is useful where one organisation has many routers and several ways, for example a university. BGP is for networks that are connected to several others: providers, clouds, big companies. You may meet it when you connect a company with a cloud, because it tells each side the address ranges of the other.</p>`],
["Routing and forwarding: isn't that the same?", `<p>They're two jobs. <b>Forwarding</b> is the quick one: a packet comes in, the router looks into its table and sends it on. A big router does that many millions of times a second. <b>Routing</b> is the slow one: the routers talk to each other and work out what should be in the table. In interviews, they are often called data plane and control plane. If the talking stops, a router can still forward packets for a while with its old table.</p>`],
["What does a router do if two ways are equally good?", `<p>Many routers use both. But they share out the <b>connections</b>, not the single packets: they work out a number from the addresses and ports, and this number picks the way. So the packets of one connection usually stay on one way and don't overtake each other. The other side of it: a big download over one connection can't use both ways at once. The name for this is ECMP (equal-cost multipath).</p>`],
["Can I choose the way that my packets take?", `<p>Only the first piece. You can choose your provider, or a VPN, which takes your packets to its own server first. After that, each router decides for itself. IP does have an option for writing stops into a packet, but many routers throw such packets away, because attackers can misuse it. A company with several providers can do a little more: it chooses through which one its packets leave.</p>`]],
myth:[
["The TTL of a packet is a time in seconds", `In practice, it counts routers. Each one takes off 1, and the one that gets to 0 throws the packet away. IPv6 calls it "hop limit", which fits better. In DNS, a TTL really is a time in seconds. So it's the same three letters for two different things.`],
["With anycast, a packet goes to all the places that share the address", `It goes to one of them. Each router on the way has a next hop for this address and sends the packet there, as with any other address. Somebody in another country may end up at another place. Sending one packet to many receivers is called multicast.`],
["Fewer routers on the way means a quicker connection", `Not necessarily. One step through a cable under the ocean usually takes longer than ten steps in a city, because light needs about 5 ms for 1,000 km of glass fibre. And a queue at one crowded router can cost more than several empty ones. So compare times, not the number of steps.`],
["The internet always finds a way round a fault", `Only if there is a second way. A home usually has one line to one provider, and if that line is cut, no router can help. And a whole company can vanish although all its cables are fine. If it stops announcing its addresses with BGP, the routers of the other networks no longer have a line for them.`]]});
