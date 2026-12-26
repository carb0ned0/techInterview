// Software engineering practice, part 2: editor tooling and refactoring lessons, and 3-level hints for the older problems.
{
// ---------- swe.vscode ----------
P({id:"xi13",tp:"eng",c:"swe.vscode",t:"A pre-commit runner (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Model what <code>pre-commit</code> does when you commit. Each hook is a dict <code>{"id", "files", "check"}</code>: <code>files</code> is a glob pattern (match with <code>fnmatch.fnmatch</code>) and <code>check(path)</code> returns True if the file is fine. <code>run_hooks(hooks, staged)</code> runs the hooks in order on the staged files that match their pattern. A hook with no matching files is <code>"skipped"</code>; otherwise it's <code>"passed"</code> if every matching file passes, else <code>"failed"</code>. Return <code>(results, ok)</code>: results is a list of <code>(id, status, failing_files)</code> (failing files in staged order; empty unless failed) and ok is True if no hook failed. All hooks run even after a failure (like pre-commit, so you see every problem at once). Fill the blanks.`,
sig:"run_hooks(hooks, staged)",
st:R`import fnmatch

def run_hooks(hooks, staged):
    results = []
    for hook in hooks:
        files = [f for f in staged if fnmatch.___(f, hook["files"])]
        if not files:
            results.append((hook["id"], "skipped", []))
            ___
        bad = [f for f in files if not hook[___](f)]
        results.append((hook["id"], "failed" if bad else "passed", bad))
    ok = ___(status != "failed" for _, status, _ in results)
    return results, ok`,
setup:R`SOURCES = {
    "app.py": "import os\nprint('debug')\n",
    "util.py": "def f():\n    return 1\n",
    "README.md": "# Shop   \n",
}
HOOKS = [
    {"id": "no-print", "files": "*.py", "check": lambda p: "print(" not in SOURCES[p]},
    {"id": "trailing-whitespace", "files": "*", "check": lambda p: all(l == l.rstrip() for l in SOURCES[p].splitlines())},
    {"id": "yaml-valid", "files": "*.yaml", "check": lambda p: True},
]`,
T:[["run_hooks(HOOKS, ['app.py', 'util.py', 'README.md'])","([('no-print', 'failed', ['app.py']), ('trailing-whitespace', 'failed', ['README.md']), ('yaml-valid', 'skipped', [])], False)"],["run_hooks(HOOKS, ['util.py'])","([('no-print', 'passed', []), ('trailing-whitespace', 'passed', []), ('yaml-valid', 'skipped', [])], True)"],["run_hooks([], ['app.py'])","([], True)"]],
h:["fnmatch has a function with the same name as the module.","A skipped hook moves on to the next one.","ok is True only if every hook didn't fail."],
hz:["pre-commit selects files per hook by pattern, runs each hook on its files, and blocks the commit if any hook fails, while still reporting all of them.","Filter the staged files with <code>fnmatch.fnmatch(path, pattern)</code>. When nothing matches, record skipped and go to the next hook. Otherwise call the hook's check function on each file. ok means no result has status failed.","Blanks, in order: <code>fnmatch</code>, <code>continue</code>, <code>\"check\"</code>, <code>all</code>."],
sol:R`import fnmatch

def run_hooks(hooks, staged):
    results = []
    for hook in hooks:
        files = [f for f in staged if fnmatch.fnmatch(f, hook["files"])]
        if not files:
            results.append((hook["id"], "skipped", []))
            continue
        bad = [f for f in files if not hook["check"](f)]
        results.append((hook["id"], "failed" if bad else "passed", bad))
    ok = all(status != "failed" for _, status, _ in results)
    return results, ok`,
why:`This is the loop behind every "Trim Trailing Whitespace....Failed" line you see on commit. Running cheap checks automatically, on exactly the files you changed, catches problems in seconds instead of in CI or review, and the same config file makes every teammate's checks identical.`,
w:["Remember to run the linter before committing.","Select files per hook by glob, run its check, report all results, block on any failure.",["fnmatch each staged path against the hook's pattern","no files → skipped, continue","failing files → failed, else passed","ok = no failures"],"Stopping at the first failure, so you fix one problem, commit again, and discover the next."]});

P({id:"ni20",tp:"eng",c:"swe.vscode",t:"Go to definition with ast",d:"H",pr:2,
p:`Implement a simple "go to definition". Write <code>definition(source, line, name)</code>: the name is used on line <code>line</code>; return the line where it was defined, or <code>None</code>. Definitions are: <code>def</code> and <code>class</code> names, function parameters, assignment targets that are plain names (including augmented assignment and <code>for</code> loop targets), and imported names (<code>import a.b</code> defines <code>a</code>; <code>as</code> aliases define the alias). Scoping: if the use is inside a function body (the innermost function whose lines contain it), look for a definition of the name in that function's own scope first (its parameters and statements, but not inside nested functions or classes); if none, look in enclosing functions outward, then at module level (statements not inside any function or class body). In a scope, return the <b>first</b> definition line. A function's own name belongs to the enclosing scope.`,
sig:"definition(source, line, name)",st:R`def definition(source, line, name):
    pass`,
cons:["source is valid Python, at most 2,000 lines"],
T:[["definition(SRC, 9, 'total')","6"],["definition(SRC, 9, 'items')","5"],["definition(SRC, 9, 'TAX')","2"],["definition(SRC, 14, 'checkout')","5"],["definition(SRC, 14, 'total')","3"],["definition(SRC, 18, 'helper')","17"],["definition(SRC, 14, 'j')","1"],["definition(SRC, 15, 'json')","None"],["definition(SRC, 6, 'nothing')","None"]],
setup:R`SRC = """import json as j, os.path
TAX = 0.2
total = 0

def checkout(items, rate=TAX):
    total = 0
    for it in items:
        total += it
    return total * (1 + rate)

class Cart:
    pass

result = checkout([1, 2])
total = checkout([3])
def outer():
    def helper(): return 1
    return helper()
"""`,
h:["Collect, for every scope (module and each function), a dict name → first line. Then find the chain of functions containing the line."],
hz:["Editors answer \"go to definition\" with scopes: Python looks up a name in the local function scope, then enclosing functions, then the module (LEGB, minus builtins). With <code>ast</code> you can find which names each scope binds and on which line.","Write a collector that, given a function node (or the module), visits its statements but doesn't descend into nested function or class bodies (it does record their names as bindings in the current scope). Record parameters for functions. Then find all function nodes whose line range (<code>lineno</code>..<code>end_lineno</code>) contains the use line, innermost last, and check their scopes from innermost outward, then the module.","bindings(node): a dict; for function nodes add each arg; walk child statements recursively with a stack, skipping into FunctionDef/AsyncFunctionDef/ClassDef bodies (but record their names, and for nested classes don't collect their contents). Record Name targets with ctx Store, Import/ImportFrom aliases (first component for dotted names). Use <code>setdefault</code> to keep the first line. For lookup: chain = functions containing line sorted by lineno; for scope in reversed(chain) + [module]: if name in bindings(scope): return it."],
sol:R`import ast

SCOPES = (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)

def bindings(scope):
    found = {}
    if isinstance(scope, (ast.FunctionDef, ast.AsyncFunctionDef)):
        a = scope.args
        for arg in a.posonlyargs + a.args + a.kwonlyargs + [a.vararg, a.kwarg]:
            if arg is not None:
                found.setdefault(arg.arg, scope.lineno)
        body = scope.body
    else:
        body = scope.body
    stack = list(reversed(body))
    while stack:
        node = stack.pop()
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            found.setdefault(node.name, node.lineno)
            continue
        if isinstance(node, ast.Lambda):
            continue
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            found.setdefault(node.id, node.lineno)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            for al in node.names:
                found.setdefault(al.asname or al.name.split(".")[0], node.lineno)
        stack.extend(reversed(list(ast.iter_child_nodes(node))))
    return found

def definition(source, line, name):
    tree = ast.parse(source)
    funcs = [n for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))
             and n.lineno < line <= n.end_lineno]
    funcs.sort(key=lambda n: n.lineno)
    for scope in list(reversed(funcs)) + [tree]:
        b = bindings(scope)
        if name in b:
            return b[name]
    return None`,
why:`Language servers like Pylance and Jedi do a much more thorough version of this to power F12, rename symbol and find references. Seeing scopes as data explains why <code>total</code> on line 9 jumps to line 6 (the local), not line 3, and why search-and-replace can't rename safely.`,
w:["Search the file for 'name =' from the top.","Compute each scope's bindings with ast; look up innermost function scope outward, then module.",["bindings: params, def/class names, Store names, imports; don't enter nested scopes","keep the first line per name","functions whose lines contain the use, innermost last","check scopes inner → outer → module"],"Descending into nested functions when collecting a scope's bindings, so an inner variable shadows the outer lookup."]});

// ---------- swe.refactor ----------
P({id:"xi14",tp:"eng",c:"swe.refactor",t:"A refactor that changed behaviour (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>legacy_fee(kind, amount)</code> (in the setup) is ugly but correct, and the business depends on its exact results, quirks included. Someone refactored it into <code>fee(kind, amount)</code> with a rate table and an extracted helper, but the characterisation test <code>same_as_legacy()</code> (comparing both on many inputs) fails. Fix <code>fee</code> so it behaves <b>identically</b> to <code>legacy_fee</code> on every input, while keeping the table-based structure. Read the legacy code carefully: boundaries and the unknown-kind case matter.`,
sig:"fee(kind, amount)",
st:R`RATES = {"card": 0.03, "bank": 0.01, "wallet": 0.02}
MIN_FEE = 0.5
BIG_ORDER = 1000

def apply_minimum(x):
    return max(x, MIN_FEE)

def fee(kind, amount):
    rate = RATES.get(kind, 0)
    f = amount * rate
    if amount > BIG_ORDER:
        f = f / 2
    return round(apply_minimum(f), 2)`,
setup:R`def legacy_fee(kind, amount):
    if kind == "card":
        f = amount * 0.03
    elif kind == "bank":
        f = amount * 0.01
    elif kind == "wallet":
        f = amount * 0.02
    else:
        raise ValueError("unknown payment kind: " + kind)
    if amount >= 1000:
        f = f / 2
    if f < 0.5:
        f = 0.5
    return round(f, 2)

def same_as_legacy():
    for kind in ["card", "bank", "wallet"]:
        for amount in [0, 1, 10, 16.67, 50, 999.99, 1000, 1000.01, 5000]:
            if fee(kind, amount) != legacy_fee(kind, amount):
                return False
    return True

def err(fn):
    try:
        fn()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["same_as_legacy()","True"],["fee('card', 1000)","15.0"],["fee('bank', 10)","0.5"],["fee('wallet', 999.99)","20.0"],["err(lambda: fee('cheque', 100))","'ValueError'"]],
h:["What does the legacy code do at exactly 1000?","What does it do for a payment kind it doesn't know?"],
hz:["A refactor must preserve behaviour exactly; characterisation tests compare the new code with the old on many inputs, including boundaries and error cases. When they disagree, the new code is wrong, even if it looks more sensible.","Two differences: the legacy discount applies at amounts of 1000 <i>or more</i> (<code>&gt;=</code>), but the refactor uses <code>&gt;</code>; and the legacy raises <code>ValueError</code> for an unknown kind, while the refactor silently uses a rate of 0 (then charges the minimum fee).","Use <code>if amount &gt;= BIG_ORDER</code>, and replace <code>RATES.get(kind, 0)</code> with a lookup that raises: <code>if kind not in RATES: raise ValueError(\"unknown payment kind: \" + kind)</code>."],
sol:R`RATES = {"card": 0.03, "bank": 0.01, "wallet": 0.02}
MIN_FEE = 0.5
BIG_ORDER = 1000

def apply_minimum(x):
    return max(x, MIN_FEE)

def fee(kind, amount):
    if kind not in RATES:
        raise ValueError("unknown payment kind: " + kind)
    f = amount * RATES[kind]
    if amount >= BIG_ORDER:
        f = f / 2
    return round(apply_minimum(f), 2)`,
why:`These are the two most common ways refactors silently change behaviour: a boundary that moved by one, and an error case that became a default. A characterisation test with boundary values (999.99, 1000, 1000.01) and an unknown input catches both before customers do.`,
w:["Trust the refactor because it reads better.","Pin legacy behaviour with a comparison test and make the new code match it exactly.",["discount at amount >= 1000","unknown kind raises ValueError, not rate 0","keep the table and helper"],"\"Improving\" behaviour during a refactor (like defaulting unknown kinds): do that separately, on purpose."]});

P({id:"ni21",tp:"eng",c:"swe.refactor",t:"Golden master: record and compare outputs",d:"E",pr:1,
p:`Before refactoring code without tests, record what it does. Write <code>record(func, inputs)</code> returning a list of <code>(input, outcome)</code> pairs, where the outcome is <code>("ok", result)</code> or, if the call raised, <code>("error", ExceptionTypeName)</code>. Each input is a tuple of arguments. Then write <code>diff(func, golden)</code> that re-runs func on every recorded input and returns the list of <code>(input, expected_outcome, actual_outcome)</code> for those that changed.`,
sig:"record(func, inputs), diff(func, golden)",st:R`def record(func, inputs):
    pass

def diff(func, golden):
    pass`,
cons:["At most 10⁴ inputs; func is deterministic"],
T:[["record(old, [(5,), (0,), (-1,)])","[((5,), ('ok', 'xxxxx')), ((0,), ('ok', 'zero')), ((-1,), ('error', 'ValueError'))]"],["diff(new_ok, record(old, [(5,), (0,), (-1,), (2,)]))","[]"],["diff(new_bad, record(old, [(5,), (0,), (-1,), (2,)]))","[((-1,), ('error', 'ValueError'), ('ok', 'zero'))]"]],
setup:R`def old(n):
    if n < 0:
        raise ValueError("negative")
    if n == 0:
        return "zero"
    return "x" * n

def new_ok(n):
    if n < 0:
        raise ValueError("negative")
    return "x" * n if n else "zero"

def new_bad(n):
    return "x" * max(n, 0) or "zero"`,
h:["Wrap each call in try/except and store the exception's type name."],
hz:["A golden master (characterisation) test captures current behaviour, including errors, so any change shows up during refactoring. Exceptions are part of the behaviour too.","For each input tuple, call <code>func(*args)</code> inside try/except: success gives (\"ok\", value), an exception gives (\"error\", its class name). diff records new outcomes with the same helper and keeps the ones that differ.","Helper <code>outcome(func, args)</code>. <code>record</code>: <code>[(args, outcome(func, args)) for args in inputs]</code>. <code>diff</code>: loop over golden pairs, compute the new outcome, append (args, old, new) when they differ."],
sol:R`def outcome(func, args):
    try:
        return ("ok", func(*args))
    except Exception as e:
        return ("error", type(e).__name__)

def record(func, inputs):
    return [(args, outcome(func, args)) for args in inputs]

def diff(func, golden):
    out = []
    for args, expected in golden:
        actual = outcome(func, args)
        if actual != expected:
            out.append((args, expected, actual))
    return out`,
why:`Michael Feathers' "characterisation tests" and approval-testing libraries (ApprovalTests, syrupy snapshots) work this way: you don't need to know what the code <i>should</i> do to protect what it <i>does</i>. new_bad looks equivalent but returns "zero" for -1 instead of raising, and the golden master catches it.`,
w:["Read the code and write tests for what you think it should do.","Record actual outcomes (results and errors) and compare after every change.",["outcome = ('ok', value) or ('error', type name)","record over all inputs","diff re-runs and keeps changed outcomes"],"Ignoring exceptions, so a refactor that stops raising looks fine."]});

P({id:"ni22",tp:"eng",c:"swe.refactor",t:"A strangler-fig router with shadow traffic",d:"H",pr:2,
p:`Replace a legacy system route by route. Write <code>Strangler(old, new)</code> where <code>old(path, req)</code> and <code>new(path, req)</code> are handlers. <code>route(prefix, mode)</code> sets the mode for paths starting with prefix: <code>"old"</code>, <code>"shadow"</code> (call both, return the <b>old</b> result, and record a mismatch if the new result differs or new raises) or <code>"new"</code>. The <b>longest</b> matching prefix wins; paths with no matching prefix go to old. <code>handle(path, req)</code> returns the response. <code>mismatches</code> is a list of <code>(path, old_result, new_result_or_ExceptionTypeName)</code>. <code>ready(prefix, min_calls=3)</code> returns True if at least <code>min_calls</code> shadow calls under that prefix have been made and none of them mismatched, meaning it's safe to switch to "new".`,
sig:"Strangler(old, new) with route(prefix, mode), handle(path, req), mismatches, ready(prefix, min_calls=3)",st:R`class Strangler:
    pass`,
cons:["At most 100 routes and 10⁵ calls"],
T:[["(lambda s: (s.route('/orders', 'new'), s.handle('/orders/7', 100), s.handle('/users/1', 100)))(Strangler(old, new))[1:]","(201, 200)"],["(lambda s: (s.route('/api', 'new'), s.route('/api/reports', 'old'), s.handle('/api/reports/q1', 100), s.handle('/api/x', 100)))(Strangler(old, new))[2:]","(200, 201)"],["(lambda s: (s.route('/calc', 'shadow'), [s.handle('/calc', n) for n in (1, 2, 3)], s.mismatches))(Strangler(old, new))[1:]","([2, 4, 6], [])"],["(lambda s: (s.route('/calc', 'shadow'), [s.handle('/calc', n) for n in (1, 2, -1)], s.mismatches, s.ready('/calc')))(Strangler(old, new))[2:]","([('/calc', -2, 'ValueError')], False)"],["(lambda s: (s.route('/calc', 'shadow'), [s.handle('/calc', n) for n in (1, 2, 3, 4)], s.ready('/calc'), s.ready('/calc', 5)))(Strangler(old, new))[2:]","(True, False)"],["(lambda s: (s.route('/calc', 'shadow'), [s.handle('/calc', n) for n in (100,)], s.mismatches))(Strangler(old, new))[2]","[('/calc', 200, 201)]"]],
setup:R`def old(path, req):
    return req * 2

def new(path, req):
    if req < 0:
        raise ValueError("negative")
    if req >= 100:
        return req * 2 + 1   # a bug only big requests hit
    return req * 2`,
h:["Store routes in a dict prefix → mode; for a path, pick the longest prefix it starts with."],
hz:["The strangler fig pattern moves traffic to new code one route at a time; shadow mode (a parallel run) exercises the new code with real requests while users still get the old answers, so you gain confidence before switching.","Keep routes, the mismatch list, and per-prefix shadow stats (calls and mismatches). To handle: find the longest matching prefix and its mode. old/new: call that handler. shadow: call old, then call new inside try/except; compare and record; count the call under that prefix; return old's result.","<code>match = max((p for p in routes if path.startswith(p)), key=len, default=None)</code>. Stats: <code>calls[prefix] += 1</code>, <code>bad[prefix] += 1</code> on mismatch. ready: <code>calls.get(prefix, 0) &gt;= min_calls and bad.get(prefix, 0) == 0</code>."],
sol:R`class Strangler:
    def __init__(self, old, new):
        self.old, self.new = old, new
        self.routes, self.mismatches = {}, []
        self.calls, self.bad = {}, {}

    def route(self, prefix, mode):
        if mode not in ("old", "shadow", "new"):
            raise ValueError(mode)
        self.routes[prefix] = mode

    def handle(self, path, req):
        prefix = max((p for p in self.routes if path.startswith(p)), key=len, default=None)
        mode = self.routes.get(prefix, "old")
        if mode == "new":
            return self.new(path, req)
        result = self.old(path, req)
        if mode == "shadow":
            try:
                other = self.new(path, req)
            except Exception as e:
                other = type(e).__name__
            self.calls[prefix] = self.calls.get(prefix, 0) + 1
            if other != result:
                self.mismatches.append((path, result, other))
                self.bad[prefix] = self.bad.get(prefix, 0) + 1
        return result

    def ready(self, prefix, min_calls=3):
        return self.calls.get(prefix, 0) >= min_calls and self.bad.get(prefix, 0) == 0`,
why:`Companies replace monoliths this way (GitHub's Scientist library popularised shadow comparisons): every step is small and reversible, the new code is proven on real traffic before it serves anyone, and the old system shrinks until it can be deleted, instead of a risky big-bang rewrite.`,
w:["Rewrite everything and switch over on launch day.","Route by longest prefix; shadow mode runs both, serves old, records differences.",["longest matching prefix, default old","new → new handler; old → old handler","shadow → old result returned; new compared (exceptions count)","count shadow calls and mismatches per prefix","ready = enough calls and zero mismatches"],"Letting an exception in the new handler escape in shadow mode, so the experiment breaks the live request."]});

// ---------- hints for the older problems ----------
PX("en16",{cons:["0 ≤ len(lines) ≤ 10⁵","The command is a valid pipeline of the listed commands"],hz:[
"Each Unix command is a function from a list of lines to a list of lines, and a pipeline is function composition: the output of one stage is the input of the next. You need string methods (<code>in</code>, <code>split</code>, <code>lower</code>) and sorting.",
"Split the command on <code>\" | \"</code> and keep a current list of lines. For each stage, look at the command name and its arguments and replace the list with the stage's output. <code>uniq -c</code> only merges <i>adjacent</i> equal lines; <code>cut</code> needs the delimiter character right after <code>-d</code>.",
"Loop over stages: handle <code>cut -dX -fN</code> first (delimiter = the character after -d, field from after -f); otherwise split into name and args. grep: filter by containment (with -v negated, -i lowercased). sort: plain or numeric descending by the first field. uniq -c: build [count, line] runs and format with <code>f\"{c:>7} {l}\"</code>. head -N: slice. wc -l: one line with the length."]});
PX("zf1",{cons:["0 ≤ len(argv) ≤ 1000"],hz:[
"Command-line arguments come in a few shapes: long options (<code>--name=value</code> or <code>--name value</code>), short flag bundles (<code>-abc</code>), the <code>--</code> separator, and positionals. Parsing them is a left-to-right scan with an index you sometimes advance by two.",
"Walk argv with an index. <code>--</code> ends option parsing: everything after it is positional. A long option with <code>=</code> is an option; without it, it takes the next argument as its value only if that argument doesn't start with <code>-</code>, otherwise it's a flag. <code>-abc</code> adds each letter as a flag.",
"While i &lt; len(argv): if a == \"--\": extend positionals with the rest and stop. If a starts with \"--\": partition on \"=\"; with a value → options; else if the next arg exists and doesn't start with \"-\" → options[name] = next, i += 1; else → flags. elif a starts with \"-\" and is longer than 1 → add its letters to flags. Else positional. i += 1. Return sorted flags, options, positionals."]});
PX("en17",{cons:["File contents are bytes, at most 10⁶ bytes each"],hz:[
"Git names every object by the SHA-1 of a header (<code>blob &lt;size&gt;\\0</code>) plus the content, so equal contents get equal ids. A commit records the files' blob ids, its parent and a message, and the history is the chain of parents.",
"<code>hash_object</code> builds the header from the byte length and hashes header + data. The repo stores each blob under its id (deduplicating automatically), builds a commit dict pointing to the previous head, names it by hashing <code>repr</code> of the dict, and moves head.",
"hash_object: <code>hashlib.sha1(b\"blob \" + str(len(data)).encode() + b\"\\0\" + data).hexdigest()</code>. Repo keeps blobs, commits and head. commit: map each path to its blob id (storing the blob), make the dict with parent = head, id = first 7 hex chars of sha1(repr(dict)), store, set head. log: follow parents from head. blob_count: len(blobs)."]});
PX("zf2",{cons:["The three lists have the same length, at most 10⁵ lines"],hz:[
"A three-way merge compares each side with the common ancestor (base). A change made on only one side is taken automatically; only lines both sides changed differently conflict.",
"Walk the three lists in parallel. If ours equals theirs, there's no disagreement. If ours still equals base, only theirs changed; if theirs equals base, only ours changed. Otherwise emit the conflict block and count it.",
"For b, o, t in zip(base, ours, theirs): if o == t → append o; elif o == b → append t; elif t == b → append o; else extend with the five conflict lines and conflicts += 1. Return (lines, conflicts)."]});
PX("en18",{cons:["2 ≤ len(commits) ≤ 10⁵","The commit graph has no cycles"],hz:[
"Bisect is binary search with an invariant: the low end is good and the high end is bad. A merge base is the closest common ancestor, found with graph searches over parent links.",
"For bisect, test the middle commit strictly between the ends and move whichever end it matches, until the ends are adjacent; the high end is the first bad commit. For merge_base, collect all ancestors of b, then search outward from a in breadth-first order and return the first commit that b also has.",
"bisect: lo, hi = 0, n − 1; while hi − lo &gt; 1: mid, count a test, is_bad → hi = mid else lo = mid; return (commits[hi], tests). merge_base: DFS from b into a set; BFS from a with a deque and seen set; return the first commit in the set."]});
PX("zf3",{cons:["0 ≤ len(plan) ≤ 1000"],hz:[
"An interactive rebase plan is a list of instructions applied in order to build a new history: pick keeps a commit, reword keeps it with a new message, squash and fixup fold a commit into the previous one, drop removes it.",
"Look up messages by sha. Validate each step: unknown shas and a squash/fixup with nothing before it are errors. Keep a list of resulting messages: append for pick/reword, combine with the last for squash, leave the last unchanged for fixup, skip for drop.",
"msgs = dict(commits); out = []. For each step: check the sha; if squash/fixup and out is empty → ValueError. pick → append msgs[sha]; reword → append step[2]; squash → out[-1] += \"\\n\\n\" + msgs[sha]; fixup and drop → nothing. Return out."]});
PX("en19",{hz:[
"Refactoring keeps behaviour identical while improving names and structure. You need to discover the rules hidden in the messy code: line totals, a member discount, a shipping threshold, tax on the discounted subtotal, rounding.",
"Name each rule as a constant and each step as a small function (subtotal, shipping). Then compose them in the same order as the original: subtotal, member discount, shipping decision based on the discounted amount, tax on the goods, rounding. Compare against <code>calc</code> on the provided cases.",
"Constants MEMBER_DISCOUNT, FREE_SHIPPING_OVER, SHIPPING_FEE, TAX_RATE. subtotal(items) sums qty × price. shipping(amount, items) is 0 for empty orders or amounts over the threshold, else the fee. order_total: amount = subtotal; subtract the discount for members; return round(amount + amount × TAX_RATE + shipping, 2)."]});
PX("zf4",{hz:[
"Guard clauses handle the special cases first and return (or raise) immediately, so the main computation isn't nested inside ifs.",
"Order the guards: empty or missing items is an error; an unsupported country returns None; a big enough subtotal ships free. Only then compute the regular cost from the total quantity, plus the express surcharge.",
"items = order.get(\"items\"); if not items → raise ValueError(\"empty order\"). If country not in {\"US\", \"CA\", \"MX\"} → None. If Σ price × qty ≥ 100 → 0. count = Σ qty; cost = 5 + 2 × (count − 1); add 10 if express; return cost."]});
PX("en20",{hz:[
"A test is valuable when it would fail for a wrong implementation. Mutants are small deliberate bugs; a good test suite \"kills\" them all. The leap-year rule has three layers, and each layer needs a case that only it decides.",
"Pick years that probe every branch and boundary: divisible by 4 but not 100 (leap), divisible by 100 but not 400 (not leap), divisible by 400 (leap), and not divisible by 4 (not leap). Include several of each so that mutants that swap or drop a rule fail.",
"Build a dict year → expected, e.g. 2024 True, 2023 False, 1900 False, 2000 True, 1600 True, 1800 False, 2100 False, 1896 True, 4 True, 1 False. Return all(is_leap(y) == want for each)."]});
PX("zf5",{hz:[
"Shrinking turns a large failing input into a minimal one by trying simpler candidates and keeping any that still fail. Two kinds of simplification: remove an element, or make an element smaller.",
"Repeat until nothing helps: first try deleting each element in turn (left to right), taking the first deletion that still fails; only if none works, try replacing each element with 0 and then with half of it (toward zero), taking the first replacement that still fails and is genuinely smaller.",
"Loop with a changed flag. For i in range(len(xs)): cand = xs without i; if fails(cand): accept, restart. If no deletion worked: for each i, v, for smaller in (0, int(v / 2)): if smaller != v and abs(smaller) &lt; abs(v) and fails(candidate): accept, restart. Stop when a full pass changes nothing."]});
PX("en21",{hz:[
"The string calculator kata grows by rules: empty string, comma and newline separators, an optional custom delimiter header, rejecting negatives with all of them listed, and ignoring numbers over 1000.",
"Handle the empty string first. If the input starts with <code>//</code>, the delimiter is the next character and the numbers start after the newline. Normalise newlines to the delimiter, split, convert to ints, collect negatives (raise if any), and sum the rest that are ≤ 1000.",
"if not s → 0. delim = \",\"; if s startswith \"//\": delim, s = s[2], s[4:]. nums = [int(x) for x in s.replace(\"\\n\", delim).split(delim)]. neg = [n for n in nums if n &lt; 0]; if neg → raise ValueError(\"negatives not allowed: \" + \", \".join(map(str, neg))). Return sum of n ≤ 1000."]});
PX("zf6",{cons:["n from 1 to 3999 is valid; anything else raises an error"],hz:[
"Roman numerals are built greedily from a table of values including the subtractive pairs (CM, CD, XC, XL, IX, IV). Parsing reads left to right and subtracts a symbol when a larger one follows. Round-tripping validates the input.",
"to_roman: walk the table from largest to smallest, appending a symbol while the number is at least its value. from_roman: add each symbol's value, or subtract it if the next symbol is larger; then reject the input unless converting the total back gives exactly the same string.",
"TABLE of 13 (value, symbol) pairs. to_roman: range check, then the greedy loop. from_roman: values dict; total += -v if next is larger else v; if total out of range or to_roman(total) != s → ValueError; return total."]});
PX("en22",{hz:[
"Three classic Python bugs: a mutable default argument shared across calls, late-binding closures that see the loop variable's final value, and modifying a list while iterating over it.",
"Defaults are evaluated once, so use None and create the list inside. A lambda looks up i when called, not when created; bind the current value as a default argument. Instead of removing from the list you're looping over, build a new list.",
"add_tag_fixed: if tags is None: tags = []; append; return. make_multipliers_fixed: <code>[lambda x, i=i: x * i for i in range(4)]</code>. remove_evens_fixed: <code>[n for n in nums if n % 2 != 0]</code>."]});
PX("zf7",{hz:[
"A Python traceback lists frames as <code>File \"…\", line N, in name</code>, outermost first, and ends with a line <code>ExceptionType: message</code>. The innermost frame is the last one listed.",
"Check for the header first. Extract every frame with one regex, count them and take the last. The error line is the last non-indented, non-empty line; split it on the first <code>\": \"</code> into type and message.",
"If the header is missing → None. frames = re.findall(r'File \"(.+?)\", line (\\d+), in (\\S+)', text). last = last line not starting with a space. err, _, msg = last.partition(\": \"). Return the dict with the last frame's file, int(line), function and len(frames)."]});
PX("en23",{hz:[
"One regex with named groups can parse a whole log line: <code>(?P&lt;name&gt;...)</code> pieces for ip, time, method, path, status, bytes and seconds. Convert the captured strings to numbers afterwards.",
"Build the pattern piece by piece from the sample line: non-space ip, two ignored fields, a bracketed time, a quoted request whose path stops before <code>?</code>, a 3-digit status, bytes as digits or <code>-</code>, and a float. Use match and return None on failure. For slow paths, parse every line and collect a set.",
"Compile the pattern once. parse_line: m = LINE.match(line); groupdict; int status; bytes 0 if \"-\" else int; float seconds. slow_paths: sorted({p[\"path\"] for p in map(parse_line, lines) if p and p[\"seconds\"] &gt; threshold})."]});
PX("zf8",{hz:[
"Three regexes: ISO dates with word boundaries, times with range-limited hours and minutes plus lookarounds so they aren't part of longer numbers, and durations made of optional hour and minute parts.",
"Dates: four digits, dash, two, dash, two, between <code>\\b</code>. Times: <code>[01]\\d|2[0-3]</code>, a colon, <code>[0-5]\\d</code>, with <code>(?&lt;![\\d:])</code> before and <code>(?![\\d:])</code> after. Durations: <code>(?:(\\d+)h)?(?:(\\d+)m)?</code> between boundaries, skipping empty matches, converting to minutes.",
"dates = findall(date pattern). times = [f\"{h}:{m}\" for h, m in findall(time pattern)]. minutes: for h, m in findall(duration pattern): if h or m: add int(h or 0) × 60 + int(m or 0). Return the dict."]});
PX("en24",{hz:[
"Python's <code>ast</code> module turns source into a tree you can walk: <code>ExceptHandler</code> nodes (type None = bare except), function <code>args.defaults</code>, <code>Import</code>/<code>ImportFrom</code> nodes, <code>Name</code> nodes for uses, and <code>Call</code> nodes for calls.",
"Walk every node once. Record issues for bare excepts, list/dict/set literal defaults (including keyword-only defaults) and calls to <code>print</code>. Separately, collect imported names (alias, or the first part of a dotted name) with their lines, and every Name used. After the walk, report imports never used.",
"issues, imports, used. For node in ast.walk(tree): ExceptHandler with type None → bare-except; FunctionDef: for d in defaults + kw_defaults, if List/Dict/Set → mutable-default at d.lineno; Import/ImportFrom → imports[name] = lineno; Name → used.add; Call to Name print → print-call. Then add unused-import for imports not in used (once per line) and return sorted(issues)."]});
PX("zf9",{hz:[
"A unified diff names each new file with <code>+++ b/path</code>, and content lines start with <code>+</code> (added), <code>-</code> (removed) or a space. The <code>+++</code>/<code>---</code> header lines are not content.",
"Scan lines, tracking the current file from <code>+++</code> headers. Skip <code>---</code> headers. Count + and − lines for the current file. Then sort per-file stats, total them, and apply the size rule.",
"stats = {}; for each line: +++ → cur = path without \"b/\", setdefault [0, 0]; --- → continue; + → stats[cur][0] += 1; - → stats[cur][1] += 1. per = sorted tuples; total = Σ; verdict \"large\" if total &gt; 400 or len(per) &gt; 10 else \"ok\"."]});
PX("zf10",{hz:[
"A weighted decision matrix scores each option on criteria, multiplies by importance weights and normalises by the total weight. Sensitivity analysis asks whether the winner changes when one weight changes.",
"Compute each option's weighted average and round it; sort by score descending and name ascending for ties. For sensitivity, copy the weights with one criterion doubled and reuse decide to find the new winner.",
"wsum = Σ weights. rows = [(o, round(Σ weights[c] × s[c] / wsum, 2))]; sort by (−score, name). sensitivity: w2 = dict(weights) with criterion × 2; return decide(w2, scores)[0][0]."]});
PX("zf11",{hz:[
"Rollouts move through phases with waiting (bake) periods counted in working days; weekends and holidays don't count. The datetime module gives <code>weekday()</code> (Monday 0 … Sunday 6) and <code>timedelta</code>.",
"Find the first working day on or after the start. For each phase, record the date, then advance bake_days working days: step one day at a time and skip non-working days. The next phase starts on that working day.",
"working(d) = weekday &lt; 5 and not a holiday; next_workday(d) loops forward until working. d = next_workday(start). For pct in phases: append (iso, pct); repeat bake_days times: d = next_workday(d + 1 day). Return the list."]});
PX("en25",{hz:[
"Velocity-based forecasting divides the remaining backlog by recent velocity; using the best, average and worst of the last three sprints gives a range. A burndown is the running remaining total; the ideal line falls linearly to zero.",
"Take the last three velocities and divide the backlog by the max, the mean and the min, rounding up. Burndown subtracts each day's completed points cumulatively. On track compares the last remaining value with the ideal value for that day.",
"forecast: recent = velocities[-3:]; ceil(backlog / max), ceil(backlog / avg), ceil(backlog / min). burndown: running subtraction into a list. on_track: day = len(completed); burndown(...)[-1] ≤ total × (1 − day / days)."]});
PX("zf12",{hz:[
"A burndown compares remaining work with the ideal straight line from the total to zero over the sprint. The average burn rate so far lets you project when the work will finish.",
"Days so far is the length of the list. The ideal remaining today is total × (1 − days / sprint_days). Behind-by is today's remaining minus the ideal. The burn rate is (total − remaining today) / days; if nothing has been burned there's no projection.",
"ideal = round(total × (1 − days/sprint_days), 1); behind = round(remaining[-1] − ideal, 1); burned = total − remaining[-1]; proj = ceil(total / (burned / days)) if burned &gt; 0 else None."]});
PX("en26",{hz:[
"Semantic versions compare numerically part by part, and a pre-release sorts before its release. Ranges: caret keeps the major (the minor for 0.x), tilde keeps major.minor, &gt;= is a lower bound, and pre-releases only match exact versions. Conventional commits decide the bump.",
"Make a sort key tuple (major, minor, patch, 0 for pre-release / 1 for release, pre). For satisfies, parse the operator and base, reject pre-releases and versions below the base, then compare the parts the operator keeps fixed. For next_version, check breaking markers first, then feat, then fix.",
"parse: partition on \"-\", ints, flag. satisfies: exact if no operator; pv[3] == 0 or pv &lt; pb → False; &gt;= → True; ~ → same first two; ^ → same first two if base major is 0 else same major. next_version: BREAKING CHANGE or \"!:\" → major+1.0.0; any startswith feat → minor; fix → patch; else unchanged."]});
PX("zf13",{hz:[
"Conventional Commits encode the release level in the message: <code>type(scope)!:</code> or a <code>BREAKING CHANGE:</code> footer means major, <code>feat</code> minor, <code>fix</code>/<code>perf</code> patch, everything else no release. Below 1.0.0, breaking changes bump the minor.",
"Find the highest level across all commits with a regex for the header (type, optional scope, optional !). Then turn that level into the new version, demoting major to minor for 0.x versions, and resetting lower parts.",
"level = 0. For each message: m = re.match(r\"(\\w+)(\\([^)]*\\))?(!)?:\", msg); skip if none; ! or a BREAKING CHANGE: line → 3; feat → 2; fix/perf → 1; keep the max. If level 3 and major 0 → 2. Build the version for levels 3, 2, 1, else return current."]});
PX("zf14",{hz:[
"JSONC (JSON with comments) is what VS Code's settings use. Comments must be removed only outside strings, so you need a small scanner that knows whether it's inside a string (and handles escaped quotes); trailing commas can then be removed with a regex.",
"Scan character by character with an in_string flag. Inside a string, copy characters, treating backslash plus the next character as a pair, and leave on an unescaped quote. Outside, skip from <code>//</code> to the end of the line and from <code>/*</code> to <code>*/</code>. Then remove commas followed by optional whitespace and } or ].",
"strip_comments with an index loop and the rules above. parse_jsonc: s = strip_comments(text); s = re.sub(r\",(\\s*[}\\]])\", r\"\\1\", s); return json.loads(s)."]});
PX("zf15",{hz:[
"Two key bindings conflict when, after normalising, they have the same key and the same context but different commands. Normalising means a canonical modifier order and resolving aliases like cmd = meta.",
"Lowercase and split each key on +, map cmd to meta, sort the modifiers by the fixed order and append the remaining key. Group commands by (normalised key, when) and report groups with more than one distinct command.",
"norm(key) as described. groups.setdefault((norm(b[\"key\"]), b.get(\"when\")), set()).add(b[\"command\"]). Return sorted((key, sorted(cmds)) for groups with len(cmds) &gt; 1)."]});
PX("zf16",{hz:[
"The <code>tokenize</code> module splits Python source into tokens (NAME, OP, STRING, COMMENT…), so you can change identifiers without touching strings or comments. An attribute name is a NAME right after a <code>.</code> operator.",
"Generate all tokens, and for each NAME token equal to the old name that doesn't follow a <code>.</code>, replace its string. Track the previous significant token (ignoring newlines and comments) to detect the dot. Rebuild the source with <code>untokenize</code>.",
"toks = list(tokenize.generate_tokens(io.StringIO(src).readline)). prev = None. For t: if NAME and t.string == old and not (prev is OP \".\") → t = t._replace(string=new). Append; update prev unless NL or COMMENT. Return tokenize.untokenize(out)."]});
PX("zf17",{hz:[
"Duplicate detection slides a fixed-size window over normalised lines (stripped, blanks and comments removed) and groups identical windows; any window seen more than once is duplicated code.",
"Keep the kept lines with their original line numbers. For each start position, take the tuple of the next size stripped lines as a key and append the original line number of the window's first line. Report keys with two or more starts.",
"kept = [(i, l.strip()) for numbered lines if non-blank and not a comment]. For k in range(len(kept) − size + 1): block = tuple of texts; seen.setdefault(block, []).append(kept[k][0]). Return sorted((tuple(lines), \"\\n\".join(block)) for blocks with len(lines) &gt; 1)."]});
}
