"""Drafts the Constraints lines of practice problems from the inputs their tests really use.

Every problem's reference solution is run with its tests while the arguments of each function and method the
learner writes are recorded. From those values come lines like "1 ≤ len(nums) ≤ 10⁵". They are drafts: read them,
fix what the numbers can't know, and put the result in content/practice/cons-*.js.
Usage: python3 tests/practice.py --dump problems.json; python3 tools/draft_constraints.py problems.json [id ...]
"""
import contextlib, copy, inspect, io, json, re, signal, sys, types

SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")
MISSING = object()


def record(p, prelude):
    """{name: {param: [values]}} for the functions and classes of the solution, called from outside it"""
    seen, order, depth = {}, [], [0]
    g = {"__name__": "__main__"}
    for part in (prelude, p.get("given") or ""):
        if part: exec(part, g)
    before = set(g)
    exec(compile(p["sol"], "solution.py", "exec"), g)
    mine = [n for n in g if n not in before and isinstance(g[n], (types.FunctionType, type)) and getattr(g[n], "__module__", "") == "__main__"]

    def wrap(fn, label, skip):
        try: params = list(inspect.signature(fn).parameters.values())[skip:]
        except (TypeError, ValueError): return fn
        slot = seen.setdefault(label, {q.name: [] for q in params})
        if label not in order: order.append(label)

        def note(a, k):
            if depth[0]: return
            for i, q in enumerate(params):
                if q.kind is q.VAR_POSITIONAL: v = list(a[i:])
                elif q.kind is q.VAR_KEYWORD: continue
                elif i < len(a): v = a[i]
                else: v = k.get(q.name, MISSING)
                if v is MISSING: continue
                try: slot[q.name].append(copy.deepcopy(v))
                except Exception: slot[q.name].append(v)

        lazy = inspect.iscoroutinefunction(fn) or inspect.isgeneratorfunction(fn) or inspect.isasyncgenfunction(fn)
        def out(*a, **k):
            note(a[skip:], k)
            if lazy: return fn(*a, **k)
            depth[0] += 1
            try: return fn(*a, **k)
            finally: depth[0] -= 1
        out.__name__, out.__doc__, out.__qualname__, out.__wrapped__ = fn.__name__, fn.__doc__, fn.__qualname__, fn
        return out

    for n in mine:
        x = g[n]
        if isinstance(x, types.FunctionType): g[n] = wrap(x, n, 0); continue
        for m, f in list(vars(x).items()):
            if isinstance(f, types.FunctionType) and (not m.startswith("_") or m == "__init__"):
                with contextlib.suppress(Exception): setattr(x, m, wrap(f, n if m == "__init__" else f"{n}.{m}", 1))
    if p.get("setup"): exec(p["setup"], g)
    for t in p["T"]:
        signal.alarm(5)
        with contextlib.suppress(Exception): eval(t[0], g)
        signal.alarm(0)
    return {k: seen[k] for k in order}


def power(n):
    """10⁴ for 10000, otherwise the number"""
    s = str(n)
    return "10" + str(len(s) - 1).translate(SUP) if re.fullmatch(r"10{3,}", s) and n > 1000 else s


def ceil10(n, least):
    while least < n: least *= 10
    return least


def is_int(v): return isinstance(v, int) and not isinstance(v, bool)
def is_num(v): return isinstance(v, (int, float)) and not isinstance(v, bool)
def words(ws): return ", ".join(repr(x) for x in ws[:-1]) + f" or {ws[-1]!r}"


def span(name, vals, least=1000):
    lo, hi = min(vals), max(vals); big = ceil10(max(abs(lo), abs(hi)), least)
    return f"{'−' + power(big) if lo < 0 else '0' if lo < 1 else '1'} ≤ {name} ≤ {power(big)}"


def one_of(vals, p):
    """a small closed set of words the description names in quotes"""
    ws = sorted(set(vals), key=vals.index); told = re.sub(r"<[^>]+>", "", p["p"])
    return ws if 1 < len(ws) <= 6 and all(re.search(r"""["'“‘]""" + re.escape(w) + r"""["'”’]""", told) for w in ws) else None


def letters(name, vals):
    for rx, what in ((r"[a-z]+", "lowercase letters"), (r"[A-Za-z]+", "letters"), (r"[0-9]+", "digits")):
        if all(re.fullmatch(rx, v) for v in vals): return f"{name} has only {what}"
    return ""


def lines(name, vals, p, size):
    """the lines for one parameter"""
    none = any(v is None for v in vals); vals = [v for v in vals if v is not None]; out = []
    if not vals: return []
    every = lambda *kinds: all(isinstance(v, kinds) for v in vals)
    if every(bool): return []
    if all(is_int(v) for v in vals): out.append(span(name, vals))
    elif all(is_num(v) for v in vals): out.append(span(name, vals, 100) + ", decimals allowed")
    elif every(str):
        ws = one_of(vals, p); n = [len(v) for v in vals]
        if ws: out.append(f"{name} is {words(ws)}")
        else: out += [f"{min(1, min(n))} ≤ len({name}) ≤ {power(ceil10(max(n), size if max(n) > 1 else 100))}", letters(name, [v for v in vals if v] or ["?"])]
    elif every(dict, set, frozenset):
        n = [len(v) for v in vals]; out.append(f"{min(1, min(n))} ≤ len({name}) ≤ {power(ceil10(max(n), min(size, 1000)))}")
    elif every(list, tuple):
        n = [len(v) for v in vals]; flat = [x for v in vals for x in v]; cell = f"{name}[i]"
        if flat and min(n) and all(isinstance(x, list) and x for x in flat) and all(len({len(x) for x in v}) == 1 for v in vals):
            sq = all(len(v) == len(v[0]) for v in vals) and len(set(n)) > 1
            out.append(f"{name} is square, up to 100 × 100" if sq else f"1 ≤ rows and columns of {name} ≤ 100")
            flat = [y for x in flat for y in x]; cell = f"cell of {name}"
        elif isinstance(vals[0], tuple) and len(set(n)) == 1 and n[0] in (2, 3, 4) and len(n) > 1: return out
        else: out.append(f"{min(1, min(n))} ≤ len({name}) ≤ {power(ceil10(max(n), size))}")
        if not flat: pass
        elif all(is_int(x) for x in flat): out.append(f"every {cell} is 0 or 1" if set(flat) <= {0, 1} else span(cell, flat, 10000))
        elif all(isinstance(x, str) for x in flat):
            ws = one_of(flat, p)
            out.append(f"every {cell} is {words(ws)}" if ws else letters(f"every {cell}", flat) if all(flat) else "")
        plain = flat and all(is_num(x) or isinstance(x, str) for x in flat) and "cell" not in cell
        if plain and any(len(v) > 2 for v in vals):
            uniq = all(len(set(v)) == len(v) for v in vals)
            if all(list(v) == sorted(v) for v in vals): out.append(f"{name} is sorted" + (", no duplicates" if uniq else ", duplicates allowed"))
            elif uniq and sum(len(v) > 2 for v in vals) > 2: out.append(f"no duplicates in {name}")
    if none: out.append(f"{name} can be None")
    return [x for x in out if x]


BIG = {"hash", "arr", "two", "win", "stack", "pre", "heap", "sort", "bin", "str", "int"}


def draft(p, prelude):
    size = 100000 if p.get("tp") in BIG and not re.search(r"\n( +)for .*\n(?:\1 .*\n)*?\1 +for ", p["sol"]) else 1000
    told = " ".join([p.get("sig") or "", p.get("st") or "", re.sub(r"<[^>]+>", "", p["p"])]); out = []
    for fn, ps in record(p, prelude).items():
        if fn.split(".")[0] not in told: continue
        for name, vals in ps.items():
            if re.search(rf"\b{re.escape(name)}\b", told): out += [x for x in lines(name, vals, p, size) if x not in out]
    return out


def number(s):
    """10⁵, 2³¹ − 1, −273.15 or 1000 as a number; None for anything else"""
    s = s.replace("−", "-").replace(" ", "")
    if "·" in s or "×" in s:
        k, rest = re.split(r"[·×]", s, maxsplit=1); a, b = number(k), number(rest)
        return a * b if a is not None and b is not None else None
    m = re.fullmatch(r"(-?)(\d+(?:\.\d+)?)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([+-]\d+)?", s)
    if not m: return None
    v = float(m[2]) ** int(m[3].translate({ord(c): str(i) for i, c in enumerate("⁰¹²³⁴⁵⁶⁷⁸⁹")}) or 1) + float(m[4] or 0)
    return -v if m[1] else v


def wrong(p, prelude):
    """the limits of p["cons"] that an input of the real tests breaks"""
    import html
    args = {}
    for ps in record(p, prelude).values():
        for name, vals in ps.items(): args.setdefault(name, []).append([v for v in vals if v is not None])
    bad = []

    def check(c, lo, what, hi, eq=("≤", "≤")):
        m = re.fullmatch(r"(len\()?(\w+)(\[i\])?\)?", what.strip())
        if not m or m[2] not in args: return
        # a name used by several functions: fine when the limit holds for at least one of them
        def ok(vals):
            xs = [x for v in vals if isinstance(v, (list, tuple, str, dict, set)) for x in v] if m[3] else vals
            xs = [len(x) for x in xs if hasattr(x, "__len__")] if m[1] else [x for x in xs if is_num(x)]
            return all((lo is None or x > lo or (x == lo and eq[0] == "≤")) and (hi is None or x < hi or (x == hi and eq[1] == "≤")) for x in xs)
        if not any(ok(v) for v in args[m[2]]) and c not in bad: bad.append(c)

    for c in p.get("cons") or []:
        t = re.sub(r"(?<=\d)[ ,](?=\d{3}\b)", "", html.unescape(re.sub(r"<[^>]+>", "", c))).replace("-", "−")
        num = r"−?\d[\d.]*(?: ?[·×] ?\d+)?[⁰¹²³⁴⁵⁶⁷⁸⁹]*(?: − 1)?(?![\w^])"
        # "1 ≤ k ≤ len(nums) ≤ 10⁵": each number limits the names beside it
        parts = re.split(r" ([≤<]) ", t); names = r"((?:len\(\w+\)|\w+(?:\[i\])?)(?:, (?:len\(\w+\)|\w+(?:\[i\])?))*)"
        for k in range(0, len(parts) - 2, 2):
            op = parts[k + 1]
            a, b = re.search(rf"(?:^|[ ;:])({num})$", parts[k]), re.match(rf"{names}(?=$|[;,.:])", parts[k + 2])
            if a and b:
                for w in b[1].split(","): check(c, number(a[1]), w, None, (op, op))
            a, b = re.search(rf"(?:^|[;:] |, ){names}$", parts[k]), re.match(rf"({num})(?=$|[;,.:])", parts[k + 2])
            if a and b:
                for w in a[1].split(","): check(c, None, w, number(b[1]), (op, op))
        m = re.match(rf"([\w()\[\], ]+?) (≥|>) ({num})", t)
        if m and number(m[3]) is not None:
            for w in m[1].split(","): check(c, number(m[3]), w, None, ("≤" if m[2] == "≥" else "<", "≤"))
        m = re.match(r"(\w+) (?:has only (lowercase letters|letters|digits)|is sorted)(?!\w| and| or)", t)
        if m and m[1] in args:
            for vals in args[m[1]]:
                if m[2] and all(isinstance(v, str) for v in vals) and any(v and not re.fullmatch({"lowercase letters": r"[a-z]+", "letters": r"[A-Za-z]+", "digits": r"\d+"}[m[2]], v) for v in vals): bad.append(c)
                if not m[2] and any(isinstance(v, (list, tuple)) and list(v) != sorted(v) for v in vals): bad.append(c)
    return bad


def alarm(*_): raise TimeoutError()


def main():
    data, only = json.load(open(sys.argv[1])), set(sys.argv[2:])
    signal.signal(signal.SIGALRM, alarm)
    for p in data["pb"]:
        if p["id"] not in only if only else p.get("cons"): continue
        try:
            with contextlib.redirect_stdout(io.StringIO()): x = draft(p, data["pre"].get(p.get("pre") or "", ""))
        except Exception as e: x = [f"?? {type(e).__name__}: {e}"]
        print(p["id"] + ": " + " | ".join(x))


if __name__ == "__main__": main()
