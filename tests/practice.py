"""Fast check for practice problems, without a browser.

Every problem's reference solution must pass all of its tests, and the empty starter
must fail at least one (so a test can't pass by accident). No test input may break the
problem's own constraints. Problems come from
content/**/*.js, extracted with node. Usage: python3 tests/practice.py [id ...]
"""
import ast, atexit, builtins, json, math, os, re, shutil, subprocess, sys, tempfile, traceback, signal, io, contextlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JS = r"""
const fs=require("fs"),vm=require("vm"),path=require("path");const root=process.argv[1];
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const files=[...html.matchAll(/<script src="(content\/[^"]+)"><\/script>/g)].map(m=>m[1]).concat(fs.readdirSync(path.join(root,"content/depth")).filter(f=>f!=="list.js").map(f=>"content/depth/"+f));
const ctx={};vm.createContext(ctx);
vm.runInContext(`var R=String.raw,PB=[],P=o=>{if(o.lang!=="js")PB.push(o)},DES=[],D=o=>DES.push(o);var DOMS=[],DOM=o=>DOMS.push(o),CONS=[],CON=o=>CONS.push(o),VID={},NOVID={},WALK={},PRACS={},PRAC=()=>{},LC={},PATH=[],TRENDS=[],MOREQ=[],MORE=o=>MOREQ.push(o);var LESSON=()=>{},LESSONS={};`,ctx);
for(const f of files){try{vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),ctx,{filename:f})}catch(e){if(!/is not defined/.test(e.message))console.error(f,e.message)}}
const un=h=>h.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");
// a short question can have its code in the text: as a block, or as one line, "What does print(…) print?"
const inText=q=>{const b=/<pre><code>([\s\S]*?)<\/code><\/pre>/.exec(q),l=/<code>(print\(.*?\))<\/code> print\?/.exec(q);return b?un(b[1]):l?un(l[1]).replace(/^(?=.*\b(bisect|json)\.)/,"import $1\n"):""};
const mq=[];for(const m of ctx.MOREQ)for(const k of ["mcq","chk"])(m[k]||[]).forEach((x,i)=>{const code=Array.isArray(x)||!(x.k==="out"||x.ev)?"":x.code||inText(x.q||"");if(code)mq.push(Object.assign({id:m.id+(k==="chk"?" check question ":" question ")+(i+1)},x,{code}))});
const wk=[];for(const m of ctx.MOREQ)if(m.wk)m.wk.steps.forEach(([t,h],i)=>{for(const c of h.matchAll(/<pre><code class="py">([\s\S]*?)<\/code><\/pre>/g))wk.push({id:m.id+" worked example, step "+(i+1),code:un(c[1])})});
process.stdout.write(JSON.stringify({pb:ctx.PB.map(p=>Object.assign({},p,{w:p.w||ctx.WALK[p.id]})),mq,wk,badCons:ctx.CNS.bad}));
"""
PRE_SRC = (ROOT / "js" / "app.js").read_text()

def pre_helpers(kind):
    # the ListNode / TreeNode helpers live in app.js as PRE={ll:R`...`,tree:R`...`}
    import re
    m = re.search(kind + r":R`(.*?)`", PRE_SRC, re.S)
    return m.group(1) if m else ""

# The checker itself, as it runs in the browser: the H=R`...` block in app.js.
JUDGE = {}
exec(re.search(r"const H=R`(.*?)`;", PRE_SRC, re.S).group(1), JUDGE)
eq = JUDGE["_eq"]

def judge(src, tests, setup="", norm="", pre="", strict=False):
    r = json.loads(JUDGE["_run"](json.dumps({"src": src, "tests": tests, "setup": setup, "norm": norm, "pre": pre, "strict": strict})))
    return r["err"] or [t["ok"] for t in r["tests"]]

def check_judge():
    """answers that are right must pass, and wrong ones must not"""
    T, F, bad = True, False, []
    for name, want, args in [
        ("decimals inside lists and dicts", [T, T, F, F], ("def f(): return [0.1 + 0.2, {'a': 1 / 3}]", [["f()", "[0.3, {'a': 0.33333333}]"], ["f()[0]", "0.3"], ["f()", "[0.31, {'a': 0.33333333}]"], ["f()", "[0.3]"]])),
        ("large decimals", [T, F], ("def f(): return 1e15 / 3", [["f()", "333333333333333.3"], ["f() * 1.1", "333333333333333.3"]])),
        ("infinity", [T, F, F], ("x = float('inf')", [["x", "float('inf')"], ["x", "5.0"], ["x", "-x"]])),
        ("a tuple for a list", [T, T, F, F], ("def f(): return (1, [2, 3])", [["f()", "[1, (2, 3)]"], ["f()", "(1, [2, 3])"], ["f()", "[1, 2, 3]"], ["f()", "{1, 2}"]])),
        ("text and numbers stay different", [F, F], ("def f(): return 5", [["f()", "'5'"], ["f()", "None"]])),
        ("own helper with a name the tests use", [T, T], ("def run(x): return x + 1\ndef f(x): return run(x)", [["run(3)", "4"], ["K", "5"]], "K = 5\ndef run(x): return f(x)")),
        ("own variable with a name the tests use", [T], ("order = [1, 2]\ndef f(): return order", [["f()", "[1, 2]"]], "for order in 'ab': pass")),
        ("an answer that uses up its input", [T, T, T, T], ("def f(x):\n    s = 0\n    while x: s += x.pop()\n    return s", [["f(D)", "6"], ["f(D)", "6"], ["[f(D), f(D)]", "[6, 6]"], ["twice()", "[6, 6]"]], "D = [1, 2, 3]\ndef twice(): return [f(D), f(D)]")),
        ("a function that answers wrong the first time", [F], ("n = [0]\ndef f(): n[0] += 1; return n[0]", [["f()", "2"]], "D = [1]")),
        ("a change in place is seen", [T, F], ("def f(x): x.sort()\ndef h(x): return sorted(x)", [["(f(D), D)[1]", "[1, 2]"], ["(h(D), D)[1]", "[1, 2]"]], "D = [2, 1]")),
        ("a tree in the tests is new each time", [T, T], ("def f(n):\n    n.v += 1\n    return n.v", [["f(N)", "2"], ["f(N)", "2"]], "class Node:\n    def __init__(self, v): self.v = v\nN = Node(1)")),
        ("objects keep what was done to them", [T, T], ("class S:\n    def __init__(self): self.a = []\n    def add(self, x): self.a.append(x); return len(self.a)", [["s.add(1)", "1"], ["s.add(1)", "2"]], "s = S()")),
        ("names that need no import", [T, T], ("def f(x: List[int]) -> int: return Counter(x)[1] + heapq.nlargest(1, x)[0]\nclass Q: pass", [["f([1, 1, 5])", "7"], ["deque([1])", "[1]"]])),
        ("class Solution", [T], ("class Solution:\n    def f(self, x): return x + 1", [["f(1)", "2"]])),
        ("other kinds of list", [T, T, T, F, F], ("def f(): return {1: 'a', 2: 'b'}", [["f().keys()", "[1, 2]"], ["map(str, f())", "['1', '2']"], ["range(3)", "[0, 1, 2]"], ["{1, 2}", "[1, 2]"], ["range(4)", "[0, 1, 2]"]])),
        ("data from the tests stays visible", [T, T], ("seen = []\ndef f(): seen.append(DATA); return DATA", [["f()", "7"], ["seen", "[7]"]], "DATA = 7")),
    ]:
        got = judge(*args)
        if got != want: bad.append(f"✗ the checker, {name}: {got}, expected {want}")
    r = json.loads(JUDGE["_run"](json.dumps({"src": "print('start')\nprint(nope)", "tests": []})))
    if r["out"] != "start\n" or "NameError" not in str(r["err"]): bad.append(f"✗ the checker, what was printed before an error: {r}")
    return bad

def norm_ans(x):
    # the same normalisation the app uses to mark typed answers (normAns in js/atlas.js)
    import re
    x = str(x).strip().lower()
    x = re.sub(r'^["\'](.*)["\']$', r"\1", x)
    x = re.sub(r"\s+", " ", x)
    return re.sub(r"\s*([,()\[\]{}:])\s*", r"\1", x)

class TLE(Exception): pass
def _alarm(*_): raise TLE()
signal.signal(signal.SIGALRM, _alarm)

def run(p, src):
    g = {"__name__": "__main__"}
    if p.get("pre"): exec(pre_helpers(p["pre"]), g)
    if p.get("given"): exec(p["given"], g)   # code from earlier problems of the set, already written for the learner
    exec(compile(src, "solution.py", "exec"), g)
    if p.get("setup"): exec(p["setup"], g)
    nf = eval(p["norm"], g) if p.get("norm") else None
    res = []
    for t in p["T"]:
        try:
            signal.alarm(5)
            got = eval(t[0], g); exp = eval(t[1], g)
            signal.alarm(0)
            ok = eq(nf(got), nf(exp)) if nf else eq(got, exp)
            res.append((ok, t[0], repr(got), repr(exp)))
        except Exception as e:
            signal.alarm(0)
            res.append((False, t[0], f"{type(e).__name__}: {e}", t[1]))
    return res

def defined(src):
    """top-level names a piece of Python defines or imports"""
    out = set()
    for n in ast.parse(src).body:
        if hasattr(n, "name"): out.add(n.name)
        elif isinstance(n, (ast.Import, ast.ImportFrom)): out |= {a.asname or a.name.split(".")[0] for a in n.names}
        else: out |= {x.id for x in ast.walk(n) if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store)}
    return out

def only_in_solution(p):
    """names the tests use that only the hidden solution defines: a learner could never pass"""
    try:
        used = {n.id for src in [t[0] for t in p["T"]] + [p.get("setup") or ""] for n in ast.walk(ast.parse(src.strip())) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load)}
        told = " ".join([p.get("st") or "", p.get("sig") or "", re.sub(r"<[^>]+>", "", p["p"])])
        return sorted(n for n in used & defined(p["sol"]) - defined(p.get("setup") or "") if not re.search(rf"\b{n}\b", told) and not hasattr(builtins, n))
    except SyntaxError: return []

def load():
    """the course's problems, output questions and worked examples, as the app has them"""
    return json.loads(subprocess.check_output(["node", "-e", JS, str(ROOT)]))

def main():
    allj = load()
    data = allj["pb"]
    if sys.argv[1:2] == ["--dump"]:   # the problems as JSON, for tools/draft_constraints.py
        Path(sys.argv[2]).write_text(json.dumps({"pb": data, "pre": {k: pre_helpers(k) for k in ("ll", "tree")}})); return
    only = set(sys.argv[1:])
    tmp = tempfile.mkdtemp(prefix="practice-"); atexit.register(shutil.rmtree, tmp, True); os.chdir(tmp)   # problems that write files (x.json ...) must not leave them in the project
    fails = 0
    ids = set()
    for m in check_judge(): print(m); fails += 1
    for p in data:
        if only and p["id"] not in only: continue
        if p["id"] in ids: print("✗ duplicate id", p["id"]); fails += 1
        hidden = only_in_solution(p)
        if hidden: print("✗", p["id"], "tests need names that only the solution defines (move them to setup):", hidden); fails += 1
        ids.add(p["id"])
        import io, contextlib
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                r = run(p, p["sol"])
            bad = [x for x in r if not x[0]]
            if bad:
                fails += 1
                print(f"✗ {p['id']} solution fails: {bad[0][1]} → got {bad[0][2]}, expected {bad[0][3]}")
            r = judge(p["sol"], p["T"], p.get("setup") or "", p.get("norm") or "", "\n\n".join(x for x in (pre_helpers(p["pre"]) if p.get("pre") else "", p.get("given") or "") if x))
            if r != [True] * len(p["T"]): fails += 1; print(f"✗ {p['id']} solution isn't accepted by the checker: {r}")
        except Exception:
            fails += 1; print(f"✗ {p['id']} solution crashed:\n" + traceback.format_exc(limit=2))
        starter = p.get("st") or f"def {p['sig']}:\n    pass\n"
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                r = run(p, starter)
            if all(x[0] for x in r):
                fails += 1; print(f"✗ {p['id']} starter already passes every test")
        except Exception:
            pass
        if len(p["T"]) < 3 and p.get("sig") != "answer()": fails += 1; print(f"✗ {p['id']} needs at least 3 tests")
        if not p.get("w") or len(p["w"]) != 4: fails += 1; print(f"✗ {p['id']} needs a walkthrough w: [start, idea, [steps], trap]")
    # Constraints: every problem you write code for has some, and no real test may break one.
    if not only:
        for i in allj["badCons"]: fails += 1; print("✗ content/practice/cons-*.js: no problem has the id", repr(i))
    sys.path.insert(0, str(ROOT / "tools"))
    from draft_constraints import wrong
    pre = {k: pre_helpers(k) for k in ("ll", "tree")}
    for p in data:
        if (only and p["id"] not in only) or p.get("sig") == "answer()": continue
        if not p.get("cons"): fails += 1; print("✗", p["id"], "has no constraints: add a line to content/practice/cons-*.js"); continue
        try:
            with contextlib.redirect_stdout(io.StringIO()): broken = wrong(p, pre.get(p.get("pre") or "", ""))
        except Exception as e: broken = [f"could not be checked: {type(e).__name__}: {e}"]
        for c in broken: fails += 1; print("✗", p["id"], "a test breaks the constraint:", c)
    # "What does this print?" questions (and code questions with ev) must match what the code really does.
    nq = 0
    if not only:
        for q in allj["mq"]:
            nq += 1
            g, buf = {"__name__": "__main__"}, io.StringIO()
            try:
                signal.alarm(5)
                with contextlib.redirect_stdout(buf):
                    exec(compile(q["code"], "question.py", "exec"), g)
                    got = buf.getvalue() if q.get("k") == "out" and not q.get("ev") else str(eval(q["ev"], g))
                signal.alarm(0)
            except Exception as e:
                signal.alarm(0); fails += 1; print(f"✗ {q['id']}: the code raised {type(e).__name__}: {e}"); continue
            want = [str(a) for a in (q["a"] if isinstance(q["a"], list) else [q["a"]])]
            if not any(norm_ans(got) == norm_ans(a) for a in want):
                fails += 1; print(f"✗ {q['id']}: the answer says {want[0]!r} but the code gives {got!r}")
    # Worked examples (MORE({wk})): code that ends with "expression  # -> value" must really give that value.
    nw = 0
    if not only:
        for w in allj["wk"]:
            lines = w["code"].rstrip().split("\n"); m = re.match(r"^(\S.*?)\s+# -> (.+)$", lines[-1])
            if not m: fails += 1; print(f"✗ {w['id']}: end the code with a line like: f(x)  # -> result"); continue
            nw += 1; g = {"__name__": "__main__"}
            try:
                signal.alarm(5)
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(compile("\n".join(lines[:-1]), "worked.py", "exec"), g); got = eval(m.group(1), g)
                signal.alarm(0)
            except Exception as e:
                signal.alarm(0); fails += 1; print(f"✗ {w['id']}: the code raised {type(e).__name__}: {e}"); continue
            if repr(got) != m.group(2).strip(): fails += 1; print(f"✗ {w['id']}: the page says {m.group(2).strip()} but the code gives {got!r}")
    print(f"{len(ids)} practice problems checked, {nq} output questions run, {nw} worked examples run, {fails} problem(s)")
    sys.exit(1 if fails else 0)

if __name__ == "__main__": main()
