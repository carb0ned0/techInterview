// ==== sec.firewall ====
MORE({id:"sec.firewall",
wk:{t:"Only port 443 is open. Why does nobody see the page?",
h:`<p>A small shop has one server. Two programs run on it: the website, on port 443, and a database, on port 5432. Customers need the website. Nobody outside needs the database.</p>
<p>In front of the server stands a filter with two lists of ports: one for packets that come <b>in</b>, one for packets that go <b>out</b>. If the port that a packet wants to reach isn't on the list, the packet is dropped. What do you write on the two lists?</p>`,
steps:[
["1. The obvious lists, and an empty screen", `<p>In: 443, for the customers. Out: nothing, because the server has no reason to call anybody. That looks neat and strict.</p>
<p>A customer's phone sends a packet to port 443, and it gets in. The server answers. But an answer is a packet too. It wants to go <i>out</i>, and that list is empty. So it is dropped, and the phone waits for a page that never comes.</p>`],
["2. Which port does the answer want?", `<p>Every conversation has two ports, one at each end. The server's port is 443. The phone picks a free one for itself, say 50312, and the next phone will probably pick a different one. (They are called ephemeral ports: needed for a short time, then given back.) The answer goes from 443 to 50312. So the <i>out</i> list needs every port that a device may pick. To be on the safe side, that's 1024 to 65535.</p>
<p>Now the page arrives. But once a week, the server has to fetch updates from another site. This request goes out to port 443, so 443 joins the <i>out</i> list. And the update comes <i>in</i>, to a port that the server has picked, say 41000. So the <i>in</i> list needs the high ports too.</p>`],
["3. Look at what is open now", `<p>Both lists say: 443, and 1024 to 65535. Everything works. But 5432 is one of those high ports. The database is open to the whole internet. Can you repair the list?</p>
<ul><li><b>Let in only what comes from port 443?</b> A stranger can send from port 443 too: the sender chooses that number.</li>
<li><b>Let in only the address of the update site?</b> Such addresses change, and every new site needs a new line.</li>
<li><b>Forbid 5432 by name?</b> Then every program on a high port needs such a line, and one day somebody forgets it.</li></ul>
<p>The real trouble is that this filter looks at <b>one packet at a time</b>. For it, an answer and a stranger's first knock look the same.</p>`],
["4. What to carry along: a notebook", `<p>So the filter has to remember one thing: <b>who has asked whom?</b> When it lets a request through, it writes down both addresses and both ports. With each new packet it looks into the notebook first. Is this one of my lines, turned round? Then it's an answer, and it may pass. If not, the list decides.</p>
<p>Now the lists don't have to think of answers any more. They only say on which ports somebody may <b>start</b> a conversation. In: 443. Out: 443. All the high ports are closed again.</p>
<p>Keeping this notebook is called connection tracking. A firewall that does it is <b>stateful</b>. One that doesn't is <b>stateless</b>.</p>`],
["5. Trace it", `<p>Now send five packets. A customer asks, the server answers. The server asks for updates, the site answers. Then a stranger knocks at the database. Treat them in three ways: with the tight lists from step 1, with the open lists from step 3, and with the notebook.</p>
<table class="trace"><tr><th>packet</th><th>tight</th><th>open</th><th>notebook</th></tr>
<tr><td>customer to 443</td><td>pass</td><td>pass</td><td>pass</td></tr>
<tr><td>server to 50312</td><td>drop</td><td>pass</td><td>back</td></tr>
<tr><td>server to 443</td><td>drop</td><td>pass</td><td>pass</td></tr>
<tr><td>site to 41000</td><td>drop</td><td>pass</td><td>back</td></tr>
<tr><td>stranger to 5432</td><td>drop</td><td>pass</td><td>drop</td></tr></table>
<p><code>back</code> means: this is the answer to a line in the notebook. Only the last column lets the four good packets through and stops the fifth. The stranger's packet answers nobody, and nobody may start a conversation with port 5432.</p>`],
["6. The code", `<pre><code class="py">def firewall(packets, may_start):
    notes, result = set(), []
    for way, src, src_port, dst, dst_port in packets:
        if (dst, dst_port, src, src_port) in notes:  # turned round
            result.append("back")
        elif dst_port in may_start[way]:
            notes.add((src, src_port, dst, dst_port))
            result.append("pass")
        else:
            result.append("drop")
    return result

packets = [("in", "customer", 50312, "server", 443),
           ("out", "server", 443, "customer", 50312),
           ("out", "server", 41000, "site", 443),
           ("in", "site", 443, "server", 41000),
           ("in", "stranger", 443, "server", 5432)]
start = {"in": [443], "out": [443]}
firewall(packets, start)  # -&gt; ['pass', 'back', 'pass', 'back', 'drop']</code></pre>
<p>Look at the first <code>if</code>: sender and receiver have changed places. Without it, you have the simple filter from the start. In real life, each line of the table is many packets, and the same rule holds for all of them. And a real notebook has a fifth value in each line: the protocol, such as TCP or UDP.</p>`],
["7. The cost, and the cases to test", `<p>The lists don't have to remember anything. The notebook needs a line for each open conversation, and finding a line takes one step on average, because it's a hash table. A line is deleted when the conversation ends, or after a long silence. The weak point: a notebook can get full, and some attacks try exactly that.</p>
<p>Some clouds give you both. A <b>security group</b> has the notebook and sits right at the server: write the exact rules there. A <b>network ACL</b> has only the lists and sits at the edge of the subnet. So it usually has to leave the high ports open for answers, as in step 3. Use it as a rough second fence, for example against one range of addresses.</p>
<p>Two packets to test:</p>
<ul><li><b>An update that nobody asked for:</b> packet 4 without packet 3. It must be dropped.</li>
<li><b>The update site knocks at port 5432.</b> The site is in the notebook, but with port 41000. One of the four values is different, so this is no answer: drop it.</li></ul>`]]},
faq:[
["A blocked connection just hangs. Why doesn't the firewall say no?", `<p>It could. There are two ways to block. <b>Reject</b> sends back a short "no", and your program reports the error at once. <b>Drop</b> says nothing, so your program waits until it gives up. Towards the internet, people mostly drop: somebody who searches for open doors learns less that way. Inside your own network, reject is often kinder, because a forgotten rule shows up at once and not after a long wait. Cloud security groups usually drop.</p>`],
["The database is in a private subnet. Why does it need rules as well?", `<p>Because the two stop different people. A private subnet has no way in from the internet, so a stranger outside can't even start. But your other machines are inside too. Say somebody takes over the one that sends the newsletter. Without a rule, that machine can knock at the database. So the rule there says: only the app server, and only port 5432. And if you make a mistake with one of the two, the other one is still there.</p>`],
["How can a WAF read a request that is encrypted?", `<p>It stands where the encryption ends. That's usually the CDN or the load balancer. The certificate and the private key are there, so it can decrypt the request, look for attacks, and pass it on, often encrypted again. An ordinary firewall on the way can't do that. It sees addresses, ports and sizes, and often the name of the website. It doesn't see the path, or what somebody has typed into a form.</p>`],
["When I'm in the company's VPN, does everything I do go through the company?", `<p>That's a setting. With a <b>full tunnel</b>, yes: even your private video takes the detour, and the company can see which sites you visit. With a <b>split tunnel</b>, only packets for the company's own addresses go into the tunnel, and the rest takes the normal way. A full tunnel lets the company filter everything that the laptop gets from the internet. A split tunnel is usually faster, and it takes load off the company's line. Ask which one you have.</p>`],
["My router at home keeps strangers out. Does my laptop need a firewall too?", `<p>Yes, for two reasons. The laptop travels: in a café or at school, strangers are often in the same network as you, and your router isn't there to stop them. And at home, not everything behind the router is harmless: an old camera or a friend's phone may be infected. Windows and macOS have a firewall built in, and there are several for Linux. Check that yours is switched on.</p>`]],
myth:[
["I've allowed two ports, so everything else is closed", `That depends on the firewall. A new cloud security group usually lets nothing in until a rule allows it. But the packet filter in Linux (iptables, nftables) lets everything through, as long as nobody has changed its default. Then your two rules alone change nothing. Look up the default first, and then test a third port from outside.`],
["If SSH listens on port 2222, nobody finds it", `A scanner can try every port, and an SSH server says what it is as soon as somebody connects. Your log gets quieter, but the lock is no stronger. What helps: keys instead of passwords, and a rule that lets in only the addresses that need it.`],
["With a firewall in front, my website can't be attacked", `Port 443 has to be open, or no customer gets in, and attackers use the same door. For the firewall, their packets are fine: right address, right port. What the request does then is up to your program, so mistakes in the program have to be repaired there.`],
["If I block ping, nobody can find my server", `Port 443 still answers, so a scanner finds the server there. And ping is only one use of ICMP. The same protocol tells a sender: "Your packet is too big for this route." If you block all of it, small answers arrive and big ones may hang. Block ping if you like, but let these messages through.`]]});
// ==== sec.csrf ====
MORE({id:"sec.csrf",
wk:{t:"You only looked at a cat. Why are you out of the chess club?",
h:`<p>You're in a chess club, and you're logged in at <code>https://club.example</code>. If you want to leave the club, you press a button there. Your browser then sends a request to <code>/leave</code>, together with your login cookie.</p>
<p>A friend sends you a link to <code>https://cats.example</code>. You look at a funny cat and close the page. The next day, the club writes: "Sorry that you've left us." What happened, and how can the club prevent it?</p>`,
steps:[
["1. What the club checks", `<p>The club looks at the cookie: a member, logged in. So it does what the request says. That sounds safe, because only your own browser has this cookie.</p>
<p>But the cat page had a second picture in it, too small to see:</p>
<pre><code>&lt;img src=
"https://club.example/leave"&gt;</code></pre>
<p>The browser wants to show a picture, so it fetches this address. The address belongs to the club, so the browser adds the club's cookie. Cookies were made like that: they go along, whoever starts the request. (Today some browsers hold some of them back. But they don't all do the same, so the club can't rely on it.)</p>
<p>The cookie only says <b>whose browser</b> this is. It doesn't say whose idea the request was.</p>`],
["2. First repair: only a POST may change something", `<p>A picture or a link sends a <code>GET</code>. The club's button can send a <code>POST</code>. So from now on, a <code>GET</code> to <code>/leave</code> changes nothing. The picture does no harm any more, and neither does a link "More cats" that really leads to <code>/leave</code>.</p>
<p>But a form can send a <code>POST</code>, and a form on any page may point to any address. So the cat page hides a form, and one line of script sends it off. The cookie goes along again.</p>`],
["3. Second repair: the browser holds the cookie back", `<p>The club marks its cookie with <code>SameSite=Lax</code>. That tells the browser: "If another site starts the request, leave this cookie out." There is one exception: when a whole page of the club opens with a <code>GET</code>, for example because you click on a link, the cookie goes along. So you arrive logged in. That does no harm, because since the first repair a <code>GET</code> changes nothing. But the hidden form sends a <code>POST</code>. It now arrives without a cookie, and the club asks: "Who are you?"</p>
<p>But there's still a hole. Members can build their own pages at <code>https://guest.club.example</code>. For the browser this isn't another site, because both names end in <code>club.example</code>. If somebody hides the form there, the cookie goes along.</p>`],
["4. The question to carry along", `<p><b>What is in the real request that a stranger's page can't put there?</b></p>
<ul><li>The address? Everybody knows it.</li><li>The cookie? The browser adds it by itself.</li><li>A secret number that is only in the club's own form? A stranger's page can <i>send</i> something to the club. But the browser doesn't let it <i>read</i> the club's pages, not even from <code>guest.club.example</code>. So it never learns the number.</li></ul>
<p>This number is the CSRF token. The club makes a random one at each login, hides it in its forms, and compares it when a form comes in.</p>`],
["5. Trace it", `<p>Here are five requests to <code>/leave</code>. The first is the real button, the others are tricks. In the column <b>login</b>, the club looks only at the cookie, as in step 1. Each column after it adds one more repair. The browser sends the cookie along unless the club forbids it. <code>out</code> means that you've lost your membership, <code>in</code> means that you're still a member.</p>
<table class="trace"><tr><th>request</th><th>login</th><th>POST</th><th>Lax</th><th>token</th></tr>
<tr><td>own form</td><td>out</td><td>out</td><td>out</td><td>out</td></tr>
<tr><td>cat image</td><td>out</td><td>in</td><td>in</td><td>in</td></tr>
<tr><td>cat link</td><td>out</td><td>in</td><td>in</td><td>in</td></tr>
<tr><td>cat form</td><td>out</td><td>out</td><td>in</td><td>in</td></tr>
<tr><td>guest form</td><td>out</td><td>out</td><td>out</td><td>in</td></tr></table>
<p>Each repair stops something that the ones before let through. In the last column only the real button works. And it has to work: whoever wants to leave must be able to.</p>
<p>The token alone would stop all four tricks here. Keep the other repairs anyway: one day, somebody forgets the token in a form.</p>`],
["6. The code", `<pre><code class="py">from hmac import compare_digest

TOKEN = "k7Qx93"      # in the club's own form, new at each login
requests = [          # who starts it, how, method, token
    ("club", "form", "POST", TOKEN),
    ("cats", "image", "GET", ""),
    ("cats", "link", "GET", ""),
    ("cats", "form", "POST", ""),
    ("guest.club", "form", "POST", "")]

def leaves(request, repairs):
    page, how, method, token = request
    same_site = page in ("club", "guest.club")
    if "Lax" in repairs and not same_site and how != "link":
        return False      # no cookie: who are you?
    if "POST" in repairs and method != "POST":
        return False      # a GET changes nothing
    if "token" in repairs and not compare_digest(token, TOKEN):
        return False      # this isn't our form
    return True

clubs = [[], ["POST"], ["POST", "Lax"], ["POST", "Lax", "token"]]
[sum(leaves(r, c) for r in requests) for c in clubs]  # -&gt; [5, 3, 2, 1]</code></pre>
<p>Of the five requests, first 5 get through, then 3, then 2, and in the end only the real one. <code>compare_digest</code> gives the same answer as <code>==</code>. But the time it takes doesn't show how much of a wrong guess was right.</p>`],
["7. The cost, and the cases to test", `<p>The token costs a few letters in each form and one comparison. The hard part is not to forget a form. So let your framework check every request that changes something, and switch the check off only where you have a reason.</p>
<ul><li><b>The token of another member.</b> The attacker can have an account too, and gets a real token there. So compare with the token of <i>this</i> login, not with a list of all tokens.</li>
<li><b>No token on either side.</b> Two empty texts are equal. So refuse an empty token before you compare.</li>
<li><b>The real button in two tabs.</b> Open the page twice and press it in the older tab. A check that is too strict annoys your own members.</li></ul>`]]},
faq:[
["My API only takes JSON. Do I still need protection?", `<p>If it knows its users by a cookie, yes. JSON protects you only if your API insists on the label <code>Content-Type: application/json</code>. A form can't send this label. A script from another origin can, but then the browser asks your server first (a preflight). If your CORS settings don't allow it, the request isn't sent. Some programs read the body as JSON whatever the label says. Then a stranger's page labels it as plain text, and nobody asks. So refuse every other label, and look at the <code>Origin</code> header too.</p>`],
["Nobody is logged in yet. Does the login form need a token?", `<p>Yes. A stranger's page could log you in to <i>the attacker's</i> account, with the attacker's name and password. You don't notice it, and enter your address or your card. Later the attacker opens the account and reads it all. So the login form gets a token too, tied to a cookie that the server sets when it shows the form. After the login, start a new session with a new token.</p>`],
["One token for the whole session, or a new one for each form?", `<p>One per session is usually enough: it's random, and other sites can't read it. With a new one for each form, a token that leaks is worthless sooner. But this easily breaks everyday things: you open two tabs or go back a page, and the older form is refused. Take the simple way, make a new token at each login, and ask for the password again before the really important steps.</p>`],
["Why not use <code>SameSite=Strict</code> everywhere?", `<p>Because it also holds the cookie back when somebody follows an honest link. A friend posts the address of a club photo on another website. You click on it, and the club treats you as a stranger, although you're logged in. With <code>Lax</code> you arrive logged in. Some sites use two cookies: a <code>Lax</code> one is enough to look at things, and a second one with <code>Strict</code> is needed to change something.</p>`],
["I've done nothing wrong, and I still get \"CSRF token missing or incorrect\". Why?", `<p>Often the page was open for too long, and the session has ended. Or you've logged in again in another tab: now there's a new token, and the old form still has the old one. In both cases, load the page again. If it's your own site, look for two more things. Is the token in the form at all? And does the browser send the cookie that belongs to it? It doesn't if the cookie is marked <code>Secure</code> and the page runs over plain HTTP. (Some browsers make an exception for <code>localhost</code>.)</p>`]],
myth:[
["<code>HttpOnly</code> and HTTPS keep my cookie safe, so nobody can misuse it", `Both keep others from <i>reading</i> the cookie. This attacker doesn't want to read it. Your own browser sends it along, nicely encrypted, with a request that isn't yours.`],
["Our CORS settings keep other sites out", `CORS mainly decides who may read an answer. A plain form is sent without asking first, and the server does the work before anybody looks at CORS. A setting that is too open makes it worse: if you let every site read your pages with the user's cookies, it can read the token too.`],
["An \"Are you sure?\" page stops it", `A stranger's page needn't wait for your question. It can send the second request straight away. The question helps only if the answer contains something that the page can't know, such as a token or your password.`],
["My tool runs only in the office network, so no website can reach it", `The website can't, but your browser can. It sits in the office network and carries out what the pages you open ask for. Some browsers now ask you first, but not in every case. So internal tools need a login and a token too.`]]});
// ==== sec.publickey ====
MORE({id:"sec.publickey",
wk:{t:"Thirty pupils, secret letters: how many keys does the class need?",
h:`<p>A class of 30 wants to write secret letters. Each letter goes through many hands before it arrives, so it has to be locked. How many keys does the class need? And how does everybody get the right ones?</p>`,
steps:[
["1. The obvious way: one key for each pair", `<p>Lee and Kim share a secret key, Lee and Ben share another one, and so on. Each of the 30 needs a key for each of the 29 others, and each key is for two people. That makes 30 × 29 / 2 = 435 keys.</p>
<p>And each of them has to be handed over in secret before the first letter. If a new pupil comes, that's 30 more meetings. One key for the whole class would be less work, but then everybody could open everything.</p>`],
["2. The idea: two keys for each person", `<p>Now each pupil makes a pair of keys. What the public key locks, only the private key of the same pair can open. All the public keys hang on the noticeboard. The private ones stay at home. If you want to write to Kim, you take the key next to Kim's name. Nobody has to meet in secret any more.</p>
<table class="trace"><tr><th>people</th><th>shared keys</th><th>key pairs</th></tr>
<tr><td>2</td><td>1</td><td>2</td></tr>
<tr><td>10</td><td>45</td><td>10</td></tr>
<tr><td>30</td><td>435</td><td>30</td></tr>
<tr><td>1000</td><td>499500</td><td>1000</td></tr></table>
<p>For two people, one shared key is fine. For a thousand, it's hopeless.</p>`],
["3. The trap: who put this key on the board?", `<p>Ben sits between Lee and Kim, so their letters pass through his hands. He takes Kim's key off the board and puts up his own, with Kim's name on it. Lee wants to write "Meet me at 16:00". Here, the letter is the number 1600, and locking is a small calculation: RSA with tiny numbers. Follow the letter:</p>
<table class="trace"><tr><th>who</th><th>key</th><th>number</th></tr>
<tr><td>Lee writes</td><td>none</td><td>1600</td></tr>
<tr><td>Lee locks</td><td>"Kim" on the board</td><td>1916</td></tr>
<tr><td>Ben opens</td><td>Ben, private</td><td>1600</td></tr>
<tr><td>Ben locks</td><td>Kim, public</td><td>2288</td></tr>
<tr><td>Kim opens</td><td>Kim, private</td><td>1600</td></tr></table>
<p>Kim gets 2288, exactly what Lee would have sent with the right key. So neither of them notices anything. The letter was locked all the way, and Ben has read it. This is called a man-in-the-middle attack.</p>`],
["4. The question to carry along", `<p>Before you lock anything, ask: <b>whose key is this, and who says so?</b></p>
<p>The school office can help. It has a key pair too. Each pupil goes there once, proves who they are, and shows their public key. The office works out a fingerprint of both together, the name and the key: a number that changes when one letter or one digit changes. It signs this number with its private key. The signature hangs on the board, next to the key.</p>
<p>Everybody can check it with the office's public key. That is the only key you have to get in person, on your first day.</p>`],
["5. Check the board", `<p>Work out the fingerprint of the entry yourself. Then use the office's public key on the signature: out comes the fingerprint that the office has signed. Are the two equal? (A public key is two numbers here, such as 4189 and 17. The 17 is the same for everybody, so the table leaves it out.)</p>
<table class="trace"><tr><th>name</th><th>key</th><th>yours</th><th>signed</th><th>equal</th></tr>
<tr><td>Kim</td><td>4189</td><td>1921</td><td>1921</td><td>yes</td></tr>
<tr><td>Kim</td><td>3149</td><td>654</td><td>1921</td><td>no</td></tr>
<tr><td>Ben</td><td>3149</td><td>6075</td><td>6075</td><td>yes</td></tr></table>
<p>The second line is Ben's trick: his key, Kim's name, and the signature copied from the first line. The office has never signed that, so it doesn't fit. The third line is real, but it's Ben's. If you're looking for Kim, it doesn't help you.</p>
<p>On the web, the office is called a certificate authority, and a signed entry is a certificate.</p>`],
["6. The code", `<pre><code class="py">from hashlib import sha256

def pair(p, q, e=17):              # toy RSA: tiny, no padding
    n, phi = p * q, (p - 1) * (q - 1)
    return (n, e), (n, pow(e, -1, phi))  # public, private

def use(key, m):                   # lock, open, sign, check
    n, power = key
    return pow(m, power, n)

kim, kim_private = pair(59, 71)
ben, ben_private = pair(47, 67)
office, office_private = pair(83, 97)

def fingerprint(name, key):
    text = f"{name} {key}".encode()
    return int(sha256(text).hexdigest(), 16) % office[0]

def fits(name, key, signature):    # everybody can check
    return use(office, signature) == fingerprint(name, key)

# only the office can make this signature
s = use(office_private, fingerprint("Kim", kim))
[fits("Kim", kim, s), fits("Kim", ben, s)]  # -&gt; [True, False]</code></pre>
<p>Call <code>fits</code> with the name that you're looking for. Then Ben's real entry fails too when you want Kim. That <code>use</code> does all four jobs is special to RSA. Other methods have a calculation of their own for signing.</p>`],
["7. The cost, and the cases to test", `<p>Without the office, each of the 30 would have to ask the 29 others: "Is this really your key?" That's 870 questions. With the office, it's 30 visits: each pupil goes there once, shows a key and gets the office's key. The price is that everybody has to trust the office. If it signs a wrong entry, Ben is back in the middle.</p>
<ul><li><b>One digit of the key is different.</b> The signature must not fit any more.</li>
<li><b>Somebody steals Kim's private key.</b> The entry on the board still fits! So real certificates have an end date, and they can be revoked.</li>
<li><b>A long letter.</b> This calculation is slow, and it only takes a number smaller than <code>n</code>. So lock a random key with it, and lock the letter with that key and a fast cipher.</li></ul>`]]},
faq:[
["The two keys belong together. Why can't I work out the private one?", `<p>With small numbers, you can. The 4189 from the example is 59 × 71. A computer finds that at once, and then the private key as well. A real RSA number has more than 600 digits. Multiplying two huge primes is easy, but nobody knows a quick way back on today's computers. That's why everybody may see the public key. There's no proof that such a way can't exist. But people have looked for one for decades.</p>`],
["<code>id_ed25519</code> or <code>id_ed25519.pub</code>: which file may I give away?", `<p>Only the one with <code>.pub</code> at the end. That's the public key, and you may copy it to a server or paste it into a website. The other file is the private key. It stays on your computer, and nobody who helps you needs it. Protect it with a passphrase. For a website it's the same: the certificate is public, but a file with <code>PRIVATE KEY</code> in its first line isn't.</p>`],
["What if I lose my private key, or somebody copies it?", `<p><b>Lost:</b> nobody can make it again from the public key. What was locked for it stays locked, unless you have a second copy. Make a new pair, and put the new public key everywhere the old one was. <b>Copied:</b> that's worse. Somebody can open your letters and sign as if they were you, and you don't notice it. So make the old pair worthless at once: delete its public key from every server, and have its certificate revoked.</p>`],
["Diffie-Hellman, RSA, certificate: which one does what?", `<p>They have three different jobs. <b>Diffie-Hellman</b> gives two sides the same secret number, although everybody is listening. It proves nothing about who they are. <b>RSA</b> can lock a short message, and it can sign. A <b>certificate</b> is a signed note: this public key belongs to this name. A modern HTTPS connection usually takes Diffie-Hellman for the secret, a signature as the proof, and the certificate to say whose signature it is.</p>`],
["I want to send one file to 30 people. Do I have to encrypt it 30 times?", `<p>No. Make one random key and encrypt the file once with a fast cipher such as AES. Then encrypt only this small key 30 times, once with each public key. Everybody opens their own copy of the small key, and with it the file. Encrypted mail to several people works like this. Each file gets a new random key. So if somebody shouldn't read the next file, leave out their copy. What they already have, you can't take back.</p>`]],
myth:[
["A key with 256 bits is weaker than one with 2048 bits", `You can only compare lengths within one method. At the same length, the best known attacks on elliptic curves are much slower than those on RSA. So a key with 256 bits on a curve is about as strong as an RSA key with 3072 bits, and much shorter to send.`],
["Signing means encrypting with the private key", `With small RSA numbers it looks like that. But a signature hides nothing: everybody can still read the text. And some methods, such as Ed25519, can only sign. So keep the jobs apart: the private key makes a signature, and the public key checks it.`],
["A quantum computer will break all encryption", `A big one would break RSA, Diffie-Hellman and elliptic curves. Ciphers such as AES and hashes such as SHA-256 would only get weaker, and greater lengths make up for that. So key exchange and signatures have to be replaced, not everything.`],
["With a certificate that I signed myself, nothing is encrypted", `The connection is encrypted just as well. What is missing is the proof: anybody can write any name into a certificate and sign it themselves. So you have a locked line, but you don't know who is at the other end. That's what the browser warns you about.`]]});
// ==== sec.ddos ====
MORE({id:"sec.ddos",
wk:{t:"A flood and a trickle: why do both bring the shop down?",
h:`<p>A small shop is attacked three times in one month. The first time, the attackers send 20,000 megabits each second. The second time it's 2.4, and the third time only 0.4. The shop's line can carry 1,000 megabits a second, but the shop is down each time. Why does a trickle do the same damage as a flood? And what would have helped? (All numbers are examples.)</p>`,
steps:[
["1. The obvious answer: a server that is twice as strong", `<p>The shop buys one, and the next attack brings it down again. To see why, follow a request on its way. It passes three parts, one after the other:</p>
<ol><li><b>The line</b> to the internet. It carries 1,000 megabits a second.</li>
<li><b>The waiting list.</b> A connection starts with a handshake. Whoever has said hello (a SYN packet) but hasn't finished the handshake gets a place on this list. There are 10,000 places. After 20 seconds, the server stops waiting, and the place is free again.</li>
<li><b>The database.</b> It has 4 cores, so it can do 4 seconds of work in each second.</li></ol>
<p>One part can be full while the others are nearly empty.</p>`],
["2. What to carry along", `<p>Ask for each part: <b>how much is wanted, and how much is there?</b> Divide the first by the second. Above 100%, this part breaks.</p>
<ul><li>Line: packets per second × size of a packet.</li>
<li>Waiting list: new callers per second × how long each one stays. (This is Little's law.)</li>
<li>Database: requests per second × work for one request.</li></ul>`],
["3. Work it out for the three attacks", `<p>This is what each attack sends:</p>
<ul><li><b>Junk (volumetric):</b> 2,500,000 packets a second, 1,000 bytes each. They mean nothing, and the server throws them away. But first they have to get through the line.</li>
<li><b>Half-open (a SYN flood):</b> 5,000 hellos a second, 60 bytes each, and then silence. Each one keeps its place for 20 seconds. So 100,000 places are wanted.</li>
<li><b>Search (application layer):</b> 100 normal searches a second, 500 bytes each. The handshake is done in 0.05 seconds, but then each search costs the database 0.2 seconds of work. That makes 20 seconds of work in every second.</li></ul>
<table class="trace"><tr><th>part</th><th>junk</th><th>half-open</th><th>search</th></tr>
<tr><td>line</td><td>2000%</td><td>0.24%</td><td>0.04%</td></tr>
<tr><td>list</td><td>0%</td><td>1000%</td><td>0.05%</td></tr>
<tr><td>database</td><td>0%</td><td>0%</td><td>500%</td></tr></table>
<p>Each attack breaks a different part. The first one sends 50,000 times as much as the third, and still both have the same result.</p>`],
["4. Where does the defence belong?", `<p>In front of the part that breaks. What stands behind it comes too late. Compare the double server (20,000 places, 8 cores, the same line) with a defence at the right place:</p>
<table class="trace"><tr><th>attack</th><th>now</th><th>double</th><th>better</th></tr>
<tr><td>junk</td><td>2000%</td><td>2000%</td><td>2%</td></tr>
<tr><td>half-open</td><td>1000%</td><td>500%</td><td>0%</td></tr>
<tr><td>search</td><td>500%</td><td>250%</td><td>50%</td></tr></table>
<ul><li><b>Junk:</b> a CDN or a scrubbing service cleans the traffic in front of the line. Say that it lets only 1 packet in 1,000 through. The shop's own firewall would change nothing, because it stands behind the line.</li>
<li><b>Half-open:</b> with SYN cookies, nobody gets a place before the handshake is complete.</li>
<li><b>Search:</b> say that a cache answers 9 of 10 searches. Then the database does only the tenth.</li></ul>
<p>The double server stays above 100% all three times.</p>`],
["5. The code", `<pre><code class="py">LINE, LIST, CORES = 1000, 10_000, 4   # Mbit/s, places, cores

def load(number, size, stays, work):  # all in percent
    mbit = number * size * 8 / 1_000_000
    return {"line": 100 * mbit / LINE,
            "list": 100 * number * stays / LIST,
            "database": 100 * number * work / CORES}

def breaks(attack):
    for part, percent in load(*attack).items():
        if percent &gt; 100:
            return part

attacks = [                           # number per second, bytes,
    (2_500_000, 1000, 0, 0),          # seconds on the list, work
    (5_000, 60, 20, 0),
    (100, 500, 0.05, 0.2)]
[breaks(a) for a in attacks]  # -&gt; ['line', 'list', 'database']</code></pre>
<p>The parts stand in the order in which a request passes them. So <code>breaks</code> finds the first one that is too full. What comes after it doesn't matter yet.</p>`],
["6. The cost, and the cases to test", `<p>Each defence has its price. A scrubbing service costs money and sees your traffic. SYN cookies cost the server a small calculation for each hello. A cache can show old results.</p>
<ul><li><b>Exactly full.</b> With 500 hellos a second, the list is at exactly 100%. One more is too many. That's only 0.24 megabits a second.</li>
<li><b>An honest rush.</b> On the first day of a sale, 100 real customers a second search for something. For the database, that looks just like the third attack. A cache helps here too. Blocking would hit your customers.</li>
<li><b>New words in each search.</b> Then the cache hardly ever knows the answer, and the database is back at 500%. Now you need a limit for each visitor. But a limit per address can hit a whole school that shares one.</li>
<li><b>Two attacks at once.</b> Junk and searches together: first the line breaks. You filter the junk, and now the searches get through and break the database. So after each repair, work out all the parts again.</li></ul>`]]},
faq:[
["A CDN \"absorbs\" a flood. Where does it all go?", `<p>It's spread out and thrown away. Many CDNs announce the same address in many places (anycast). So junk from one part of the world usually ends in a data centre near there, and junk from another part in another one. No place has to take it all. Their lines are far thicker than yours, and most junk is easy to spot: your website never asked for all those DNS answers. What is left are complete requests. They get a closer look before they are passed on to you.</p>`],
["Can't the cloud just grow until the attack is over?", `<p>Sometimes, if the attack is small. But you pay for every machine that answers the attacker, and not every part can grow. Ten more app servers only send more searches to the same database. So set an upper limit, and an alarm for the bill. Growing helps you through the first minutes. After that, make the attack useless: filter it further out, and make expensive requests cheap or rare.</p>`],
["How can I tell an attack from a day when everybody comes at once?", `<p>Look at what the visitors do. A rush has a reason, such as an advert or a story in the news. People open several pages, load the pictures and put something into the cart. An attack often calls one expensive address again and again and never loads a picture. It may come from countries where you have no customers. In the first minutes, you often can't be sure. Then do what helps in both cases: cache, and switch off what isn't needed.</p>`],
["How does a SYN cookie work if the server remembers nothing?", `<p>The server puts what it needs into its own answer. In the second step of the handshake, it sends a number that it may choose. So it works this number out from both addresses, both ports, the time and a secret. An honest caller sends the number back, plus one. The server calculates it again and compares. Only then does the connection get its place in memory. Somebody with a faked address never sees the number. So nothing comes back, and no place is wasted.</p>`],
["Where do attackers get thousands of computers?", `<p>They take over other people's. Programs search the internet for old routers, cameras and computers that have a known hole or still use the password from the factory. The owners hardly notice: the camera still works. All these devices together are a botnet, and some attackers rent theirs out. That's why blocking addresses is hard: behind many of them is an ordinary home. So change the password of your own router, and install its updates.</p>`]],
myth:[
["A DDoS attack means that somebody has stolen our data", `A flood keeps others out, but it lets nobody in. Still, read your logs afterwards. Now and then, the noise is meant to hide a break-in somewhere else.`],
["With a CDN in front, nothing can happen to my server", `The CDN only answers by itself what it has in its cache. A login, a search or an address with a new <code>?x=1</code> at the end usually goes through to you. So expensive requests need a limit of their own.`],
["The list of senders shows who attacked us", `In a flood of UDP or SYN packets, the sender's address is often faked, or it belongs to a server that was tricked into answering. If you block it, you may lock out somebody who has done nothing. Only a complete handshake shows that the sender really is at that address. Even then, the device behind it usually belongs to somebody who has no idea.`],
["A CAPTCHA keeps all bots out", `Programs can solve many of them, and people get paid to solve the rest. It makes each try slower and more expensive, and often that's enough. But it annoys your customers, and it shuts out some people with disabilities. So show it only when something looks suspicious.`]]});
// ==== sec.zerotrust ====
MORE({id:"sec.zerotrust",
wk:{t:"Same address, new tenant: who may pay out money?",
h:`<p>An online shop is made of small programs that call each other. One of them is <code>payments</code>. It can send money back to customers, and only <code>orders</code> may ask for that. Another one, <code>photos</code>, makes small copies of the pictures that customers upload. It has nothing to do with money.</p>
<p>One day, somebody uploads a picture that is really an attack, and takes over <code>photos</code>. How does <code>payments</code> know which calls it may obey?</p>`,
steps:[
["1. The obvious check: is the caller inside?", `<p>All these programs run in the shop's own network, where every address starts with <code>10.</code> So <code>payments</code> obeys each call from such an address. A stranger outside doesn't have one.</p>
<p>But <code>photos</code> is inside, and now a stranger is steering it. It asks for a refund of 5,000, and <code>payments</code> pays. The check has asked <i>where</i> the call comes from. It hasn't asked <i>who</i> is calling.</p>`],
["2. Better? A list of addresses", `<p>Now <code>payments</code> obeys only <code>10.0.3.7</code>. That's the address of <code>orders</code>, and it works all morning. At 12:00, the shop installs a new version. The programs start again and get new addresses: <code>orders</code> gets <code>10.0.3.12</code>, and <code>photos</code> gets <code>10.0.3.7</code>. The hole in <code>photos</code> is still there, so the stranger is soon back.</p>
<p>The list is now wrong in both directions. The right program is locked out, and the hacked one gets in. It's like a flat: when the tenant moves out, somebody else moves in, and the address stays the same.</p>`],
["3. What to carry along: three questions", `<p>So forget the address. Ask with each call:</p>
<ol><li><b>Who are you, and can you prove it?</b></li><li><b>Is the proof still valid?</b></li><li><b>May <i>you</i> do <i>this</i>?</b></li></ol>
<p>For the first two, each program gets a pass. (In real systems, this is called a workload identity.) The system that starts the programs knows which one is which. It writes the name and an end time on the pass, and signs it. If a program starts again somewhere else, it gets a new pass with the same name.</p>
<p>The third question needs a short list: who may do what? Only <code>orders</code> may ask for refunds.</p>`],
["4. Trace it", `<p>Here are six calls, and each asks for a refund. A pass is valid for one hour. The last two calls are tricks. First, <code>photos</code> changes the name on its own pass to <code>orders</code>. Later it finds an old pass of <code>orders</code> in a log file.</p>
<table class="trace"><tr><th>call</th><th>inside</th><th>address</th><th>pass</th></tr>
<tr><td>orders, 10:00</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>photos, 10:00</td><td>yes</td><td>no</td><td>no</td></tr>
<tr><td>orders, 12:05</td><td>yes</td><td>no</td><td>yes</td></tr>
<tr><td>photos, 12:05</td><td>yes</td><td>yes</td><td>no</td></tr>
<tr><td>new name, 12:05</td><td>yes</td><td>yes</td><td>no</td></tr>
<tr><td>old pass, 15:00</td><td>yes</td><td>yes</td><td>no</td></tr></table>
<p>The first check says yes to everybody. The list of addresses is right in the morning, and wrong in all four calls after the restart. Only the pass lets in the two real calls and nothing else.</p>`],
["5. The code", `<pre><code class="py">import hmac

KEY = b"only for this example"
RULES = {("orders", "refund"), ("photos", "read picture")}

def sign(text):
    return hmac.new(KEY, text.encode(), "sha256").hexdigest()

def new_pass(name, until):         # the system that starts them
    text = f"{name} {until}"
    return text, sign(text)

def allowed(shown, action, now):   # payments
    text, signature = shown
    if not hmac.compare_digest(signature, sign(text)):
        return False               # somebody changed the text
    name, until = text.split()
    return now &lt; until and (name, action) in RULES

orders = new_pass("orders", "13:00")
photos = new_pass("photos", "13:00")
new_name = "orders 13:00", photos[1]
calls = [(orders, "12:05"), (photos, "12:05"),
         (new_name, "12:05"), (orders, "15:00")]
answers = [allowed(p, "refund", now) for p, now in calls]
answers  # -&gt; [True, False, False, False]</code></pre>
<p>These are the last four calls from the table. Look for the address: it isn't there. (<code>now &lt; until</code> compares the times as text. That works here because they all have the form 12:05.) To keep it short, both sides use the same key here. In real life, the pass is usually signed with a private key. <code>payments</code> has only the public one, so it can check passes but can't make any.</p>`],
["6. The cost, and the cases to test", `<p>Each call costs a check of the signature. And new passes have to be handed out all the time. That must run by itself, or the shop stands still after an hour. In a cluster, a service mesh can do both, with certificates as passes.</p>
<ul><li><b>A copy of a pass that is still valid.</b> Here it works, until the end time. That's why a pass is valid only for a short time. With mTLS, the caller also has to prove that it has the private key for the pass, so a copy isn't enough.</li>
<li><b>The right name, another action.</b> <code>photos</code> may read pictures, but it may not pay. Test each name with something that it mustn't do.</li>
<li><b>Somebody takes over <code>orders</code> itself.</b> Now the pass is real, and all three answers are yes. What helps is a limit for each refund, and an alarm when there are too many.</li></ul>`]]},
faq:[
["Does zero trust mean that the company doesn't trust its own people?", `<p>No. It doesn't ask whether people are honest. It says that a place is no proof. A call from the office network can come from you, but also from a virus on your laptop, or from a device that a visitor has plugged in. So the system asks for something that only you have. That protects you too: a stolen password alone doesn't let anybody in.</p>`],
["Do I have to log in again for every click?", `<p>No. Every request is checked, but mostly without you. Your browser shows that you've logged in, your laptop shows its certificate, and a program compares both with the rules. You're asked again when your login has run out, or when something is different: a new device, an unusual place, or a step that can do a lot of harm. Asking too often is a risk of its own: people get used to it and press "yes" without reading.</p>`],
["mTLS or a token: what's the difference, and do I need both?", `<p>They answer different questions. mTLS proves which <b>service</b> is calling. A token often says for which <b>user</b> it is calling. When <code>orders</code> asks for a refund, <code>payments</code> wants to know both: is this really <code>orders</code>, and is it about Kim's own order? If you check only the service, somebody who takes over <code>orders</code> can act for every customer. So many systems use mTLS for the connection, and send the user's token along with the call.</p>`],
["If one system decides about every request, doesn't everything stop when it breaks?", `<p>It can, so build it like any other important service: several copies in different places. Often each proxy also keeps a copy of the rules. Then it can go on deciding for a while when the centre is down, only with slightly older rules. Agree in advance what happens when no decision is possible. Usually the answer is no. For that case, keep an emergency account in a safe place, so that somebody can get in and repair it.</p>`],
["We have an old program that has no idea of logins and devices. What now?", `<p>Put a proxy in front of it. The proxy checks the login and the device, and the old program only sees calls that have passed. This works only if nobody can go round the proxy. So here you still need a firewall rule: only the proxy may reach the old program. The holes in the program itself are still there. Find somebody who is responsible for it, and plan its end.</p>`]],
myth:[
["With zero trust, nobody can break in", `People can still be tricked, and programs still have holes. The difference is what comes next: a thief should get one app for a short time, and not the whole network. That is what "assume breach" means: plan for the day when it happens.`],
["Zero trust means that you trust nothing at all", `You still trust something: the login service, the system that signs the passes, and the people who write the rules. The trust has moved from the whole network to these few. So protect them best. Whoever controls the login service can pretend to be anybody.`],
["Both services have a certificate, so the call is allowed", `A certificate says who is calling. It doesn't say what the caller may do. Without a rule such as "only orders may ask for refunds", every service with a certificate could pay out money.`],
["We all log in with a second factor now, so we have zero trust", `The second factor makes the front gate stronger. If every door behind it is still open, it's the old castle with a better gate. Zero trust also checks the device, and it decides for each app and each request.`]]});
// ==== sec.supply ====
MORE({id:"sec.supply",
wk:{t:"Four hours online: who gets the poisoned version?",
h:`<p>Your app uses a small package called <code>colours</code>. (It's invented, but things like this happen.) Version 7.1 is three weeks old, and 7.2 came out on Monday at 9:00. On Tuesday at 10:00, a thief gets into the account of the package's author and publishes version 7.3. It works like 7.2, but it also sends every password that it finds to the thief. At 14:00 somebody notices it, and 7.3 is removed. At 16:00 there is a clean 7.4.</p>
<p>Your app is built five times that week. Is the poison in it?</p>`,
steps:[
["1. The obvious rule: take the newest", `<p>Your list of packages says <code>colours &gt;= 7</code>. New is good, you think, because new versions repair mistakes. So each build takes the newest version that it can get.</p>
<p>That means that your program can change although nobody on your team has changed a letter. On Monday it's built with 7.2, and on Tuesday at 11:00 with 7.3. The tests pass, because 7.3 does its job. It just does one thing more.</p>`],
["2. What to carry along", `<p>Ask for each build: <b>which versions can it get at this moment, and which one does my rule pick?</b> A build can get a version from the hour when it's published until the hour when it's removed. That's all you need to compare rules.</p>`],
["3. Three other rules", `<ul><li><b>lock:</b> on Monday at 12:00 you write a lockfile. It says 7.2, and each build takes exactly that, until somebody changes the file.</li>
<li><b>bot:</b> there's a lockfile, and a program puts each new version into it within the hour.</li>
<li><b>wait:</b> the same program, but it takes only versions that have been out for at least 3 days.</li></ul>`],
["4. Trace it", `<p>This is the version that each build gets. <code>Tue 11</code> means Tuesday at 11:00.</p>
<table class="trace"><tr><th>build</th><th>newest</th><th>lock</th><th>bot</th><th>wait</th></tr>
<tr><td>Mon 12</td><td>7.2</td><td>7.2</td><td>7.2</td><td>7.1</td></tr>
<tr><td>Tue 11</td><td>7.3</td><td>7.2</td><td>7.3</td><td>7.1</td></tr>
<tr><td>Tue 15</td><td>7.2</td><td>7.2</td><td>error</td><td>7.1</td></tr>
<tr><td>Wed 9</td><td>7.4</td><td>7.2</td><td>7.4</td><td>7.1</td></tr>
<tr><td>Fri 17</td><td>7.4</td><td>7.2</td><td>7.4</td><td>7.4</td></tr></table>
<p>The poisoned 7.3 gets in twice, both times on Tuesday at 11:00. <b>newest</b> takes it by itself, and <b>bot</b> puts it into the lockfile. (At 15:00, the lockfile still asks for 7.3, but it's gone. So the build stops with an error.)</p>
<p><b>lock</b> never gets the poison, but it never gets a repair either. <b>wait</b> skips 7.3, because it was gone before it was 3 days old. On Friday it takes the clean 7.4.</p>`],
["5. But the hash was right!", `<p>The lockfile also holds a hash of each package. So why didn't it stop the bot's build? Because the bot had written down the hash of 7.3, and the build got exactly this 7.3. The hash says: "These are the same bytes as when the lockfile was written." It doesn't say: "These bytes are good."</p>
<p>It stops another trick: somebody swaps the file of 7.2 and leaves the number as it is. So a lockfile is only as good as the way in which it gets changed.</p>`],
["6. The code", `<pre><code class="py">DAYS = {"Mon": 0, "Tue": 24, "Wed": 48, "Thu": 72, "Fri": 96}

def at(text):                     # "Tue 11" -&gt; 35 hours
    day, hour = text.split()
    return DAYS[day] + int(hour)

versions = [                      # number, published, removed
    ("7.1", -500, 9999), ("7.2", at("Mon 9"), 9999),
    ("7.3", at("Tue 10"), at("Tue 14")),
    ("7.4", at("Tue 16"), 9999)]

def pick(now, min_age):           # the last one that fits
    return [v for v, start, end in versions
            if start + min_age &lt;= now &lt; end][-1]

builds = ["Mon 12", "Tue 11", "Tue 15", "Wed 9", "Fri 17"]

def poisoned(min_age):
    return [b for b in builds if pick(at(b), min_age) == "7.3"]

poisoned(0), poisoned(72)  # -&gt; (['Tue 11'], [])</code></pre>
<p>These are the rules <b>newest</b> and <b>wait</b>. The versions stand in the order in which they came out, so the last one that fits is the newest. Don't compare the numbers as text: then 7.10 would be older than 7.9.</p>`],
["7. The cost, and Tuesday evening", `<p>Waiting has a price: repairs come 3 days later too. If a new version closes a hole that is already being used, make an exception. And 3 days don't help if nobody notices the poison for weeks, as with xz. (Newer versions of npm and pip have a setting for the waiting time, and so have many update bots.)</p>
<p>Now it's Tuesday evening. Are you affected? In the registry everything looks normal, because 7.3 is gone. But the build from 11:00 may still be running on your server. So don't look at what the registry has today. Look at what was in each build: that's what a stored lockfile or an SBOM is for.</p>
<p>If 7.3 was in it, first stop this program and put a clean build in its place. Then change every password and key that the build or the program could read. If you do it the other way round, the thief gets the new ones too.</p>`]]},
faq:[
["I write <code>==1.4.2</code> behind each package. Isn't that a lockfile?", `<p>Not quite. Your list has only the packages that you chose. Each of them brings others, and those bring more. For them, your list says nothing, so they can still change from one build to the next. A lockfile holds all of them, with the exact version and usually a hash. So keep two files: a short list of what you want, and the long one that a tool writes for you.</p>`],
["The scanner reports 80 holes. Do I have to repair them all today?", `<p>No. Sort them first. Can a stranger's input reach the part with the hole? Are attackers using the hole already? If both answers are yes, repair it today. If only the first one is yes, it comes next. If the hole is only in a tool for tests, it can usually wait. Many of the others disappear together when you update one package at the top of your list. For the rest, write down why you wait, and until when.</p>`],
["What do I look at before I install a new package?", `<p>First the name, letter by letter. Copy it from the project's own page. (AI tools sometimes invent names, and attackers can register them.) Then: who looks after it, and when did the last version come out? How many other packages does it bring along? Does it run a script when it's installed? And the best question: do I need it? You can often write twenty lines yourself, and then nobody can poison them.</p>`],
["Can a package do harm if I only install it and never import it?", `<p>Yes, and with your rights: it can read your files and keys. Up to version 11, npm runs the install scripts that packages bring along. From version 12 on, it does so only for packages that you've allowed. <code>npm ci --ignore-scripts</code> stops them, but some packages need them. pip runs code when it has to build a package on your computer. <code>pip install --only-binary :all:</code> forbids that. But even then, a package can bring a small file that runs each time Python starts. So check a package before you install it, not before you import it.</p>`],
["Hash, signature, provenance, SBOM: what does each one tell me?", `<p>The <b>hash</b>: these are the same bytes as last time. The <b>signature</b>: this comes from the one who holds the key, and nobody has changed it since. The <b>provenance</b>: it was built from this source code, by this build system. The <b>SBOM</b>: these parts are in it. None of them says that the code is good. They tell you where it comes from and what it is, so that you can decide whom you trust.</p>`]],
myth:[
["The code is open, so somebody would have noticed", `Everybody can read it, but few people do. And the file that you download needn't be the code that you see in the repository. In the xz attack, an important piece was only in the release files.`],
["A package with millions of downloads is safe", `It's the best target: one stolen account reaches all its users. But with so many users, a bad version is often noticed within hours or days. So a big package is a good choice, if you don't take a new version in its first hours.`],
["The scanner is green, so my packages are fine", `Most scanners compare your versions with a list of holes that somebody has reported. A poisoned version from this morning isn't on the list yet. And if nobody looks after a package any more, perhaps nobody looks for its holes either.`],
["My project is too small to be attacked", `The poison doesn't choose. It runs on each computer that installs it, and takes what it finds: passwords, keys, tokens. Your account can also be the way into a package or a company that is more interesting than you.`]]});
// ==== sec.secrets ====
MORE({id:"sec.secrets",
wk:{t:"A new password for the database, and the shop stays open",
h:`<p>An online shop runs three copies of its app: A, B and C. They log in to the database with the same password. It's two years old, and today it has to be changed.</p>
<p>At 10:00, the new password is ready in the secrets manager. An app fetches its password only when it starts. You restart the three one after the other, so that the shop stays open: A at 10:10, B at 10:20, C at 10:30. At what time do you change the password in the database?</p>`,
steps:[
["1. The obvious way: first the database, then the apps", `<p>At 10:00 you set the new password in the database. From now on it accepts only this one. But the apps still have the old one. A can't log in for 10 minutes, B for 20 and C for 30. (Connections that are open already usually go on. But an app keeps opening new ones, and these fail.)</p>
<p>So change the database last, after C? Then A has the new password from 10:10 on, and the database doesn't know it yet.</p>`],
["2. What to carry along", `<p>Ask for every minute and every app: <b>does the database accept the password that this app has right now?</b> An app has the old one until its restart, and the new one after that.</p>`],
["3. Try different moments", `<p>These are the minutes in which each app can't log in:</p>
<table class="trace"><tr><th>change at</th><th>A</th><th>B</th><th>C</th><th>sum</th></tr>
<tr><td>10:00</td><td>10</td><td>20</td><td>30</td><td>60</td></tr>
<tr><td>10:10</td><td>0</td><td>10</td><td>20</td><td>30</td></tr>
<tr><td>10:20</td><td>10</td><td>0</td><td>10</td><td>20</td></tr>
<tr><td>10:30</td><td>20</td><td>10</td><td>0</td><td>30</td></tr></table>
<p>No moment gives zero. The apps change one after the other, but the database changes all at once. With only one valid password, some app is locked out.</p>`],
["4. Two passwords for a while", `<p>So for a while, the database has to accept both. Many databases know only one password for each user. Then create a second user with the same rights and the new password. The order is now:</p>
<ol><li>10:00: the new login works too, and the secrets manager hands it out.</li><li>Restart A, B and C, one after the other.</li><li>Look into the log of the database: does anybody still use the old login?</li><li>10:40: delete the old login.</li></ol>
<p>This is the password that each app has, and what the database accepts:</p>
<table class="trace"><tr><th>time</th><th>A</th><th>B</th><th>C</th><th>accepted</th></tr>
<tr><td>10:05</td><td>old</td><td>old</td><td>old</td><td>both</td></tr>
<tr><td>10:15</td><td>new</td><td>old</td><td>old</td><td>both</td></tr>
<tr><td>10:25</td><td>new</td><td>new</td><td>old</td><td>both</td></tr>
<tr><td>10:35</td><td>new</td><td>new</td><td>new</td><td>both</td></tr>
<tr><td>10:45</td><td>new</td><td>new</td><td>new</td><td>new</td></tr></table>
<p>Go through the lines: in each of them, every app has a password that is accepted. At 10:35 none of the three has the old one any more, so it can go.</p>`],
["5. The code", `<pre><code class="py">RESTART = {"A": 10, "B": 20, "C": 30}  # minutes after 10:00

def locked_out(new_from, old_until):
    bad = 0
    for minute in range(60):
        for restart in RESTART.values():
            if minute &lt; restart:       # it has the old password
                bad += minute &gt;= old_until
            else:                      # it has the new one
                bad += minute &lt; new_from
    return bad

one = [locked_out(t, t) for t in (0, 10, 20, 30)]
one, locked_out(0, 40)  # -&gt; ([60, 30, 20, 30], 0)</code></pre>
<p>With one password, the new one begins in the minute in which the old one ends. With two, the new one begins at 10:00, and the old one ends at 10:40. Python counts <code>True</code> as 1, so <code>bad</code> counts the minutes in which an app is locked out.</p>`],
["6. The cost, and the cases to test", `<p>For 40 minutes, two passwords are valid. That's fine if the password is only old. <b>If it has leaked, you don't have that time:</b> lock the old one at once, even if the shop stands still for some minutes. A thief in your database is usually worse.</p>
<ul><li><b>Too early.</b> If you delete the old login at 10:29, C is locked out for a minute.</li>
<li><b>The forgotten program.</b> A report runs every night at 3:00, with the old password. Between 10:30 and 10:40 you don't see it in the log. So watch for a whole day, and longer if something runs only once a month.</li>
<li><b>An app that asks again.</b> If the app fetches the password again when a login fails, it hardly notices the change, and you needn't restart it.</li></ul>`]]},
faq:[
["Where do I keep passwords while I develop on my own laptop?", `<p>In a file called <code>.env</code> next to your code, with passwords for test systems only. Write its name into <code>.gitignore</code> before your first commit. Add a second file, <code>.env.example</code>, with the names but without the values, so that others know what they need. The real passwords don't belong in this file. If you need one, fetch it from the secrets manager with your own login. Then the log shows who it was.</p>`],
["My web page needs a key for an API. How do I hide it?", `<p>You can't. Whatever the browser gets, the visitor can read. So the page asks your own server, and your server calls the API with the key. Some keys are made to be public, for example those of many map services. They only say which website is asking. But look up which kind you have. Then restrict it to your own address and set a limit, so that nobody can run up your bill.</p>`],
["May I put secrets into the repository if they are encrypted?", `<p>Yes, if the key for them is somewhere else, for example in a KMS. There are tools for this, and it has one advantage: each change goes through a review, like code. But the old versions stay in the history. If somebody gets the key a year later, they can open everything that was ever encrypted with it. So if this key gets out, a new key isn't enough. All the secrets have to change too.</p>`],
["People shouldn't have to change their passwords all the time. Why should programs?", `<p>Because the reason against it is about people. If you force them, many choose something weak and add a number: Summer1, Summer2. So for people, a change is only needed when something looks wrong. A program's password is random, nobody has to remember it, and a tool can change it. After each change, copies that were stolen before are worthless. And you practise for the day when it has to be quick.</p>`],
["What is a secret, and what is only a setting?", `<p>Ask yourself: if a stranger has this, can they do something that they couldn't do before? With a password, a key or a token, they can. A connection address with the password inside is a secret too. The name of the database, a port or a time limit are settings, and they may stand in the repository. If you aren't sure, treat it as a secret. That costs little.</p>`]],
myth:[
["The repository is private, so the password is safe there", `Everybody with access has it, on every laptop with a copy, and so has every system that builds the code. People leave, laptops get lost, and one wrong click can make a repository public. And no log shows who has read the password.`],
["I've encrypted the password, and the key is in the program", `Then the key is the new secret, and it's in the code. Whoever has the program has both. Encryption helps only if the key lives somewhere else, behind a lock of its own.`],
["An environment variable is a safe place", `It's a way to hand something over, not a safe. The programs that yours starts normally get a copy, and some error reports print all variables. It's still much better than a password in the code.`],
["With a secrets manager, a hacked app can't get at our passwords", `What the app may read, the attacker in the app may read too. The manager helps in other ways: this app sees only its own secrets, the log shows what was fetched, and you can change everything quickly.`]]});
