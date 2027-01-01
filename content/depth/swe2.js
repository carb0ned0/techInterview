// ==== swe.git ====
MORE({id:"swe.git",
wk:{t:"Two days of work are gone: where did the commits go?",
h:`<p>You are writing a game. On <code>main</code> there are three commits: c1 "start the game", c2 "add the map" and c3 "add sound". (Real ids look like <code>3f9a1c2</code>.) You want to undo a small thing and copy a command from the internet: <code>git reset --hard HEAD~2</code>. Now <code>git log</code> shows only c1, and map and sound have disappeared from your folder. Nothing was pushed. How do you get them back?</p>`,
steps:[
["1. The slow way first", `<p>Write the two days of work again, from memory. Many people do that, because they think that the work was deleted. A new <code>git clone</code> doesn't help: it only brings what was pushed.</p>
<p>Before you start typing, ask one question: what did this command <b>really change</b>?</p>`],
["2. Snapshots and labels", `<p>Two kinds of things matter here. A <b>commit</b> is a snapshot of the whole project, with a pointer to its parent. It never changes. A <b>branch</b> such as <code>main</code> is only a label: a name with one commit id behind it.</p>
<p><code>HEAD</code> is where you are now, and <code>~2</code> means two commits back. So <code>HEAD~2</code> is c1, and the command moved the label <code>main</code> from c3 to c1. <code>--hard</code> also put the files of c1 into the staging area and into your folder. That's all. <b>c2 and c3 are still stored.</b> You don't see them because <code>git log</code> starts at the label and only follows the parents, back into the past.</p>`],
["3. What to look for", `<p>So nothing is broken. One thing is missing: <b>the id of the commit where you were before</b>. Git has written it down. Each time you commit, switch or reset, it notes where you are now. This diary is called the reflog. <code>git reflog</code> shows it, the newest line first. It begins like this:</p>
<pre><code>c1 HEAD@{0}: reset: moving to HEAD~2
c3 HEAD@{1}: commit: add sound
c2 HEAD@{2}: commit: add the map</code></pre>
<p>The second line has the answer: before the accident you were at c3. So put the label back: <code>git reset --hard c3</code>.</p>`],
["4. Trace it", `<table class="trace"><tr><th>command</th><th>main</th><th>git log</th><th>diary</th></tr>
<tr><td>commit</td><td>c1</td><td>c1</td><td>c1</td></tr>
<tr><td>commit</td><td>c2</td><td>c2 c1</td><td>c2 c1</td></tr>
<tr><td>commit</td><td>c3</td><td>c3 c2 c1</td><td>c3 c2 c1</td></tr>
<tr><td>reset</td><td>c1</td><td>c1</td><td>c1 c3 c2 c1</td></tr>
<tr><td>reset</td><td>c3</td><td>c3 c2 c1</td><td>c3 c1 c3 c2 c1</td></tr></table>
<p>The second column says where the label is after the command. The first reset is the accident, the second one the rescue. Both lists have the newest entry on the left. The log gets shorter and longer again, because it depends on the label. The diary doesn't lose an entry: even the accident is written down.</p>`],
["5. The code", `<pre><code class="py">class Git:
    def __init__(self):
        self.parent = {}  # commit -&gt; parent
        self.main = None  # the label
        self.diary = []   # newest first

    def reset(self, to):  # move the label
        self.main = to
        self.diary.insert(0, to)

    def commit(self, new):
        self.parent[new] = self.main
        self.reset(new)  # the label moves on

    def log(self):
        found, at = [], self.main
        while at:
            found.append(at)
            at = self.parent[at]
        return found

git = Git()
for new in ["c1", "c2", "c3"]:
    git.commit(new)
git.reset("c1")  # the accident
short = git.log()
git.reset(git.diary[1])  # the rescue
short, git.log()  # -&gt; (['c1'], ['c3', 'c2', 'c1'])</code></pre>
<p>No line of this program ever deletes a commit. <code>git.diary[1]</code> is what Git calls <code>HEAD@{1}</code>: where you were one move ago.</p>`],
["6. Cost, and what the diary can't save", `<p>Moving a label is one small step, however long the history is. Only the files that differ have to be written again. But know the limits:</p>
<ul><li><b>Changes that you never committed.</b> <code>reset --hard</code> overwrites them, and the diary doesn't know them. So commit first, or put them aside with <code>git stash</code>.</li>
<li><b>Time.</b> Commits that no label leads to may be cleaned up after some weeks.</li>
<li><b>Another computer.</b> The diary is never pushed. It exists only where the accident happened.</li></ul>
<p>Not sure which commit you need? <code>git branch rescue c3</code> puts a new label on it. Then you can look at it, and <code>main</code> stays where it is.</p>`]]},
faq:[
["Is Git the same as GitHub?", `<p>No. Git is a program on your computer. Commits, branches and merges work without any website, even on a train without internet. GitHub is a website that keeps a copy of your repository, so that a team can meet there. It adds what Git doesn't have, such as pull requests, comments and lists of tasks. GitLab and Bitbucket do the same job.</p>`],
["<code>git fetch</code> or <code>git pull</code>: what is the difference?", `<p><code>git fetch</code> brings the new commits from the server and moves the label <code>origin/main</code>, which remembers where <code>main</code> was over there. Your own branch and your files stay as they are, so you can look first: <code>git log main..origin/main</code>. <code>git pull</code> does a fetch and then joins the new commits into your branch at once, with a merge or a rebase. If you have new commits too, Git may ask you to choose: <code>git pull --rebase</code> or <code>git pull --no-rebase</code>, which merges.</p>`],
["My push was rejected. Is <code>--force</code> the answer?", `<p>No. "Rejected" usually means that the server has commits you don't have. With <code>--force</code> the branch on the server would drop them: your teammate's work. Run <code>git pull --rebase</code>, which puts your commits on top of theirs. Solve the conflicts if there are any, test, and push again. Force is only for a branch that nobody else uses, for example after you have rebased it. Then take <code>git push --force-with-lease</code>: it refuses if somebody has pushed there since your last fetch.</p>`],
["Every commit is a snapshot of everything. Why doesn't the repository get huge?", `<p>A file that hasn't changed isn't stored again. Its content has the same hash, so the new snapshot points to the blob that is there already. Change one file out of 500, and Git stores one new blob, the commit and a few lists of names (the trees). Later it packs similar versions together: one in full, and for the others only the differences. That just saves space. You still get every snapshot back whole. Big files that change often, such as videos, are the exception: they do make a repository huge.</p>`],
["Git says \"detached HEAD\". Did I break something?", `<p>No. You opened a commit directly, for example an old one. So HEAD points to that commit and not to a branch. Looking around is harmless. But if you commit now, no label moves along, and the new commits are hard to find later. To keep them, give them a label: <code>git switch -c my-idea</code>. Otherwise <code>git switch main</code> takes you back.</p>`]],
myth:[
["After <code>git add</code>, later changes to the file are in the commit too", `<code>git add</code> copies the file as it is <b>at this moment</b> into the staging area. If you change it again before you commit, the new change isn't in the commit. Then <code>git status</code> lists the same file twice, as staged and as not staged. Run <code>git add</code> once more.`],
["A file in <code>.gitignore</code> is ignored from then on", `Only if Git doesn't know the file yet. A file that is already in the project stays tracked, and its changes keep showing up. Take it out with <code>git rm --cached debug.log</code> and commit. It stays in your folder, but the next commits don't have it.`],
["<code>git revert c5</code> takes the project back to commit c5", `It adds a new commit that undoes <b>only</b> what c5 changed. Everything that came after c5 stays. To see the whole project as it was at c5, use <code>git switch --detach c5</code>. To get one file from there, use <code>git restore --source=c5 game.py</code>.`],
["I deleted the password in the next commit, so it's gone", `The older commit still has it, and everybody with a copy of the repository can read it there. Once it was pushed, treat it as stolen: <b>change the password first</b>. Cleaning the history comes second. It gives that commit and all later ones new ids, so the whole team has to know about it.`]]});
// ==== swe.vscode ====
MORE({id:"swe.vscode",
wk:{t:"Four lines look different: which one really changed?",
h:`<p>A teammate sends you a new version of a small function and says: "I changed one little thing." This is the old one:</p>
<pre><code class="py">def price(n,size):
    total=n*size
    if total&gt;100:
        total=total-10
    return total</code></pre>
<p>And this is the new one:</p>
<pre><code class="py">def price(n, size):
    total = n * size
    if total &gt;= 100:
        total = total - 10
    return total</code></pre>
<p>What changed? And how would you find it in a file with 400 lines?</p>`,
steps:[
["1. The slow way first", `<p>Put the two side by side and compare line by line. <code>git diff</code> does that for you, and it says: lines 1 to 4 are different. In three of them there are only new spaces. But in line 3, <code>&gt;</code> became <code>&gt;=</code>. An order for exactly 100 cost 100 before, and now it costs 90.</p>
<p>That is a new price, and it hides between harmless spaces. In 400 lines, a tired reader easily misses it.</p>`],
["2. A quick idea, and its trap", `<p>Only the spaces are in the way, so ignore them. <code>git diff -w</code> does that, and here it works: it marks only line 3.</p>
<p>But in Python some spaces matter. The ones at the <b>start</b> of a line say what belongs to the <code>if</code>. Suppose that somebody moves the last line to the right, into the <code>if</code>. Then small orders get no price at all: the function gives back <code>None</code>. And <code>git diff -w</code> says that nothing has changed.</p>`],
["3. Ask for the tree, not for the letters", `<p>When Python reads a file, it doesn't keep the letters. It builds a tree. For <code>total=n*size</code> the tree says: "give the name <code>total</code> a value", and below that: "multiply <code>n</code> by <code>size</code>". The spaces between the signs aren't in it. But the tree does say which lines belong to the <code>if</code>: they hang below it.</p>
<p>If two trees are the same, the programs do the same. So don't ask "do the letters differ?". Ask <b>"do the trees differ?"</b>.</p>`],
["4. What a formatter does", `<p>A formatter goes from text to tree, and back from the tree to text. On the way back it follows the same rules every time. So it hardly matters who typed the code, and how: two versions with the same tree look the same afterwards. (Real formatters keep a few things as you typed them, such as single empty lines.)</p>
<p>That gives you the plan: <b>format both versions first, then compare</b>.</p>`],
["5. Trace it", `<p>Compare the old version with the new one, line by line: first as typed, then after the formatter.</p>
<table class="trace"><tr><th>line</th><th>as typed</th><th>formatted</th></tr>
<tr><td>1</td><td>different</td><td>same</td></tr><tr><td>2</td><td>different</td><td>same</td></tr>
<tr><td>3</td><td>different</td><td>different</td></tr><tr><td>4</td><td>different</td><td>same</td></tr>
<tr><td>5</td><td>same</td><td>same</td></tr></table>
<p>One line is left: <code>if total &gt; 100:</code> against <code>if total &gt;= 100:</code>. Now you can ask your teammate the question that matters: "Should an order for exactly 100 get the discount?"</p>`],
["6. The code", `<pre><code class="py">import ast

def tidy(code):
    tree = ast.parse(code)  # text to tree
    return ast.unparse(tree)

def changed(old, new):
    pairs = zip(old.splitlines(), new.splitlines())
    return [n for n, (a, b) in enumerate(pairs, 1) if a != b]

old = """def price(n,size):
    total=n*size
    if total&gt;100:
        total=total-10
    return total"""
new = """def price(n, size):
    total = n * size
    if total &gt;= 100:
        total = total - 10
    return total"""
typed = changed(old, new)
formatted = changed(tidy(old), tidy(new))
typed, formatted  # -&gt; ([1, 2, 3, 4], [3])</code></pre>
<p><code>tidy</code> is a formatter in two lines. How can a real one be sure that it doesn't change the meaning? <code>black</code> reads its own result again and compares the new tree with the old one.</p>`],
["7. Cost, and the cases to test", `<p>Our <code>tidy</code> goes through the file once in each direction: O(n) for n lines. A real formatter does more, but it is quick enough to run each time you save. If the whole team does that, with the same settings in <code>pyproject.toml</code>, there is hardly anything left to untangle: a diff shows what really changed.</p>
<ul><li><b>A line that moved into the <code>if</code>.</b> Our code reports it: line 5 is different.</li>
<li><b>Comments.</b> Our two lines lose them, because <code>ast</code> leaves them out of the tree. Real formatters keep them.</li>
<li><b>A line that was added near the top.</b> Then every line below it meets the wrong partner. <code>git diff</code> looks for the lines that belong together.</li>
<li><b>A syntax error.</b> Code that Python can't read has no tree. The formatter stops and leaves the file as it is.</li>
<li><b>An old project.</b> The first run changes nearly every file. Give it a commit of its own, or real changes hide in it again.</li></ul>`]]},
faq:[
["Which editor should I learn: VS Code, PyCharm or Vim?", `<p>One of them, and that one well. VS Code works for nearly every language, and you add what you need as extensions. PyCharm is made for Python and has most things built in. Vim runs in almost any terminal, also on a server, but it takes weeks to get used to. The ideas are the same in all three: jump, find uses, rename, debug. In some interviews you type into a plain box in the browser, so practise without help now and then too.</p>`],
["Formatter, linter, type checker: what is the difference?", `<p>All three read your code without running it, but each has a job of its own. A formatter changes only the looks: <code>x=1</code> becomes <code>x = 1</code>. A linter looks for probable mistakes, such as a name that is never defined. A type checker follows the types and sees that <code>len(5)</code> can't work. Ruff does the first two jobs, mypy or pyright the third. A wrong formula passes all three. For that you need a test.</p>`],
["The editor marks an import as missing, but the program runs. Why?", `<p>Usually the editor looks at another Python than your terminal does. The package is in your virtual environment, but the editor still uses the Python of the system. In VS Code, open the command palette (Ctrl+Shift+P, on a Mac Cmd+Shift+P), choose "Python: Select Interpreter" and take the one from <code>.venv</code>. When a Python file is open, the bar at the bottom shows which one is in use.</p>`],
["The pre-commit hook repaired my file. Why was the commit still refused?", `<p>Because the commit would have taken the old version. Git commits what is in the staging area, and the hook repaired the file in your folder. So it stops and lets you look first. Check the change with <code>git diff</code>, run <code>git add</code> again and commit once more. This time there is nothing left to repair. If your editor formats when you save, this hardly ever happens.</p>`],
["Do I need all of this for a small program of my own?", `<p>No. Start with an editor that formats when you save. Add a virtual environment as soon as you install a package. Add tests when you begin to be afraid of changing something. Hooks and CI pay off when a second person joins. If you take each tool at the moment you need it, you also learn what it is for. That is what interviewers ask about, not the list of names.</p>`]],
myth:[
["Rename symbol finds every use of a name", `It finds the uses that can be seen in the code. In Python, some names are only looked up while the program runs, as in <code>getattr(item, "price")</code>. Others stand in another kind of file, such as a web page. So read the list of changes, and run the tests after a rename.`],
["Every warning from the linter is a mistake", `A linter reports what is <b>probably</b> wrong. It can't know your reasons: an import that this file doesn't use may be there on purpose, so that other files can take it from here. If you are sure, switch the warning off for that one line, with <code># noqa: F401</code> at its end, and not for the whole project.`],
["Python checks my type hints when the program runs", `It doesn't. <code>def double(n: int): return n * 2</code> also takes the word <code>"ab"</code> and gives back <code>"abab"</code>. The hints are for people, and for tools such as mypy that read them <b>before</b> the program runs. A few libraries, such as pydantic, do check them while it runs.`],
["Fast typing makes a fast programmer", `Typing is the small part. Most of the time you read, search and think about what is there already. So learn the shortcuts for <b>finding your way</b> first: go to definition, find references, search in all files. They help you in every project that you open.`]]});
// ==== swe.clean ====
MORE({id:"swe.clean",
wk:{t:"What does this function do? Find out once, then write it down",
h:`<p>You look after the program of a small library. Somebody says: "From now on, people may keep a book for three weeks, not two. Can you change that?" You search, and you find this:</p>
<pre><code class="py">def proc(d, n):
    r = []
    for x in d:
        if x[2]:
            if n - x[1] &gt; 14:
                r.append(x[0])
    return r</code></pre>
<p>What do you change? And how do you know that this is the right place?</p>`,
steps:[
["1. The quick way first", `<p>There is a 14, and two weeks are 14 days. So write 21, and done? Perhaps that is right. But perhaps this 14 is an age, or the number of a shelf. The code doesn't say. A guess is quick, and that is how wrong changes get into a program.</p>`],
["2. The slow way: play computer", `<p>To be sure, take an example and do by hand what the computer does. Here are four entries of the list <code>d</code>, and <code>n</code> is 20:</p>
<table class="trace"><tr><th>x[0]</th><th>x[1]</th><th>x[2]</th><th>n - x[1]</th><th>in r?</th></tr>
<tr><td>atlas</td><td>3</td><td>True</td><td>17</td><td>yes</td></tr><tr><td>poems</td><td>1</td><td>False</td><td>-</td><td>no</td></tr>
<tr><td>comics</td><td>12</td><td>True</td><td>8</td><td>no</td></tr><tr><td>novel</td><td>2</td><td>True</td><td>18</td><td>yes</td></tr></table>
<p>(For the poems, <code>x[2]</code> is false, so the second <code>if</code> is never asked.)</p>
<p>Now you begin to see it. <code>x[0]</code> is the title of a book. <code>x[1]</code> is the day it was lent, and <code>x[2]</code> says whether it is still out. <code>n</code> is today. So <code>n - x[1]</code> is how long somebody has had the book, and 14 is how long they may keep it. The function lists the books that are <b>overdue</b>. Not sure? The lines that call <code>proc</code> show what goes in.</p>`],
["3. What to do with what you know now", `<p>That took you ten minutes. If you only change the 14, all of it stays in your head. The next person has to make the same table again, and in a year that person is you.</p>
<p>So follow one rule while you read: <b>each time you find out what something means, write it into the code as a name</b>.</p>`],
["4. The code, with names", `<pre><code class="py">LOAN_DAYS = 14

def overdue(loans, today):
    late = []
    for title, lent_on, is_out in loans:
        if is_out and today - lent_on &gt; LOAN_DAYS:
            late.append(title)
    return late

loans = [("atlas", 3, True), ("poems", 1, False),
         ("comics", 12, True), ("novel", 2, True)]
overdue(loans, 20)  # -&gt; ['atlas', 'novel']</code></pre>
<p>Only the reading has changed, not the logic. The <code>for</code> line gives a name to each part of an entry. (That works because every entry has exactly three parts.) Two <code>if</code>s, one inside the other, became one with <code>and</code>. And the 14 says what it is.</p>`],
["5. Does it still do the same?", `<p>Cleaning must not change a single answer. So keep the old function for a moment, and give both the same questions. Choose those where a slip would show: the limit itself, one day more, a book that is back, and no books at all.</p>
<table class="trace"><tr><th>case</th><th>proc</th><th>overdue</th></tr>
<tr><td>14 days</td><td>[]</td><td>[]</td></tr><tr><td>15 days</td><td>['atlas']</td><td>['atlas']</td></tr>
<tr><td>15 days, back</td><td>[]</td><td>[]</td></tr><tr><td>no books</td><td>[]</td><td>[]</td></tr></table>
<p>They agree. Now delete <code>proc</code>, call <code>overdue</code> instead, and commit. <b>Only then</b> do what you were asked: <code>LOAN_DAYS = 21</code>. One commit that changes no answer, and one that changes a single line. Anybody can check both.</p>`],
["6. Cost", `<p>For the computer nothing has changed: both versions go through the list once, O(n). For people a lot has. You needed a table with four rows to understand <code>proc</code>. For <code>overdue</code> you don't need one. You pay once, and every later reader gets the time back.</p>`]]},
faq:[
["How short should a function be?", `<p>There is no right number of lines. Try to say in one sentence what the function does. If you need the word "and", it probably has two jobs: take one out and give it a name. Don't cut much further than that. If readers have to jump through six tiny functions to follow one thought, the whole is harder to read, not easier.</p>`],
["Is <code>i</code> a bad name?", `<p>Not in a loop of two or three lines. Programmers know what <code>i</code> means there, and you see all its uses at one glance. The further away a name is used, the more it has to say by itself. A variable that is used over 40 lines needs a real name, and a function that others call needs the best one. <code>x</code> and <code>y</code> are fine for a point on a map, but not for a customer and an order.</p>`],
["Cleaning, refactoring, rewriting: is that the same?", `<p>Refactoring is the exact word for cleaning code: the shape changes, the behaviour doesn't. You go in small steps and run the tests after each one. A rewrite starts with an empty file. That takes much longer, and it easily loses the odd cases that the old code had learned to handle. Fixing a bug is neither of the two, because there you want the behaviour to change. So give it a commit of its own.</p>`],
["When should I clean up: now, later or never?", `<p>Now, if you have to change this code anyway. First clean the part that you are going to change, and commit that. Then make your change, which has become easy. "Later" often means never, because the next task is already waiting. And leave code alone that works and that nobody has to touch. Every change can break something, so it should bring something too.</p>`],
["Is there time for clean code in an interview?", `<p>For the part that counts, yes. Clear names take no extra time, and they help you as well: you find your own mistakes faster. When a condition gets complicated, call a helper that doesn't exist yet, such as <code>in_grid(row, col)</code>, and write it afterwards. Leave out what takes long: a comment for every step, a check for every wrong input. Say aloud what you would add in a real project, such as tests and named constants.</p>`]],
myth:[
["Long names and small functions make a program slow", `The length of a name makes no difference to the speed. A function call does cost a little in Python, but you only notice it in a loop that runs millions of times. So write clearly first. Then <b>measure</b>, and change only the place that really is slow.`],
["The longer the name, the better", `<code>list_of_all_books_that_are_overdue</code> says no more than <code>overdue_books</code>. A name should say what you can't see at once, and leave out the rest. Words such as <code>data</code>, <code>info</code> or <code>my</code> usually only take up room.`],
["Clean code is a matter of taste", `Spaces and quotes are, and a formatter settles them. Much of the rest you can test: show the function to a colleague and ask what it does. A quick, right answer means that the code is clear. If your colleague starts to take notes, something is missing, most often a name.`],
["If I only tidy up, nothing can break", `It can. A <code>&gt;</code> turns into <code>&gt;=</code>, an early return skips a line that was needed, or some other file still calls the function by its old name. So run the tests before and after. If there are none, write down the answers for a few inputs first, and compare.`]]});
// ==== swe.testing ====
MORE({id:"swe.testing",
wk:{t:"Three green tests: would they notice a mistake?",
h:`<p>Some medicines have to stay cold, but they must not freeze. In a pharmacy, a sensor in the fridge sends the temperature in whole degrees. From 2 to 8 degrees the medicines are safe, and both 2 and 8 are still fine. Otherwise an alarm has to ring. One small function decides, and there are three tests for it:</p>
<pre><code class="py">def is_safe(temp):
    return 2 &lt;= temp &lt;= 8

assert not is_safe(-10)
assert is_safe(5)
assert not is_safe(20)</code></pre>
<p>The function is right, and the tests are green. Are they good tests?</p>`,
steps:[
["1. The obvious tests", `<p>Much too cold, just right, much too warm: that sounds sensible. But the function is right, so even poor tests are green. What counts is the day when somebody breaks it. Would these three notice?</p>`],
["2. Break the function on purpose", `<p>You don't have to wait for that day. Put in the mistakes yourself, one at a time. Take those that happen easily: <code>&lt;</code> and <code>&lt;=</code> mixed up, a number that is one too big, half of the condition forgotten. Then see what the three tests say (<code>t</code> is the temperature):</p>
<table class="trace"><tr><th>broken version</th><th>-10</th><th>5</th><th>20</th></tr>
<tr><td>2&lt;t&lt;=8</td><td>ok</td><td>ok</td><td>ok</td></tr><tr><td>2&lt;=t&lt;8</td><td>ok</td><td>ok</td><td>ok</td></tr>
<tr><td>2&lt;=t&lt;=9</td><td>ok</td><td>ok</td><td>ok</td></tr><tr><td>2&lt;=t</td><td>ok</td><td>ok</td><td>red</td></tr>
<tr><td>t&lt;=8</td><td>red</td><td>ok</td><td>ok</td></tr></table>
<p>Three of the five mistakes get through. With the third one, it is too warm at 9 degrees, and no alarm rings. And every test stays green.</p>`],
["3. The slow way: test every temperature", `<p>Test every whole degree from -20 to 40, and you would find each of the five. But that is 61 tests. If the sensor also sends tenths of a degree, it is 601, and with dates or names there is no end. Most of these tests would only repeat each other: 4, 5 and 6 all ask the same question. So which temperatures are worth a test?</p>`],
["4. What to look for: the borders", `<p>Look at the temperatures between -20 and 40 at which each broken version gives a wrong answer:</p>
<table class="trace"><tr><th>broken version</th><th>wrong at</th></tr>
<tr><td>2&lt;t&lt;=8</td><td>2</td></tr><tr><td>2&lt;=t&lt;8</td><td>8</td></tr>
<tr><td>2&lt;=t&lt;=9</td><td>9</td></tr><tr><td>2&lt;=t</td><td>9 to 40</td></tr>
<tr><td>t&lt;=8</td><td>-20 to 1</td></tr></table>
<p>Each of them is wrong right next to a border, where the answer changes from "alarm" to "safe" or back. Not one of them is wrong at 5. So this is the rule: <b>at each border, test the last value on one side and the first value on the other</b>. Here these are 1 and 2, and 8 and 9.</p>`],
["5. The same mistakes, four better tests", `<table class="trace"><tr><th>broken version</th><th>1</th><th>2</th><th>8</th><th>9</th></tr>
<tr><td>2&lt;t&lt;=8</td><td>ok</td><td>red</td><td>ok</td><td>ok</td></tr><tr><td>2&lt;=t&lt;8</td><td>ok</td><td>ok</td><td>red</td><td>ok</td></tr>
<tr><td>2&lt;=t&lt;=9</td><td>ok</td><td>ok</td><td>ok</td><td>red</td></tr><tr><td>2&lt;=t</td><td>ok</td><td>ok</td><td>ok</td><td>red</td></tr>
<tr><td>t&lt;=8</td><td>red</td><td>ok</td><td>ok</td><td>ok</td></tr></table>
<p>Now every mistake turns a test red. And every test has a job of its own: leave out the 8, and the second mistake gets through again.</p>`],
["6. The code", `<pre><code class="py">CASES = {1: False, 2: True,
         8: True, 9: False}

def failed(f):
    red = []
    for t in CASES:
        if f(t) != CASES[t]:
            red.append(t)
    return red

def is_safe(temp):
    return 2 &lt;= temp &lt;= 8

def broken(temp):
    return 2 &lt;= temp &lt;= 9

before = failed(is_safe)
after = failed(broken)
before, after  # -&gt; ([], [9])</code></pre>
<p>The right answers in <code>CASES</code> come from the label on the medicine, not from the program. If you ask the program for them, your tests only say that it does what it does. In a project, the cases stand in a file such as <code>test_fridge.py</code>, and pytest or unittest does the work of <code>failed</code>.</p>`],
["7. Cost, and what else to ask", `<p>Four tests instead of 61, and they find all five mistakes. Keep the old test at 5 degrees too: if somebody writes <code>temp in (2, 8)</code>, all four border tests are green, and yet the alarm rings at 5. You can use the rule wherever there is a limit: an age, a weight, a discount, the length of a password.</p>
<p>Then ask what else could come in. What if the sensor is broken and sends <code>None</code>? <code>2 &lt;= None</code> raises a TypeError. If your code doesn't catch it, the program stops, and no alarm rings at all. And should it ring when somebody opens the door for a moment? Nobody has said it yet. Such questions find mistakes before the first test has run.</p>`]]},
faq:[
["What does \"arrange, act, assert\" mean?", `<p>These are the three parts of a test, in this order. <b>Arrange</b>: prepare what you need, such as a basket with two books. <b>Act</b>: call the one thing you want to test, for example <code>total(basket)</code>. <b>Assert</b>: compare the result with the right answer. An empty line between the parts makes them easy to see. If a test acts twice, it is often two tests in one. Split it, and the name of the red test already tells you what is broken.</p>`],
["How many tests are enough?", `<p>There is no right number. Ask something else: if I break this line on purpose, does a test turn red? For rules about money, data or safety, the answer should be yes, borders included. A line that only passes a value on hardly needs a test of its own. And let the bugs show you the way: each time you repair one, first write the test that shows it. Then your tests grow where things really go wrong.</p>`],
["My test calls two functions. Is it still a unit test?", `<p>Usually yes. A unit is one piece of behaviour, and it doesn't matter how many functions share the work. If both are your own code and the test takes only a moment, most people call it a unit test. With a real database, the network or another program in it, they call it an integration test. Not every team draws the line in the same place, so in an interview say what you mean. More important than the name: is it quick, and does it show you what is broken?</p>`],
["unittest or pytest: which one should I learn?", `<p>Start with either, the ideas are the same. <code>unittest</code> comes with Python: tests are methods of a class, and you compare with <code>self.assertEqual(a, b)</code>. <code>pytest</code> has to be installed. There, a function called <code>test_…</code> in a file called <code>test_….py</code> is enough, with a plain <code>assert</code> in it, and a red test shows you the values. It also runs tests that were written for unittest. At work, use what the project uses.</p>`],
["Can an AI tool write my tests?", `<p>It can save you typing, and it often thinks of cases that you forgot. But there is a trap: it may see only your code, not what was agreed. If the code says <code>&lt;=</code> where <code>&lt;</code> was meant, the test may expect the wrong answer too, and it is green. So give it the rule in words, and check the expected values yourself. Then break the code on purpose for a moment. Does a test turn red? If not, the important one is still missing.</p>`]],
myth:[
["A test that has always been green is a good test", `Perhaps it can't turn red at all: the <code>assert</code> is missing, it compares a value with itself, or its name doesn't start with <code>test</code>, so it never runs. See every new test fail once: break the code for a moment, or write the test before the repair. Then you know that it can.`],
["If every part passes its tests, the whole program works", `The mistake can sit <b>between</b> the parts. One function gives back the weight in grams, the next one expects kilograms. The tests of both are green, and a parcel of 2 kilograms costs as much as one of 2000. Only a test that runs both together notices it. That is what the second layer of the pyramid is for.`],
["Code that is hard to test needs more mocks", `Usually it needs to be divided. If one function reads a file, calculates and sends a mail, you need two stand-ins to test one calculation. Take the calculation out. A function that gets values and returns a value needs no stand-in at all, and what is left has hardly any logic to test.`],
["An <code>assert</code> inside my function is as good as a test", `It only looks at the values that happen to come along while the program is in use. A test calls the function with values that <b>you</b> choose, the borders for example, and does so before anybody uses it. Besides, Python leaves out every <code>assert</code> when it is started with <code>python -O</code>.`]]});
// ==== swe.debug ====
MORE({id:"swe.debug",
wk:{t:"The player shows 1:61:40. Where does the 61 come from?",
h:`<p>A video player shows how long each film is. A user writes: "One film is 1:61:40 long. But after minute 59 comes the next hour!" This is the code. (<code>:02</code> writes a number with two digits, so 7 becomes 07.)</p>
<pre><code class="py">def clock(seconds):
    h = seconds // 3600
    m = seconds // 60
    s = seconds % 60
    return f"{h}:{m:02}:{s:02}"</code></pre>
<p>There is no error message and no traceback. The program runs, and it is wrong. Where do you start?</p>`,
steps:[
["1. The quick way: repair what you see", `<p>The minutes went over 60, so take 60 off again: <code>if m &gt; 60: m = m - 60</code>. Now this film shows 1:01:40. Done?</p>
<p>No. A film of exactly one hour still shows 1:60:00, and one of two hours shows 2:60:00. You have repaired the number that you saw, not the reason for it. So take the line out again, and start properly.</p>`],
["2. Make it happen again, with a small number", `<p>1 hour, 1 minute and 40 seconds are 3700 seconds, and <code>clock(3700)</code> does give 1:61:40. Good: now you can see the mistake as often as you like. Next, look for a smaller number that goes wrong too. Try the borders, one minute and one hour:</p>
<table class="trace"><tr><th>seconds</th><th>shown</th><th>right</th></tr>
<tr><td>59</td><td>0:00:59</td><td>0:00:59</td></tr><tr><td>60</td><td>0:01:00</td><td>0:01:00</td></tr>
<tr><td>3599</td><td>0:59:59</td><td>0:59:59</td></tr><tr><td>3600</td><td>1:60:00</td><td>1:00:00</td></tr>
<tr><td>3700</td><td>1:61:40</td><td>1:01:40</td></tr></table>
<p>What you tried below one hour is right. From one hour on, it is wrong. You haven't changed a single line yet, and you already have a strong clue: it has to do with the full hour.</p>`],
["3. What to carry along: expected and real", `<p>Take the smallest number that fails: 3600, exactly one hour. Go through the function line by line. For each value, first write down what <b>should</b> come out. Then look at what does. To see it, put <code>print(f"{h=} {m=} {s=}")</code> in front of the <code>return</code>.</p>
<table class="trace"><tr><th>value</th><th>expected</th><th>real</th></tr>
<tr><td>h</td><td>1</td><td>1</td></tr><tr><td>m</td><td>0</td><td>60</td></tr><tr><td>s</td><td>0</td><td>0</td></tr></table>
<p>The hours are right, and so are the seconds. Only <code>m</code> is wrong. So there is one line to think about, not four.</p>`],
["4. One idea, and a test for it", `<p>Where do the 60 minutes come from? <code>seconds // 60</code> counts <b>all</b> the minutes of the film, also those that are already in the hours. That sounds good, but so far it is only an idea. A good idea tells you something that you can check. If this one is true, a film of two hours must show 120 minutes.</p>
<p>You call <code>clock(7200)</code>, and it gives 2:120:00. The idea has passed its test. With any other answer you would need a new idea, and your code would still be as it was.</p>`],
["5. One change, at the cause", `<p>After every full hour, the minutes have to start at 0 again. <code>% 60</code> does that: it takes away all the full hours and keeps the minutes that are left. (Python works from left to right: first <code>// 60</code>, then <code>% 60</code>.)</p>
<pre><code class="py">def clock(seconds):
    h = seconds // 3600
    m = seconds // 60 % 60
    s = seconds % 60
    return f"{h}:{m:02}:{s:02}"

assert clock(59) == "0:00:59"
assert clock(3599) == "0:59:59"
assert clock(3600) == "1:00:00"
assert clock(7200) == "2:00:00"
clock(3700)  # -&gt; '1:01:40'</code></pre>`],
["6. Is it really repaired?", `<p>The last line is the film from the complaint, and it is right now. The <code>assert</code> lines ask the other cases that were wrong, and also two that were right before. A repair must not break what worked. These lines stay in the project as tests: if the mistake ever comes back, one of them turns red.</p>
<p>Then ask where the same mistake could be hiding too. Perhaps somebody has copied the line into the page that shows songs.</p>`],
["7. What did it cost?", `<p>Six numbers tried, three values looked at, one line changed. The first way looked quicker, but the next complaint was already on its way. And with guesses you never know how many more you will need. Here, each step made the place smaller where the mistake could hide: from all films to those of an hour or more, from four lines to one.</p>`]]},
faq:[
["How do I know that I have found the real cause?", `<p>It has to explain everything that you have seen: why it goes wrong here, and also why it goes right there. "The minutes don't start again after a full hour" explains the wrong film, and also why the short films were right. If something is left over, go on looking. Then ask "why?" once more. Say the program crashed because a price was empty. Why was it empty? Because the form allows it. Repair the place where you can stop it from happening again: here that is the form.</p>`],
["Is print enough, or do I need a debugger?", `<p>Both show you values. <code>print</code> is good when you know which value you want to see, or when you want to follow it through many rounds of a loop. A debugger is good when you don't know yet what to look at. Write <code>breakpoint()</code> in front of the line in question, and the program stops there. Then <code>p x</code> shows you x, <code>n</code> runs the next line, and <code>c</code> goes on. Take both out again before you commit.</p>`],
["Step over, step into, step out: what is the difference?", `<p>These are buttons in a debugger, for when the program has stopped at a line. <b>Step over</b> runs the whole line, with every function that it calls, and stops at the next line. <b>Step into</b> goes into the function that the line calls, and stops at its first line. <b>Step out</b> runs the current function to its end. So step over a function that you trust, and into one that you don't. With <code>breakpoint()</code> you type <code>n</code>, <code>s</code> and <code>r</code> instead.</p>`],
["When should I ask somebody for help?", `<p>When you haven't learned anything new for a while, say for half an hour. First write down three things: what should happen, what happens instead (the exact message), and the smallest example that shows it. Often you find the answer while you write. The same text works for a search or an AI tool, but leave out passwords and customer data. And treat every answer as an idea: test it before you build it in.</p>`],
["My code gives a wrong answer in the interview. What do I do?", `<p>Don't change anything yet. Say what you see: this input, this result, and what you expected. Then take a smaller input that fails too, and go through the code line by line, with the values written next to it. When you have found the place, say why it is wrong. Change that one line, and run all your examples again. Interviewers want to see how you search, so a calm search says more about you than a lucky guess.</p>`]],
myth:[
["Twenty red tests mean twenty bugs", `Often it is one. If a function that many others use gives a wrong answer, many tests that need it turn red at once. So don't start with the longest message. Take the smallest test that fails, repair its cause, and run them all again. Most of the others may be green now.`],
["Looking at a program doesn't change it", `Most of the time you won't notice a difference. But a <code>print</code> takes a little time, and a breakpoint stops everything. If the bug depends on which of two things is faster, it can disappear while you look. That is a heisenbug. It helps to let the program note the values in a list, and to read the list afterwards.`],
["The mistake must be in Python, or in the library", `That happens, but seldom. Many people use the library every day. The lines that you wrote this morning have been used by nobody but you. So suspect the newest lines first. If you still think that it is the library, show it in five lines that contain nothing of your own.`],
["Good programmers hardly ever have to debug", `They make mistakes too. But they run their code after every few lines. If it worked five minutes ago, the mistake is most likely in what they have written since, and that is a short search. If you write for two hours before you run it for the first time, you have to search everywhere.`]]});
// ==== swe.agile ====
MORE({id:"swe.agile",
wk:{t:"Four parts, nine weeks of work: what comes first?",
h:`<p>A small museum gets a new website. Today the phone rings all day long, and every part of the website saves calls as soon as it is online. One team builds the parts, one after the other. This is the list, with the numbers that the museum has guessed. ("tour" is a walk through the museum in pictures, and "times" are the opening times.)</p>
<table class="trace"><tr><th>part</th><th>weeks of work</th><th>calls saved per week</th></tr>
<tr><td>tour</td><td>3</td><td>3</td></tr><tr><td>tickets</td><td>4</td><td>80</td></tr>
<tr><td>prices</td><td>1</td><td>10</td></tr><tr><td>times</td><td>1</td><td>40</td></tr></table>
<p>How many calls does the website save in the first 12 weeks?</p>`,
steps:[
["1. The obvious way: everything at once", `<p>The team builds all four parts, and the website opens when the last one is finished. That takes 3 + 4 + 1 + 1 = 9 weeks. From then on it saves 3 + 80 + 10 + 40 = 133 calls a week. Three weeks are left, and that makes 399 calls.</p>
<p>What is wrong with it? The opening times are one week of work. But for nine weeks, people have to phone and ask for them.</p>`],
["2. Put each part online when it is ready", `<p>The same team and the same order, but no part waits for the others any more:</p>
<table class="trace"><tr><th>part</th><th>ready after week</th><th>weeks online</th><th>calls saved</th></tr>
<tr><td>tour</td><td>3</td><td>9</td><td>27</td></tr><tr><td>tickets</td><td>7</td><td>5</td><td>400</td></tr>
<tr><td>prices</td><td>8</td><td>4</td><td>40</td></tr><tr><td>times</td><td>9</td><td>3</td><td>120</td></tr></table>
<p>Together these are 587 calls, not 399, and nobody has worked faster. But it only works because each part is useful on its own: a <b>vertical slice</b>. With "first the whole database, then all the pages", there would be nothing to put online until the end.</p>`],
["3. A better order: two quick rules", `<p>Why does the tour come first? It takes three weeks and saves hardly any calls. So what should come first?</p>
<ul><li><b>The shortest part?</b> Then the tickets come last, and you get 801 calls at best.</li>
<li><b>The part that saves the most?</b> Then the opening times wait behind four weeks of work on the tickets, and you get 989.</li></ul>
<p>Both are better than before. But each rule looks at only one of the two numbers.</p>`],
["4. What to compare: calls per week of work", `<p>While the team builds one part, the phone goes on ringing for all the others. So take two parts and ask what the waiting costs. If the opening times go first, the tickets come one week later: that is 1 × 80 = 80 calls. If the tickets go first, the times come four weeks later: 4 × 40 = 160 calls. So the times go first, although they save fewer calls per week.</p>
<p>You don't have to do this for every pair. It is enough to ask of each part: how many calls does it save for each week that you put into it? For the times that is 40 / 1 = 40, for the tickets 80 / 4 = 20, for the prices 10 / 1 = 10, and for the tour 3 / 3 = 1. The highest number goes first:</p>
<table class="trace"><tr><th>part</th><th>ready after week</th><th>weeks online</th><th>calls saved</th></tr>
<tr><td>times</td><td>1</td><td>11</td><td>440</td></tr><tr><td>tickets</td><td>5</td><td>7</td><td>560</td></tr>
<tr><td>prices</td><td>6</td><td>6</td><td>60</td></tr><tr><td>tour</td><td>9</td><td>3</td><td>9</td></tr></table>
<p>Together: 1069 calls. The four parts can be put in 24 different orders, and none of them saves more.</p>`],
["5. The code", `<p><code>value</code> is the number from step 4, and <code>saved</code> does the sums of the two tables:</p>
<pre><code class="py">backlog = [("tour", 3, 3),
           ("tickets", 4, 80),
           ("prices", 1, 10),
           ("times", 1, 40)]

def saved(parts, end=12):
    week = total = 0
    for name, work, calls in parts:
        week += work
        online = max(0, end - week)
        total += online * calls
    return total

def value(part):
    name, work, calls = part
    return calls / work

best = sorted(backlog, key=value,
              reverse=True)
before = saved(backlog)
after = saved(best)
before, after  # -&gt; (587, 1069)</code></pre>`],
["6. Why the list is sorted again and again", `<p>The numbers 3, 80, 10 and 40 are guesses. After one week, the opening times are online, and the museum can count how many calls are left. Perhaps people now ask for something that nobody had thought of: "Do you have a café?" Then a new part comes in, and the list is sorted again. In a real team this list is the <b>backlog</b>, and the product owner decides its order.</p>
<p>A team that opens everything after nine weeks learns the same thing, but eight weeks later. So small steps don't only save calls early. They also tell you early what to do next.</p>`],
["7. Cost, and cases to test", `<p>Sorting n parts takes O(n log n), and with a list this short you will never notice it. The hard part is to guess the numbers. Test an empty list (0 calls). Test a part that isn't ready before the end: it has to count 0, not less than 0, and <code>max</code> takes care of that.</p>
<p>The rule also has limits. If the time is too short for all the parts, it is a good start, but not always the best order. And if nobody can buy a ticket without seeing the prices, the prices have to come before the tickets, whatever the numbers say.</p>`]]},
faq:[
["Agile, Scrum, Kanban: what is the difference?", `<p><b>Agile</b> is the idea: work in small steps, show the result, learn, adjust. Scrum and Kanban are two ways to do it. <b>Scrum</b> gives you a fixed rhythm, with sprints, roles and meetings. It fits when you can plan the work for the next few weeks. <b>Kanban</b> gives you a board and a limit on what is in progress. It fits when new work comes in all the time, as in support. Many teams mix the two.</p>`],
["What is a story point, and why not hours?", `<p>A story point says how big a story is <b>compared with others</b>, not how long it takes. Guessing hours is hard. Comparing is easier: this story is about twice as big as that one. After a few sprints you see how many points the team finishes in a sprint, and that turns points into time. The numbers mean something only inside one team. If your stories are all about the same size, you can leave the points out and count stories.</p>`],
["Acceptance criteria and definition of done: isn't that the same?", `<p>No. <b>Acceptance criteria</b> belong to one story and say what it has to do: "The newest order comes first." The <b>definition of done</b> is one list for all stories, for example: the code is reviewed, the tests are green, the help page is updated. A story is finished when both are true. Without the second list, "done" means something different to everybody, and the forgotten rest turns up weeks later.</p>`],
["What happens if a story isn't finished when the sprint ends?", `<p>The sprint still ends on its day. The story goes back to the backlog, and the product owner decides if it is still the most important thing. It doesn't count for this sprint, not even as a half: an unfinished feature helps nobody. In the retrospective, ask why. Was it too big? Was somebody waiting for an answer? If it happens in every sprint, take on less, and cut the stories smaller.</p>`],
["I've never worked in an agile team. What do I say in the interview?", `<p>Say it openly. Then tell them about a time when you worked in small steps: a school project or a program of your own that you showed to somebody early, and then changed because of the answer. That is the heart of it. Learn what the words sprint, backlog and retrospective mean, so that you understand the questions. But don't invent experience. The next question may well be about the details.</p>`]],
myth:[
["Agile means no plan and no documents", `Agile teams plan more often, not less: before every sprint, and a little every day. They only leave out the details of month nine, because those will probably change. And they write down what somebody will need later: how to start the system, and why a decision was made. What falls away is paper that nobody reads.`],
["Sprint means: run as fast as you can", `The word is misleading. A sprint is only a fixed length of time, for example two weeks. The team takes on what it can finish at a pace that it could keep up all year. If you really race from sprint to sprint, you get tired and make mistakes, and the mistakes come back as extra work.`],
["With agile, the customer can change everything at any time", `The backlog, yes. But what the team has taken into the running sprint should stay as calm as possible, or nothing gets finished. So a new wish usually waits for the next sprint, and that is a few weeks at most. If it can't wait, the product owner and the team decide together what drops out for it.`],
["Agile is always the best way to work", `It pays when you don't know yet what people need, or when you do something for the first time. If the goal is clear and a change would be very expensive, as with a bridge, you need much more planning before you start. Even then it is a good idea to try out a model early.`]]});
