// Software engineering practice, in the lesson layout: the opening problem (hook), objectives, level names,
// common mistakes, Test yourself (multiple choice, output and code questions), the Learn exercise, summary,
// glossary, extra interview questions, and the best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Missing Semester": { w: "MIT's 'The Missing Semester of Your CS Education', taught by MIT PhD students (Anish Athalye, Jon Gjengset, Jose Javier Gonzalez Ortiz) to cover the shell, editors, git and debugging that CS courses skip.",
    l: [["The Missing Semester (course site)", "https://missing.csail.mit.edu/", "lecture notes and exercises for every video"]] },
  "GitButler": { w: "the channel of GitButler, co-founded by Scott Chacon, a GitHub co-founder and author of the free Pro Git book.",
    l: [["Pro Git (free book)", "https://git-scm.com/book/en/v2", "the standard Git reference, by Scott Chacon and Ben Straub"]] },
  "CodeAesthetic": { w: "a widely recommended channel of short, carefully animated videos about readable code: nesting, naming, comments, abstraction.",
    l: [["CodeAesthetic on YouTube", "https://www.youtube.com/@CodeAesthetic", "each video takes one habit of readable code"]] },
  "PyCon 2014": { w: "the PyCon US 2014 recordings; the talk used here is by Ned Batchelder, maintainer of coverage.py and a long-time Python educator.",
    l: [["Getting Started Testing (Ned Batchelder's text)", "https://nedbatchelder.com/text/test0", "the full talk as an article with code"]] },
  "DevTernity Conference": { w: "a software-craft conference channel; the talk used here is by Ian Cooper, a long-standing TDD practitioner and conference speaker.",
    l: [["DevTernity on YouTube", "https://www.youtube.com/@DevTernity", "talks on software design, testing and architecture"]] },
  "Confreaks": { w: "the long-running recorder of developer conferences; the talk used here is Derek Prior's RailsConf talk on code-review culture, from his work at thoughtbot.",
    l: [["Confreaks on YouTube", "https://www.youtube.com/@Confreaks", "RailsConf, RubyConf and other conference talks"]] },
  "Henrik Kniberg": { w: "an agile coach (Spotify, Lego, Mojang) and author of 'Scrum and XP from the Trenches', whose short animated explainers are used in agile training worldwide.",
    l: [["Scrum and XP from the Trenches (free book)", "https://www.infoq.com/minibooks/scrum-xp-from-the-trenches-2/", "how a real team runs Scrum"]] }
});
{
MORE({id:"swe.cli",
hook:{s:`<p>The site was slow last night. You have a 2 GB access log and one question: which pages returned the most <code>500</code> errors? Opening the file in an editor freezes your laptop. A colleague types one line, <code>grep '" 500 ' access.log | cut -d' ' -f7 | sort | uniq -c | sort -rn | head -5</code>, and has the answer in three seconds.</p>`,
 q:`How can a chain of tiny programs beat a big application at this, and what is actually flowing between them?`,
 a:`small programs read standard input and write standard output, so pipes chain them into tools you build on the spot. You'll learn files and navigation, pipes and redirection (including stderr and exit codes), environment variables and PATH, and virtual environments for Python.`},
obj:["Navigate and manipulate files from the shell (pwd, ls, cd, cp, mv, rm, find, grep)","Compose commands with pipes and redirection, and use exit codes with && and ||","Explain environment variables and PATH, and why each Python project gets its own virtual environment"],
pit:["Writing <code>cmd 2&gt;&amp;1 &gt; out.log</code> and expecting errors in the file: redirections apply left to right, so stderr was pointed at the terminal before stdout moved. Use <code>cmd &gt; out.log 2&gt;&amp;1</code>.","Using <code>uniq</code> without <code>sort</code>: it only collapses <i>adjacent</i> duplicates.","Installing packages into the system Python with <code>sudo pip</code>: projects then fight over versions; use a virtual environment per project.","Ignoring exit codes: a script that carries on after a failed step does damage; use <code>&amp;&amp;</code>, check <code>$?</code>, or <code>set -euo pipefail</code> in bash scripts."],
mcq:[["What does <code>python app.py &gt; out.log 2&gt;&amp;1</code> do?",["Sends stdout to out.log and stderr to the terminal","Sends both stdout and stderr to out.log","Appends to out.log instead of overwriting","Runs the program in the background"],1,"<code>&gt; out.log</code> points stdout (file descriptor 1) at the file; then <code>2&gt;&amp;1</code> makes stderr (fd 2) a copy of fd 1, so both go to the file. <code>&gt;&gt;</code> appends; <code>&amp;</code> backgrounds."],
 ["After <code>source .venv/bin/activate</code>, typing <code>python</code> runs the project's interpreter. Why?",["<code>activate</code> points <code>/usr/bin/python</code> at the project's interpreter","<code>activate</code> puts <code>.venv/bin</code> first in the shell's PATH","<code>activate</code> copies the packages into the system Python"],1,"The shell looks up a command by scanning the directories in PATH in order. Activation just prepends <code>.venv/bin</code>; deactivating restores the old PATH. Nothing system-wide is changed."],
 ["A script runs <code>make test &amp;&amp; make deploy</code>. The tests fail with exit code 2. What happens?",["Deploy runs, because only exit code 1 means failure","Deploy is skipped, because the left side failed","Deploy runs, because <code>&amp;&amp;</code> starts both commands"],1,"Exit code 0 means success; anything else is failure. <code>a &amp;&amp; b</code> runs b only if a succeeded; <code>a || b</code> runs b only if a failed."],
 {k:"out",q:"What does this print? (It models how the shell finds a command.)",code:R`PATH = "/home/me/.venv/bin:/usr/local/bin:/usr/bin"
installed = {"/usr/bin": ["python3", "ls"],
             "/home/me/.venv/bin": ["python3", "pip"],
             "/usr/local/bin": ["node"]}

def which(cmd):
    for d in PATH.split(":"):
        if cmd in installed.get(d, []):
            return d + "/" + cmd
    return None

print(which("python3"), which("ls"), which("ruby"))`,a:"/home/me/.venv/bin/python3 /usr/bin/ls None",why:"The first directory in PATH that has the command wins, so the venv's python3 shadows the system one. A command in no PATH directory is \"command not found\"."},
 {k:"out",q:"What does this print? (It models <code>uniq -c</code> without <code>sort</code>.)",code:R`lines = ["b", "a", "b", "b", "a"]
out = []
for line in lines:
    if out and out[-1][1] == line:
        out[-1][0] += 1
    else:
        out.append([1, line])
print(len(out), out[2])`,a:"4 [2, 'b']",why:"uniq only merges a line with the one right before it. Without sorting first, the two runs of <code>a</code> and <code>b</code> stay separate: 4 groups, the third being the run of two b's. That's why it's always <code>sort | uniq -c</code>."},
 {k:"val",q:"This models <code>run_tests &amp;&amp; deploy || alert</code>. How many commands run in total?",code:R`ran = []
def cmd(name, code):
    ran.append(name)
    return code

status = cmd("run_tests", 1)
if status == 0:
    status = cmd("deploy", 0)
if status != 0:
    status = cmd("alert", 0)

n = len(ran)`,a:"2",ev:"n",why:"The tests fail (exit 1), so && skips deploy; the status is still non-zero, so || runs alert. Two commands ran: run_tests and alert."},
 {k:"pick",q:"Which line would make this pipeline's count wrong?",code:R`# count distinct IPs that got a 404
cat access.log \
  | grep ' 404 ' \
  | cut -d' ' -f1 \
  | uniq \
  | wc -l`,o:["line 2","line 3","line 4","line 5","line 6"],a:3,why:"<code>uniq</code> without <code>sort</code> only removes adjacent repeats, so an IP that appears twice with other IPs in between is counted twice. Use <code>sort -u</code> (or <code>sort | uniq</code>)."}],
sum:`<p>The shell's power comes from small programs that read <b>standard input</b>, write <b>standard output</b>, report problems on <b>standard error</b> and finish with an <b>exit code</b> (0 = success). Pipes (<code>|</code>) connect one program's stdout to the next one's stdin; redirection (<code>&gt;</code>, <code>&gt;&gt;</code>, <code>2&gt;&amp;1</code>) sends streams to files; <code>&amp;&amp;</code> and <code>||</code> chain commands on success or failure. With grep, cut, sort, uniq, head and wc you can answer most log questions in one line.</p><p>The <b>environment</b> configures every program you start: <code>PATH</code> is the ordered list of directories searched for commands. Activating a Python <b>virtual environment</b> puts its own directory at the front of that list, and that is what makes it work. One venv per project, with pinned dependencies, keeps projects from breaking each other.</p>`,
gl:[["stdin / stdout / stderr","The three standard streams every process starts with: file descriptors 0, 1 and 2."],["pipe","<code>a | b</code>: a's stdout becomes b's stdin; both run at the same time."],["redirection","Sending a stream to or from a file: <code>&gt;</code> overwrite, <code>&gt;&gt;</code> append, <code>&lt;</code> read, <code>2&gt;&amp;1</code> merge stderr into stdout."],["exit code","The number a process returns when it ends; 0 means success, anything else failure."],["environment variable","A name=value setting inherited by child processes, such as PATH or HOME."],["PATH","The ordered list of directories the shell searches to find a command."],["virtual environment","A per-project folder with its own interpreter link and installed packages, activated by putting its bin/ first in PATH."]],
q:[{q:"How would you find the 5 most common error messages in a large log file from the command line?",a:`<p>Filter, extract, count, rank: <code>grep ERROR app.log | cut -d' ' -f4- | sort | uniq -c | sort -rn | head -5</code>. grep keeps error lines, cut keeps the message part, sort brings identical lines together so uniq -c can count them, sort -rn ranks by count, head keeps the top five. Mention that it works on files far larger than memory: grep, cut and uniq read one line after the other, and sort writes sorted pieces to temporary files and merges them. When the parsing gets more complex, <code>awk</code> or a short Python script is the next step.</p>`}],
exr:"xi1",
vbest:{y:"Z56Jmr9Z34Q",t:"Lecture 1: Course Overview + The Shell (2020)",c:"Missing Semester",m:"48:17"},
vmore:[["The Shell: lecture notes and exercises","https://missing.csail.mit.edu/2020/course-shell/","the written version of the lecture"],["Command-line Environment: notes","https://missing.csail.mit.edu/2020/command-line/","job control, dotfiles, aliases and remote machines"],["Lecture 2: Command-line Environment (video)","https://www.youtube.com/watch?v=ccBGsPedE9Q","the follow-up lecture"]]});

MORE({id:"swe.git",
hook:{s:`<p>Two of you edit <code>checkout.py</code> on the same afternoon. You push first. Your teammate's push is rejected, they run <code>git pull</code>, and the file now contains lines like <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code>. Meanwhile someone else asks: "what did this file look like before Tuesday's release?" Git answers that in one command.</p>`,
 q:`What does git actually store so it can rebuild any old version and combine two people's changes?`,
 a:`git stores snapshots, not diffs: content-addressed blobs and trees, commits that point to their parents, and branches that are just movable labels. You'll learn the three areas (working tree, staging area, repository), the daily flow, and how merges and conflicts happen.`},
obj:["Describe git's object model: blobs, trees, commits named by the hash of their content, and branches as pointers","Use the working tree → staging area → commit flow, and branches with pull requests","Explain how a three-way merge works and resolve a merge conflict"],
pit:["Thinking a branch is a copy of the code: it's a 41-byte file holding one commit id; creating one is instant.","Running <code>git add .</code> without looking: secrets, build output and debug prints end up committed. Use <code>git status</code>, <code>git diff --staged</code> and a .gitignore.","Committing a conflict without removing the markers, or resolving it by blindly taking one side.","Giant commits with messages like \"fix stuff\": they can't be reviewed, reverted or bisected."],
mcq:[["What is a git branch, physically?",["A folder with a full copy of the project's files","A small file that holds the id of one commit","A list of the changes made since it left main"],1,"Branches are just names for commits. <code>.git/refs/heads/main</code> contains a commit hash; committing on a branch moves that pointer to the new commit. HEAD says which branch you're on."],
 ["You edited <code>a.py</code> and <code>b.py</code> but only ran <code>git add a.py</code>. What does <code>git commit</code> record?",["The changes in both files, as both were edited","The change in <code>a.py</code>, but not the one in <code>b.py</code>","Nothing yet: it asks you to add <code>b.py</code> as well"],1,"A commit snapshots the staging area (the index), not the working tree, so the change in b.py stays uncommitted. That's how you split work into focused commits."],
 ["Since two branches split, each changed the same file, but in places far apart. What does a merge do?",["Reports a conflict, because both changed the same file","Puts both changes into the file without a conflict","Keeps the version with the newer commit"],1,"Git compares each side with the merge base, the commit where they split. A line that only one side changed takes that change. You get a conflict where both sides changed the same lines in different ways, or lines right next to each other."],
 {k:"out",q:"What does this print?",code:R`import hashlib

def blob_id(data):
    header = b"blob " + str(len(data)).encode() + b"\0"
    return hashlib.sha1(header + data).hexdigest()

a = blob_id(b"print('hi')\n")
b = blob_id(b"print('hi')\n")
c = blob_id(b"print('hi') \n")
print(a == b, a == c, len(a))`,a:"True False 40",why:"Objects are named by the SHA-1 of their content (with a small header). Same bytes → same id, so identical files are stored once; a single extra space gives a completely different id. A SHA-1 hex digest has 40 characters."},
 {k:"out",q:"What does this print? (Each commit stores its parent.)",code:R`commits = {
    "c3": {"msg": "Add tests", "parent": "c2"},
    "c2": {"msg": "Fix bug", "parent": "c1"},
    "c1": {"msg": "Initial", "parent": None},
}
branches = {"main": "c3", "old": "c2"}

cid, log = branches["old"], []
while cid:
    log.append(commits[cid]["msg"])
    cid = commits[cid]["parent"]
print(log)`,a:"['Fix bug', 'Initial']",why:"<code>git log</code> starts at the commit a branch points to and follows parent links back. Branch <code>old</code> points at c2, so it never sees c3."},
 {k:"val",q:"Line by line three-way merge. How many conflicts are there?",code:R`base   = ["a=1", "b=2", "c=3", "d=4"]
ours   = ["a=1", "b=5", "c=3", "d=9"]
theirs = ["a=7", "b=2", "c=3", "d=8"]

conflicts = 0
for b, o, t in zip(base, ours, theirs):
    if o != t and o != b and t != b:
        conflicts += 1`,a:"1",ev:"conflicts",why:"Line a: only theirs changed → take theirs. Line b: only ours changed → take ours. Line c: unchanged. Line d: both changed it differently → conflict. Only the last line conflicts."},
 {k:"pick",q:"A teammate resolved a conflict and committed this file. Which line shows the resolution went wrong?",code:R`def price(item):
    total = item.base
<<<<<<< HEAD
    total *= 1.2
=======
    total *= 1.25
>>>>>>> feature
    return total`,o:["line 2","line 3","line 4","line 7","line 8"],a:1,why:"The conflict markers (<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>, <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>) are still there, starting at line 3: the file won't even run. Resolving means editing to the intended code, deleting the markers, then <code>git add</code> and commit."}],
sum:`<p>Git is a content-addressed store of <b>snapshots</b>. File contents are <b>blobs</b>, directories are <b>trees</b>, and a <b>commit</b> records a tree, its parent commit(s), the author and a message; each object is named by the hash of its content, so history can't change silently. A <b>branch</b> is a movable pointer to a commit, and <b>HEAD</b> says which branch you're on.</p><p>The daily flow moves changes from the <b>working tree</b> to the <b>staging area</b> (<code>git add -p</code>) into a commit, on a feature branch that becomes a pull request. Merging compares both sides with their common ancestor: one-sided changes combine automatically, and lines changed differently on both sides become conflicts that you resolve by editing, testing and committing. Small commits with messages that explain <i>why</i> make all of this easier.</p>`,
gl:[["blob","A git object holding one file's contents, named by its hash."],["tree","A git object listing names, modes and the blobs or trees inside one directory."],["commit","A snapshot: a tree, parent commit(s), author, date and message."],["branch","A movable name pointing at a commit."],["HEAD","A reference to the branch (or commit) you currently have checked out."],["staging area (index)","The snapshot being prepared for the next commit."],["merge base","The most recent common ancestor of two branches, used for three-way merges."],["merge conflict","A spot both sides changed differently; git stops and asks you to resolve it."]],
q:[{q:"What happens, step by step, when you run git commit?",a:`<p>Git takes the staging area (index). The contents of the staged files are stored already: <code>git add</code> wrote a <b>blob</b> for each one that was new. Commit writes <b>tree</b> objects for the directories, then a <b>commit</b> object pointing to the root tree, the current HEAD commit as parent, author, committer and message. Every object is named by the hash of its content. Finally it moves the current branch pointer to the new commit. Nothing is sent anywhere: push is a separate step.</p>`}],
exr:"xi2",
vbest:{y:"2sjqTHE0zok",t:"Lecture 6: Version Control (git) (2020)",c:"Missing Semester",m:"1:25:00"},
vmore:[["Version Control (Git): lecture notes","https://missing.csail.mit.edu/2020/version-control/","git's data model, explained bottom-up, with exercises"],["Pro Git, chapter 10: Git Internals","https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain","how blobs, trees and commits are stored on disk"]]});

MORE({id:"swe.gitadv",
hook:{s:`<p>Production broke sometime in the last 300 commits. Nobody knows which change did it, and reading 300 diffs would take a day. Meanwhile your feature branch has 14 commits called "wip", "fix", "fix again", and the reviewer has asked you to tidy it before merging, without losing anything.</p>`,
 q:`How do you find one bad commit among hundreds in a few minutes, and reshape history safely?`,
 a:`bisect binary-searches history, about log₂(300) ≈ 9 tests, and rebase rewrites your own commits (squash, reword, reorder) while the reflog keeps everything recoverable. You'll learn merge vs rebase, interactive rebase, cherry-pick, bisect, reflog and safe force-pushing.`},
obj:["Compare merge and rebase, including fast-forward merges and the rule about shared history","Use interactive rebase, cherry-pick and reflog to shape and recover history","Find a regression with git bisect and estimate how many steps it takes"],
pit:["Rebasing a branch others have already pulled: their copies now diverge from the rewritten one. Only rewrite history nobody else has.","Using <code>git push --force</code>: it can silently overwrite a teammate's new commits. <code>--force-with-lease</code> refuses if the remote moved.","Panicking after a bad reset or rebase: the old commits are still in the <b>reflog</b> for weeks.","Bisecting with a flaky test: one wrong good/bad answer sends the search to the wrong half."],
mcq:[["<code>main</code> hasn't moved since you branched. You run <code>git merge feature</code> on main. What happens by default?",["Git creates a merge commit with two parents on main","Git moves main's pointer to feature's last commit","Git copies feature's commits onto main with new ids"],1,"This is a fast-forward: main is an ancestor of feature, so there is nothing to combine. <code>--no-ff</code> forces a merge commit if you want one. Copying commits with new ids is what a rebase does."],
 ["Why is rebasing a shared branch dangerous?",["The old commits are deleted at once and can't be restored","The commits get new ids, so others' copies no longer match","The branch is locked for everyone until the rebase is done"],1,"Rebase replays your changes as new commits (new parents → new hashes). People who built on the old commits get duplicates and conflicts. Rebase your own unpublished work freely. Your old commits stay in the reflog for weeks."],
 ["You need a hotfix commit from <code>main</code> on the <code>release-2.3</code> branch without merging everything else. Which command?",["<code>git merge --squash &lt;commit&gt;</code>","<code>git cherry-pick &lt;commit&gt;</code>","<code>git revert &lt;commit&gt;</code>"],1,"<code>cherry-pick</code> applies the changes of one commit as a new commit on your current branch. <code>revert</code> creates a commit that undoes one, and <code>merge --squash</code> would bring in everything on main up to that commit."],
 {k:"out",q:"What does this print? (Bisect over 100 commits; commit 0 is good, 99 is bad.)",code:R`FIRST_BAD = 37
lo, hi, tests = 0, 99, 0
while hi - lo > 1:
    mid = (lo + hi) // 2
    tests += 1
    if mid >= FIRST_BAD:
        hi = mid
    else:
        lo = mid
print(hi, tests)`,a:"37 6",why:"Each test halves the range of suspects, so at most ⌈log₂ 99⌉ = 7 tests are needed; here 6 were enough. This is exactly what <code>git bisect</code> does, with you (or <code>git bisect run</code>) answering good or bad."},
 {k:"out",q:"What does this print? (An interactive rebase plan.)",code:R`msgs = {"a1": "Add form", "b2": "typo", "c3": "Validate", "d4": "WIP"}
plan = [("pick", "a1"), ("fixup", "b2"), ("pick", "c3"), ("drop", "d4")]

out = []
for cmd, sha in plan:
    if cmd == "pick":
        out.append(msgs[sha])
    elif cmd == "fixup":
        pass   # changes join the previous commit, message discarded
print(out)`,a:"['Add form', 'Validate']",why:"fixup melts b2's changes into a1 and keeps a1's message; drop removes d4 entirely. Four messy commits become two clean ones."},
 {k:"val",q:"About how many test runs does <code>git bisect</code> need to search 1,000 commits? (the value of <code>steps</code>)",code:R`import math
steps = math.ceil(math.log2(1000))`,a:"10",ev:"steps",why:"Binary search needs ⌈log₂ n⌉ steps: 2¹⁰ = 1024 ≥ 1000. Even 1,000,000 commits need only 20."},
 {k:"pick",q:"You ran this by mistake and lost 3 commits. Which command helps you get them back?",code:R`git reset --hard HEAD~3
# options:
git reflog
git revert HEAD
git stash pop
git clean -fd`,o:["git reflog","git revert HEAD","git stash pop","git clean -fd"],a:0,why:"The reflog records every position HEAD has been. Find the entry before the reset and run <code>git reset --hard HEAD@{1}</code> (or branch from that commit)."}],
sum:`<p><b>Merge</b> joins two lines of history with a merge commit (or a fast-forward when one side hasn't moved) and preserves exactly what happened. <b>Rebase</b> replays your commits on top of another branch as new commits, giving a linear history; never rebase commits others already have. <b>Interactive rebase</b> (pick, reword, squash, fixup, drop) cleans a branch before review; <b>cherry-pick</b> copies one commit elsewhere; <code>--force-with-lease</code> is the safe way to push rewritten history.</p><p><b>bisect</b> turns "it broke sometime" into a binary search: about log₂(n) tests, automated with <code>git bisect run</code>. And the <b>reflog</b> is the safety net: almost nothing in git is truly lost for weeks after a reset or rebase gone wrong.</p>`,
gl:[["fast-forward","A merge where the target branch just moves its pointer forward because it has no commits of its own."],["rebase","Replaying commits onto a new base, creating new commits with new ids."],["interactive rebase","git rebase -i: edit a list of commits (pick, reword, squash, fixup, drop) before replaying them."],["cherry-pick","Applying the change of one commit as a new commit on the current branch."],["bisect","A binary search over history for the first commit where a test fails."],["reflog","A local log of every position HEAD and branches have pointed to."],["--force-with-lease","A force push that refuses if the remote branch moved since you last fetched it."]],
q:[{q:"Your feature branch is 30 commits behind main. Merge main into it, or rebase it onto main?",a:`<p>If the branch is only yours, <b>rebase</b>: <code>git fetch && git rebase origin/main</code> gives a clean, linear history that's easy to review and bisect, and you push with <code>--force-with-lease</code>. If others share the branch, <b>merge</b> main in, because rebasing would rewrite commits they have. Many teams then squash-merge or rebase-merge the PR into main. Either way, run the tests after integrating; resolve conflicts once rather than repeatedly (<code>git rerere</code> helps).</p>`},
 {q:"How do you undo a commit that's already been pushed to main?",a:`<p>Use <code>git revert &lt;sha&gt;</code>: it creates a new commit that applies the inverse change, so shared history isn't rewritten and everyone just pulls the fix. Don't <code>reset</code> and force-push main. For a merge commit, <code>git revert -m 1 &lt;merge&gt;</code> chooses which parent to keep. If the commit leaked a secret, reverting isn't enough: rotate the secret.</p>`}],
exr:"xi3",
vbest:{y:"aolI_Rz0ZqY",t:"So You Think You Know Git - FOSDEM 2024",c:"GitButler",m:"47:00"},
vmore:[["So You Think You Know Git, Part 2 (video)","https://www.youtube.com/watch?v=Md44rcw13k4","the follow-up talk with more advanced tips"],["Git tips and tricks (GitButler blog)","https://blog.gitbutler.com/git-tips-and-tricks/","the talk's tips written up with commands"],["Pro Git, 7.6: Rewriting History","https://git-scm.com/book/en/v2/Git-Tools-Rewriting-History","interactive rebase, squash and split, step by step"]]});

MORE({id:"swe.clean",
hook:{s:`<p>A function called <code>proc(o, f)</code> is 60 lines long, nested six levels deep, and multiplies by <code>0.9</code> in two places. A customer reports a wrong total. You find the bug in an hour, fix one of the two <code>0.9</code>s, and a week later the other one causes the same bug again.</p>`,
 q:`What makes code easy to read and change, and which habits would have prevented this?`,
 a:`clean code is about the next reader: names that say what things mean, small functions at one level of detail, guard clauses instead of nesting, named constants, and logic kept in one place. You'll learn the habits, the smells that signal trouble, and when <i>not</i> to abstract.`},
obj:["Choose intention-revealing names and replace magic numbers with named constants","Flatten nested code with guard clauses and split functions that do more than one thing","Recognise when duplication should be removed (rule of three) and when a comment is a smell"],
pit:["Abstracting after the first repetition: a wrong abstraction is worse than duplication. Wait until the pattern is clear (rule of three).","Comments that restate the code (<code># add 1 to i</code>) instead of explaining why: they rot as the code changes.","Boolean flag arguments (<code>render(page, True)</code>): the call site is unreadable; split into two functions or use a keyword.","Clever one-liners that save lines but cost the reader minutes."],
mcq:[["Which name is best for a variable holding the number of days until a trial ends?",["<code>total_trial_period_days</code>","<code>days</code>","<code>days_until_trial_ends</code>","<code>int_days_value</code>"],2,"A good name says what the value <i>means</i>, so the reader needs no comment. <code>total_trial_period_days</code> sounds like the length of the whole trial, and <code>days</code> could be anything. Type prefixes like <code>int</code> add noise and lie when the type changes."],
 ["When is a comment most valuable?",["When it says in plain words what the next line does","When it gives a reason the code can't show","When it records who changed the line and when"],1,"Code shows <i>what</i> and <i>how</i>; it can't show <i>why</i> you chose this odd approach (\"the API returns cents, not euros\"). If a comment is needed to explain what, rename or extract instead."],
 ["You've written the same 4 lines twice. What does the rule of three suggest?",["Extract a function now, so there's only one copy","Leave both for now, and extract if a third appears","Extract a function once a block has three lines"],1,"Two copies may only look alike; abstracting too early often produces a function full of flags. With three real uses you can see what actually varies."],
 {k:"out",q:"What does this print?",code:R`MEMBER_DISCOUNT = 0.10
FREE_SHIPPING_OVER = 50
SHIPPING_FEE = 5

def total(subtotal, is_member):
    if is_member:
        subtotal -= subtotal * MEMBER_DISCOUNT
    if subtotal > FREE_SHIPPING_OVER:
        return round(subtotal, 2)
    return round(subtotal + SHIPPING_FEE, 2)

print(total(60, False), total(50, True), total(55, True))`,a:"60 50.0 54.5",why:"60 is over the threshold, so there is no shipping (and it stays the int 60). A member's 50 becomes 45.0, which is not over 50, so shipping is added: 50.0. A member's 55 becomes 49.5, also not over 50: 54.5. Named constants make each rule readable and changeable in one place."},
 {k:"out",q:"What does this print?",code:R`def grade(score):
    if score is None:
        return "missing"
    if score < 0 or score > 100:
        return "invalid"
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    return "C"

print([grade(s) for s in [95, 75, None, 101, 40]])`,a:"['A', 'B', 'missing', 'invalid', 'C']",why:"Guard clauses deal with the odd cases first and return early, so the main logic reads top to bottom with no nesting. 75 hits <code>&gt;= 75</code> exactly."},
 {k:"pick",q:"Which line has the magic number that should become a named constant?",code:R`def late_fee(days_late, daily_rate):
    if days_late <= 0:
        return 0
    fee = days_late * daily_rate
    return min(fee, 25)`,o:["line 2","line 3","line 4","line 5"],a:3,why:"<code>25</code> is a business rule (the maximum fee) hidden as a bare number. <code>MAX_LATE_FEE = 25</code> names it and gives it one place to change. The 0s are not magic: they mean \"none\"."},
 {k:"val",q:"How many levels of indentation deep is the innermost <code>return</code> (count the function body as level 1)?",code:R`def ship(order):
    if order:
        if order.paid:
            if order.address:
                return "shipped"
    return "blocked"`,a:"4",why:"def body = 1, inside <code>if order</code> = 2, inside <code>if order.paid</code> = 3, inside <code>if order.address</code> = 4. Inverting the conditions into guard clauses (<code>if not order: return \"blocked\"</code>…) brings the happy path back to level 1."}],
sum:`<p>Code is read far more than it's written, so clean code optimises for the next reader. Use <b>intention-revealing names</b>; replace <b>magic numbers</b> with named constants; keep <b>functions small</b> and at one level of abstraction; prefer <b>guard clauses</b> (early returns) to deep nesting; avoid flag arguments; keep side effects visible; and let a formatter and linter settle style automatically.</p><p>Judgement matters as much as rules: remove duplication when a rule lives in two places (the "fix one copy, forget the other" bug), but don't abstract after a single repetition. Comments should explain <i>why</i>; if one is needed to explain <i>what</i>, improve the code instead.</p>`,
gl:[["guard clause","An early return that handles an edge case first, so the main path isn't nested."],["magic number","An unexplained literal in code; replace it with a named constant."],["DRY","Don't Repeat Yourself: every piece of knowledge should have one authoritative place."],["rule of three","Wait for a third repetition before extracting an abstraction."],["code smell","A surface sign (long function, flag argument, duplication) that often points to a deeper design problem."],["flag argument","A boolean parameter that switches a function between two behaviours."],["single level of abstraction","A function's lines should all be at the same level of detail."]],
q:[{q:"How do you keep code readable in a team with different habits?",a:`<p>Automate what can be automated: a formatter (black or ruff format) and linter in pre-commit and CI end style debates. Agree on a short written guide for the rest (naming, error handling, module layout). Use code review to discuss substance, with examples rather than rules. Keep functions small and well named so the code explains itself, and leave code a little cleaner each time you touch it (the boy-scout rule) instead of big clean-up projects.</p>`},
 {q:"Is duplicated code always bad?",a:`<p>No. Duplication of <i>knowledge</i> is bad: if a business rule (tax rate, discount logic) lives in two places, they will drift apart. But two pieces of code that merely look alike may change for different reasons; forcing them into one function couples them and grows flags. Use the rule of three, and prefer duplication over the wrong abstraction (Sandi Metz). Tests can be more repetitive than production code for the sake of clarity.</p>`}],
exr:"xi4",
vbest:{y:"CFRhGnuXG-4",t:"Why You Shouldn't Nest Your Code",c:"CodeAesthetic",m:"8:30"},
vmore:[["Don't Write Comments (video)","https://www.youtube.com/watch?v=Bf7vDBBOBUA","when to replace a comment with a better name or function"]]});

MORE({id:"swe.testing",
hook:{s:`<p>A one-line change to the discount code passes review and ships on Friday. On Monday, finance notices that every order since then was charged tax twice. There were 200 tests in the repository, all green: they checked that functions were <i>called</i>, not that totals were <i>right</i>.</p>`,
 q:`What makes a test suite actually catch bugs, and how do you test code that talks to a payment API or a database?`,
 a:`good tests check behaviour through public interfaces, are fast and deterministic, and use test doubles only at the boundaries. You'll learn the test pyramid, arrange-act-assert, stubs, mocks and fakes, edge cases, coverage's limits, and property-based testing.`},
obj:["Explain the test pyramid and what unit, integration and end-to-end tests are each for","Write behaviour-focused tests (arrange-act-assert) that cover edge cases and failure paths","Choose between stubs, mocks and fakes, and explain what coverage and property-based tests tell you"],
pit:["Testing implementation details (private methods, exact call sequences): every refactor breaks the tests while real bugs slip through.","Mocking everything, including your own code: the tests then only prove that the mocks agree with each other.","Treating 100% coverage as proof: coverage shows which lines ran, not that any assertion checked the result.","Flaky tests that depend on time, randomness, order or the network: people learn to ignore red builds."],
mcq:[["In the test pyramid, which tests should you have the most of?",["End-to-end tests through the UI","Integration tests with real databases","Fast unit tests"],2,"Unit tests are fast, precise and cheap, so they form the wide base. Integration tests check that parts fit; a few end-to-end tests check the critical journeys. Inverting the pyramid gives a slow, flaky suite."],
 ["Your checkout service calls a payment gateway. In a unit test, what should you do with the gateway?",["Call its sandbox, so that the test uses real answers","Replace it with a test double that you control","Call the real one, but with a very small amount"],1,"External services are slow, flaky and cost money. Replace them at the boundary with a double you control, and verify the real integration separately with a few contract or sandbox tests."],
 ["What's the difference between a <b>fake</b> and a <b>mock</b>?",["A fake returns fixed answers, a mock works like the original","A fake really works in a simple way, a mock records the calls","A fake is for unit tests, a mock is for end-to-end tests"],1,"Stubs return canned answers; fakes really work, just simply (an in-memory repository); mocks record calls, so the test can verify that they happened. Prefer checking state (with fakes) over checking calls (with mocks) where you can."],
 {k:"out",q:"What does this print?",code:R`def is_leap(y):
    return y % 4 == 0 and y % 100 != 0   # bug: forgot the 400 rule

tests = {2024: True, 2023: False, 1900: False}
print(all(is_leap(y) == want for y, want in tests.items()))
tests[2000] = True
print(all(is_leap(y) == want for y, want in tests.items()))`,a:"True\nFalse",why:"The first three cases all pass despite the bug: the suite was missing the edge case. Adding 2000 (divisible by 400) exposes it. Good tests deliberately probe each rule's boundary."},
 {k:"out",q:"What does this print? (A tiny hand-written mock.)",code:R`class MockMailer:
    def __init__(self): self.sent = []
    def send(self, to, body): self.sent.append(to)

def notify(users, mailer):
    for u in users:
        if u["opted_in"]:
            mailer.send(u["email"], "Hi!")
m = MockMailer()
notify([{"email": "a@x.io", "opted_in": True}, {"email": "b@x.io", "opted_in": False}], m)
print(m.sent)`,a:"['a@x.io']",why:"The mock stands in for the real mailer and records calls, so the test can assert that only opted-in users were emailed, with no real email sent."},
 {k:"val",q:"Running this with coverage, every line runs. How many of the two bugs in <code>discount</code> does the test catch?",code:R`def discount(total):
    if total > 100:
        return total * 0.8    # bug: should be 0.9
    return total + 1           # bug: should be total

def test_discount():
    discount(150)
    discount(50)`,a:"0",why:"Both lines run (100% coverage) but nothing is asserted, so no bug is caught. Coverage measures execution, not checking. With <code>assert discount(150) == 135</code> and <code>assert discount(50) == 50</code>, both would be found."},
 {k:"pick",q:"Which line makes this test flaky?",code:R`import datetime

def test_greeting():
    user = {"name": "Ana"}
    hour = datetime.datetime.now().hour
    assert greeting(user, hour) == "Good morning, Ana"`,o:["line 4","line 5","line 6"],a:1,why:"The result depends on when the test runs: it passes in the morning and fails in the afternoon. Pass a fixed time (<code>hour = 9</code>) or inject a clock so the test is deterministic."}],
sum:`<p>Tests exist to catch regressions and to let you change code with confidence. The <b>test pyramid</b>: many fast <b>unit</b> tests, fewer <b>integration</b> tests (real database, real HTTP between parts) and a few <b>end-to-end</b> tests of critical journeys. Good tests are fast, deterministic, independent and readable (<b>arrange-act-assert</b>), and they check behaviour through public interfaces, including edge cases and failure paths.</p><p>Replace slow or external dependencies with <b>test doubles</b> at the boundaries: stubs (canned answers), fakes (simple working versions) and mocks (verify calls). Coverage shows what's untested, not that tests are good; mutation testing and property-based testing (Hypothesis) are stronger ways to judge and extend a suite.</p>`,
gl:[["unit test","A fast test of one small piece of behaviour in isolation."],["integration test","A test that checks several real components together, such as code plus a database."],["end-to-end test","A test that drives the whole system the way a user would."],["test double","Any stand-in for a real dependency in a test: stub, fake, mock or spy."],["mock","A double that records calls so the test can verify interactions."],["fake","A working lightweight implementation, such as an in-memory repository."],["flaky test","A test that sometimes passes and sometimes fails without any code change."],["property-based test","A test that checks a property over many generated inputs and shrinks failures to a minimal example."]],
q:[{q:"What makes a good unit test?",a:R`<p>It turns red when the behaviour is broken, and only then. The rest follows from that:</p>
<ul>
<li><b>It always gives the same answer.</b> So it uses no real clock, no network and no random numbers that it doesn't control.</li>
<li><b>It stands alone.</b> It needs no other test before it, and leaves nothing behind.</li>
<li><b>It looks from outside.</b> It checks what comes out, and not how the code works inside. So I can rebuild the inside, and it stays green.</li>
<li><b>It's quick and easy to read.</b> It takes milliseconds, and its name says what should happen. If it fails, I know at once what's broken.</li>
</ul>
<p>Always green isn't good enough. A test may check nothing at all, or only that a mock was called. So I break the code on purpose, for example <code>&lt;</code> into <code>&lt;=</code>. If no test turns red, nothing really checks that line. Tools for mutation testing do this for me.</p>`}],
exr:"xi5",
vbest:{y:"FxSsnHeWQBY",t:"Ned Batchelder: Getting Started Testing - PyCon 2014",c:"PyCon 2014",m:"42:44",ne:1},
vmore:[["Getting Started Testing (article)","https://nedbatchelder.com/text/test0","the whole talk as text, with code"],["Getting Started Testing: pytest edition","https://nedbatchelder.com/text/test3","the same ideas using pytest"],["The Practical Test Pyramid (Martin Fowler's site)","https://martinfowler.com/articles/practical-test-pyramid.html","a long, practical guide to the pyramid by Ham Vocke"]]});

MORE({id:"swe.tdd",
hook:{s:`<p>You're asked to build a pricing rule engine: discounts, coupons, bundles, tax. You write 400 lines, then try it out, and every scenario is a little wrong. Untangling which rule broke which case takes longer than writing it did. A colleague builds the same thing one tiny tested rule at a time and is never more than two minutes from green.</p>`,
 q:`How does writing the test first change the way code gets designed?`,
 a:`TDD works in a tight loop, red → green → refactor, where each failing test describes the next small behaviour. You'll learn the loop, how tests drive interface design, how to handle time and other dependencies, and where TDD fits and where it doesn't.`},
obj:["Run the red → green → refactor loop in small steps","Use tests to drive the design of an interface, injecting dependencies such as the clock","Judge when TDD pays off (clear logic) and when it doesn't (spikes, exploratory UI)"],
pit:["Writing many tests before any code: TDD is one failing test at a time.","Skipping the refactor step: you get tested but messy code.","Writing more code than the current test needs (\"I'll need it later\"): untested code slips in and the design guesses ahead.","Testing private helpers instead of behaviour: the tests then block every refactor."],
mcq:[["What is the correct order of the TDD loop?",["Write the code, test it until it passes, refactor","Write a failing test, make it pass, refactor","Write all the tests, write all the code, refactor"],1,"Red (a failing test that defines the next behaviour), green (the simplest code that passes), refactor (clean up while staying green). One small test at a time, not all of them at the start."],
 ["Why must you see the new test <b>fail</b> before writing code?",["It proves that the older tests are still correct","It proves that the test can notice the missing behaviour","It shows which lines of code the new test will cover"],1,"A test that never failed might have a typo, test the wrong function, or assert nothing. Seeing red first validates the test itself."],
 ["You want to test-drive <code>is_store_open()</code>, which depends on the current time. What's the TDD-friendly design?",["Call datetime.now() inside and run the tests at the right time of day","Pass the time (or a clock object) in as a parameter so tests can supply any moment","Mock the operating system clock globally"],1,"Making the dependency explicit is exactly the design pressure TDD creates: the function becomes pure, easy to test and easy to reason about."],
 {k:"out",q:"Each version below was written to pass one more test. What does this print?",code:R`def add_v1(s): return 0
def add_v2(s): return int(s) if s else 0
def add_v3(s): return sum(int(x) for x in s.split(",")) if s else 0

def score(f):
    ok = 0
    for s, want in [("", 0), ("5", 5), ("1,2", 3)]:
        try: ok += f(s) == want
        except ValueError: pass
    return ok
print([score(f) for f in (add_v1, add_v2, add_v3)])`,a:"[1, 2, 3]",why:"Each step makes the newest test pass with the simplest code while keeping the old tests green. The code grows only as fast as the tests demand."},
 {k:"out",q:"What does this print?",code:R`def is_open(hour, opens=9, closes=17):
    return opens <= hour < closes

checks = [is_open(9), is_open(17), is_open(8), is_open(12, closes=12)]
print(checks)`,a:"[True, False, False, False]",why:"Because the hour is a parameter, edge cases are trivial to test: opening time is included, closing time excluded. A function that read the clock itself couldn't be tested this way."},
 {k:"val",q:"The kata so far: which input from the list makes this code fail the next rule, \"numbers over 1000 are ignored\"? (answer the string)",code:R`def add(s):
    if not s:
        return 0
    return sum(int(x) for x in s.split(","))

candidates = ["1,2", "", "2,1001", "7"]`,a:["2,1001","\"2,1001\""],why:"<code>add(\"2,1001\")</code> returns 1003 but the new rule wants 2. That's the next red test to write, and it drives adding <code>if n &lt;= 1000</code>."},
 {k:"pick",q:"This TDD step was supposed to make the test <code>add(\"1\\n2,3\") == 6</code> pass. Which line goes beyond what the test asked for?",code:R`def add(s):
    if not s:
        return 0
    s = s.replace("\n", ",")
    s = s.replace(";", ",")
    return sum(int(x) for x in s.split(","))`,o:["line 2","line 4","line 5","line 6"],a:2,why:"Nothing asked for semicolons yet. Writing code no test demands adds untested behaviour and guesses at the design; add it when a test requires it (custom delimiters come later in the kata)."}],
sum:`<p>Test-driven development is a loop: write a small <b>failing test</b> for the next behaviour (red), write the <b>simplest code</b> that passes (green), then <b>refactor</b> with the tests as a safety net. Seeing each test fail first proves it can detect the missing behaviour, and the steps stay small enough that you are rarely far from a working state.</p><p>The biggest payoff is design: code written to be tested first takes its dependencies (clock, database, gateway) as parameters, has small clear interfaces, and comes with a living specification. TDD fits logic with clear rules (parsers, pricing, algorithms) best; for spikes and exploratory UI, explore first, then test what you keep.</p>`,
gl:[["red / green / refactor","The TDD loop: failing test, simplest passing code, clean-up."],["kata","A small practice exercise repeated to build a habit, such as the string calculator."],["dependency injection","Passing collaborators (a clock, a repository) in rather than creating them inside."],["outside-in TDD","Starting from an acceptance test of the whole feature and working inwards."],["spike","A throwaway experiment to learn something before writing production code."],["regression test","A test added so a fixed bug can't come back unnoticed."]],
q:[{q:"Walk me through TDD on a small example.",a:`<p>Take a string calculator. Test 1: <code>add("") == 0</code>, fails; implement <code>return 0</code>. Test 2: <code>add("5") == 5</code>, fails; return <code>int(s) if s else 0</code>. Test 3: <code>add("1,2") == 3</code>; split on commas and sum. Then refactor names while green. Next tests drive newlines, custom delimiters, negatives raising errors. Point out: each step is tiny, the test is seen failing first, and no code exists without a test asking for it.</p>`},
 {q:"When would you not use TDD?",a:`<p>When you don't yet know what to build: spikes, prototypes and exploratory UI work, where tests would be rewritten constantly. Also thin glue code with no logic, where an integration test gives more value. A common pattern is to spike, learn, throw the spike away, then test-drive the real version. Even then, a regression test should come first when fixing a bug.</p>`}],
exr:"xi6",
vbest:{y:"EZ05e7EMOLM",t:"TDD, Where Did It All Go Wrong (Ian Cooper)",c:"DevTernity Conference",m:"1:03:55"},
vmore:[["TDD Revisited, Ian Cooper at NDC Porto 2023 (video)","https://www.youtube.com/watch?v=IN9lftH0cJc","his updated version of the talk"],["Canon TDD, by Kent Beck","https://tidyfirst.substack.com/p/canon-tdd","TDD's inventor describes the loop exactly"]]});

MORE({id:"swe.debug",
hook:{s:`<p>The nightly import job crashes with <code>ValueError: could not convert string to float: '1,299.00'</code> somewhere in 80,000 records. A colleague adds print statements at random, re-runs the 20-minute job five times, and still doesn't know which record it is. You find it in three minutes.</p>`,
 q:`What does a systematic debugger do differently from someone guessing?`,
 a:`debugging is a method: reproduce, read the evidence, form a hypothesis, test it, and narrow the search by halving it. You'll learn to read tracebacks, bisect inputs and history, use breakpoints and logging, question assumptions, and lock the fix in with a regression test.`},
obj:["Reproduce a bug reliably and read a traceback to find where it happened","Narrow a problem by bisection (over input, code or commits), changing one thing at a time","Use a debugger, logging and assertions, fix the root cause, and add a regression test"],
pit:["Changing several things at once: when it starts working, you don't know which change fixed it (or what else broke).","Fixing the symptom (wrapping it in try/except, adding a special case) instead of the cause.","Not reading the whole traceback: the innermost frame shows <i>where</i> it failed; the frames above show <i>how</i> you got there.","Assuming the code you're reading is the code that's running: stale builds, caches, a different config or version."],
mcq:[["What's the first step when you get a bug report?",["Start changing code where you think the bug is","Reproduce it reliably, ideally with the smallest input","Add logging everywhere"],1,"If you can't reproduce it, you can't tell whether a change fixed it. A small, fast reproduction then becomes the regression test."],
 ["In a Python traceback, which frame is where the exception was actually raised?",["The first one, right below the word \"Traceback\"","The last one, right above the error message","The one that shows a line from your main file"],1,"Python prints \"most recent call last\": frames go from the outermost call down to the innermost, where the error happened. Read bottom-up for where, top-down for how."],
 ["The bug appeared between last week's release and today, with 120 commits in between. What's the fastest systematic approach?",["Undo the commits one by one until the bug is gone","Run <code>git bisect</code> with a test that shows the bug","Read the 120 diffs and start with the largest ones"],1,"Binary search: ⌈log₂ 120⌉ = 7 checks. Automate with <code>git bisect run ./repro.sh</code>."],
 {k:"out",q:"What does this print? (Bisecting the input to find the bad record.)",code:R`records = ["1.5", "3.0", "2.25", "1,299.00", "4.0", "8.5", "0.5", "7.0"]

def crashes(batch):
    try: sum(float(r) for r in batch); return False
    except ValueError: return True

lo, hi, steps = 0, len(records), 0
while hi - lo > 1:
    mid, steps = (lo + hi) // 2, steps + 1
    if crashes(records[lo:mid]): hi = mid
    else: lo = mid
print(lo, records[lo], steps)`,a:"3 1,299.00 3",why:"Each step tests half of the remaining range and keeps the half that crashes: [0,8) → [0,4) → [2,4) → [3,4). Three runs instead of eight, and for 80,000 records it would be 17."},
 {k:"out",q:"What does this print?",code:R`def add_item(item, cart=[]):
    cart.append(item)
    return cart

a = add_item("apple")
b = add_item("pear")
print(a, a is b)`,a:"['apple', 'pear'] True",why:"The default list is created once, when the function is defined, and shared by every call that omits <code>cart</code>. The fix is <code>cart=None</code> then <code>if cart is None: cart = []</code>. Classic bugs are worth recognising on sight."},
 {k:"val",q:"Which line number raises the exception?",code:R`def average(xs):
    total = sum(xs)
    return total / len(xs)

def report(groups):
    return {k: average(v) for k, v in groups.items()}

report({"a": [1, 2], "b": []})`,a:"3",why:"Group \"b\" is empty, so <code>len(xs)</code> is 0 and line 3 raises ZeroDivisionError. The traceback would list line 8 (the call), line 6 (the comprehension), then line 3. Decide what an empty group should mean (None? skip?) rather than just catching the error."},
 {k:"pick",q:"Which change fixes the root cause rather than hiding the symptom?",code:R`# prices come from a CSV export; some look like "1,299.00"
def parse_price(s):
    return float(s)
# options:
# A: wrap the call in try/except ValueError: return 0
# B: return float(s.replace(",", ""))  plus a test for "1,299.00"
# C: skip records whose price contains a comma`,o:["A","B","C"],a:1,why:"The cause is that thousands separators aren't handled. B parses them correctly and adds a regression test. A silently turns real prices into 0; C silently drops orders. Both hide the problem and create new ones."}],
sum:`<p>Debugging is a method, not luck. <b>Reproduce</b> the bug reliably with the smallest input and exact environment. <b>Read the evidence</b>: the full traceback (innermost frame last), logs, the inputs. Form a <b>hypothesis</b> and test it, changing one thing at a time. When the search space is large, <b>bisect</b> it: halve the input, the code path, or the commit history (<code>git bisect</code>) until one suspect is left.</p><p>Use the right tools: <code>breakpoint()</code>/pdb or your IDE's debugger to inspect state, logging with context, and assertions for your assumptions. Question what you "know" (is that code really running?). Fix the <b>root cause</b>, add a <b>regression test</b>, and look for the same bug elsewhere.</p>`,
gl:[["reproduction","A reliable, ideally minimal, way to make the bug happen."],["traceback","Python's report of the call stack at the moment an exception was raised, innermost call last."],["bisection","Repeatedly halving the search space (input, code, commits) to isolate a cause."],["breakpoint","A place where execution pauses so you can inspect variables, e.g. breakpoint() in Python."],["root cause","The underlying reason for a bug, as opposed to where its symptom shows up."],["rubber-duck debugging","Explaining the code line by line to someone (or something) to expose a wrong assumption."],["heisenbug","A bug that changes or vanishes when you try to observe it, often timing-related."]],
q:[{q:"How do you debug an intermittent (flaky) failure?",a:`<p>First make it more frequent: run it in a loop, under load, with randomised order or seeds, and capture everything (logs with timestamps and IDs, the seed, the environment) when it fails. Look for shared state, timing and ordering assumptions, unseeded randomness, time zones and external services. Add assertions and logging around the suspected race. Once you can trigger it reliably, it becomes an ordinary bug; then add a deterministic regression test.</p>`},
 {q:"What do you do once you've found and fixed a bug?",a:`<p>Write a regression test that fails without the fix and passes with it. Check for the same pattern elsewhere in the codebase. Ask why it wasn't caught (missing test, unclear contract, no validation at the boundary) and fix that too. For production incidents, write a short blameless postmortem with the timeline, root cause and follow-up actions.</p>`}],
exr:"xi7",
vbest:{y:"l812pUnKxME",t:"Lecture 7: Debugging and Profiling (2020)",c:"Missing Semester",m:"54:14"},
vmore:[["Debugging and Profiling: lecture notes","https://missing.csail.mit.edu/2020/debugging-profiling/","logging, debuggers, static analysis and profilers, with exercises"],["Lecture 4: Debugging and Profiling, newer recording (video)","https://www.youtube.com/watch?v=8VYT9TcUmKs","the newer recording of the same lecture"]]});

MORE({id:"swe.regex",
hook:{s:`<p>Support sends you 50,000 lines of chat transcripts and asks for every order number mentioned. Order numbers look like <code>A-12345</code> or <code>B-987654</code>, sometimes in brackets, sometimes at the end of a sentence. Splitting on spaces and checking each word with <code>if</code> statements quickly turns into a mess of special cases.</p>`,
 q:`How do you describe "a capital letter, a dash, then 5 or 6 digits, as a whole word" so the computer can find every match?`,
 a:`a regular expression is a compact pattern language for text. You'll learn character classes, quantifiers, anchors and word boundaries, groups (including named ones), greedy vs lazy matching, Python's re functions, and the classic traps like catastrophic backtracking.`},
obj:["Read and write patterns with character classes, quantifiers, anchors and word boundaries","Extract data with groups and named groups using re.search, findall, finditer, fullmatch and sub","Explain greedy vs lazy matching and avoid catastrophic backtracking and parsing HTML with regex"],
pit:["Forgetting raw strings: in <code>\"\\b\"</code> Python turns \\b into a backspace before re ever sees it. Write <code>r\"\\b\"</code>.","Using <code>re.match</code> and expecting it to search the whole string: it only matches at the start. Use <code>search</code>, or <code>fullmatch</code> to validate.","Greedy <code>.*</code> swallowing too much (<code>&lt;.*&gt;</code> matches from the first &lt; to the last &gt;). Use <code>.*?</code> or a negated class like <code>[^&gt;]*</code>.","Nested quantifiers like <code>(a+)+$</code> on untrusted input: exponential backtracking can hang a server (ReDoS)."],
mcq:[["What does <code>\\b</code> match?",["The space before or after a word","The position where a word starts or ends","The first or the last letter of a word"],1,"<code>\\b</code> uses up no character: it only checks that there's a word character (a letter, a digit or <code>_</code>) on one side and none on the other. <code>r\"\\bcat\\b\"</code> finds \"cat\" but not \"concatenate\"."],
 ["Which function checks that the <i>whole</i> string is a valid postcode?",["<code>re.search</code>","<code>re.match</code>","<code>re.fullmatch</code>","<code>re.finditer</code>"],2,"<code>fullmatch</code> requires the pattern to cover the entire string. <code>search</code> and <code>finditer</code> find it anywhere; <code>match</code> only anchors at the start, so <code>re.match(r\"\\d{5}\", \"12345abc\")</code> still succeeds."],
 ["Why is <code>^(a+)+$</code> dangerous on an input like <code>\"aaaaaaaaaaaaaaaaaaaaaaaaaaaa!\"</code>?",["It matches the a's and ignores the <code>!</code>, so bad input gets through","The engine tries exponentially many ways to split the a's, then fails","One quantifier inside another isn't allowed, so the engine raises an error"],1,"This is catastrophic backtracking: the <code>!</code> makes every attempt fail, and each extra 'a' doubles the number of ways to share the a's between the two quantifiers. Avoid nested quantifiers, or use possessive/atomic groups (Python 3.11+) or a linear-time engine for untrusted input."],
 {k:"out",q:"What does this print?",code:R`import re

text = "Orders A-12345, B-987654 and AB-111111; ref C-1234."
print(re.findall(r"\b[A-Z]-\d{5,6}\b", text))`,a:"['A-12345', 'B-987654']",why:"<code>\\b[A-Z]</code> needs a single capital at a word start, so AB-111111 fails (the B isn't at a boundary). C-1234 has only 4 digits. The quantifier <code>{5,6}</code> allows 5 or 6."},
 {k:"out",q:"What does this print?",code:R`import re

html = "<b>bold</b> and <i>it</i>"
print(re.findall(r"<.*>", html))
print(re.findall(r"<.*?>", html))`,a:"['<b>bold</b> and <i>it</i>']\n['<b>', '</b>', '<i>', '</i>']",why:"Greedy <code>.*</code> grabs as much as possible and only backs off to the last &gt;. Lazy <code>.*?</code> takes as little as possible, giving each tag separately. (For real HTML, use a parser.)"},
 {k:"val",q:"What is <code>m.group(\"user\")</code>?",code:R`import re

line = "2026-03-01 12:00:07 login user=maria ip=10.0.0.7"
m = re.search(r"user=(?P<user>\w+) ip=(?P<ip>[\d.]+)", line)
answer = m.group("user")`,a:"maria",ev:"answer",why:"Named groups <code>(?P&lt;name&gt;...)</code> capture parts of the match by name; <code>\\w+</code> stops at the space. <code>m.groupdict()</code> would give both fields as a dict."},
 {k:"val",q:"What does <code>re.sub</code> return here?",code:R`import re

masked = re.sub(r"\d(?=\d{4})", "*", "4111222233334444")`,a:"************4444",ev:"masked",why:"<code>(?=\\d{4})</code> is a lookahead: it replaces each digit that still has at least four digits after it, without consuming them. Only the last four survive."},
 {k:"pick",q:"This should validate a 24-hour time like 09:30 or 23:59. Which line is wrong?",code:R`import re

def valid_time(s):
    return re.match(r"([01]\d|2[0-3]):[0-5]\d", s) is not None`,o:["line 1","line 3","line 4"],a:2,why:"<code>re.match</code> only anchors at the start, so \"23:59999\" or \"09:30pm\" pass. Use <code>re.fullmatch</code> (or add <code>$</code>/<code>\\Z</code>). The pattern itself is right: hours 00–19 or 20–23, minutes 00–59."}],
sum:`<p>A regular expression describes a set of strings. The building blocks are <b>literals</b>, <b>character classes</b> (<code>[a-z]</code>, <code>\\d</code>, <code>\\w</code>, <code>\\s</code>, <code>.</code>), <b>quantifiers</b> (<code>*</code>, <code>+</code>, <code>?</code>, <code>{m,n}</code>), <b>anchors</b> (<code>^</code>, <code>$</code>, <code>\\b</code>), <b>groups</b> (capturing, named, non-capturing), alternation and lookarounds. In Python always use raw strings, pick the right function (<code>search</code>, <code>match</code>, <code>fullmatch</code>, <code>findall</code>, <code>finditer</code>, <code>sub</code>), and compile patterns you reuse; <code>re.VERBOSE</code> lets you comment long ones.</p><p>Quantifiers are <b>greedy</b> by default; add <code>?</code> for lazy, or use a negated class. Know the limits: nested quantifiers can backtrack catastrophically on hostile input, and nested structures like HTML or JSON need a real parser.</p>`,
gl:[["character class","A set of characters matched at one position, e.g. [A-Za-z] or \\d."],["quantifier","How many times the previous item may repeat: *, +, ?, {m,n}."],["anchor","A zero-width position assertion: ^ start, $ end, \\b word boundary."],["capturing group","(...) remembers what it matched; (?P&lt;name&gt;...) names it."],["greedy / lazy","Greedy quantifiers match as much as possible; lazy ones (*?, +?) as little as possible."],["lookahead","(?=...) or (?!...): checks what follows without consuming it."],["catastrophic backtracking","Exponential slowdown when a pattern can match the same text in many ways and fails (ReDoS)."]],
q:[{q:"How would you validate an email address with a regex?",a:`<p>Use a deliberately loose pattern, like <code>^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$</code> with <code>re.fullmatch</code>: something, an @, a domain with a dot, no spaces. The full RFC 5322 grammar is too complex for a sane regex, and strict patterns reject valid addresses. The only real validation is sending a confirmation email. Say this trade-off out loud: it shows judgement.</p>`},
 {q:"When should you not use a regular expression?",a:`<p>When the input has nested or recursive structure (HTML, JSON, programming languages): use a parser. When simple string methods do the job (<code>startswith</code>, <code>split</code>, <code>in</code>), they're clearer and faster. When the pattern grows unreadable, split it up or use <code>re.VERBOSE</code> with comments. And be careful with patterns that run on untrusted input, because of catastrophic backtracking.</p>`}],
exr:"xi8",
vbest:{y:"K8L6KVGG-7o",t:"Python Tutorial: re Module - How to Write and Match Regular Expressions (Regex)",c:"Corey Schafer",m:"53:18"},
vmore:[["Regular Expressions (Regex) Tutorial: How to Match Any Pattern of Text (video)","https://www.youtube.com/watch?v=sa-TUpSx1JA","the same teacher on regex syntax itself, language-independent"],["Regular Expression HOWTO (Python docs)","https://docs.python.org/3/howto/regex.html","the official, thorough guide to Python's re module"]]});

MORE({id:"swe.review",
hook:{s:`<p>A 2,300-line pull request lands on a Friday with the description "refactor + new export feature". The reviewer skims it, leaves "LGTM", and approves. On Monday a SQL injection in the export endpoint is found by a customer. The week before, a 40-line PR by the same author got 25 comments about variable names.</p>`,
 q:`What makes code review actually catch the problems that matter, without becoming a fight about style?`,
 a:`review works when PRs are small and well described, reviewers check things in priority order (correctness, design, security, tests before naming), automation handles style, and feedback is specific and kind. You'll learn both the author's and the reviewer's side.`},
obj:["Prepare a reviewable change: small PR, clear description of what, why and how it was tested, self-review first","Review in priority order: correctness, design, security, tests, performance, then readability","Give feedback that is specific, kind and clearly marked as blocking or optional (nit)"],
pit:["Huge PRs: reviewers skim and approve. Split by concern and keep each under a few hundred lines.","Spending the review on style a formatter or linter could enforce, while missing logic and security problems.","Comments that judge the person (\"this is lazy\") instead of the code, or demands with no reason.","Approving code you didn't understand. Ask a question instead; if you can't follow it, the next maintainer can't either."],
mcq:[["Which should a reviewer look at <b>first</b>?",["Whether names and formatting follow the style guide","Whether it does the right thing, edge cases included","Whether it could run faster or use less memory"],1,"Correctness, design and security matter most and need a person's judgement; performance and readability come after them. Formatting should be automated (black, ruff, prettier) so it never needs a comment."],
 ["A reviewer writes: \"nit: <code>usr</code> → <code>user</code>?\" What does <i>nit</i> signal?",["A must-fix: the PR can't merge until the name is changed","A minor suggestion: the author may take it or leave it","A question: the reviewer doesn't understand the old name"],1,"Nit is short for nitpick: a small thing that doesn't block the merge. Labelling comments (blocking, question, nit, suggestion) tells the author what really needs to change, which keeps reviews fast and friendly."],
 ["Why do small pull requests get better reviews?",["A small change can't break much, so a quick look is enough","Reviewers can hold the whole change in their head at once","Linters find more problems in a short diff than in a long one"],1,"Large PRs get skimmed: studies of code review show that the share of problems found falls sharply after a few hundred lines. Small PRs are also merged faster and are easier to revert. They still need a careful look: one wrong line can stop a whole system."],
 {k:"out",q:"What does this print? (A reviewer's quick diff stats.)",code:R`diff = """+++ b/app.py
+import os
+def load():
-    pass
+    return os.environ["KEY"]
+++ b/README.md
+Run: python app.py"""

added = sum(1 for l in diff.splitlines() if l.startswith("+") and not l.startswith("+++"))
removed = sum(1 for l in diff.splitlines() if l.startswith("-") and not l.startswith("---"))
print(added, removed)`,a:"4 1",why:"Lines starting with + are additions and - removals, but the <code>+++</code> file headers aren't content. 3 lines added to app.py and 1 to README make 4; one line removed."},
 {k:"out",q:"What does this print?",code:R`import ast

src = """def save(user, tags=[]):
    try:
        db.write(user)
    except:
        pass"""
tree = ast.parse(src)
fn = tree.body[0]
bare = [h for h in ast.walk(tree) if isinstance(h, ast.ExceptHandler) and h.type is None]
print(type(fn.args.defaults[0]).__name__, len(bare))`,a:"List 1",why:"Linters automate review checks by walking the syntax tree: the default <code>[]</code> is an <code>ast.List</code> node (a mutable default), and there's one <code>except:</code> with no type (a bare except that swallows everything). Machines catch these so humans can review design."},
 {k:"pick",q:"Reviewing this diff, which line is the blocking issue?",code:R`def get_orders(request, db):
    user_id = request.args["user_id"]
    rows = db.execute(f"SELECT * FROM orders WHERE user_id = {user_id}")
    print("fetched", len(rows))
    return rows`,o:["line 2","line 3","line 4","line 5"],a:1,why:"Line 3 builds SQL from user input: SQL injection. Use a parameterised query (<code>\"... WHERE user_id = ?\", (user_id,)</code>). The print on line 4 is worth a comment too, but it's a nit by comparison. Also ask: should any user see any user_id's orders (authorisation)?"},
 {k:"val",q:"Using this rule, what verdict does a PR with 380 added and 70 removed lines across 4 files get?",code:R`def verdict(added, removed, files):
    total = added + removed
    if total > 400 or files > 10:
        return "split it"
    return "ok"

answer = verdict(380, 70, 4)`,a:"split it",ev:"answer",why:"380 + 70 = 450 changed lines, over the 400 guideline, so the tool suggests splitting. Teams often add a check like this in CI as a nudge, not a hard rule."}],
sum:`<p>Code review catches defects, spreads knowledge and keeps a codebase consistent, but only if the change is reviewable. <b>Authors</b> keep PRs small and focused, write a description covering <i>what</i>, <i>why</i> and <i>how it was tested</i>, and review their own diff first. <b>Automation</b> (formatters, linters, type checkers, CI tests) takes style and simple mistakes off the table.</p><p><b>Reviewers</b> check in priority order: correctness and edge cases, design, security (input handling, authorisation, secrets), tests, performance, then readability. Good feedback is specific, explains why, asks questions rather than demanding, labels nits as optional, and praises good work. Reviewing quickly matters too: a PR that waits days blocks the whole team.</p>`,
gl:[["pull request (PR)","A proposed change submitted for review before merging; also called a merge request."],["nit","A minor, non-blocking suggestion, often about style or naming."],["LGTM","\"Looks good to me\": approval."],["self-review","Reading your own diff as a reviewer would before asking others."],["linter","A tool that flags suspicious code patterns automatically, e.g. ruff or ESLint."],["blocking comment","Feedback that must be addressed before the change can merge."]],
q:[{q:"How do you handle a reviewer who blocks your PR on something you disagree with?",a:`<p>Start by understanding: ask what risk they see, since they may know something you don't. Explain your reasoning with evidence (benchmarks, the spec, a test). If it's a matter of taste, defer to the team's conventions or the code owner. If it's significant and you still disagree, take it to a quick call or a third opinion rather than a long comment thread, and record the decision. Don't let it fester: agree on a resolution and move on.</p>`},
 {q:"How quickly should code be reviewed?",a:`<p>Fast: within a working day is a common target, and small PRs within hours. Slow reviews push authors to batch changes into bigger PRs, which get worse reviews: a vicious circle. Google's guidance is that responding quickly matters more than finishing quickly: a first pass or a "will look this afternoon" unblocks the author.</p>`}],
exr:"xi9",
vbest:{y:"PJjmw9TRB7s",t:"RailsConf 2015 - Implementing a Strong Code-Review Culture",c:"Confreaks",m:"37:49"},
vmore:[["Google Engineering Practices: code review","https://google.github.io/eng-practices/review/","Google's public guide for reviewers and authors"]]});

MORE({id:"swe.designdoc",
hook:{s:`<p>Two engineers spend six weeks building a new notification service. At the launch review, the security team points out it stores phone numbers unencrypted, the data team asks why it didn't reuse the existing event bus, and the product manager says the main use case was email digests, which it doesn't support. A two-page document circulated in week one would have surfaced all three.</p>`,
 q:`What should you write down before building something big, and how do you make others actually engage with it?`,
 a:`a design doc states the problem, goals and non-goals, the proposal, the alternatives you rejected and why, the risks, and how you'll roll out and measure it. You'll learn the structure, how to compare options honestly, how ADRs record decisions, and how this doubles as system-design interview practice.`},
obj:["Write the core sections of a design doc: context, goals and non-goals, proposal, alternatives, risks, rollout","Compare alternatives with explicit criteria and trade-offs instead of opinions","Plan rollout, monitoring and rollback, and record lasting decisions as ADRs"],
pit:["Skipping non-goals: without them, every reviewer adds their favourite feature and the scope grows.","Listing alternatives you never seriously considered (straw men), so reviewers don't trust the comparison.","Writing it after the code is done: then it's documentation, not a decision tool, and feedback comes too late.","Making it long to look thorough: a design doc should be as short as the decision allows."],
mcq:[["What are <b>non-goals</b> in a design doc for?",["Listing the options that were rejected, with the reasons","Saying what the project won't do, to keep the scope clear","Describing what could go wrong, with a plan for each case"],1,"\"Non-goal: real-time delivery under 1 s; digests may lag 5 minutes.\" Non-goals prevent scope creep and settle arguments before they start. Rejected options and risks have sections of their own."],
 ["Why include an \"Alternatives considered\" section?",["To have a second plan ready in case the first one fails","To show why the proposal wins, so reviewers can question it","To collect ideas for a later phase of the project"],1,"The section names the options weighed and the criteria used. Reviewers often think of the obvious alternative first. Answering it in the document saves meetings and shows the decision was made on purpose."],
 ["What's the main difference between a design doc and an ADR (architecture decision record)?",["An ADR is a draft for discussion, a design doc is the final record","An ADR records one decision, a design doc proposes a whole solution","An ADR describes the code as built, a design doc the code as planned"],1,"Design docs are discussion tools for a project. An ADR is short and permanent: one decision with its context and consequences (\"we chose Postgres over DynamoDB because…\"), added to a log that is kept with the code for future readers."],
 {k:"out",q:"What does this print? (A weighted decision matrix.)",code:R`weights = {"latency": 3, "cost": 2, "ops": 1}
scores = {
    "postgres": {"latency": 4, "cost": 4, "ops": 3},
    "dynamo":   {"latency": 5, "cost": 3, "ops": 5},
}
total = {o: sum(weights[c] * s[c] for c in weights) for o, s in scores.items()}
print(total, max(total, key=total.get))`,a:"{'postgres': 23, 'dynamo': 26} dynamo",why:"postgres: 3·4 + 2·4 + 1·3 = 23; dynamo: 3·5 + 2·3 + 1·5 = 26. Writing criteria and weights down makes the trade-off explicit, and lets reviewers argue with a weight instead of with a conclusion."},
 {k:"out",q:"What does this print? (A design doc completeness check.)",code:R`REQUIRED = ["Context", "Goals", "Non-goals", "Proposal", "Alternatives", "Rollout"]
doc = """# Context
...
# Goals
...
# Proposal
...
# Rollout
..."""
present = [l[2:] for l in doc.splitlines() if l.startswith("# ")]
print([s for s in REQUIRED if s not in present])`,a:"['Non-goals', 'Alternatives']",why:"The two sections most often skipped are exactly the ones reviewers need to judge scope and reasoning."},
 {k:"val",q:"A phased rollout raises traffic by these percentages, waiting <code>bake</code> days after each phase. On which day (counting from day 0) does 100% start?",code:R`phases = [1, 10, 50, 100]
bake = 2
day = 0
schedule = []
for pct in phases:
    schedule.append((day, pct))
    day += bake

start_100 = schedule[-1][0]`,a:"6",ev:"start_100",why:"Phases start on days 0, 2, 4 and 6. Each bake period is time to watch dashboards and roll back if error rates rise: the rollout section should say what metrics decide go or no-go."},
 {k:"pick",q:"Which line of this design doc excerpt is a <b>non-goal</b>?",code:R`1  Problem: users miss order updates sent only by email.
2  Goal: deliver push notifications within 30 s for 99% of events.
3  We will not support SMS in this phase.
4  Proposal: consume order events from Kafka; send via FCM/APNs.
5  Risk: provider rate limits during flash sales.`,o:["line 1","line 2","line 3","line 4","line 5"],a:2,why:"Line 3 states what's deliberately out of scope. Line 1 is context, 2 a measurable goal, 4 the proposal and 5 a risk. A good doc has all five."}],
sum:`<p>A design doc is a thinking and alignment tool written <i>before</i> the build. Core sections: <b>context</b> (the problem, for whom, why now), <b>goals and non-goals</b> (measurable success and explicit scope limits), the <b>proposal</b> (architecture, data model, APIs, key flows, a diagram), <b>alternatives considered</b> with honest trade-offs, <b>risks</b> (security, privacy, cost, scale), and <b>rollout, monitoring and rollback</b>, plus open questions.</p><p>Keep it as short as the decision allows and circulate it early, when changing course is cheap. Make comparisons explicit (criteria and weights) so people argue about inputs, not conclusions. Record lasting decisions in short <b>ADRs</b> next to the code. The same structure is a strong skeleton for system-design interviews.</p>`,
gl:[["design doc","A short document proposing how to build something, written to get feedback before building."],["non-goal","Something the project explicitly won't do, stated to control scope."],["alternatives considered","The options weighed against the proposal, with reasons for rejecting them."],["ADR","Architecture decision record: a brief, permanent note of one decision, its context and consequences."],["phased rollout","Releasing to a growing percentage of traffic or users, watching metrics at each step."],["rollback plan","How to undo a release quickly and safely if something goes wrong."]],
q:[{q:"What would you put in the rollout section of a design doc?",a:`<p>How the change reaches production safely: feature flags; phases (internal users, 1%, 10%, 50%, 100%) with bake times; the metrics and thresholds that decide go/no-go (error rate, latency, business KPIs); data migrations and backfills, ordered so old and new code both work (expand, migrate, contract); the rollback procedure and how long it takes; and who is on call and how users are told. Mention dark launches or shadow traffic for risky back-end changes.</p>`},
 {q:"How do you get useful feedback on a design doc?",a:`<p>Share early, when the doc is a draft and decisions are still open. Send it to specific people with specific questions (security for the data flow, the owning team for the API). Put the decision and open questions at the top. Keep it short. Track comments to resolution, and hold a short review meeting only for disagreements that comments can't settle. Afterwards, update the doc or write an ADR so the outcome is recorded.</p>`}],
exr:"xi10",
vbest:{y:"bgHL41e7vgI",t:"What Is A Design Doc In Software Engineering? (full example)",c:"Clément Mihailescu",m:"16:05"},
vmore:[["Design Docs at Google (Malte Ubl)","https://www.industrialempathy.com/posts/design-docs-at-google/","how and why Google engineers write design docs"]]});

MORE({id:"swe.agile",
hook:{s:`<p>A team spent nine months building a booking system to a 120-page specification. At launch, customers ignored half the features and couldn't find the one they needed most: rescheduling. Another team shipped a bare-bones version in three weeks, watched how people used it, and added rescheduling in week four.</p>`,
 q:`How do teams plan when they can't know everything up front, and how do they forecast when it'll be done?`,
 a:`agile teams work in short cycles that deliver something usable, get feedback, and adapt. You'll learn Scrum's roles and events, Kanban and WIP limits, user stories and thin vertical slices, and forecasting from real throughput instead of guesses.`},
obj:["Describe Scrum (roles, events, artefacts) and Kanban (flow, WIP limits) and when each fits","Write user stories with acceptance criteria and split work into thin vertical slices","Forecast delivery from velocity or throughput and read a burndown chart"],
pit:["Doing the ceremonies without the feedback: stand-ups as status reports, retros that produce no actions.","Comparing story-point velocity between teams or using it as a performance target: points are a team's private planning tool.","Horizontal slices (\"build the whole database layer first\") that deliver nothing usable until the end.","Giving single-date estimates instead of ranges based on past data."],
mcq:[["In Scrum, who decides the order of the product backlog?",["The scrum master","The product owner","The most senior developer"],1,"The product owner owns the backlog and its priority (maximising value). The scrum master coaches the process and removes impediments; developers decide how to do the work and how much fits in a sprint."],
 ["What does a <b>WIP limit</b> in Kanban do?",["Limits how many hours one item may take","Limits how many items a column may hold at once","Limits how many items the team plans for each sprint"],1,"Limiting work in progress shortens cycle time (Little's law: cycle time = WIP ÷ throughput) and exposes bottlenecks: when a column is full, people help finish instead of starting new work."],
 ["Which is the best <b>vertical slice</b> for a first release of a booking feature?",["The full database schema for every kind of booking","Booking one type of slot, with a confirmation email","Every booking screen, filled with example data"],1,"A vertical slice cuts through every layer (UI, API, data) to deliver something small but usable and testable with real users. Horizontal layers deliver nothing until all are done."],
 {k:"out",q:"What does this print? (Forecasting from the last three sprints.)",code:R`import math
velocities = [18, 25, 21, 24, 15]
backlog = 120
recent = velocities[-3:]
best = math.ceil(backlog / max(recent))
likely = math.ceil(backlog / (sum(recent) / len(recent)))
worst = math.ceil(backlog / min(recent))
print(best, likely, worst)`,a:"5 6 8",why:"Recent velocities are 21, 24, 15 (average 20). 120 points take 5 sprints at best (120/24), 6 on average, 8 at worst (120/15). Giving a range is more honest than one date."},
 {k:"out",q:"What does this print? (Little's law.)",code:R`wip = 12              # items in progress
throughput = 4        # items finished per week
cycle_time = wip / throughput
print(cycle_time)
wip = 6
print(wip / throughput)`,a:"3.0\n1.5",why:"Average cycle time = WIP ÷ throughput. Halving work in progress at the same throughput halves how long each item takes: the reason Kanban limits WIP."},
 {k:"val",q:"What is <code>left</code> after the fourth day of the sprint?",code:R`total = 40
done_per_day = [5, 0, 8, 3]
left = total
for d in done_per_day:
    left -= d`,a:"24",ev:"left",why:"40 − 5 − 0 − 8 − 3 = 24 points remain. On a 10-day sprint the ideal line after day 4 is 40 × (1 − 4/10) = 24, so this team is exactly on track."},
 {k:"pick",q:"Which story is written well (who, what, why) and testable?",code:R`A: "Improve the search."
B: "As a returning customer, I want to see my last 5 orders on the home page
    so that I can reorder quickly. Accept: shows newest first; empty state text."
C: "Refactor OrderService to use the repository pattern."
D: "Make the app faster."`,o:["A","B","C","D"],a:1,why:"B names the user, the need and the benefit, and has acceptance criteria you can test. A and D are vague; C is a technical task (fine to do, but not a user story)."}],
sum:`<p>Agile is about <b>short feedback loops</b>: deliver something usable, learn from real use, adapt. <b>Scrum</b> organises this into fixed sprints with a product owner (priorities), a scrum master (process) and developers, and four events: planning, daily stand-up, review and retrospective. <b>Kanban</b> uses continuous flow with <b>WIP limits</b>, optimising cycle time. Both rely on small <b>user stories</b> with acceptance criteria, sliced <b>vertically</b> so each one is usable.</p><p>Forecast from data, not hope: <b>velocity</b> or <b>throughput</b> from recent iterations gives a range (best, likely, worst), and a <b>burndown</b> shows whether a sprint is on track. The ceremonies are means, not ends; the point is to learn and adjust quickly.</p>`,
gl:[["sprint","A fixed time box (1–4 weeks, often 2) in which a Scrum team delivers an increment."],["product owner","The person responsible for the product backlog and its priorities."],["user story","A short description of a need: As a &lt;user&gt;, I want &lt;goal&gt; so that &lt;benefit&gt;."],["velocity","The amount of work (often story points) a team completes per sprint."],["WIP limit","A cap on how many items may be in progress in a stage at once."],["burndown chart","A chart of remaining work over the days of a sprint, against an ideal line."],["retrospective","A regular meeting where the team reflects on how it works and picks improvements."]],
q:[{q:"Your team keeps missing sprint commitments. What would you look at?",a:`<p>Data first: is the team committing to more than its recent velocity? Are stories too big or vague (missing acceptance criteria)? How much unplanned work and context switching interrupts the sprint? Are there dependencies on other teams? Fixes: commit to the average of recent sprints, split stories smaller, keep a buffer for support work, limit WIP so items finish, and use the retro to pick one concrete improvement at a time and check it next sprint.</p>`},
 {q:"How do you estimate a project when you're asked for a date?",a:`<p>Break it into small pieces, estimate in ranges, and use history: past throughput or velocity gives a forecast like "6–8 sprints, most likely 6", or a Monte Carlo simulation gives percentiles. State assumptions and risks, deliver the riskiest parts first, and update the forecast as you learn. If the date is fixed, negotiate scope instead.</p>`}],
exr:"xi11",
vbest:{y:"502ILHjX9EE",t:"Agile Product Ownership in a Nutshell",c:"Henrik Kniberg",m:"15:52"},
vmore:[["Scrum and XP from the Trenches (free book)","https://www.infoq.com/minibooks/scrum-xp-from-the-trenches-2/","a real team's Scrum, in detail"],["Making sense of MVP","https://blog.crisp.se/2016/01/25/henrikkniberg/making-sense-of-mvp","his famous skateboard-to-car picture of iterative delivery"]]});

MORE({id:"swe.semver",
hook:{s:`<p>Your app's build was green on Friday. On Monday, with no code change, it fails: a library you depend on released 3.0.0 over the weekend, your requirements file said <code>somelib&gt;=2.1</code>, and the new version renamed a function. Meanwhile a teammate's laptop has 2.4 installed and everything works for them.</p>`,
 q:`How do version numbers and lockfiles keep builds reproducible while still letting you get fixes?`,
 a:`semantic versioning makes a version a promise (MAJOR breaks, MINOR adds, PATCH fixes), ranges say which versions you accept, and lockfiles pin exactly what was tested. You'll learn to read and compare versions, the common range operators, why apps pin and libraries use ranges, and how releases are automated.`},
obj:["Read semantic versions, including pre-releases and the 0.x rule, and compare them correctly","Interpret range operators (^, ~, >=, ~=) and choose ranges for libraries and lockfiles for applications","Derive the next version from the kind of change (or from conventional commits) and update dependencies safely"],
pit:["Comparing versions as strings: \"1.10.0\" &lt; \"1.9.0\" alphabetically. Compare numeric tuples.","Unbounded ranges like <code>&gt;=2.1</code> in an application without a lockfile: the next major breaks your build.","Pinning exact versions in a <i>library</i>: users can't resolve two libraries that pin different patches.","Assuming 0.x versions are stable: below 1.0.0 anything may change, even in a minor bump."],
mcq:[["A library goes from 2.4.1 to 3.0.0. What does that tell you?",["Only bugs were fixed: you can upgrade right away","New features were added: your code keeps working","There are breaking changes: read the changelog first"],2,"MAJOR bumps signal incompatible API changes. 2.5.0 would mean new compatible features; 2.4.2 a compatible bug fix."],
 ["In npm-style ranges, which versions does <code>^1.4.2</code> allow?",["Exactly 1.4.2","≥ 1.4.2 and &lt; 2.0.0","≥ 1.4.2 and &lt; 1.5.0"],1,"Caret allows anything that shouldn't break: same major. Tilde (<code>~1.4.2</code>) is stricter: same major.minor, so &lt; 1.5.0. Below 1.0, the caret is stricter too: <code>^0.2.3</code> stays below 0.3.0, and <code>^0.0.3</code> allows only 0.0.3."],
 ["Why do applications commit a lockfile while libraries declare ranges?",["An app has many dependencies; a library has so few that a range is enough","An app needs the same versions each time; a library must fit in with others","An app needs the newest versions each time; a library has to stay on old ones"],1,"Lockfiles (uv.lock, poetry.lock, package-lock.json) make app builds reproducible. Library ranges let the end application's resolver find one set of versions that satisfies everyone."],
 {k:"out",q:"What does this print?",code:R`versions = ["1.10.0", "1.9.0", "1.2.11"]
print(sorted(versions))

def key(v):
    return tuple(int(x) for x in v.split("."))
print(sorted(versions, key=key))`,a:"['1.10.0', '1.2.11', '1.9.0']\n['1.2.11', '1.9.0', '1.10.0']",why:"Strings compare character by character, so \"1.10\" sorts before \"1.9\". Turning each part into an int and comparing tuples gives the real order."},
 {k:"out",q:"What does this print?",code:R`def caret_ok(v, base):
    pv = tuple(map(int, v.split(".")))
    pb = tuple(map(int, base.split(".")))
    if pv < pb:
        return False
    if pb[0] == 0:
        return pv[:2] == pb[:2]
    return pv[0] == pb[0]

print([caret_ok(v, "1.4.2") for v in ["1.4.2", "1.9.0", "2.0.0"]],
      [caret_ok(v, "0.3.1") for v in ["0.3.9", "0.4.0"]])`,a:"[True, True, False] [True, False]",why:"Caret keeps the leftmost non-zero part fixed. For 1.x that's the major; for 0.3.x it's the minor, because 0.x minors may break things."},
 {k:"val",q:"What is the next version?",code:R`current = (1, 4, 2)
changes = ["fix: handle empty cart", "feat: add coupon codes", "docs: typo"]

major, minor, patch = current
if any(c.startswith("feat") for c in changes):
    nxt = (major, minor + 1, 0)
elif any(c.startswith("fix") for c in changes):
    nxt = (major, minor, patch + 1)
else:
    nxt = current
answer = ".".join(map(str, nxt))`,a:"1.5.0",ev:"answer",why:"A new feature means a minor bump, and the patch resets to 0. The fix is included in that release; docs changes don't release anything."},
 {k:"pick",q:"Which line in this application's requirements file is most likely to break a future build?",code:R`requests==2.32.3
pydantic>=2.0
sqlalchemy~=2.0.30
fastapi==0.115.6`,o:["line 1","line 2","line 3","line 4"],a:1,why:"<code>pydantic&gt;=2.0</code> has no upper bound, so a future 3.0 with breaking changes would be installed automatically. <code>~=2.0.30</code> means ≥ 2.0.30, &lt; 2.1. Best of all for an app: a lockfile with exact versions and a bot that proposes updates with CI."}],
sum:`<p><b>Semantic versioning</b> (MAJOR.MINOR.PATCH) makes a version a promise: patch = compatible fixes, minor = compatible features, major = breaking changes. Pre-releases (<code>2.0.0-rc.1</code>) sort before their release, and <b>0.x</b> versions promise nothing. Compare versions numerically, never as strings.</p><p><b>Ranges</b> say what you accept: caret <code>^1.4.2</code> (same major), tilde <code>~1.4.2</code> (same minor), Python's <code>~=</code> and explicit bounds like <code>&gt;=1.4,&lt;2</code>. <b>Libraries</b> declare ranges so resolvers can combine them; <b>applications</b> pin exact versions in a <b>lockfile</b> for reproducible builds, and update regularly with bots (Dependabot, Renovate) and CI. Conventional commits let tools pick the next version automatically.</p>`,
gl:[["semantic versioning","MAJOR.MINOR.PATCH, where each part signals breaking changes, features or fixes."],["pre-release","A version like 1.0.0-rc.1 that comes before the release it names."],["caret range","^1.4.2: any version ≥ 1.4.2 with the same major. Below 1.0 it is stricter: ^0.3.1 keeps the minor, and ^0.0.3 allows only 0.0.3."],["tilde range","~1.4.2: any version ≥ 1.4.2 with the same major and minor."],["lockfile","A file recording the exact resolved version of every dependency, for reproducible installs."],["conventional commits","A commit message format (feat:, fix:, feat!:) that tools use to choose the next version."],["dependency hell","When dependencies require incompatible versions of the same package."]],
q:[{q:"How do you keep dependencies up to date without breaking production?",a:`<p>Pin exact versions in a lockfile so builds are reproducible. Run a bot (Dependabot or Renovate) that opens small, frequent update PRs; CI runs the full test suite on each. Merge patch and minor updates routinely (auto-merge if tests pass), and handle majors deliberately: read the changelog, fix deprecation warnings first, upgrade one at a time. Watch security advisories (pip-audit, npm audit) and keep the number of dependencies small.</p>`},
 {q:"What counts as a breaking change in a library?",a:`<p>Anything that can make correct existing user code fail or behave differently: removing or renaming a public function, class or parameter; changing a parameter's meaning or default; changing return types or raised exceptions; dropping support for a Python version; and changing documented behaviour. Adding an optional parameter or a new function is not breaking. Good practice is to deprecate first (warn for a release or two) and remove in the next major.</p>`}],
exr:"xi12",
vbest:{y:"GD1eajzSApQ",t:"How to Avoid Dependency Hell in Programming",c:"ArjanCodes",m:"5:20"},
vmore:[["Semantic Versioning 2.0.0 (the specification)","https://semver.org/","the official rules, including pre-release precedence"],["Python version specifiers","https://packaging.python.org/en/latest/specifications/version-specifiers/","how ~=, ==, != and ranges work in Python packaging"],["Conventional Commits","https://www.conventionalcommits.org/en/v1.0.0/","the commit format release tools read"]]});

MORE({id:"swe.vscode",
hook:{s:`<p>Two engineers are asked to rename a method used in 40 files. One opens each file, searches, and edits by hand for 25 minutes, missing two call sites and accidentally renaming a string in a log message. The other presses F2 on the method name, types the new name, and the editor updates every real reference in two seconds. Then a pre-commit hook formats, lints and type-checks the change before it's even committed.</p>`,
 q:`Which tools and settings make everyday coding faster and catch mistakes before review?`,
 a:`a well-set-up environment does the mechanical work: language-aware navigation and refactoring, format and lint on save, type checking, a debugger, and the same checks in pre-commit and CI from one config file. You'll learn what to set up for a Python project and why each piece earns its place.`},
obj:["Use language-aware editor features: go to definition, find references, rename symbol, multi-cursor, command palette","Set up a Python project's quality tools (venv, ruff, a type checker, pytest) configured in pyproject.toml","Run the same checks automatically with pre-commit hooks and CI, and use the debugger instead of print"],
pit:["Find-and-replace for renames: it hits strings, comments and unrelated names. Use the language server's rename symbol.","Different settings on every laptop: put formatter, linter and type-checker config in pyproject.toml (and .editorconfig) in the repo.","Checks that only run in CI: you wait 10 minutes to learn about a missing import. Run them on save and in pre-commit too.","Debugging only with print: a breakpoint lets you inspect every variable and step through without re-running."],
mcq:[["You want to rename a function and every real call to it, but not the same word inside strings or comments. What do you use?",["Find and Replace, set to whole words only","The editor's Rename Symbol command (F2)","A regex for the name followed by a bracket"],1,"Rename Symbol uses the language server's understanding of the code (scopes, imports, references), so it changes exactly the identifiers that refer to that function."],
 ["What does a <b>pre-commit hook</b> give a team?",["A server that tests a branch before the merge","Checks that run by themselves before each commit","A rule that a teammate must approve each commit"],1,"Hooks run the formatter, the linter, the type checker and a secret scan in seconds, on every developer's machine, in the same versions. So small problems don't reach the review. CI runs the same checks again as the source of truth."],
 ["Which file is the modern single place for a Python project's metadata and tool settings (ruff, pytest, mypy)?",["setup.cfg","pyproject.toml","requirements.txt","Makefile"],1,"pyproject.toml holds the project metadata (name, dependencies) and <code>[tool.*]</code> tables for most tools. requirements.txt or a lockfile records pinned versions."],
 {k:"out",q:"What does this print? (Reading a pyproject.toml.)",code:R`import tomllib

text = """[project]
name = "shop-api"
dependencies = ["fastapi>=0.115", "sqlalchemy>=2.0"]
[tool.ruff]
line-length = 100
[tool.ruff.lint]
select = ["E", "F", "B"]"""
cfg = tomllib.loads(text)
print(cfg["tool"]["ruff"]["line-length"], len(cfg["project"]["dependencies"]), cfg["tool"]["ruff"]["lint"]["select"][-1])`,a:"100 2 B",why:"TOML tables like <code>[tool.ruff.lint]</code> become nested dicts. Every tool reads its own <code>[tool.x]</code> section, so one committed file configures them all for everyone."},
 {k:"out",q:"What does this print? (Normalising keyboard shortcuts to find conflicts.)",code:R`ORDER = ["ctrl", "shift", "alt", "meta"]

def norm(key):
    parts = ["meta" if p == "cmd" else p for p in key.lower().split("+")]
    mods = sorted((p for p in parts if p in ORDER), key=ORDER.index)
    return "+".join(mods + [p for p in parts if p not in ORDER])

print(norm("Shift+Ctrl+P"), norm("cmd+alt+x") == norm("Alt+Meta+X"))`,a:"ctrl+shift+p True",why:"Putting modifiers in a fixed order and mapping aliases (cmd = meta) makes equivalent shortcuts compare equal, which is how an editor detects two commands bound to the same keys."},
 {k:"val",q:"A pre-commit config runs these hooks in order and stops at the first failure. How many hooks run?",code:R`hooks = [("ruff-format", True), ("ruff-check", True), ("mypy", False), ("pytest-fast", True)]

ran = 0
for name, passes in hooks:
    ran += 1
    if not passes:
        break`,a:"3",ev:"ran",why:"Formatting and linting pass, mypy fails, and the commit is stopped there: three hooks ran. Ordering cheap, fast checks first gives quick feedback."},
 {k:"pick",q:"Which line should be replaced by a breakpoint while investigating why <code>total</code> is wrong?",code:R`def checkout(cart):
    total = 0
    for item in cart:
        total += item.price * item.qty
        print("DEBUG", item, total)
    return apply_discount(total)`,o:["line 2","line 3","line 4","line 5"],a:3,why:"<code>breakpoint()</code> (or a breakpoint set in the editor) pauses there with every variable inspectable and lets you step into <code>apply_discount</code>, with no debug prints to forget to remove before committing."}],
sum:`<p>Your editor is a daily tool, so learn its power features: <b>go to definition</b>, <b>find references</b>, <b>rename symbol</b>, multi-cursor editing, the command palette, the integrated terminal and the <b>debugger</b> (breakpoints, stepping, watching variables). Language servers (Pylance/pyright) make navigation and refactoring safe because they understand the code, not just the text.</p><p>For a Python project, put everything in the repo: a virtual environment (uv or venv), <b>pyproject.toml</b> configuring ruff (format and lint), a type checker (mypy or pyright) and pytest, plus <b>pre-commit</b> hooks and <b>CI</b> running the same checks. Then every machine behaves the same, and reviews can focus on design instead of style.</p>`,
gl:[["language server","A background process (LSP) that gives editors code intelligence: completion, definitions, references, renames."],["rename symbol","A refactoring that renames an identifier and all references to it, scope-aware."],["linter","A tool that flags likely bugs and style issues, e.g. ruff."],["formatter","A tool that rewrites code into one consistent style, e.g. ruff format or black."],["type checker","A tool that checks type hints statically, e.g. mypy or pyright."],["pre-commit hook","A script git runs before creating a commit; failing it blocks the commit."],["pyproject.toml","The standard Python project file for metadata, dependencies and tool settings."]],
q:[{q:"A three-year-old project has no formatter and no linter. How do you add them?",a:R`<p>In two steps, because they carry different risks.</p>
<p><b>The formatter, all at once.</b> One commit changes the layout of every file, and nothing else. I pick a quiet day, because every open branch can conflict with it. <code>git blame</code> shows who changed a line last, and after this commit that would be me, for every line it changed. So I tell it to skip the commit (<code>--ignore-revs-file</code>).</p>
<p><b>The linter, rule by rule.</b> If it prints 3,000 warnings on the first day, everybody learns to ignore it. So I start with the rules that find real bugs, such as names that don't exist. I fix what they find, and let CI block new cases. Then comes the next rule.</p>
<p>All settings go into <code>pyproject.toml</code>, so that every editor and CI agree.</p>`,f:[["Why not format each file when somebody changes it anyway?","Then for months every pull request mixes a real change with many lines that only look different, and reviewers can't find the change. One big, boring commit is easier to live with."],["The checks pass on your laptop but fail in CI. What do you look at first?","The versions: a newer linter can know more rules, so use the same version in both places. Then the files: a pre-commit hook normally checks only the files in the commit, and CI checks all of them."]]},
 {q:"What's your debugging workflow in an editor?",a:`<p>Reproduce with a test or launch configuration, set a breakpoint just before the suspicious code (or a conditional breakpoint for one specific case), run under the debugger, inspect variables and the call stack, step into calls, and use the debug console to evaluate expressions. Logpoints print without editing code. Once found, write a regression test and fix. It's much faster than adding and removing prints.</p>`}],
exr:"xi13",
vbest:{y:"QnM1nVzrkx8",t:"Lecture 3: Development Environment and Tools",c:"Missing Semester",m:"53:49"},
vmore:[["Editors (Vim): lecture notes","https://missing.csail.mit.edu/2020/editors/","why it pays to master one editor deeply"],["Basic editing in VS Code (official docs)","https://code.visualstudio.com/docs/editing/codebasics","multi-cursor, selection and navigation shortcuts"]]});

MORE({id:"swe.refactor",
hook:{s:`<p>The invoicing module is a 2,000-line function with no tests. A new tax rule must go in by the end of the month. Last time someone "cleaned it up" in one big change, invoices went out wrong for a week and the change was reverted. Nobody wants to touch it, so every new rule is another <code>if</code> bolted onto the end.</p>`,
 q:`How do you improve code like this without breaking it, when you can't even be sure what it currently does?`,
 a:`refactoring means changing structure without changing behaviour, in small verified steps. You'll learn to pin current behaviour with characterisation tests, the standard moves (extract, rename, inline, replace conditional with a table), the smells that call for them, and strategies like strangler fig for big changes.`},
obj:["Define refactoring and pin existing behaviour with characterisation tests before changing code","Apply common refactorings (rename, extract function, replace magic values and conditionals) in small verified steps","Plan large changes with strangler fig, branch by abstraction or parallel runs instead of a rewrite"],
pit:["Mixing a refactor and a behaviour change in one commit: if something breaks, you can't tell which part did it, and review is harder.","Refactoring without tests: you're just editing and hoping.","\"Fixing\" odd behaviour while refactoring: callers may rely on it. Pin it, finish the refactor, then change it deliberately.","The big rewrite: it takes longer than planned, the old system keeps changing, and you lose years of bug fixes hidden in the old code."],
mcq:[["Which of these is a refactoring?",["Adding a check for empty input to a long function","Moving a 30-line block out into a well-named function","Cleaning up a loop so that it no longer skips the last item"],1,"Refactoring changes structure, not behaviour: the moved block still does the same. A new check and a loop that no longer skips an item change what the code does, so they belong in separate commits."],
 ["You must change a legacy function with no tests. What do you write first?",["Tests for what it should do according to the docs","Tests that record what it does now, odd results included","A clean new version, then tests that show it's right"],1,"These are characterisation tests: they pin current behaviour, so any change in output during the refactor is flagged. Only after the refactor do you change behaviour on purpose."],
 ["What is the <b>strangler fig</b> pattern?",["Running old and new code on the same input and comparing the results","Moving features to new code one by one, until the old system can go","Rewriting the system next to the old one and switching over in one go"],1,"Named after a vine that grows around a tree, it lets you replace a system incrementally, each step small and reversible, rather than in one risky switch-over. Comparing the results of old and new code is a parallel run."],
 {k:"out",q:"What does this print? (Replace conditional with a lookup table.)",code:R`def shipping_old(zone):
    if zone == "local": return 3
    elif zone == "national": return 7
    elif zone == "intl": return 20
    return None

RATES = {"local": 3, "national": 7, "intl": 20}
def shipping_new(zone):
    return RATES.get(zone)

print(all(shipping_old(z) == shipping_new(z) for z in ["local", "national", "intl", "moon"]))`,a:"True",why:"The refactored version keeps the exact behaviour, including <code>None</code> for unknown zones, and comparing old and new on the same inputs is a mini characterisation test. Adding a zone is now one table entry."},
 {k:"out",q:"What does this print? (A characterisation test records current output.)",code:R`def legacy_fee(amount):
    if amount > 100:
        return round(amount * 0.02, 2)
    return 1 if amount > 0 else 0

golden = {a: legacy_fee(a) for a in [-5, 0, 50, 100, 101, 250]}
print(golden)`,a:"{-5: 0, 0: 0, 50: 1, 100: 1, 101: 2.02, 250: 5.0}",why:"Golden values capture what the code does today, quirks included (exactly 100 pays 1, not 2.0). Every refactoring step is checked against them."},
 {k:"val",q:"Duplicate-code detection: how many times does the block <code>(\"total = 0\", \"for r in rows:\")</code> start in <code>kept</code>?",code:R`kept = ["total = 0", "for r in rows:", "total += r.x",
        "print(total)",
        "total = 0", "for r in rows:", "total += r.y"]
block = ("total = 0", "for r in rows:")
count = sum(1 for i in range(len(kept) - 1) if tuple(kept[i:i + 2]) == block)`,a:"2",ev:"count",why:"Sliding a window of 2 lines finds the block twice. Duplicated logic like this is the classic smell that an <i>extract function</i> refactoring removes."},
 {k:"pick",q:"A refactoring commit contains these changes. Which one should be moved to its own commit?",code:R`1  rename calc() to invoice_total()
2  extract tax lines into tax_for(items)
3  change the rounding from round() to Decimal ROUND_HALF_UP
4  replace 0.2 with the constant VAT_RATE`,o:["change 1","change 2","change 3","change 4"],a:2,why:"Changing rounding changes results (e.g. 2.675 rounds differently), so it's a behaviour change. It deserves its own commit, tests and review. The other three keep behaviour identical."}],
sum:`<p><b>Refactoring</b> changes the structure of code without changing its behaviour, in small steps that each keep the tests green. If tests are missing, first write <b>characterisation tests</b> that pin what the code does today, quirks included. Standard moves: rename, extract function or variable, inline, move, introduce a parameter object, replace magic values with constants, replace a conditional with a lookup table or polymorphism. Smells that invite them: long functions, duplication, long parameter lists, feature envy, shotgun surgery.</p><p>Keep refactors in separate commits from behaviour changes. For large changes, avoid the big-bang rewrite: use <b>strangler fig</b> (route features to new code piece by piece), <b>branch by abstraction</b> (an interface with old and new implementations behind a flag) and <b>parallel runs</b> (compare old and new outputs in production) so every step is small and reversible.</p>`,
gl:[["refactoring","Changing code's structure without changing its observable behaviour."],["characterisation test","A test that records what existing code currently does, so changes in behaviour are detected."],["extract function","Moving a block of code into a new, well-named function."],["code smell","A surface symptom (long function, duplication, feature envy) suggesting a refactoring."],["strangler fig","Replacing a system incrementally by routing functionality to new code until the old can be removed."],["branch by abstraction","Introducing an interface so old and new implementations can coexist and be switched safely."],["parallel run","Running old and new code on the same inputs and comparing results before switching."]],
q:[{q:"What's a code smell? Name a few and the refactoring for each.",a:`<p>A surface sign that the design may be getting in the way. <b>Long function</b> → extract function. <b>Duplicated code</b> → extract and reuse. <b>Long parameter list</b> → introduce a parameter object. <b>Feature envy</b> (a method mostly using another object's data) → move method. <b>Switch on type everywhere</b> → replace conditional with polymorphism or a table. <b>Magic numbers</b> → named constants. <b>Shotgun surgery</b> (one change touches many files) → move related code together.</p>`}],
exr:"xi14",
vbest:{y:"P_6eDL1aqtA",t:"Working Effectively with Legacy Code • Michael Feathers & Christian Clausen • GOTO 2023",c:"GOTO Conferences",m:"45:42"},
vmore:[["Refactoring catalog (Martin Fowler)","https://refactoring.com/catalog/","every named refactoring with before/after code"],["Strangler Fig Application (Martin Fowler)","https://martinfowler.com/bliki/StranglerFigApplication.html","the pattern for replacing systems incrementally"]]});
}
