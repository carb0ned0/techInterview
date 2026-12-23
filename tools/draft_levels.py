"""Draft the practice levels of every lesson from what each solution uses.

Prints one line per problem: lesson, level, id, "also uses" lessons, title. The result is a starting
point only: content/practice/levels.js is reviewed by hand and is what the course reads.
Usage: node tools/dump_problems.js > problems.json && python3 tools/draft_levels.py problems.json [--js]
"""
import ast, json, re, sys

data = json.load(open(sys.argv[1]))
order = {l["id"]: (i, int(l["num"].split(".")[0])) for i, l in enumerate(data["ls"])}
name = {l["id"]: l["n"] for l in data["ls"]}

def tools(p):
    """the lessons whose idea this solution leans on, most specific first"""
    s, out = p["sol"], []
    def has(rx): return re.search(rx, s, re.M)
    def add(cid):
        if cid in order and cid not in out: out.append(cid)
    try: tree = ast.parse(s)
    except SyntaxError: return ["web.js"] if p.get("js") else []
    fns = {n.name: n for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))}
    def selfcall(k, n):                                       # f() inside f, or self.f() / child.f() inside method f of a tree
        for c in ast.walk(n):
            if isinstance(c, ast.Call):
                if isinstance(c.func, ast.Name) and c.func.id == k: return True
                if isinstance(c.func, ast.Attribute) and c.func.attr == k and isinstance(c.func.value, ast.Name) and c.func.value.id == "self": return True
        return False
    rec = any(selfcall(k, n) for k, n in fns.items() if not k.startswith("__"))
    bits = any(isinstance(n, (ast.BinOp, ast.AugAssign)) and (isinstance(n.op, (ast.BitXor, ast.LShift, ast.RShift)) or isinstance(n.op, (ast.BitAnd, ast.BitOr)) and any(isinstance(x, ast.Constant) and isinstance(x.value, int) for x in ast.walk(n))) for n in ast.walk(tree))
    kinds = {type(n).__name__ for n in ast.walk(tree)}
    if has(r"sqlite3|\bSELECT\b|CREATE TABLE"): add("db.sql")
    if has(r"\bGROUP BY\b"): add("db.groupby")
    if has(r"\bJOIN\b"): add("db.joins")
    if has(r"\bOVER\s*\("): add("db.window")
    if has(r"WITH (RECURSIVE )?\w+"): add("db.cte") if has(r"\bSELECT\b") else None
    if has(r"hashlib|hmac"): add("sec.hashing")
    if has(r"\bre\.(match|search|findall|sub|finditer|split|compile|fullmatch)"): add("swe.regex")
    if "AsyncFunctionDef" in kinds: add("pydeep.async")
    if has(r"threading|Lock\(\)|Thread\("): add("pydeep.threads")
    if has(r"contextmanager|__enter__"): add("pydeep.context")
    if "Yield" in kinds or "YieldFrom" in kinds: add("pydeep.generators")
    if has(r"functools\.wraps|@wraps|def \w+\(\*args, \*\*kw"): add("pydeep.decorators")
    if has(r"@dataclass|dataclasses"): add("pydeep.typing")
    if has(r"heapq|heappush|heappop"): add("dsa.heap")
    if has(r"\bbisect|mid = |// 2\s*$.*\n.*(<|>)"): add("dsa.bsearch")
    if has(r"parent\[") and has(r"find\("): add("dsa.unionfind")
    if has(r"TrieNode|\"\$\"|'\$'|\.setdefault\(ch, \{\}\)"): add("dsa.trie")
    if has(r"lru_cache|@cache\b|\bdp\b|\bmemo\b"): add("dsa.dp")
    if has(r"popleft\(") and has(r"\bseen\b|visited|\badj\b|graph|neighbou?rs|dist"): add("dsa.graph")
    elif has(r"popleft\(|\bdeque\("): add("dsa.queue")
    if has(r"\.left\b") and has(r"\.right\b"): add("dsa.tree")
    if has(r"\.next\b"): add("dsa.ll")
    if has(r"grid\[\w+\]\[|\bm\[\w+\]\[|board\[\w+\]\["): add("dsa.matrix")
    if bits: add("dsa.bits")
    if has(r"\w+\.pop\(\)") and has(r"stack"): add("dsa.stack")
    if rec: add("dsa.recursion"); add("py.recursion")
    if has(r"accumulate\(|\bpre(fix)?\s*=\s*\[0"): add("dsa.prefix")
    if has(r"\bseen\b|\bset\("): add("dsa.hashing")
    if "ClassDef" in kinds: add("py.classes")
    if has(r"Counter|defaultdict"): add("py.collections")
    if has(r"\bjson\.|\bcsv\."): add("py.files")
    if "Raise" in kinds or "Try" in kinds: add("py.errors")
    if has(r"sorted\(|\.sort\("): add("py.sorting")
    if "Dict" in kinds or has(r"\.get\(|\.items\("): add("py.dicts")
    if kinds & {"ListComp", "DictComp", "SetComp", "GeneratorExp"}: add("py.comprehension")
    if has(r"\.split\(|\.join\(|\.strip\(|\.lower\("): add("py.strings")
    return out

# tools a lesson is built on: using them is part of the lesson, not something extra
INHERENT = {"dsa.tree": "dsa.recursion", "dsa.bst": "dsa.recursion dsa.tree", "dsa.back": "dsa.recursion", "dsa.recursion": "py.recursion", "dsa.trie": "dsa.recursion",
            "dsa.monostack": "dsa.stack", "dsa.twoheaps": "dsa.heap", "dsa.segtree": "dsa.bits", "dsa.dp2": "dsa.dp", "dsa.knapsack": "dsa.dp", "dsa.dp": "dsa.recursion",
            "dsa.intervals": "dsa.sort", "dsa.mst": "dsa.graph", "dsa.topo": "dsa.graph", "dsa.dijkstra": "dsa.graph", "dsa.shortest": "dsa.graph dsa.dijkstra", "dsa.quickselect": "dsa.sort dsa.recursion",
            "dsa.ll": "py.recursion", "dsa.stack": "py.recursion", "dsa.queue": "py.recursion", "pydeep.context": "pydeep.generators", "lld.composite": "dsa.recursion", "dsa.graph": "dsa.stack",
            "pydeep.bytecode": "dsa.stack", "pydeep.memory": "dsa.hashing", "dsa.matrix": "", "py.sorting": "py.comprehension", "py.files": "py.strings py.comprehension", "py.venv": "py.strings py.comprehension",
            "py.collections": "py.comprehension"}

def also(p, cid):
    i, ch = order[cid]
    keep = []
    for t in tools(p):
        j, tch = order[t]
        if t == cid or j >= i: continue                      # only what was taught before
        if ch > 3 and tch <= 3 and t not in ("py.recursion", "py.classes", "py.errors", "py.sorting", "py.collections"): continue   # basics are assumed
        if t in ("dsa.trie", "dsa.dp") and tch != ch and not (ch == 7 or re.search(r"TrieNode|lru_cache|memo", p["sol"])): continue
        if t == "py.sorting" and 5 < ch <= 7: t = "dsa.sort"
        if ch > 4 and t.startswith("py."): continue
        if t == "dsa.hashing" and ch > 7: continue
        if t == "py.recursion" and "dsa.recursion" in keep: continue
        if t in INHERENT.get(cid, "").split(): continue
        if t == "db.sql" and cid.startswith("db."): continue
        keep.append(t)
    return keep[:3]

by = {p["id"]: p for p in data["pb"]}
LEVEL = {}
def draft(l):
    cid, rows = l["id"], []
    for pid in l["ps"]:
        p = by[pid]; a = also(p, cid); size = p["sol"].count("\n") + 1
        if pid == l["exr"]: lv = 1; key = (-1, 0, 0)
        else:
            key = (len(a), {"E": 0, "M": 1, "H": 2}[p["d"]], size)
            if p["d"] == "H": lv = 4
            elif p["d"] == "E": lv = 1 if not a and size <= 12 else 2
            else: lv = 3 if a or p.get("gv") or size > 22 else 2
        rows.append([lv, key, pid, a])
    ones = [r for r in rows if r[0] == 1]
    if len(ones) > 4:                                         # a long first level: keep the simplest ones there
        for r in sorted(ones, key=lambda r: r[1])[max(3, len(ones) // 2):]: r[0] = 2
    if not any(r[0] == 2 for r in rows):                      # every lesson has something to "use it" on
        c = sorted([r for r in rows if r[0] == 3], key=lambda r: r[1]) or sorted([r for r in rows if r[0] == 1 and r[2] != l["exr"]], key=lambda r: r[1], reverse=True)
        if c: c[0][0] = 2
    mids = [r for r in rows if r[0] == 2 and by[r[2]]["d"] == "M"]
    if len(mids) >= 4 and not any(r[0] == 3 for r in rows):    # nothing to combine: the longest ones make level 3
        for r in sorted(mids, key=lambda r: r[1])[-(len(mids) // 3 or 1):]: r[0] = 3
    at = {r[2]: r for r in rows}                              # a set keeps its order: each problem may be given the one before
    for r in sorted(rows, key=lambda r: r[2]):
        m = re.match(r"(b\w+-\w+-)(\d)$", r[2])
        prev = at.get(m.group(1) + str(int(m.group(2)) - 1)) if m else None
        if prev:
            r[0] = max(r[0], prev[0])
            if r[0] == prev[0] and r[1] <= prev[1]: r[1] = prev[1] + (1,)
    for r in rows:
        if r[0] == 1: r[3] = []
    rows.sort(key=lambda r: (r[0], r[1]))
    return rows

if __name__ == "__main__":
    js = {}
    for l in data["ls"]:
        rows = draft(l); js[l["id"]] = rows
        if "--js" in sys.argv: continue
        print(f"# {l['num']} {l['id']} | {l['n']}" + (f" | {l['xr']} written" if l["xr"] else ""))
        for lv, _, pid, a in rows:
            p = by[pid]; print(f"{lv} {pid} {p['d']}{'*' if pid == l['exr'] else ''} {p['t']}" + (f"  +{' '.join(a)}" if a else ""))
    if "--js" in sys.argv: json.dump({k: [[r[0], r[2], r[3]] for r in v] for k, v in js.items()}, sys.stdout)
