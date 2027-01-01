// ==== swe.cli ====
HZ("xi1",
"The shell searches PATH directories in order and runs the first match. Every command ends with an exit code (0 = success) and <code>&amp;&amp;</code>/<code>||</code> look at the most recent one. <code>uniq -c</code> counts equal lines once <code>sort</code> has brought them together.",
"<code>which</code> splits PATH and returns at the first hit, or nothing. In <code>chain</code>, a step guarded by && is skipped unless the status is 0; when a step runs, its exit code becomes the status. <code>count_lines</code> sorts pairs by negative count so big counts come first, then by line.",
"Blanks, in order: <code>\":\"</code>, <code>None</code>, <code>!=</code>, <code>code</code>, <code>-p[0]</code>.");
HZ("ni1",
"Unix permissions are three groups of three bits: read (4), write (2), execute (1), for owner, group and others. The octal digit for a group is the sum of the bits that are set.",
"Slice the 9 characters into 3 groups. For each group, add 4 if the first char is r, 2 if the second is w, 1 if the third is x. For the reverse, test each bit of a digit with <code>&amp;</code>.",
"<code>to_octal</code>: for i in 0, 3, 6, take <code>perms[i:i+3]</code> and build the digit; join the 3 digits. <code>to_symbolic</code>: for each digit d, output <code>\"r\" if d &amp; 4 else \"-\"</code>, then w with 2, then x with 1.");
HZ("zf1",
"Command-line arguments come in a few shapes: long options (<code>--name=value</code> or <code>--name value</code>), short flag bundles (<code>-abc</code>), the <code>--</code> separator, and positionals. Parsing them is a left-to-right scan with an index you sometimes advance by two.",
"Walk argv with an index. <code>--</code> ends option parsing: everything after it is positional. A long option with <code>=</code> is an option; without it, it takes the next argument as its value only if that argument is a single <code>-</code> or doesn't start with one, otherwise it's a flag. <code>-abc</code> adds each letter as a flag.",
"While i &lt; len(argv): if a == \"--\": extend positionals with the rest and stop. If a starts with \"--\": partition on \"=\"; with a value → options; else if the next arg exists and is \"-\" or doesn't start with \"-\" → options[name] = next, i += 1; else → flags. elif a starts with \"-\" and is longer than 1 → add its letters to flags. Else positional. i += 1. Return sorted flags, options, positionals.");
HZ("en16",
"Each Unix command is a function from a list of lines to a list of lines, and a pipeline is function composition: the output of one stage is the input of the next. You need string methods (<code>in</code>, <code>split</code>, <code>lower</code>) and sorting.",
"Split the command on <code>\" | \"</code> and keep a current list of lines. For each stage, look at the command name and its arguments and replace the list with the stage's output. <code>uniq -c</code> only merges <i>adjacent</i> equal lines; <code>cut</code> needs the delimiter character right after <code>-d</code>.",
"Loop over stages: handle <code>cut -dX -fN</code> first (delimiter = the character after -d, field from after -f); otherwise split into name and args. grep: filter by containment (with -v negated, -i lowercased). sort: plain or numeric descending by the first field. uniq -c: build [count, line] runs and format with <code>f\"{c:>7} {l}\"</code>. head -N: slice. wc -l: one line with the length.");
HZ("ni2",
"A shell lexer is a state machine over characters: outside quotes, inside single quotes, inside double quotes. Variable expansion and escapes depend on the state; whitespace only ends a word outside quotes.",
"Keep <code>cur</code> (characters of the word so far) and <code>started</code> (so <code>\"\"</code> still makes a word). Outside quotes: whitespace flushes the word if started; a quote switches state and marks started; backslash adds the next char; <code>$</code> reads a name and adds its value. In single quotes, copy until the closing quote. In double quotes, handle backslash and <code>$</code>, copy the rest.",
"Loop with an index i. Write a helper that, at a <code>$</code>, reads name characters and returns (value, new index), or a literal <code>$</code> if no name follows. On a quote, scan forward to the matching quote, building characters; if you reach the end first, raise ValueError. At the end, flush the last word if started.");
// ==== swe.git ====
HZ("xi2",
"Git names every object by the hash of its content; a commit records a tree, its parent and a message; a branch is just a name for a commit, and HEAD (here <code>current</code>) says which branch moves when you commit.",
"Hash header + data. When committing, the parent is the commit the current branch points to now; after creating the commit, point the current branch at its id. <code>log</code> follows the parent links until None.",
"Blanks, in order: <code>data</code>, <code>self.current</code>, <code>cid</code>, <code>\"parent\"</code>.");
HZ("zf2",
"A three-way merge compares each side with the common ancestor (base). A change made on only one side is taken automatically; only lines both sides changed differently conflict.",
"Walk the three lists in parallel. If ours equals theirs, there's no disagreement. If ours still equals base, only theirs changed; if theirs equals base, only ours changed. Otherwise emit the conflict block and count it.",
"For b, o, t in zip(base, ours, theirs): if o == t → append o; elif o == b → append t; elif t == b → append o; else extend with the five conflict lines and conflicts += 1. Return (lines, conflicts).");
HZ("ni3",
"A commit snapshots the index, not the working tree. So there are two separate differences: HEAD vs index (what the next commit would change) and index vs working tree (edits not yet staged). Files git doesn't track at all are untracked.",
"Staged: every path in either HEAD or the index whose values differ (a missing side counts as different). Unstaged: every path in the index whose working-tree value differs or is missing. Untracked: working-tree paths not in the index.",
"Use <code>head.get(p) != index.get(p)</code> over the union of the two key sets; <code>work.get(p) != index[p]</code> over the index's keys; <code>set(work) - set(index)</code>. Sort each list.");
HZ("en17",
"Git names every object by the SHA-1 of a header (<code>blob &lt;size&gt;\\0</code>) plus the content, so equal contents get equal ids. A commit records the files' blob ids, its parent and a message, and the history is the chain of parents.",
"<code>hash_object</code> builds the header from the byte length and hashes header + data. The repo stores each blob under its id (deduplicating automatically), builds a commit dict pointing to the previous head, names it by hashing <code>repr</code> of the dict, and moves head.",
"hash_object: <code>hashlib.sha1(b\"blob \" + str(len(data)).encode() + b\"\\0\" + data).hexdigest()</code>. Repo keeps blobs, commits and head. commit: map each path to its blob id (storing the blob), make the dict with parent = head, id = first 7 hex chars of sha1(repr(dict)), store, set head. log: follow parents from head. blob_count: len(blobs).");
HZ("ni4",
"Git's \"a..b\" means reachable from b but not from a. A push is a fast-forward only if the remote's commit is an ancestor of yours; otherwise the remote has history you'd overwrite. The commits must be sent parents-first (a topological order).",
"Compute <code>have</code> = everything reachable from remote (empty for None). Then collect everything reachable from local that isn't in <code>have</code>. Order them with a topological sort restricted to that set: a commit is ready when none of its parents are still waiting; pick the smallest ready id each time.",
"DFS from remote into a set. DFS from local, skipping commits in <code>have</code>, into <code>send</code>. Kahn's algorithm on <code>send</code> with a heap of ready ids (in-degree counts only parents inside <code>send</code>). If send is empty → up-to-date; else fast-forward if remote is None or remote is reachable from local; otherwise rejected.");
// ==== swe.vscode ====
HZ("xi13",
"pre-commit selects files per hook by pattern, runs each hook on its files, and blocks the commit if any hook fails, while still reporting all of them.",
"Filter the staged files with <code>fnmatch.fnmatch(path, pattern)</code>. When nothing matches, record skipped and go to the next hook. Otherwise call the hook's check function on each file. ok means no result has status failed.",
"Blanks, in order: <code>fnmatch</code>, <code>continue</code>, <code>\"check\"</code>, <code>all</code>.");
HZ("zf15",
"Two key bindings conflict when, after normalising, they have the same key and the same context but different commands. Normalising means a canonical modifier order and resolving aliases like cmd = meta.",
"Lowercase and split each key on +, map cmd to meta, sort the modifiers by the fixed order and append the remaining key. Group commands by (normalised key, when) and report groups with more than one distinct command.",
"norm(key) as described. groups.setdefault((norm(b[\"key\"]), b.get(\"when\")), set()).add(b[\"command\"]). Return sorted((key, sorted(cmds)) for groups with len(cmds) &gt; 1).");
HZ("zf14",
"JSONC (JSON with comments) is what VS Code's settings use. Comments must be removed only outside strings, so you need a small scanner that knows whether it's inside a string (and handles escaped quotes); trailing commas can then be removed with a regex.",
"Scan character by character with an in_string flag. Inside a string, copy characters, treating backslash plus the next character as a pair, and leave on an unescaped quote. Outside, skip from <code>//</code> to the end of the line and from <code>/*</code> to <code>*/</code>. Then remove commas followed by optional whitespace and } or ].",
"strip_comments with an index loop and the rules above. parse_jsonc: s = strip_comments(text); s = re.sub(r\",(\\s*[}\\]])\", r\"\\1\", s); return json.loads(s).");
HZ("ni20",
"Editors answer \"go to definition\" with scopes: Python looks up a name in the local function scope, then enclosing functions, then the module (LEGB, minus builtins). With <code>ast</code> you can find which names each scope binds and on which line.",
"Write a collector that, given a function node (or the module), visits its statements but doesn't descend into nested function or class bodies (it does record their names as bindings in the current scope). Record parameters for functions. Then find all function nodes whose line range (<code>lineno</code>..<code>end_lineno</code>) contains the use line, innermost last, and check their scopes from innermost outward, then the module.",
"bindings(node): a dict; for function nodes add each arg with its own line; walk child statements recursively with a stack, skipping into FunctionDef/AsyncFunctionDef/ClassDef bodies (but record their names, and for nested classes don't collect their contents). Record Name targets with ctx Store, Import/ImportFrom aliases (first component for dotted names). Use <code>setdefault</code> to keep the first line. For lookup: chain = functions containing line sorted by lineno; for scope in reversed(chain) + [module]: if name in bindings(scope): return it.");
// ==== swe.clean ====
HZ("xi4",
"Refactoring must keep behaviour. Check each small helper and each guard clause against the stated rules: the empty-order guard, the free-shipping threshold and what the tax applies to.",
"The guard returns 0.0 when there <i>are</i> items, which is backwards. The shipping helper uses &gt; where the rule says \"at least\". The final line taxes the shipping too.",
"Use <code>if not items</code>; use <code>amount &gt;= FREE_SHIPPING_FROM</code>; return <code>round(amount * (1 + TAX_RATE) + shipping(amount), 2)</code>.");
HZ("zf4",
"Guard clauses handle the special cases first and return (or raise) immediately, so the main computation isn't nested inside ifs.",
"Order the guards: empty or missing items is an error; an unsupported country returns None; a big enough subtotal ships free. Only then compute the regular cost from the total quantity, plus the express surcharge.",
"items = order.get(\"items\"); if not items → raise ValueError(\"empty order\"). If country not in {\"US\", \"CA\", \"MX\"} → None. If Σ price × qty ≥ 100 → 0. count = Σ qty; cost = 5 + 2 × (count − 1); add 10 if express; return cost.");
HZ("en19",
"Refactoring keeps behaviour identical while improving names and structure. You need to discover the rules hidden in the messy code: line totals, a member discount, a shipping threshold, tax on the discounted subtotal, rounding.",
"Name each rule as a constant and each step as a small function (subtotal, shipping). Then compose them in the same order as the original: subtotal, member discount, shipping decision based on the discounted amount, tax on the goods, rounding. Compare against <code>calc</code> on the provided cases.",
"Constants MEMBER_DISCOUNT, FREE_SHIPPING_OVER, SHIPPING_FEE, TAX_RATE. subtotal(items) sums qty × price. shipping(amount, items) is 0 for empty orders or amounts over the threshold, else the fee. order_total: amount = subtotal; subtract the discount for members; return round(amount + amount × TAX_RATE + shipping, 2).");
HZ("ni7",
"A linter rule is a walk over the syntax tree. Numbers appear as <code>ast.Constant</code>; a negative number is <code>ast.UnaryOp(USub, Constant)</code>. Named constants are module-level <code>ast.Assign</code> nodes (<code>ast.AnnAssign</code> with a type hint) whose target is a Name in upper case.",
"First, mark exempt nodes: for each statement directly in <code>tree.body</code> that assigns to one ALL_CAPS Name, mark its value node (and, if it's a unary minus, the constant inside). Then walk every node: a UnaryOp minus on a number gives a negative value (mark the inner constant handled); a plain numeric Constant gives its value. Skip bools, exempt nodes and 0, 1, -1.",
"Build <code>skip = set()</code> of node ids. Walk once for UnaryOp(USub) over a numeric Constant: record <code>(line, -value)</code> unless the UnaryOp is exempt, and add the inner constant to skip. Walk again for numeric Constants not in skip (and not bool, not exempt). Filter out 0, 1, -1 and sort.");
// ==== swe.testing ====
HZ("xi5",
"A test runner calls each test and classifies the outcome: assertions that don't hold are failures (the code is wrong), any other exception is an error (the test or setup is broken). A fake is a real, simple implementation used instead of a slow dependency.",
"Iterate over the names sorted. Catch <code>AssertionError</code> before the general <code>Exception</code>, and put the second kind under \"errors\". The fake keys items by their id and looks them up without raising.",
"Blanks, in order: <code>sorted</code>, <code>AssertionError</code>, <code>\"errors\"</code>, <code>\"id\"</code>, <code>get</code>.");
HZ("zf5",
"Shrinking turns a large failing input into a minimal one by trying simpler candidates and keeping any that still fail. Two kinds of simplification: remove an element, or make an element smaller.",
"Repeat until nothing helps: first try deleting each element in turn (left to right), taking the first deletion that still fails; only if none works, try replacing each element with 0 and then with half of it (toward zero), taking the first replacement that still fails and is genuinely smaller.",
"Loop with a changed flag. For i in range(len(xs)): cand = xs without i; if fails(cand): accept, restart. If no deletion worked: for each i, v, for smaller in (0, int(v / 2)): if smaller != v and abs(smaller) &lt; abs(v) and fails(candidate): accept, restart. Stop when a full pass changes nothing.");
HZ("ni8",
"Stubs give canned answers so a test controls what a dependency says; recording calls turns it into a simple mock that can verify interactions. In Python, defining <code>__call__</code> makes an object callable.",
"Store the list and a call log. On each call, append <code>(args, kwargs)</code>, then pick <code>returns[min(i, len - 1)]</code> where i is the number of earlier calls; handle the empty list. <code>called_with</code> searches the log for an exact match.",
"<code>__init__</code>: <code>self.returns = list(returns)</code>, <code>self.calls = []</code>. <code>__call__(self, *args, **kwargs)</code>: <code>i = len(self.calls)</code>, append, return None if no returns else <code>self.returns[min(i, len(self.returns) - 1)]</code>. <code>called_with</code>: <code>(args, kwargs) in self.calls</code>.");
HZ("en20",
"A test is valuable when it would fail for a wrong implementation. Mutants are small deliberate bugs; a good test suite \"kills\" them all. The leap-year rule has three layers, and each layer needs a case that only it decides.",
"Pick years that probe every branch and boundary: divisible by 4 but not 100 (leap), divisible by 100 but not 400 (not leap), divisible by 400 (leap), and not divisible by 4 (not leap). Include several of each so that mutants that swap or drop a rule fail.",
"Build a dict year → expected, e.g. 2024 True, 2023 False, 1900 False, 2000 True, 1600 True, 1800 False, 2100 False, 1896 True, 4 True, 1 False. Return all(is_leap(y) == want for each).");
HZ("ni9",
"A mutant that survives means no test noticed the change, so the suite has a gap (often a missing boundary case). Operators live in the AST: comparisons in <code>ast.Compare.ops</code>, arithmetic in <code>ast.BinOp.op</code>.",
"Write a function that walks a parsed tree and lists the sites as (node, position) pairs in walk order, keeping only operators in the table. For site k, parse the source again, find site k, replace its operator with the mapped one, <code>compile</code> and <code>exec</code> the tree in a fresh namespace, and test the function.",
"SWAP = {ast.Lt: ast.LtE, ...}. sites(tree) yields (Compare node, i) for each op whose type is in SWAP and (BinOp node, None) likewise. For k in range(len(sites)): tree = ast.parse(source); node, i = sites(tree)[k]; replace; <code>ast.fix_missing_locations</code>; exec; killed += not passes (exceptions count as killed).");
// ==== swe.debug ====
HZ("xi7",
"Reproduce, then fix each root cause: a 1-based page number used as a 0-based index, integer division that rounds down when you need to round up, and a function that sorts its caller's list in place.",
"Page p starts at <code>(p - 1) * per_page</code>. Page count is the ceiling of n / per_page. Sorting must produce a new list rather than calling <code>.sort()</code> on the argument.",
"<code>start = (page - 1) * per_page</code>; <code>return (n + per_page - 1) // per_page</code> (or <code>math.ceil</code>); <code>items = sorted(items)</code>.");
HZ("zf7",
"A Python traceback lists frames as <code>File \"…\", line N, in name</code>, outermost first, and ends with a line <code>ExceptionType: message</code>. The innermost frame is the last one listed.",
"Check for the header first. Extract every frame with one regex, count them and take the last. The error line is the last non-indented, non-empty line; split it on the first <code>\": \"</code> into type and message.",
"If the header is missing → None. frames = re.findall(r'File \"(.+?)\", line (\\d+), in (\\S+)', text). last = last line not starting with a space. err, _, msg = last.partition(\": \"). Return the dict with the last frame's file, int(line), function and len(frames).");
HZ("en22",
"Three classic Python bugs: a mutable default argument shared across calls, late-binding closures that see the loop variable's final value, and modifying a list while iterating over it.",
"Defaults are evaluated once, so use None and create the list inside. A lambda looks up i when called, not when created; bind the current value as a default argument. Instead of removing from the list you're looping over, build a new list.",
"add_tag_fixed: if tags is None: tags = []; append; return. make_multipliers_fixed: <code>[lambda x, i=i: x * i for i in range(4)]</code>. remove_evens_fixed: <code>[n for n in nums if n % 2 != 0]</code>.");
HZ("ni11",
"Delta debugging is bisection generalised: test pieces of the failing input, keep any piece that still fails, and use finer pieces when no coarse piece works. The result is 1-minimal: removing any single item makes it pass.",
"Each round: split into n chunks. Try every chunk alone (reduce to subset), then every complement (reduce by removing one chunk). If neither helps, double the granularity until chunks are single items; at that point stop.",
"Loop while True: chunks = split(cur, n). For c in chunks: if call(c): cur, n = c, 2; restart. Then for each i, comp = everything except chunk i: if call(comp): cur, n = comp, max(n − 1, 2); restart. Else if n &lt; len(cur): n = min(2n, len(cur)); else break. Wrap fails in a counter. Stop early if len(cur) == 1.");
// ==== swe.agile ====
HZ("xi11",
"Forecast from data as a range, read a burndown against its ideal line, and enforce WIP limits: three everyday agile calculations.",
"Slice the last three velocities; the pessimistic case divides by the minimum. Points left is the total minus everything done; on track means at or below the ideal line. A column is over its limit when it holds more cards than the limit.",
"Blanks, in order: <code>-3</code>, <code>min</code>, <code>sum</code>, <code>&lt;=</code>, <code>&gt;</code>.");
HZ("zf12",
"A burndown compares remaining work with the ideal straight line from the total to zero over the sprint. The average burn rate so far lets you project when the work will finish.",
"Days so far is the length of the list. The ideal remaining today is total × (1 − days / sprint_days). Behind-by is today's remaining minus the ideal. At a burn rate of (total − remaining today) / days, the whole takes total × days / burned days; if nothing has been burned there's no projection.",
"ideal = round(total × (1 − days/sprint_days), 1); behind = round(remaining[-1] − ideal, 1); burned = total − remaining[-1]; proj = ceil(total × days / burned) if burned &gt; 0 else None. Multiply first: total / (burned / days) divides twice and can end a hair above a whole number.");
HZ("en25",
"Velocity-based forecasting divides the remaining backlog by recent velocity; using the best, average and worst of the last three sprints gives a range. A burndown is the running remaining total; the ideal line falls linearly to zero.",
"Take the last three velocities and divide the backlog by the max, the mean and the min, rounding up. Burndown subtracts each day's completed points cumulatively. On track compares the last remaining value with the ideal value for that day.",
"forecast: recent = velocities[-3:]; ceil(backlog / max), ceil(backlog / avg), ceil(backlog / min). burndown: running subtraction into a list. on_track: day = len(completed); burndown(...)[-1] ≤ total × (1 − day / days).");
HZ("ni16",
"A WIP limit is a check on the <i>target</i> column before a move. Cycle time is measured from when work starts (leaving the backlog) to when it's done, which is why limiting WIP shortens it.",
"Keep <code>pos[card]</code> = column index, plus start and finish dicts. In move, compute the target index, count the cards already there, compare with the limit (if any), then update the position and record start/finish when leaving index 0 or entering the last index.",
"<code>count = sum(1 for p in pos.values() if p == t)</code>; if the target name is in limits and count ≥ limit → raise. Then <code>pos[card] = t</code>; if t == 1 record start; if t == len − 1 record finish. cycle_times: <code>{c: finish[c] - start[c] for c in finish}</code>.");
HZ("ni17",
"Instead of guessing a single number, sample possible futures from what actually happened, then read percentiles: \"85% of simulated futures finished within N weeks.\" A seeded generator makes the result reproducible.",
"Guard against an all-zero history. For each run: left = backlog, weeks = 0; while left &gt; 0, subtract a random choice and count a week. Collect the weeks, sort, and index by <code>ceil(q·runs) − 1</code>.",
"<code>rng = random.Random(seed)</code>; results = [simulate() for _ in range(runs)]; sort; return a tuple of <code>results[math.ceil(q * runs) - 1]</code> for q in (0.5, 0.85, 0.95).");
// ==== swe.gitadv ====
HZ("xi3",
"Bisect keeps an invariant: commits[lo] is good, commits[hi] is bad. Cherry-pick creates a <i>new</i> commit (new id, new parent) and leaves the original alone. The reflog is a history of HEAD positions, newest last.",
"When <code>hi - lo == 1</code>, hi is the first bad commit, so return that. Cherry-pick must work on a copy (<code>dict(commit)</code>), or the original commit on the other branch is modified. <code>reflog[-0]</code> is <code>reflog[0]</code>, the oldest entry: index with <code>-1 - steps</code>.",
"Return <code>commits[hi]</code>; start cherry_pick with <code>new = dict(commit)</code>; return <code>reflog[-1 - steps]</code>.");
HZ("zf3",
"An interactive rebase plan is a list of instructions applied in order to build a new history: pick keeps a commit, reword keeps it with a new message, squash and fixup fold a commit into the previous one, drop removes it.",
"Look up messages by sha. Validate each step: unknown shas and a squash/fixup with nothing before it are errors. Keep a list of resulting messages: append for pick/reword, combine with the last for squash, leave the last unchanged for fixup, skip for drop.",
"msgs = dict(commits); out = []. For each step: check the sha; if squash/fixup and out is empty → ValueError. pick → append msgs[sha]; reword → append step[2]; squash → out[-1] += \"\\n\\n\" + msgs[sha]; fixup and drop → nothing. Return out.");
HZ("ni5",
"A fast-forward is possible exactly when the branch you're on has no commits the other lacks, i.e. your head is an ancestor of theirs. If theirs is already in your history, there's nothing to merge.",
"<code>is_ancestor</code> is a graph search from b along parent edges looking for a. <code>merge_kind</code> asks two ancestor questions in the right order.",
"DFS from b: pop, if it's a return True, push its parents if unseen. merge_kind: if is_ancestor(source, target) → up-to-date; elif is_ancestor(target, source) → fast-forward; else merge commit.");
HZ("en18",
"Bisect is binary search with an invariant: the low end is good and the high end is bad. A merge base is the closest common ancestor, found with graph searches over parent links.",
"For bisect, test the middle commit strictly between the ends and move whichever end it matches, until the ends are adjacent; the high end is the first bad commit. For merge_base, collect all ancestors of b, then search outward from a in breadth-first order and return the first commit that b also has.",
"bisect: lo, hi = 0, n − 1; while hi − lo &gt; 1: mid, count a test, is_bad → hi = mid else lo = mid; return (commits[hi], tests). merge_base: DFS from b into a set; BFS from a with a deque and seen set; return the first commit in the set.");
HZ("ni6",
"Binary search still works with holes: you just test the nearest testable commit to the middle. But if the only commits left between good and bad are untestable, the culprit can't be pinned down; git reports the whole range.",
"Keep <code>skipped</code> as a set of indices. Each round, build candidates in <code>range(lo + 1, hi)</code> minus skipped; if none, stop. Choose the one minimising <code>(abs(i - (lo + hi) / 2), i)</code>. Update lo, hi or skipped from the test result.",
"Loop: candidates; if empty break; i = min(candidates, key=...); r = test(commits[i]); r is None → skipped.add(i); r → hi = i; else lo = i. After the loop, return commits[hi] when hi - lo == 1, else commits[lo + 1:hi + 1].");
