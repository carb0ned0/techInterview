// Software engineering practice, part 2: editor tooling and refactoring lessons, and constraints for some of the older
// problems. The hints are in content/hints/.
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
sol:R`import ast

SCOPES = (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)

def bindings(scope):
    found = {}
    if isinstance(scope, (ast.FunctionDef, ast.AsyncFunctionDef)):
        a = scope.args
        for arg in a.posonlyargs + a.args + a.kwonlyargs + [a.vararg, a.kwarg]:
            if arg is not None:
                found.setdefault(arg.arg, arg.lineno)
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
             and n.lineno <= line <= n.end_lineno]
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
p:`Replace a legacy system route by route. Write <code>Strangler(old, new)</code> where <code>old(path, req)</code> and <code>new(path, req)</code> are handlers. <code>route(prefix, mode)</code> sets the mode for paths starting with prefix: <code>"old"</code>, <code>"shadow"</code> (call both, return the <b>old</b> result, and record a mismatch if the new result differs or new raises) or <code>"new"</code>. The <b>longest</b> matching prefix wins; paths with no matching prefix go to old. <code>handle(path, req)</code> returns the response. <code>mismatches</code> is a list of <code>(path, old_result, new_result_or_ExceptionTypeName)</code>. <code>ready(prefix, min_calls=3)</code> returns True if at least <code>min_calls</code> shadow calls under that prefix have been made and none of them mismatched, meaning it's safe to switch to "new". A shadow call counts only for the longest matching prefix.`,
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

// ---------- constraints for the older problems ----------
PX("en16",{cons:["0 ≤ len(lines) ≤ 10⁵","The command is a valid pipeline of the listed commands"]});
PX("zf1",{cons:["0 ≤ len(argv) ≤ 1000"]});
PX("en17",{cons:["File contents are bytes, at most 10⁶ bytes each"]});
PX("zf2",{cons:["The three lists have the same length, at most 10⁵ lines"]});
PX("en18",{cons:["2 ≤ len(commits) ≤ 10⁵","The commit graph has no cycles"]});
PX("zf3",{cons:["0 ≤ len(plan) ≤ 1000"]});
PX("zf6",{cons:["n from 1 to 3999 is valid; anything else raises an error"]});
}
