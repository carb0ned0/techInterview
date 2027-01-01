#!/usr/bin/env python3
"""Try typical wrong answers against the practice problems, to find tests that are too easy to pass.

Usage: python3 tools/wrong_answers.py [problem ids...] [--jobs N] [--json FILE]

It takes the reference solution of each problem and puts one typical mistake into it: < for <=, one too many or
one too few, a forgotten check for empty input, "and" for "or", a missing sort, a forgotten line. A wrong answer
that still passes every test is reported. For each of them it then looks for an input that shows the mistake, by
changing the inputs of the tests a little: these are ideas for new tests.

Read each idea before you add it to content/practice/more-tests.js:
- the input must fit the text and the limits of the problem, and
- the result must follow from the text alone, or right answers get rejected.
Some reported mistakes are none: the changed solution is just another right one. No new test is needed then.
SQL is not changed, and neither are the few problems that start programs or touch files."""
import sys, os, ast, atexit, copy, json, random, resource, shutil, signal, tempfile, time
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tests"))
import practice

MOST = 60        # mistakes tried for each problem
IDEAS = 140      # changed inputs tried for each problem
SKIP = ("subprocess", "multiprocessing", "socket", "unlink", "rmtree", "os.remove", "os.kill", "signal")

def mistakes(src):
    """(what is wrong, the changed solution) for each place where a typical mistake fits"""
    tree = ast.parse(src)
    nodes = list(ast.walk(tree))
    doc = {id(n.value) for n in nodes if isinstance(n, ast.Expr) and isinstance(n.value, ast.Constant)}
    show = lambda n: " ".join(ast.unparse(n).split())[:70]
    def changed(i, f):
        t = copy.deepcopy(tree)
        n = list(ast.walk(t))[i]
        r = f(n)
        if r is not None and r is not n:
            class Put(ast.NodeTransformer):
                def visit(self, x): return r if x is n else self.generic_visit(x)
            t = Put().visit(t)
        return ast.unparse(ast.fix_missing_locations(t))
    def drop(i):   # leave a statement out
        return changed(i, lambda n: ast.Pass())
    def op(new):
        def f(n): n.ops = [new()]
        return f
    def boolop(new):
        def f(n): n.op = new()
        return f
    def number(d):
        def f(n): n.value += d
        return f
    def name(new):
        def f(n): n.func.id = new
        return f
    edge = {ast.Lt: (ast.LtE, "<= for <"), ast.LtE: (ast.Lt, "< for <="), ast.Gt: (ast.GtE, ">= for >"), ast.GtE: (ast.Gt, "> for >=")}
    for i, n in enumerate(nodes):
        at = f"line {n.lineno}: " if hasattr(n, "lineno") else ""
        if isinstance(n, ast.Compare) and len(n.ops) == 1 and type(n.ops[0]) in edge:
            new, what = edge[type(n.ops[0])]
            yield 1, at + f"{what} in {show(n)}", changed(i, op(new))
        elif isinstance(n, ast.If):
            if not n.orelse and len(n.body) == 1 and isinstance(n.body[0], (ast.Return, ast.Continue, ast.Raise)):
                yield 0, at + f"forgets: {show(n)}", drop(i)
            elif not n.orelse:
                yield 1, at + f"doesn't ask: if {show(n.test)}", changed(i, lambda n: setattr(n, "test", ast.Constant(True)))
            else:
                yield 2, at + f"never the other case of: if {show(n.test)}", changed(i, lambda n: setattr(n, "test", ast.Constant(True)))
                yield 2, at + f"always the other case of: if {show(n.test)}", changed(i, lambda n: setattr(n, "test", ast.Constant(False)))
        elif isinstance(n, ast.IfExp):
            yield 1, at + f"never the other case of: {show(n)}", changed(i, lambda n: n.body)
            yield 1, at + f"always the other case of: {show(n)}", changed(i, lambda n: n.orelse)
        elif isinstance(n, ast.BoolOp):
            a = isinstance(n.op, ast.And)
            yield 2, at + f"{'or for and' if a else 'and for or'} in {show(n)}", changed(i, boolop(ast.Or if a else ast.And))
            for k in range(len(n.values)):
                yield 1, at + f"leaves out {show(n.values[k])} in {show(n)}", changed(i, lambda n, k=k: ast.BoolOp(n.op, [v for j, v in enumerate(n.values) if j != k]) if len(n.values) > 2 else n.values[1 - k])
        elif isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not):
            yield 3, at + f"without the not in {show(n)}", changed(i, lambda n: n.operand)
        elif isinstance(n, ast.Constant) and type(n.value) is int and 0 <= n.value <= 1000 and id(n) not in doc:
            yield 2, at + f"{n.value + 1} for {n.value}", changed(i, number(1))
            if n.value: yield 2, at + f"{n.value - 1} for {n.value}", changed(i, number(-1))
        elif isinstance(n, ast.BinOp) and isinstance(n.op, (ast.Add, ast.Sub)) and isinstance(n.right, ast.Constant) and n.right.value == 1:
            yield 1, at + f"{show(n.left)} for {show(n)}", changed(i, lambda n: n.left)
        elif isinstance(n, ast.BinOp) and isinstance(n.op, ast.FloorDiv):
            yield 3, at + f"/ for // in {show(n)}", changed(i, boolop(ast.Div))
        elif isinstance(n, ast.Call) and isinstance(n.func, ast.Name):
            f = n.func.id
            if f in ("min", "max"):
                yield 2, at + f"{'max' if f == 'min' else 'min'} for {f} in {show(n)}", changed(i, name("max" if f == "min" else "min"))
                if any(k.arg == "default" for k in n.keywords):
                    yield 0, at + f"no default in {show(n)}", changed(i, lambda n: setattr(n, "keywords", [k for k in n.keywords if k.arg != "default"]))
            if f == "sorted" and n.args:
                yield 1, at + f"doesn't sort in {show(n)}", changed(i, lambda n: ast.Call(ast.Name("list", ast.Load()), n.args[:1], []))
                if n.keywords:
                    yield 1, at + f"plain sort for {show(n)}", changed(i, lambda n: setattr(n, "keywords", []))
            if f in ("set", "abs", "round", "list", "dict") and n.args:
                to = "list" if f == "set" else ""
                yield 2, at + f"no {f}() in {show(n)}", changed(i, lambda n: ast.Call(ast.Name("list", ast.Load()), n.args[:1], []) if to else n.args[0])
        elif isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute):
            f = n.func.attr
            if f in ("lower", "upper", "strip", "copy") and not n.args:
                yield 1, at + f"no {f}() in {show(n)}", changed(i, lambda n: n.func.value)
            if f == "get" and len(n.args) == 2:
                yield 1, at + f"no default in {show(n)}", changed(i, lambda n: setattr(n, "args", n.args[:1]))
            if f == "sort" and n.keywords:
                yield 1, at + f"plain sort for {show(n)}", changed(i, lambda n: setattr(n, "keywords", []))
        elif isinstance(n, (ast.Break, ast.Continue)):
            yield 2, at + f"no {type(n).__name__.lower()}", drop(i)
        elif isinstance(n, ast.AugAssign) or (isinstance(n, ast.Expr) and isinstance(n.value, ast.Call)):
            yield 2, at + f"forgets: {show(n)}", drop(i)

def inputs(tests, rnd):
    """the calls of the tests with one value in them changed a little"""
    out, seen = [], {t[0] for t in tests}
    def lists(n):
        e = n.elts
        yield []
        if len(e) > 1: yield from (e[1:], e[:-1], e[:1], e[-1:], e[::-1])
        if e: yield from (e + e[-1:], e[:1] + e)
    def values(n):
        if isinstance(n, ast.Constant):
            v = n.value
            if type(v) is int: yield from (v + 1, v - 1, 0, 1, v * 2)
            elif type(v) is float: yield from (0.0, v / 2, v + 1)
            elif type(v) is str: yield from ("", v[:-1], v + v[-1:], v[1:], v[::-1], v.upper(), v + " ")
        elif isinstance(n, (ast.List, ast.Tuple)) and isinstance(n.ctx, ast.Load):
            for e in lists(n): yield type(n)(e, ast.Load())
        elif isinstance(n, ast.Dict) and n.keys:
            yield ast.Dict([], [])
            if len(n.keys) > 1: yield from (ast.Dict(n.keys[1:], n.values[1:]), ast.Dict(n.keys[:-1], n.values[:-1]))
    for t in tests:
        tree = ast.parse(t[0].strip(), mode="eval")
        for i, n in enumerate(ast.walk(tree)):
            for v in values(n):
                c = copy.deepcopy(tree)
                x = list(ast.walk(c))[i]
                new = copy.deepcopy(v) if isinstance(v, ast.AST) else ast.Constant(v)
                class Put(ast.NodeTransformer):
                    def visit(self, y): return new if y is x else self.generic_visit(y)
                s = ast.unparse(ast.fix_missing_locations(Put().visit(c)))
                if s not in seen: seen.add(s); out.append(s)
    rnd.shuffle(out)
    return sorted(out[:IDEAS], key=len)

def check(p, pre):
    """what one problem lets through: the mistakes that pass, and the inputs that would show them"""
    J, rnd = practice.JUDGE, random.Random(p["id"])
    def run(src, tests, limit=200000):
        r = json.loads(J["_run"](json.dumps({"src": src, "tests": tests, "setup": p.get("setup") or "", "norm": p.get("norm") or "", "pre": pre, "limit": limit})))
        return None if r["err"] else r["tests"]
    good = run(p["sol"], p["T"])
    limit = 200000 if good and all(t["ok"] for t in good) else 2000000
    seen, passed, tried = {p["sol"]}, [], 0
    base = ast.unparse(ast.parse(p["sol"]))
    for _, what, src in sorted(mistakes(p["sol"]), key=lambda m: m[0]):
        if src in seen or src == base: continue
        seen.add(src); tried += 1
        if tried > MOST: break
        r = run(src, p["T"], limit)
        if r and len(r) == len(p["T"]) and all(t["ok"] for t in r): passed.append((what, src))
    rep = {"id": p["id"], "tried": min(tried, MOST), "passed": [w for w, _ in passed], "ideas": [], "open": []}
    if not passed: return rep
    calls = []
    for c in inputs(p["T"], rnd):   # inputs the reference solution has an answer for, the same one each time
        a = run(p["sol"], [[c, "None"]], limit)
        if not a or a[0].get("err") or len(a[0]["got"]) > 400: continue
        b = run(p["sol"], [[c, a[0]["got"]]], limit)
        if b and b[0]["ok"]: calls.append([c, a[0]["got"]])
    shows = []
    for what, src in passed:
        hit = set()
        for k, c in enumerate(calls):
            r = run(src, [c], limit)
            if r and not r[0]["ok"]: hit.add(k)
        shows.append(hit)
    rep["open"] = [w for (w, _), h in zip(passed, shows) if not h]
    left = {i for i, h in enumerate(shows) if h}
    while left and len(rep["ideas"]) < 6:   # few inputs that show many mistakes, short ones first
        k = max({k for i in left for k in shows[i]}, key=lambda k: (sum(k in shows[i] for i in left), -len(calls[k][0])))
        hit = [i for i in left if k in shows[i]]
        others = sorted((q for q in range(len(calls)) if q != k and all(q in shows[i] for i in hit)), key=lambda q: len(calls[q][0]))[:3]
        rep["ideas"].append({"call": calls[k][0], "result": calls[k][1], "shows": [passed[i][0] for i in hit], "or": [calls[q] for q in others]})
        left -= set(hit)
    return rep

def child(p, pre, w, tmp):
    """in a process of its own: a wrong answer can hang, or eat memory"""
    os.chdir(tempfile.mkdtemp(dir=tmp))
    resource.setrlimit(resource.RLIMIT_AS, (3 << 30, 3 << 30))
    null = os.open(os.devnull, os.O_RDWR)
    for fd in (0, 1, 2): os.dup2(null, fd)
    try: r = check(p, pre)
    except BaseException as e: r = {"id": p["id"], "error": f"{type(e).__name__}: {e}"[:200]}
    with os.fdopen(w, "w") as f: f.write(json.dumps(r))
    os._exit(0)

def main():
    a, jobs, out = sys.argv[1:], 3, None
    if "--jobs" in a: i = a.index("--jobs"); jobs = int(a[i + 1]); del a[i:i + 2]
    if "--json" in a: i = a.index("--json"); out = Path(a[i + 1]).resolve(); del a[i:i + 2]
    todo, skipped = [], 0
    for p in practice.load()["pb"]:
        if a and p["id"] not in a: continue
        code = " ".join(p.get(k) or "" for k in ("sol", "setup", "given"))
        if p.get("tp") == "sql" or any(k in code for k in SKIP): skipped += 1; continue
        todo.append((p, "\n\n".join(x for x in (practice.pre_helpers(p["pre"]) if p.get("pre") else "", p.get("given") or "") if x)))
    todo.reverse()
    tmp = tempfile.mkdtemp(prefix="wrong-"); atexit.register(shutil.rmtree, tmp, True)
    run, done, start = {}, [], time.time()
    while todo or run:
        while todo and len(run) < jobs:
            p, pre = todo.pop()
            r, w = os.pipe()
            pid = os.fork()
            if not pid:
                os.close(r); child(p, pre, w, tmp)
            os.close(w); run[pid] = (p, os.fdopen(r), time.time())
        import select
        ready = select.select([x[1] for x in run.values()], [], [], 1)[0]
        for pid, (p, f, t) in list(run.items()):
            if f in ready: done.append(json.loads(f.read() or '{"id": "%s", "error": "stopped"}' % p["id"]))
            elif time.time() - t > 90: os.kill(pid, signal.SIGKILL); done.append({"id": p["id"], "error": "took longer than 90 s"})
            else: continue
            f.close(); os.waitpid(pid, 0); del run[pid]
    if out: out.write_text(json.dumps(done, ensure_ascii=False, indent=1))
    weak = [r for r in done if r.get("ideas")]
    if a or not out:
        for r in done:
            if r.get("error"): print("✗", r["id"], r["error"])
            for i in r.get("ideas", []): print(f"• {r['id']}: {i['call']} → {i['result'][:120]}\n    shows: " + "; ".join(i["shows"]))
    print(f"{len(done)} problems, {sum(r.get('tried', 0) for r in done)} wrong answers tried, {sum(len(r.get('passed', [])) for r in done)} pass all tests. "
          f"For {len(weak)} problems there are ideas for {sum(len(r['ideas']) for r in weak)} tests. {skipped} problems skipped, {sum('error' in r for r in done)} errors, {time.time() - start:.0f} s")

if __name__ == "__main__": main()
