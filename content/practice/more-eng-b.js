// More runnable practice for software engineering (swe.*), graphics (gfx.*) and mobile (mobile.*).

// ---------- swe ----------
P({id:"zf1",tp:"eng",c:"swe.cli",t:"Parse command-line arguments by hand",d:"M",pr:2,p:`Write <code>parse_args(argv)</code> returning <code>(flags, options, positional)</code>: <code>--name=value</code> and <code>--name value</code> set options (a <code>--name</code> followed by another option, or by nothing, is a flag); <code>-abc</code> sets flags a, b and c; everything after <code>--</code> is positional; anything else is positional. A single <code>-</code> is an ordinary word, not an option: it can be positional or the value of a <code>--name</code>. flags is a sorted list without repeats, options a dict.`,
sig:"parse_args(argv)",
T:[["parse_args(['-vx', '--out=build', '--force', '--level', '3', 'src', '--', '--not-an-option'])","(['force', 'v', 'x'], {'out': 'build', 'level': '3'}, ['src', '--not-an-option'])"],["parse_args([])","([], {}, [])"],["parse_args(['--dry-run', '-q', 'a', 'b'])","(['dry-run', 'q'], {}, ['a', 'b'])"]],
h:["Walk with an index so '--name value' can consume the next item."],
sol:R`def parse_args(argv):
    flags, opts, pos = set(), {}, []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--":
            pos.extend(argv[i + 1:])
            break
        if a.startswith("--"):
            name, eq, val = a[2:].partition("=")
            if eq:
                opts[name] = val
            elif i + 1 < len(argv) and (argv[i + 1] == "-" or not argv[i + 1].startswith("-")):
                opts[name] = argv[i + 1]
                i += 1
            else:
                flags.add(name)
        elif a.startswith("-") and len(a) > 1:
            flags.update(a[1:])
        else:
            pos.append(a)
        i += 1
    return sorted(flags), opts, pos`,
why:`Every CLI follows these conventions (POSIX short flags, GNU long options, "--" to end options). argparse does this for you, but knowing the rules explains surprises like "--level -1".`,
w:["Splitting on spaces and hoping.","Walk the list, classifying each item by its prefix.",["'--' ends options","Long options with = or a following value","Short flag bundles","Everything else is positional"],"A value that starts with '-' looks like an option: that's why '--' exists."]});

P({id:"zf2",tp:"eng",c:"swe.git",t:"A line-based three-way merge",d:"M",pr:2,p:`Write <code>merge3(base, ours, theirs)</code> for three lists of lines of the <b>same length</b> (each line edited in place, none added or removed). For each position: if ours and theirs agree, take it; if only one side changed it from base, take that side; if both changed it differently, emit the conflict block <code>["&lt;&lt;&lt;&lt;&lt;&lt;&lt; ours", ours_line, "=======", theirs_line, "&gt;&gt;&gt;&gt;&gt;&gt;&gt; theirs"]</code>. Return <code>(lines, conflicts)</code>.`,
sig:"merge3(base, ours, theirs)",
setup:R`BASE = ["a = 1", "b = 2", "c = 3", "d = 4"]
OURS = ["a = 1", "b = 20", "c = 3", "d = 40"]
THEIRS = ["a = 10", "b = 2", "c = 3", "d = 41"]`,
T:[["merge3(BASE, OURS, THEIRS)","(['a = 10', 'b = 20', 'c = 3', '<<<<<<< ours', 'd = 40', '=======', 'd = 41', '>>>>>>> theirs'], 1)"],["merge3(BASE, OURS, BASE)","(['a = 1', 'b = 20', 'c = 3', 'd = 40'], 0)"],["merge3(['x'], ['y'], ['y'])","(['y'], 0)"]],
h:["Compare each side with base line by line."],
sol:R`def merge3(base, ours, theirs):
    out, conflicts = [], 0
    for b, o, t in zip(base, ours, theirs):
        if o == t:
            out.append(o)
        elif o == b:
            out.append(t)
        elif t == b:
            out.append(o)
        else:
            out += ["<<<<<<< ours", o, "=======", t, ">>>>>>> theirs"]
            conflicts += 1
    return out, conflicts`,
why:`Git merges using the common ancestor: a change on one side wins automatically; only lines both sides changed differently conflict. Without the base you couldn't tell who changed what.`,
w:["Comparing only ours and theirs.","Use the base to see which side changed each line.",["Same on both sides","Only one side changed","Both changed: conflict"],"Real git aligns hunks with a diff first; same-length lists skip that step."]});

P({id:"zf3",tp:"eng",c:"swe.gitadv",t:"Apply an interactive rebase plan",d:"M",pr:2,p:`Commits are <code>(sha, message)</code> oldest first. A plan is a list of <code>(command, sha)</code> with commands pick, reword (with a third item, the new message), squash (combine into the previous commit, messages joined with "\\n\\n"), fixup (combine, keep the previous message) and drop. Write <code>rebase(commits, plan)</code> returning the resulting list of messages. Raise <code>ValueError</code> if the plan starts with squash or fixup, or names an unknown sha.`,
sig:"rebase(commits, plan)",
setup:R`C = [("a1", "Add login form"), ("b2", "fix typo"), ("c3", "Add validation"), ("d4", "WIP debug prints"), ("e5", "Add tests")]
def bad(plan):
    try:
        rebase(C, plan)
    except ValueError:
        return "error"`,
T:[["rebase(C, [('pick', 'a1'), ('fixup', 'b2'), ('pick', 'c3'), ('drop', 'd4'), ('squash', 'e5')])","['Add login form', 'Add validation\\n\\nAdd tests']"],["rebase(C, [('reword', 'a1', 'Login form'), ('pick', 'c3')])","['Login form', 'Add validation']"],["[bad([('squash', 'a1')]), bad([('pick', 'zz')])]","['error', 'error']"]],
h:["Keep a list of messages; squash/fixup modify the last one."],
sol:R`def rebase(commits, plan):
    msgs = dict(commits)
    out = []
    for step in plan:
        cmd, sha = step[0], step[1]
        if sha not in msgs:
            raise ValueError("unknown commit")
        if cmd in ("squash", "fixup") and not out:
            raise ValueError("nothing to squash into")
        if cmd == "pick":
            out.append(msgs[sha])
        elif cmd == "reword":
            out.append(step[2])
        elif cmd == "squash":
            out[-1] = out[-1] + "\n\n" + msgs[sha]
        elif cmd == "fixup":
            pass
    return out`,
why:`Interactive rebase turns a messy local history into reviewable commits: fold typo fixes into the commit they fix, drop debugging, reword vague messages. Only do it on commits others haven't pulled.`,
w:["Pushing 'fix typo' commits forever.","Replay the plan, merging and dropping commits.",["Validate the plan","pick/reword add a commit","squash/fixup modify the previous","drop skips"],"A fixup with nothing before it is an error."]});

P({id:"zf4",tp:"eng",c:"swe.clean",t:"Guard clauses instead of nested ifs",d:"E",pr:2,p:`Write <code>shipping_cost(order)</code> with guard clauses (early returns) for: missing or empty <code>items</code> → raise <code>ValueError("empty order")</code>; country not in <code>{"US", "CA", "MX"}</code> → None (not shippable); subtotal (Σ price × qty) ≥ 100 → 0; otherwise 5 + 2 per item beyond the first (count quantities), plus 10 if <code>express</code>.`,
sig:"shipping_cost(order)",
setup:R`def o(items, country="US", express=False):
    return {"items": items, "country": country, "express": express}
def err():
    try:
        shipping_cost({"country": "US"})
    except ValueError as e:
        return str(e)`,
T:[["[shipping_cost(o([(20, 1)])), shipping_cost(o([(20, 3)])), shipping_cost(o([(20, 3)], express=True)), shipping_cost(o([(60, 2)])), shipping_cost(o([(5, 1)], 'FR'))]","[5, 9, 19, 0, None]"],["err()","'empty order'"],["shipping_cost(o([(10, 1), (10, 2)], 'MX'))","9"]],
h:["Handle each special case at the top and return; the main calculation comes last."],
sol:R`SHIPS_TO = {"US", "CA", "MX"}

def shipping_cost(order):
    items = order.get("items")
    if not items:
        raise ValueError("empty order")
    if order.get("country") not in SHIPS_TO:
        return None
    if sum(p * q for p, q in items) >= 100:
        return 0
    count = sum(q for _, q in items)
    cost = 5 + 2 * (count - 1)
    if order.get("express"):
        cost += 10
    return cost`,
why:`Guard clauses keep the happy path unindented and make each rule a single readable line. Reviewers find bugs faster in flat code than in five levels of if/else.`,
w:["if items: if country: if subtotal < 100: …","Return early for every special case, then compute the normal case.",["Invalid input raises","Not shippable returns None","Free shipping returns 0","Then the formula"],"Count quantities, not distinct items."]});

P({id:"zf5",tp:"eng",c:"swe.testing",t:"Shrink a failing input to the smallest example",d:"M",pr:2,p:`Property-based testers find a failing input and then shrink it. Write <code>shrink(fails, xs)</code> where <code>fails(list) → bool</code> is True for failing inputs and <code>xs</code> fails. Repeatedly try (1) removing one element at a time, from the left, and (2) replacing an element with a smaller value (try 0, then half of it rounded toward zero, for ints), keeping the first change that still fails, until no change helps. Return the minimal list.`,
sig:"shrink(fails, xs)",
setup:R`def sum_bug(xs):
    return sum(xs) > 10
def has_neg_after_big(xs):
    return any(a > 5 and b < 0 for a, b in zip(xs, xs[1:]))`,
T:[["shrink(sum_bug, [3, 8, 1, 7, 2])","[4, 7]"],["shrink(has_neg_after_big, [1, 9, 4, 12, -3, 2])","[6, -1]"],["shrink(lambda xs: len(xs) >= 2, [5, 6, 7])","[0, 0]"]],
h:["Loop until a full pass makes no change; restart from the beginning after each successful change."],
sol:R`def shrink(fails, xs):
    xs = list(xs)
    changed = True
    while changed:
        changed = False
        for i in range(len(xs)):
            cand = xs[:i] + xs[i + 1:]
            if fails(cand):
                xs, changed = cand, True
                break
        if changed:
            continue
        for i, v in enumerate(xs):
            for smaller in (0, int(v / 2)):
                if smaller != v and abs(smaller) < abs(v):
                    cand = xs[:i] + [smaller] + xs[i + 1:]
                    if fails(cand):
                        xs, changed = cand, True
                        break
            if changed:
                break
    return xs`,
why:`A random failing input of 200 elements tells you little; the shrunk version ([11] or [6, -1]) points straight at the bug. Hypothesis does this automatically for every property test.`,
w:["Debugging the original huge input.","Greedily remove and simplify while the test still fails.",["Try deleting elements","Try smaller values","Restart after each success","Stop when nothing helps"],"Shrinking must keep the input failing at every step."]});

P({id:"zf6",tp:"eng",c:"swe.tdd",t:"TDD kata: Roman numerals both ways",d:"E",pr:2,p:`Write <code>to_roman(n)</code> for 1 ≤ n ≤ 3999 (raise <code>ValueError</code> otherwise) and <code>from_roman(s)</code> that also rejects invalid numerals by checking <code>to_roman(from_roman(s)) == s</code> (raise <code>ValueError</code>). Grow it test by test: 1, 4, 9, 14, 40, 1994…`,
sig:"to_roman(n)",st:R`def to_roman(n):
    pass

def from_roman(s):
    pass`,
setup:R`def bad(f, x):
    try:
        f(x)
    except ValueError:
        return "invalid"`,
T:[["[to_roman(n) for n in (1, 4, 9, 14, 40, 90, 400, 1994, 3999)]","['I', 'IV', 'IX', 'XIV', 'XL', 'XC', 'CD', 'MCMXCIV', 'MMMCMXCIX']"],["[from_roman(s) for s in ('III', 'XLII', 'MCMXCIV')]","[3, 42, 1994]"],["[bad(to_roman, 0), bad(to_roman, 4000), bad(from_roman, 'IIII'), bad(from_roman, 'IC')]","['invalid', 'invalid', 'invalid', 'invalid']"]],
h:["A table from 1000 down to 1 including subtractive pairs (900, 400, 90, 40, 9, 4)."],
sol:R`TABLE = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"), (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]

def to_roman(n):
    if not 1 <= n <= 3999:
        raise ValueError(n)
    out = ""
    for v, s in TABLE:
        while n >= v:
            out += s
            n -= v
    return out

def from_roman(s):
    vals = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(s):
        v = vals[ch]
        total += -v if i + 1 < len(s) and vals[s[i + 1]] > v else v
    if not 1 <= total <= 3999 or to_roman(total) != s:
        raise ValueError(s)
    return total`,
why:`Katas train the TDD rhythm: a failing test, the simplest code to pass it, then refactor. Using one direction to validate the other is a neat trick for rejecting malformed input.`,
w:["Writing the whole converter, then testing.","Let each new test force the next rule; finish with a table.",["Simple cases","Subtractive pairs","Table-driven conversion","Round-trip validation"],"'IIII' parses to 4 but isn't canonical: the round trip rejects it."]});

P({id:"zf7",tp:"eng",c:"swe.debug",t:"Read a traceback",d:"E",pr:2,p:`Write <code>parse_traceback(text)</code> returning a dict with <code>error</code> (exception type), <code>message</code>, <code>file</code>, <code>line</code> (int) and <code>function</code> of the innermost frame (the last <code>File "…", line N, in name</code> line), and <code>frames</code> (the number of frames). Return None if there's no traceback header.`,
sig:"parse_traceback(text)",
setup:R`TB = """Traceback (most recent call last):
  File "/app/main.py", line 42, in <module>
    run()
  File "/app/main.py", line 30, in run
    total = compute(rows)
  File "/app/calc.py", line 7, in compute
    return sum(r["price"] for r in rows) / len(rows)
ZeroDivisionError: division by zero"""`,
T:[["parse_traceback(TB)","{'error': 'ZeroDivisionError', 'message': 'division by zero', 'file': '/app/calc.py', 'line': 7, 'function': 'compute', 'frames': 3}"],["parse_traceback('all good')","None"],["parse_traceback('Traceback (most recent call last):\\n  File \"x.py\", line 1, in f\\n    g()\\nKeyError: \\'id\\'')['message']","\"'id'\""]],
h:["re.findall(r'File \"(.+?)\", line (\\d+), in (\\S+)', text); the last non-indented line has 'Type: message'."],
sol:R`import re

def parse_traceback(text):
    if "Traceback (most recent call last):" not in text:
        return None
    frames = re.findall(r'File "(.+?)", line (\d+), in (\S+)', text)
    last = [l for l in text.strip().splitlines() if l and not l.startswith(" ")][-1]
    err, _, msg = last.partition(": ")
    f, line, fn = frames[-1]
    return {"error": err, "message": msg, "file": f, "line": int(line), "function": fn, "frames": len(frames)}`,
why:`Read a Python traceback from the bottom: the last line is what went wrong, the frame above it is where. Here the real bug is an empty rows list reaching compute, two frames up.`,
w:["Reading tracebacks from the top.","The last line is the error; the last frame is where it was raised.",["Find all frames","Take the last","Split the final line into type and message"],"The cause is often in an earlier frame (who passed empty rows?)."]});

P({id:"zf8",tp:"eng",c:"swe.regex",t:"Extract dates, times and durations",d:"M",pr:2,p:`Write <code>extract(text)</code> returning a dict with <code>dates</code> (ISO <code>YYYY-MM-DD</code> found in the text, in order), <code>times</code> (24-hour <code>HH:MM</code> with HH 00–23 and MM 00–59, not part of a longer number) and <code>minutes</code> (the total of durations written like <code>2h</code>, <code>45m</code>, <code>1h30m</code>).`,
sig:"extract(text)",
T:[["extract('Deploy on 2024-07-01 at 09:30, took 1h30m; retry 2024-07-02 at 23:59 took 45m. Not a time: 24:00 or 12:345.')","{'dates': ['2024-07-01', '2024-07-02'], 'times': ['09:30', '23:59'], 'minutes': 135}"],["extract('nothing')","{'dates': [], 'times': [], 'minutes': 0}"],["extract('3h and 2h15m')['minutes']","315"]],
h:["Times: r'\\b([01]\\d|2[0-3]):([0-5]\\d)\\b'. Durations: r'\\b(?:(\\d+)h)?(?:(\\d+)m)?\\b' but skip empty matches."],
sol:R`import re

def extract(text):
    dates = re.findall(r"\b\d{4}-\d{2}-\d{2}\b", text)
    times = [f"{h}:{m}" for h, m in re.findall(r"(?<![\d:])([01]\d|2[0-3]):([0-5]\d)(?![\d:])", text)]
    minutes = 0
    for h, m in re.findall(r"\b(?:(\d+)h)?(?:(\d+)m)?\b", text):
        if h or m:
            minutes += int(h or 0) * 60 + int(m or 0)
    return {"dates": dates, "times": times, "minutes": minutes}`,
why:`Regexes are perfect for small, well-defined formats. Anchoring with boundaries and validating ranges (no 24:00, no 12:345) is what separates a working pattern from a lucky one.`,
w:["\\d+:\\d+ which matches nonsense.","Precise patterns with boundaries and ranges.",["Dates","Times with hour and minute ranges","Durations with optional parts","Skip empty matches"],"A pattern where every part is optional matches the empty string everywhere."]});

P({id:"zf9",tp:"eng",c:"swe.review",t:"Diff stats and a large-PR warning",d:"E",pr:2,p:`Write <code>diff_stats(diff)</code> for a unified diff: for each file (from <code>+++ b/path</code> lines) count added lines (starting with "+" but not "+++") and removed lines (starting with "-" but not "---"). Return <code>(per_file, total, verdict)</code>: per_file a sorted list of <code>(path, added, removed)</code>, total added + removed, verdict "large" if total &gt; 400 or more than 10 files, otherwise "ok".`,
sig:"diff_stats(diff)",
setup:R`DIFF = """diff --git a/app.py b/app.py
--- a/app.py
+++ b/app.py
@@ -1,3 +1,4 @@
 import os
-import sys
+import sys, json
+import re
 def main():
diff --git a/README.md b/README.md
--- a/README.md
+++ b/README.md
@@ -1 +1 @@
-Old title
+New title"""`,
T:[["diff_stats(DIFF)","([('README.md', 1, 1), ('app.py', 2, 1)], 5, 'ok')"],["diff_stats('')","([], 0, 'ok')"],["diff_stats('+++ b/big.txt\\n' + '+x\\n' * 401)[2]","'large'"]],
h:["Track the current file; count lines under it."],
sol:R`def diff_stats(diff):
    stats, cur = {}, None
    for line in diff.splitlines():
        if line.startswith("+++ "):
            cur = line[4:].removeprefix("b/")
            stats.setdefault(cur, [0, 0])
        elif line.startswith("---"):
            continue
        elif cur and line.startswith("+"):
            stats[cur][0] += 1
        elif cur and line.startswith("-"):
            stats[cur][1] += 1
    per = sorted((f, a, r) for f, (a, r) in stats.items())
    total = sum(a + r for _, a, r in per)
    return per, total, "large" if total > 400 or len(per) > 10 else "ok"`,
why:`Review quality drops sharply on large changes. Teams often warn on PR size automatically so big changes get split before anyone has to review 2,000 lines at once.`,
w:["Reviewing whatever size arrives.","Count changes per file and flag big pull requests.",["Find file headers","Count + and - lines","Sum and judge"],"Header lines (+++, ---) aren't changes."]});

P({id:"zf10",tp:"eng",c:"swe.designdoc",t:"A weighted decision matrix",d:"E",pr:1,p:`Design docs compare options. Write <code>decide(weights, scores)</code>: weights maps criterion → weight; scores maps option → {criterion: score 1–5}. Return a list of <code>(option, total)</code> sorted by total descending (ties alphabetical), where total = Σ weight × score / Σ weights, rounded to 2. Also write <code>sensitivity(weights, scores, criterion)</code>: the winner if that criterion's weight were doubled.`,
sig:"decide(weights, scores)",st:R`def decide(weights, scores):
    pass

def sensitivity(weights, scores, criterion):
    pass`,
setup:R`W = {"cost": 3, "latency": 2, "ops burden": 2, "team skills": 1}
S = {"postgres": {"cost": 4, "latency": 3, "ops burden": 4, "team skills": 5},
     "dynamodb": {"cost": 3, "latency": 5, "ops burden": 5, "team skills": 2},
     "cassandra": {"cost": 3, "latency": 5, "ops burden": 1, "team skills": 1}}`,
T:[["decide(W, S)","[('dynamodb', 3.88), ('postgres', 3.88), ('cassandra', 2.75)]"],["[sensitivity(W, S, 'latency'), sensitivity(W, S, 'cost')]","['dynamodb', 'postgres']"],["decide({'a': 1}, {'x': {'a': 2}})","[('x', 2.0)]"]],
h:["Total is a weighted average."],
sol:R`def decide(weights, scores):
    wsum = sum(weights.values())
    rows = [(o, round(sum(weights[c] * s[c] for c in weights) / wsum, 2)) for o, s in scores.items()]
    return sorted(rows, key=lambda r: (-r[1], r[0]))

def sensitivity(weights, scores, criterion):
    w2 = dict(weights, **{criterion: weights[criterion] * 2})
    return decide(w2, scores)[0][0]`,
why:`A decision matrix makes trade-offs explicit and reviewable. The sensitivity check shows whether the choice is robust or flips if someone argues one criterion matters more.`,
w:["Choosing by gut and writing the doc afterwards.","Score options per criterion, weight, and test how sensitive the winner is.",["Weighted average per option","Sort","Re-run with one weight doubled"],"Normalise by the weight sum so totals stay on the 1–5 scale."]});

P({id:"zf11",tp:"eng",c:"swe.designdoc",t:"Plan a phased rollout",d:"M",pr:2,p:`Write <code>rollout(start_day, phases, bake_days, holidays)</code>. phases is a list of percentages (e.g. [1, 5, 25, 50, 100]); each phase starts on a working day (skip Saturdays, Sundays and days in holidays), and the next phase starts <code>bake_days</code> working days after it (a Friday start with bake_days 2 means the next phase starts on Tuesday). Days are ISO dates. Return a list of <code>(date, percent)</code>.`,
sig:"rollout(start_day, phases, bake_days, holidays)",
T:[["rollout('2024-12-20', [1, 10, 50, 100], 2, {'2024-12-25', '2024-12-26'})","[('2024-12-20', 1), ('2024-12-24', 10), ('2024-12-30', 50), ('2025-01-01', 100)]"],["rollout('2024-06-01', [100], 3, set())","[('2024-06-03', 100)]"],["len(rollout('2024-01-01', [1, 2, 3], 1, set()))","3"]],
h:["Write next_workday(d) and add_workdays(d, n) helpers with datetime.date."],
sol:R`from datetime import date, timedelta

def working(d, holidays):
    return d.weekday() < 5 and d.isoformat() not in holidays

def next_workday(d, holidays):
    while not working(d, holidays):
        d += timedelta(days=1)
    return d

def rollout(start_day, phases, bake_days, holidays):
    d = next_workday(date.fromisoformat(start_day), holidays)
    out = []
    for pct in phases:
        out.append((d.isoformat(), pct))
        for _ in range(bake_days):
            d = next_workday(d + timedelta(days=1), holidays)
        d = next_workday(d, holidays)
    return out`,
why:`A design doc's rollout plan should be concrete: when each step happens and how long it bakes before widening. Skipping weekends and holidays avoids widening a release when nobody is watching.`,
w:["'Roll out gradually' with no dates.","Compute calendar dates for each phase, skipping non-working days.",["Start on a working day","Each phase bakes N working days","Skip weekends and holidays"],"Never start a phase on a Friday before a holiday if you can avoid it; the schedule makes that visible."]});

P({id:"zf12",tp:"eng",c:"swe.agile",t:"Burndown: are we on track?",d:"E",pr:2,p:`Write <code>burndown(total, remaining, sprint_days)</code>: <code>remaining</code> is the list of points left at the end of each day so far. Return <code>(ideal_today, behind_by, projected_day)</code>: ideal_today = total × (1 − days_so_far / sprint_days) rounded to 1; behind_by = remaining today − ideal rounded to 1; projected_day = the day the work finishes at the average burn rate so far (ceil), or None if nothing has burned. Rounding must not add a day: at 7 points in 5 days, 21 points take exactly 15 days.`,
sig:"burndown(total, remaining, sprint_days)",
T:[["burndown(40, [38, 35, 33, 30], 10)","(24.0, 6.0, 16)"],["burndown(20, [20, 20], 10)","(16.0, 4.0, None)"],["burndown(30, [24, 18, 12], 10)","(21.0, -9.0, 5)"]],
h:["Average burn per day = (total − remaining[-1]) / days so far."],
sol:R`import math

def burndown(total, remaining, sprint_days):
    days = len(remaining)
    ideal = round(total * (1 - days / sprint_days), 1)
    behind = round(remaining[-1] - ideal, 1)
    burned = total - remaining[-1]
    proj = math.ceil(total * days / burned) if burned > 0 else None      # multiply first: one division, one rounding
    return ideal, behind, proj`,
why:`A burndown makes slippage visible early: on day 4 the team is 6 points behind and will finish around day 16 of a 10-day sprint, a conversation to have now, not on the last day.`,
w:["Discovering on the last day that the sprint won't finish.","Compare with the ideal line and project the finish from the actual burn rate.",["Ideal remaining today","Gap","Average rate","Projected finish day"],"Projection is from day 0: total / rate."]});

P({id:"zf13",tp:"eng",c:"swe.semver",t:"Next version from conventional commits",d:"M",pr:2,p:`Write <code>next_version(current, commits)</code>. Commit messages follow Conventional Commits: a "!" after the type (like <code>feat!:</code>) or a line starting with <code>BREAKING CHANGE:</code> means major; <code>feat</code> means minor; <code>fix</code> or <code>perf</code> means patch; anything else (docs, chore, test…) doesn't release, and neither does a message that doesn't begin with a type and a colon, such as a merge commit. For versions below 1.0.0, breaking changes bump minor instead of major. Return the new version string, or the current one if nothing releases.`,
sig:"next_version(current, commits)",
T:[["[next_version('1.4.2', ['fix: null check']), next_version('1.4.2', ['feat(api): add search', 'fix: typo']), next_version('1.4.2', ['feat!: drop v1 endpoints']), next_version('1.4.2', ['docs: readme'])]","['1.4.3', '1.5.0', '2.0.0', '1.4.2']"],["next_version('0.9.3', ['refactor: x\\n\\nBREAKING CHANGE: config renamed'])","'0.10.0'"],["next_version('2.0.0', [])","'2.0.0'"]],
h:["re.match(r'(\\w+)(\\([^)]*\\))?(!)?:', msg)."],
sol:R`import re

def next_version(current, commits):
    major, minor, patch = map(int, current.split("."))
    level = 0
    for msg in commits:
        m = re.match(r"(\w+)(\([^)]*\))?(!)?:", msg)
        if not m:
            continue
        if m.group(3) or re.search(r"^BREAKING CHANGE:", msg, re.M):
            level = max(level, 3)
        elif m.group(1) == "feat":
            level = max(level, 2)
        elif m.group(1) in ("fix", "perf"):
            level = max(level, 1)
    if level == 3 and major == 0:
        level = 2
    if level == 3:
        return f"{major + 1}.0.0"
    if level == 2:
        return f"{major}.{minor + 1}.0"
    if level == 1:
        return f"{major}.{minor}.{patch + 1}"
    return current`,
why:`Semantic versioning is a promise to users: patch is safe, minor adds features, major can break them. Deriving the version from commit messages makes releases automatic and honest.`,
w:["Bumping versions by feel.","Take the strongest change type across commits and bump accordingly.",["Parse each commit type","Detect breaking changes","Pick the highest level","Bump and reset lower parts"],"Before 1.0.0, breaking changes are allowed in minor releases."]});

P({id:"zf14",tp:"eng",c:"swe.vscode",t:"Read settings.json with comments (JSONC)",d:"M",pr:2,p:`Editor config files are JSON with comments and trailing commas. Write <code>parse_jsonc(text)</code>: remove <code>//</code> line comments and <code>/* */</code> block comments <b>outside strings</b>, remove trailing commas before } or ], then <code>json.loads</code>.`,
sig:"parse_jsonc(text)",
setup:R`SETTINGS = """{
  // editor
  "editor.tabSize": 4,
  "files.exclude": {"**/.git": true, /* hide */ "**/node_modules": true,},
  "python.defaultInterpreterPath": "/usr/bin/python3", // not a // comment inside
  "url": "https://example.com/a//b",
}"""`,
T:[["parse_jsonc(SETTINGS)","{'editor.tabSize': 4, 'files.exclude': {'**/.git': True, '**/node_modules': True}, 'python.defaultInterpreterPath': '/usr/bin/python3', 'url': 'https://example.com/a//b'}"],["parse_jsonc('[1, 2, /* x */ 3,]')","[1, 2, 3]"],["parse_jsonc('{\"a\": \"/* not a comment */\"}')","{'a': '/* not a comment */'}"]],
h:["Scan character by character, tracking whether you're inside a string (and escapes)."],
sol:R`import json
import re

def strip_comments(text):
    out, i, in_str = [], 0, False
    while i < len(text):
        c = text[i]
        if in_str:
            out.append(c)
            if c == chr(92):
                out.append(text[i + 1])
                i += 1
            elif c == '"':
                in_str = False
        elif c == '"':
            in_str = True
            out.append(c)
        elif text.startswith("//", i):
            while i < len(text) and text[i] != "\n":
                i += 1
            continue
        elif text.startswith("/*", i):
            i = text.index("*/", i) + 2
            continue
        else:
            out.append(c)
        i += 1
    return "".join(out)

def parse_jsonc(text):
    s = strip_comments(text)
    s = re.sub(r",(\s*[}\]])", r"\1", s)
    return json.loads(s)`,
why:`A regex that deletes everything after "//" breaks URLs inside strings. Tracking string state is the difference between a quick hack and a parser you can trust with someone's config.`,
w:["re.sub(r'//.*', '', text).","Scan once, ignoring comment markers inside strings.",["Track in-string state and escapes","Skip line and block comments","Drop trailing commas","Parse"],"'https://' contains '//': only strip outside strings."]});

P({id:"zf15",tp:"eng",c:"swe.vscode",t:"Find conflicting keyboard shortcuts",d:"E",pr:2,p:`Keybindings are dicts <code>{"key": "ctrl+shift+p", "command": …, "when": optional}</code>. Normalise keys (lowercase, modifiers sorted in the order ctrl, shift, alt, meta, then the key; "cmd" means meta). Two bindings conflict if they have the same normalised key and the same <code>when</code> (missing = always) and different commands. Write <code>conflicts(bindings)</code> returning sorted <code>(key, [commands sorted])</code> for each conflicting group.`,
sig:"conflicts(bindings)",
setup:R`KB = [{"key": "ctrl+shift+p", "command": "palette"}, {"key": "Shift+Ctrl+P", "command": "print"},
      {"key": "cmd+k", "command": "clear", "when": "terminalFocus"}, {"key": "meta+k", "command": "chord", "when": "editorFocus"},
      {"key": "ctrl+s", "command": "save"}, {"key": "ctrl+s", "command": "save"}]`,
T:[["conflicts(KB)","[('ctrl+shift+p', ['palette', 'print'])]"],["conflicts([])","[]"],["conflicts([{'key': 'alt+meta+x', 'command': 'a'}, {'key': 'cmd+alt+x', 'command': 'b'}])","[('alt+meta+x', ['a', 'b'])]"]],
h:["Group by (normalised key, when) and keep groups with 2+ distinct commands."],
sol:R`ORDER = ["ctrl", "shift", "alt", "meta"]

def norm(key):
    parts = ["meta" if p == "cmd" else p for p in key.lower().split("+")]
    mods = sorted((p for p in parts if p in ORDER), key=ORDER.index)
    rest = [p for p in parts if p not in ORDER]
    return "+".join(mods + rest)

def conflicts(bindings):
    groups = {}
    for b in bindings:
        groups.setdefault((norm(b["key"]), b.get("when")), set()).add(b["command"])
    return sorted((k, sorted(cmds)) for (k, _), cmds in groups.items() if len(cmds) > 1)`,
why:`Shortcuts written different ways (Shift+Ctrl+P vs ctrl+shift+p) are the same chord. Normalising before comparing is the general lesson: compare canonical forms, not raw strings.`,
w:["Comparing raw key strings.","Normalise each chord, then group.",["Lowercase and alias cmd","Sort modifiers","Group by key and context","Report groups with different commands"],"Different 'when' contexts don't conflict."]});

P({id:"zf16",tp:"eng",c:"swe.refactor",t:"Rename a variable without touching strings or comments",d:"M",pr:2,p:`Write <code>rename(src, old, new)</code> using Python's <code>tokenize</code> module: replace NAME tokens equal to <code>old</code>, but not attribute names (a NAME right after a "." operator) and never inside strings or comments. Return the new source (use <code>tokenize.untokenize</code> on the full token stream, then compare carefully: return the result as produced).`,
sig:"rename(src, old, new)",
setup:R`SRC = '''total = 0
for item in items:
    total += item.total  # running total
print("total:", total)
'''`,
T:[["rename(SRC, 'total', 'subtotal')","'subtotal = 0\\nfor item in items:\\n    subtotal += item.total  # running total\\nprint(\"total:\", subtotal)\\n'"],["rename('x = 1\\n', 'y', 'z')","'x = 1\\n'"],["rename('a = a + 1\\n', 'a', 'b')","'b = b + 1\\n'"]],
h:["tokenize.generate_tokens(io.StringIO(src).readline) gives 5-tuples; keep positions so untokenize preserves layout."],
sol:R`import io
import tokenize

def rename(src, old, new):
    toks = list(tokenize.generate_tokens(io.StringIO(src).readline))
    out = []
    prev = None
    for t in toks:
        if t.type == tokenize.NAME and t.string == old and not (prev and prev.type == tokenize.OP and prev.string == "."):
            t = t._replace(string=new)
        out.append(t)
        if t.type not in (tokenize.NL, tokenize.COMMENT):
            prev = t
    return tokenize.untokenize(out)`,
why:`Find-and-replace renames the wrong things: comments, strings and unrelated attributes with the same name. Refactoring tools work on tokens or syntax trees for exactly this reason.`,
w:["str.replace('total', 'subtotal').","Rename only NAME tokens that are not attributes.",["Tokenise","Skip strings and comments by type","Skip names after '.'","Untokenize"],"item.total is a different 'total': leave attributes alone."]});

P({id:"zf17",tp:"eng",c:"swe.refactor",t:"Find duplicated blocks of code",d:"M",pr:2,p:`Write <code>duplicates(src, size=3)</code>: strip each line and ignore blank lines and comment-only lines (starting with "#"); then find every block of <code>size</code> consecutive (kept) lines that appears more than once. Return a sorted list of <code>(first_line_numbers, block_text)</code> where first_line_numbers is a tuple of the original 1-based line numbers where each copy starts, and block_text joins the stripped lines with "\\n". Report each repeated block once.`,
sig:"duplicates(src, size=3)",
setup:R`SRC = """def report_a(rows):
    total = 0
    for r in rows:
        total += r.price * r.qty
    print(total)

def report_b(rows):
    # same thing again
    total = 0
    for r in rows:
        total += r.price * r.qty
    send(total)"""`,
T:[["duplicates(SRC)","[((2, 9), 'total = 0\\nfor r in rows:\\ntotal += r.price * r.qty')]"],["duplicates('a\\nb\\nc')","[]"],["len(duplicates(SRC, 2))","2"]],
h:["Keep (line_number, text) pairs; slide a window and group by the tuple of texts."],
sol:R`def duplicates(src, size=3):
    kept = [(i, l.strip()) for i, l in enumerate(src.splitlines(), 1) if l.strip() and not l.strip().startswith("#")]
    seen = {}
    for k in range(len(kept) - size + 1):
        block = tuple(t for _, t in kept[k:k + size])
        seen.setdefault(block, []).append(kept[k][0])
    return sorted((tuple(lines), "\n".join(b)) for b, lines in seen.items() if len(lines) > 1)`,
why:`Duplication is the main signal for "extract function": fix a bug in one copy and the other stays broken. Tools like PMD's CPD find copies with this same sliding-window idea.`,
w:["Copy-paste, then forget the copy.","Normalise lines and look for repeated windows.",["Strip and filter lines","Slide a window","Group identical windows","Report repeats"],"Comments and indentation shouldn't hide a duplicate."]});

// ---------- gfx ----------
P({id:"zf18",tp:"eng",c:"gfx.color",t:"Convert between RGB and HSL",d:"M",pr:2,p:`Write <code>rgb_to_hsl(r, g, b)</code> (0–255 inputs) returning <code>(h, s, l)</code> with h in degrees (0 to 359; 360 counts as 0) and s, l in percent, all rounded to whole numbers, and <code>hsl_to_rgb(h, s, l)</code> returning integer RGB (rounded with Python's <code>round</code>). Then <code>lighten(hex_color, amount)</code>: convert, add amount to l (clamped 0–100), convert back, return "#rrggbb".`,
sig:"rgb_to_hsl(r, g, b)",st:R`def rgb_to_hsl(r, g, b):
    pass

def hsl_to_rgb(h, s, l):
    pass

def lighten(hex_color, amount):
    pass`,
T:[["[rgb_to_hsl(255, 0, 0), rgb_to_hsl(0, 128, 0), rgb_to_hsl(70, 130, 180), rgb_to_hsl(128, 128, 128)]","[(0, 100, 50), (120, 100, 25), (207, 44, 49), (0, 0, 50)]"],["[hsl_to_rgb(0, 100, 50), hsl_to_rgb(207, 44, 49), hsl_to_rgb(0, 0, 100)]","[(255, 0, 0), (70, 130, 180), (255, 255, 255)]"],["lighten('#336699', 20)","'#6699cc'"]],
h:["colorsys.rgb_to_hls works on 0–1 floats (note the H, L, S order)."],
sol:R`import colorsys

def rgb_to_hsl(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    return round(h * 360) % 360, round(s * 100), round(l * 100)

def hsl_to_rgb(h, s, l):
    r, g, b = colorsys.hls_to_rgb(h / 360, l / 100, s / 100)
    return round(r * 255), round(g * 255), round(b * 255)

def lighten(hex_color, amount):
    r, g, b = (int(hex_color[i:i + 2], 16) for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    l = min(1.0, max(0.0, l + amount / 100))
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))`,
why:`RGB is how screens work; HSL is how people think ("same colour, lighter"). Design systems generate hover and disabled shades by moving lightness in HSL (or better, in a perceptual space like OKLCH).`,
w:["Adding a constant to R, G and B.","Convert to HSL, change lightness, convert back.",["Normalise to 0–1","Convert with colorsys","Adjust and clamp","Back to hex"],"colorsys returns H, L, S, not H, S, L."]});

P({id:"zf19",tp:"eng",c:"gfx.jpeg",t:"Zigzag scan and run-length coding of a JPEG block",d:"M",pr:2,p:`After quantisation most of an 8×8 block is zero, concentrated at the bottom-right. Write <code>zigzag(block)</code> returning the 64 values in JPEG zigzag order (start at (0,0), then (0,1), (1,0), (2,0), (1,1), (0,2), …). Write <code>rle(values)</code> encoding the 63 AC values (everything after the first) as <code>(zeros_before, value)</code> pairs, ending with <code>(0, 0)</code> (end of block) once only zeros remain.`,
sig:"zigzag(block)",st:R`def zigzag(block):
    pass

def rle(values):
    pass`,
setup:R`B = [[0] * 8 for _ in range(8)]
B[0][0], B[0][1], B[1][0], B[2][0], B[0][3], B[3][3] = 52, -3, 4, 1, 2, -1`,
T:[["zigzag(B)[:12]","[52, -3, 4, 1, 0, 0, 2, 0, 0, 0, 0, 0]"],["rle(zigzag(B))","[(0, -3), (0, 4), (0, 1), (2, 2), (17, -1), (0, 0)]"],["rle([7] + [0] * 63)","[(0, 0)]"]],
h:["Cells on anti-diagonal d = i + j; odd d goes down (i increasing), even d goes up."],
sol:R`def zigzag(block):
    order = sorted(((i, j) for i in range(8) for j in range(8)),
                   key=lambda p: (p[0] + p[1], p[0] if (p[0] + p[1]) % 2 else p[1]))
    return [block[i][j] for i, j in order]

def rle(values):
    ac = values[1:]
    last = max((k for k, v in enumerate(ac) if v), default=-1)
    out, zeros = [], 0
    for v in ac[:last + 1]:
        if v == 0:
            zeros += 1
        else:
            out.append((zeros, v))
            zeros = 0
    return out + [(0, 0)]`,
why:`Zigzag order puts low frequencies first and the long tail of zeros last, so run-length coding plus an end-of-block marker shrinks the block to a few symbols before Huffman coding.`,
w:["Storing all 64 coefficients.","Reorder by frequency, then encode runs of zeros.",["Zigzag by anti-diagonals","Skip the DC value","Count zeros before each non-zero","End with EOB"],"Direction alternates on each anti-diagonal."]});

P({id:"zf20",tp:"eng",c:"gfx.video",t:"Bitrate, file size and compression ratio",d:"E",pr:2,p:`Write <code>raw_mbps(w, h, fps, bits_per_pixel=12)</code> (12 bits per pixel for 4:2:0 chroma subsampling) rounded to 1, <code>file_mb(mbps, seconds)</code> rounded to 1 (MB = 10⁶ bytes), and <code>ratio(w, h, fps, mbps)</code>: raw ÷ encoded rounded to whole number.`,
sig:"raw_mbps(w, h, fps, bits_per_pixel=12)",st:R`def raw_mbps(w, h, fps, bits_per_pixel=12):
    pass

def file_mb(mbps, seconds):
    pass

def ratio(w, h, fps, mbps):
    pass`,
T:[["[raw_mbps(1920, 1080, 30), raw_mbps(3840, 2160, 60)]","[746.5, 5972.0]"],["[file_mb(5, 600), file_mb(0.128, 3600)]","[375.0, 57.6]"],["[ratio(1920, 1080, 30, 5), ratio(3840, 2160, 60, 20)]","[149, 299]"]],
h:["bits per second = w × h × fps × bpp."],
sol:R`def raw_mbps(w, h, fps, bits_per_pixel=12):
    return round(w * h * fps * bits_per_pixel / 1e6, 1)

def file_mb(mbps, seconds):
    return round(mbps * seconds / 8, 1)

def ratio(w, h, fps, mbps):
    return round(w * h * fps * 12 / 1e6 / mbps)`,
why:`Raw 1080p is about 750 Mbit/s; streaming services send 5. That 150× compression comes from predicting frames from previous ones and quantising detail the eye won't miss.`,
w:["Assuming video is a series of JPEGs.","Compare the raw pixel rate with the encoded bitrate.",["Raw bits per second","Size = rate × time / 8","Compression ratio"],"Megabits vs megabytes: divide by 8."]});

P({id:"zf21",tp:"eng",c:"gfx.pipeline",t:"Rasterise a triangle with edge functions",d:"M",pr:2,p:`Write <code>raster(tri, w, h)</code> returning the sorted list of pixels <code>(x, y)</code> whose centres <code>(x + 0.5, y + 0.5)</code> lie inside the triangle or on an edge, for a w×h grid. Use edge functions: E(a, b, p) = (b.x − a.x)(p.y − a.y) − (b.y − a.y)(p.x − a.x); a point is inside if all three have the same sign (or are zero). Works for either winding order.`,
sig:"raster(tri, w, h)",
T:[["raster([(0, 0), (4, 0), (0, 4)], 4, 4)","[(0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1), (1, 2), (2, 0), (2, 1), (3, 0)]"],["len(raster([(0, 0), (8, 0), (8, 8)], 8, 8))","36"],["raster([(0, 0), (0, 4), (4, 0)], 4, 4) == raster([(0, 0), (4, 0), (0, 4)], 4, 4)","True"]],
h:["Check every pixel in the bounding box."],
sol:R`def edge(a, b, p):
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])

def raster(tri, w, h):
    a, b, c = tri
    out = []
    for y in range(h):
        for x in range(w):
            p = (x + 0.5, y + 0.5)
            e = (edge(a, b, p), edge(b, c, p), edge(c, a, p))
            if all(v >= 0 for v in e) or all(v <= 0 for v in e):
                out.append((x, y))
    return sorted(out)`,
why:`GPUs rasterise exactly like this, massively in parallel: each pixel evaluates three edge functions. The same values give barycentric coordinates for interpolating colours and textures.`,
w:["Scanline algorithms with many special cases.","Test each pixel centre with three edge functions.",["Bounding box","Edge function per side","Same sign = inside"],"Accept both all ≥ 0 and all ≤ 0 so winding order doesn't matter."]});

P({id:"zf22",tp:"eng",c:"gfx.shaders",t:"GLSL helpers on the CPU: clamp, mix, smoothstep, toon shading",d:"E",pr:2,p:`Write the shader helpers <code>clamp(x, lo, hi)</code>, <code>mix(a, b, t)</code>, <code>smoothstep(e0, e1, x)</code> (t = clamp((x − e0)/(e1 − e0), 0, 1); t·t·(3 − 2t), rounded to 4 with Python's round) and <code>toon(n_dot_l, bands=3)</code>: clamp the lighting term to [0, 1] and quantise it to <code>bands</code> levels, returning <code>ceil(v · bands) / bands</code> (0 stays 0), rounded to 3.`,
sig:"smoothstep(e0, e1, x)",st:R`def clamp(x, lo, hi):
    pass

def mix(a, b, t):
    pass

def smoothstep(e0, e1, x):
    pass

def toon(n_dot_l, bands=3):
    pass`,
T:[["[smoothstep(0, 1, x) for x in (-1, 0.25, 0.5, 0.75, 2)]","[0.0, 0.1562, 0.5, 0.8438, 1.0]"],["[mix(10, 20, 0.25), clamp(5, 0, 3)]","[12.5, 3]"],["[toon(v) for v in (-0.2, 0.0, 0.1, 0.4, 0.7, 1.0)]","[0.0, 0.0, 0.333, 0.667, 1.0, 1.0]"]],
h:["math.ceil for the toon bands."],
sol:R`import math

def clamp(x, lo, hi):
    return max(lo, min(hi, x))

def mix(a, b, t):
    return a + (b - a) * t

def smoothstep(e0, e1, x):
    t = clamp((x - e0) / (e1 - e0), 0.0, 1.0)
    return round(t * t * (3 - 2 * t), 4)

def toon(n_dot_l, bands=3):
    v = clamp(n_dot_l, 0.0, 1.0)
    return round(math.ceil(v * bands) / bands, 3)`,
why:`Shaders are small pure functions run per pixel. smoothstep gives soft edges without branches; quantising the light term is the whole trick behind cel ("toon") shading.`,
w:["if/else edges that alias badly.","Use smooth curves and clamps instead of branches.",["clamp","linear mix","Hermite smoothstep","Quantise lighting"],"Negative N·L means facing away: clamp to 0."]});

P({id:"zf23",tp:"eng",c:"gfx.math",t:"Barycentric coordinates: interpolate across a triangle",d:"M",pr:2,p:`Write <code>barycentric(p, a, b, c)</code> returning <code>(u, v, w)</code> (weights of a, b, c, summing to 1) rounded to 3, and <code>interpolate(p, tri, values)</code> returning the weighted mix of the three vertices' values (tuples, e.g. RGB colours), each component rounded to 1. Points outside the triangle get a negative weight.`,
sig:"barycentric(p, a, b, c)",st:R`def barycentric(p, a, b, c):
    pass

def interpolate(p, tri, values):
    pass`,
setup:R`TRI = [(0, 0), (10, 0), (0, 10)]
RGB = [(255, 0, 0), (0, 255, 0), (0, 0, 255)]`,
T:[["[barycentric((0, 0), *TRI), barycentric((5, 5), *TRI), barycentric((2, 3), *TRI), barycentric((10, 10), *TRI)]","[(1.0, 0.0, 0.0), (0.0, 0.5, 0.5), (0.5, 0.2, 0.3), (-1.0, 1.0, 1.0)]"],["interpolate((2, 3), TRI, RGB)","(127.5, 51.0, 76.5)"],["interpolate((0, 0), TRI, RGB)","(255.0, 0.0, 0.0)"]],
h:["Weights are ratios of signed areas: u = area(p, b, c) / area(a, b, c), etc."],
sol:R`def area(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])

def _bary(p, a, b, c):
    t = area(a, b, c)
    return area(p, b, c) / t, area(a, p, c) / t, area(a, b, p) / t

def barycentric(p, a, b, c):
    return tuple(round(x, 3) for x in _bary(p, a, b, c))

def interpolate(p, tri, values):
    u, v, w = _bary(p, *tri)
    return tuple(round(u * x + v * y + w * z, 1) for x, y, z in zip(*values))`,
why:`Every pixel of a triangle gets its colour, texture coordinate and depth by barycentric interpolation of the vertex values. It's also how you test whether a point is inside a triangle.`,
w:["Interpolating separately along edges.","Use signed area ratios as weights.",["Total signed area","Sub-triangle areas","Weights sum to 1","Mix vertex values"],"A negative weight means the point is outside."]});

P({id:"zf24",tp:"eng",c:"gfx.gameloop",t:"An entity-component system query",d:"M",pr:2,p:`Write class <code>World</code> with <code>spawn(**components)</code> returning an entity id (0, 1, 2…), <code>add(e, name, value)</code>, <code>remove(e, name)</code>, <code>query(*names)</code> returning the sorted entity ids that have all those components, and <code>system_move(dt)</code> that, for every entity with "pos" and "vel", sets pos = (x + vx·dt, y + vy·dt). Keep the components in <code>self.c</code>, a dict name → {entity id: value}; the tests read it.`,
sig:"World",st:R`class World:
    pass`,
setup:R`def demo():
    w = World()
    p = w.spawn(pos=(0, 0), vel=(1, 2), sprite="hero")
    r = w.spawn(pos=(5, 5), sprite="rock")
    b = w.spawn(pos=(1, 1), vel=(-1, 0))
    w.system_move(0.5)
    w.add(r, "vel", (0, -2))
    w.remove(b, "vel")
    w.system_move(1)
    return w.query("pos", "vel"), w.query("sprite"), [w.c["pos"][e] for e in (p, r, b)]`,
T:[["demo()","([0, 1], [0, 1], [(1.5, 3.0), (5, 3), (0.5, 1.0)])"],["World().query('pos')","[]"],["World().spawn(a=1)","0"]],
h:["Store components as dict name → {entity: value}."],
sol:R`class World:
    def __init__(self):
        self.c, self.n = {}, 0
    def spawn(self, **components):
        e = self.n
        self.n += 1
        for k, v in components.items():
            self.add(e, k, v)
        return e
    def add(self, e, name, value):
        self.c.setdefault(name, {})[e] = value
    def remove(self, e, name):
        self.c.get(name, {}).pop(e, None)
    def query(self, *names):
        sets = [set(self.c.get(n, {})) for n in names]
        return sorted(set.intersection(*sets)) if sets else []
    def system_move(self, dt):
        for e in self.query("pos", "vel"):
            (x, y), (vx, vy) = self.c["pos"][e], self.c["vel"][e]
            self.c["pos"][e] = (x + vx * dt, y + vy * dt)`,
why:`Games use ECS instead of deep class hierarchies: behaviour comes from which components an entity has, and systems loop over exactly the entities they care about, which is also cache-friendly.`,
w:["class FlyingShootingEnemy(FlyingEnemy, ShootingEnemy).","Entities are ids; components are data; systems are loops over queries.",["Store components by type","Query by intersection","Systems update matching entities"],"Adding or removing a component changes which systems apply."]});

P({id:"zf25",tp:"eng",c:"gfx.physics",t:"Verlet integration of a spring",d:"M",pr:2,p:`A mass on a spring has acceleration a = −k·x / m. Write <code>verlet(x0, v0, k, m, dt, steps)</code> using velocity Verlet: x += v·dt + ½a·dt²; a_new = −k·x/m; v += ½(a + a_new)·dt. Return the list of positions (including x0) rounded to 4. Write <code>energy(x, v, k, m)</code> = ½kx² + ½mv², rounded to 4.`,
sig:"verlet(x0, v0, k, m, dt, steps)",st:R`def verlet(x0, v0, k, m, dt, steps):
    pass

def energy(x, v, k, m):
    pass`,
setup:R`def drift(steps):
    x, v, k, m, dt = 1.0, 0.0, 4.0, 1.0, 0.05
    a = -k * x / m
    for _ in range(steps):
        x += v * dt + 0.5 * a * dt * dt
        a2 = -k * x / m
        v += 0.5 * (a + a2) * dt
        a = a2
    return abs(energy(x, v, k, m) - energy(1.0, 0.0, k, m)) < 0.01`,
T:[["verlet(1.0, 0.0, 4.0, 1.0, 0.1, 5)","[1.0, 0.98, 0.9208, 0.8248, 0.6957, 0.5389]"],["drift(1000)","True"],["energy(0.5, 2.0, 4.0, 1.0)","2.5"]],
h:["Keep the acceleration from the previous step."],
sol:R`def verlet(x0, v0, k, m, dt, steps):
    x, v = x0, v0
    a = -k * x / m
    xs = [round(x, 4)]
    for _ in range(steps):
        x += v * dt + 0.5 * a * dt * dt
        a2 = -k * x / m
        v += 0.5 * (a + a2) * dt
        a = a2
        xs.append(round(x, 4))
    return xs

def energy(x, v, k, m):
    return round(0.5 * k * x * x + 0.5 * m * v * v, 4)`,
why:`Simple Euler integration slowly adds energy, so springs and orbits fly apart. Verlet is barely more code and keeps energy stable for long simulations, which is why games and molecular dynamics use it.`,
w:["x += v·dt; v += a·dt (explicit Euler).","Use the average of old and new acceleration for velocity.",["Update position with old a","New acceleration","Velocity with average a"],"Energy should stay almost constant over many steps."]});

P({id:"zf26",tp:"eng",c:"gfx.raytracing",t:"Reflection, refraction and total internal reflection",d:"M",pr:2,p:`For a unit direction d hitting a surface with unit normal n (pointing against d), write <code>reflect(d, n)</code> = d − 2(d·n)n and <code>refract(d, n, eta)</code> where eta = n1/n2: cos_i = −d·n, k = 1 − eta²(1 − cos_i²); if k &lt; 0 return None (total internal reflection), else eta·d + (eta·cos_i − √k)·n. Round vector components to 3.`,
sig:"reflect(d, n)",st:R`def reflect(d, n):
    pass

def refract(d, n, eta):
    pass`,
setup:R`import math
D45 = (math.sqrt(0.5), -math.sqrt(0.5), 0.0)
UP = (0.0, 1.0, 0.0)`,
T:[["reflect(D45, UP)","(0.707, 0.707, 0.0)"],["[refract(D45, UP, 1 / 1.5), refract(D45, UP, 1.5)]","[(0.471, -0.882, 0.0), None]"],["refract((0.0, -1.0, 0.0), UP, 1 / 1.33)","(0.0, -1.0, 0.0)"]],
h:["dot(a, b) = sum of products; build vectors with tuple comprehensions."],
sol:R`import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def reflect(d, n):
    k = 2 * dot(d, n)
    return tuple(round(a - k * b, 3) + 0.0 for a, b in zip(d, n))

def refract(d, n, eta):
    cos_i = -dot(d, n)
    k = 1 - eta * eta * (1 - cos_i * cos_i)
    if k < 0:
        return None
    f = eta * cos_i - math.sqrt(k)
    return tuple(round(eta * a + f * b, 3) + 0.0 for a, b in zip(d, n))`,
why:`Light entering glass bends toward the normal; leaving at a steep angle it can't escape and reflects completely. That's why water surfaces look like mirrors from below, and how optical fibres work.`,
w:["Faking glass with transparency.","Reflect and refract with vector formulas, detecting total internal reflection.",["Reflect: subtract twice the normal component","Snell's law in vector form","k < 0 means no refraction"],"Leaving a denser medium (eta > 1) at 45° is past the critical angle."]});

P({id:"zf27",tp:"eng",c:"gfx.bezier",t:"A Catmull–Rom spline through points",d:"M",pr:2,p:`Catmull–Rom curves pass through their control points. Between P1 and P2 (with neighbours P0 and P3), the point at t is <code>0.5·(2P1 + (−P0 + P2)t + (2P0 − 5P1 + 4P2 − P3)t² + (−P0 + 3P1 − 3P2 + P3)t³)</code>. Write <code>catmull(p0, p1, p2, p3, t)</code> for 2D points (rounded to 3) and <code>spline(points, samples)</code> that duplicates the first and last points as end neighbours and returns <code>samples</code> points per segment (t = 0, 1/samples, …) plus the final point.`,
sig:"catmull(p0, p1, p2, p3, t)",st:R`def catmull(p0, p1, p2, p3, t):
    pass

def spline(points, samples):
    pass`,
setup:R`PTS = [(0, 0), (1, 2), (3, 3), (4, 0)]`,
T:[["[catmull(*PTS, 0), catmull(*PTS, 1), catmull(*PTS, 0.5)]","[(1.0, 2.0), (3.0, 3.0), (2.0, 2.812)]"],["spline(PTS, 2)","[(0.0, 0.0), (0.375, 0.938), (1.0, 2.0), (2.0, 2.812), (3.0, 3.0), (3.625, 1.562), (4.0, 0.0)]"],["len(spline(PTS, 4))","13"]],
h:["Apply the formula to x and y separately."],
sol:R`def catmull(p0, p1, p2, p3, t):
    def f(a, b, c, d):
        return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
    return tuple(round(f(*vals), 3) + 0.0 for vals in zip(p0, p1, p2, p3))

def spline(points, samples):
    pts = [points[0]] + list(points) + [points[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        for s in range(samples):
            out.append(catmull(pts[i - 1], pts[i], pts[i + 1], pts[i + 2], s / samples))
    out.append(tuple(float(v) for v in points[-1]))
    return out`,
why:`Bézier curves need off-curve handles; Catmull–Rom goes through every point, which suits camera paths and animation keyframes. Both are cubic polynomials under the hood.`,
w:["Straight lines between points.","A cubic per segment using the neighbouring points for tangents.",["Formula per coordinate","Pad the ends","Sample each segment","Add the final point"],"At t = 0 and t = 1 the curve hits P1 and P2 exactly."]});

P({id:"zf28",tp:"eng",c:"gfx.cuda",t:"Memory coalescing: how many transactions?",d:"M",pr:2,p:`A warp of 32 threads loads 4-byte floats; memory is fetched in 128-byte aligned segments. Thread i reads element <code>offset + i·stride</code>. Write <code>transactions(stride, offset=0)</code>: the number of distinct 128-byte segments touched (each element at byte address 4·index). Write <code>efficiency(stride, offset=0)</code>: useful bytes (32 × 4) divided by bytes fetched, rounded to 3.`,
sig:"transactions(stride, offset=0)",st:R`def transactions(stride, offset=0):
    pass

def efficiency(stride, offset=0):
    pass`,
T:[["[transactions(1), transactions(1, 1), transactions(2), transactions(32)]","[1, 2, 2, 32]"],["[efficiency(1), efficiency(1, 1), efficiency(2), efficiency(32)]","[1.0, 0.5, 0.5, 0.031]"],["transactions(0)","1"]],
h:["segment = (4 * index) // 128."],
sol:R`def transactions(stride, offset=0):
    return len({(4 * (offset + i * stride)) // 128 for i in range(32)})

def efficiency(stride, offset=0):
    return round(32 * 4 / (transactions(stride, offset) * 128), 3)`,
why:`When neighbouring threads read neighbouring addresses, a warp needs one transaction; a large stride needs 32 and wastes most of the bandwidth. Struct-of-arrays layouts exist for this reason.`,
w:["Array-of-structs layouts read with a stride.","Count the distinct memory segments a warp touches.",["Address per thread","Segment per address","Count distinct segments","Useful / fetched"],"Even a misaligned offset of 1 element doubles the transactions."]});

P({id:"zf29",tp:"eng",c:"gfx.ar",t:"Project a 3D point with camera intrinsics",d:"M",pr:2,p:`A pinhole camera has focal lengths fx, fy and principal point cx, cy (in pixels). A point (X, Y, Z) in camera coordinates (Z forward) projects to <code>u = fx·X/Z + cx</code>, <code>v = fy·Y/Z + cy</code>. Write <code>project(K, p)</code> returning (u, v) rounded to 1, or None if Z ≤ 0 (behind the camera). Write <code>unproject(K, u, v, depth)</code> returning (X, Y, Z) rounded to 3.`,
sig:"project(K, p)",st:R`def project(K, p):
    pass

def unproject(K, u, v, depth):
    pass`,
setup:R`K = {"fx": 800, "fy": 800, "cx": 640, "cy": 360}`,
T:[["[project(K, (0, 0, 2)), project(K, (0.5, -0.25, 2)), project(K, (1, 1, -1))]","[(640.0, 360.0), (840.0, 260.0), None]"],["unproject(K, 840, 260, 2)","(0.5, -0.25, 2)"],["project(K, unproject(K, 100, 40, 4))","(100.0, 40.0)"]],
h:["Unproject: X = (u − cx)·Z/fx."],
sol:R`def project(K, p):
    X, Y, Z = p
    if Z <= 0:
        return None
    return round(K["fx"] * X / Z + K["cx"], 1), round(K["fy"] * Y / Z + K["cy"], 1)

def unproject(K, u, v, depth):
    return round((u - K["cx"]) * depth / K["fx"], 3), round((v - K["cy"]) * depth / K["fy"], 3), round(depth, 3)`,
why:`AR anchors virtual objects to the real world by projecting 3D points into the camera image every frame. Depth sensors run the inverse: pixel plus depth gives a 3D point.`,
w:["Hard-coding screen positions.","Project with the intrinsics; unproject with depth.",["Divide by Z","Scale by focal length","Shift by the principal point","Reverse for unproject"],"Points behind the camera must not be drawn."]});

// ---------- mobile ----------
P({id:"zf30",tp:"eng",c:"mobile.intro",t:"Pick a layout from the window width",d:"E",pr:1,p:`Write <code>layout(width_dp)</code> using Material window size classes: width &lt; 600 → "compact" with 4 columns and a bottom bar; &lt; 840 → "medium" with 8 columns and a navigation rail; otherwise "expanded" with 12 columns and a navigation drawer. Return <code>(size_class, columns, navigation)</code>. Write <code>dp(px, density)</code> converting pixels to density-independent pixels (px / density, rounded to 1).`,
sig:"layout(width_dp)",st:R`def layout(width_dp):
    pass

def dp(px, density):
    pass`,
T:[["[layout(360), layout(600), layout(839), layout(1280)]","[('compact', 4, 'bottom bar'), ('medium', 8, 'navigation rail'), ('medium', 8, 'navigation rail'), ('expanded', 12, 'navigation drawer')]"],["[dp(1080, 3.0), dp(1440, 3.5), dp(2560, 2.0)]","[360.0, 411.4, 1280.0]"],["layout(dp(1080, 2.625))","('compact', 4, 'bottom bar')"]],
h:["Compare with the breakpoints in order."],
sol:R`def layout(width_dp):
    if width_dp < 600:
        return "compact", 4, "bottom bar"
    if width_dp < 840:
        return "medium", 8, "navigation rail"
    return "expanded", 12, "navigation drawer"

def dp(px, density):
    return round(px / density, 1)`,
why:`Phones, foldables and tablets need different layouts. Breakpoints in density-independent pixels make the same rule work on a 3× phone and a 2× tablet.`,
w:["Designing for one phone size.","Convert to dp, then choose the layout class by width.",["px → dp","Compare with breakpoints","Return the layout choice"],"Breakpoints are in dp, not physical pixels."]});

P({id:"zf31",tp:"eng",c:"mobile.intro",t:"Battery-friendly refresh schedules",d:"E",pr:2,p:`Write <code>requests_per_day(fg_minutes, fg_interval_s, bg_interval_min)</code>: while in the foreground the app polls every fg_interval_s seconds; the rest of the day it polls every bg_interval_min minutes (bg_interval_min = 0 means never in background). Return the total requests per day (floor for each part). Write <code>radio_minutes(requests, tail_s=10)</code>: each request keeps the cellular radio awake for tail_s seconds (not overlapping), in minutes rounded to 1.`,
sig:"requests_per_day(fg_minutes, fg_interval_s, bg_interval_min)",st:R`def requests_per_day(fg_minutes, fg_interval_s, bg_interval_min):
    pass

def radio_minutes(requests, tail_s=10):
    pass`,
T:[["[requests_per_day(60, 30, 15), requests_per_day(60, 30, 0), requests_per_day(60, 5, 1)]","[212, 120, 2100]"],["radio_minutes(requests_per_day(60, 5, 1))","350.0"],["radio_minutes(0)","0.0"]],
h:["Background minutes = 1440 − fg_minutes."],
sol:R`def requests_per_day(fg_minutes, fg_interval_s, bg_interval_min):
    fg = fg_minutes * 60 // fg_interval_s
    bg = (1440 - fg_minutes) // bg_interval_min if bg_interval_min else 0
    return fg + bg

def radio_minutes(requests, tail_s=10):
    return round(requests * tail_s / 60, 1)`,
why:`Every network request wakes the radio, which stays powered for seconds afterwards. Aggressive polling drains batteries; push notifications and batching are the mobile alternatives.`,
w:["Polling every few seconds all day.","Count requests and the radio time each one costs.",["Foreground polls","Background polls","Radio tail per request"],"Background polling dominates even at modest intervals."]});

P({id:"zf32",tp:"eng",c:"mobile.ios",t:"A two-level image cache: memory, then disk",d:"M",pr:2,p:`Write <code>ImageCache(mem_items, disk_items)</code> with <code>get(url, fetch)</code>: look in the memory LRU, then the disk LRU, then call <code>fetch(url)</code>. A disk hit is copied into memory (it also stays on disk and counts as used there); a network fetch is stored in both. Each tier evicts its least recently used item when full. Record <code>self.log</code> entries "mem", "disk" or "net" for each get.`,
sig:"ImageCache",st:R`class ImageCache:
    pass`,
setup:R`def demo():
    c = ImageCache(2, 3)
    fetch = lambda u: "img:" + u
    for u in ["a", "b", "a", "c", "b", "d", "a", "c"]:
        c.get(u, fetch)
    return c.log`,
T:[["demo()","['net', 'net', 'mem', 'net', 'disk', 'net', 'net', 'net']"],["(lambda c: (c.get('x', str.upper), c.get('x', str.upper), c.log))(ImageCache(1, 1))","('X', 'X', ['net', 'mem'])"],["ImageCache(1, 1).get('q', lambda u: 42)","42"]],
h:["collections.OrderedDict with move_to_end and popitem(last=False)."],
sol:R`from collections import OrderedDict

class LRU:
    def __init__(self, cap):
        self.cap, self.d = cap, OrderedDict()
    def get(self, k):
        if k in self.d:
            self.d.move_to_end(k)
            return True, self.d[k]
        return False, None
    def put(self, k, v):
        self.d[k] = v
        self.d.move_to_end(k)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)

class ImageCache:
    def __init__(self, mem_items, disk_items):
        self.mem, self.disk, self.log = LRU(mem_items), LRU(disk_items), []
    def get(self, url, fetch):
        hit, v = self.mem.get(url)
        if hit:
            self.log.append("mem")
            return v
        hit, v = self.disk.get(url)
        if hit:
            self.log.append("disk")
            self.mem.put(url, v)
            return v
        v = fetch(url)
        self.log.append("net")
        self.mem.put(url, v)
        self.disk.put(url, v)
        return v`,
why:`Scrolling feeds would re-download images constantly without caching. Libraries like Kingfisher, SDWebImage and Coil all use a small memory cache in front of a larger disk cache.`,
w:["Downloading every time a cell appears.","Check fast memory, then disk, then the network, promoting hits upward.",["Memory LRU","Disk LRU","Promote disk hits","Store fetched images in both"],"Evicted from memory doesn't mean gone from disk."]});

P({id:"zf33",tp:"eng",c:"mobile.android",t:"Pick the best drawable for the screen density",d:"M",pr:2,p:`Android density buckets: ldpi 120, mdpi 160, hdpi 240, xhdpi 320, xxhdpi 480, xxxhdpi 640. Write <code>pick(available, device_dpi)</code>: prefer the smallest bucket ≥ the device's dpi (scaling down looks fine); if none is large enough, the largest available. Write <code>scaled_px(dp, bucket)</code> = dp × bucket_dpi / 160 rounded to whole pixels.`,
sig:"pick(available, device_dpi)",st:R`def pick(available, device_dpi):
    pass

def scaled_px(dp, bucket):
    pass`,
T:[["[pick(['mdpi', 'xhdpi', 'xxxhdpi'], 420), pick(['mdpi', 'hdpi'], 480), pick(['xxhdpi'], 160), pick(['ldpi', 'xxhdpi'], 320)]","['xxxhdpi', 'hdpi', 'xxhdpi', 'xxhdpi']"],["[scaled_px(48, 'mdpi'), scaled_px(48, 'xxhdpi'), scaled_px(24, 'hdpi')]","[48, 144, 36]"],["pick(['mdpi'], 640)","'mdpi'"]],
h:["Sort available buckets by dpi."],
sol:R`DPI = {"ldpi": 120, "mdpi": 160, "hdpi": 240, "xhdpi": 320, "xxhdpi": 480, "xxxhdpi": 640}

def pick(available, device_dpi):
    ordered = sorted(available, key=DPI.get)
    for b in ordered:
        if DPI[b] >= device_dpi:
            return b
    return ordered[-1]

def scaled_px(dp, bucket):
    return round(dp * DPI[bucket] / 160)`,
why:`Shipping assets per density keeps icons sharp without wasting memory. Scaling a larger bitmap down looks fine; scaling a small one up looks blurry, so prefer the next bucket up.`,
w:["One huge image for every device.","Pick the closest bucket at or above the device density.",["Sort buckets","First one ≥ device dpi","Fall back to the largest"],"48 dp is 144 px on an xxhdpi phone."]});

P({id:"zf34",tp:"eng",c:"mobile.lifecycle",t:"Foreground time per screen from lifecycle events",d:"M",pr:2,p:`Events are <code>(t, screen, event)</code> with event "resume" (screen visible and active) or "pause". Write <code>screen_time(events)</code> returning screen → total seconds between each resume and the following pause of that screen. A resume with no pause yet is ignored; a second resume without a pause restarts the timer (the earlier interval is dropped, as after a crash).`,
sig:"screen_time(events)",
setup:R`EV = [(0, "home", "resume"), (30, "home", "pause"), (30, "detail", "resume"), (75, "detail", "pause"), (75, "home", "resume"),
      (90, "home", "pause"), (200, "home", "resume"), (220, "home", "resume"), (230, "home", "pause"), (240, "detail", "resume")]`,
T:[["screen_time(EV)","{'home': 55, 'detail': 45}"],["screen_time([])","{}"],["screen_time([(5, 'x', 'pause')])","{}"]],
h:["Keep open[screen] = resume time."],
sol:R`def screen_time(events):
    open_, total = {}, {}
    for t, screen, ev in events:
        if ev == "resume":
            open_[screen] = t
        elif screen in open_:
            total[screen] = total.get(screen, 0) + t - open_.pop(screen)
    return total`,
why:`Analytics SDKs measure engagement from lifecycle callbacks. Process death, crashes and missing pause events are normal on mobile, so the counting rules must tolerate them.`,
w:["Assuming every resume has a matching pause.","Pair each pause with the latest resume of the same screen.",["Remember resume times","On pause, add the interval","Drop unmatched resumes"],"The final open 'detail' session has no pause and isn't counted."]});

P({id:"zf35",tp:"eng",c:"mobile.rn",t:"Skip re-renders with shallow prop comparison",d:"E",pr:2,p:`<code>React.memo</code> skips a re-render when props are shallowly equal. Write <code>shallow_equal(a, b)</code> for dicts: same keys and each value identical (<code>is</code>) or, for numbers, strings, booleans and None, equal. Write <code>renders(prop_history)</code> returning how many times a memoised component renders for a list of successive props dicts (the first always renders).`,
sig:"shallow_equal(a, b)",st:R`def shallow_equal(a, b):
    pass

def renders(prop_history):
    pass`,
setup:R`STYLE = {"color": "red"}
def history():
    return [{"title": "A", "style": STYLE}, {"title": "A", "style": STYLE}, {"title": "A", "style": {"color": "red"}}, {"title": "B", "style": STYLE}]`,
T:[["[shallow_equal({'a': 1}, {'a': 1}), shallow_equal({'a': [1]}, {'a': [1]}), shallow_equal({'a': 1}, {'a': 1, 'b': 2})]","[True, False, False]"],["renders(history())","3"],["renders([{'n': 1}] * 5)","1"]],
h:["isinstance(v, (int, float, str, bool, type(None))) → compare with ==."],
sol:R`PRIMS = (int, float, str, bool, type(None))

def shallow_equal(a, b):
    if a.keys() != b.keys():
        return False
    for k in a:
        x, y = a[k], b[k]
        if x is y:
            continue
        if isinstance(x, PRIMS) and isinstance(y, PRIMS) and x == y:
            continue
        return False
    return True

def renders(prop_history):
    count = 0
    for i, p in enumerate(prop_history):
        if i == 0 or not shallow_equal(prop_history[i - 1], p):
            count += 1
    return count`,
why:`Passing a new object or inline function as a prop ({color: "red"} written in render) defeats memoisation because it's a different object every time. Hoist constants or use useMemo/useCallback.`,
w:["Deep-comparing props on every render.","Compare props shallowly: same references, or equal primitives.",["Same keys","Identity for objects","Equality for primitives","Count changes"],"An identical-looking object literal is still a new reference."]});

P({id:"zf36",tp:"eng",c:"mobile.flutter",t:"Which widgets rebuild after setState?",d:"M",pr:2,p:`The widget tree is a dict name → list of children; <code>const_widgets</code> is a set of widgets created with const constructors. Write <code>rebuilt(tree, root, changed, const_widgets)</code>: calling setState on <code>changed</code> rebuilds it (even if it's a const widget itself) and its descendants, except that a const widget below it is skipped, with its whole subtree. Return the sorted list of rebuilt widget names.`,
sig:"rebuilt(tree, root, changed, const_widgets)",
setup:R`TREE = {"App": ["Home"], "Home": ["Header", "Counter", "Footer"], "Header": ["Logo", "Title"], "Counter": ["Text", "Button"], "Footer": ["Links"],
        "Logo": [], "Title": [], "Text": [], "Button": [], "Links": []}`,
T:[["rebuilt(TREE, 'App', 'Home', set())","['Button', 'Counter', 'Footer', 'Header', 'Home', 'Links', 'Logo', 'Text', 'Title']"],["rebuilt(TREE, 'App', 'Home', {'Header', 'Footer'})","['Button', 'Counter', 'Home', 'Text']"],["rebuilt(TREE, 'App', 'Counter', {'Button'})","['Counter', 'Text']"]],
h:["DFS from changed; don't descend into const widgets (the changed widget itself always rebuilds)."],
sol:R`def rebuilt(tree, root, changed, const_widgets):
    out, stack = [], [changed]
    while stack:
        w = stack.pop()
        if w != changed and w in const_widgets:
            continue
        out.append(w)
        stack.extend(tree.get(w, []))
    return sorted(out)`,
why:`setState high in the tree rebuilds everything below it. Moving state down to the widget that needs it, and marking static subtrees const, keeps rebuilds small and frames fast.`,
w:["Keeping all state at the top of the app.","Rebuilds flow down from the changed widget, stopping at const subtrees.",["Start at the changed widget","Visit children","Skip const subtrees"],"Rebuilding Home rebuilds Header even though nothing in it changed, unless it's const."]});

P({id:"zf37",tp:"eng",c:"mobile.pwa",t:"Is this web app installable?",d:"E",pr:2,p:`Write <code>install_problems(manifest, https, has_sw)</code> returning a sorted list of problems: "not https", "no service worker", "missing name" (neither name nor short_name), "missing start_url", "bad display" (display not in standalone, fullscreen, minimal-ui), "missing 192 icon" and "missing 512 icon" (an icon whose sizes string contains "192x192" / "512x512").`,
sig:"install_problems(manifest, https, has_sw)",
setup:R`GOOD = {"name": "Prep", "start_url": "/", "display": "standalone", "icons": [{"src": "a.png", "sizes": "192x192"}, {"src": "b.png", "sizes": "512x512"}]}`,
T:[["install_problems(GOOD, True, True)","[]"],["install_problems({'short_name': 'P', 'display': 'browser', 'icons': [{'sizes': '48x48 192x192'}]}, False, False)","['bad display', 'missing 512 icon', 'missing start_url', 'no service worker', 'not https']"],["install_problems({}, True, True)","['bad display', 'missing 192 icon', 'missing 512 icon', 'missing name', 'missing start_url']"]],
h:["Join all icon sizes strings and search them."],
sol:R`def install_problems(manifest, https, has_sw):
    p = []
    if not https:
        p.append("not https")
    if not has_sw:
        p.append("no service worker")
    if not (manifest.get("name") or manifest.get("short_name")):
        p.append("missing name")
    if not manifest.get("start_url"):
        p.append("missing start_url")
    if manifest.get("display") not in ("standalone", "fullscreen", "minimal-ui"):
        p.append("bad display")
    sizes = " ".join(i.get("sizes", "") for i in manifest.get("icons", []))
    for s in ("192", "512"):
        if f"{s}x{s}" not in sizes:
            p.append(f"missing {s} icon")
    return sorted(p)`,
why:`Browsers only offer "Install app" when the manifest, HTTPS and a service worker are all in place. A checker like this (or Lighthouse) saves a lot of "why isn't the install button showing?"`,
w:["Guessing why the install prompt doesn't appear.","Check each installability requirement and list what's missing.",["HTTPS","Service worker","Name and start_url","Display mode","Icon sizes"],"An icon entry can list several sizes in one string."]});

P({id:"zf38",tp:"eng",c:"mobile.sd",t:"Delta sync: merge server changes with local edits",d:"M",pr:2,p:`Write <code>sync(local, pending, server_changes)</code>. local maps id → record (dict with <code>v</code>, a version number). pending is the set of ids edited locally and not yet uploaded. server_changes is a list of records (with <code>id</code>, <code>v</code>, and <code>deleted</code> optional). For each change: if the id isn't pending, apply it (or delete), storing the record without its <code>id</code>, which is the key already; if it is pending and the server version is newer than the local base version, record a conflict and keep the local edit. Return <code>(new_local, conflicts_sorted)</code>, with each conflict id once. A pending id that isn't in local counts as version 0.`,
sig:"sync(local, pending, server_changes)",
setup:R`LOCAL = {1: {"title": "Milk", "v": 3}, 2: {"title": "Eggs (6)", "v": 2}, 3: {"title": "Bread", "v": 1}}
PENDING = {2}
CHANGES = [{"id": 1, "title": "Oat milk", "v": 4}, {"id": 2, "title": "Eggs", "v": 3}, {"id": 3, "deleted": True, "v": 2}, {"id": 4, "title": "Tea", "v": 1}]`,
T:[["sync(LOCAL, PENDING, CHANGES)","({1: {'title': 'Oat milk', 'v': 4}, 2: {'title': 'Eggs (6)', 'v': 2}, 4: {'title': 'Tea', 'v': 1}}, [2])"],["sync({}, set(), [])","({}, [])"],["sync({5: {'t': 'x', 'v': 9}}, {5}, [{'id': 5, 't': 'y', 'v': 9}])","({5: {'t': 'x', 'v': 9}}, [])"]],
h:["Build records without the 'id' key: {k: v for k, v in c.items() if k != 'id'}."],
sol:R`def sync(local, pending, server_changes):
    out = {k: dict(v) for k, v in local.items()}
    conflicts = set()
    for c in server_changes:
        i = c["id"]
        if i in pending:
            if c["v"] > out.get(i, {}).get("v", 0):
                conflicts.add(i)
            continue
        if c.get("deleted"):
            out.pop(i, None)
        else:
            out[i] = {k: v for k, v in c.items() if k != "id"}
    return out, sorted(conflicts)`,
why:`Offline-first apps download only what changed since the last sync and must not overwrite edits the user hasn't uploaded yet. Version numbers reveal when both sides changed the same record.`,
w:["Replacing local data with the server copy.","Apply server changes except where local edits are pending; flag real conflicts.",["Copy local state","Skip pending ids, noting conflicts","Apply updates and deletes"],"Same version on both sides isn't a conflict."]});

P({id:"zf39",tp:"eng",c:"mobile.push",t:"Collapse keys and notification limits",d:"M",pr:2,p:`Write <code>deliver(queue, max_visible=3)</code> for notifications that arrived while the phone was offline, oldest first: dicts with <code>id</code>, <code>collapse</code> (key or None) and <code>priority</code> ("high" or "normal"). Only the latest notification per collapse key survives (those with None never collapse). Then show at most max_visible: all high priority ones first (newest first), then normal ones (newest first). Return the list of ids shown.`,
sig:"deliver(queue, max_visible=3)",
setup:R`Q = [{"id": 1, "collapse": "score", "priority": "normal"}, {"id": 2, "collapse": None, "priority": "normal"},
     {"id": 3, "collapse": "score", "priority": "normal"}, {"id": 4, "collapse": None, "priority": "high"},
     {"id": 5, "collapse": "score", "priority": "normal"}, {"id": 6, "collapse": "chat", "priority": "high"}]`,
T:[["deliver(Q)","[6, 4, 5]"],["deliver(Q, 10)","[6, 4, 5, 2]"],["deliver([])","[]"]],
h:["Walk the queue remembering the last index per collapse key."],
sol:R`def deliver(queue, max_visible=3):
    latest = {}
    keep = []
    for i, n in enumerate(queue):
        if n["collapse"] is None:
            keep.append(i)
        else:
            latest[n["collapse"]] = i
    keep += latest.values()
    items = [queue[i] for i in sorted(keep, reverse=True)]
    high = [n["id"] for n in items if n["priority"] == "high"]
    normal = [n["id"] for n in items if n["priority"] != "high"]
    return (high + normal)[:max_visible]`,
why:`A live score sent ten times while you were offline should arrive as one notification with the latest score. Collapse keys and priorities are how push services avoid flooding the user.`,
w:["Showing every queued notification.","Keep only the newest per collapse key, then order by priority and recency.",["Collapse by key","Keep uncollapsible ones","High priority first","Cap the count"],"Collapsing is per key; notifications without a key all survive."]});
