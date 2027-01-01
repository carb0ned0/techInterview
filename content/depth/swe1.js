// ==== swe.gitadv ====
MORE({id:"swe.gitadv",
wk:{t:"Rebase two commits by hand, and see who gets into trouble",
h:`<p>You start the branch <code>search</code> at commit A and make two commits: C "search box" and D "ignore capitals". In the meantime, somebody adds B "new colours" to <code>main</code>. And Kim has already pulled your branch and has built E "search by date" on top of it.</p>
<pre><code>A---B          main
 \\
  C---D        search
       \\
        E      Kim's copy</code></pre>
<p>You want your commits to come after B. So you update your <code>main</code>, go back to your branch and type <code>git rebase main</code>. What does git do, and what does that mean for Kim?</p>`,
steps:[
["1. The obvious way: move the commits", `<p>It looks like one small change: take C off A and hang it onto B. D comes along, because it hangs on C.</p>
<p>Git can't do that. A commit writes down the id of its parent. And its own id is a hash, a kind of fingerprint, of everything that is written in it. With another parent, the fingerprint is another one. And in D you still read the id of the old C, so D still hangs on the old C.</p>
<p><b>A commit can't be moved or changed. It can only be made again.</b></p>`],
["2. What to carry along: the last new commit", `<p>So git does your work again. It takes your commits from the oldest to the newest. For each one it works out the change, which is the difference from the parent. It applies this change on top of the last new commit, and stores the result as one more new commit.</p>
<p>Only one thing has to be carried along: <b>the last new commit</b>. At the start that is B, the newest commit on <code>main</code>.</p>`],
["3. Trace it", `<p>In this small model, an id is made from the change and the parent only. (Real ids are longer, and the files, the author and the time count too.) B has the id <code>a3c9</code>.</p>
<table class="trace"><tr><th>commit</th><th>old id</th><th>new parent</th><th>new id</th></tr>
<tr><td>C, search box</td><td>ef32</td><td>a3c9</td><td>00e8</td></tr>
<tr><td>D, ignore capitals</td><td>e0fd</td><td>00e8</td><td>9a53</td></tr></table>
<p>The changes are the same, but both ids are new. Look at the second line: the new id of the first commit is the new parent of the second. So one new parent at the start renews the whole chain.</p>
<p>At the end, git moves the label <code>search</code> to <code>9a53</code>. The old commits C and D still exist, but your branch doesn't lead to them any more.</p>`],
["4. Kim still has the old ones", `<p>Now you break the rule of this lesson. You replace the branch on the server, with <code>git push --force-with-lease</code>, although Kim has a copy. Call the new commits C2 and D2:</p>
<pre><code>A---B---C2---D2   search
 \\
  C---D---E       Kim's copy</code></pre>
<p>Kim can merge your new branch into this copy. Or Kim types <code>git pull --rebase</code>: then git makes only Kim's own commit E again, on top of D2. How often is each change in Kim's history afterwards?</p>
<table class="trace"><tr><th>change</th><th>Kim merges</th><th>Kim rebases</th></tr>
<tr><td>start</td><td>1</td><td>1</td></tr><tr><td>new colours</td><td>1</td><td>1</td></tr>
<tr><td>search box</td><td>2</td><td>1</td></tr><tr><td>ignore capitals</td><td>2</td><td>1</td></tr>
<tr><td>search by date</td><td>1</td><td>1</td></tr><tr><td>merge</td><td>1</td><td>0</td></tr>
<tr><td>all commits</td><td>8</td><td>5</td></tr></table>
<p>After the merge, your two changes are there twice. Often git doesn't even report a conflict, because both sides made the same change. But everybody who reads the history sees it double. And if you had thrown a commit away while tidying, Kim's merge would bring it back.</p>`],
["5. The code", `<pre><code class="py">from hashlib import sha1

# id -&gt; (change, parents)
commits = {}

def commit(change, *parents):
    text = " ".join((change, *parents))
    cid = sha1(text.encode()).hexdigest()[:4]
    commits[cid] = (change, parents)
    return cid

# the rebase
def replay(changes, onto):
    for change in changes:
        onto = commit(change, onto)
    return onto

# this commit and all before it
def reach(cid):
    seen = {cid}
    for parent in commits[cid][1]:
        seen |= reach(parent)
    return seen

a = commit("start")
b = commit("new colours", a)
mine = ["search box", "ignore capitals"]
old, new = replay(mine, a), replay(mine, b)

kim = commit("search by date", old)
merged = commit("merge", kim, new)
again = replay(["search by date"], new)
len(reach(merged)), len(reach(again))  # -&gt; (8, 5)</code></pre>
<p>Look at the line with <code>old, new</code>. The same function builds your branch the first time and rebases it. Only the start is different: A or B. A rebase is your own work, done once more from another starting point.</p>`],
["6. The price, and the cases to test", `<p>A rebase makes each of your commits again. With 20 commits there are 20 moments when a change may not fit and you have to solve a conflict. A merge adds one commit, and you solve everything once. The other price is the one that Kim paid. That is where the rule comes from: <b>rebase what only you have, merge what others have too.</b></p>
<ul><li><b><code>main</code> hasn't moved.</b> The parent is the same, so in our model the same ids come out. Git notices that there is nothing to do and leaves your branch alone.</li>
<li><b>Your branch has no commits of its own.</b> There is nothing to repeat. The label moves on to B, and that's all.</li>
<li><b>One of your changes is on <code>main</code> already</b>, because somebody copied it with cherry-pick. Git compares the changes and leaves that one out.</li></ul>`]]},
faq:[
["After a rebase, git rejects my push and suggests a pull. Do I pull?", `<p>No. The server still has your old commits, and your branch now has new ones. To git it looks as if you had missed something. If you pull and merge, the old commits come back and stand next to the new ones. If the branch is yours alone, replace the old version: <code>git push --force-with-lease</code>. It refuses if somebody else has pushed to the branch since your last fetch.</p>`],
["How do I turn my last three commits into one?", `<p>Type <code>git rebase -i HEAD~3</code>. An editor opens with one line for each commit, and the <b>oldest</b> is at the top. In <code>git log</code> it's the other way round. Leave <code>pick</code> in the first line, write <code>fixup</code> in the other two, save and close. With <code>squash</code> instead of <code>fixup</code>, you can also put the three messages together. The first line can't be a <code>fixup</code>: above it there is nothing to melt into.</p>`],
["In a rebase conflict, why do \"ours\" and \"theirs\" seem swapped?", `<p>"Ours" is the side where git is standing. In a merge that is the branch you are on. But a rebase first goes to the newest commit on <code>main</code> and then brings your commits there, one by one. So "ours" is <code>main</code> with what has been replayed so far, and "theirs" is your own commit. If you get lost, <code>git rebase --abort</code> takes you back to the state before the rebase.</p>`],
["A pull request offers merge, squash and rebase. What is the difference?", `<p><b>Merge:</b> your commits go to <code>main</code> as they are, plus one that joins the two lines. <b>Squash:</b> the whole branch becomes one new commit, which suits a branch full of "fix" and "fix again". <b>Rebase:</b> each of your commits is made again at the end of <code>main</code>. After a squash or a rebase, <code>main</code> has new commits, and your branch still has the old ones. So delete the branch and start a fresh one for the next task.</p>`],
["What if bisect picks a commit where the program doesn't even start?", `<p>Then it is neither good nor bad. Type <code>git bisect skip</code>, and git tries another one nearby. A script for <code>git bisect run</code> answers with its exit code: 0 means good, 125 means "can't be tested", and every other code from 1 to 127 means bad. But if the skipped commits lie right next to the one you are looking for, git can only name the whole group.</p>`]],
myth:[
["The reflog can bring back everything", `It knows where your branches have been, so for some weeks it can bring back <b>commits</b>. Changes that you never committed aren't in it, so <code>git reset --hard</code> can lose them for good. And it exists only on your computer: it isn't pushed, and a new clone starts a new one. So commit often, even with a poor message. You can tidy up later.`],
["No conflict means that the merge is fine", `Git compares lines, not meaning. You rename a function, and in another file a teammate adds a call with the old name. Git joins both without a word, and the program breaks. So run the tests after every merge and every rebase.`],
["The commit that bisect finds contains the mistake", `It is the first commit in which your test fails, no more. The mistake can be older, and this commit is only the first one that uses the broken part. Read the change, and then find out why it breaks.`],
["<code>--force-with-lease</code> can't overwrite anybody's work", `It only checks that the branch on the server is still where <b>your last fetch</b> saw it. Some editors and tools fetch in the background. Then the check passes, although you never looked at the new commits. So read <code>git log origin/my-branch</code> before you push.`]]});
// ==== swe.tdd ====
MORE({id:"swe.tdd",
wk:{t:"\"5 minutes ago\": a small label, built test by test",
h:`<p>A chat shows how old each message is: "just now", "1 minute ago", "5 minutes ago", "2 hours ago". Write the function <code>ago(seconds)</code>. Under a minute it says "just now". From 60 seconds on it counts whole minutes, and from 60 minutes on whole hours.</p>`,
steps:[
["1. The obvious way: write it all, try it at the end", `<p>It is a short function, so you write it in one go:</p>
<pre><code class="py">def ago(seconds):
    if seconds &lt; 60:
        return "just now"
    if seconds &lt; 3600:
        return f"{seconds // 60} minutes ago"
    return f"{seconds // 3600} hours ago"

ago(300), ago(60)  # -&gt; ('5 minutes ago', '1 minutes ago')</code></pre>
<p>You try 300 seconds, read "5 minutes ago", and ship it. The next day somebody sends you a picture: "1 minutes ago".</p>
<p>How could that happen? You tried it at the end, and you tried the case that you had in mind while writing. That one had to work. The other cases never got a turn.</p>`],
["2. What to carry along: a list, and one red test at most", `<p>Turn it round. Before there is any code, write down examples with the right answer, the easiest first: 5 seconds, then 60, 300, 3600 and 7200. That is only a list on paper. It isn't five tests yet.</p>
<p>Now take them one by one. Turn the next example into a test, run it, and see it fail (red). Write the least code that passes it, and run all the tests (green). So you always know where you stand: <b>every old test is green, and at most one test is red.</b> If something breaks, look first at the few lines you have just written.</p>`],
["3. Trace it", `<table class="trace"><tr><th>input</th><th>should say</th><th>the old code says</th><th>green after</th></tr>
<tr><td>5</td><td>just now</td><td>nothing yet</td><td>1 of 1</td></tr>
<tr><td>60</td><td>1 minute ago</td><td>just now</td><td>2 of 2</td></tr>
<tr><td>300</td><td>5 minutes ago</td><td>1 minute ago</td><td>3 of 3</td></tr>
<tr><td>3600</td><td>1 hour ago</td><td>60 minutes ago</td><td>4 of 4</td></tr>
<tr><td>7200</td><td>2 hours ago</td><td>1 hour ago</td><td>5 of 5</td></tr></table>
<p>The third column shows why each new test is red, so it tells you what is missing. "60 minutes ago", for example, is a mistake that users would find. You see it before you ship anything. And this is what you write in each round:</p>
<ol><li><code>return "just now"</code>. Nobody has asked for more yet.</li>
<li>An <code>if</code> for 60 seconds, with the fixed text "1 minute ago". It looks silly, but it is enough for now.</li>
<li>A fixed text no longer works. You have to count: <code>n = seconds // 60</code>, and an "s" if n is more than 1.</li>
<li>An <code>if</code> for 3600 seconds, again with a fixed text: "1 hour ago".</li>
<li>And again you have to count, this time with <code>seconds // 3600</code>.</li></ol>`],
["4. Tidy up while everything is green", `<p>All five tests are green, but the code says the same thing twice:</p>
<pre><code class="py">def ago(seconds):
    if seconds &gt;= 3600:
        n = seconds // 3600
        return f"{n} hour{'s' if n &gt; 1 else ''} ago"
    if seconds &gt;= 60:
        n = seconds // 60
        return f"{n} minute{'s' if n &gt; 1 else ''} ago"
    return "just now"

ago(7200)  # -&gt; '2 hours ago'</code></pre>
<p>The two blocks differ in one word and one number. So put the words and the numbers into a small table, and write the block only once. Then run the same five tests again, without changing any of them. If all are green, you have broken none of these cases.</p>`],
["5. The next rule: one test, one entry", `<p>Now you also want "1 day ago". Test first: what does the code say to 86400 seconds? "24 hours ago", so the new test is red. Thanks to the table, one more entry makes it green: <code>("day", 86400)</code>.</p>
<pre><code class="py">UNITS = [("day", 86400), ("hour", 3600), ("minute", 60)]

def ago(seconds):
    for name, size in UNITS:
        if seconds &gt;= size:
            n = seconds // size
            return f"{n} {name}{'s' if n &gt; 1 else ''} ago"
    return "just now"

TESTS = [(5, "just now"), (60, "1 minute ago"),
         (300, "5 minutes ago"), (3600, "1 hour ago"),
         (7200, "2 hours ago"), (86400, "1 day ago")]
[ago(s) == want for s, want in TESTS].count(True)  # -&gt; 6</code></pre>
<p>Would you have thought of the table at the start? Perhaps not, and you didn't have to. It came out of the tidying, when you could see what really repeats.</p>`],
["6. The cost, and the cases to test", `<p>The loop looks at three units at most, so a call takes constant time: O(1). TDD has a price of its own: you write more lines, and the first version takes longer. In return, the tests check every later change in an instant.</p>
<p>What is missing? At the borders, the list has one side only: 60, 3600 and 86400. Add the last second before each change, and the step from "1 minute" to "2 minutes". And try two odd inputs, −3 and 60.5:</p>
<table class="trace"><tr><th>input</th><th>says</th></tr>
<tr><td>59</td><td>just now</td></tr><tr><td>60</td><td>1 minute ago</td></tr>
<tr><td>119</td><td>1 minute ago</td></tr><tr><td>120</td><td>2 minutes ago</td></tr>
<tr><td>3599</td><td>59 minutes ago</td></tr><tr><td>3600</td><td>1 hour ago</td></tr>
<tr><td>86399</td><td>23 hours ago</td></tr><tr><td>86400</td><td>1 day ago</td></tr>
<tr><td>-3</td><td>just now</td></tr><tr><td>60.5</td><td>1.0 minute ago</td></tr></table>
<p><b>Why −3?</b> The clock of the sender can be a little ahead of yours. "Just now" is a good answer, but nobody asked for it: it's luck. Write a test for it too. Then it stays that way.</p>
<p><b>Why 60.5?</b> Many clocks also count parts of a second. Then <code>//</code> gives 1.0 and not 1, and the label looks odd. So you have found the next red test. <code>n = int(seconds // size)</code> makes it green.</p>`]]},
faq:[
["Why return a fixed text when I know that it won't be enough?", `<p>It gives the right answer to every question that was asked so far. It takes seconds, and it shows that the test can turn green. The next example then forces you to calculate. But if the real calculation is obvious to you, write it straight away. Very small steps are like the low gear of a bicycle: you need it where the road is steep.</p>`],
["My new test is green at once. What now?", `<p>First find out why. Perhaps the code can do this already. Or the test checks nothing, because it calls the wrong function or its <code>assert</code> is missing. So break the code on purpose, for example with a wrong number. If the test turns red, it works: undo the change and keep the test. If it stays green, repair the test first.</p>`],
["Is TDD the same as writing unit tests?", `<p>No. A unit test is a thing: a small, fast check of one piece of code. TDD is a way of working: one test first, then the code, then tidying up. You can also write good unit tests after the code, and many teams do. The order adds two things: the test can't copy a mistake from code that doesn't exist yet, and you notice early if something is awkward to call.</p>`],
["How long may a test stay red?", `<p>A few minutes. If you are still stuck then, the step was probably too big. Go back to the last version in which everything was green, and choose a smaller example. That costs you little if you commit each time all the tests are green. Going on with three red tests and a bad feeling costs much more.</p>`],
["My project has old code without tests. Can I still start with TDD?", `<p>Yes, with the next change. You don't have to write tests for the whole program first. Take the part that you are about to touch and record what it does today, so that you notice if an old result changes. The lesson on refactoring shows how. Then go on as usual: a red test for the new rule, the code, tidying up. After some months, the parts that change most often have tests, and that is where you need them most.</p>`]],
myth:[
["Code that was built with TDD has no bugs", `The tests check only the examples that you thought of. If you forgot a rule, it is missing in the tests <b>and</b> in the code, and everything is green. So let somebody else add examples, and also test how the parts work together.`],
["With TDD you do all the work twice", `Without it you test too: by hand, again after every change. TDD writes the check down once, and the computer repeats it. It's true that the start is slower. You often get the time back later, when you change something or look for a mistake.`],
["While I tidy up, I can quickly add the missing case", `Tidying changes how the code looks inside, never what it does. A new case is new behaviour, so it starts with a red test of its own. If you mix the two and a test turns red, you don't know which of them did it.`],
["Nobody should test their own code", `For the last check before a release, fresh eyes are better. But the tests in TDD have another job: they guide you every few minutes while you write. A tester who looks at it next week can't do that. So the one doesn't replace the other.`]]});
// ==== swe.regex ====
MORE({id:"swe.regex",
wk:{t:"Turn every date round, and leave the phone numbers alone",
h:`<p>A file has thousands of lines with dates such as 24.12.2026. You need them as 2026-12-24, because in this form they sort in the right order. Everything else must stay as it is. These four lines show what is in the file:</p>
<pre><code>Party on 24.12.2026 at Kim's
Phone 0301234567
Trip: 3.4.2026, by bus
Invoice 5103.11.2025</code></pre>`,
steps:[
["1. The obvious way: one sign for each sign", `<p>Take the first date and write <code>\\d</code>, "a digit", for each of its digits: <code>\\d\\d.\\d\\d.\\d\\d\\d\\d</code>. It finds the date of the party. So you run it over the whole file and turn round all that it finds.</p>
<p>A week later somebody wants to call a customer, and the phone number is 4567-12-03. What happened? In a regex, a dot isn't a dot. It means <b>any character</b> (normally all but the line break), and a digit is a character too. So you asked for two digits, anything, two digits, anything, four digits. The ten digits of a phone number fit perfectly.</p>`],
["2. What to carry along: two lists", `<p>Don't try to think of the perfect pattern. Write down two lists first:</p>
<ul><li><b>It must find:</b> the party and the trip.</li>
<li><b>It must leave alone:</b> the phone number, and the invoice number, which only looks like a date at its end.</li></ul>
<p>Change one thing in the pattern, then try all four lines again. A line that is still wrong tells you what the next change is for.</p>`],
["3. Trace it: repair one thing at a time", `<table class="trace"><tr><th>version</th><th>what is new</th><th>still wrong</th></tr>
<tr><td>1</td><td>\\d for each digit</td><td>phone, trip, invoice</td></tr>
<tr><td>2</td><td>\\. for a real dot</td><td>trip, invoice</td></tr>
<tr><td>3</td><td>{1,2} digits</td><td>invoice</td></tr>
<tr><td>4</td><td>\\b at both ends</td><td>none</td></tr></table>
<p><b>Version 2.</b> With a backslash in front, the dot is only a dot. The phone number has none, so it is safe.</p>
<p><b>Version 3.</b> The trip is on 3.4., so day and month can have one digit. <code>\\d{1,2}</code> means one or two digits. And <code>\\d{4}</code> is a short way to write four.</p>
<p><b>Version 4.</b> In 5103.11.2025, the pattern started in the middle of the number, at 03. <code>\\b</code> means the border of a word. Between the 1 and the 0 there is no border, so no match can start there.</p>`],
["4. Read the finished pattern piece by piece", `<pre><code>\\b\\d{1,2}\\.\\d{1,2}\\.\\d{4}\\b</code></pre>
<p>This is what each piece takes from the line "Trip: 3.4.2026, by bus":</p>
<table class="trace"><tr><th>piece</th><th>means</th><th>takes</th></tr>
<tr><td>\\b</td><td>border of a word</td><td>nothing</td></tr>
<tr><td>\\d{1,2}</td><td>one or two digits</td><td>3</td></tr>
<tr><td>\\.</td><td>a dot</td><td>.</td></tr>
<tr><td>\\d{1,2}</td><td>one or two digits</td><td>4</td></tr>
<tr><td>\\.</td><td>a dot</td><td>.</td></tr>
<tr><td>\\d{4}</td><td>four digits</td><td>2026</td></tr>
<tr><td>\\b</td><td>border of a word</td><td>nothing</td></tr></table>
<p><code>\\b</code> takes no character. It only checks the place where it stands. You can read any pattern in this way, even a long one that somebody else wrote.</p>`],
["5. The code: groups turn the date round", `<p>Round brackets make a group: they remember what their piece has found. Here that is the day, the month and the year.</p>
<pre><code class="py">import re

DATE = re.compile(r"\\b(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})\\b")

def turn(match):
    day, month, year = match.groups()
    return f"{year}-{month.zfill(2)}-{day.zfill(2)}"

text = "Party 24.12.2026, trip 3.4.2026"
DATE.sub(turn, text)  # -&gt; 'Party 2026-12-24, trip 2026-04-03'</code></pre>
<p>For each match, <code>sub</code> calls the function <code>turn</code> and puts its answer in the place of the old text. <code>zfill(2)</code> puts a zero in front of the 3 and the 4. Without the zeros, the order would be wrong again.</p>`],
["6. Cost, and the cases to test", `<p>The search can start at each of the n characters, and after about ten more it is decided. So the cost grows with the length of the text: O(n). Now look for texts that your four lines don't cover:</p>
<ul><li><b>45.13.2026</b> is found, although no such day exists. A regex checks the form, not the meaning. If that matters, hand the three numbers to <code>datetime.date</code>: it refuses an impossible date.</li>
<li><b>report_24.12.2026.pdf</b> is <b>not</b> found. For <code>\\b</code> the underscore belongs to the word, so there is no border in front of the 24. If you want such names too, write <code>(?&lt;!\\d)</code> in place of the first <code>\\b</code>. It means "no digit just before", so the invoice is still safe.</li>
<li><b>24.12.26</b> is not found either. Is that right? Ask the person who needs the list.</li></ul>`]]},
faq:[
["Why does <code>findall</code> give me only a part of the match?", `<p>Because your pattern has a group. With one pair of round brackets, <code>findall</code> returns only what is inside. With several pairs it returns tuples, and without brackets the whole match. Do you need the brackets only to keep something together, as in <code>(?:ab)+</code>? Start them with <code>?:</code>, and they don't count as a group. If you want the whole and the parts, use <code>finditer</code>: each match has <code>group(0)</code>, <code>group(1)</code> and so on.</p>`],
["Which characters need a backslash?", `<p>Those that have a job of their own in a pattern: <code>. ^ $ * + ? ( ) [ ] { } | \\</code>. If you mean the character itself, put a backslash in front: <code>\\$</code> or <code>\\(</code>. Inside square brackets most of them are harmless: <code>[.?]</code> is a dot or a question mark. If the text comes from a user, <code>re.escape(text)</code> puts in all the backslashes for you.</p>`],
["Does <code>^</code> mean \"start\" or \"not\"?", `<p>Both. It depends on the place. Outside square brackets it is the start of the text: <code>^\\d</code> finds a digit at the very beginning. As the first sign inside square brackets it means "none of these": <code>[^,]</code> is any character except a comma. With the flag <code>re.MULTILINE</code>, the first kind also fits at the start of every line.</p>`],
["Does <code>\\w</code> mean a letter?", `<p>Not only. It means a letter, a digit or an underscore. So <code>\\w+</code> finds <code>user_42</code> in one piece, but "well-known" in two, because the hyphen isn't included. For letters and nothing else, you often see <code>[A-Za-z]</code>. But these are only the 26 letters of English: in "café", <code>[A-Za-z]+</code> stops after the f.</p>`],
["How do I use a part of the match in the replacement?", `<p>With its number. In the replacement, <code>\\1</code> is the first group and <code>\\2</code> the second. So <code>re.sub(r"(\\w+), (\\w+)", r"\\2 \\1", "Smith, Kim")</code> gives "Kim Smith". Write the replacement as a raw string too, or Python turns <code>\\1</code> into an invisible character. If you have to do more than move the parts, hand over a function instead: it gets the match and returns the new text.</p>`]],
myth:[
["The star stands for any text, as in <code>*.txt</code>", `That is the star of the command line. In a regex it means: the thing before it, as often as you like, <b>even zero times</b>. "Any text" is <code>.*</code>. So for names that end in .txt, you write <code>.*\\.txt</code> and check with <code>fullmatch</code>. If the thing must be there at least once, use <code>+</code>.`],
["A lazy <code>.*?</code> always finds the shortest match", `It takes as little as possible <b>from the place where it started</b>, and it starts as far left as it can. In "aaab", the pattern <code>a.*?b</code> finds "aaab", not "ab". If something must not come in between, say so: <code>a[^a]*b</code>.`],
["Without <code>re.compile</code>, Python translates the pattern on every call", `Python keeps the patterns that it used last, so the next call with the same one is fast as well. <code>re.compile</code> is still good style for a pattern that you use often: it gets a name, like <code>DATE</code>, and you write it only once.`],
["A pattern that works in Python works everywhere", `There are dialects. On most Linux systems, <code>grep -E</code> takes <code>\\d</code> for the letter d: write <code>[0-9]</code>. A named group is <code>(?P&lt;day&gt;…)</code> in Python and <code>(?&lt;day&gt;…)</code> in JavaScript. So test a pattern in the language that will run it.`]]});
// ==== swe.review ====
MORE({id:"swe.review",
wk:{t:"Review five lines of code: six inputs find what the eye misses",
h:`<p>A teammate asks you for a review. The description says: "Orders now appear in pages of ten, with a label such as 'page 1 of 4'. Tested with 40 orders, all tests green." This is the change:</p>
<pre><code class="py">def page(orders, number, size=10):
    start = (number - 1) * size
    rows = orders[start:start + size]
    pages = len(orders) // size
    return rows, f"page {number} of {pages}"</code></pre>
<p>Would you approve it?</p>`,
steps:[
["1. The obvious way: read it and say what you notice", `<p>You read the five lines from top to bottom. They are short and tidy. You write "maybe <code>rows</code> could have a clearer name", and then "LGTM": looks good to me. That took a minute, and you have missed the mistake.</p>
<p>No wonder, because each line looks right. Reading shows you what is there. But many mistakes sit in a case that nobody thought of, and such a case isn't written anywhere in the change.</p>`],
["2. What to carry along: a short list of odd inputs", `<p>So don't only read the code. <b>Run it in your head, with inputs that the author didn't try.</b> You can take the same short list into every review:</p>
<ul><li>one more than what fits exactly: 41 orders</li>
<li>very few, and none at all: 7 orders, 0 orders</li>
<li>a value that makes no sense: page 0, page 99</li></ul>
<p>Each time ask: what comes out, and what should the user see?</p>`],
["3. Trace it", `<table class="trace"><tr><th>orders</th><th>page</th><th>says</th><th>should say</th></tr>
<tr><td>40</td><td>1</td><td>page 1 of 4</td><td>page 1 of 4</td></tr>
<tr><td>41</td><td>4</td><td>page 4 of 4</td><td>page 4 of 5</td></tr>
<tr><td>7</td><td>1</td><td>page 1 of 0</td><td>page 1 of 1</td></tr>
<tr><td>0</td><td>1</td><td>page 1 of 0</td><td>page 1 of 1</td></tr>
<tr><td>40</td><td>0</td><td>page 0 of 4</td><td>page 1 of 4</td></tr>
<tr><td>40</td><td>99</td><td>page 99 of 4</td><td>page 4 of 4</td></tr></table>
<p>The first line is the author's test, and it is right. All the others are wrong.</p>
<p>Look at 41 orders. <code>41 // 10</code> is 4, because <code>//</code> rounds down. On page 4 the user reads "page 4 of 4" and stops. Order 41 is on page 5, and according to the label there is no such page. Nothing crashes and no test turns red. The first to notice will be a customer who misses an order.</p>`],
["4. Put your findings in order", `<ol><li><b>Must be fixed:</b> with 41 orders, the last one can't be found. "Page 1 of 0" comes from the same line of code.</li>
<li><b>Question:</b> where does the page number come from? If it stands in the web address, anybody can type 0 or 99. What should they see? (The table shows only one possible answer.)</li>
<li><b>Question:</b> the function gets all the orders to show ten of them. How many can a customer have? If it's many thousands, the database should pick the ten.</li>
<li><b>Nit:</b> <code>rows</code> could have a clearer name.</li></ol>
<p>The name was the first thing that you noticed. It is the last thing that matters.</p>`],
["5. Write it so that it helps", `<p><b>Before:</b></p>
<blockquote>The number of pages is wrong. Did you test this at all?</blockquote>
<p><b>After:</b></p>
<blockquote>With 41 orders, <code>41 // 10</code> is 4. The label says "page 4 of 4", so nobody finds order 41. Could we round up, and add a test with 41 orders?</blockquote>
<p>The second comment names an input, shows what happens, says who has the trouble, and offers a way out. The author can check it in a minute. And it talks about the code, not about the person.</p>`],
["6. The repaired code", `<pre><code class="py">from math import ceil

def page(orders, number, size=10):
    pages = max(1, ceil(len(orders) / size))
    number = min(max(number, 1), pages)
    start = (number - 1) * size
    rows = orders[start:start + size]
    return list(rows), f"page {number} of {pages}"

page(range(1, 42), 5)  # -&gt; ([41], 'page 5 of 5')</code></pre>
<p><code>range(1, 42)</code> stands for the orders 1 to 41, and <code>list</code> only makes them readable in the result. <code>ceil</code> rounds up, and <code>max(1, …)</code> makes sure that there is at least one page, even if it is empty. For strange page numbers, the author has decided: 0 leads to the first page and 99 to the last.</p>`],
["7. The cost, and the tests to ask for", `<p>Six inputs take you some minutes. That works because the change has five lines. With 2,000 lines hardly anybody does it, and the review turns into step 1. So if you want a review like this for your own code, send small changes.</p>
<p>Ask for the odd inputs as tests: 41, 7 and 0 orders, page 0 and page 99. Then the mistake can't come back unnoticed, and the next reviewer can think about other things.</p>`]]},
faq:[
["Can I review the code of somebody with more experience?", `<p>Yes. Try odd inputs, compare the change with its description, and ask about each line that you don't understand. A real question is useful, because it often shows where the code needs a comment. You will also find things, because the author reads what they meant, and you read what is there. And it's one of the quickest ways to get to know a code base.</p>`],
["In an interview they show me code to review. What do they want to see?", `<p>They want to see where you look first. So start with the question what the code is for. Then look for the biggest risk: wrong results, missing cases, security holes. Name an input and say what goes wrong with it. After that come design and tests, and names last. For each point, say how serious it is and what you would do. End with a verdict: "I would approve this after the first two points are fixed."</p>`],
["My change can't be any smaller. What now?", `<p>Often it can, if you cut it into steps that are each safe alone. First a pull request that only tidies up and changes no behaviour. Then the new function with its tests, although nobody calls it yet. Then the small part that switches it on. If it really has to be one piece, say in the description where to start reading, and offer to go through it together.</p>`],
["An AI tool has reviewed my change. Do I still need a person?", `<p>Usually yes. A tool is quick and finds many typical mistakes, so let it look first, like a linter. But it can miss things and report mistakes that aren't there. It often doesn't know what your team agreed last week, or whether anybody needs this change. And after a review by a person, two people know the code. With the tool alone, it's still only you.</p>`]],
myth:[
["The tests are green, so there is nothing left to review", `Green means: what the tests ask for still works. They don't tell you which cases are missing, whether the code is easy to change, or whether it solves the right problem. A review starts where the tests stop.`],
["I should only approve what I would have written in the same way", `There are many good ways to write the same thing. Ask whether the change is correct and leaves the code better than before, not whether it's perfect or yours. The rest is a suggestion.`],
["Many comments mean that my code is bad", `They mean that somebody took time for it. Experts get comments too. Look at what kind they are: a real mistake, a question, a matter of taste? If the same one comes again and again, that is what you can learn next.`],
["If a bug gets through, the reviewer is to blame", `One person wrote the mistake, a second one read it, and both overlooked it. A review makes mistakes rarer, but can't rule them out. After a bug, good teams ask which test or check would have caught it, not who was asleep.`]]});
// ==== swe.semver ====
MORE({id:"swe.semver",
wk:{t:"One library, three wishes: which version suits everybody?",
h:`<p>Your photo app uses the library <code>pixels</code>. It also uses <code>albums</code> and <code>filters</code>, and these two need <code>pixels</code> as well. (All names are invented.) Each of the three says which versions it accepts:</p>
<ul><li>your app: <code>^2.0.0</code></li><li>albums: <code>^2.1.0</code></li><li>filters: <code>~2.3.1</code></li></ul>
<p>So far, these versions of <code>pixels</code> have been released: 1.9.0, 2.1.0, 2.3.0, 2.3.1, 2.3.5, 2.4.0, 2.10.1 and 3.0.0. Which one do you install?</p>`,
steps:[
["1. The obvious ways: the newest, or ask everybody", `<p>The newest is 3.0.0. But its first number is different, so something in it no longer works as before, and all three were written for 2. Then the newest that your own app accepts? That is 2.10.1. But <code>filters</code> only accepts 2.3.x, so now that one may break.</p>
<p>So you have to ask all three. You could go through the 8 versions and ask each of the 3 about each of them: 24 questions. That works. But a real project can have hundreds of libraries, each with many versions. And if no version suits everybody, you still don't know who is in whose way.</p>`],
["2. What to carry along: one window", `<p>Each of these wishes is a window with a lower and an upper end. <code>^2.1.0</code> means: from 2.1.0, and below 3.0.0. <code>~2.3.1</code> means: from 2.3.1, and below 2.4.0.</p>
<p>A version suits everybody if it lies in all the windows. So carry <b>one window</b> along and make it smaller with each wish: take the higher of the two lower ends, and the lower of the two upper ends. Look at the versions only at the end.</p>`],
["3. Trace it", `<table class="trace"><tr><th>wish</th><th>from</th><th>below</th><th>newest</th></tr>
<tr><td>none yet</td><td>0.0.0</td><td>no limit</td><td>3.0.0</td></tr>
<tr><td>^2.0.0</td><td>2.0.0</td><td>3.0.0</td><td>2.10.1</td></tr>
<tr><td>^2.1.0</td><td>2.1.0</td><td>3.0.0</td><td>2.10.1</td></tr>
<tr><td>~2.3.1</td><td>2.3.1</td><td>2.4.0</td><td>2.3.5</td></tr></table>
<p>The last column shows the newest version that lies in the window so far. The answer is <b>2.3.5</b>. It isn't the newest of all, but the newest that suits everybody.</p>`],
["4. One strict library, and nothing is left", `<p>Now you add a fourth library, <code>frames</code>. Its author has written down one exact version: <code>=2.3.0</code>. Compare that with a wish that leaves some room:</p>
<table class="trace"><tr><th>wish</th><th>from</th><th>below</th><th>newest</th></tr>
<tr><td>=2.3.0</td><td>2.3.1</td><td>2.3.1</td><td>none</td></tr>
<tr><td>^2.3.0</td><td>2.3.1</td><td>2.4.0</td><td>2.3.5</td></tr></table>
<p>From 2.3.1 and below 2.3.1: that is an empty window. It also tells you who is in whose way: <code>frames</code> ends where <code>filters</code> begins. With <code>^2.3.0</code> all four could live together. That is why a library should accept a range: in an app it is rarely alone.</p>`],
["5. The code", `<pre><code class="py">def num(version):
    return tuple(map(int, version.split(".")))

# "^2.1.0" -&gt; (from, below)
def window(wish):
    a, b, c = num(wish[1:])
    below = {"^": (a + 1, 0, 0), "~": (a, b + 1, 0),
             "=": (a, b, c + 1)}
    return (a, b, c), below[wish[0]]

def choose(wishes, released):
    windows = [window(w) for w in wishes]
    low = max(w[0] for w in windows)
    high = min(w[1] for w in windows)
    fits = [v for v in released if low &lt;= num(v) &lt; high]
    return max(fits, key=num, default=None)

released = ["1.9.0", "2.1.0", "2.3.0", "2.3.1",
            "2.3.5", "2.4.0", "2.10.1", "3.0.0"]
three = ["^2.0.0", "^2.1.0", "~2.3.1"]
four = three + ["=2.3.0"]
[choose(w, released) for w in (three, four)]  # -&gt; ['2.3.5', None]</code></pre>
<p><code>num</code> turns a version into three numbers, and Python compares them from left to right. As text, "2.10.1" would come before "2.4.0".</p>`],
["6. Write the answer down: the lockfile", `<p>The tool writes its answer into the lockfile: <code>pixels 2.3.5</code>. You commit this file together with your code. From now on, nobody searches again. Your laptop, your teammate's laptop and the server all install 2.3.5, even if 2.3.6 comes out tomorrow. When you want the newer one, you tell the tool to update, and the tests run with it.</p>
<p>So there are two files with two jobs. One says <b>what you would accept</b>. The other one says <b>what you have tested</b>.</p>`],
["7. Cost, and the cases to test", `<p>Each wish is read once, and each version is looked at once. With w wishes and v versions that is O(w + v), not w × v. A real tool has more to do, because each version of <code>albums</code> has wishes of its own. If the window closes, a tool such as pip goes back and tries an older <code>albums</code>. That can take a while.</p>
<ul><li><b>A window with nothing in it.</b> <code>~2.5.0</code> is a fine wish, but no 2.5 was ever released. The answer must be "none", not a crash.</li>
<li><b>Versions below 1.0.0.</b> There, <code>^0.3.1</code> ends below 0.4.0. Our <code>window</code> doesn't know that yet.</li>
<li><b>Pre-releases</b> such as 3.0.0-rc.1. Our <code>num</code> can't read them. Most tools leave them out unless you ask for them.</li></ul>`]]},
faq:[
["Can't two versions of a library be installed side by side?", `<p>That depends on the language. In JavaScript, npm can give each library its own copy, so <code>albums</code> and <code>filters</code> may use different versions. The price: the app gets bigger, and an object made by one copy may not be recognised by the other. In Python, one environment holds only one version of a package. So there, all wishes must fit together.</p>`],
["I'm writing a library. Do I need a lockfile too?", `<p>You can have one, but it only helps the people who work on the library: they all test with the same versions. When somebody installs your library, this file normally doesn't count: only your ranges do. So a range is a promise that you should test. Run your tests with the oldest versions that you allow, and with the newest ones too.</p>`],
["Is Python's <code>~=</code> the same as npm's <code>~</code>?", `<p>With three numbers, yes: <code>~=2.3.1</code> and <code>~2.3.1</code> both end below 2.4. With two numbers, no. In Python, <code>~=2.3</code> accepts everything from 2.3 up to, but not including, 3. In npm, <code>~2.3</code> still ends below 2.4. If you aren't sure, write both ends down: <code>&gt;=2.3,&lt;3</code> in Python, and <code>&gt;=2.3 &lt;3</code> in npm, with a space and no comma. Everybody can read that.</p>`],
["When does a library become 1.0.0?", `<p>When other people rely on it and you are ready to keep the promise. Below 1.0.0 you say: "I'm still trying things out, anything may change." Some projects stay there for years, although many programs already use them. That is comfortable for the author and hard for everybody else, because no number warns them reliably. And 1.0.0 doesn't mean "finished".</p>`],
["Does a website need version numbers like these?", `<p>Usually not. The three numbers talk to people who build on your code: they decide whether to update. Nobody installs your website: visitors get the version that is live. There a date or the id of the commit is enough, so that you can see what is running and go back to the version before. If your website also offers an API to others, that API needs a version.</p>`]],
myth:[
["After version 2.9 comes 3.0", `The dots aren't decimal points. They separate three whole numbers, and each one just keeps counting: after 2.9.0 comes 2.10.0, then 2.11.0. The step to 3.0.0 has nothing to do with being full. It comes when something old stops working.`],
["A new first number means that a lot has changed", `The number doesn't measure how much is new. Take away one small function, and 2.4.1 becomes 3.0.0. And a step from 2.4 to 2.5 can bring a hundred new features, as long as everything old still works. The first number answers <b>one</b> question: can old code break?`],
["A small update can't break anything", `The number is a promise made by people, and people make mistakes. A correction can also change something that you had relied on. And not every project follows these rules: Python itself removes old parts in a step like 3.12 to 3.13. So run your tests after every update.`],
["With a lockfile, my app is safe", `A lockfile keeps everything as it was, also the security holes that are found later. It protects you from surprises, not from getting old. So update often and in small steps, and let the tests decide.`]]});
// ==== swe.refactor ====
MORE({id:"swe.refactor",
wk:{t:"Tidy up the ticket prices without changing a single one",
h:`<p>The ticket machine at a swimming pool uses this old function. Next week you have to add a price for students, so you want to tidy it up first. There are no tests, and no price may change.</p>
<pre><code class="py">def price(age, member):
    p = 0
    if age is not None:
        if age &lt; 6:
            p = 0
        else:
            if age &lt; 18 or age &gt; 65:
                p = 5
            else:
                p = 8
            if member:
                p = p - 1
    else:
        p = 8
    return p</code></pre>`,
steps:[
["1. The obvious way: write it new in one go", `<p>You read it, you think you have understood it, and you write it again, short and clear:</p>
<pre><code class="py">def price(age, member):
    age = 30 if age is None else age
    if age &lt; 6:
        return 0
    base = 8 if 18 &lt;= age &lt; 65 else 5
    return base - 1 if member else base

price(65, False), price(None, True)  # -&gt; (5, 7)</code></pre>
<p>It looks much better. But the old code says 8 in both cases. From now on, guests who are 65 pay 5, and members who don't give their age pay 7. Nothing crashes. Perhaps somebody notices when the money is counted at the end of the month.</p>`],
["2. What to carry along: the old answers", `<p>You don't have to understand every corner of the old code. You only have to notice when an answer changes. So ask the old code first, and <b>write its answers down</b>. Take the ages around every border that you see in the code (6, 18 and 65), then the age 0, and the case without an age:</p>
<table class="trace"><tr><th>age</th><th>guest</th><th>member</th></tr>
<tr><td>none</td><td>8</td><td>8</td></tr><tr><td>0</td><td>0</td><td>0</td></tr>
<tr><td>5</td><td>0</td><td>0</td></tr><tr><td>6</td><td>5</td><td>4</td></tr>
<tr><td>17</td><td>5</td><td>4</td></tr><tr><td>18</td><td>8</td><td>7</td></tr>
<tr><td>64</td><td>8</td><td>7</td></tr><tr><td>65</td><td>8</td><td>7</td></tr>
<tr><td>66</td><td>5</td><td>4</td></tr></table>
<p>These 18 answers are your characterisation test. They don't say what is right. They say what the code does today.</p>`],
["3. Trace it: one small move, then compare", `<table class="trace"><tr><th>move</th><th>different</th><th>then</th></tr>
<tr><td>under 6: return 0 at once</td><td>0 of 18</td><td>keep</td></tr>
<tr><td>no age: count it as 30</td><td>1 of 18</td><td>undo</td></tr>
<tr><td>no age: return 8 at once</td><td>0 of 18</td><td>keep</td></tr>
<tr><td>8 from 18 to 64, else 5</td><td>2 of 18</td><td>undo</td></tr>
<tr><td>8 from 18 to 65, else 5</td><td>0 of 18</td><td>keep</td></tr></table>
<p>The second move looked harmless. But now a member without an age gets the discount for members, and the old code doesn't give it. The fourth move put the age of 65 on the wrong side. It is wrong twice, for guests and for members.</p>
<p>These are the same two mistakes as in step 1. This time each of them lived for a few seconds, and there was never a doubt which move had caused it. Commit after every "keep". Then "undo" is one command.</p>`],
["4. The code", `<pre><code class="py">def price(age, member):
    if age is None:
        return 8
    if age &lt; 6:
        return 0
    base = 8 if 18 &lt;= age &lt;= 65 else 5
    return base - 1 if member else base

AGES = [None, 0, 5, 6, 17, 18, 64, 65, 66]
OLD = [8, 8, 0, 0, 0, 0, 5, 4, 5, 4, 8, 7, 8, 7, 8, 7, 5, 4]
new = [price(a, m) for a in AGES for m in (False, True)]
new == OLD  # -&gt; True</code></pre>
<p>It is only one line longer than the version in step 1, and all 18 answers are the old ones. Now it is easy to see where the price for students belongs. It comes next, in a commit of its own and with a test of its own.</p>`],
["5. And the odd rule?", `<p>A member who doesn't give an age pays the full price. Is that a mistake? Perhaps somebody forgot the discount. Or the pool wants its members to give their age. The code can't tell you.</p>
<p>So don't repair it on the way. Leave it as it is, finish tidying, and ask. If it is a mistake, change it afterwards: one commit that changes this answer in the test and in the code, on purpose. Then everybody can see when the price changed, and why.</p>`],
["6. Cost, and the cases to test", `<p>Comparing costs almost nothing: 18 answers after each of 5 moves are 90 calls. The work is in finding the cases. Look at each <code>if</code> and take one input on each side of it.</p>
<p>What isn't covered? An age of −1 or 200, or the text "12" instead of the number. If a real machine could send something like that, record these answers too. The best source is a list of real tickets from last month: run all of them through the old and the new function, and compare.</p>`]]},
faq:[
["How do I know that I have recorded enough cases?", `<p>You can't be quite sure, but two checks help. A coverage tool shows you the lines that no case has reached. Then turn it round: break the old code on purpose, for example with a 7 instead of a 6. If all your answers still match, a case is probably missing there. And take real inputs from the logs if you can. They contain things that nobody would invent.</p>`],
["Is making code faster also refactoring?", `<p>Both keep the results the same, but they want different things. Refactoring makes code easier to understand and to change. Optimising makes it faster, and often harder to read. So don't mix them. Tidy up first, then measure, then speed up only the part that is really slow. In clear code, that part is also easier to find.</p>`],
["Is a rewrite just a big refactoring?", `<p>No. In a refactoring, the program works after every step, so you can stop at any time and ship it. A rewrite starts from zero, next to the old program. People can only use it when it does nearly everything that the old one does, and in the meantime the old one goes on changing. A simple test: does the program still work this evening? In a refactoring, the answer is yes on every single day.</p>`],
["Can I leave the refactoring to my editor or to an AI tool?", `<p>"Rename" and "extract function" in a good editor are quite safe, because it knows the structure of the code. In Python it can still miss a name that is put together from text while the program runs. An AI tool can rewrite a whole function in seconds, and quietly change a border case. So the rule stays the same: record the answers first, make small moves, compare after each one.</p>`],
["When should I leave ugly code alone?", `<p>When it works and nobody has to change it: ugly code that nobody opens hardly costs anything. Also when it will be deleted soon. And when you have no way to compare the results: then find one first. The best place to tidy up is where you have to work anyway, just before the change. There you get the time back soonest.</p>`]],
myth:[
["Refactoring makes code shorter", `Often it does, but that isn't the goal. A block that becomes a function with a good name adds lines, and it's still easier to read. And one clever line that nobody understands is worse than five plain ones.`],
["The tests are green, so nothing has changed", `They only know what they check. The function may now be slower, return a list in another order, or write other lines to the log, and somebody may rely on that. So ask before you start: what can people outside notice?`],
["The more small functions, the better the code", `A function helps if its name tells you more than its lines do. If you have to jump through ten of them to follow one thought, the splitting has gone too far. Then the right move is the opposite one, inline: put the lines back where they are used.`],
["Good programmers don't need to refactor", `The code was right for what people knew at that time. Then new wishes came, and the old form no longer fits. That happens to everybody. Good programmers tidy up often and in small steps, so it rarely grows into a big project.`]]});
// ==== swe.designdoc ====
MORE({id:"swe.designdoc",
wk:{t:"Where is my pizza? One page that ends a week of arguing",
h:`<p>A pizza shop wants its app to show how far each order is: in the oven, on the way, at the door. How does the phone learn about a new step? Half of the team says: the phone asks every 10 seconds. The other half says: a connection stays open, and the server tells the phone at once. They have been arguing for a week. Now you write the design doc.</p>
<p>This is what you know: on a Friday evening, 40 orders are open at the same time. In a test, your server answered 500 such questions per second. (Both are numbers for this example.)</p>`,
steps:[
["1. The obvious way: write down your opinion", `<blockquote>We will use an open connection. Asking again and again is old-fashioned and wastes a lot of resources. A modern app reacts at once.</blockquote>
<p>Everybody who reads this keeps the opinion that they had before. "A lot", "modern", "at once": there is nothing in it that anybody could check. And the other idea is only made to look silly, so its friends stop reading.</p>`],
["2. What to carry along: the number that decides", `<p>Ask yourself: <b>what would have to be true for the other side to be right?</b> The friends of asking are right if the server can answer all the questions without trouble. So the number that decides is: how many questions arrive per second?</p>
<p>Each open order asks once in 10 seconds. So 40 orders ask 40 / 10 = 4 times per second. Compare that with the 500 that the server can answer. But don't plan with a full server, because then everybody has to wait. Draw the line at half: 250 per second.</p>`],
["3. Trace it: from today to the limit", `<table class="trace"><tr><th>open orders</th><th>questions per second</th><th>part of the server</th></tr>
<tr><td>40</td><td>4</td><td>0.8%</td></tr>
<tr><td>400</td><td>40</td><td>8%</td></tr>
<tr><td>2500</td><td>250</td><td>50%</td></tr>
<tr><td>5000</td><td>500</td><td>100%</td></tr>
<tr><td>40000</td><td>4000</td><td>800%</td></tr></table>
<p>Today, asking keeps less than 1% of the server busy. The shop would need more than 60 times as many orders to reach the line. So both sides have a point, but for different sizes. With 40 orders, asking is fine. With 40,000, this server would be far too small.</p>`],
["4. What if somebody wants it faster?", `<p>"10 seconds is too long", says one of them. Good: now you are talking about a number and not about taste. Put in other numbers:</p>
<table class="trace"><tr><th>asks every</th><th>busy today</th><th>line reached at</th></tr>
<tr><td>10 s</td><td>0.8%</td><td>2500</td></tr>
<tr><td>5 s</td><td>1.6%</td><td>1250</td></tr>
<tr><td>1 s</td><td>8%</td><td>250</td></tr></table>
<p>Even with a question every second, today's 40 orders are no problem. But the line would come much sooner, at 250 open orders. For a pizza that takes half an hour, 10 seconds are enough.</p>
<p>In step 1 you were for the open connection. Your own numbers have changed your mind: for this shop, asking is fast enough, and it is less work to build.</p>`],
["5. The code", `<pre><code class="py"># answers per second, measured
SERVER = 500

# part of the server that is used
def busy(orders, every):
    return orders / every / SERVER

# open orders until the line
def limit(every, line=0.5):
    return round(line * SERVER * every)

[limit(every) for every in (10, 5, 1)]  # -&gt; [2500, 1250, 250]</code></pre>
<p>That is two lines of arithmetic. Put them into the doc. Whoever disagrees can now change an input and see what comes out, and doesn't have to attack the result.</p>`],
["6. The page that you send round", `<blockquote><b>Problem.</b> People phone the shop to ask where their pizza is.<br><br><b>Goal.</b> The app shows every step after about 10 seconds at the latest. <b>Not a goal:</b> a map with the driver on it.<br><br><b>Proposal.</b> As long as an order is open, the app asks the server every 10 seconds. On a Friday that makes 4 questions per second, less than 1% of what our server can do.<br><br><b>Alternative 1.</b> A connection that stays open. Each step would appear at once, and nobody would ask in vain. But the app would have to notice when the connection breaks, connect again after every tunnel, and ask for what it has missed. That is a lot of extra work to save 10 seconds at most.<br><br><b>Alternative 2.</b> Push messages, as in a chat app. They can arrive even when our app is closed. But people can switch them off, and nobody promises that each one arrives. So the app would have to ask anyway.<br><br><b>We decide again</b> if there are more than 2,500 open orders at once, or if we want the map.<br><br><b>Risk.</b> If the server is slow, the questions make it slower. So after an error, the app waits longer each time before it asks again.<br><br><b>Rollout.</b> One customer in ten first, then everybody. We can switch the asking off without a new version of the app.<br><br><b>Open question.</b> Does the kitchen really press the button at every step?</blockquote>`],
["7. The price, and three checks before you send it", `<p>The page costs you a morning. That is much less than another week of arguing, and far less than building the wrong thing. Before you send it, check three things:</p>
<ul><li><b>Would the other side nod?</b> Show them the paragraph about their idea first. If they say "yes, that is what we mean", your comparison is fair.</li>
<li><b>Can every number be checked?</b> The 40 orders are from last Friday, the 500 from your test. A number without a source is only an opinion again.</li>
<li><b>Does it say when to look again?</b> A decision fits today's numbers. When they change, somebody must notice.</li></ul>`]]},
faq:[
["How much detail belongs in a design doc? Also code?", `<p>Write down what will be hard to change later, and what others rely on: the form of an API, the tables in the database, which team looks after what. A few lines of code are fine if they show such a thing. How a function works inside doesn't belong there, because you can still change it any day. A simple test: could you change it next month without asking anybody? Then leave it out.</p>`],
["What if I don't know the answer to something yet?", `<p>Then write exactly that. In the part "open questions", say what you don't know, how you will find out, and by when. For example: "We don't know how many messages arrive per second. We will measure it next week." Perhaps one of your readers knows it already. A gap that you name is honest. A gap that somebody else finds makes them doubt the rest.</p>`],
["Who decides if the readers don't agree?", `<p>It works best if one person does, and if everybody knows who before the discussion starts. Often it is the lead of the team that will look after the system. Write the name and a date at the top of the doc. Until then, everybody is heard. After that, the person decides and writes down why. If you wait until all of them agree, you often get no decision at all, or a mixture that nobody wanted.</p>`],
["Must I keep the design doc up to date after the build?", `<p>Usually not. It shows what you knew and wanted at that time, and that is what makes it useful later. Write one line at the top: when it was built, and what turned out differently. How the system works today belongs in the README or in the documentation. A single decision that will matter for years goes into an ADR.</p>`],
["How does this help me in a system design interview?", `<p>You can use the same order, only you speak instead of writing. First the problem and the numbers. Then the goals, and what you leave out: "I won't cover payments, is that all right?" Then your proposal with a drawing, one real alternative and why you didn't take it, and what breaks first when ten times as many people come. That keeps you from drawing boxes before you know what they are for.</p>`]],
myth:[
["A non-goal is something bad that must not happen", `"No order may get lost" is a goal, and an important one. A non-goal is something <b>good</b> that you could build and leave out on purpose: "in this version, there is no map with the driver". It stops the project from growing without anybody deciding it.`],
["A design doc has to convince everybody", `Its first job is to find mistakes while they are cheap. If a reader shows you something that you have overlooked, the doc has worked, even if your idea is dead now. Better today than after six weeks of building.`],
["Writing a design doc only slows us down", `For a short doc, the writing takes some hours, and most of that is thinking. You can't skip the thinking: you do it now, or later with half of the code written. Waiting for comments can take long, so set a date on which you start. What really slows a team down is building the wrong thing.`],
["If the plan was good, nothing changes during the build", `While you build, you learn things that nobody could know before. Then change the plan, and add a line that says why. A plan that was changed for a good reason isn't a bad plan. A plan that nobody dares to touch is.`]]});
// ==== swe.cli ====
MORE({id:"swe.cli",
wk:{t:"The disk is full: which two folders take the most space?",
h:`<p>Your laptop says that the disk is full. In your home folder there are five folders: books, games, homework, music and notes. (On a real computer there are many more.) Which two take the most space?</p>`,
steps:[
["1. The slow way first", `<p>Right-click the first folder, open its properties, wait, write down the size. Then the next one. At the end, look for the two biggest numbers. With five folders that's fine. With a hundred it takes very long, and next month you start from zero again.</p>
<p>There are three jobs in this: <b>measure</b> each folder, <b>put the sizes in order</b>, <b>take the first two</b>. For each job there is a small program: <code>du</code>, <code>sort</code> and <code>head</code>.</p>`],
["2. Measure, and look at the text", `<p>Type <code>cd</code> to go to your home folder. Then try the first program alone. This is what <code>du -sm *</code> prints:</p>
<pre><code>85      books
1200    games
9       homework
430     music
7       notes</code></pre>
<p><code>du</code> stands for "disk usage". <code>-sm</code> is two options in one: <code>-s</code> asks for one total per folder, <code>-m</code> for megabytes. The shell puts the names of all five folders in the place of the <code>*</code>.</p>`],
["3. Sort, and get a wrong answer", `<p>You want the biggest first, so sort backwards: that is <code>sort -r</code>. Join the two with a pipe, <code>du -sm * | sort -r</code>, and this comes out:</p>
<table class="trace"><tr><th>place</th><th>line</th><th>first character</th></tr>
<tr><td>1</td><td>9 homework</td><td>9</td></tr><tr><td>2</td><td>85 books</td><td>8</td></tr>
<tr><td>3</td><td>7 notes</td><td>7</td></tr><tr><td>4</td><td>430 music</td><td>4</td></tr>
<tr><td>5</td><td>1200 games</td><td>1</td></tr></table>
<p>The small homework folder comes first, and the biggest folder last. Why? What comes through this pipe is <b>text</b>, not numbers. <code>sort</code> compares text from the left, character by character, as in a dictionary. 9 is more than 1, so <code>9</code> beats <code>1200</code>, although 1200 has more digits.</p>`],
["4. What to ask at every pipe", `<p>At every <code>|</code>, ask: <b>what does the text look like here, and how will the next program read it?</b> <code>sort</code> has to read the start of each line as a number. That is what <code>-n</code> is for. Then <code>head -2</code> keeps the first two lines:</p>
<pre><code>du -sm * | sort -rn | head -2</code></pre>`],
["5. Trace it", `<p>Each column is what one program prints, from top to bottom:</p>
<table class="trace"><tr><th>du -sm *</th><th>sort -rn</th><th>head -2</th></tr>
<tr><td>85 books</td><td>1200 games</td><td>1200 games</td></tr><tr><td>1200 games</td><td>430 music</td><td>430 music</td></tr>
<tr><td>9 homework</td><td>85 books</td><td>left out</td></tr><tr><td>430 music</td><td>9 homework</td><td>left out</td></tr>
<tr><td>7 notes</td><td>7 notes</td><td>left out</td></tr></table>
<p>The answer is games and music. None of the three programs knows about the others. <code>du</code> writes lines to its standard output, <code>sort</code> and <code>head</code> read lines from their standard input and write lines again. That is why you can join them like building blocks.</p>`],
["6. The same thing in Python", `<pre><code class="py">def size(line):
    return int(line.split()[0])    # "85 books" -&gt; 85

def biggest(lines, n):
    # sort -rn, then head -n
    by_size = sorted(lines, key=size, reverse=True)
    return by_size[:n]

du = ["85 books", "1200 games", "9 homework",
      "430 music", "7 notes"]
biggest(du, 2)  # -&gt; ['1200 games', '430 music']</code></pre>
<p>Take away <code>key=size</code>, and Python gives the same wrong answer as <code>sort -r</code>, because it compares the lines as text.</p>`],
["7. Cost, and the cases to test", `<p><code>du</code> asks for the size of every file in every folder. That takes nearly all the time. <code>sort</code> has to wait for the last line, because that one could be the biggest. Then it needs O(n log n) steps for n folders. <code>head</code> stops after two lines.</p>
<ul><li><b>Hidden folders.</b> The <code>*</code> leaves out names that start with a dot, such as <code>.cache</code>. <code>du -m -d 1 .</code> shows the hidden folders too, and the total.</li>
<li><b>Sizes written for people.</b> <code>du -sh *</code> prints <code>1.2G</code> and <code>430M</code>. Now <code>sort -rn</code> puts 430 before 1.2. Take <code>sort -rh</code>, which understands these letters.</li></ul>
<p>The shell remembers what you typed: press the up arrow until this line is back, then Enter. For next month, save the line in a small file. Clicking can't do that.</p>`]]},
faq:[
["Terminal, shell, bash: what is what?", `<p>The terminal is the window: it shows text and takes your typing. The shell is the program that runs inside it. It reads each line, finds the programs you name and starts them. bash and zsh are two shells, and at the start you won't notice a difference. Windows has a shell called PowerShell, with commands of its own. To follow this lesson there, install WSL, which gives you a Linux inside Windows.</p>`],
["The prompt doesn't come back. What do I press?", `<p>The prompt, often a <code>$</code>, means "your turn". (In instructions you see it at the start of a line: don't type it.) As long as it's missing, a program is still running, or it waits for you. Ctrl+C stops most programs. In a long text, as from <code>man</code> or <code>git log</code>, press q. If you started <code>sort</code> without a file, it waits for lines: Ctrl+D on an empty line says "that was all". To leave the editor vim without saving, press Esc, type <code>:q!</code> and press Enter.</p>`],
["Does each program in a pipe wait until the one before it has finished?", `<p>No. They all start together, and each works on the lines that have arrived. That's why <code>tail -f app.log | grep ERROR</code> shows new errors although <code>tail -f</code> never ends. And because the lines only pass through, the file can be bigger than your memory. A few programs can't give anything out early: <code>sort</code> must see the last line before it can print the first.</p>`],
["I saved my commands in a file. How do I run it?", `<p>The shortest way is <code>bash backup.sh</code>: bash reads the file and does what each line says. You can also make it a program of its own. Write <code>#!/bin/bash</code> in the first line, which says who has to read it, and allow it to run: <code>chmod +x backup.sh</code>. Then type <code>./backup.sh</code>. Why the <code>./</code>? The shell looks for programs only in the folders in <code>PATH</code>, and the folder you are in normally isn't one of them. <code>./</code> means: the one right here.</p>`],
["I set a variable. Why can't my program see it?", `<p>Write <code>export NAME=value</code>. Without <code>export</code>, only the shell itself knows the variable. A program gets a copy of the exported variables when it starts. So it doesn't notice later changes, and a new window knows nothing about yours. To keep a variable, put the line into <code>~/.bashrc</code> or <code>~/.zshrc</code>. The copy goes one way only: a program can't change the variables of its shell. That's why you activate a virtual environment with <code>source</code>, which runs the lines in the shell itself.</p>`]],
myth:[
["If one program in a pipe fails, the whole line counts as failed", `The exit code of a pipe is that of its <b>last</b> program. <code>tee</code> shows a text and also writes it into a file. So <code>make test | tee test.log &amp;&amp; make deploy</code> deploys although the tests failed, because <code>tee</code> did its job. In bash, <code>set -o pipefail</code> at the top of a script changes that.`],
["The program gets my line just as I typed it", `The shell works on it first. It cuts the line at the spaces and puts file names in the place of <code>*.txt</code>. So <code>rm my notes.txt</code> tries to delete two files, <code>my</code> and <code>notes.txt</code>. Put quotes around a name with a space: <code>rm "my notes.txt"</code>.`],
["Everything a program prints goes into the pipe", `Only standard output does. Error messages go past the pipe, straight to the screen, so that you see them even when the output goes somewhere else. To search in both, join them first: <code>python app.py 2&gt;&amp;1 | grep timeout</code>.`],
["The command printed nothing, so nothing has happened", `Often it's the other way round. <code>cp</code>, <code>mv</code> and <code>mkdir</code> normally print nothing when all went well, and speak up when something went wrong. Not sure? Type <code>echo $?</code> right after the command: 0 means that it worked. Or have a look with <code>ls</code>.`]]});
