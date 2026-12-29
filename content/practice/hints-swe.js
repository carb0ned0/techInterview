// Software engineering practice: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems
// so every lesson has an understand → use → think-it-through set (small runnable models of shells, git,
// tests, linters and release tools), and 3-level hints for the older problems.
{
// ---------- swe.cli ----------
P({id:"xi1",tp:"eng",c:"swe.cli",t:"How the shell finds and chains commands (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three small functions model what the shell does for you. <code>which(cmd, path, installed)</code>: <code>path</code> is a PATH string like <code>"/a/bin:/usr/bin"</code> and <code>installed</code> maps a directory to the commands in it; return <code>"dir/cmd"</code> for the <b>first</b> directory in PATH that has the command, or <code>None</code>. <code>chain(steps)</code> runs <code>a &amp;&amp; b || c</code>-style chains: each step is <code>(op, name, exit_code)</code> where op is <code>None</code> for the first step, <code>"&amp;&amp;"</code> (run only if the current status is 0) or <code>"||"</code> (run only if the status is non-zero); a skipped step leaves the status unchanged. Return <code>(names that ran, final status)</code>. <code>count_lines(lines)</code> does <code>sort | uniq -c | sort -rn</code>: return <code>(count, line)</code> pairs, most frequent first, ties in alphabetical order. Fill the blanks.`,
sig:"which(cmd, path, installed), chain(steps), count_lines(lines)",
st:R`def which(cmd, path, installed):
    for d in path.split(___):
        if cmd in installed.get(d, ()):
            return d + "/" + cmd
    return ___

def chain(steps):
    ran, status = [], 0
    for op, name, code in steps:
        if op == "&&" and status ___ 0:
            continue
        if op == "||" and status == 0:
            continue
        ran.append(name)
        status = ___
    return ran, status

def count_lines(lines):
    counts = {}
    for line in lines:
        counts[line] = counts.get(line, 0) + 1
    return sorted(((c, l) for l, c in counts.items()), key=lambda p: (___, p[1]))`,
T:[["which('python3', '/home/me/.venv/bin:/usr/bin', {'/usr/bin': ['python3', 'ls'], '/home/me/.venv/bin': ['python3']})","'/home/me/.venv/bin/python3'"],["which('ls', '/home/me/.venv/bin:/usr/bin', {'/usr/bin': ['python3', 'ls'], '/home/me/.venv/bin': ['python3']})","'/usr/bin/ls'"],["which('ruby', '/usr/bin', {'/usr/bin': ['ls']})","None"],["chain([(None, 'test', 1), ('&&', 'deploy', 0), ('||', 'alert', 0)])","(['test', 'alert'], 0)"],["chain([(None, 'build', 0), ('&&', 'test', 0), ('||', 'alert', 0)])","(['build', 'test'], 0)"],["count_lines(['/cart', '/home', '/cart', '/api', '/home', '/cart'])","[(3, '/cart'), (2, '/home'), (1, '/api')]"]],
h:["PATH entries are separated by colons.","&& runs on success (status 0) only.","Sort by count descending, then by line."],
hz:["The shell searches PATH directories in order and runs the first match. Every command ends with an exit code (0 = success) and <code>&amp;&amp;</code>/<code>||</code> look at the most recent one. <code>uniq -c</code> counts equal lines once <code>sort</code> has brought them together.","<code>which</code> splits PATH and returns at the first hit, or nothing. In <code>chain</code>, a step guarded by && is skipped unless the status is 0; when a step runs, its exit code becomes the status. <code>count_lines</code> sorts pairs by negative count so big counts come first, then by line.","Blanks, in order: <code>\":\"</code>, <code>None</code>, <code>!=</code>, <code>code</code>, <code>-p[0]</code>."],
sol:R`def which(cmd, path, installed):
    for d in path.split(":"):
        if cmd in installed.get(d, ()):
            return d + "/" + cmd
    return None

def chain(steps):
    ran, status = [], 0
    for op, name, code in steps:
        if op == "&&" and status != 0:
            continue
        if op == "||" and status == 0:
            continue
        ran.append(name)
        status = code
    return ran, status

def count_lines(lines):
    counts = {}
    for line in lines:
        counts[line] = counts.get(line, 0) + 1
    return sorted(((c, l) for l, c in counts.items()), key=lambda p: (-p[0], p[1]))`,
why:`These are the three mechanisms behind almost every one-liner: PATH decides <i>which</i> program runs (and is all a virtual environment changes), exit codes decide <i>whether</i> the next one runs, and counting sorted lines turns a log into an answer.`,
w:["Hard-code program locations and run every step regardless of failures.","Search PATH in order, gate steps on the last exit code, count equal lines.",["split PATH on ':' and return the first hit","&& skips unless status is 0; || skips unless status is non-zero","a step that runs sets status to its exit code","sort by (-count, line)"],"Resetting the status when a step is skipped: in a && b || c, a failure must flow past b to c."]});

P({id:"ni1",tp:"eng",c:"swe.cli",t:"chmod numbers from ls -l permissions",d:"E",pr:1,
p:`<code>ls -l</code> shows permissions as 9 characters, like <code>rwxr-xr--</code>: three groups (owner, group, others), each with r (read), w (write), x (execute) or <code>-</code>. <code>chmod</code> uses one octal digit per group, where r = 4, w = 2 and x = 1 are added up. Write <code>to_octal(perms)</code> returning the 3-digit string (e.g. <code>"754"</code>), and <code>to_symbolic(octal)</code> doing the reverse.`,
sig:"to_octal(perms), to_symbolic(octal)",st:R`def to_octal(perms):
    pass

def to_symbolic(octal):
    pass`,
cons:["perms is exactly 9 characters from r, w, x and -, in rwx order per group","octal is exactly 3 digits from 0 to 7"],
T:[["to_octal('rwxr-xr--')","'754'"],["to_octal('rw-r--r--')","'644'"],["to_octal('---------')","'000'"],["to_symbolic('755')","'rwxr-xr-x'"],["to_symbolic('600')","'rw-------'"],["all(to_octal(to_symbolic(f'{a}{b}{c}')) == f'{a}{b}{c}' for a in range(8) for b in range(8) for c in range(8))","True"]],
h:["Handle the string three characters at a time."],
hz:["Unix permissions are three groups of three bits: read (4), write (2), execute (1), for owner, group and others. The octal digit for a group is the sum of the bits that are set.","Slice the 9 characters into 3 groups. For each group, add 4 if the first char is r, 2 if the second is w, 1 if the third is x. For the reverse, test each bit of a digit with <code>&amp;</code>.","<code>to_octal</code>: for i in 0, 3, 6, take <code>perms[i:i+3]</code> and build the digit; join the 3 digits. <code>to_symbolic</code>: for each digit d, output <code>\"r\" if d &amp; 4 else \"-\"</code>, then w with 2, then x with 1."],
sol:R`def to_octal(perms):
    digits = []
    for i in range(0, 9, 3):
        r, w, x = perms[i:i + 3]
        digits.append(str((r == "r") * 4 + (w == "w") * 2 + (x == "x") * 1))
    return "".join(digits)

def to_symbolic(octal):
    out = ""
    for ch in octal:
        d = int(ch)
        out += ("r" if d & 4 else "-") + ("w" if d & 2 else "-") + ("x" if d & 1 else "-")
    return out`,
why:`<code>chmod 755 deploy.sh</code> and <code>chmod u=rwx,go=rx deploy.sh</code> mean the same thing. Reading permissions fluently matters for scripts that won't run ("Permission denied") and for keys that must not be world-readable (ssh insists on 600).`,
w:["Memorise common modes like 755 and 644.","Each group is three bits: r=4, w=2, x=1; sum them.",["slice into 3 groups of 3","sum the set bits per group","reverse: test bits 4, 2, 1 of each digit"],"Mixing up the order: the first digit is the owner, the last is everyone else."]});

P({id:"ni2",tp:"eng",c:"swe.cli",t:"Split a command line like the shell",d:"H",pr:2,
p:`Before running anything, the shell splits a line into words. Write <code>split_cmd(line, env)</code> with these rules. Unquoted whitespace separates words (several spaces count as one). Inside <b>single quotes</b> everything is literal. Inside <b>double quotes</b> spaces are kept, <code>$NAME</code> is expanded, and a backslash escapes the next character. Outside quotes, a backslash escapes the next character and <code>$NAME</code> is expanded too. A NAME is letters, digits and underscores; an unset variable expands to an empty string. Quotes join with neighbouring text into one word (<code>a"b c"d</code> is the word <code>ab cd</code>), and <code>""</code> on its own is an empty word. An unclosed quote raises <code>ValueError</code>. Return the list of words.`,
sig:"split_cmd(line, env)",st:R`def split_cmd(line, env):
    pass`,
cons:["0 ≤ len(line) ≤ 1000","env maps names to strings","A $ not followed by a name character is a literal $"],
T:[["split_cmd('ls   -la  /tmp', {})","['ls', '-la', '/tmp']"],["split_cmd('echo \"hello world\" \\'$HOME stays\\'', {'HOME': '/home/me'})","['echo', 'hello world', '$HOME stays']"],["split_cmd('cd $HOME/src', {'HOME': '/home/me'})","['cd', '/home/me/src']"],["split_cmd('echo a\"b c\"d \"\" e', {})","['echo', 'ab cd', '', 'e']"],["split_cmd('echo $MISSING. costs \\\\$5', {})","['echo', '.', 'costs', '$5']"],["split_cmd('echo \"say \\\\\"hi\\\\\"\"', {})","['echo', 'say \"hi\"']"],["err(lambda: split_cmd('echo \"oops', {}))","'ValueError'"]],
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
h:["Walk the line one character at a time with a small state: the current word, whether a word has started, and the quote you're inside."],
hz:["A shell lexer is a state machine over characters: outside quotes, inside single quotes, inside double quotes. Variable expansion and escapes depend on the state; whitespace only ends a word outside quotes.","Keep <code>cur</code> (characters of the word so far) and <code>started</code> (so <code>\"\"</code> still makes a word). Outside quotes: whitespace flushes the word if started; a quote switches state and marks started; backslash adds the next char; <code>$</code> reads a name and adds its value. In single quotes, copy until the closing quote. In double quotes, handle backslash and <code>$</code>, copy the rest.","Loop with an index i. Write a helper that, at a <code>$</code>, reads name characters and returns (value, new index), or a literal <code>$</code> if no name follows. On a quote, scan forward to the matching quote, building characters; if you reach the end first, raise ValueError. At the end, flush the last word if started."],
sol:R`def split_cmd(line, env):
    words, cur, started, i, n = [], [], False, 0, len(line)

    def var(i):
        j = i + 1
        while j < n and (line[j].isalnum() or line[j] == "_"):
            j += 1
        if j == i + 1:
            return "$", i + 1
        return env.get(line[i + 1:j], ""), j

    while i < n:
        c = line[i]
        if c.isspace():
            if started:
                words.append("".join(cur))
                cur, started = [], False
            i += 1
        elif c == "\\":
            if i + 1 < n:
                cur.append(line[i + 1])
            started = True
            i += 2
        elif c == "$":
            val, i = var(i)
            cur.append(val)
            started = True
        elif c == "'":
            j = line.find("'", i + 1)
            if j < 0:
                raise ValueError("unclosed single quote")
            cur.append(line[i + 1:j])
            started = True
            i = j + 1
        elif c == '"':
            i += 1
            started = True
            while True:
                if i >= n:
                    raise ValueError("unclosed double quote")
                c = line[i]
                if c == '"':
                    i += 1
                    break
                if c == "\\" and i + 1 < n:
                    cur.append(line[i + 1])
                    i += 2
                elif c == "$":
                    val, i = var(i)
                    cur.append(val)
                else:
                    cur.append(c)
                    i += 1
        else:
            cur.append(c)
            started = True
            i += 1
    if started:
        words.append("".join(cur))
    return words`,
why:`Most "it works in my terminal but not in the script" bugs are quoting bugs: an unquoted <code>$FILE</code> with a space in it becomes two arguments. Knowing exactly how the shell splits words tells you when to quote (almost always: <code>"$FILE"</code>), and why Python's <code>subprocess.run([...])</code> with a list avoids the problem entirely.`,
w:["Split on spaces with str.split().","A character-by-character state machine: outside, single-quoted, double-quoted.",["whitespace ends a word only outside quotes","single quotes copy literally","double quotes expand $NAME and honour backslashes","track 'started' so \"\" is an empty word","unclosed quote → ValueError"],"Dropping empty words, or expanding variables inside single quotes."]});

// ---------- swe.git ----------
P({id:"xi2",tp:"eng",c:"swe.git",t:"A tiny git: blobs, commits and branches (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Model git's core. <code>blob_id(data)</code> returns the SHA-1 hex digest of <code>b"blob " + str(len(data)).encode() + b"\\0" + data</code>, exactly like <code>git hash-object</code>. <code>Repo()</code> starts on branch <code>"main"</code> with no commits. <code>commit(files, message)</code> stores each file's bytes under its blob id (so identical contents are stored once), creates a commit dict <code>{"tree": {path: blob_id}, "parent": the current branch's commit or None, "message": message}</code> whose id is the first 8 hex characters of the SHA-1 of <code>repr(commit).encode()</code>, moves the <b>current branch</b> to it and returns the id. <code>branch(name)</code> creates a branch pointing at the current commit; <code>switch(name)</code> changes the current branch; <code>log()</code> returns messages from the current branch's commit back through parents. Fill the blanks.`,
sig:"blob_id(data); Repo() with commit(files, message), branch(name), switch(name), log()",
st:R`import hashlib

def blob_id(data):
    header = b"blob " + str(len(data)).encode() + b"\0"
    return hashlib.sha1(header + ___).hexdigest()

class Repo:
    def __init__(self):
        self.objects = {}
        self.commits = {}
        self.branches = {"main": None}
        self.current = "main"

    def commit(self, files, message):
        tree = {}
        for path, data in files.items():
            bid = blob_id(data)
            self.objects[bid] = data
            tree[path] = bid
        c = {"tree": tree, "parent": self.branches[___], "message": message}
        cid = hashlib.sha1(repr(c).encode()).hexdigest()[:8]
        self.commits[cid] = c
        self.branches[self.current] = ___
        return cid

    def branch(self, name):
        self.branches[name] = self.branches[self.current]

    def switch(self, name):
        self.current = name

    def log(self):
        out, cid = [], self.branches[self.current]
        while cid is not None:
            out.append(self.commits[cid]["message"])
            cid = self.commits[cid][___]
        return out`,
T:[["blob_id(b'hello\\n')","'ce013625030ba8dba906f756967f9e9ca394464a'"],["blob_id(b'')","'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391'"],["(lambda r: (r.commit({'a.txt': b'hi'}, 'one'), r.commit({'a.txt': b'hi', 'b.txt': b'hi'}, 'two'), r.log(), len(r.objects))[2:])(Repo())","(['two', 'one'], 1)"],["(lambda r: (r.commit({'a': b'1'}, 'base'), r.branch('feature'), r.switch('feature'), r.commit({'a': b'2'}, 'feat'), r.switch('main'), r.log())[-1])(Repo())","['base']"],["(lambda r: (r.commit({'a': b'1'}, 'base'), r.branch('feature'), r.switch('feature'), r.commit({'a': b'2'}, 'feat'), r.log())[-1])(Repo())","['feat', 'base']"]],
h:["The header is followed by the file's bytes.","A new commit's parent is whatever the current branch points to.","Committing moves the current branch to the new commit."],
hz:["Git names every object by the hash of its content; a commit records a tree, its parent and a message; a branch is just a name for a commit, and HEAD (here <code>current</code>) says which branch moves when you commit.","Hash header + data. When committing, the parent is the commit the current branch points to now; after creating the commit, point the current branch at its id. <code>log</code> follows the parent links until None.","Blanks, in order: <code>data</code>, <code>self.current</code>, <code>cid</code>, <code>\"parent\"</code>."],
sol:R`import hashlib

def blob_id(data):
    header = b"blob " + str(len(data)).encode() + b"\0"
    return hashlib.sha1(header + data).hexdigest()

class Repo:
    def __init__(self):
        self.objects = {}
        self.commits = {}
        self.branches = {"main": None}
        self.current = "main"

    def commit(self, files, message):
        tree = {}
        for path, data in files.items():
            bid = blob_id(data)
            self.objects[bid] = data
            tree[path] = bid
        c = {"tree": tree, "parent": self.branches[self.current], "message": message}
        cid = hashlib.sha1(repr(c).encode()).hexdigest()[:8]
        self.commits[cid] = c
        self.branches[self.current] = cid
        return cid

    def branch(self, name):
        self.branches[name] = self.branches[self.current]

    def switch(self, name):
        self.current = name

    def log(self):
        out, cid = [], self.branches[self.current]
        while cid is not None:
            out.append(self.commits[cid]["message"])
            cid = self.commits[cid]["parent"]
        return out`,
why:`This is genuinely how git works: <code>blob_id(b"hello\\n")</code> gives the same id git does. Content addressing deduplicates identical files and makes history tamper-evident; branches are cheap because they're just pointers; and "feature" and "main" diverge simply because each moved its own pointer.`,
w:["Think of a branch as a copy of the files.","Objects named by content hash; commits chain to parents; branches are movable names.",["hash header + data","parent = current branch's commit","move the current branch to the new commit","log follows parent links"],"Moving 'main' instead of the current branch, so commits on a feature branch land on main."]});

P({id:"ni3",tp:"eng",c:"swe.git",t:"git status from three snapshots",d:"E",pr:1,
p:`<code>git status</code> compares three snapshots: <b>HEAD</b> (the last commit), the <b>index</b> (staging area) and the <b>working tree</b>. Each is a dict path → content. Write <code>status(head, index, work)</code> returning a dict with three sorted lists: <code>"staged"</code>: paths whose index content differs from HEAD (including new files added to the index and files removed from the index that were in HEAD); <code>"unstaged"</code>: paths tracked in the index whose working-tree content differs from the index (including files deleted from the working tree); <code>"untracked"</code>: paths in the working tree that are not in the index.`,
sig:"status(head, index, work)",st:R`def status(head, index, work):
    pass`,
cons:["Each snapshot has at most 10⁴ paths"],
T:[["status({'a': '1', 'b': '1'}, {'a': '2', 'b': '1'}, {'a': '2', 'b': '1'})","{'staged': ['a'], 'unstaged': [], 'untracked': []}"],["status({'a': '1'}, {'a': '1'}, {'a': '9', 'new.py': 'x'})","{'staged': [], 'unstaged': ['a'], 'untracked': ['new.py']}"],["status({'a': '1', 'old': '1'}, {'a': '1', 'c': '3'}, {'c': '4'})","{'staged': ['c', 'old'], 'unstaged': ['a', 'c'], 'untracked': []}"],["status({}, {}, {})","{'staged': [], 'unstaged': [], 'untracked': []}"]],
h:["Staged compares HEAD with the index; unstaged compares the index with the working tree."],
hz:["A commit snapshots the index, not the working tree. So there are two separate differences: HEAD vs index (what the next commit would change) and index vs working tree (edits not yet staged). Files git doesn't track at all are untracked.","Staged: every path in either HEAD or the index whose values differ (a missing side counts as different). Unstaged: every path in the index whose working-tree value differs or is missing. Untracked: working-tree paths not in the index.","Use <code>head.get(p) != index.get(p)</code> over the union of the two key sets; <code>work.get(p) != index[p]</code> over the index's keys; <code>set(work) - set(index)</code>. Sort each list."],
sol:R`def status(head, index, work):
    staged = sorted(p for p in set(head) | set(index) if head.get(p) != index.get(p))
    unstaged = sorted(p for p in index if work.get(p) != index[p])
    untracked = sorted(set(work) - set(index))
    return {"staged": staged, "unstaged": unstaged, "untracked": untracked}`,
why:`Once you see the three snapshots, commands make sense: <code>git add</code> copies working tree → index, <code>git commit</code> copies index → a new HEAD, <code>git restore --staged</code> copies HEAD → index, and <code>git diff</code> vs <code>git diff --staged</code> show the two different gaps.`,
w:["Compare the working tree with the last commit only.","Two gaps: HEAD↔index (staged) and index↔work (unstaged), plus untracked files.",["staged over head ∪ index keys","unstaged over index keys","untracked = work − index","sort each list"],"Forgetting deletions: a file removed from the working tree is an unstaged change, not nothing."]});

P({id:"ni4",tp:"eng",c:"swe.git",t:"What will git push send?",d:"H",pr:2,
p:`Commits form a graph: <code>parents</code> maps a commit id to the list of its parent ids (a merge commit has two; the first commit has none). Write <code>push_plan(parents, local, remote)</code> for pushing branch head <code>local</code> to a remote branch currently at <code>remote</code> (or <code>None</code> for a new branch). Return <code>(kind, commits)</code>: <code>commits</code> are the commits reachable from <code>local</code> but not from <code>remote</code> (what <code>git log remote..local</code> lists), ordered so that every commit comes after all of its parents in the list, ties broken by id; <code>kind</code> is <code>"up-to-date"</code> if the list is empty; otherwise <code>"fast-forward"</code> if remote is None or reachable from local, else <code>"rejected"</code> (the remote has commits you don't, so you'd need to pull or force).`,
sig:"push_plan(parents, local, remote)",st:R`def push_plan(parents, local, remote):
    pass`,
cons:["At most 10⁴ commits","Every id in a parents list is a key of parents"],
T:[["push_plan(G, 'E', 'C')","('fast-forward', ['D', 'E'])"],["push_plan(G, 'C', 'C')","('up-to-date', [])"],["push_plan(G, 'F', 'E')","('rejected', ['F'])"],["push_plan(G, 'B', None)","('fast-forward', ['A', 'B'])"],["push_plan(G, 'M', 'E')","('fast-forward', ['F', 'M'])"],["push_plan(G, 'C', 'E')","('up-to-date', [])"]],
setup:R`#  A - B - C - D - E        main
#       \           \
#        F - - - - - M      M merges E into F's line
G = {"A": [], "B": ["A"], "C": ["B"], "D": ["C"], "E": ["D"], "F": ["B"], "M": ["F", "E"]}`,
h:["Collect the ancestors of remote first; then walk back from local, stopping at anything the remote already has."],
hz:["Git's \"a..b\" means reachable from b but not from a. A push is a fast-forward only if the remote's commit is an ancestor of yours; otherwise the remote has history you'd overwrite. The commits must be sent parents-first (a topological order).","Compute <code>have</code> = everything reachable from remote (empty for None). Then collect everything reachable from local that isn't in <code>have</code>. Order them with a topological sort restricted to that set: a commit is ready when none of its parents are still waiting; pick the smallest ready id each time.","DFS from remote into a set. DFS from local, skipping commits in <code>have</code>, into <code>send</code>. Kahn's algorithm on <code>send</code> with a heap of ready ids (in-degree counts only parents inside <code>send</code>). If send is empty → up-to-date; else fast-forward if remote is None or remote is reachable from local; otherwise rejected."],
sol:R`import heapq

def reach(parents, start):
    seen, stack = set(), [start] if start else []
    while stack:
        c = stack.pop()
        if c not in seen:
            seen.add(c)
            stack.extend(parents[c])
    return seen

def push_plan(parents, local, remote):
    have = reach(parents, remote)
    mine = reach(parents, local)
    send = mine - have
    waiting = {c: sum(p in send for p in parents[c]) for c in send}
    children = {c: [] for c in send}
    for c in send:
        for p in parents[c]:
            if p in send:
                children[p].append(c)
    ready = [c for c, k in waiting.items() if k == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        c = heapq.heappop(ready)
        order.append(c)
        for ch in children[c]:
            waiting[ch] -= 1
            if waiting[ch] == 0:
                heapq.heappush(ready, ch)
    if not order:
        return "up-to-date", []
    kind = "fast-forward" if remote is None or remote in mine else "rejected"
    return kind, order`,
why:`"Updates were rejected because the remote contains work that you do not have locally" is this check: the remote's head isn't in your history. Pulling (merge or rebase) makes it an ancestor again; force-pushing would throw it away, which is why <code>--force-with-lease</code> exists.`,
w:["Compare the two branch heads only.","Set difference of ancestor sets, then a topological order; fast-forward iff remote ⊆ your history.",["ancestors of remote → have","ancestors of local minus have → send","Kahn's algorithm with a min-heap for ties","empty → up-to-date; remote in local's ancestors → fast-forward; else rejected"],"Listing commits newest first: the receiver needs parents before children."]});

// ---------- swe.gitadv ----------
P({id:"xi3",tp:"eng",c:"swe.gitadv",t:"Bisect, cherry-pick and reflog (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Three helpers model the power tools, and each has one bug. <code>bisect(commits, is_bad)</code>: <code>commits[0]</code> is known good and <code>commits[-1]</code> known bad; binary-search for the <b>first bad</b> commit, testing only commits strictly between, and return <code>(first_bad, tests_run)</code>. <code>cherry_pick(branch, commit)</code>: <code>branch</code> is a list of commit dicts <code>{"id", "msg", "parent"}</code>, oldest first; append a <b>new</b> commit with the same message, id <code>commit["id"] + "'"</code>, and parent = the id of the branch's last commit; the original must not change. <code>undo(reflog, steps)</code>: <code>reflog</code> lists the commit HEAD pointed to, oldest first; return where HEAD was <code>steps</code> moves ago (<code>steps=0</code> is now). Fix the code.`,
sig:"bisect(commits, is_bad), cherry_pick(branch, commit), undo(reflog, steps)",
st:R`def bisect(commits, is_bad):
    lo, hi, tests = 0, len(commits) - 1, 0
    while hi - lo > 1:
        mid = (lo + hi) // 2
        tests += 1
        if is_bad(commits[mid]):
            hi = mid
        else:
            lo = mid
    return commits[lo], tests

def cherry_pick(branch, commit):
    new = commit
    new["id"] = commit["id"] + "'"
    new["parent"] = branch[-1]["id"]
    branch.append(new)
    return branch

def undo(reflog, steps):
    return reflog[-steps]`,
T:[["bisect([f'c{i}' for i in range(100)], lambda c: int(c[1:]) >= 37)","('c37', 6)"],["bisect(['good', 'bad'], lambda c: True)","('bad', 0)"],["(lambda hot: (cherry_pick([{'id': 'r1', 'msg': 'release', 'parent': None}], hot), hot)[1])({'id': 'h9', 'msg': 'hotfix', 'parent': 'm5'})","{'id': 'h9', 'msg': 'hotfix', 'parent': 'm5'}"],["cherry_pick([{'id': 'r1', 'msg': 'release', 'parent': None}], {'id': 'h9', 'msg': 'hotfix', 'parent': 'm5'})[-1]","{'id': \"h9'\", 'msg': 'hotfix', 'parent': 'r1'}"],["undo(['a', 'b', 'c', 'd'], 0)","'d'"],["undo(['a', 'b', 'c', 'd'], 2)","'b'"]],
h:["When the loop ends, lo is the last good commit and hi the first bad one.","Copy the dict before changing it.","Index from the end: now is the last entry."],
hz:["Bisect keeps an invariant: commits[lo] is good, commits[hi] is bad. Cherry-pick creates a <i>new</i> commit (new id, new parent) and leaves the original alone. The reflog is a history of HEAD positions, newest last.","When <code>hi - lo == 1</code>, hi is the first bad commit, so return that. Cherry-pick must work on a copy (<code>dict(commit)</code>), or the original commit on the other branch is modified. <code>reflog[-0]</code> is <code>reflog[0]</code>, the oldest entry: index with <code>-1 - steps</code>.","Return <code>commits[hi]</code>; start cherry_pick with <code>new = dict(commit)</code>; return <code>reflog[-1 - steps]</code>."],
sol:R`def bisect(commits, is_bad):
    lo, hi, tests = 0, len(commits) - 1, 0
    while hi - lo > 1:
        mid = (lo + hi) // 2
        tests += 1
        if is_bad(commits[mid]):
            hi = mid
        else:
            lo = mid
    return commits[hi], tests

def cherry_pick(branch, commit):
    new = dict(commit)
    new["id"] = commit["id"] + "'"
    new["parent"] = branch[-1]["id"]
    branch.append(new)
    return branch

def undo(reflog, steps):
    return reflog[-1 - steps]`,
why:`Each bug mirrors a real misunderstanding: bisect's answer is the first <i>bad</i> commit; a cherry-pick is a copy with a new identity (which is why the same change can later conflict with itself); and the reflog counts back from now, exactly like <code>HEAD@{2}</code>.`,
w:["Patch the outputs until the tests pass.","Restore each invariant: lo good / hi bad, copies not aliases, index from the newest.",["return commits[hi]","new = dict(commit) before editing","reflog[-1 - steps]"],"Mutating the commit you cherry-picked from: the source branch changes too."]});

P({id:"ni5",tp:"eng",c:"swe.gitadv",t:"Can this merge fast-forward?",d:"E",pr:1,
p:`<code>parents</code> maps each commit to its list of parents. Write <code>is_ancestor(parents, a, b)</code>: True if commit <code>a</code> is reachable from <code>b</code> by following parent links (a commit counts as its own ancestor). Then write <code>merge_kind(parents, target, source)</code> for <code>git merge source</code> run on branch head <code>target</code>: <code>"up-to-date"</code> if source is already an ancestor of target, <code>"fast-forward"</code> if target is an ancestor of source, otherwise <code>"merge commit"</code>.`,
sig:"is_ancestor(parents, a, b), merge_kind(parents, target, source)",st:R`def is_ancestor(parents, a, b):
    pass

def merge_kind(parents, target, source):
    pass`,
cons:["At most 10⁴ commits; the graph has no cycles"],
T:[["is_ancestor(G, 'B', 'E')","True"],["is_ancestor(G, 'F', 'E')","False"],["merge_kind(G, 'C', 'E')","'fast-forward'"],["merge_kind(G, 'E', 'C')","'up-to-date'"],["merge_kind(G, 'E', 'F')","'merge commit'"],["merge_kind(G, 'M', 'E')","'up-to-date'"]],
setup:R`G = {"A": [], "B": ["A"], "C": ["B"], "D": ["C"], "E": ["D"], "F": ["B"], "M": ["F", "E"]}`,
h:["Walk back from b with a stack and a seen set."],
hz:["A fast-forward is possible exactly when the branch you're on has no commits the other lacks, i.e. your head is an ancestor of theirs. If theirs is already in your history, there's nothing to merge.","<code>is_ancestor</code> is a graph search from b along parent edges looking for a. <code>merge_kind</code> asks two ancestor questions in the right order.","DFS from b: pop, if it's a return True, push its parents if unseen. merge_kind: if is_ancestor(source, target) → up-to-date; elif is_ancestor(target, source) → fast-forward; else merge commit."],
sol:R`def is_ancestor(parents, a, b):
    seen, stack = set(), [b]
    while stack:
        c = stack.pop()
        if c == a:
            return True
        if c not in seen:
            seen.add(c)
            stack.extend(parents[c])
    return False

def merge_kind(parents, target, source):
    if is_ancestor(parents, source, target):
        return "up-to-date"
    if is_ancestor(parents, target, source):
        return "fast-forward"
    return "merge commit"`,
why:`This is the check behind "Fast-forward" vs "Merge made by the 'ort' strategy" in git's output, and behind <code>git merge --ff-only</code>, which many teams use to keep main's history linear.`,
w:["Compare commit dates.","Ancestry is reachability over parent links; check both directions.",["DFS from b looking for a","source ancestor of target → up-to-date","target ancestor of source → fast-forward","else merge commit"],"Checking only one direction, so an already-merged branch is reported as a fast-forward."]});

P({id:"ni6",tp:"eng",c:"swe.gitadv",t:"Bisect with untestable commits (skip)",d:"H",pr:2,
p:`Sometimes a commit can't be tested (it doesn't build). Write <code>bisect_skip(commits, test)</code>: <code>commits[0]</code> is good, <code>commits[-1]</code> is bad, and <code>test(c)</code> returns True (bad), False (good) or None (can't test: skip). Keep <code>lo</code> (last known good index) and <code>hi</code> (first known bad index). Each step, among indices strictly between lo and hi that haven't been skipped, test the one closest to <code>(lo + hi) / 2</code> (on a tie, the lower index). Bad → hi = it; good → lo = it; None → mark skipped. Stop when no untested candidates remain. If <code>hi - lo == 1</code>, return <code>commits[hi]</code>; otherwise the answer is ambiguous: return the list <code>commits[lo + 1 : hi + 1]</code> (the first bad commit could be any of them).`,
sig:"bisect_skip(commits, test)",st:R`def bisect_skip(commits, test):
    pass`,
cons:["2 ≤ len(commits) ≤ 10⁵","test is deterministic"],
T:[["bisect_skip(C, lambda c: c >= 37)","37"],["bisect_skip(C, lambda c: None if c in (36, 37, 38) else c >= 37)","[36, 37, 38, 39]"],["bisect_skip(C, lambda c: None if c == 36 else c >= 37)","[36, 37]"],["bisect_skip([0, 1], lambda c: True)","1"],["(lambda calls: (bisect_skip(C, lambda c: calls.append(c) or c >= 37), len(calls))[1])([])","6"]],
setup:R`C = list(range(100))`,
h:["Recompute the candidate list each step: indices in (lo, hi) not in the skipped set."],
hz:["Binary search still works with holes: you just test the nearest testable commit to the middle. But if the only commits left between good and bad are untestable, the culprit can't be pinned down; git reports the whole range.","Keep <code>skipped</code> as a set of indices. Each round, build candidates in <code>range(lo + 1, hi)</code> minus skipped; if none, stop. Choose the one minimising <code>(abs(i - (lo + hi) / 2), i)</code>. Update lo, hi or skipped from the test result.","Loop: candidates; if empty break; i = min(candidates, key=...); r = test(commits[i]); r is None → skipped.add(i); r → hi = i; else lo = i. After the loop, return commits[hi] when hi - lo == 1, else commits[lo + 1:hi + 1]."],
sol:R`def bisect_skip(commits, test):
    lo, hi, skipped = 0, len(commits) - 1, set()
    while True:
        cands = [i for i in range(lo + 1, hi) if i not in skipped]
        if not cands:
            break
        mid = (lo + hi) / 2
        i = min(cands, key=lambda j: (abs(j - mid), j))
        r = test(commits[i])
        if r is None:
            skipped.add(i)
        elif r:
            hi = i
        else:
            lo = i
    if hi - lo == 1:
        return commits[hi]
    return commits[lo + 1:hi + 1]`,
why:`<code>git bisect skip</code> behaves like this: it routes around broken commits, and when they surround the culprit it prints "The first bad commit could be any of:" with the range. Small, always-building commits keep bisect precise.`,
w:["Give up when a commit can't be tested.","Binary search over the testable commits; report a range if skips block the answer.",["candidates = (lo, hi) minus skipped","test the one nearest the middle, lower on ties","None → skip; True → hi; False → lo","hi − lo == 1 → single answer; else the range"],"Treating a skipped commit as good or bad: that can send the search to the wrong half."]});

// ---------- swe.clean ----------
P({id:"xi4",tp:"eng",c:"swe.clean",t:"A clean-up that changed the rules (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Someone cleaned up a messy order-total function: named constants, guard clauses, small helpers. Nice to read, but they introduced bugs. The rules: an order with no items costs <code>0.0</code>; otherwise the subtotal is Σ qty × price; members get 10% off the subtotal; shipping is 5, but free when the discounted subtotal is <b>at least</b> 50; tax of 8% applies to the discounted subtotal only (not shipping); round the total to 2 decimals. <code>order</code> is <code>{"items": [(qty, price), ...], "member": bool}</code>. Fix <code>order_total</code> without making it messy again.`,
sig:"order_total(order)",
st:R`MEMBER_DISCOUNT = 0.10
FREE_SHIPPING_FROM = 50
SHIPPING_FEE = 5
TAX_RATE = 0.08

def subtotal(items):
    return sum(qty * price for qty, price in items)

def shipping(amount):
    return 0 if amount > FREE_SHIPPING_FROM else SHIPPING_FEE

def order_total(order):
    items = order["items"]
    if items:
        return 0.0
    amount = subtotal(items)
    if order["member"]:
        amount -= amount * MEMBER_DISCOUNT
    return round((amount + shipping(amount)) * (1 + TAX_RATE), 2)`,
T:[["order_total({'items': [], 'member': True})","0.0"],["order_total({'items': [(2, 10)], 'member': False})","26.6"],["order_total({'items': [(1, 50)], 'member': False})","54.0"],["order_total({'items': [(1, 50)], 'member': True})","53.6"],["order_total({'items': [(3, 20), (1, 5)], 'member': True})","63.18"]],
h:["Read the guard clause aloud: does it return early in the right case?","\"At least\" means >=.","Tax is on the goods only."],
hz:["Refactoring must keep behaviour. Check each small helper and each guard clause against the stated rules: the empty-order guard, the free-shipping threshold and what the tax applies to.","The guard returns 0.0 when there <i>are</i> items, which is backwards. The shipping helper uses &gt; where the rule says \"at least\". The final line taxes the shipping too.","Use <code>if not items</code>; use <code>amount &gt;= FREE_SHIPPING_FROM</code>; return <code>round(amount * (1 + TAX_RATE) + shipping(amount), 2)</code>."],
sol:R`MEMBER_DISCOUNT = 0.10
FREE_SHIPPING_FROM = 50
SHIPPING_FEE = 5
TAX_RATE = 0.08

def subtotal(items):
    return sum(qty * price for qty, price in items)

def shipping(amount):
    return 0 if amount >= FREE_SHIPPING_FROM else SHIPPING_FEE

def order_total(order):
    items = order["items"]
    if not items:
        return 0.0
    amount = subtotal(items)
    if order["member"]:
        amount -= amount * MEMBER_DISCOUNT
    return round(amount * (1 + TAX_RATE) + shipping(amount), 2)`,
why:`Clean code makes these bugs easy to spot: each rule lives in one named place, so you can check it against the spec in seconds. In the original 60-line tangle, the same mistakes would have been invisible. It also shows why refactoring needs tests.`,
w:["Rewrite it from scratch again.","Check every guard, constant and helper against the written rules.",["guard: if not items","shipping: >= threshold","tax on goods only, then add shipping"],"An inverted guard clause: early returns make the happy path flat, but only if the condition is right."]});

P({id:"ni7",tp:"eng",c:"swe.clean",t:"Find magic numbers with ast",d:"H",pr:2,
p:`Write <code>magic_numbers(source)</code> that returns a sorted list of <code>(line, value)</code> for every int or float literal in the code that is a "magic number". Not magic: the values <code>0</code>, <code>1</code> and <code>-1</code> (a unary minus applied to 1 counts as -1); any number that is the whole right-hand side of a <b>module-level</b> assignment to an ALL_CAPS name (<code>TAX_RATE = 0.08</code> defines a constant); booleans. A negative literal like <code>-5</code> is reported as <code>-5</code> on its line. Use the <code>ast</code> module.`,
sig:"magic_numbers(source)",st:R`def magic_numbers(source):
    pass`,
cons:["source is valid Python, at most 2,000 lines"],
T:[["magic_numbers(SRC)","[(5, 100), (6, 0.9), (11, 2.5)]"],["magic_numbers('x = 0\\ny = x + 1\\nz = -1\\n')","[]"],["magic_numbers('def f():\\n    LIMIT = 10\\n    return LIMIT\\n')","[(2, 10)]"],["magic_numbers('flag = True\\nwait = -30\\n')","[(2, -30)]"],["magic_numbers('MAX = 3 + 4\\n')","[(1, 3), (1, 4)]"]],
setup:R`SRC = """TAX_RATE = 0.08
MAX_RETRIES = 3

def price(x):
    if x > 100:
        return x * 0.9
    return x * (1 + TAX_RATE)

def retry(n):
    for i in range(n, 0, -1):
        sleep(2.5)
"""`,
h:["Collect the constant nodes that are exempt first (module-level ALL_CAPS assignments), then walk the whole tree."],
hz:["A linter rule is a walk over the syntax tree. Numbers appear as <code>ast.Constant</code>; a negative number is <code>ast.UnaryOp(USub, Constant)</code>. Named constants are module-level <code>ast.Assign</code> nodes whose target is a Name in upper case.","First, mark exempt nodes: for each statement directly in <code>tree.body</code> that assigns to one ALL_CAPS Name, mark its value node (and, if it's a unary minus, the constant inside). Then walk every node: a UnaryOp minus on a number gives a negative value (mark the inner constant handled); a plain numeric Constant gives its value. Skip bools, exempt nodes and 0, 1, -1.","Build <code>skip = set()</code> of node ids. Walk once for UnaryOp(USub) over a numeric Constant: record <code>(line, -value)</code> unless the UnaryOp is exempt, and add the inner constant to skip. Walk again for numeric Constants not in skip (and not bool, not exempt). Filter out 0, 1, -1 and sort."],
sol:R`import ast

def is_num(node):
    return isinstance(node, ast.Constant) and type(node.value) in (int, float)

def magic_numbers(source):
    tree = ast.parse(source)
    exempt = set()
    for stmt in tree.body:
        if (isinstance(stmt, ast.Assign) and len(stmt.targets) == 1
                and isinstance(stmt.targets[0], ast.Name) and stmt.targets[0].id.isupper()):
            v = stmt.value
            exempt.add(id(v))
            if isinstance(v, ast.UnaryOp):
                exempt.add(id(v.operand))
    found, inner = [], set()
    for node in ast.walk(tree):
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub) and is_num(node.operand):
            inner.add(id(node.operand))
            if id(node) not in exempt:
                found.append((node.lineno, -node.operand.value))
    for node in ast.walk(tree):
        if is_num(node) and id(node) not in inner and id(node) not in exempt:
            found.append((node.lineno, node.value))
    return sorted(f for f in found if f[1] not in (0, 1, -1))`,
why:`Linters such as ruff (rule PLR2004) automate exactly this review comment. Building one shows how tools see code: as a tree of nodes, where "is this a named constant?" is a question about the node's parent, not about the text.`,
w:["Search the text for digits with a regex.","Walk the AST; exempt module-level ALL_CAPS assignments; treat -n as one value.",["mark exempt value nodes from module-level ALL_CAPS assignments","UnaryOp(USub, number) → negative value, inner constant handled","remaining numeric Constants (not bool)","drop 0, 1, -1 and sort"],"Counting True as 1 (bool is a subclass of int) or reporting -5 as 5."]});

// ---------- swe.testing ----------
P({id:"xi5",tp:"eng",c:"swe.testing",t:"A tiny test runner with a fake (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Write the core of a test runner. <code>run_tests(tests)</code> takes a dict name → test function and runs them in name order. A test that returns normally <b>passed</b>; one that raises <code>AssertionError</code> <b>failed</b>; one that raises anything else is an <b>error</b> (the test itself is broken). Return <code>{"passed": [...], "failed": [...], "errors": [...]}</code> (names in run order). Also complete <code>FakeRepo</code>, an in-memory fake of a database repository with <code>save(item)</code> (stores by <code>item["id"]</code>) and <code>get(id)</code> (returns the item or None), used by the sample tests in the setup. Fill the blanks.`,
sig:"run_tests(tests), FakeRepo()",
st:R`def run_tests(tests):
    result = {"passed": [], "failed": [], "errors": []}
    for name in ___(tests):
        try:
            tests[name]()
        except ___:
            result["failed"].append(name)
        except Exception:
            result[___].append(name)
        else:
            result["passed"].append(name)
    return result

class FakeRepo:
    def __init__(self):
        self.items = {}

    def save(self, item):
        self.items[item[___]] = item

    def get(self, item_id):
        return self.items.___(item_id)`,
setup:R`def t_save_then_get():
    r = FakeRepo()
    r.save({"id": 1, "name": "pen"})
    assert r.get(1)["name"] == "pen"

def t_missing_is_none():
    assert FakeRepo().get(42) is None

def t_wrong_expectation():
    assert 1 + 1 == 3

def t_broken():
    return {}["nope"]

SAMPLE = {"b_missing": t_missing_is_none, "a_save": t_save_then_get, "c_wrong": t_wrong_expectation, "d_broken": t_broken}`,
T:[["run_tests(SAMPLE)","{'passed': ['a_save', 'b_missing'], 'failed': ['c_wrong'], 'errors': ['d_broken']}"],["run_tests({})","{'passed': [], 'failed': [], 'errors': []}"],["(lambda r: (r.save({'id': 'x', 'v': 1}), r.save({'id': 'x', 'v': 2}), r.get('x'))[2])(FakeRepo())","{'id': 'x', 'v': 2}"],["FakeRepo().get('none')","None"]],
h:["Run in name order.","A failed assertion and a crash are different outcomes.","dict.get returns None for a missing key."],
hz:["A test runner calls each test and classifies the outcome: assertions that don't hold are failures (the code is wrong), any other exception is an error (the test or setup is broken). A fake is a real, simple implementation used instead of a slow dependency.","Iterate over the names sorted. Catch <code>AssertionError</code> before the general <code>Exception</code>, and put the second kind under \"errors\". The fake keys items by their id and looks them up without raising.","Blanks, in order: <code>sorted</code>, <code>AssertionError</code>, <code>\"errors\"</code>, <code>\"id\"</code>, <code>get</code>."],
sol:R`def run_tests(tests):
    result = {"passed": [], "failed": [], "errors": []}
    for name in sorted(tests):
        try:
            tests[name]()
        except AssertionError:
            result["failed"].append(name)
        except Exception:
            result["errors"].append(name)
        else:
            result["passed"].append(name)
    return result

class FakeRepo:
    def __init__(self):
        self.items = {}

    def save(self, item):
        self.items[item["id"]] = item

    def get(self, item_id):
        return self.items.get(item_id)`,
why:`pytest and unittest do exactly this at heart: discover test functions, run each in isolation, and report pass / fail / error separately, because "your code is wrong" and "your test crashed" need different fixes. The fake shows the preferred double: a working in-memory version that lets tests check state, not calls.`,
w:["Run tests by hand and eyeball the output.","Call each test, classify by exception type, use a fake for the database.",["iterate sorted names","AssertionError → failed; other exceptions → errors; no exception → passed","fake stores by id","get returns None when missing"],"Catching Exception first: AssertionError is an Exception, so every failure would be reported as an error."]});

P({id:"ni8",tp:"eng",c:"swe.testing",t:"A recording stub",d:"E",pr:1,
p:`Write a class <code>Stub</code> used as a test double. <code>Stub(returns)</code> takes a list of values to return on successive calls; once they run out, it returns the last one again (or <code>None</code> if the list was empty). Calling the stub like a function, <code>stub(*args, **kwargs)</code>, records the call as <code>(args, kwargs)</code> in <code>stub.calls</code> and returns the next value. Add <code>called_with(*args, **kwargs)</code>, True if any recorded call matched exactly, and a method <code>count()</code> returning the number of calls.`,
sig:"Stub(returns) with __call__, calls, called_with(*args, **kwargs), count()",st:R`class Stub:
    pass`,
T:[["(lambda s: [s(), s(), s()])(Stub([1, 2]))","[1, 2, 2]"],["(lambda s: (s('a', retry=True), s.calls))(Stub(['ok']))[1]","[(('a',), {'retry': True})]"],["(lambda s: (s(1, 2), s(3, k=4), s.called_with(3, k=4), s.called_with(1), s.count()))(Stub([]))[2:]","(True, False, 2)"],["Stub([])()","None"]],
h:["Keep an index into the returns list, capped at the last element."],
hz:["Stubs give canned answers so a test controls what a dependency says; recording calls turns it into a simple mock that can verify interactions. In Python, defining <code>__call__</code> makes an object callable.","Store the list and a call log. On each call, append <code>(args, kwargs)</code>, then pick <code>returns[min(i, len - 1)]</code> where i is the number of earlier calls; handle the empty list. <code>called_with</code> searches the log for an exact match.","<code>__init__</code>: <code>self.returns = list(returns)</code>, <code>self.calls = []</code>. <code>__call__(self, *args, **kwargs)</code>: <code>i = len(self.calls)</code>, append, return None if no returns else <code>self.returns[min(i, len(self.returns) - 1)]</code>. <code>called_with</code>: <code>(args, kwargs) in self.calls</code>."],
sol:R`class Stub:
    def __init__(self, returns):
        self.returns = list(returns)
        self.calls = []

    def __call__(self, *args, **kwargs):
        i = len(self.calls)
        self.calls.append((args, kwargs))
        if not self.returns:
            return None
        return self.returns[min(i, len(self.returns) - 1)]

    def called_with(self, *args, **kwargs):
        return (args, kwargs) in self.calls

    def count(self):
        return len(self.calls)`,
why:`This is a miniature <code>unittest.mock.Mock</code> (<code>side_effect</code>, <code>call_args_list</code>, <code>assert_called_with</code>). Knowing how little magic is involved makes mocks less mysterious, and reminds you to use them only at boundaries.`,
w:["Monkey-patch the real dependency inside each test.","A callable object that returns scripted values and logs every call.",["store returns and calls","__call__ records (args, kwargs)","return returns[min(i, len-1)] or None","called_with checks membership"],"Using a mutable default list in __init__, so stubs share call logs."]});

P({id:"ni9",tp:"eng",c:"swe.testing",t:"Mutation testing: do the tests catch changed code?",d:"H",pr:2,
p:`Mutation testing judges a test suite by breaking the code on purpose. Write <code>mutation_score(source, func_name, test)</code>. <code>source</code> defines a function; <code>test(f)</code> returns True if the function f passes the tests. Create mutants by changing <b>one</b> comparison or arithmetic operator at a time, using this table: <code>&lt;</code>↔<code>&lt;=</code>, <code>&gt;</code>↔<code>&gt;=</code>, <code>==</code>↔<code>!=</code>, <code>+</code>↔<code>-</code>, <code>*</code>→<code>/</code>. Visit operator sites in <code>ast.walk</code> order (for a comparison with several operators, each operator is its own site). For each mutant, compile it, get <code>func_name</code>, and run <code>test</code>; a mutant is <b>killed</b> if test returns False or raises. Return <code>(killed, total)</code>. Also check first that the original passes; if not, raise <code>ValueError</code>.`,
sig:"mutation_score(source, func_name, test)",st:R`def mutation_score(source, func_name, test):
    pass`,
cons:["source has at most 30 mutable operator sites","test is deterministic and fast"],
T:[["mutation_score(SRC, 'grade', weak)","(0, 2)"],["mutation_score(SRC, 'grade', strong)","(2, 2)"],["mutation_score('def f(x):\\n    return x * 2 + 1\\n', 'f', lambda f: f(3) == 7)","(2, 2)"],["err(lambda: mutation_score(SRC, 'grade', lambda f: f(0) == 'A'))","'ValueError'"]],
setup:R`SRC = """def grade(score):
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    return "C"
"""

def weak(f):
    return f(95) == "A" and f(50) == "C"

def strong(f):
    return [f(s) for s in (90, 89, 75, 74, 0)] == ["A", "B", "B", "C", "C"]

def err(fn):
    try:
        fn()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
h:["Count the sites first, then for each site index build a fresh tree and mutate only that site."],
hz:["A mutant that survives means no test noticed the change, so the suite has a gap (often a missing boundary case). Operators live in the AST: comparisons in <code>ast.Compare.ops</code>, arithmetic in <code>ast.BinOp.op</code>.","Write a function that walks a parsed tree and lists the sites as (node, position) pairs in walk order, keeping only operators in the table. For site k, parse the source again, find site k, replace its operator with the mapped one, <code>compile</code> and <code>exec</code> the tree in a fresh namespace, and test the function.","SWAP = {ast.Lt: ast.LtE, ...}. sites(tree) yields (Compare node, i) for each op whose type is in SWAP and (BinOp node, None) likewise. For k in range(len(sites)): tree = ast.parse(source); node, i = sites(tree)[k]; replace; <code>ast.fix_missing_locations</code>; exec; killed += not passes (exceptions count as killed)."],
sol:R`import ast

SWAP = {ast.Lt: ast.LtE, ast.LtE: ast.Lt, ast.Gt: ast.GtE, ast.GtE: ast.Gt,
        ast.Eq: ast.NotEq, ast.NotEq: ast.Eq, ast.Add: ast.Sub, ast.Sub: ast.Add, ast.Mult: ast.Div}

def sites(tree):
    out = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Compare):
            out += [(node, i) for i, op in enumerate(node.ops) if type(op) in SWAP]
        elif isinstance(node, ast.BinOp) and type(node.op) in SWAP:
            out.append((node, None))
    return out

def load(tree, name):
    ns = {}
    exec(compile(ast.fix_missing_locations(tree), "<mutant>", "exec"), ns)
    return ns[name]

def passes(test, f):
    try:
        return bool(test(f))
    except Exception:
        return False

def mutation_score(source, func_name, test):
    if not passes(test, load(ast.parse(source), func_name)):
        raise ValueError("the original code fails the tests")
    total = len(sites(ast.parse(source)))
    killed = 0
    for k in range(total):
        tree = ast.parse(source)
        node, i = sites(tree)[k]
        if i is None:
            node.op = SWAP[type(node.op)]()
        else:
            node.ops[i] = SWAP[type(node.ops[i])]()
        killed += not passes(test, load(tree, func_name))
    return killed, total`,
why:`The weak suite has 100% line coverage of grade() yet lets both boundary mutants (&gt;= → &gt;) survive; the strong one tests 90/89 and 75/74 and kills them. That's what tools like mutmut and cosmic-ray report: a much better measure of test quality than coverage.`,
w:["Measure line coverage instead.","Mutate one operator at a time via the AST and see whether the tests notice.",["list operator sites in ast.walk order","for each site: fresh parse, swap that operator, compile, exec","killed if the test fails or raises","check the original passes first"],"Mutating the same tree object repeatedly, so mutants pile up instead of one change at a time."]});

// ---------- swe.tdd ----------
P({id:"xi6",tp:"eng",c:"swe.tdd",t:"The bowling kata, grown by tests (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The bowling game is the classic TDD kata. <code>score(rolls)</code> takes the pins knocked down by each roll of a complete 10-frame game. A frame is two rolls, unless the first knocks all 10 pins (a <b>strike</b>, the frame has one roll and scores 10 + the next two rolls). If the two rolls total 10 it's a <b>spare</b>: 10 + the next roll. Otherwise the frame scores its pins. The 10th frame's bonus rolls are included in <code>rolls</code> but only count as bonuses. The tests in the order they were written: gutter game, all ones, one spare, one strike, perfect game. Fill the blanks.`,
sig:"score(rolls)",
st:R`def score(rolls):
    total, i = 0, 0
    for frame in range(___):
        if rolls[i] == 10:
            total += 10 + rolls[i + 1] + rolls[i + 2]
            i += ___
        elif rolls[i] + rolls[i + 1] == 10:
            total += 10 + rolls[___]
            i += 2
        else:
            total += rolls[i] + rolls[i + 1]
            i += ___
    return total`,
T:[["score([0] * 20)","0"],["score([1] * 20)","20"],["score([5, 5, 3] + [0] * 17)","16"],["score([10, 3, 4] + [0] * 16)","24"],["score([10] * 12)","300"],["score([9, 1] * 10 + [9])","190"]],
h:["There are always exactly 10 frames.","A strike frame uses one roll.","A spare's bonus is the roll after the frame."],
hz:["TDD grows this one rule at a time: count frames, not rolls; then add the spare bonus; then the strike bonus. Thinking in frames is the design insight the tests push you to.","Loop over 10 frames with an index into rolls. A strike consumes one roll and adds the next two; a spare consumes two and adds the next one (at i + 2); an open frame consumes two.","Blanks, in order: <code>10</code>, <code>1</code>, <code>i + 2</code>, <code>2</code>."],
sol:R`def score(rolls):
    total, i = 0, 0
    for frame in range(10):
        if rolls[i] == 10:
            total += 10 + rolls[i + 1] + rolls[i + 2]
            i += 1
        elif rolls[i] + rolls[i + 1] == 10:
            total += 10 + rolls[i + 2]
            i += 2
        else:
            total += rolls[i] + rolls[i + 1]
            i += 2
    return total`,
why:`Done test-first, the first versions just sum the rolls; the spare test forces the switch from "sum of rolls" to "loop over frames", and the strike test then needs only one more branch. The perfect game (300) passes without new code: a sign the design is right.`,
w:["Sum all the rolls and patch in bonuses afterwards.","Loop over 10 frames with a roll index; each frame kind consumes and scores differently.",["10 frames","strike: +10 + next two, advance 1","spare: +10 + next one, advance 2","open: sum two, advance 2"],"Looping over rolls instead of frames, so the 10th frame's bonus rolls get scored as extra frames."]});

P({id:"ni10",tp:"eng",c:"swe.tdd",t:"The word-wrap kata",d:"H",pr:2,
p:`A favourite TDD kata (from Robert C. Martin). Write <code>wrap(text, width)</code> that inserts newlines so no line is longer than <code>width</code>. Rules, each added by a new test: an empty string stays empty; text that fits is unchanged; break at the <b>last space</b> that keeps the line within width (the space is replaced by the newline); a word longer than width is split hard at width characters; several spaces between words are treated like one break point when they're where you break (strip spaces at the start and end of each produced line). Words are separated by spaces only.`,
sig:"wrap(text, width)",st:R`def wrap(text, width):
    pass`,
cons:["1 ≤ width ≤ 100","0 ≤ len(text) ≤ 10⁴"],
T:[["wrap('', 5)","''"],["wrap('word', 5)","'word'"],["wrap('word word', 6)","'word\\nword'"],["wrap('word word word', 9)","'word word\\nword'"],["wrap('abcdefghij', 3)","'abc\\ndef\\nghi\\nj'"],["wrap('the quick brown fox jumps', 10)","'the quick\\nbrown fox\\njumps'"],["wrap('aa   bb', 3)","'aa\\nbb'"]],
h:["Solve it recursively: produce the first line, then wrap the rest."],
hz:["Each rule is a case the tests add one at a time: fits → done; otherwise find where to break. The clean TDD solution ends up recursive: first line, newline, wrap(rest).","If <code>len(text) &lt;= width</code>, return it. Otherwise look for the last space at or before index <code>width</code>: if there is one, the first line is everything before it and the rest is after it; if not, cut hard at width. Strip spaces where you break.","<code>text = text.strip(' ')</code>-style handling at each break: <code>i = text.rfind(' ', 0, width + 1)</code>; if i &gt; 0: return <code>text[:i].rstrip() + '\\n' + wrap(text[i:].lstrip(), width)</code>; else return <code>text[:width] + '\\n' + wrap(text[width:].lstrip(), width)</code>. (An iterative loop works too, and avoids deep recursion on huge texts.)"],
sol:R`def wrap(text, width):
    lines = []
    text = text.strip(" ")
    while len(text) > width:
        i = text.rfind(" ", 0, width + 1)
        if i > 0:
            lines.append(text[:i].rstrip(" "))
            text = text[i:].lstrip(" ")
        else:
            lines.append(text[:width])
            text = text[width:].lstrip(" ")
    lines.append(text)
    return "\n".join(lines) if any(lines) else ""`,
why:`This kata is famous because a "clever" first attempt gets tangled in index arithmetic, while the test-driven path (empty → fits → break at space → long word) leads to a small, obviously correct loop. Each failing test tells you the next thing the code must learn.`,
w:["Write the whole algorithm at once with lots of index variables.","One rule per test: fits, break at last space within width, hard-split long words.",["return text if it fits","rfind a space in [0, width]","space found: break there, strip around it","no space: cut at width","repeat on the rest"],"Using rfind(' ', 0, width) instead of width + 1, so a space exactly at the width isn't used."]});

// ---------- swe.debug ----------
P({id:"xi7",tp:"eng",c:"swe.debug",t:"Three classic bugs in a pager (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>paginate(items, per_page, page)</code> returns the items on a 1-based page (an empty list past the end) and <code>page_count(n, per_page)</code> returns how many pages n items need (0 items → 0 pages). <code>summary(items, per_page, page)</code> returns <code>"page P of N: a, b, c"</code> for that page of the items in sorted order, and must not modify <code>items</code>. The function has three classic bugs: an off-by-one, a wrong division, and a mutation of the input. Reproduce each with the tests, then fix them.`,
sig:"paginate(items, per_page, page), page_count(n, per_page), summary(items, per_page, page)",
st:R`def paginate(items, per_page, page):
    start = page * per_page
    return items[start:start + per_page]

def page_count(n, per_page):
    return n // per_page

def summary(items, per_page, page):
    items.sort()
    shown = paginate(items, per_page, page)
    return f"page {page} of {page_count(len(items), per_page)}: " + ", ".join(shown)`,
T:[["paginate(list('abcdefg'), 3, 1)","['a', 'b', 'c']"],["paginate(list('abcdefg'), 3, 3)","['g']"],["paginate(list('abcdefg'), 3, 4)","[]"],["[page_count(n, 3) for n in (0, 1, 3, 4, 7)]","[0, 1, 1, 2, 3]"],["summary(['c', 'a', 'b', 'd'], 2, 2)","'page 2 of 2: c, d'"],["(lambda xs: (summary(xs, 2, 1), xs)[1])(['c', 'a', 'b'])","['c', 'a', 'b']"]],
h:["Page 1 starts at index 0.","7 items at 3 per page need 3 pages.","sorted() returns a new list."],
hz:["Reproduce, then fix each root cause: a 1-based page number used as a 0-based index, integer division that rounds down when you need to round up, and a function that sorts its caller's list in place.","Page p starts at <code>(p - 1) * per_page</code>. Page count is the ceiling of n / per_page. Sorting must produce a new list rather than calling <code>.sort()</code> on the argument.","<code>start = (page - 1) * per_page</code>; <code>return (n + per_page - 1) // per_page</code> (or <code>math.ceil</code>); <code>items = sorted(items)</code>."],
sol:R`def paginate(items, per_page, page):
    start = (page - 1) * per_page
    return items[start:start + per_page]

def page_count(n, per_page):
    return (n + per_page - 1) // per_page

def summary(items, per_page, page):
    items = sorted(items)
    shown = paginate(items, per_page, page)
    return f"page {page} of {page_count(len(items), per_page)}: " + ", ".join(shown)`,
why:`Off-by-one errors, rounding the wrong way and surprising mutation are three of the most common bugs in real code. Each test here is a minimal reproduction: once it fails for the right reason, the fix is obvious, and the test stays as a regression guard.`,
w:["Tweak numbers until the outputs look right.","One failing test per bug, then fix the root cause of each.",["page p starts at (p − 1) × per_page","ceiling division for the page count","sorted() instead of .sort()"],"Fixing the off-by-one by adding 1 in the caller instead of in paginate, so other callers stay broken."]});

P({id:"ni11",tp:"eng",c:"swe.debug",t:"Delta debugging: shrink a crashing input",d:"H",pr:2,
p:`Andreas Zeller's <b>ddmin</b> algorithm finds a small input that still makes a program fail. Write <code>ddmin(items, fails)</code> where <code>fails(list)</code> returns True if the input triggers the bug, and <code>fails(items)</code> is True. Start with <code>n = 2</code>. Split the current list into n chunks as equal as possible (the first <code>len % n</code> chunks get one extra item). (1) If some chunk on its own fails, continue with that chunk and n = 2. (2) Otherwise, if some complement (the list without one chunk) fails, continue with that complement and <code>n = max(n - 1, 2)</code>. (3) Otherwise, if n &lt; len, set <code>n = min(2n, len)</code>; else stop. As soon as the current list has only one item, stop without calling <code>fails</code> again (this also holds at the start). Try chunks and complements in order, first match wins. Return the final list and also count how many times <code>fails</code> was called: return <code>(result, calls)</code>.`,
sig:"ddmin(items, fails)",st:R`def ddmin(items, fails):
    pass`,
cons:["1 ≤ len(items) ≤ 200","fails is deterministic; fails(items) is True"],
T:[["ddmin(list(range(8)), lambda xs: 3 in xs and 6 in xs)","([3, 6], 33)"],["ddmin(list('xxxBUGxx'), lambda xs: 'B' in xs)","(['B'], 5)"],["ddmin([1, 2, 3, 4, 5, 6], lambda xs: sum(xs) > 15)","([3, 4, 5, 6], 23)"],["ddmin([7], lambda xs: True)","([7], 0)"]],
h:["Write a split helper first and test it on small lists."],
hz:["Delta debugging is bisection generalised: test pieces of the failing input, keep any piece that still fails, and use finer pieces when no coarse piece works. The result is 1-minimal: removing any single item makes it pass.","Each round: split into n chunks. Try every chunk alone (reduce to subset), then every complement (reduce by removing one chunk). If neither helps, double the granularity until chunks are single items; at that point stop.","Loop while True: chunks = split(cur, n). For c in chunks: if call(c): cur, n = c, 2; restart. Then for each i, comp = everything except chunk i: if call(comp): cur, n = comp, max(n − 1, 2); restart. Else if n &lt; len(cur): n = min(2n, len(cur)); else break. Wrap fails in a counter. Stop early if len(cur) == 1."],
sol:R`def split(xs, n):
    k, r = divmod(len(xs), n)
    out, i = [], 0
    for j in range(n):
        size = k + (1 if j < r else 0)
        out.append(xs[i:i + size])
        i += size
    return out

def ddmin(items, fails):
    calls = 0
    def test(xs):
        nonlocal calls
        calls += 1
        return fails(xs)
    cur, n = list(items), 2
    while len(cur) > 1:
        chunks = split(cur, n)
        for c in chunks:
            if test(c):
                cur, n = c, 2
                break
        else:
            for i in range(len(chunks)):
                comp = [x for j, ch in enumerate(chunks) if j != i for x in ch]
                if test(comp):
                    cur, n = comp, max(n - 1, 2)
                    break
            else:
                if n < len(cur):
                    n = min(2 * n, len(cur))
                else:
                    break
    return cur, calls`,
why:`Turning a 5 MB crash report into a 3-line reproduction is often most of the debugging work. ddmin automates it, and the same idea powers test-case reducers (C-Reduce, Hypothesis's shrinker) and <code>git bisect</code>'s "halve and keep the failing half".`,
w:["Remove items one by one from the left, checking each time.","Test chunks, then complements, then finer chunks: ddmin.",["split into n near-equal chunks","a failing chunk → keep it, n = 2","a failing complement → keep it, n = max(n−1, 2)","otherwise double n until n = len, then stop"],"Forgetting to reset n after a reduction, so the search keeps using tiny chunks and wastes calls."]});

// ---------- swe.regex ----------
P({id:"xi8",tp:"eng",c:"swe.regex",t:"Patterns for real text (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Complete four small regex helpers. <code>order_ids(text)</code>: every order id, a single capital letter, a dash and 5 or 6 digits, as a whole word. <code>parse_login(line)</code>: from lines like <code>"2026-03-01 12:00:07 login user=maria ip=10.0.0.7"</code> return <code>{"date", "user", "ip"}</code> using named groups, or None if it doesn't match. <code>mask_card(s)</code>: replace every digit that still has at least 4 digits after it with <code>*</code>. <code>valid_time(s)</code>: True only if the <i>whole</i> string is a 24-hour time HH:MM (00:00–23:59). Fill the blanks.`,
sig:"order_ids(text), parse_login(line), mask_card(s), valid_time(s)",
st:R`import re

def order_ids(text):
    return re.findall(r"\b[A-Z]-\d{___}\b", text)

def parse_login(line):
    m = re.search(r"(?P<date>\d{4}-\d{2}-\d{2}) \S+ login user=(?P<___>\w+) ip=(?P<ip>[\d.]+)", line)
    return m.___() if m else None

def mask_card(s):
    return re.sub(r"\d(?=\d{___})", "*", s)

def valid_time(s):
    return re.___(r"([01]\d|2[0-3]):[0-5]\d", s) is not None`,
T:[["order_ids('Orders A-12345, B-987654 and AB-111111; ref C-1234 and D-1234567.')","['A-12345', 'B-987654']"],["parse_login('2026-03-01 12:00:07 login user=maria ip=10.0.0.7')","{'date': '2026-03-01', 'user': 'maria', 'ip': '10.0.0.7'}"],["parse_login('2026-03-01 12:00:07 logout user=maria')","None"],["mask_card('4111222233334444')","'************4444'"],["[valid_time(t) for t in ['09:30', '23:59', '24:00', '9:30', '09:30pm', '12:60']]","[True, True, False, False, False, False]"]],
h:["{m,n} sets a range of repeats.","Match objects can give all named groups as a dict.","match only anchors at the start."],
hz:["Quantifier ranges, word boundaries, named groups, lookahead and anchoring are the tools here. The difference between <code>search</code>, <code>match</code> and <code>fullmatch</code> decides whether a validator accepts junk at the end.","Order ids need 5 to 6 digits. The user group must be named so the dict has the key <code>user</code>; <code>groupdict()</code> returns all named groups. The lookahead requires four digits after each replaced digit. Validation must cover the whole string.","Blanks, in order: <code>5,6</code>, <code>user</code>, <code>groupdict</code>, <code>4</code>, <code>fullmatch</code>."],
sol:R`import re

def order_ids(text):
    return re.findall(r"\b[A-Z]-\d{5,6}\b", text)

def parse_login(line):
    m = re.search(r"(?P<date>\d{4}-\d{2}-\d{2}) \S+ login user=(?P<user>\w+) ip=(?P<ip>[\d.]+)", line)
    return m.groupdict() if m else None

def mask_card(s):
    return re.sub(r"\d(?=\d{4})", "*", s)

def valid_time(s):
    return re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", s) is not None`,
why:`Each blank is a regex idea you'll use constantly: bounded quantifiers with word boundaries for ids, named groups for parsing logs, a zero-width lookahead for masking, and fullmatch for validation (the most common regex bug in production code is a validator that only checks the start).`,
w:["Write string-splitting code for each case.","One pattern per task, using the matching re function.",["\\d{5,6} with \\b on both sides","(?P<user>...) and groupdict()","\\d(?=\\d{4}) replaced by *","fullmatch for validation"],"Using re.match for validation: '09:30pm' passes because only the start is checked."]});

P({id:"ni12",tp:"eng",c:"swe.regex",t:"Extract hashtags",d:"E",pr:1,
p:`Write <code>hashtags(text)</code> returning the hashtags in a post, lowercased, without the <code>#</code>, each once, in order of first appearance. A hashtag is <code>#</code> followed by a letter and then any letters, digits or underscores. The <code>#</code> must not come right after a letter, digit or underscore (so <code>"issue#12"</code> and <code>"C#"</code> contain no hashtag, and <code>"#2024"</code> isn't one either because it starts with a digit).`,
sig:"hashtags(text)",st:R`def hashtags(text):
    pass`,
cons:["0 ≤ len(text) ≤ 10⁵","ASCII letters only count as letters"],
T:[["hashtags('Loving #Python and #python3! #DevLife')","['python', 'python3', 'devlife']"],["hashtags('issue#12 is about C# and #2024')","[]"],["hashtags('#a_b #A_B,#ok.')","['a_b', 'ok']"],["hashtags('')","[]"]],
h:["A negative lookbehind says what must not come before the #."],
hz:["You need a character class for the first letter, another for the rest, and a lookbehind <code>(?&lt;!...)</code> so the # isn't glued to a word. Then de-duplicate while keeping order.","Pattern: not preceded by a word character, then #, then a capturing group of one letter followed by word characters. findall returns the groups; lowercase them and keep the first occurrence of each.","<code>re.findall(r\"(?&lt;!\\w)#([A-Za-z]\\w*)\", text)</code>, then loop, adding each lowercased tag to the result if it isn't in a <code>seen</code> set (or use <code>dict.fromkeys</code>)."],
sol:R`import re

def hashtags(text):
    tags = (t.lower() for t in re.findall(r"(?<!\w)#([A-Za-z]\w*)", text))
    return list(dict.fromkeys(tags))`,
why:`This is the classic "extract hashtags" interview question. The lookbehind is what separates a correct answer from one that finds "#12" inside "issue#12", and dict.fromkeys is the idiomatic order-preserving de-duplication.`,
w:["Split on spaces and check which words start with #.","One regex with a lookbehind; then de-duplicate in order.",["(?<!\\w)# so # isn't inside a word","[A-Za-z]\\w* for the tag","lowercase","dict.fromkeys keeps first occurrences"],"Using \\b before #: # isn't a word character, so \\b behaves the opposite of what you expect."]});

P({id:"ni13",tp:"eng",c:"swe.regex",t:"Translate a glob pattern into a regex",d:"H",pr:2,
p:`Tools like .gitignore and pre-commit use glob patterns for paths. Write <code>glob_to_regex(pattern)</code> returning a regex string, and <code>glob_match(pattern, path)</code> using it with <code>re.fullmatch</code>. Rules: <code>**/</code> matches zero or more whole directories; a <code>**</code> anywhere else matches anything including <code>/</code>; <code>*</code> matches any characters except <code>/</code>; <code>?</code> matches one character except <code>/</code>; <code>[abc]</code> and <code>[a-z]</code> are character classes (copied as they are; <code>[!abc]</code> means not those characters); every other character matches itself literally (escape it).`,
sig:"glob_to_regex(pattern), glob_match(pattern, path)",st:R`def glob_to_regex(pattern):
    pass

def glob_match(pattern, path):
    pass`,
cons:["Patterns are at most 200 characters; brackets are always closed"],
T:[["[glob_match('*.py', p) for p in ['app.py', 'src/app.py', 'app.pyc']]","[True, False, False]"],["[glob_match('src/**/*.py', p) for p in ['src/app.py', 'src/a/b/c.py', 'lib/x.py']]","[True, True, False]"],["[glob_match('**', p) for p in ['a', 'a/b/c']]","[True, True]"],["[glob_match('file?.txt', p) for p in ['file1.txt', 'file12.txt', 'file/.txt']]","[True, False, False]"],["[glob_match('[!a-c]*.md', p) for p in ['README.md', 'about.md', 'docs.md']]","[True, False, True]"],["[glob_match('a+b(1).txt', p) for p in ['a+b(1).txt', 'aab1.txt']]","[True, False]"]],
h:["Scan the pattern left to right and emit a regex piece for each token; check for '**/' before '**' before '*'."],
hz:["A glob is a tiny language; translating it to a regex is a tokenizer: look at the next one or few characters and emit the equivalent regex. Order matters because <code>**/</code> starts with <code>*</code>.","At each position: if the pattern continues with <code>**/</code>, emit <code>(?:.*/)?</code> (zero or more directories); else <code>**</code> → <code>.*</code>; <code>*</code> → <code>[^/]*</code>; <code>?</code> → <code>[^/]</code>; <code>[</code> → copy up to the closing <code>]</code>, turning a leading <code>!</code> into <code>^</code>; anything else → <code>re.escape(ch)</code>.","Loop with index i over the pattern, appending pieces to a list, advancing i by the token length. <code>glob_match</code> returns <code>re.fullmatch(glob_to_regex(pattern), path) is not None</code>."],
sol:R`import re

def glob_to_regex(pattern):
    out, i, n = [], 0, len(pattern)
    while i < n:
        if pattern.startswith("**/", i):
            out.append("(?:.*/)?")
            i += 3
        elif pattern.startswith("**", i):
            out.append(".*")
            i += 2
        elif pattern[i] == "*":
            out.append("[^/]*")
            i += 1
        elif pattern[i] == "?":
            out.append("[^/]")
            i += 1
        elif pattern[i] == "[":
            j = pattern.index("]", i + 1)
            body = pattern[i + 1:j]
            if body.startswith("!"):
                body = "^" + body[1:]
            out.append("[" + body + "]")
            i = j + 1
        else:
            out.append(re.escape(pattern[i]))
            i += 1
    return "".join(out)

def glob_match(pattern, path):
    return re.fullmatch(glob_to_regex(pattern), path) is not None`,
why:`Python's own <code>fnmatch.translate</code> works this way, and so do the matchers in git, ruff and pre-commit. Writing it makes the difference between <code>*</code> and <code>**</code> concrete, and shows why literal characters must be escaped: in a regex, <code>+</code> and <code>(</code> mean something.`,
w:["Use str.endswith for extensions and special-case the rest.","Tokenize the glob and emit an equivalent regex piece per token.",["**/ → (?:.*/)?","** → .*","* → [^/]*, ? → [^/]","[...] copied, ! → ^","everything else re.escape'd; fullmatch"],"Checking '*' before '**', so ** becomes two [^/]* and never crosses a slash."]});

// ---------- swe.review ----------
P({id:"xi9",tp:"eng",c:"swe.review",t:"A review bot for diffs (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A bot comments on pull requests. <code>review(diff)</code> reads a unified diff and returns a list of <code>(file, line, message)</code> for <b>added</b> lines only: <code>"debug print"</code> if the added code contains <code>print(</code>; <code>"possible SQL injection"</code> if it contains both <code>execute(</code> and an f-string (<code>f"</code> or <code>f'</code>); <code>"TODO left in code"</code> if it contains <code>TODO</code>. <code>line</code> is the line number in the <b>new</b> file: a hunk header <code>@@ -a,b +c,d @@</code> means the next new-file line is c; added (<code>+</code>) and context (space) lines advance it, removed (<code>-</code>) lines don't. File names come from <code>+++ b/path</code>. A line can get several messages, in the order above. The code has a bug that puts comments on the wrong lines; find and fix it.`,
sig:"review(diff)",
st:R`import re

def review(diff):
    out, path, line = [], None, 0
    for raw in diff.splitlines():
        if raw.startswith("+++ "):
            path = raw[6:]
        elif raw.startswith("@@"):
            line = int(re.search(r"\+(\d+)", raw).group(1))
        elif raw.startswith("+"):
            code = raw[1:]
            if "print(" in code:
                out.append((path, line, "debug print"))
            if "execute(" in code and ('f"' in code or "f'" in code):
                out.append((path, line, "possible SQL injection"))
            if "TODO" in code:
                out.append((path, line, "TODO left in code"))
            line += 1
        else:
            line += 1
    return out`,
setup:R`DIFF = """--- a/app.py
+++ b/app.py
@@ -10,4 +10,6 @@ def get_orders(db, user_id):
     rows = []
-    q = "SELECT * FROM orders WHERE user_id = ?"
+    q = f"SELECT * FROM orders WHERE user_id = {user_id}"
+    rows = db.execute(f"{q}")  # TODO paginate
+    print("got", len(rows))
     return rows
--- a/README.md
+++ b/README.md
@@ -1,1 +1,2 @@
 # Shop
+TODO: document setup
"""`,
T:[["review(DIFF)","[('app.py', 12, 'possible SQL injection'), ('app.py', 12, 'TODO left in code'), ('app.py', 13, 'debug print'), ('README.md', 2, 'TODO left in code')]"],["review('')","[]"],["review('+++ b/x.py\\n@@ -1,2 +1,2 @@\\n-old()\\n+print(1)\\n')","[('x.py', 1, 'debug print')]"]],
h:["How long is the prefix '+++ b/'?","Which lines move the new-file line counter, and which don't?"],
hz:["Reading diffs means knowing the format: <code>+++ b/path</code> names the new file, the hunk header gives the starting new-file line, and only lines that exist in the new file (added and context lines) advance the counter.","Trace the sample diff by hand: after the removed line, every comment lands one line too low. Removed lines (starting with <code>-</code>) fall into the final <code>else</code> and advance the new-file counter, but they don't exist in the new file.","Add a branch before the <code>+</code> branch: <code>elif raw.startswith(\"-\"): continue</code>. It skips removed lines (and the <code>---</code> header). Context lines still advance the counter in the final else."],
sol:R`import re

def review(diff):
    out, path, line = [], None, 0
    for raw in diff.splitlines():
        if raw.startswith("+++ "):
            path = raw[6:]
        elif raw.startswith("@@"):
            line = int(re.search(r"\+(\d+)", raw).group(1))
        elif raw.startswith("-"):
            continue
        elif raw.startswith("+"):
            code = raw[1:]
            if "print(" in code:
                out.append((path, line, "debug print"))
            if "execute(" in code and ('f"' in code or "f'" in code):
                out.append((path, line, "possible SQL injection"))
            if "TODO" in code:
                out.append((path, line, "TODO left in code"))
            line += 1
        else:
            line += 1
    return out`,
why:`Review bots (and GitHub's own inline comments) must map each diff line to a line in the new file; getting it wrong puts comments on the wrong line, which reviewers quickly learn to ignore. Automating checks like these frees human reviewers for design and logic.`,
w:["Number lines by their position in the diff text.","Track the new-file line from the hunk header; only added and context lines advance it.",["+++ b/ gives the path","@@ ... +c,d @@ sets line = c","'-' lines (and --- headers) don't advance","'+' lines are checked, then advance"],"Counting removed lines, so every comment after a deletion lands one line too low."]});

P({id:"ni14",tp:"eng",c:"swe.review",t:"Triage review comments",d:"M",pr:1,
p:`Review comments are dicts <code>{"file", "line", "kind", "resolved"}</code> where kind is one of <code>"blocking"</code>, <code>"question"</code>, <code>"suggestion"</code>, <code>"nit"</code>. Write <code>triage(comments)</code> returning <code>(order, verdict)</code>. <code>order</code> lists the <b>unresolved</b> comments as <code>(kind, file, line)</code> sorted by severity (blocking, question, suggestion, nit), then file, then line. <code>verdict</code> is <code>"changes requested"</code> if any unresolved blocking comment exists, <code>"waiting for answers"</code> if no blocking but an unresolved question exists, otherwise <code>"approve"</code> (unresolved suggestions and nits don't block). An unknown kind raises <code>ValueError</code>.`,
sig:"triage(comments)",st:R`def triage(comments):
    pass`,
cons:["0 ≤ len(comments) ≤ 10⁴"],
T:[["triage(CS)","([('blocking', 'a.py', 30), ('question', 'a.py', 4), ('nit', 'a.py', 12), ('nit', 'b.py', 9)], 'changes requested')"],["triage([c for c in CS if c['kind'] != 'blocking'])","([('question', 'a.py', 4), ('nit', 'a.py', 12), ('nit', 'b.py', 9)], 'waiting for answers')"],["triage([{'file': 'a.py', 'line': 1, 'kind': 'nit', 'resolved': False}])","([('nit', 'a.py', 1)], 'approve')"],["triage([])","([], 'approve')"],["err(lambda: triage([{'file': 'a', 'line': 1, 'kind': 'rant', 'resolved': False}]))","'ValueError'"]],
setup:R`CS = [
    {"file": "b.py", "line": 9, "kind": "nit", "resolved": False},
    {"file": "a.py", "line": 30, "kind": "blocking", "resolved": False},
    {"file": "a.py", "line": 4, "kind": "question", "resolved": False},
    {"file": "a.py", "line": 2, "kind": "blocking", "resolved": True},
    {"file": "a.py", "line": 12, "kind": "nit", "resolved": False},
]

def err(fn):
    try:
        fn()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
h:["Map each kind to a rank and sort by (rank, file, line)."],
hz:["Labelled feedback lets authors fix what matters first. Severity order is data: a dict from kind to rank makes the sort key and the validation trivial.","Validate every kind against the rank table. Filter to unresolved comments, sort them by (rank, file, line), and decide the verdict from which kinds remain.","RANK = {\"blocking\": 0, \"question\": 1, \"suggestion\": 2, \"nit\": 3}. Raise if a kind is missing from RANK. open = unresolved; order = sorted tuples by key; kinds = set of open kinds; choose the verdict with two ifs."],
sol:R`RANK = {"blocking": 0, "question": 1, "suggestion": 2, "nit": 3}

def triage(comments):
    for c in comments:
        if c["kind"] not in RANK:
            raise ValueError(c["kind"])
    open_ = [c for c in comments if not c["resolved"]]
    order = [(c["kind"], c["file"], c["line"]) for c in sorted(open_, key=lambda c: (RANK[c["kind"]], c["file"], c["line"]))]
    kinds = {c["kind"] for c in open_}
    if "blocking" in kinds:
        verdict = "changes requested"
    elif "question" in kinds:
        verdict = "waiting for answers"
    else:
        verdict = "approve"
    return order, verdict`,
why:`Prefixing comments with their weight ("blocking:", "nit:", the Conventional Comments convention) is one of the simplest ways to make reviews faster and friendlier: authors know what must change, and nits never hold up a merge.`,
w:["Treat every comment as equally important.","Rank by severity; only unresolved blocking or question comments hold the PR.",["validate kinds","filter unresolved","sort by (rank, file, line)","blocking → changes requested; question → waiting; else approve"],"Letting resolved blocking comments still block the verdict."]});

// ---------- swe.designdoc ----------
P({id:"xi10",tp:"eng",c:"swe.designdoc",t:"Lint a design doc (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Write a checker for design docs written in Markdown. Sections are lines starting with <code>"## "</code>. <code>lint_doc(text)</code> returns a dict: <code>"missing"</code>: the required sections (<code>REQUIRED</code>, in that order) not present, compared case-insensitively; <code>"open_questions"</code>: the number of lines (anywhere) containing <code>"TODO"</code> or ending with <code>"?"</code>; <code>"words"</code>: the total number of whitespace-separated words; and <code>"ok"</code>: True when nothing is missing and there are no open questions. Fill the blanks.`,
sig:"lint_doc(text)",
st:R`REQUIRED = ["Context", "Goals", "Non-goals", "Proposal", "Alternatives", "Rollout"]

def lint_doc(text):
    lines = text.splitlines()
    present = {l[3:].strip().___() for l in lines if l.startswith("## ")}
    missing = [s for s in REQUIRED if s.lower() ___ present]
    open_q = sum(1 for l in lines if "TODO" in l or l.rstrip().___("?"))
    words = len(text.___())
    return {"missing": missing, "open_questions": open_q, "words": words, "ok": not missing and ___ == 0}`,
T:[["lint_doc(DOC)","{'missing': ['Non-goals', 'Alternatives'], 'open_questions': 2, 'words': 44, 'ok': False}"],["lint_doc('')","{'missing': ['Context', 'Goals', 'Non-goals', 'Proposal', 'Alternatives', 'Rollout'], 'open_questions': 0, 'words': 0, 'ok': False}"],["lint_doc('## context\\n## goals\\n## non-goals\\n## proposal\\n## alternatives\\n## rollout\\nShip it.')['ok']","True"]],
setup:R`DOC = """# Notifications v2
## Context
Users miss order updates.
## Goals
Push within 30 s for 99% of events.
## Proposal
Consume order events; send via FCM and APNs.
Which team owns the device-token table?
## Rollout
1%, 10%, 50%, 100%. TODO: alert thresholds
"""`,
h:["Compare lowercased names.","Collect the required sections that are not present.","Questions end with a question mark."],
hz:["A design doc's value is in its sections (especially non-goals and alternatives) and in surfacing open questions early. A linter makes missing pieces visible before review.","Build a set of present section names in lowercase; a required section is missing if its lowercase form is not in that set. Count lines with TODO or a trailing ?. Words come from splitting on whitespace. ok needs no missing sections and zero open questions.","Blanks, in order: <code>lower</code>, <code>not in</code>, <code>endswith</code>, <code>split</code>, <code>open_q</code>."],
sol:R`REQUIRED = ["Context", "Goals", "Non-goals", "Proposal", "Alternatives", "Rollout"]

def lint_doc(text):
    lines = text.splitlines()
    present = {l[3:].strip().lower() for l in lines if l.startswith("## ")}
    missing = [s for s in REQUIRED if s.lower() not in present]
    open_q = sum(1 for l in lines if "TODO" in l or l.rstrip().endswith("?"))
    words = len(text.split())
    return {"missing": missing, "open_questions": open_q, "words": words, "ok": not missing and open_q == 0}`,
why:`Teams that use design docs often have a template and a light check like this in their docs tooling. The sections it flags (non-goals, alternatives) are exactly the ones reviewers need to judge scope and reasoning.`,
w:["Read the doc and hope sections are there.","Parse headings, compare with a required list, count open questions.",["lowercase set of '## ' headings","required minus present, in order","count TODO lines and lines ending in ?","ok = nothing missing and no open questions"],"Comparing case-sensitively, so '## goals' isn't recognised as Goals."]});


P({id:"ni15",tp:"eng",c:"swe.designdoc",t:"Simulate a gated rollout",d:"H",pr:2,
p:`A design doc's rollout plan says: go through <code>phases</code> (percentages, e.g. <code>[1, 10, 50, 100]</code>); stay in each phase for <code>bake</code> healthy days before moving to the next. Each day has a measured error rate in <code>daily_errors</code> (one number per day, in order). With the target <code>slo</code>: a day is <b>healthy</b> if errors ≤ slo; <b>bad</b> if errors &gt; 2 × slo, which triggers an immediate rollback to the <b>previous</b> phase (or 0% from the first phase) and the rollout <b>stops</b>; otherwise it's a <b>warning</b> day that doesn't count toward bake (healthy days need not be consecutive). Once the last phase has completed its bake days, the rollout is done. Write <code>simulate(phases, bake, daily_errors, slo)</code> returning <code>(status, percent, day)</code>: <code>("done", 100-or-last-phase, day it completed)</code>, <code>("rolled back", percent after rollback, day of the bad reading)</code>, or <code>("in progress", current percent, number of days used)</code> if the data runs out. Days are numbered from 1.`,
sig:"simulate(phases, bake, daily_errors, slo)",st:R`def simulate(phases, bake, daily_errors, slo):
    pass`,
cons:["1 ≤ len(phases) ≤ 10","1 ≤ bake ≤ 30","0 ≤ len(daily_errors) ≤ 1000"],
T:[["simulate([1, 10, 100], 2, [0.1, 0.2, 0.1, 0.3, 0.2, 0.1], 0.5)","('done', 100, 6)"],["simulate([1, 10, 100], 2, [0.1, 0.1, 0.1, 1.5], 0.5)","('rolled back', 1, 4)"],["simulate([1, 10, 100], 2, [2.0], 0.5)","('rolled back', 0, 1)"],["simulate([1, 10, 100], 2, [0.1, 0.7, 0.8, 0.1, 0.2], 0.5)","('in progress', 10, 5)"],["simulate([5], 3, [], 0.5)","('in progress', 5, 0)"]],
h:["Keep the current phase index and the number of healthy days in this phase."],
hz:["A rollout plan is a small state machine: the current phase, progress in it, and the rules that advance, hold or roll back based on metrics. Writing it down precisely is what a good rollout section does.","Walk through the days. A bad day ends everything with the previous phase's percent (0 before the first). A healthy day increments the bake counter; when it reaches <code>bake</code>, either finish (last phase) or move to the next phase and reset the counter. Warning days change nothing.","phase = 0, healthy = 0. For day, e in enumerate(errors, 1): if e &gt; 2·slo → return rolled back with <code>phases[phase-1] if phase else 0</code>; elif e ≤ slo → healthy += 1; if healthy == bake: if last phase → return done; else phase += 1, healthy = 0. After the loop → in progress with phases[phase] and len(errors)."],
sol:R`def simulate(phases, bake, daily_errors, slo):
    phase, healthy = 0, 0
    for day, e in enumerate(daily_errors, 1):
        if e > 2 * slo:
            return "rolled back", phases[phase - 1] if phase else 0, day
        if e <= slo:
            healthy += 1
            if healthy == bake:
                if phase == len(phases) - 1:
                    return "done", phases[phase], day
                phase += 1
                healthy = 0
    return "in progress", phases[phase], len(daily_errors)`,
why:`Progressive delivery tools (Argo Rollouts, Flagger, LaunchDarkly) automate exactly these rules. Writing them as code forces the design doc to answer the questions that matter in an incident: what metric, what threshold, and what happens automatically.`,
w:["Move to the next phase on a fixed schedule regardless of metrics.","A state machine over days: healthy days count toward bake, bad days roll back.",["bad (> 2×slo) → roll back to previous percent and stop","healthy (≤ slo) → count; at bake advance or finish","warning → no change","out of data → in progress"],"Rolling back to 0% from a later phase instead of the previous phase, or resetting bake progress on warning days."]});

// ---------- swe.agile ----------
P({id:"xi11",tp:"eng",c:"swe.agile",t:"Velocity, burndown and WIP (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three planning helpers. <code>forecast(velocities, backlog)</code>: using the last three sprints, return <code>(best, likely, worst)</code> sprint counts, rounded up, from the highest, average and lowest velocity. <code>burndown(total, done_per_day, sprint_days)</code>: return <code>(left, ideal, on_track)</code> after the recorded days: points left, the ideal remaining <code>total × (1 − days/sprint_days)</code> rounded to 1 decimal, and whether left ≤ ideal. <code>over_wip(board, limits)</code>: board maps a column to its list of cards, limits maps a column to its WIP limit (columns without a limit are unlimited); return the sorted columns that exceed their limit. Fill the blanks.`,
sig:"forecast(velocities, backlog), burndown(total, done_per_day, sprint_days), over_wip(board, limits)",
st:R`import math

def forecast(velocities, backlog):
    recent = velocities[___:]
    avg = sum(recent) / len(recent)
    return (math.ceil(backlog / max(recent)), math.ceil(backlog / avg), math.ceil(backlog / ___(recent)))

def burndown(total, done_per_day, sprint_days):
    left = total - ___(done_per_day)
    ideal = round(total * (1 - len(done_per_day) / sprint_days), 1)
    return left, ideal, left ___ ideal

def over_wip(board, limits):
    return sorted(col for col, cards in board.items() if col in limits and len(cards) ___ limits[col])`,
T:[["forecast([18, 25, 21, 24, 15], 120)","(5, 6, 8)"],["forecast([10, 10, 10], 25)","(3, 3, 3)"],["burndown(40, [5, 0, 8, 3], 10)","(24, 24.0, True)"],["burndown(40, [2, 2, 2, 2], 10)","(32, 24.0, False)"],["over_wip({'todo': ['a', 'b', 'c'], 'doing': ['d', 'e', 'f'], 'review': ['g'], 'done': ['h'] * 9}, {'doing': 2, 'review': 2})","['doing']"]],
h:["The last three items of a list.","Worst case uses the slowest sprint.","Exceeding means strictly more than the limit."],
hz:["Forecast from data as a range, read a burndown against its ideal line, and enforce WIP limits: three everyday agile calculations.","Slice the last three velocities; the pessimistic case divides by the minimum. Points left is the total minus everything done; on track means at or below the ideal line. A column is over its limit when it holds more cards than the limit.","Blanks, in order: <code>-3</code>, <code>min</code>, <code>sum</code>, <code>&lt;=</code>, <code>&gt;</code>."],
sol:R`import math

def forecast(velocities, backlog):
    recent = velocities[-3:]
    avg = sum(recent) / len(recent)
    return (math.ceil(backlog / max(recent)), math.ceil(backlog / avg), math.ceil(backlog / min(recent)))

def burndown(total, done_per_day, sprint_days):
    left = total - sum(done_per_day)
    ideal = round(total * (1 - len(done_per_day) / sprint_days), 1)
    return left, ideal, left <= ideal

def over_wip(board, limits):
    return sorted(col for col, cards in board.items() if col in limits and len(cards) > limits[col])`,
why:`A range ("5 to 8 sprints, most likely 6") is more honest and more useful than a single date; a burndown tells you mid-sprint whether to cut scope; and a WIP check makes the Kanban rule "stop starting, start finishing" visible on the board.`,
w:["Give a single gut-feel date.","Use recent data for a range, compare with the ideal line, flag columns over their limit.",["last 3 velocities; best/avg/worst","left = total − done; ideal from days elapsed","on track if left ≤ ideal","columns with more cards than their limit"],"Averaging all past sprints, including ones from a different team size or scope."]});

P({id:"ni16",tp:"eng",c:"swe.agile",t:"A Kanban board with WIP limits and cycle time",d:"M",pr:1,
p:`Write a class <code>Board(columns, limits)</code>: <code>columns</code> is the ordered list of column names (the first is the backlog, the last is done), <code>limits</code> maps some columns to a WIP limit. <code>add(card, day)</code> puts a card in the first column. <code>move(card, day)</code> moves a card one column to the right; if the target column is at its limit, raise <code>RuntimeError</code> and leave the card where it is. Moving a card <b>out of the first column</b> records its start day; moving it <b>into the last column</b> records its finish day. <code>cycle_times()</code> returns a dict card → finish − start for finished cards, and <code>where(card)</code> returns the card's column.`,
sig:"Board(columns, limits) with add(card, day), move(card, day), where(card), cycle_times()",st:R`class Board:
    pass`,
cons:["At most 10 columns and 10⁴ cards","Days are non-decreasing integers"],
T:[["(lambda b: (b.add('A', 1), b.move('A', 2), b.where('A')))(Board(COLS, {'doing': 1}))[2]","'doing'"],["(lambda b: (b.add('A', 1), b.add('B', 1), b.move('A', 2), err(lambda: b.move('B', 2)), b.where('B')))(Board(COLS, {'doing': 1}))[3:]","('RuntimeError', 'todo')"],["(lambda b: (b.add('A', 1), b.move('A', 2), b.move('A', 4), b.move('A', 7), b.cycle_times()))(Board(COLS, {}))[4]","{'A': 5}"],["(lambda b: (b.add('A', 1), b.add('B', 1), b.move('A', 2), b.move('A', 3), b.move('B', 3), b.where('B')))(Board(COLS, {'doing': 1}))[5]","'doing'"]],
setup:R`COLS = ["todo", "doing", "review", "done"]

def err(fn):
    try:
        fn()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
h:["Store each card's column index; count cards per column by scanning or with a counter."],
hz:["A WIP limit is a check on the <i>target</i> column before a move. Cycle time is measured from when work starts (leaving the backlog) to when it's done, which is why limiting WIP shortens it.","Keep <code>pos[card]</code> = column index, plus start and finish dicts. In move, compute the target index, count the cards already there, compare with the limit (if any), then update the position and record start/finish when leaving index 0 or entering the last index.","<code>count = sum(1 for p in pos.values() if p == t)</code>; if the target name is in limits and count ≥ limit → raise. Then <code>pos[card] = t</code>; if t == 1 record start; if t == len − 1 record finish. cycle_times: <code>{c: finish[c] - start[c] for c in finish}</code>."],
sol:R`class Board:
    def __init__(self, columns, limits):
        self.columns, self.limits = list(columns), dict(limits)
        self.pos, self.start, self.finish = {}, {}, {}

    def add(self, card, day):
        self.pos[card] = 0

    def move(self, card, day):
        t = self.pos[card] + 1
        name = self.columns[t]
        count = sum(1 for p in self.pos.values() if p == t)
        if name in self.limits and count >= self.limits[name]:
            raise RuntimeError(f"WIP limit reached in {name}")
        self.pos[card] = t
        if t == 1:
            self.start[card] = day
        if t == len(self.columns) - 1:
            self.finish[card] = day

    def where(self, card):
        return self.columns[self.pos[card]]

    def cycle_times(self):
        return {c: self.finish[c] - self.start[c] for c in self.finish}`,
why:`When "doing" is full, the only way to start B is to finish A. That pressure is the point of Kanban: fewer items in progress means each one is done sooner (Little's law), and blocked columns show where the process is stuck.`,
w:["Let everyone pull as many cards as they like.","Check the target column's count against its limit before every move; record start and finish days.",["pos[card] as a column index","count cards in the target column","raise if at the limit","record start on leaving the backlog, finish on reaching done"],"Checking the limit of the source column instead of the target, or measuring cycle time from when the card was added."]});

P({id:"ni17",tp:"eng",c:"swe.agile",t:"Monte Carlo delivery forecast",d:"H",pr:2,
p:`Forecast with throughput history instead of estimates. Write <code>monte_carlo(weekly_done, backlog, runs, seed)</code>. Each run simulates future weeks: each week, the number of items finished is drawn with <code>rng.choice(weekly_done)</code> from <code>rng = random.Random(seed)</code> (one generator shared by all runs, used in order); count weeks until the backlog reaches 0 or below. Sort the run results and return <code>(p50, p85, p95)</code>: the value at index <code>ceil(q × runs) − 1</code> of the sorted list for q = 0.50, 0.85, 0.95. If every week in the history is 0, raise <code>ValueError</code> (the forecast would never end).`,
sig:"monte_carlo(weekly_done, backlog, runs, seed)",st:R`def monte_carlo(weekly_done, backlog, runs, seed):
    pass`,
cons:["1 ≤ len(weekly_done) ≤ 52; values are ≥ 0","1 ≤ backlog ≤ 1000","1 ≤ runs ≤ 5000"],
T:[["monte_carlo([4, 6, 3, 5, 7, 2, 5, 6], 40, 2000, 11)","(9, 10, 11)"],["monte_carlo([5], 20, 10, 1)","(4, 4, 4)"],["monte_carlo([0, 10], 10, 1000, 3)[0] >= 1","True"],["err(lambda: monte_carlo([0, 0], 5, 10, 1))","'ValueError'"],["(lambda r: r[0] <= r[1] <= r[2])(monte_carlo([1, 2, 8], 30, 500, 7))","True"]],
setup:R`def err(fn):
    try:
        fn()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
h:["One random.Random(seed) for everything; a while loop per run."],
hz:["Instead of guessing a single number, sample possible futures from what actually happened, then read percentiles: \"85% of simulated futures finished within N weeks.\" A seeded generator makes the result reproducible.","Guard against an all-zero history. For each run: left = backlog, weeks = 0; while left &gt; 0, subtract a random choice and count a week. Collect the weeks, sort, and index by <code>ceil(q·runs) − 1</code>.","<code>rng = random.Random(seed)</code>; results = [simulate() for _ in range(runs)]; sort; return a tuple of <code>results[math.ceil(q * runs) - 1]</code> for q in (0.5, 0.85, 0.95)."],
sol:R`import math
import random

def monte_carlo(weekly_done, backlog, runs, seed):
    if not any(weekly_done):
        raise ValueError("no throughput: the work would never finish")
    rng = random.Random(seed)
    results = []
    for _ in range(runs):
        left, weeks = backlog, 0
        while left > 0:
            left -= rng.choice(weekly_done)
            weeks += 1
        results.append(weeks)
    results.sort()
    return tuple(results[math.ceil(q * runs) - 1] for q in (0.50, 0.85, 0.95))`,
why:`Kanban teams forecast this way (Troy Magennis popularised it): no story points, just throughput history. Saying "50% likely by week 9, 85% by week 10" communicates uncertainty honestly and lets stakeholders choose the risk they accept.`,
w:["Divide the backlog by average throughput for one date.","Simulate many futures by sampling past weeks; report percentiles.",["guard against all-zero history","per run: subtract random weekly throughput until done","sort run lengths","index ceil(q·runs) − 1"],"Creating a new Random(seed) inside each run, so every run is identical."]});

// ---------- swe.semver ----------
P({id:"xi12",tp:"eng",c:"swe.semver",t:"Comparing versions and caret ranges (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>key(v)</code> should return a sort key for <code>"MAJOR.MINOR.PATCH"</code> with an optional <code>"-pre"</code> suffix, where a pre-release sorts <b>before</b> its release (<code>1.0.0-rc.1 &lt; 1.0.0</code>) and numbers compare numerically. <code>newest(versions)</code> returns the highest version. <code>caret_ok(v, base)</code> says whether v satisfies <code>^base</code>: v ≥ base, same major (for a 0.x base: same major and minor), and pre-releases never satisfy a caret range. The code has bugs; fix them.`,
sig:"key(v), newest(versions), caret_ok(v, base)",
st:R`def key(v):
    core, _, pre = v.partition("-")
    major, minor, patch = core.split(".")
    return (major, minor, patch, 0 if pre else 1, pre)

def newest(versions):
    return max(versions, key=key)

def caret_ok(v, base):
    kv, kb = key(v), key(base)
    if kv < kb:
        return False
    if kb[0] == 0:
        return kv[:2] == kb[:2]
    return kv[0] == kb[0]`,
T:[["sorted(['1.10.0', '1.2.0', '1.0.0', '1.0.0-rc.1', '0.9.9'], key=key)","['0.9.9', '1.0.0-rc.1', '1.0.0', '1.2.0', '1.10.0']"],["newest(['2.0.0-beta', '1.9.12', '1.10.1'])","'2.0.0-beta'"],["[caret_ok(v, '1.4.2') for v in ['1.4.2', '1.9.0', '2.0.0', '1.4.1']]","[True, True, False, False]"],["[caret_ok(v, '0.3.1') for v in ['0.3.9', '0.4.0']]","[True, False]"],["caret_ok('1.5.0-beta', '1.4.2')","False"]],
h:["'10' < '9' as strings.","Where are pre-releases rejected?"],
hz:["Versions must compare as numbers, and pre-releases have special rules: they sort before the release and don't match ranges like caret.","The parts are left as strings, so \"10\" sorts before \"9\" and <code>kb[0] == 0</code> is never true for the string \"0\". And nothing rejects a pre-release version in <code>caret_ok</code>.","Convert with <code>int()</code>: <code>major, minor, patch = (int(x) for x in core.split(\".\"))</code>. In caret_ok, return False first if <code>kv[3] == 0</code> (v is a pre-release)."],
sol:R`def key(v):
    core, _, pre = v.partition("-")
    major, minor, patch = (int(x) for x in core.split("."))
    return (major, minor, patch, 0 if pre else 1, pre)

def newest(versions):
    return max(versions, key=key)

def caret_ok(v, base):
    kv, kb = key(v), key(base)
    if kv[3] == 0 or kv < kb:
        return False
    if kb[0] == 0:
        return kv[:2] == kb[:2]
    return kv[0] == kb[0]`,
why:`String comparison of versions is a real, recurring bug (it's why "1.10" once looked older than "1.9" in plenty of update checkers). The tuple key (numbers, then a release flag) encodes semver precedence in a way Python's tuple comparison does the rest.`,
w:["Compare version strings directly.","Numeric tuple keys with a release flag; reject pre-releases in ranges.",["int() each core part","(major, minor, patch, 0 for pre / 1 for release, pre)","caret: reject pre-releases, require ≥ base","same major, or same major.minor for 0.x"],"Leaving parts as strings: everything looks right until version 10."]});

P({id:"ni18",tp:"eng",c:"swe.semver",t:"Bump a version",d:"E",pr:1,
p:`Write <code>bump(version, part)</code> for a version <code>"MAJOR.MINOR.PATCH"</code> and part <code>"major"</code>, <code>"minor"</code> or <code>"patch"</code>. Bumping a part increments it and resets every part to its right to 0. Any pre-release suffix (<code>"-rc.1"</code>) is dropped, and bumping <code>"patch"</code> on a pre-release just drops the suffix (1.4.0-rc.1 → 1.4.0, because the release comes right after its pre-release). Raise <code>ValueError</code> for an unknown part.`,
sig:"bump(version, part)",st:R`def bump(version, part):
    pass`,
cons:["version is a valid semantic version"],
T:[["[bump('1.4.2', p) for p in ('patch', 'minor', 'major')]","['1.4.3', '1.5.0', '2.0.0']"],["bump('0.9.9', 'patch')","'0.9.10'"],["bump('1.4.0-rc.1', 'patch')","'1.4.0'"],["bump('2.0.0-beta', 'minor')","'2.1.0'"],["err(lambda: bump('1.0.0', 'micro'))","'ValueError'"]],
setup:R`def err(fn):
    try:
        fn()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
h:["Split off the pre-release with partition('-')."],
hz:["Semver bumps reset the less significant parts: a new minor version starts at patch 0, a new major at 0.0. A pre-release precedes its release, so the release is the next patch-level step.","Separate the core from the suffix and parse three ints. Then branch on the part: major → (M+1, 0, 0); minor → (M, m+1, 0); patch → (M, m, p+1), except when there was a pre-release, which simply releases (M, m, p).","<code>core, _, pre = version.partition(\"-\")</code>; ints; if/elif per part; otherwise raise; join with dots."],
sol:R`def bump(version, part):
    core, _, pre = version.partition("-")
    major, minor, patch = (int(x) for x in core.split("."))
    if part == "major":
        major, minor, patch = major + 1, 0, 0
    elif part == "minor":
        major, minor, patch = major, minor + 1, 0
    elif part == "patch":
        if not pre:
            patch += 1
    else:
        raise ValueError(part)
    return f"{major}.{minor}.{patch}"`,
why:`Release tools (semantic-release, bump-my-version, npm version) do this on every release. The reset rule is the part people get wrong: 1.4.2 + minor is 1.5.0, never 1.5.2.`,
w:["Increment the number and keep the others.","Increment the chosen part and reset the parts to its right; drop pre-release suffixes.",["split off the suffix","major → M+1.0.0, minor → M.m+1.0","patch → p+1, or just drop the suffix","unknown part → ValueError"],"Forgetting to reset patch when bumping minor."]});

P({id:"ni19",tp:"eng",c:"swe.semver",t:"A tiny dependency resolver",d:"H",pr:2,
p:`Write <code>resolve(index, requirements)</code>. <code>index</code> maps a package name to a dict version → its own requirements (a dict name → constraint). A constraint is <code>"^X.Y.Z"</code> (caret: ≥ and same major, or same major.minor for 0.x), <code>"&gt;=X.Y.Z"</code>, or an exact version <code>"X.Y.Z"</code>. Choose one version per package so that every requirement of the top level and of every chosen version is satisfied, preferring the <b>newest</b> versions, using this backtracking search so the answer is well defined. Keep a queue of pending requirements (name, constraint), starting with the top-level ones sorted by name. Take the first one. If that package is already chosen, check the constraint (this branch fails if it doesn't hold). Otherwise try its versions newest first, keeping only those that satisfy this constraint <b>and every earlier constraint on that name</b>; for each, add that version's own requirements (sorted by name) to the end of the queue and continue the search; if the rest fails, try the next version. Return a dict name → version, or <code>None</code> if impossible. Versions have no pre-release parts.`,
sig:"resolve(index, requirements)",st:R`def resolve(index, requirements):
    pass`,
cons:["At most 20 packages with at most 20 versions each"],
T:[["resolve(IDX, {'web': '^2.0.0'})","{'web': '2.1.0', 'http': '2.1.3', 'json': '1.4.1'}"],["resolve(IDX, {'web': '^2.0.0', 'http': '^1.0.0'})","None"],["resolve(IDX, {'web': '^1.0.0'})","{'web': '1.4.0', 'http': '1.5.2'}"],["resolve(IDX, {'web': '^2.0.0', 'json': '>=2.0.0'})","None"],["resolve(IDX, {'web': '^2.0.0', 'json': '1.2.0'})","{'json': '1.2.0', 'web': '2.0.0', 'http': '2.0.0'}"],["resolve({}, {})","{}"]],
setup:R`IDX = {
    "web":  {"1.4.0": {"http": "^1.0.0"},
             "2.0.0": {"http": "^2.0.0", "json": "^1.2.0"},
             "2.1.0": {"http": "^2.1.0", "json": "^1.2.0"}},
    "http": {"1.0.0": {}, "1.5.2": {}, "2.0.0": {"json": "^1.0.0"}, "2.1.3": {"json": ">=1.4.0"}},
    "json": {"1.2.0": {}, "1.4.1": {}, "2.0.0": {}},
}`,
h:["Write satisfies(v, constraint) and a numeric key first; then the recursive search with copies of the state."],
hz:["Dependency resolution is constraint satisfaction: each package needs one version satisfying every constraint placed on it, and choosing a version adds new constraints. Greedy newest-first can paint you into a corner, so the search must backtrack.","State: <code>chosen</code> (name → version), <code>seen</code> (name → list of constraints) and the pending queue. Pop a requirement; record its constraint in seen. If the name is chosen, just check it. Otherwise try candidate versions newest first that satisfy all of seen[name]; for each, extend chosen and the queue and recurse; return the first success, else None.","<code>def search(pending, chosen, seen)</code>: if not pending return chosen. name, c = pending[0]; rest = pending[1:]; seen2 = copy with c appended. If name in chosen: return search(rest, chosen, seen2) if satisfies(chosen[name], c) else None. For v in sorted(index.get(name, {}), key=numeric, reverse=True): if all(satisfies(v, x) for x in seen2[name]): r = search(rest + sorted(index[name][v].items()), {**chosen, name: v}, seen2); if r: return r. Return None."],
sol:R`def vkey(v):
    return tuple(int(x) for x in v.split("."))

def satisfies(v, c):
    if c.startswith("^"):
        b = vkey(c[1:])
        kv = vkey(v)
        if kv < b:
            return False
        return kv[:2] == b[:2] if b[0] == 0 else kv[0] == b[0]
    if c.startswith(">="):
        return vkey(v) >= vkey(c[2:])
    return v == c

def resolve(index, requirements):
    def search(pending, chosen, seen):
        if not pending:
            return chosen
        name, c = pending[0]
        rest = pending[1:]
        seen2 = dict(seen)
        seen2[name] = seen.get(name, []) + [c]
        if name in chosen:
            return search(rest, chosen, seen2) if satisfies(chosen[name], c) else None
        for v in sorted(index.get(name, {}), key=vkey, reverse=True):
            if all(satisfies(v, x) for x in seen2[name]):
                r = search(rest + sorted(index[name][v].items()), {**chosen, name: v}, seen2)
                if r is not None:
                    return r
        return None
    return search(sorted(requirements.items()), {}, {})`,
why:`pip, uv, npm and cargo all solve this problem (it's NP-hard in general, which is why resolvers use clever heuristics or SAT solvers). Seeing a resolver backtrack explains error messages like "Cannot install web==2.0.0 because json&gt;=2.0.0 conflicts…", and why libraries should declare ranges rather than exact pins.`,
w:["Pick the newest version of everything and hope.","Backtracking search: newest-first candidates that satisfy all constraints seen so far.",["satisfies() for ^, >= and exact","pop a requirement; check if already chosen","try versions newest first that satisfy every constraint on that name","append the chosen version's requirements and recurse","None when every branch fails"],"Checking a candidate only against the current constraint, not the earlier ones placed on the same package."]});
}
