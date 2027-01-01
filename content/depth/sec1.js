// ==== sec.sqli ====
MORE({id:"sec.sqli",
wk:{t:"Why does the page break for O'Brien?",
h:`<p>A shop page shows what somebody has ordered. The program glues the typed name into the query:</p>
<pre><code class="py">sql = "SELECT item FROM orders"
sql += " WHERE name = '"
sql += name + "'"</code></pre>
<p>For Lee it works. For O'Brien the page shows an error. What is going on, and why is it dangerous?</p>`,
steps:[
["1. The obvious repair: delete the apostrophe", `<p>The apostrophe in the name breaks something, so many people delete it from the input. Then the page looks for "OBrien" and finds nothing: the repair has changed somebody's name.</p>
<p>It doesn't close the hole either. Where a number is expected, a query usually has no quotes at all. Glue the text <code>2 OR 1=1</code> behind <code>WHERE id = </code>, and you get every row, without a single apostrophe. So the character isn't the problem. Look at how the query is read.</p>`],
["2. Read it as the database does", `<p>The database receives one text. It cuts it into pieces, as you cut a sentence into words: names, numbers, signs, and strings (text in quotes). <b>A string starts at a quote and ends at the next quote.</b> (Two quotes in a row stand for an apostrophe inside the string.) And the apostrophe in O'Brien is exactly the same character as such a quote.</p>
<p>Nothing in the text says which letters came from the program and which from the visitor.</p>`],
["3. Trace three names", `<table class="trace"><tr><th>typed</th><th>pieces after WHERE</th><th>count</th><th>answer</th></tr>
<tr><td>Lee</td><td>name · = · 'Lee'</td><td>3</td><td>lamp</td></tr>
<tr><td>O'Brien</td><td>name · = · 'O' · Brien · '</td><td>5</td><td>error</td></tr>
<tr><td>x' OR '1'='1</td><td>name · = · 'x' · OR · '1' · = · '1'</td><td>7</td><td>lamp, tent, chair, mug</td></tr></table>
<p>The dots mark the cuts. Lee gives one comparison, as planned. In O'Brien the string is over after the O, and what follows makes no sense: an error.</p>
<p>The third text is built so that the rest <i>does</i> make sense. Now there are two comparisons with OR between them, and <code>'1' = '1'</code> is true for every row. The visitor sees what everybody has ordered.</p>`],
["4. The question to carry along", `<p><b>Does everything that a visitor can type stay one value?</b> If not, the visitor is writing a part of your program. The error for O'Brien and the open door for an attacker come from the same mistake.</p>
<p>If the count changes, as in the table above, the answer is no. But 3 pieces alone prove nothing. Glue the word <code>id</code> behind <code>WHERE id = </code>: still 3 pieces, but the last one is a column and not a value. Every id equals itself, so you get every row.</p>
<p>So fix the pieces first, and bring in the name afterwards. Write a placeholder where the name belongs: <code>WHERE name = ?</code>. SQLite cuts this text while the name isn't there yet. Then the name takes the place of the <code>?</code> as one value, and nobody cuts it again.</p>
<table class="trace"><tr><th>typed</th><th>pieces after WHERE</th><th>count</th><th>answer</th></tr>
<tr><td>Lee</td><td>name · = · ?</td><td>3</td><td>lamp</td></tr>
<tr><td>O'Brien</td><td>name · = · ?</td><td>3</td><td>tent</td></tr>
<tr><td>x' OR '1'='1</td><td>name · = · ?</td><td>3</td><td>nothing</td></tr></table>
<p>The last piece is always one value, whatever somebody types. The third visitor gets nothing, because no customer has that strange name.</p>`],
["5. The code", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (name TEXT, item TEXT)")
db.executemany("INSERT INTO orders VALUES (?, ?)", [
    ("Lee", "lamp"), ("O'Brien", "tent"),
    ("Diaz", "chair"), ("Kaya", "mug")])

def items(name):
    sql = "SELECT item FROM orders WHERE name = ?"
    return [item for (item,) in db.execute(sql, (name,))]

typed = ["Lee", "O'Brien", "x' OR '1'='1"]
[items(name) for name in typed]  # -&gt; [['lamp'], ['tent'], []]</code></pre>
<p>Look at the comma after <code>sql</code>: the name is a second argument, so it never becomes a part of the text. The comma in <code>(name,)</code> has another job. It makes a tuple with one value in it. Without it, each letter counts as a value of its own, and Lee gives an error: 1 placeholder, but 3 values.</p>`],
["6. Cost, and the cases to test", `<p>For SQLite a placeholder is no extra work. The query text is the same for every name, so the query that is already cut up can even be kept and used again. That is called a prepared statement.</p>
<p>Test every field with a name like O'Brien, with an empty text, and with letters where a number is expected. An error page for O'Brien is a sign that a query is still glued together somewhere. Do this only on systems that are yours, or that you are allowed to test.</p>`]]},
faq:[
["Isn't it enough to check what people type?", `<p>Checks are good against nonsense: a date must be a date, an age must be a number. But a name field has to accept O'Brien, and sooner or later somebody forgets a check. With a placeholder you need no list of dangerous characters, because the input always stays a value. Use both, and rely on the placeholder.</p>`],
["Why can't a placeholder stand for a column name?", `<p>Because whatever you hand over counts as a value, like a text in quotes. A column name isn't a value. It belongs to the meaning of the query: the database must know which columns you want before it looks at any value. Careful: <code>ORDER BY ?</code> with the value "price" gives no error in SQLite. It compares all rows by the same fixed text, so nothing gets sorted. Let your program pick the column from an allow-list instead.</p>`],
["How do I pass a whole list, as in <code>IN (…)</code>?", `<p>Write one placeholder for each value. In Python, <code>marks = ", ".join("?" * len(ids))</code> makes the text <code>?, ?, ?</code> for three ids. Put <code>marks</code> into the query and hand over <code>ids</code> as the values. Only question marks are glued in, never input. If the list is empty, skip the query: many databases report an error for <code>IN ()</code>.</p>`],
["<code>?</code>, <code>%s</code> or <code>:name</code>: which placeholder is right?", `<p>The driver decides. That is the package that connects Python to your database. <code>sqlite3</code> takes <code>?</code> and <code>:name</code>. Several drivers for PostgreSQL and MySQL take <code>%s</code>. That is not Python's text formatting: write no quotes around it, and a comma before the values, not a <code>%</code> sign.</p>`],
["We have a web application firewall. Isn't that enough?", `<p>It looks for suspicious patterns in each request, so it stops many simple attacks and buys you time. But it guesses. The same command can be written in many ways, and an honest customer can look suspicious. The hole is in the program: repair it there, and keep the firewall as a second line of defence.</p>`]],
myth:[
["Only text boxes are dangerous", `Everything that comes from outside counts: the number in the address, a hidden field, a drop-down list, a cookie, a file name. Anybody can send your server any text, without using your page at all.`],
["A stored procedure is always safe", `A stored procedure is a small program inside the database. If it glues its input into a query text and runs that, it has the same hole. It is safe when it uses its parameters as values, and when your program calls it with placeholders too.`],
["Without error messages, nobody can attack", `Hide the details, but know that this only takes away a hint: the query can still be changed. An attacker can ask yes or no questions and read the answer from how the page behaves.`],
["A database without SQL can't be injected", `The same mistake exists there. Some document databases take a query as an object. If a program passes on an object from the visitor, it can hold a condition like "not equal to" where a password should be. Check that you received plain text.`]]});
// ==== sec.intro ====
MORE({id:"sec.intro",
wk:{t:"A stolen newsletter password: how far does the thief get?",
h:`<p>A small online shop has three accounts. Nothing bad has happened yet, but you ask: <b>what if somebody steals the newsletter password?</b> That account only sends advertising, so it seems harmless. This is what opens what:</p>
<ul><li><b>newsletter</b> opens the customers' addresses and the team's shared notes.</li>
<li>In the <b>notes</b>, somebody once wrote down the support password.</li>
<li><b>support</b> opens the orders, and may set a new password for the owner.</li>
<li><b>owner</b> opens the orders, the payouts (where the shop's money goes) and the backups (the safety copies).</li></ul>
<p>You have time for one repair today. Which one?</p>`,
steps:[
["1. The obvious way: protect the most important account", `<p>The owner's account can do the most harm. So it seems right to start there, with a longer password for the owner. It's a good password, and here it changes nothing. The thief never has to guess it. Read the list again: whoever has the support account can set a new password for the owner, however long the old one was.</p>
<p>The mistake is to look at each account on its own. A thief doesn't stay in the room where they came in.</p>`],
["2. What to carry along: everything the thief has", `<p>Walk as a thief walks, and keep a list of everything they have. For each new thing, ask one question: <b>what does this open?</b> Put what is new on the list, and ask again. When nothing new turns up, the list shows how far one stolen password goes.</p>`],
["3. Trace it", `<p>The thief starts with one thing, the newsletter account. Each line looks into one thing from the list:</p>
<table class="trace"><tr><th>looks into</th><th>new</th><th>has now</th></tr>
<tr><td>newsletter</td><td>addresses, notes</td><td>3</td></tr><tr><td>notes</td><td>support</td><td>4</td></tr>
<tr><td>support</td><td>orders, owner</td><td>6</td></tr><tr><td>owner</td><td>payouts, backups</td><td>8</td></tr></table>
<p>The last column counts the whole list. The addresses, the orders, the payouts and the backups open nothing new, so they have no line of their own.</p>
<p>The harmless account leads to all 8 things. The thief can read the addresses (confidentiality), send the payouts to another bank account (integrity) and delete the backups (availability). In "risk = likelihood × impact", this is the impact. It isn't what the account is for. It's everything that can be reached from there.</p>`],
["4. Try each repair on paper", `<p>Against this thief, a repair only counts if it removes a link. Walk again without that link, and count what the thief still gets. And because you don't know which password will be stolen one day, walk from the support account too:</p>
<table class="trace"><tr><th>repair</th><th>newsletter stolen</th><th>support stolen</th></tr>
<tr><td>none</td><td>8</td><td>5</td></tr><tr><td>longer password for the owner</td><td>8</td><td>5</td></tr>
<tr><td>support can't reset the owner</td><td>5</td><td>2</td></tr><tr><td>no password in the notes</td><td>3</td><td>5</td></tr>
<tr><td>the last two together</td><td>3</td><td>2</td></tr></table>
<p>If the newsletter password is stolen, the best of these repairs is also a quick one: take the support password out of the notes, and change it, because somebody may have read it already.</p>
<p>Now read the last column. On the day when the support password is stolen, that repair doesn't help at all, and the other one does. So you need both: clean up the notes today, because that takes only minutes. Next, make sure that support can't reset the owner. That is defence in depth: each layer counts on the day when another one has failed.</p>`],
["5. The code", `<pre><code class="py">OPENS = {"newsletter": ["addresses", "notes"],
         "notes": ["support"],
         "support": ["orders", "owner"],
         "owner": ["orders", "payouts", "backups"]}

def reach(start, cut=()):
    has, todo = {start}, [start]
    while todo:
        thing = todo.pop()
        for new in OPENS.get(thing, []):
            if new not in has and (thing, new) not in cut:
                has.add(new)
                todo.append(new)
    return len(has)

note, reset = ("notes", "support"), ("support", "owner")
repairs = [(), (reset,), (note,), (note, reset)]
[reach("newsletter", cut) for cut in repairs]  # -&gt; [8, 5, 3, 3]</code></pre>
<p><code>cut</code> holds the links that a repair removes. The longer password doesn't appear here, because it removes no link.</p>`],
["6. Cost, and the cases to test", `<p>The walk looks at each thing and each link once: O(n + m) for n things and m links. So the calculation is cheap. The real work is the list. Ask of every account what it <i>can</i> open, not what it is meant for. And the count treats all things alike, but losing the payouts is worse than losing the addresses. So read the list too, not only the number.</p>
<p>Start the walk from every account in turn. Test two accounts that open each other: the walk must still end, and it does, because <code>has</code> remembers what is already there. And walk again when the shop gets a new tool: one new link can undo a repair.</p>`]]},
faq:[
["Threat, vulnerability, risk: what is the difference?", `<p>A <b>vulnerability</b> is a weak spot: a window that doesn't close. A <b>threat</b> is something that could use it: a burglar, or a storm. The <b>risk</b> puts the two together: how likely is it that this happens, and how bad would it be? The same window is a small risk in a garden shed and a big one in a bank. You often can't remove the threat. But you can repair the window, or keep less behind it.</p>`],
["Likelihood 4, impact 5: where do such numbers come from?", `<p>They are estimates. That is fine, because you only need the order: what comes first, and what can wait? Say in words what each number means, for example "impact 5: the data of all customers". Let two people score on their own, and then talk about the numbers that differ. The talk is worth more than the numbers. And don't read too much into them: a risk of 20 isn't exactly twice as bad as a risk of 10.</p>`],
["What does \"fail securely\" mean?", `<p>When a check can't be made, the answer is no. Imagine that the program which knows the permissions is down. If your code catches the error and carries on, the door is open for everybody. So refuse, and write it to the log. That is failing closed. The price: honest people have to wait as well. Sometimes the opposite is right, failing open. A fire door must open when the power fails, because people matter more than things.</p>`],
["Which matters most: confidentiality, integrity or availability?", `<p>It depends on the data. A train timetable is no secret, but it has to be right, and everybody has to reach it. A diary should stay closed, even if its owner loses the key. The three also pull against each other: one more copy makes data easier to reach, and it is one more place where it can leak. In an interview, name the data first. Then say which of the three you would protect first, and what you give up for it.</p>`],
["May I try out attacks myself?", `<p>Against a program on your own computer, yes, and it's a good way to learn. Some programs have holes on purpose, so that you can practise. Juice Shop from OWASP, for example, is a web shop full of them. Some companies also invite testers, and write down exactly what they may test: that is a bug bounty programme. Leave everything else alone, even if you only want to look. In many countries, entering a system without permission is a crime, also when nothing breaks.</p>`]],
myth:[
["My site is too small to be attacked", `Many attacks aren't aimed at anybody. Programs try one address after the other and look for a known hole. To them, a small site is still worth something: it can send spam, or give away passwords that people also use elsewhere.`],
["Every extra layer makes a system safer", `Only a layer that doesn't fail together with the others. Two doors with the same key are one door. If the link for a new password and the login code both go to the same mailbox, whoever reads that mailbox has both.`],
["<code>https</code> in the address means that a site is safe", `It means that strangers on the way can't read or change what you send, and that you are talking to the site with exactly this name. It says nothing about the people behind it. A fake shop can have https too.`],
["The stricter the rules, the safer the company", `People who can't get their work done find a way round: the password sticks to the screen, the file goes out through a private account. A good rule makes the safe way the easy way.`]]});
// ==== sec.threatmodel ====
MORE({id:"sec.threatmodel",
wk:{t:"A parcel locker with a 4-digit code: what can go wrong?",
h:`<p>A town wants a parcel locker at the station: 40 boxes, one screen, one keypad. Nothing is built yet. This is the plan:</p>
<ol><li>The driver puts a parcel into a box. The driver's scanner tells our server which box it is.</li>
<li>The server chooses a code with 4 digits. A message company sends it to the customer's phone.</li>
<li>The customer types the code at the locker. The box with this code opens, and the screen says "Hello, Mia!".</li>
<li>For repairs, a technician has a code that opens all boxes.</li></ol>
<p>What can go wrong?</p>`,
steps:[
["1. The obvious way: say what comes to mind", `<p>Put four people in a room and ask them. They say what they know from films: a crowbar, a hacker in the server, a driver who steals. Then they talk about the crowbar for half an hour. That isn't useless, but it depends on luck: you find what somebody happens to think of. Nobody mentions the keypad, and nobody can say whether the list is complete.</p>`],
["2. What to carry along: who can be at the other end?", `<p>Draw the plan: a rectangle for each part, and an arrow wherever something is sent. Then walk from arrow to arrow with one question: <b>who can really be at the other end?</b> Don't ask who should be there.</p>
<p>At the scanner, it's a driver whom the delivery company knows. At the phone, it's the customer, or somebody who looks over the customer's shoulder. At the keypad, the plan says "the customer". But the locker can't see who is typing. So cross out "the customer" and write <b>"anybody"</b>.</p>
<p>All these arrows cross a trust boundary. Start where you know least about the other end: at the keypad.</p>`],
["3. Ask the six questions there", `<p>Take the arrow together with both of its ends, the person and the locker. Then all six questions fit:</p>
<ul><li><b>Spoofing</b>: a stranger types a customer's code. Can it be guessed? That needs a calculation.</li>
<li><b>Tampering</b>: can somebody change the code on its way from the keys to the computer? The cable is inside the locker. Nothing found for now.</li>
<li><b>Repudiation</b>: a customer says, "I never got my parcel", and nobody can show what happened. So save when each door opens, and for which parcel.</li>
<li><b>Information disclosure</b>: "Hello, Mia!" tells the whole queue who she is. Leave the name out.</li>
<li><b>Denial of service</b>: somebody types nonsense all evening, and nobody else gets to the keys.</li>
<li><b>Elevation of privilege</b>: the technician's code opens all boxes, and anybody can try to guess it. Give the technician a key instead.</li></ul>
<p>Five of the six questions found something, and none of it was about crowbars.</p>`],
["4. One question needs a calculation", `<p>There are 10,000 codes with 4 digits. So a guess at Mia's code is right once in 10,000 times. That sounds safe. But the thief doesn't want Mia's parcel. Any parcel will do, and each full box has a code of its own.</p>
<p>Let a thief type 10 codes a minute for one hour. That is 600 different codes, or 6% of all. So each full box is missed with a chance of 94%. The thief goes home with nothing only if <i>every</i> box is missed: 0.94 × 0.94 × 0.94 and so on, once for each full box.</p>
<table class="trace"><tr><th>full boxes</th><th>all missed</th><th>a door opens</th></tr>
<tr><td>1</td><td>94%</td><td>6%</td></tr><tr><td>10</td><td>54%</td><td>46%</td></tr><tr><td>40</td><td>8%</td><td>92%</td></tr></table>
<p>With one parcel in the locker, the thief most likely goes home with nothing. With 40, a door most likely opens within the hour. In "likelihood × impact", this is the likelihood, and it's far higher than "once in 10,000 times" sounds.</p>`],
["5. Compare the repairs, then ask again", `<p>Here are two repairs, again with 40 full boxes and one hour. The first one closes the keypad for 10 minutes after 5 wrong codes. That leaves time for six rounds of 5 codes. The second one makes the code longer.</p>
<table class="trace"><tr><th>repair</th><th>codes typed</th><th>a door opens</th></tr>
<tr><td>none</td><td>600</td><td>92%</td></tr><tr><td>closed for 10 minutes after 5 wrong codes</td><td>30</td><td>11%</td></tr>
<tr><td>8 digits</td><td>600</td><td>0.02%</td></tr></table>
<p>Don't stop at the numbers. Ask the six questions once more, now about the repair. Before, somebody had to stand there all evening to block the keypad. With the pause, half a minute of wrong codes closes it for everybody, for ten minutes each time. So this repair makes denial of service much easier. And 11% is only the first hour: in a night of ten hours, it grows to 69%.</p>
<p>Eight digits cost each customer a few seconds, and no other threat on the list gets worse. Even in ten hours, the chance stays below 1%. The team decides, and writes down a task with a name: "Codes get 8 digits. Ines, before the first test." Somebody who types nonsense all evening is annoying, but no parcel gets lost. The team accepts that threat for now, and writes this down too.</p>`],
["6. The code", `<pre><code class="py">def percent_open(typed, digits, full=40):
    one_missed = 1 - typed / 10 ** digits
    all_missed = one_missed ** full
    return round(100 * (1 - all_missed), 2)

cases = [(600, 4), (30, 4), (600, 8)]
[percent_open(n, d) for n, d in cases]  # -&gt; [91.58, 11.32, 0.02]</code></pre>
<p>The pause changes only <code>typed</code>: 30 codes instead of 600. The longer code changes what <code>typed</code> is divided by: 100,000,000 instead of 10,000. That is why four more digits do so much more.</p>
<p>One thing is simplified. The code calculates as if two boxes could have the same code by chance. In fact, all codes are different, so the exact chance is a tiny bit higher: 91.63% instead of 91.58%. For this decision, that makes no difference.</p>`],
["7. Cost, and when to do it again", `<p>This took an hour and a sheet of paper. On paper, four more digits cost nothing. After the opening, they would cost new software for the locker and the server, and perhaps some stolen parcels.</p>
<p>Do the calculation with a full locker, not with one parcel: that is the worst case. When the locker is built, check that the repairs are really there: with only 4 digits typed, no door may open, and each opening must appear in the log. And walk through the drawing again when the plan changes: 200 boxes, another message company, or an app that opens a door from home.</p>`]]},
faq:[
["How detailed must the drawing be?", `<p>One page is a good start. Draw a box for each part that keeps data, changes data or belongs to somebody else, and an arrow for everything that is sent. Parts with the same owner, the same rights and the same data can share a box. If one box turns out to be dangerous, make a second drawing of what is inside it. And if a new colleague can't follow the drawing after a few minutes, it's too detailed.</p>`],
["A threat fits two letters. Which one is right?", `<p>Often both. Somebody guesses an admin's password: that is spoofing, because they pretend to be the admin. Then they delete accounts: that is elevation of privilege, because they do more than they should be able to. Don't argue about the letter. STRIDE is there to find threats, not to sort them. The difference helps you with the repair. Against spoofing, check better who it is. Against elevation, limit what one account may do.</p>`],
["Our system has been running for years. Is it too late?", `<p>No. Draw what is really there, not what was planned once. That alone can bring up an old server that nobody remembered. Then start with the data that would hurt most. A repair costs more now than it would have on paper, so the order matters even more: the big risks first, and the small ones when you change that part anyway.</p>`],
["When am I finished?", `<p>You will never have every threat. You are finished for today when each arrow from somebody you don't control has had its six questions, and each threat that you found has a decision and a name next to it. Set a time before you start, and begin with the riskiest arrow. Then it doesn't hurt much if the hour ends early.</p>`],
["Are there other methods besides STRIDE?", `<p>Yes. The four questions usually stay the same, only the way to answer "what can go wrong?" changes. LINDDUN asks about privacy: can a person be recognised, or linked to other data? An attack tree starts from one goal of the attacker. There are also card games whose cards name possible attacks, which help a group to begin. For an interview, know STRIDE well, and say that it's one of several ways.</p>`]],
myth:[
["A checklist like the OWASP Top 10 does the same job", `A checklist knows the usual mistakes. It doesn't know your plan. That any of 40 codes opens a door is on no list: you see it when you walk through your own drawing. Use both.`],
["Attackers are clever, so I have to look for clever attacks", `An attacker usually takes the cheapest way that works. Often that is a phone call: "It's Mia, I've lost my code. Can you read it to me?" So draw the people at the help desk as well, not only the programs.`],
["We encrypt everything, so most of STRIDE is done", `Encryption helps with the I, and also with the T if it notices changes. It does nothing against a guessed code (S), against somebody who blocks the keypad (D), or against a customer who gets into the admin page (E).`]]});
// ==== sec.owasp ====
MORE({id:"sec.owasp",
wk:{t:"Four addresses, four visitors: which doors have no guard?",
h:`<p>A bicycle repair shop has a small website. These are the rules:</p>
<ul><li><code>/prices</code> is for everybody.</li>
<li><code>/bike/7</code> says what is being repaired on Ana's bicycle. Only Ana and the staff may see it.</li>
<li><code>/photo/7</code> is a photo of the same bicycle. The page was added last week, and the same rule holds.</li>
<li><code>/export</code> is the list of all customers, for the staff only. No page links to it.</li></ul>
<p>Does the server keep to these rules?</p>`,
steps:[
["1. The obvious way: log in and click", `<p>Log in as Ana and click through everything: prices, bicycle, photo. All fine. Log in as staff: all four addresses work. Finished?</p>
<p>Count what you have tried. There are 4 addresses and 4 kinds of visitors: a guest without a login, Ana, another customer, and the staff. That makes 16 combinations. In 9 of them the server should say yes, and in 7 it should say no. You tried 3 as Ana and 4 as staff, and each time the right answer was yes. <b>You haven't tried a single no.</b></p>`],
["2. What to carry along: who must be refused?", `<p>Write down who may open what, before you look at the program. Take it from the rules, not from the code. If you copy it from the code, you copy the mistake too. Then ask at each address: <b>who must be refused here, and are they really refused?</b></p>
<p>For this you need a second customer. Call him Ben. Many tests have only one customer, and then nobody can see the difference between "is this Ana's photo?" and "is this any customer?".</p>`],
["3. Trace it", `<table class="trace"><tr><th>address</th><th>may</th><th>gets in</th><th>hole</th></tr>
<tr><td>/prices</td><td>all</td><td>all</td><td>-</td></tr><tr><td>/bike/7</td><td>Ana, staff</td><td>Ana, staff</td><td>-</td></tr>
<tr><td>/photo/7</td><td>Ana, staff</td><td>Ana, Ben, staff</td><td>Ben</td></tr><tr><td>/export</td><td>staff</td><td>all</td><td>guest, Ana, Ben</td></tr></table>
<p>Two doors have no guard, or half of one. At the photo, the server only asks whether somebody is logged in. So Ben can count through the numbers and look at every photo. At the export, it asks nothing at all: somebody thought that nobody would find an address without a link.</p>`],
["4. Why nobody had noticed", `<p>Nothing in the program looks wrong, because the mistake is a question that <i>isn't there</i>. At the export, the server asks nothing. At the photo, it asks "Are you logged in?", but not "Is this yours?". A missing question gives no error message, and the people who are allowed in don't feel any difference.</p>
<p>So turn it around, and let the server refuse everything that has no rule: <b>deny by default</b>. If somebody forgets a rule now, the staff can't open their export, and they complain on the first day. It's the same mistake. But it is loud, and no stranger has seen anything.</p>
<p>That would have caught the export. It doesn't catch the photo, because the photo does have a rule, only half of one. For that you still need Ben.</p>`],
["5. The code", `<pre><code class="py">PEOPLE = ["guest", "Ana", "Ben", "staff"]
RULES = {"/prices": set(PEOPLE), "/bike/7": {"Ana", "staff"},
         "/photo/7": {"Ana", "staff"}, "/export": {"staff"}}

def server(page, who):           # what the program really does
    if page == "/prices":
        return True
    if page == "/bike/7":
        return who in ("Ana", "staff")
    if page == "/photo/7":
        return who != "guest"    # asks only: logged in?
    return True                  # "/export": asks nothing

def holes():
    found = {}
    for page, may in RULES.items():
        extra = [w for w in PEOPLE if server(page, w) and w not in may]
        if extra:
            found[page] = extra
    return found

holes()  # -&gt; {'/photo/7': ['Ben'], '/export': ['guest', 'Ana', 'Ben']}</code></pre>
<p>Here, <code>server</code> is a small stand-in. In a real project, the test logs in as each visitor, sends the request, and looks at what comes back.</p>`],
["6. Cost, and the cases to test", `<p>For n addresses and m kinds of visitors, that is n × m requests: 200 addresses and 4 visitors make 800. That is too much to do by hand, but a test program can do it after every change.</p>
<p>Try changing and deleting too, not only reading. Look the other way as well: is anybody refused who should get in? And let the test fail when the program has an address that isn't in <code>RULES</code>. Then the next new page can't be forgotten.</p>`]]},
faq:[
["2021 or 2025: which edition should I learn?", `<p>Learn the ideas, not the numbers. Both editions begin with broken access control, and most of the other kinds are in both, in a different order. In 2025, SSRF became a part of broken access control. "Outdated components" grew into the whole supply chain: everything that your software is built from and built with. And one kind is new: programs that do something unsafe when an error occurs. In an interview, say which edition you mean.</p>`],
["If my application has none of the ten, is it secure?", `<p>No. The Top 10 makes people aware of the most common risks. It's a good start, and it isn't a complete test. For that, OWASP has a much longer document, the ASVS: a catalogue of requirements that you can check one by one. And no list knows the rules of your own business, such as "each voucher counts only once".</p>`],
["Can't a scanner find all this for me?", `<p>It finds a part of it: old libraries, wrong settings, some injections. But it can't know that bicycle 7 belongs to Ana and not to Ben. To a scanner, a page that opens is a page that works. So for broken access control and insecure design you mostly need tests that you write yourself, and people who know the rules.</p>`],
["Insecure design or misconfiguration: what is the difference?", `<p>Ask what you would have to change. If a setting is enough, it was a misconfiguration: the debug page is switched on, or a storage folder is open to everybody. If the problem stays even with perfect code and perfect settings, it's the design. Example: anybody can reserve places in a swimming course, without paying and without a limit. So one person can block the whole course. No line of code is wrong. The plan forgot that somebody might want to do that.</p>`],
["How does OWASP choose the ten?", `<p>Mostly from numbers. Companies that test applications send in what they have found. OWASP works out how common each kind of mistake is, how easy it is to attack, and how much harm it does. But such numbers only show what today's tests can find. So people who work in the field are asked too, and their votes can bring in risks that the numbers don't show yet.</p>`]],
myth:[
["Number 9 is less important than number 1", `The order comes from many applications taken together. Yours can be different. Number 9 is about missing logs and alarms. Without them, any of the other mistakes can be used for months before somebody notices.`],
["An old version that runs well is safer than an update", `Once a hole in a library is known, attackers read about it too, and programs search for servers that still have it. Update often and in small steps, with tests. Then an urgent update is nothing special.`],
["A modern framework takes care of the Top 10", `It takes care of a part: many frameworks encode output and offer a safe way to talk to the database. But a framework can't know who may see which bill. Access control, settings and updates stay your job.`]]});
// ==== sec.xss ====
MORE({id:"sec.xss",
wk:{t:"We delete every script tag. Is the page safe now?",
h:`<p>A page shows what visitors write. The team is careful: before a comment goes into the page, the program deletes every <code>&lt;script&gt;</code> and every <code>&lt;/script&gt;</code> from it. These four comments arrive:</p>
<ol><li><code>Nice! &lt;script&gt;steal()&lt;/script&gt;</code></li>
<li><code>&lt;scr&lt;script&gt;ipt&gt;steal()&lt;/scr&lt;/script&gt;ipt&gt;</code></li>
<li><code>&lt;img src=a onerror=steal()&gt;</code></li>
<li><code>In HTML, &lt;b&gt; makes text bold.</code></li></ol>
<p><code>steal()</code> stands for anything that an attacker wants to do. Is the page safe?</p>`,
steps:[
["1. The obvious way: delete the dangerous word", `<p>Comment 1 is harmless now: <code>Nice! steal()</code> is only text. But look at comment 2. A complete tag sits in the middle of a broken one. Take out the middle, and the two ends meet:</p>
<p><code>&lt;scr</code> and <code>ipt&gt;</code> become <code>&lt;script&gt;</code></p>
<p>Before the deletion, this comment was harmless, because no browser knows a tag called <code>scr&lt;script</code>. <b>The repair itself has built the script.</b></p>
<p>You could delete again and again, until nothing changes any more. Comment 3 still gets through, because the word isn't in it at all. It asks for a picture that doesn't exist, and then the browser runs what stands behind <code>onerror</code>.</p>`],
["2. What to carry along: what starts a tag?", `<p>Read the page as the browser does. It gets one long text and goes through it letter by letter. When it meets a <code>&lt;</code> with a letter behind it, a tag starts. (<code>&lt;/</code> closes one. With a digit or a space behind it, a <code>&lt;</code> is only a character. So <code>I &lt;3 you</code> is no problem.) Nothing tells the browser which letters came from a visitor.</p>
<p>So don't make a list of dangerous words. Ask one question: <b>can anything in this comment start a tag?</b></p>`],
["3. Write the character in another way", `<p>HTML has a second spelling for such characters: <code>&amp;lt;</code> for &lt;, <code>&amp;gt;</code> for &gt;, <code>&amp;quot;</code> for the quotation mark, and <code>&amp;amp;</code> for the &amp; itself. The browser shows the character, but no tag starts there.</p>
<p>So comment 3 goes into the page like this:</p>
<p><code>&amp;lt;img src=a onerror=steal()&amp;gt;</code></p>
<p>The reader sees <code>&lt;img src=a onerror=steal()&gt;</code>, exactly as it was typed. This is <b>encoding</b>. It deletes nothing and forbids nothing.</p>`],
["4. Trace it", `<p>Which tags does a browser find in each comment?</p>
<table class="trace"><tr><th>comment</th><th>after deleting</th><th>after encoding</th></tr>
<tr><td>1</td><td>none</td><td>none</td></tr><tr><td>2</td><td>script</td><td>none</td></tr>
<tr><td>3</td><td>img</td><td>none</td></tr><tr><td>4</td><td>b</td><td>none</td></tr></table>
<p>After deleting, two attacks get through, and an honest comment breaks. In comment 4 the browser takes <code>&lt;b&gt;</code> for a real tag. The reader sees "In HTML, makes text bold.", and the comments after it usually turn bold too.</p>
<p>After encoding, there is no tag in any of them. Everybody reads what was typed.</p>`],
["5. The code", `<pre><code class="py">from html import escape
from html.parser import HTMLParser

class Reader(HTMLParser):        # finds tags, much like a browser
    def __init__(self):
        super().__init__()
        self.tags = []
    def handle_starttag(self, tag, attrs):
        self.tags.append(tag)

def tags(text):
    reader = Reader()
    reader.feed(text)
    reader.close()
    return reader.tags

def delete(text):
    return text.replace("&lt;script&gt;", "").replace("&lt;/script&gt;", "")

tricky = "&lt;scr&lt;script&gt;ipt&gt;steal()&lt;/scr&lt;/script&gt;ipt&gt;"
tags(delete(tricky)), tags(escape(tricky))  # -&gt; (['script'], [])</code></pre>
<p>In your own program you need only one line of this: <code>escape(comment)</code>, at the place where the comment goes into the page. Many template systems do it for you.</p>`],
["6. Cost, and the cases to test", `<p>Encoding reads the comment from start to end: O(n) for n letters.</p>
<p>Type <code>&lt;b&gt;x&lt;/b&gt; &amp; "y"</code> into every field, and look at every page that shows it. You should read exactly what you typed. Is the x bold? Then this place doesn't encode. Do you see <code>&amp;lt;b&amp;gt;</code>? Then something encodes twice. Test only systems that are yours, or that you are allowed to test.</p>
<p>And remember where this works: for text between tags, and in plain attributes such as <code>title</code>, with quotes around them. Inside a script (<code>onclick</code> counts as one) or in the address of a link, other characters are dangerous, so those places need the other encodings from this lesson.</p>`]]},
faq:[
["Should I encode when I save a comment, or when I show it?", `<p>When you show it. While you save it, you don't know yet where it will go: into a page, an email, an app or a spreadsheet. Each place needs its own encoding. If you encode while saving, a café called Tea &amp; Cake turns up as "Tea &amp;amp; Cake" in the app. So save what was typed, and encode at the last moment, where you write it into the page.</p>`],
["Checking, encoding, sanitising: which one do I need?", `<p>They do different jobs. <b>Checking</b> (validation) asks whether the input makes sense: is this a date? <b>Encoding</b> shows everything as plain text. It's right for names, comments and search words. <b>Sanitising</b> keeps a few allowed tags and throws the rest away. You need it only for text that visitors may format, such as bold words in a post. If nobody has to format anything, encode: there is less to get wrong.</p>`],
["Why doesn't the browser notice that the script isn't from the site?", `<p>Because it did come from the site. The server sent one text, with the comment in the middle of it. A browser trusts a script because of the page in which it runs, not because of the person who wrote it. A Content Security Policy can fill this gap. The server gives its own scripts a random value, a new one each time it sends the page (a nonce). Then the browser refuses scripts without it.</p>`],
["Why is it called \"cross-site\", and why the X?", `<p>In the first attacks, one website got its script into a page of another website, so it went across two sites. The name stayed, although a comment on the same site is enough. The X stands for "cross", because CSS was already taken: that is the language for the look of a page.</p>`]],
myth:[
["XSS only makes a silly window pop up", `The little window is how testers prove that their script runs. A real attack usually shows nothing. It reads the page, changes settings and sends messages, all in the name of the person who is reading.`],
["My site has no comments, so it can't happen there", `Everything from outside that appears on a page counts: a search word that is repeated ("No results for …"), a file name, a product name from another company's list.`],
["The server filters everything, so the page is safe", `The part of an address after the <code>#</code> isn't sent to the server. If the page's own JavaScript decodes it and writes it into the page with <code>innerHTML</code>, an attack gets in, and no server has seen it. This is DOM-based XSS. The repair belongs in the JavaScript: use <code>textContent</code>.`],
["Without a <code>&lt;</code> there is no attack", `Inside a tag, a quotation mark is enough. If a name goes into <code>value="…"</code>, a typed <code>"</code> ends the value, and what follows can be a new attribute with code in it. So encode quotes too, and put quotes around every attribute.`]]});
// ==== sec.authz ====
MORE({id:"sec.authz",
wk:{t:"May this teacher change this mark?",
h:`<p>A school keeps its marks (the grades) online. These are the rules:</p>
<ul><li>Pupils may read their own marks.</li>
<li>Teachers may read the marks of their own classes. They may also change them, until the report is printed.</li></ul>
<p>Mark 1 belongs to Ida in class 7b. Mark 2 belongs to Tom in class 8a. Mark 3 is an older one of Ida's, and that report is printed. Kaya teaches class 7b.</p>
<p>Seven requests arrive. A guest without a login wants to read mark 1. Ida wants to read mark 1, change mark 1 and read mark 2. Kaya wants to change marks 1, 2 and 3. Which of these should the server carry out?</p>`,
steps:[
["1. The obvious way: look at the role", `<p>Is anybody logged in? If not, the answer is 401: log in first. If so, the program looks at the role: a pupil may read, and a teacher may also change. Yes is 200, and no is 403. That is one line of code, and it sounds like the rules.</p>
<p>But Ida is a pupil, so she may read, and now she reads Tom's mark too. Kaya is a teacher, so she may change, and she changes a mark in a class that she doesn't teach. She can even change a mark on a printed report. Each time, the login was fine, and the answer was wrong.</p>`],
["2. What to carry along: who, what, and which one", `<p>The role says something about <i>who</i> is asking, and the program compares it with <i>what</i> they want to do. Nobody has looked at <i>which</i> mark it is. But only the mark knows whose it is.</p>
<p>So every check gets three things: <b>who is asking, what do they want to do, and with which thing?</b> Take the details of the thing, such as the class, from your own data. If they came with the request, anybody could write "class 7b" into it.</p>`],
["3. Look for a rule that says yes", `<p>Don't write down what is forbidden, because that list never ends. Write down what is allowed. If one rule says yes, carry out the request. If none does, the answer is no. This is deny by default.</p>
<table class="trace"><tr><th>request</th><th>role only</th><th>which rule says yes?</th><th>answer</th></tr>
<tr><td>guest reads 1</td><td>401</td><td>-</td><td>401</td></tr><tr><td>Ida reads 1</td><td>200</td><td>own mark</td><td>200</td></tr>
<tr><td>Ida changes 1</td><td>403</td><td>-</td><td>403</td></tr><tr><td>Ida reads 2</td><td>200</td><td>-</td><td>403</td></tr>
<tr><td>Kaya changes 1</td><td>200</td><td>own class</td><td>200</td></tr><tr><td>Kaya changes 2</td><td>200</td><td>-</td><td>403</td></tr>
<tr><td>Kaya changes 3</td><td>200</td><td>-</td><td>403</td></tr></table>
<p>The column "role only" shows the first way. It differs from the right answer in three lines: Ida with Tom's mark, Kaya with the other class, and Kaya with the printed report. In the new way, no rule says yes to any of them. So they are refused, even if nobody had thought of these cases before. (Should it stay a secret that mark 2 exists at all? Then send Ida a 404 instead of the 403.)</p>`],
["4. The code", `<pre><code class="py">MARKS = {1: ("Ida", "7b", False), 2: ("Tom", "8a", False),
         3: ("Ida", "7b", True)}      # pupil, class, printed?
TEACHES = {"Kaya": {"7b"}}

def decide(who, action, number):
    if who is None:
        return 401                    # we don't know who is asking
    pupil, group, printed = MARKS[number]
    own_mark = pupil == who
    own_class = group in TEACHES.get(who, set())
    if action == "read" and (own_mark or own_class):
        return 200
    if action == "change" and own_class and not printed:
        return 200
    return 403                        # no rule said yes

asked = [(None, "read", 1), ("Ida", "read", 1), ("Ida", "change", 1),
         ("Ida", "read", 2), ("Kaya", "change", 1),
         ("Kaya", "change", 2), ("Kaya", "change", 3)]
[decide(*a) for a in asked]  # -&gt; [401, 200, 403, 403, 200, 403, 403]</code></pre>
<p>The last line of <code>decide</code> is the important one. Whatever isn't allowed above it ends there.</p>`],
["5. Three models in one sentence", `<p>Read Kaya's rule again: <b>teachers</b> may change the marks of <b>their own classes</b>, <b>until the report is printed</b>.</p>
<p>"Teachers" is a role: that is RBAC. "Their own classes" is a relationship between a person and a thing: ReBAC. "Until the report is printed" depends on a property of the thing: ABAC. So the three models don't exclude each other. Start with roles, and add the others where a role can't say what the rule says. (The code doesn't ask for the role, because only teachers are in <code>TEACHES</code>.)</p>`],
["6. Cost, and the cases to test", `<p>Each request needs two more lookups: the mark, and the teacher's classes. Both go by a key, so they are fast. You could keep the answers for a while (a cache), and it would be faster still. But then somebody who loses a right keeps it until the cache forgets.</p>
<p>Test every rule twice: once when it just fits, and once when it just misses, like the right teacher with the wrong class. Try an action that nobody has thought of, such as "delete": the answer must be 403. Ask for mark 99, which doesn't exist: this short code stops with an error, and a real server should answer 404. And let Kaya hand over class 7b to a colleague. Her next request for that class must be refused.</p>`]]},
faq:[
["Why is 401 called \"Unauthorized\" when it's about the login?", `<p>It's an unlucky name from the early days of the web. 401 means: I don't know who you are, so log in and try again. 403 means: I know who you are, and the answer is no. To choose, ask yourself whether logging in would help. If it would, send 401. If it wouldn't, send 403.</p>`],
["Should my code check the role or the permission?", `<p>The permission. Write <code>can(user, "refund")</code>, not <code>role == "admin"</code>. One day there is a new role, the team leader, who may give refunds too. With permissions, you change one table. With role names, you have to find every place in the code that compares with "admin". And a place that you forget doesn't give an error: it only gives the wrong answer.</p>`],
["Can I put the role into the login token?", `<p>You can, and it saves a lookup for every request. But a token keeps saying what was true when it was made. If Ben loses his admin role at noon, and his token is valid until the evening, he stays an admin all afternoon. So let tokens run out soon. And before a dangerous action, look up the role as it is now.</p>`],
["Is an API key authentication or authorisation?", `<p>Authentication, but of a program: this request comes from the accounting tool. It doesn't say which person sits behind it. What the tool may do is the second question, and you have to answer it separately. So give each program its own key, with only the rights that it needs. Then you can also switch off one key without stopping all the others.</p>`]],
myth:[
["With single sign-on, the company login decides what people may do in my app", `It tells you who somebody is, and often which groups they belong to. What a group may do in your app is still decided in your app.`],
["An account that only manages users is harmless", `Whoever can hand out rights can often hand them to themselves. So the right to give rights is one of the strongest. Give it to few people, write every change to the log, and don't let anybody approve their own request.`],
["Admins may do everything, so there is nothing to check for them", `An admin's account can be stolen like any other, and then it does the most harm. So let every action go through the same check, and log it. Many teams also use the admin account only when they need it, and a normal one for the rest of the day.`]]});
// ==== sec.passwords ====
MORE({id:"sec.passwords",
wk:{t:"A stolen password table: how much work does the thief have?",
h:`<p>A thief has copied the password table of a small club, with four accounts. The club hasn't saved the passwords themselves, only their hashes. The thief also has a list of popular passwords: <code>123456</code>, <code>password</code>, <code>sunshine</code>, <code>qwerty</code>.</p>
<p>Ana and Caro use <code>sunshine</code>. Ben and Dev use passwords that aren't on the list. How much work does the thief have? And what could the club have done to make it more?</p>`,
steps:[
["1. The obvious way: one fast hash", `<p>The club sends each password through SHA-256 and saves the result. There is no way back from a hash, so that sounds safe. But the thief doesn't go back. The thief goes forwards: take a popular password, calculate its hash, and see whether it's in the table.</p>
<table class="trace"><tr><th>guess</th><th>its hash begins</th><th>fits</th></tr>
<tr><td>123456</td><td>8d969e</td><td>nobody</td></tr><tr><td>password</td><td>5e8848</td><td>nobody</td></tr>
<tr><td>sunshine</td><td>a941a4</td><td>Ana, Caro</td></tr><tr><td>qwerty</td><td>65e84b</td><td>nobody</td></tr></table>
<p>Four calculations, and two accounts are open. Look at the third line: <b>one calculation tests a guess against all accounts at once</b>. Even before the first guess, the thief could see that Ana and Caro use the same password, because their hashes are the same.</p>`],
["2. What to carry along: the number of calculations", `<p>You can't stop the thief from guessing. The table is on the thief's own computer now, and there is no login page, no limit and no alarm. But you can make guessing expensive. So count two things: <b>how many hashes does the thief have to calculate, and how long does one take?</b> There is a brake for each of them.</p>`],
["3. The first brake: a salt", `<p>For every new account, the program makes up some random characters, the salt. It saves the salt, together with the hash of salt + password. Now the same guess gives a different hash at every account. So the thief has to begin again at each of them:</p>
<table class="trace"><tr><th>account</th><th>salt</th><th>tries</th><th>found</th></tr>
<tr><td>Ana</td><td>k3</td><td>3</td><td>sunshine</td></tr><tr><td>Ben</td><td>x9</td><td>4</td><td>nothing</td></tr>
<tr><td>Caro</td><td>p1</td><td>3</td><td>sunshine</td></tr><tr><td>Dev</td><td>m7</td><td>4</td><td>nothing</td></tr></table>
<p>That makes 14 calculations instead of 4. The more accounts there are, the more the salt helps: with a million accounts, it can be a million times the work. And nobody can see any more that Ana and Caro use the same password.</p>`],
["4. The second brake: a slow hash", `<p>SHA-256 is made to be fast. A password hash such as Argon2id is made to be slow, and to need a lot of memory. You pay for one calculation at each login. The thief pays for every guess.</p>
<p>Now with bigger numbers: a million accounts, a million popular passwords, and a computer that calculates 10,000 million fast hashes in a second. The slow hash takes 100,000 times as long. (These are rough numbers, for this example.)</p>
<table class="trace"><tr><th>saved as</th><th>calculations</th><th>time</th></tr>
<tr><td>fast hash</td><td>1 million</td><td>0.0001 seconds</td></tr><tr><td>slow hash</td><td>1 million</td><td>10 seconds</td></tr>
<tr><td>fast hash, salt</td><td>1 million million</td><td>100 seconds</td></tr><tr><td>slow hash, salt</td><td>1 million million</td><td>116 days</td></tr></table>
<p>One brake alone buys seconds. Both together buy months: time to notice the theft, to warn everybody, and to change the passwords. But they only buy time. With a hundred such computers, the thief needs little more than a day.</p>`],
["5. The code", `<pre><code class="py">from hashlib import sha256

GUESSES = ["123456", "password", "sunshine", "qwerty"]
REAL = {"Ana": "sunshine", "Ben": "six blue lamps",
        "Caro": "sunshine", "Dev": "tulip-comet-42"}
SALT = {"Ana": "k3", "Ben": "x9", "Caro": "p1", "Dev": "m7"}

def digest(salt, password):
    return sha256((salt + password).encode()).hexdigest()

def attack(table):
    known, opened = {}, 0
    for salt, saved in table:
        for guess in GUESSES:
            if (salt, guess) not in known:   # never do it twice
                known[salt, guess] = digest(salt, guess)
            if known[salt, guess] == saved:
                opened += 1
                break
    return len(known), opened

plain = [("", digest("", p)) for p in REAL.values()]
salted = [(SALT[u], digest(SALT[u], p)) for u, p in REAL.items()]
attack(plain), attack(salted)  # -&gt; ((4, 2), (14, 2))</code></pre>
<p>It is the same thief both times, with the same notebook <code>known</code>. Without salts, the notebook does most of the work. With salts, nothing in it can be used again. (Real salts are random and much longer. And this code uses the fast SHA-256, so that you can try it. For real passwords, use a library for Argon2id.)</p>`],
["6. Cost, and the cases to test", `<p>For you, the price is one slow calculation per login. Keep it well under a second: the longer it takes, the easier it is for a stranger to block your server with lots of wrong logins. So measure it on your own server, and limit the tries at the login page too.</p>
<p>Now look at the tables again: <code>sunshine</code> was found both times. The brakes make every guess expensive, but a popular password needs only a few guesses. So refuse such passwords when somebody chooses one.</p>
<p>Test these cases: the same password for two accounts gives two different entries. A wrong password fails. An old entry, made with weaker settings, still works, and gets a new hash at the next login.</p>`]]},
faq:[
["If the thief can read the salt too, what is it good for?", `<p>The salt isn't meant to be a secret. Its job is to make every account different. Without it, the thief can bring a finished list of hashes from home and compare it with all accounts. With it, nothing can be prepared, and every account has to be attacked on its own. There is also a secret that you keep away from the database, but that is something else: the pepper.</p>`],
["How slow should the hash be?", `<p>As slow as your server can bear, but clearly under one second. Measure it on your own server, with as many logins at once as you expect on a busy day. With Argon2id, start with the values that your library or OWASP recommends, and raise them when computers get faster. The values are saved next to each hash. So old entries still work, and you can renew them one by one when people log in.</p>`],
["Why not encrypt the passwords instead?", `<p>Because encryption has a way back: whoever has the key can read all passwords at once. And your program needs that key at every login, so a thief who gets the table often gets the key as well. You don't need a way back, because you only compare. A password manager is different. It has to give you the passwords themselves, so it has to encrypt them.</p>`],
["Can the browser hash the password before it sends it?", `<p>It can, but the server must still hash what arrives. Otherwise the hash becomes the password: whoever steals the table can send the saved value, and is logged in. On the way to the server, HTTPS protects the password. So send it over HTTPS, and do the slow hash on the server.</p>`],
["How can I check a password against leaked lists without giving it away?", `<p>The service Have I Been Pwned solves it like this. Your program calculates the SHA-1 hash of the password and sends only its first 5 characters. The answer contains the rest of every leaked hash that begins in the same way. Your program looks for its own hash in that answer. So the service never learns which password you asked about, or whether it was in the list.</p>`]],
myth:[
["The login page closes after 5 wrong tries, so short passwords are fine", `That helps against somebody who guesses on your page. A thief with a copy of the table guesses at home, without a page and without a limit. You need both: the limit for the page, and the slow hash for the table.`],
["SHA-512 gives a longer hash than SHA-256, so it's fine for passwords", `A longer result doesn't make a guess more expensive. SHA-512 is made to be fast too. What counts is how much time and memory one guess costs, and that is what you can set in a password hash such as Argon2id.`],
["I mix two hashes in my own secret order, so nobody can crack it", `The thief needs only your program, or one account with a known password, to find out the order. Two fast steps are still fast. And no expert has ever looked for the mistakes in your mixture.`],
["We have a second factor, so the hashes aren't so important", `Many people use the same password somewhere else, where there is no second factor. If your table is cracked, their mailbox may be next. You protect more than your own site.`]]});
// ==== sec.hashing ====
MORE({id:"sec.hashing",
wk:{t:"Encrypted, and still changed on the way",
h:`<p>Ana sends her bank an order: <b>pay 150</b>. It travels through a stranger's computer, so she hides the amount. Ana and the bank share three secret digits: 7, 4 and 9. She adds one of them to each digit of the amount, and keeps only the last digit of each sum. The bank takes them away again.</p>
<p>1 + 7 = 8, 5 + 4 = 9, 0 + 9 = 9. So <b>899</b> goes on its way. Can the stranger do any harm?</p>`,
steps:[
["1. The obvious answer: it's encrypted, so it's safe", `<p>The stranger sees 899 and can't read the amount. No computer helps, however fast it is: with other secret digits, 899 could stand for any amount from 000 to 999. (This is true if the secret digits are random, and if they are used only once.)</p>
<p>So the amount is really secret. Many people stop here and think: what nobody can read, nobody can change.</p>`],
["2. Trace it: the stranger adds 8", `<p>The stranger doesn't have to read anything. It's enough to add 8 to the first digit: 8 + 8 = 16, so that is a 6. The other two digits stay as they are.</p>
<table class="trace"><tr><th>digit</th><th>secret</th><th>sent</th><th>arrives</th><th>bank reads</th></tr>
<tr><td>1</td><td>7</td><td>8</td><td>6</td><td>9</td></tr><tr><td>5</td><td>4</td><td>9</td><td>9</td><td>5</td></tr>
<tr><td>0</td><td>9</td><td>9</td><td>9</td><td>0</td></tr></table>
<p>In the first line, the bank calculates 6 − 7. The digits go round in a circle, so one step back from 0 is 9. The bank reads 950, and pays 950. Nothing looks wrong, because 950 is an amount like any other. And if the stranger happens to know that the amount is 150, they can turn it into any other amount with three digits.</p>
<p>The secret digits have done their job. It just wasn't their job to notice a change.</p>`],
["3. What to carry along: two questions", `<p>Ask two questions about every tool, not only one. <b>Can a stranger read it? And can a stranger change it without anybody noticing?</b></p>
<p>Encryption answers the first question. For the second one, Ana has to send something along that depends on the message, and that the stranger can't make.</p>`],
["4. Which addition helps?", `<p>Ana could send a hash of the three digits along. The bank calculates it again and compares. But the stranger knows SHA-256 too. For an HMAC, you also need a key, and only Ana and the bank have it. In each case, the stranger tries to turn 899 into 699:</p>
<table class="trace"><tr><th>sent along</th><th>stranger sends</th><th>the bank</th></tr>
<tr><td>nothing</td><td>699</td><td>pays 950</td></tr><tr><td>a hash</td><td>699, new hash</td><td>pays 950</td></tr>
<tr><td>an HMAC</td><td>699, old HMAC</td><td>refuses</td></tr></table>
<p>The hash doesn't help, because the stranger replaces it as well. The HMAC for 699 can't be made without the key. So only the old one is left, and it belongs to 899.</p>`],
["5. The code", `<pre><code class="py">import hashlib, hmac

SECRET = (7, 4, 9)                    # hides the amount
KEY = b"only Ana and the bank know this"

def seal(sent):
    return hmac.new(KEY, sent.encode(), hashlib.sha256).hexdigest()

def order(amount):                    # what Ana does
    sent = "".join(str((int(a) + s) % 10)
                   for a, s in zip(amount, SECRET))
    return sent, seal(sent)

def bank(sent, tag):                  # first check, then read
    if not hmac.compare_digest(tag, seal(sent)):
        return "refused"
    return "".join(str((int(c) - s) % 10)
                   for c, s in zip(sent, SECRET))

sent, tag = order("150")
bank(sent, tag), bank("699", tag)  # -&gt; ('150', 'refused')</code></pre>
<p><code>% 10</code> keeps the last digit. It also takes care of the circle: in Python, <code>(6 - 7) % 10</code> is 9.</p>`],
["6. The same thing in real programs", `<p>Real programs don't hide digits like this. They use AES or ChaCha20. But both ChaCha20 and the mode AES-CTR work in the same way: they mix a stream of secret bits into the message. If one bit is changed on the way, the same bit changes in the message, and nobody notices.</p>
<p>That is why you use a mode that hides and seals in one go: AES-GCM or ChaCha20-Poly1305. It refuses a changed message by itself. Give it a new nonce for every message, just as Ana may use her secret digits only once. And take it from a library. This example is here to show the idea, not to be used.</p>`],
["7. Cost, and the cases to test", `<p>The seal costs one more calculation per message, and 32 more bytes. (The code writes them as 64 letters and digits.) The real price is the key: both sides need it, and nobody else may get it.</p>
<p>Test what an attacker would try. Change every digit in turn. Put the seal of one order on another one. And send the same order twice. <b>The seal doesn't notice that</b>, because nothing has been changed. So put a number or the time into every order, and let the bank remember what it has already paid.</p>`]]},
faq:[
["Some websites \"decrypt\" MD5 hashes. How can that work?", `<p>They don't calculate backwards. They have a huge list of texts together with their hashes, and they look yours up. That works for short words and popular passwords, because these are on the list. For a long random text they find nothing. So keep in mind: if a text can be guessed, its hash doesn't hide it.</p>`],
["Can two different files have the same SHA-256 hash?", `<p>In theory, yes: there is no end to the number of possible files, but there is a limited number of hashes. In practice, nobody has found two such files so far. For the older MD5 and SHA-1, people have built such pairs on purpose. So don't use those two where somebody might want to cheat.</p>`],
["Is a checksum like CRC32 the same thing as a hash?", `<p>It looks alike, a short number for a long text, but it has another job. A checksum finds accidents, such as a bad cable or a broken disk. It doesn't stop a person, because it's easy to change a file so that the checksum stays the same. Against people, use a cryptographic hash, and get the right value from somebody you trust.</p>`],
["Do I encrypt first, or make the HMAC first?", `<p>Encrypt first, and make the HMAC over the encrypted text, with a second key. Then the receiver checks it before anything else, and throws a changed message away without decrypting it. The other order has led to real attacks. Better still, don't build this yourself: AES-GCM and ChaCha20-Poly1305 do both in a safe way.</p>`],
["What is the \"associated data\" in AEAD?", `<p>Something that everybody may read, but nobody may change. Think of an encrypted patient record with the patient's number on the outside. The program needs the number to find the record, so it stays readable. But it is sealed together with the secret part. If somebody puts another number on the record, the check fails.</p>`]],
myth:[
["If I save only the hash of a phone number, it's anonymous", `There are so few phone numbers that a computer can hash all of them and compare. The same is true for birthdays and postcodes. With an HMAC, only somebody who has the key can do that, so keep the key somewhere else. Or don't save the number at all.`],
["Signing means encrypting with the private key", `RSA is often explained like this, but ECDSA and Ed25519 don't encrypt anything. And a signature hides nothing: everybody can read the message. It shows who signed it, and that it hasn't changed. If it must be secret as well, encrypt it too.`],
["A method that nobody else knows is safer than a public one", `Experts have attacked public methods such as AES for many years, and AES still stands. Nobody has tested yours. And if your method becomes known, you need a new one. If a key becomes known, you only need a new key. So the key has to be secret, not the method.`]]});
