// More for software engineering practice, data engineering/analytics and graphics: deeper notes, runnable examples,
// more questions with follow-ups, and new lessons on refactoring, data quality and product metrics.

MORE({id:"swe.cli",
deep:`<p><b>Everyday shell:</b> navigation (pwd, ls -la, cd, find), files (cp, mv, rm, mkdir -p, cat, less, head, tail -f), search (grep -rn, rg), pipes and redirection (|, &gt;, &gt;&gt;, 2&gt;&amp;1), processes (ps, top, kill, jobs, &amp;), environment (export, PATH, .bashrc/.zshrc), permissions (chmod, chown), networking (curl, ssh, scp), and archives (tar, zip). <b>Python projects:</b> a virtual environment per project (python -m venv .venv, or uv), pinned dependencies (requirements.txt or pyproject.toml with a lockfile). <b>Writing CLIs:</b> argparse (stdlib), click or typer; exit codes (0 success, non-zero failure) let scripts compose.</p>`,
ex:[{t:"A small command-line tool with argparse, subcommands and exit codes",code:R`import argparse
def build_parser():
    p = argparse.ArgumentParser(prog="todo", description="A tiny todo CLI")
    sub = p.add_subparsers(dest="cmd", required=True)
    add = sub.add_parser("add", help="add a task"); add.add_argument("title"); add.add_argument("--priority", type=int, default=3, choices=range(1, 6))
    ls = sub.add_parser("list", help="list tasks"); ls.add_argument("--all", action="store_true")
    return p
TASKS = []
def main(argv):
    try: args = build_parser().parse_args(argv)
    except SystemExit as e: return e.code                     # argparse exits 2 on bad usage
    if args.cmd == "add": TASKS.append((args.priority, args.title)); print(f"added {args.title!r} (p{args.priority})")
    elif args.cmd == "list": [print(f"p{p} {t}") for p, t in sorted(TASKS)]
    return 0
for argv in (["add", "write tests", "--priority", "1"], ["add", "refactor"], ["list"], ["add", "x", "--priority", "9"]):
    print(f"$ todo {' '.join(argv)}"); print("exit code:", main(argv), "\n")`,run:true}],
q:[{q:"What does 2>&1 mean, and what does command > out.log 2>&1 do?",a:`<p>File descriptor 1 is stdout and 2 is stderr. <code>2&gt;&amp;1</code> redirects stderr to wherever stdout currently points. So <code>command &gt; out.log 2&gt;&amp;1</code> sends both output and errors to out.log (order matters: redirect stdout first).</p>`,
 f:[["What does /dev/null do?","Discards anything written to it: command > /dev/null 2>&1 silences all output."]]},
 {q:"What is the PATH environment variable?",a:`<p>A colon-separated list of directories the shell searches, in order, for commands you type. If python resolves to the wrong version, an earlier PATH entry wins; <code>which python</code> shows which one. Activating a virtual environment puts its bin directory first.</p>`,
 f:[["Why might a cron job fail to find a command that works in your terminal?","Cron runs with a minimal PATH and environment; use absolute paths or set PATH in the crontab."]]}]});

MORE({id:"swe.git",
deep:`<p><b>Mental model:</b> git stores snapshots, not diffs. Objects are content-addressed by hash: <b>blobs</b> (file contents), <b>trees</b> (directories), <b>commits</b> (a tree + parent commits + message + author). Branches are movable pointers to commits; HEAD points to the current branch. Three areas: working directory → staging area (index) → repository. <b>Daily flow:</b> git switch -c feature, edit, git add -p (stage hunks), git commit, git pull --rebase, git push, open a pull request. Good commits are small, focused, with messages explaining why.</p>`,
ex:[{t:"Git's object model: hashing blobs, trees and commits like git does",code:R`import hashlib
def obj(kind, body: bytes):
    data = f"{kind} {len(body)}\0".encode() + body
    return hashlib.sha1(data).hexdigest()
blob = obj("blob", b"print('hello')\n")
print("blob for hello.py:", blob)              # same as: echo "print('hello')" | git hash-object --stdin
tree = obj("tree", b"100644 hello.py\0" + bytes.fromhex(blob))
commit1 = obj("commit", f"tree {tree}\nauthor Dev <dev@example.com> 1700000000 +0000\ncommitter Dev <dev@example.com> 1700000000 +0000\n\nAdd hello\n".encode())
print("tree:", tree); print("commit:", commit1)
blob2 = obj("blob", b"print('hello, world')\n")
print("a small edit gives a completely different blob:", blob2)
branches = {"main": commit1}; HEAD = "main"
print("a branch is just a name pointing at a commit:", branches, "HEAD ->", HEAD)`,run:true}],
q:[{q:"What's the difference between git merge and git rebase?",a:`<p>Merge creates a merge commit joining two histories, preserving exactly what happened (non-linear history). Rebase replays your commits on top of the target branch, creating new commits with new hashes for a linear history. Rule: don't rebase commits others have based work on (shared branches); rebasing your local feature branch onto main before merging is common.</p>`,
 f:[["What does git pull --rebase do?","Fetches, then rebases your local unpushed commits on top of the updated remote branch, avoiding needless merge commits."]]},
 {q:"How do you undo things in git?",a:`<p>Unstage: git restore --staged file. Discard working changes: git restore file. Amend the last commit (unpushed): git commit --amend. Undo a pushed commit safely: git revert &lt;sha&gt; (new commit that reverses it). Move a branch back (local only): git reset --soft/--mixed/--hard &lt;sha&gt;. Recover "lost" commits: git reflog.</p>`,
 f:[["Why prefer revert over reset on shared branches?","Reset rewrites history others already have; revert adds a new commit and keeps everyone in sync."]]}],
fx:{0:[["How do you avoid conflicts in the first place?","Small, short-lived branches, frequent integration with main, and agreeing on formatting tools so whitespace changes don't collide."]]}});

MORE({id:"swe.gitadv",
deep:`<p><b>Power tools:</b> interactive rebase (squash, reorder, reword, drop commits before merging), cherry-pick (copy a commit to another branch, e.g. a hotfix), bisect (binary search for the commit that introduced a bug; automate with git bisect run ./test.sh), stash, reflog (every position HEAD has been: the safety net), blame and log -S (find when a line or string changed), worktrees (several branches checked out at once), submodules and sparse checkout for big repositories, and hooks (pre-commit for linting). Force-push safely with --force-with-lease.</p>`,
ex:[{t:"git bisect is binary search over commits",code:R`commits = [f"c{i:03}" for i in range(200)]
FIRST_BAD = 137                                    # unknown to us: the commit that introduced the bug
def test_passes(commit): return int(commit[1:]) < FIRST_BAD
good, bad, steps = 0, len(commits) - 1, 0           # we know c000 was good and c199 is bad
while bad - good > 1:
    mid = (good + bad) // 2; steps += 1
    ok = test_passes(commits[mid])
    print(f"step {steps}: testing {commits[mid]} -> {'good' if ok else 'bad'}")
    if ok: good = mid
    else: bad = mid
print(f"first bad commit: {commits[bad]} found in {steps} tests (vs up to {len(commits)} checking one by one)")`,run:true}],
q:[{q:"What's --force-with-lease and why prefer it to --force?",a:`<p>--force overwrites the remote branch unconditionally, discarding commits others pushed since your last fetch. --force-with-lease only overwrites if the remote branch is still where you last saw it, failing otherwise, so you don't silently destroy a teammate's work.</p>`,
 f:[["When do you need to force-push at all?","After rewriting your own branch's history (rebase, amend, squash) that you had already pushed."]]}],
fx:{0:[["One test run takes half an hour. How do you get the answer sooner?","Eight steps, one after the other, take four hours. With three computers, I test three commits at once: at a quarter, at half and at three quarters of the list. Each round leaves only a quarter of the commits, so four rounds are enough: two hours. Often it's easier to make the list shorter first. <code>git bisect start -- payment/</code> looks only at commits that changed something in that folder."]]}});

MORE({id:"swe.clean",
deep:`<p><b>Habits that make code readable:</b> intention-revealing names (no abbreviations or type prefixes), small functions doing one thing at one level of abstraction, early returns instead of deep nesting, no magic numbers (named constants), avoid flag arguments (split the function), keep side effects visible, prefer pure functions for logic, comments that explain why (not what), consistent formatting (black/ruff), and deleting dead code. DRY, but don't abstract after a single repetition: wait until the pattern is clear (rule of three).</p>`,
ex:[{t:"Before and after: guard clauses, named constants and smaller functions",code:R`def proc(o, f):                                       # before
    if o is not None:
        if o["items"]:
            t = 0
            for i in o["items"]: t += i["p"] * i["q"]
            if f: t = t * 0.9
            if t > 100: t = t - 5
            return round(t, 2)
        else: return 0
    else: return 0

LOYALTY_DISCOUNT = 0.10
BIG_ORDER_THRESHOLD, BIG_ORDER_REBATE = 100, 5
def subtotal(items): return sum(item["p"] * item["q"] for item in items)
def order_total(order, is_loyal_customer):           # after
    if not order or not order["items"]: return 0
    total = subtotal(order["items"])
    if is_loyal_customer: total *= 1 - LOYALTY_DISCOUNT
    if total > BIG_ORDER_THRESHOLD: total -= BIG_ORDER_REBATE
    return round(total, 2)
order = {"items": [{"p": 40, "q": 2}, {"p": 15, "q": 3}]}
for loyal in (False, True): print(proc(order, loyal), order_total(order, loyal), "(same behaviour)")
print(proc(None, True), order_total(None, True))`,run:true}],
q:[{q:"When is a comment a code smell, and when is it valuable?",a:`<p>A smell when it restates what the code does or apologises for confusing code (rename or refactor instead), or when it's out of date. Valuable when it explains why: business rules, non-obvious constraints, workarounds with links to bugs, performance trade-offs, and public API documentation (docstrings).</p>`,
 f:[["Give an example of a valuable comment.","# Retry 3 times: the payment provider returns transient 502s during their nightly maintenance (ticket PAY-123)."]]}],
fx:{0:[["A function is called <code>get_user</code>, but it creates the user if there is none. Is that readable?","No, although the name is short and clear. Readers trust it and don't look inside. So somebody calls it only to check whether a user exists, and creates one by accident. Call it <code>get_or_create_user</code>, or make two functions out of it. A name that says too little costs a minute. A name that says something wrong costs a bug."]]}});

CON({id:"swe.refactor",d:"swe",lv:2,after:"swe.clean",n:"Refactoring safely",
eli5:`Refactoring is tidying a room without throwing anything away: everything still works the same, it's just easier to find things. The trick is to tidy one shelf at a time and check nothing broke after each shelf.`,
body:`<p><b>Refactoring</b> changes code structure without changing behaviour. Do it in small steps, each verified by tests.</p>
<ul><li><b>Safety net first:</b> if tests are missing, write characterisation tests that pin current behaviour (even odd behaviour) before changing anything.</li>
<li><b>Common moves:</b> rename, extract function/variable/class, inline, move method, replace conditional with polymorphism or a lookup table, introduce parameter object, replace magic values with constants, split a long function or class.</li>
<li><b>Smells that invite refactoring:</b> long functions, large classes, duplicated logic, long parameter lists, feature envy (a method using another class's data more than its own), shotgun surgery (one change touches many files), primitive obsession.</li>
<li><b>Large changes:</b> strangler fig (route functionality to new code piece by piece), branch by abstraction (introduce an interface, switch implementations behind it), parallel run (compare old and new outputs) and feature flags.</li>
<li><b>Discipline:</b> separate refactoring commits from behaviour changes; refactor when you're about to change an area (the boy-scout rule), not as a giant rewrite.</li></ul>`,
keys:["Refactoring = same behaviour, better structure.","Tests first (characterisation tests for legacy code).","Small steps, each verified; separate from feature commits.","Big rewrites: strangler fig, branch by abstraction, parallel runs."],
q:[{q:"You must change a 2,000-line legacy function with no tests. How do you proceed?",a:`<p>Write characterisation tests around it first: call it with representative inputs (from logs or production samples) and record outputs as expected values, including edge cases. Then make small, safe refactorings (extract smaller functions, rename variables) with tests running after each, ideally using IDE automated refactorings. Only when the area is understandable, make the behaviour change, in a separate commit.</p>`,
 f:[["What if the function has side effects like database writes?","Introduce seams: pass dependencies in (or wrap them) so tests can substitute fakes and record calls."],["What's a seam?","A place where you can change behaviour without editing the code there, such as an injected dependency or an overridable method."]]},
 {q:"When should you rewrite instead of refactor?",a:`<p>Rarely: when the technology is truly obsolete or the design can't support essential requirements. Rewrites lose embedded knowledge (bug fixes, edge cases) and freeze feature delivery. Prefer incremental replacement with the strangler fig pattern, so value ships continuously and you can stop at any point.</p>`,
 f:[["How does the strangler fig pattern work for a web app?","Put a router or proxy in front; move one route or feature at a time to the new system until the old one handles nothing and can be removed."]]},
 {q:"How do you convince a team or manager to spend time on refactoring?",a:`<p>Tie it to outcomes: slower delivery, frequent bugs or incidents in a module, onboarding pain. Use data (change failure rate, time spent in that area, bug counts), propose incremental work attached to upcoming features rather than a big pause, and agree on a budget (e.g. some capacity per sprint).</p>`,
 f:[["What's technical debt, in one sentence?","The future cost of choosing a quicker or easier solution now, paid as interest until it's addressed."]]}],
ex:[{t:"Characterisation test, then replace a conditional chain with a lookup table",code:R`def shipping_cost(country, weight_kg, express):          # legacy code
    if country == "US":
        if express: return 25 + weight_kg * 2
        else: return 5 + weight_kg * 1
    elif country == "CA":
        if express: return 30 + weight_kg * 2.5
        else: return 8 + weight_kg * 1.2
    else:
        if express: return 50 + weight_kg * 4
        else: return 20 + weight_kg * 2
cases = [(c, w, e) for c in ("US", "CA", "FR") for w in (0, 1, 7.5) for e in (False, True)]
recorded = {case: shipping_cost(*case) for case in cases}       # 1) pin current behaviour

RATES = {("US", False): (5, 1), ("US", True): (25, 2), ("CA", False): (8, 1.2), ("CA", True): (30, 2.5),
         ("*", False): (20, 2), ("*", True): (50, 4)}
def shipping_cost_v2(country, weight_kg, express):              # 2) refactor
    base, per_kg = RATES.get((country, express)) or RATES[("*", express)]
    return base + weight_kg * per_kg
mismatches = [c for c in cases if shipping_cost_v2(*c) != recorded[c]]   # 3) verify
print(f"{len(cases)} characterisation cases, mismatches: {mismatches or 'none'}")
RATES[("MX", False)], RATES[("MX", True)] = (10, 1.5), (35, 3)            # adding a country is now one line
print("MX standard 2 kg:", shipping_cost_v2("MX", 2, False))`,run:true}],
rel:{c:["swe.clean","swe.testing","lld.solid"]}});

MORE({id:"swe.testing",
deep:`<p><b>The test pyramid:</b> many fast unit tests, fewer integration tests (real database, real HTTP between components), few end-to-end tests (full system through the UI). <b>Good tests</b> are fast, deterministic, isolated, readable (arrange-act-assert), and test behaviour through public interfaces, not implementation details. <b>Test doubles:</b> stubs (canned answers), mocks (verify interactions), fakes (working lightweight implementations like an in-memory repository). <b>Also:</b> property-based tests (Hypothesis), contract tests between services, snapshot tests, load tests, and mutation testing to judge test quality. Coverage shows what's untested, not that tests are good.</p>`,
ex:[{t:"unittest with a mocked payment gateway and a fake repository",code:R`import unittest
from unittest.mock import Mock
class InMemoryOrders:                                  # a fake
    def __init__(self): self.saved = {}
    def save(self, order): self.saved[order["id"]] = order
class CheckoutService:
    def __init__(self, gateway, orders): self.gateway, self.orders = gateway, orders
    def checkout(self, order):
        if order["total"] <= 0: raise ValueError("empty order")
        result = self.gateway.charge(order["customer"], order["total"])
        order["status"] = "paid" if result["ok"] else "failed"
        self.orders.save(order); return order["status"]
class CheckoutTests(unittest.TestCase):
    def setUp(self):
        self.gateway = Mock(); self.orders = InMemoryOrders()
        self.svc = CheckoutService(self.gateway, self.orders)
    def test_successful_charge_marks_order_paid(self):
        self.gateway.charge.return_value = {"ok": True}
        self.assertEqual(self.svc.checkout({"id": 1, "customer": "c1", "total": 50}), "paid")
        self.gateway.charge.assert_called_once_with("c1", 50)
    def test_declined_charge_marks_order_failed(self):
        self.gateway.charge.return_value = {"ok": False}
        self.svc.checkout({"id": 2, "customer": "c1", "total": 50})
        self.assertEqual(self.orders.saved[2]["status"], "failed")
    def test_empty_order_is_rejected_without_charging(self):
        with self.assertRaises(ValueError): self.svc.checkout({"id": 3, "customer": "c1", "total": 0})
        self.gateway.charge.assert_not_called()
unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(CheckoutTests))`,run:true}],
q:[{q:"What makes a test flaky, and how do you fix flaky tests?",a:`<p>Non-determinism: timing and sleeps, dependence on test order or shared state, real network calls, current time and time zones, random data without seeds, concurrency, and unordered collections compared as ordered. Fix by controlling inputs (inject clocks, seeds, fakes), waiting for conditions instead of sleeping, isolating state per test, and quarantining while fixing rather than ignoring failures.</p>`,
 f:[["Why are flaky tests so harmful?","People stop trusting the suite and start ignoring real failures."]]},
 {q:"What is property-based testing?",a:`<p>Instead of hand-picked examples, you state properties that should hold for all inputs (sorting returns a permutation in order; decode(encode(x)) == x), and a library such as Hypothesis generates many random inputs, shrinking any failure to a minimal counterexample. It finds edge cases you wouldn't think of.</p>`,
 f:[["Give a property for a function that reverses a list.","reverse(reverse(xs)) == xs, and len(reverse(xs)) == len(xs)."]]}],
fx:{0:[["The provider changes its API, and nobody has touched your code. Which of these tests notices it?","Only those that really talk to the provider, so the ones against its sandbox. The unit tests ask your fake, and the fake still answers as before: they stay green. That's why the sandbox tests should also run every night, and not only when somebody changes the code. If one turns red, change the fake first. Then the unit tests show you which parts of your code have to follow."]]}});

MORE({id:"swe.tdd",
deep:`<p><b>Red → green → refactor:</b> write a small failing test for the next bit of behaviour, write the simplest code to pass it, then clean up with the tests as a safety net. Benefits: design pressure toward small, decoupled units with clear interfaces; tests that actually test behaviour; a fast feedback loop. It fits well-understood logic (parsers, pricing rules, algorithms) better than exploratory UI work or spikes. Variants: outside-in (start from an acceptance test) and inside-out.</p>`,
ex:[{t:"TDD in miniature: growing a string calculator test by test",code:R`def add(numbers: str) -> int:
    if not numbers: return 0
    delims = [","]
    if numbers.startswith("//"):
        header, numbers = numbers.split("\n", 1); delims.append(header[2:])
    for d in delims[1:] + ["\n"]: numbers = numbers.replace(d, ",")
    values = [int(n) for n in numbers.split(",")]
    negatives = [v for v in values if v < 0]
    if negatives: raise ValueError(f"negatives not allowed: {negatives}")
    return sum(v for v in values if v <= 1000)
tests = [("", 0, "empty string is 0"), ("4", 4, "single number"), ("1,2", 3, "two numbers"),
         ("1\n2,3", 6, "newlines as separators"), ("//;\n1;2", 3, "custom delimiter"), ("2,1001", 2, "ignore > 1000")]
for i, (inp, expected, name) in enumerate(tests, 1):
    status = "pass" if add(inp) == expected else "FAIL"
    print(f"cycle {i}: {name:24} {status}")
try: add("1,-2,-3")
except ValueError as e: print("cycle 7: negatives raise ->", e)`,run:true}],
q:[{q:"How do you test-drive code that depends on the current time?",a:`<p>Inject time instead of calling datetime.now() inside the logic: pass a clock object or a now parameter. Tests supply fixed times (including edge cases like month ends, DST changes, leap days); production passes the real clock. Libraries like freezegun can patch time, but injection keeps the design explicit.</p>`,
 f:[["What other hidden inputs should be injected the same way?","Randomness (seeded generators), environment and configuration, and IDs or UUID generation."]]}],
fx:{0:[["An AI assistant writes the code in seconds. Is it still worth writing the test first?","Yes, perhaps more than before. The test says what I want before I've seen any code, and the assistant can run it and repair its own mistakes. But it may also take the short way: change the test, or return the right number for exactly this input. So I choose the examples myself and read every change to them. And I keep back a few cases that it hasn't seen."]]}});

MORE({id:"swe.debug",
deep:`<p><b>A method:</b> reproduce reliably (smallest input, exact versions and environment); read the error and stack trace carefully; form a hypothesis and test it (one change at a time); narrow down by bisection (git bisect, commenting out halves, binary search over data); inspect state (debugger breakpoints with pdb/breakpoint(), logging with context); question assumptions (is the code you're reading the code that's running? caches, stale builds, config); explain it to someone (rubber duck); once fixed, add a regression test and look for the same bug elsewhere.</p>`,
ex:[{t:"Bisecting the input to find the record that crashes a function",code:R`records = [{"id": i, "price": str(i * 1.5)} for i in range(1000)]
records[613]["price"] = "1,299.00"                         # the culprit hides in the data
def process(batch): return sum(float(r["price"]) for r in batch)
def crashes(batch):
    try: process(batch); return False
    except ValueError: return True
lo, hi, steps = 0, len(records), 0
while hi - lo > 1:                                          # keep the half that still crashes
    mid = (lo + hi) // 2; steps += 1
    if crashes(records[lo:mid]): hi = mid
    else: lo = mid
print(f"culprit after {steps} steps: record {records[lo]}")
import traceback
try: process(records)
except ValueError:
    print("the stack trace's last line already pointed at the cause:", traceback.format_exc().strip().splitlines()[-1])`,run:true}],
q:[{q:"A bug only happens in production, not locally. How do you approach it?",a:`<p>Gather evidence first: logs, traces and metrics around failing requests; error tracking with stack traces and context; what's different (data volume and shape, configuration, environment variables, versions, concurrency, time zones, network, permissions). Try reproducing with production-like data in staging; add targeted logging or feature-flagged diagnostics; check recent deploys and config changes. Avoid debugging by guesswork deploys.</p>`,
 f:[["Which differences cause most 'works on my machine' bugs?","Configuration and environment, data that local fixtures don't cover, and concurrency or timing under real load."]]}],
fx:{0:[["One line looks wrong to you, but whoever wrote it has left the company. Do you dare to change it?","Not before I know why it's there. <code>git blame</code> shows the last commit that changed it, and the message or the ticket often gives the reason. A strange line is often the repair of an older bug. If that reason is gone, I change the line and run the tests. If there's no test, I first write one for what the code does now, to see what my change breaks."]]}});

MORE({id:"swe.regex",
deep:`<p><b>Building blocks:</b> literals, character classes ([a-z], \\d, \\w, \\s, .), anchors (^, $, \\b), quantifiers (*, +, ?, {m,n}; add ? for lazy), groups (capturing (...), named (?P&lt;name&gt;...), non-capturing (?:...)), alternation (a|b), lookarounds ((?=...), (?&lt;=...)), and flags (re.IGNORECASE, re.MULTILINE, re.VERBOSE for commented patterns). <b>Python:</b> re.search (anywhere), re.match (start), re.fullmatch, re.findall, re.finditer, re.sub with functions, and re.compile for reuse. <b>Pitfalls:</b> greedy matching, catastrophic backtracking (nested quantifiers like (a+)+), and parsing HTML/JSON with regex (use a parser).</p>`,
ex:[{t:"Named groups, verbose patterns, lazy vs greedy, and substitution with a function",code:R`import re
log = "2026-03-15 10:42:07 ERROR [payments] timeout after 3021ms user=42 order=A-991"
pattern = re.compile(r"""
    (?P<date>\d{4}-\d{2}-\d{2})\s(?P<time>[\d:]{8})\s
    (?P<level>[A-Z]+)\s\[(?P<service>\w+)\]\s
    (?P<msg>.*?)\s(?P<ms>\d+)ms""", re.VERBOSE)
m = pattern.search(log); print(m.groupdict())
print("key=value pairs:", dict(re.findall(r"(\w+)=([\w-]+)", log)))
html = "<b>bold</b> and <b>more</b>"
print("greedy:", re.findall(r"<b>(.*)</b>", html), "| lazy:", re.findall(r"<b>(.*?)</b>", html))
print(re.sub(r"\b(\d{4})(\d{4})(\d{4})(\d{4})\b", lambda m: "**** **** **** " + m.group(4), "card 4111111111111111 used"))
print("whole-word match:", re.findall(r"\bcat\b", "cat concatenate bobcat cat."))`,run:true}],
q:[{q:"What is catastrophic backtracking?",a:`<p>Patterns with nested or overlapping quantifiers, like (a+)+$ or (\\w+\\s?)*$, can take exponential time on inputs that almost match, because the engine tries every way of splitting the input before failing. This enables ReDoS attacks. Avoid ambiguous nesting, use possessive quantifiers or atomic groups (Python 3.11+), set input length limits, or use linear-time engines (RE2).</p>`,
 f:[["Why does a failing match trigger it more than a succeeding one?","A success returns at the first working split; a failure must exhaust all of them."]]}],
fx:{0:[[R`Two tweets both show #café, but for one of them your code returns only "cafe". How can that be?`,R`There are two ways to store the é: as one character, or as an e with a separate accent behind it. On the screen, both look the same. <code>\w</code> fits the first one, but the separate accent isn't a letter, so there the match ends too early. <code>unicodedata.normalize("NFC", text)</code> joins the two before you search. Without it, you would also count one tag as two different ones.`]]}});

MORE({id:"swe.review",
deep:`<p><b>What to check, in priority order:</b> correctness (does it do what's intended, edge cases, error handling), design (fits the architecture, right abstractions, not over-engineered), security (input validation, authorisation, secrets, injection), tests (meaningful, cover the change), performance where relevant (N+1 queries, unbounded loops), readability and naming, and operability (logging, metrics, migrations, rollback). <b>Etiquette:</b> small PRs (under ~400 lines) get better reviews; authors explain context and testing; reviewers ask questions, separate blocking issues from nits, and praise good work; automate style with linters.</p>`,
ex:[{t:"Spot the issues: a reviewer's checklist applied to a diff",code:R`diff = '''
+def get_user_orders(request):
+    user_id = request.args["user_id"]
+    orders = db.execute(f"SELECT * FROM orders WHERE user_id = {user_id}")
+    result = []
+    for o in orders:
+        o["items"] = db.execute("SELECT * FROM items WHERE order_id = ?", o["id"])
+        result.append(o)
+    print("fetched", len(result))
+    return result
'''
checks = [("f\"SELECT", "SQL built with an f-string: SQL injection, use parameters"),
          ('request.args["user_id"]', "authorisation: any caller can read any user's orders (IDOR); use the session user"),
          ("for o in orders:\n+        o[\"items\"] = db.execute", "N+1 queries: fetch items in one query or a join"),
          ("print(", "use structured logging, not print"),
          ("SELECT *", "SELECT * returns unneeded columns; list them"),
          ("return result", "no pagination: unbounded response size")]
for needle, comment in checks:
    if needle in diff: print("-", comment)`,run:true}],
q:[{q:"How do you give feedback on code you strongly disagree with?",a:`<p>Focus on the code and outcomes, not the person; ask questions to understand the reasoning ("what led you to...?"); explain your concern with concrete risks or examples; suggest an alternative; label severity (blocking vs suggestion); and move large design disagreements to a quick conversation rather than a long comment thread, then record the decision.</p>`,
 f:[["What should happen if reviews regularly uncover design problems late?","Discuss design earlier: a short design doc or a draft PR before most of the code is written."]]}],
fx:{0:[["You have fifteen minutes, and the change has 800 lines. What do you do?","I say it openly: in this time, I can't review all of it. If it can wait, I ask for smaller parts. If it can't, I go where a mistake costs most: money, logins, deleting data, changes to the database. Then I check which cases the tests leave out. At the end, I write down what I haven't read, so that nobody takes my OK for more than it is."]]}});

MORE({id:"swe.designdoc",
deep:`<p><b>Typical structure:</b> context and problem; goals and non-goals; proposed design (architecture diagram, data model, APIs, key flows); alternatives considered and why they were rejected; trade-offs and risks; security, privacy and threat model; scalability and cost estimates; observability and rollout plan (migrations, flags, backfills, rollback); open questions; and milestones. Keep it as short as the decision allows; circulate early for feedback; record decisions in ADRs (architecture decision records) for the long term.</p>`,
ex:[{t:"Generate a design doc skeleton with the questions each section must answer",code:R`SECTIONS = {
    "Context": "What problem, for whom, and why now? Link data showing the pain.",
    "Goals / non-goals": "What success looks like (measurable), and what we deliberately won't do.",
    "Proposal": "Architecture, data model, APIs, key flows; a diagram.",
    "Alternatives": "At least two other options and why not.",
    "Trade-offs and risks": "What gets worse? What could go wrong? Mitigations.",
    "Security and privacy": "New data? Trust boundaries? Threats (STRIDE)?",
    "Scale and cost": "Back-of-envelope load, storage and monthly cost.",
    "Rollout": "Flags, migrations, backfill, monitoring, rollback plan.",
    "Open questions": "What we need reviewers to weigh in on.",
}
def skeleton(title, author):
    out = [f"# {title}", f"Author: {author} | Status: Draft | Reviewers: ?", ""]
    for name, prompt in SECTIONS.items(): out += [f"## {name}", f"_{prompt}_", ""]
    return "\n".join(out)
print(skeleton("Move notifications to a queue-based service", "platform team"))`,run:true}],
q:[{q:"What's an ADR and how does it differ from a design doc?",a:`<p>An architecture decision record is a short document capturing one significant decision: context, the decision, alternatives and consequences, numbered and kept in the repository. Design docs explore and propose a whole design before building; ADRs are the lasting log of what was decided and why, useful for future engineers wondering "why is it like this?".</p>`,
 f:[["What happens when a decision changes?","Write a new ADR that supersedes the old one, linking both; never edit history away."]]}],
fx:{0:[["When is a design doc overkill?","Small, reversible changes inside one team's code; a good PR description is enough."]]}});

MORE({id:"swe.agile",
deep:`<p><b>Scrum:</b> fixed-length sprints (1–4 weeks, often 2), roles (product owner, scrum master, developers), events (planning, daily stand-up, review, retrospective), artefacts (product backlog, sprint backlog, increment). <b>Kanban:</b> continuous flow with work-in-progress limits, focus on cycle time. <b>Practices across both:</b> user stories with acceptance criteria, splitting work into thin vertical slices, estimation (story points, t-shirt sizes, or just counting items), definition of done, and retrospectives that produce concrete actions. The point is short feedback loops and adapting, not ceremonies.</p>`,
ex:[{t:"Forecasting delivery from past throughput with a Monte Carlo simulation",code:R`import random
random.seed(11)
weekly_done = [4, 6, 3, 5, 7, 2, 5, 6]               # stories finished in recent weeks
backlog = 40
def weeks_to_finish():
    left, weeks = backlog, 0
    while left > 0: left -= random.choice(weekly_done); weeks += 1
    return weeks
runs = sorted(weeks_to_finish() for _ in range(5000))
for pct in (50, 85, 95):
    print(f"{pct}% chance to finish {backlog} stories within {runs[int(len(runs) * pct / 100) - 1]} weeks")
print("average-velocity guess:", backlog / (sum(weekly_done) / len(weekly_done)), "weeks (hides the uncertainty)")`,run:true}],
q:[{q:"What makes a good user story?",a:`<p>It describes value from a user's perspective ("As a shopper, I want to save my cart so I can finish later"), is small enough to finish in a few days, has clear acceptance criteria (given/when/then), and is independently valuable and testable (INVEST: independent, negotiable, valuable, estimable, small, testable). Split large stories into thin end-to-end slices rather than layers (not "build the database part").</p>`,
 f:[["Why slice vertically instead of by layer?","Each slice delivers something usable and testable end to end, giving earlier feedback and less integration risk."]]}],
fx:{0:[["On day three of the sprint, you see that your story will take twice as long. What do you do?",R`I say so at the next stand-up, not on the last day, and I bring a suggestion: "The refunds are harder than we thought. We could leave them out for now, or Ana helps me for a day." On day three, the team can still change something. On the last day, all I can do is explain.`]]}});

MORE({id:"swe.semver",
deep:`<p><b>Semantic versioning MAJOR.MINOR.PATCH:</b> patch for backward-compatible bug fixes, minor for backward-compatible features, major for breaking changes; pre-releases (2.0.0-rc.1). <b>Constraints:</b> ^1.4.2 allows &lt;2.0.0; ~1.4.2 allows &lt;1.5.0; Python uses ~=1.4.2 and ranges like &gt;=1.4,&lt;2. <b>Dependency management:</b> declare ranges in libraries (so users can resolve), pin exact versions with a lockfile in applications (reproducible deploys), update regularly with bots and CI, read changelogs for majors. 0.x versions make no stability promise. Calendar versioning (as in Ubuntu 24.04) suits some projects.</p>`,
ex:[{t:"Parsing versions and resolving the newest version allowed by a constraint",code:R`import re
def parse(v):
    m = re.fullmatch(r"(\d+)\.(\d+)\.(\d+)(?:-([\w.]+))?", v)
    major, minor, patch, pre = m.groups()
    return (int(major), int(minor), int(patch), 0 if pre else 1, pre or "")   # pre-releases sort before releases
def allowed(v, constraint):
    op, base = constraint[0], parse(constraint[1:]); x = parse(v)
    if x[3] == 0: return False                                   # skip pre-releases unless asked
    if op == "^": return base[:3] <= x[:3] and x[0] == base[0]
    if op == "~": return base[:3] <= x[:3] and x[:2] == base[:2]
    raise ValueError(op)
available = ["1.4.1", "1.4.2", "1.4.9", "1.5.0", "1.9.3", "2.0.0-rc.1", "2.0.0", "2.1.0"]
for c in ("^1.4.2", "~1.4.2", "^2.0.0"):
    ok = [v for v in available if allowed(v, c)]
    print(f"{c:7} -> resolves to {max(ok, key=parse)} (allowed: {ok})")
print("sorted:", sorted(["1.10.0", "1.2.0", "1.9.0", "2.0.0-rc.1", "2.0.0"], key=parse))`,run:true}],
q:[{q:"Why do applications pin exact versions while libraries specify ranges?",a:`<p>An application wants reproducible builds: the same versions in CI and production, updated deliberately. A library is installed alongside many other packages; if it pinned exact versions, users would face unresolvable conflicts, so it declares the widest range it supports and lets the application's lockfile choose.</p>`,
 f:[["What's a diamond dependency conflict?","Two of your dependencies require incompatible versions of the same third package."]]}],
fx:{0:[["A security hole turns up in 1.4.2, and only 2.0.0 repairs it. You need two weeks for the switch. What now?","First I check whether strangers can reach the hole at all: perhaps we never call that part. If they can, I close the way in today: I switch the feature off, or filter the input before it gets there. I also ask the project to repair the old line, as 1.4.3: many do that. And I start the switch all the same: nobody looks after an old line for ever."]]}});

MORE({id:"swe.vscode",
deep:`<p><b>A productive Python setup:</b> pyproject.toml as the single configuration file; a virtual environment (uv or venv); ruff for linting and formatting; mypy or pyright for types; pytest with coverage; pre-commit hooks running these on every commit; editor integration (Python and Pylance extensions, format on save, debugger configurations); a Makefile or task runner for common commands; EditorConfig; and CI running the same checks. Learn your editor's power features: multi-cursor, go to definition and references, rename symbol, command palette, integrated terminal and debugger.</p>`,
ex:[{t:"Reading a pyproject.toml with tomllib to see a project's tool configuration",code:R`import tomllib
pyproject = '''
[project]
name = "shop-api"
version = "0.4.0"
requires-python = ">=3.12"
dependencies = ["fastapi>=0.115", "sqlalchemy>=2.0", "pydantic>=2.8"]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff>=0.6", "mypy>=1.11", "pre-commit>=3.8"]

[tool.ruff]
line-length = 100
lint.select = ["E", "F", "I", "B", "UP"]

[tool.mypy]
strict = true

[tool.pytest.ini_options]
addopts = "-q --strict-markers"
'''
cfg = tomllib.loads(pyproject)
print(cfg["project"]["name"], cfg["project"]["version"], "needs Python", cfg["project"]["requires-python"])
print("runtime deps:", cfg["project"]["dependencies"])
print("dev tools:", cfg["project"]["optional-dependencies"]["dev"])
print("ruff rules:", cfg["tool"]["ruff"]["lint.select"] if "lint.select" in cfg["tool"]["ruff"] else cfg["tool"]["ruff"]["lint"]["select"])
print("mypy strict:", cfg["tool"]["mypy"]["strict"])`,run:true}],
q:[{q:"What do pre-commit hooks give a team?",a:`<p>Checks (formatting, linting, type checks, secret scanning, trailing whitespace) run automatically before each commit, so problems are caught in seconds on the developer's machine instead of minutes later in CI or in review, and the codebase stays consistent. CI should run the same hooks so nothing slips through.</p>`,
 f:[["Why run them in CI too?","Hooks can be skipped locally (--no-verify) or not installed."]]}]});

// ---------- Data ----------

MORE({id:"data.intro",
deep:`<p><b>The modern data stack:</b> sources (application databases, events, SaaS tools) → ingestion (CDC with Debezium, batch extract tools like Fivetran/Airbyte, event streams via Kafka) → storage (warehouse or lakehouse: Snowflake, BigQuery, Databricks, Redshift; object storage with Iceberg/Delta tables) → transformation (SQL models with dbt, Spark) → serving (BI dashboards, reverse ETL back to tools, ML features, data APIs). Cross-cutting: orchestration (Airflow, Dagster), data quality and observability, catalogs and lineage, governance and access control. <b>Roles:</b> data engineer (pipelines and platforms), analytics engineer (modelled, tested datasets), data analyst (questions and dashboards), data scientist (experiments, models), ML engineer (production ML).</p>`,
ex:[{t:"A pipeline end to end in miniature: extract, transform, load, then answer a question",code:R`import sqlite3, json, csv, io
raw_events = '''{"user": "u1", "event": "signup", "ts": "2026-03-01"}
{"user": "u1", "event": "purchase", "ts": "2026-03-03", "amount": 30}
{"user": "u2", "event": "signup", "ts": "2026-03-02"}
{"user": "u2", "event": "purchase", "ts": "2026-03-09", "amount": "12.5"}
{"user": "u3", "event": "signup", "ts": "2026-03-05"}'''
crm_csv = "user,country\nu1,DE\nu2,IN\nu3,US\n"
events = [json.loads(l) for l in raw_events.splitlines()]                   # extract
countries = {r["user"]: r["country"] for r in csv.DictReader(io.StringIO(crm_csv))}
rows = [(e["user"], e["event"], e["ts"], float(e.get("amount", 0)), countries[e["user"]]) for e in events]   # transform
wh = sqlite3.connect(":memory:")
wh.execute("CREATE TABLE fct_events(user_id TEXT, event TEXT, ts TEXT, amount REAL, country TEXT)")
wh.executemany("INSERT INTO fct_events VALUES (?,?,?,?,?)", rows)              # load
print(wh.execute("""SELECT country, SUM(event = 'signup') AS signups,
                    COUNT(DISTINCT CASE WHEN event = 'purchase' THEN user_id END) AS buyers, SUM(amount) AS revenue
                    FROM fct_events GROUP BY country ORDER BY revenue DESC""").fetchall())`,run:true}],
q:[{q:"What is change data capture (CDC) and why is it preferred over nightly full exports?",a:`<p>CDC reads the database's transaction log (PostgreSQL WAL, MySQL binlog) and streams every insert, update and delete as events (Debezium, cloud DMS). Compared with nightly dumps it gives fresher data (seconds), captures deletes and intermediate changes, and puts little load on the source database.</p>`,
 f:[["What does the consumer need to handle?","Ordering per key, schema changes, duplicates (idempotent upserts) and the initial snapshot."]]}],
fx:{0:[["Your company can pay for only one of the two. Whom do you hire first?","In most cases the data engineer, or somebody who can do a bit of both. Without reliable data, a data scientist spends the first months collecting and cleaning it. And most early questions are simple: how many, how much, which month? SQL answers them, without any model. It's different if the data already lies clean in one database, and the product itself is a prediction."]]}});

MORE({id:"data.pandas",
deep:`<p><b>Core operations:</b> reading (read_csv, read_parquet, read_sql), inspecting (head, info, describe, value_counts), selecting (df[cols], .loc labels, .iloc positions, boolean masks), cleaning (dropna, fillna, astype, str methods, to_datetime), combining (merge with how=, concat), grouping (groupby().agg with named aggregations, transform for group-wise values), reshaping (pivot_table, melt), time series (resample, rolling), and window-like ranks (groupby().rank). <b>Performance:</b> vectorise instead of looping (avoid apply/iterrows for numeric work), use categorical dtypes, read only needed columns; for bigger-than-memory data use Polars, DuckDB or Spark.</p>`,
ex:[{t:"pandas-style group-by, merge and pivot, written in plain Python (the browser runner has no pandas)",code:R`from collections import defaultdict
sales = [{"cat": "books", "product": "DDIA", "rev": 120}, {"cat": "books", "product": "SICP", "rev": 80},
         {"cat": "books", "product": "CLRS", "rev": 150}, {"cat": "books", "product": "Pragmatic", "rev": 95},
         {"cat": "toys", "product": "Lego", "rev": 300}, {"cat": "toys", "product": "Puzzle", "rev": 40}]
# df.groupby("cat")["rev"].agg(["sum", "mean"])
g = defaultdict(list)
for r in sales: g[r["cat"]].append(r["rev"])
print({c: {"sum": sum(v), "mean": round(sum(v) / len(v), 1)} for c, v in g.items()})
# top 3 per category: df.sort_values("rev", ascending=False).groupby("cat").head(3)
top = {c: [r["product"] for r in sorted((r for r in sales if r["cat"] == c), key=lambda r: -r["rev"])[:3]] for c in g}
print("top 3 per category:", top)
# df.merge(targets, on="cat", how="left")
targets = {"books": 400}
print([{**{"cat": c}, "rev": sum(v), "target": targets.get(c)} for c, v in g.items()])`,run:true},
{t:"The same in pandas (run this on your own machine)",code:R`import pandas as pd
df = pd.DataFrame(sales)
print(df.groupby("cat")["rev"].agg(["sum", "mean"]))
top3 = df.sort_values("rev", ascending=False).groupby("cat").head(3)
df["share_of_cat"] = df["rev"] / df.groupby("cat")["rev"].transform("sum")
pivot = df.pivot_table(index="cat", values="rev", aggfunc=["sum", "count"])
merged = df.merge(pd.DataFrame({"cat": ["books"], "target": [400]}), on="cat", how="left")`,norun:true}],
q:[{q:"What's the difference between groupby().agg() and groupby().transform()?",a:`<p>agg returns one row per group (summaries). transform returns a result aligned to the original rows (same length), broadcasting the group's value to each row, which is ideal for adding columns like "share of category total" or "difference from group mean".</p>`,
 f:[["Why avoid df.apply with a Python function on large data?","It runs Python per row; vectorised column operations run in optimised C and are often 10–100x faster."]]}],
fx:{0:[["How would you break ties?",R`If the list needs exactly three rows, sort by the name as well. Then the same data always gives the same three. If products with the same revenue should all appear, use <code>rank(method="min", ascending=False)</code> in each category, and keep the ranks up to 3. With 100, 90, 80 and 80, that makes four rows. <code>method="dense"</code> counts equal values as one place: 100, 100, 90 and 80 all stay.`]]}});

MORE({id:"data.stats",
deep:`<p><b>Essentials:</b> descriptive statistics (mean vs median for skewed data, variance and standard deviation, percentiles), distributions (normal, binomial, Poisson, long-tailed), sampling and the central limit theorem (sample means are approximately normal), confidence intervals, hypothesis tests (null hypothesis, p-value, significance level α, type I/II errors, power), correlation vs causation (confounders), Simpson's paradox, regression to the mean, multiple-comparisons problems, and Bayesian thinking (priors updated by evidence). Communicate uncertainty, not just point estimates.</p>`,
ex:[{t:"A permutation test and a bootstrap confidence interval, from scratch",code:R`import random, statistics
random.seed(3)
control = [random.gauss(100, 15) for _ in range(200)]
treatment = [random.gauss(104, 15) for _ in range(200)]
observed = statistics.mean(treatment) - statistics.mean(control)
pooled = control + treatment; extreme = 0; N = 2000
for _ in range(N):                                # if there were no effect, labels would be arbitrary
    random.shuffle(pooled)
    diff = statistics.mean(pooled[200:]) - statistics.mean(pooled[:200])
    extreme += abs(diff) >= abs(observed)
print(f"observed difference {observed:.2f}, permutation p-value ~ {extreme / N:.3f}")
boots = sorted(statistics.mean(random.choices(treatment, k=200)) - statistics.mean(random.choices(control, k=200)) for _ in range(N))
print(f"95% bootstrap CI for the difference: [{boots[int(0.025 * N)]:.2f}, {boots[int(0.975 * N)]:.2f}]")
incomes = [30, 32, 35, 38, 40, 41, 45, 50, 52, 900]
print("skewed data -> mean", statistics.mean(incomes), "vs median", statistics.median(incomes))`,run:true}],
q:[{q:"What is Simpson's paradox? Give an example.",a:`<p>A trend appearing in several groups reverses when the groups are combined, because of a confounding variable affecting group sizes. Example: treatment A has a higher success rate than B for both mild and severe cases, but B looks better overall because B was given mostly to mild cases (which succeed more often anyway). Always check for confounders and segment.</p>`,
 f:[["How do randomised experiments avoid it?","Random assignment balances confounders between groups on average."]]},
 {q:"Explain type I and type II errors and statistical power.",a:`<p>Type I: a false positive, rejecting a true null hypothesis (probability α, often 5%). Type II: a false negative, missing a real effect (probability β). Power = 1 − β: the probability of detecting an effect of a given size; it increases with sample size, effect size and α, and decreases with variance. Experiments are usually designed for 80% power.</p>`,
 f:[["What's wrong with stopping a test as soon as p < 0.05?","Peeking repeatedly inflates the false positive rate; fix the sample size in advance or use sequential testing methods."]]}],
fx:{0:[["You repeat the whole study with the same number of people. How likely is p &lt; 0.05 again?","Less likely than most people think. If the effect is exactly as big as you measured it, the chance is only about 58%, not much better than a coin toss. That's because 0.03 is close to the line, and luck moves the next result both ways. Results that only just make it are often too big by luck. So before an expensive decision, plan a second study with more people."]]}});

MORE({id:"data.abtest",
deep:`<p><b>Design:</b> one primary metric chosen in advance (plus guardrail metrics like latency, errors, cancellations); the minimum detectable effect worth acting on; sample size from baseline rate, MDE, α and power; randomise by user (not session or pageview) with a fixed hash of the user id; run full weeks to cover weekly cycles. <b>Checks:</b> sample ratio mismatch (unexpected 50/50 split deviations signal bugs), novelty effects, network effects (users in different groups interact: use cluster randomisation), and multiple metrics/segments (correct for multiple comparisons). <b>Decide</b> using confidence intervals and practical significance, not just p &lt; 0.05.</p>`,
ex:[{t:"Sample size calculation, a two-proportion z-test and a sample-ratio-mismatch check",code:R`import math
from statistics import NormalDist
Z = NormalDist().inv_cdf
def sample_size(p, mde, alpha=0.05, power=0.8):
    p2 = p + mde; z_a, z_b = Z(1 - alpha / 2), Z(power)
    return math.ceil((z_a + z_b) ** 2 * (p * (1 - p) + p2 * (1 - p2)) / mde ** 2)
print("users per group to detect 4.0% -> 4.4% conversion:", f"{sample_size(0.04, 0.004):,}")
def z_test(conv_a, n_a, conv_b, n_b):
    pa, pb = conv_a / n_a, conv_b / n_b; p = (conv_a + conv_b) / (n_a + n_b)
    se = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b)); z = (pb - pa) / se
    p_value = 2 * (1 - NormalDist().cdf(abs(z)))
    se_diff = math.sqrt(pa * (1 - pa) / n_a + pb * (1 - pb) / n_b)
    return pb - pa, p_value, (pb - pa - 1.96 * se_diff, pb - pa + 1.96 * se_diff)
lift, p, ci = z_test(1600, 40_000, 1760, 40_000)
print(f"lift {lift:.2%}, p-value {p:.4f}, 95% CI [{ci[0]:.2%}, {ci[1]:.2%}]")
n_a, n_b = 40_000, 41_000
z = (n_b - (n_a + n_b) / 2) / math.sqrt((n_a + n_b) * 0.25)
print(f"SRM check: z = {z:.1f} -> {'investigate the assignment bug!' if abs(z) > 3 else 'ok'}")`,run:true}],
q:[{q:"Your A/B test shows a significant lift in clicks but revenue is flat. What do you do?",a:`<p>Clicks were probably not the right primary metric or the change shifts behaviour without creating value (curiosity clicks, cannibalisation). Check guardrails and downstream funnel steps, segment results, look for novelty effects by plotting the effect over time, and decide based on the metric tied to the goal (revenue or retention). Pre-register primary and guardrail metrics next time.</p>`,
 f:[["What's a novelty effect?","Users react to something new at first (more clicks), then the effect fades; look at how the lift changes over the weeks."]]},
 {q:"How do you run experiments when users influence each other, as in a marketplace or social network?",a:`<p>User-level randomisation leaks: treated users affect control users (shared supply, messages). Use cluster randomisation (by city, region or friend clusters), switchback experiments (alternate the whole market between variants over time periods), or model the interference. Expect less statistical power.</p>`,
 f:[["Why does a rideshare pricing test need this?","Treated riders take cars that control riders would have used, biasing both groups."]]}],
fx:{0:[["Many customers look at your shop on the phone and buy on the laptop. What does that do to the test?","If the group depends on a cookie, such a person can see the old flow on one device and the new one on the other. Then the groups get mixed, and the difference looks smaller than it is: a good change may go unnoticed. So choose the group by the customer's account, wherever people are logged in. For all the others the mixing stays, so plan for more users."]]}});

CON({id:"data.metrics",d:"data",lv:2,after:"data.abtest",n:"Product metrics: funnels, retention and North Star metrics",
eli5:`Metrics are a product's health check. A funnel shows where people drop off on the way to buying; retention shows whether they come back; a North Star metric is the one number that best captures the value customers get.`,
body:`<ul><li><b>North Star metric:</b> one metric that reflects delivered customer value and predicts long-term success (nights booked, weekly active teams, messages sent), supported by input metrics teams can move.</li>
<li><b>Funnels:</b> conversion between steps (visit → sign-up → activation → purchase); find the biggest drop-off.</li>
<li><b>Retention:</b> cohort tables (users grouped by sign-up week, % active in later weeks); a flattening curve means you have product-market fit with some users.</li>
<li><b>Engagement:</b> DAU, WAU, MAU and stickiness (DAU/MAU).</li>
<li><b>Growth accounting:</b> new + resurrected − churned users.</li>
<li><b>Revenue:</b> ARPU, LTV, CAC, payback period, MRR/ARR, churn and net revenue retention.</li>
<li><b>Frameworks:</b> AARRR (acquisition, activation, retention, referral, revenue), HEART (happiness, engagement, adoption, retention, task success).</li>
<li><b>Guardrails:</b> metrics that must not get worse (latency, crash rate, unsubscribes, support tickets).</li></ul>
<p><b>Interview pattern ("metric X dropped 10%, why?"):</b> clarify the definition and time frame; check data issues (tracking, pipeline, definitions); segment (platform, region, version, new vs existing users, traffic source); check internal changes (releases, experiments, marketing) and external factors (seasonality, holidays, competitors, outages); form hypotheses and validate them.</p>`,
keys:["North Star = customer value; input metrics drive it.","Funnels find drop-offs; cohorts measure retention.","Diagnose metric drops: data issue → segment → internal change → external factor.","Always pair a goal metric with guardrails."],
q:[{q:"Daily active users dropped 8% yesterday. How do you investigate?",a:`<p>First confirm it's real: check the data pipeline, tracking changes, definition changes and late-arriving data. Then segment: platform and app version (a bad release?), country (a holiday or outage?), new vs returning users, acquisition channel (a paused campaign?). Check what changed internally (deploys, experiments, notifications) and externally (seasonality, competitor events, app store issues). Quantify each hypothesis's contribution until the drop is explained.</p>`,
 f:[["If the drop is only on Android 5.2, what next?","Look at crash rates, release notes and funnel steps for that version; consider halting the rollout or rolling back."],["How do you distinguish seasonality from a real problem?","Compare with the same weekday in previous weeks and the same period last year."]]},
 {q:"Choose a North Star metric for a music streaming app and explain your choice.",a:`<p>Time spent listening per user per week (or weekly listeners with a minimum listening time): it reflects value delivered, correlates with retention and subscription revenue, and teams can move it through recommendations, catalogue and UX. Guardrails: skip rate, subscription churn, artist payouts per stream, and content diversity.</p>`,
 f:[["Why not revenue as the North Star?","Revenue lags and can be raised in ways that destroy long-term value (price hikes, ads); value-based metrics lead revenue."]]},
 {q:"What's the difference between LTV and CAC, and why does their ratio matter?",a:`<p>LTV (lifetime value) is the gross profit a customer generates over their lifetime; CAC (customer acquisition cost) is what it costs to acquire one. LTV/CAC above about 3 suggests sustainable growth; below 1 means each new customer loses money. Payback period (months to recover CAC) matters for cash flow.</p>`,
 f:[["How do you estimate LTV for a subscription business?","Average monthly gross margin per customer divided by monthly churn rate, for a simple steady-state estimate."]]}],
ex:[{t:"A funnel, a retention cohort table and DAU/MAU from raw events",code:R`from collections import defaultdict
import random
random.seed(8)
events = []                                    # (user, day, event)
for u in range(500):
    start = random.randrange(0, 21)
    events.append((u, start, "visit"))
    if random.random() < 0.6: events.append((u, start, "signup"))
    else: continue
    if random.random() < 0.5: events.append((u, start, "activate"))
    if random.random() < 0.3: events.append((u, start + random.randrange(0, 5), "purchase"))
    for d in range(start + 1, 49):
        if random.random() < 0.5 * 0.92 ** (d - start): events.append((u, d, "active"))
steps = ["visit", "signup", "activate", "purchase"]
users_at = {s: {u for u, _, e in events if e == s} for s in steps}
for prev, cur in zip(steps, steps[1:]):
    print(f"{prev:>8} -> {cur:<8} {len(users_at[cur]) / len(users_at[prev]):.0%}")
signup_week = {u: d // 7 for u, d, e in events if e == "signup"}
active = defaultdict(set)
for u, d, e in events:
    if u in signup_week: active[(signup_week[u], d // 7 - signup_week[u])].add(u)
print("\ncohort  size  week1  week2  week3")
for w in range(3):
    size = sum(1 for v in signup_week.values() if v == w)
    print(f"week {w}  {size:4}  " + "  ".join(f"{len(active[(w, k)]) / size:5.0%}" for k in (1, 2, 3)))
day = 25; dau = len({u for u, d, _ in events if d == day}); mau = len({u for u, d, _ in events if day - 30 < d <= day})
print(f"\nDAU {dau}, MAU {mau}, stickiness DAU/MAU = {dau / mau:.0%}")`,run:true}],
rel:{c:["data.abtest","data.stats","behav.project"]}});

MORE({id:"data.etl",
deep:`<p><b>Reliable pipelines are:</b> <b>idempotent</b> (re-running a day replaces that day's output: partition overwrite or MERGE/upsert by key, never blind appends), incremental (process only new data using watermarks or CDC), observable (row counts, freshness, data quality tests, alerts), recoverable (retries with backoff, backfills by date range), and schema-aware (contracts with producers, handling evolution). <b>ETL vs ELT:</b> ELT loads raw data into the warehouse and transforms with SQL (dbt), keeping raw history for reprocessing; ETL transforms before loading (useful for PII removal or heavy processing).</p>`,
ex:[{t:"Idempotent loads: append (duplicates on retry) vs upsert by key (safe to re-run)",code:R`import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE daily_append(day TEXT, product TEXT, revenue REAL);
CREATE TABLE daily_upsert(day TEXT, product TEXT, revenue REAL, PRIMARY KEY(day, product));""")
batch = [("2026-03-14", "pen", 120.0), ("2026-03-14", "book", 300.0)]
def load_append(rows): db.executemany("INSERT INTO daily_append VALUES (?,?,?)", rows)
def load_upsert(rows): db.executemany("""INSERT INTO daily_upsert VALUES (?,?,?)
    ON CONFLICT(day, product) DO UPDATE SET revenue = excluded.revenue""", rows)
for attempt in range(2):                        # the job is retried after a timeout
    load_append(batch); load_upsert(batch)
late_fix = [("2026-03-14", "pen", 125.0)]       # corrected data arrives later; re-run the partition
load_upsert(late_fix)
print("append total:", db.execute("SELECT SUM(revenue) FROM daily_append").fetchone()[0], "<- double counted")
print("upsert total:", db.execute("SELECT SUM(revenue) FROM daily_upsert").fetchone()[0], "<- correct, includes the fix")`,run:true}],
q:[{q:"How do you handle schema changes from upstream sources?",a:`<p>Agree on data contracts with producers (schemas, ownership, change process); detect changes automatically (schema registry, tests failing on unexpected columns or types); design for additive evolution (new nullable columns don't break readers); land raw data in a flexible format so nothing is lost; version breaking changes; and alert owners rather than silently dropping data.</p>`,
 f:[["What's a data contract?","An agreed, versioned specification of a dataset's schema, semantics, quality and ownership between producer and consumers."]]}],
fx:{0:[["At five in the morning, a check says that only half of the orders have arrived. Do you stop, or publish what's there?","I stop before the last step, so the reports keep yesterday's numbers and say so. An old number with its date is better than a wrong one that nobody recognises. But not every check is worth that. If three of a million rows have no postcode, I load them and send a note. So decide for each check beforehand: does it stop the pipeline, or only warn?"]]}});

CON({id:"data.quality",d:"data",lv:2,after:"data.etl",n:"Data quality and data contracts",
eli5:`Bad data is like a mislabelled spice jar: the recipe looks right but the dish is ruined. Data quality checks taste the ingredients before they go into the pot, and data contracts are the labels everyone agrees to write correctly.`,
body:`<ul><li><b>Dimensions:</b> completeness (no unexpected nulls or missing rows), validity (values in allowed ranges and formats), uniqueness (no duplicate keys), consistency (matches across systems; foreign keys resolve), accuracy (reflects reality), timeliness/freshness (arrives when expected).</li>
<li><b>Tests in pipelines:</b> not-null, unique, accepted values, referential integrity, row-count and volume anomaly checks, distribution drift, freshness SLAs (dbt tests, Great Expectations, Soda).</li>
<li><b>Where to check:</b> at ingestion (reject or quarantine bad records), after transformations, and before publishing to dashboards or ML.</li>
<li><b>Data contracts:</b> producers commit to schemas and semantics; breaking changes go through versioning; CI checks schema compatibility.</li>
<li><b>Observability:</b> lineage (which dashboards a broken table affects), ownership, incident process for data.</li></ul>
<p>Write-audit-publish: write new data to a staging location, run checks, publish (swap) only if they pass.</p>`,
keys:["Check completeness, validity, uniqueness, consistency, freshness.","Test at ingestion, after transforms, before publishing.","Quarantine bad records instead of silently dropping them.","Write-audit-publish prevents bad data reaching dashboards."],
q:[{q:"A dashboard shows revenue doubled overnight. How do you determine whether it's real?",a:`<p>Check the pipeline first: duplicate loads (non-idempotent retries), join fan-out from a new one-to-many relationship, currency or unit changes, timezone shifts, test or bot traffic, and late data. Compare with the source system's totals, look at row counts and distinct keys, and segment to see where the jump comes from. Add uniqueness and reconciliation checks to catch it next time.</p>`,
 f:[["What's join fan-out?","Joining to a table with several matching rows per key multiplies rows, inflating sums."]]},
 {q:"What is write-audit-publish?",a:`<p>New data is first written to a staging branch or table invisible to consumers, audited with quality checks, and only then published atomically (swapping a pointer, merging a branch in Iceberg/Nessie). If checks fail, consumers keep seeing the last good version while the team investigates.</p>`,
 f:[["How do table formats like Iceberg help?","Snapshots and branches make the atomic publish and rollback cheap."]]},
 {q:"Should a pipeline fail on bad records or skip them?",a:`<p>It depends on the impact. For critical financial or ML data, fail fast or block publishing. For high-volume event data, quarantine bad records to a dead-letter table with reasons, continue, and alert if the bad-record rate exceeds a threshold. Never silently drop data.</p>`,
 f:[["What should a quarantine table contain?","The raw record, the failing rule, the source, and a timestamp, so it can be fixed and replayed."]]}],
ex:[{t:"Data quality checks with quarantine, then write-audit-publish",code:R`batch = [{"order_id": 1, "customer_id": 10, "amount": 25.0, "currency": "EUR", "day": "2026-03-14"},
         {"order_id": 2, "customer_id": None, "amount": 40.0, "currency": "EUR", "day": "2026-03-14"},
         {"order_id": 3, "customer_id": 11, "amount": -5.0, "currency": "EUR", "day": "2026-03-14"},
         {"order_id": 3, "customer_id": 11, "amount": 15.0, "currency": "EUR", "day": "2026-03-14"},
         {"order_id": 4, "customer_id": 12, "amount": 99.0, "currency": "XXX", "day": "2026-03-14"},
         {"order_id": 5, "customer_id": 13, "amount": 12.0, "currency": "USD", "day": "2026-03-14"}]
RULES = [("customer_id not null", lambda r: r["customer_id"] is not None), ("amount >= 0", lambda r: r["amount"] >= 0),
         ("currency accepted", lambda r: r["currency"] in {"EUR", "USD", "GBP"})]
good, quarantine, seen = [], [], set()
for r in batch:
    failed = [name for name, check in RULES if not check(r)]
    if r["order_id"] in seen: failed.append("order_id unique")
    seen.add(r["order_id"])                       # bad rows count too: two rows for one order need a look
    (quarantine if failed else good).append((r, failed))
for r, why in quarantine: print("quarantined", r["order_id"], why)
bad_rate = len(quarantine) / len(batch)
published = {"orders": "previous good snapshot"}
staging = [r for r, _ in good]
MAX_BAD_RATE = 0.5
if bad_rate <= MAX_BAD_RATE and staging:
    published["orders"] = staging; print(f"audit passed ({bad_rate:.0%} bad): published", [r["order_id"] for r in staging])
else:
    print(f"audit FAILED ({bad_rate:.0%} bad > {MAX_BAD_RATE:.0%}): dashboards keep the {published['orders']}; alert the data owner")`,run:true}],
rel:{c:["data.etl","data.warehouse","data.airflow"]}});

MORE({id:"data.warehouse",
deep:`<p><b>Warehouses</b> (Snowflake, BigQuery, Redshift) store structured data in columnar format with separated storage and compute, MPP query engines, and SQL. <b>Data lakes</b> store raw files of any type cheaply in object storage, but without management became "data swamps". <b>Lakehouses</b> add open table formats (Apache Iceberg, Delta Lake, Hudi) on the lake: ACID transactions, schema evolution, time travel, and partition pruning, readable by many engines (Spark, Trino, Snowflake, DuckDB). Layers often follow a medallion pattern: bronze (raw), silver (cleaned, conformed), gold (business-level aggregates).</p>`,
ex:[{t:"Partition pruning: why queries filtered by date scan so little",code:R`import random
random.seed(1)
partitions = {f"2026-03-{d:02}": [{"user": random.randrange(1000), "amount": random.randrange(1, 100)} for _ in range(5000)] for d in range(1, 16)}
def query(day_from, day_to, prune=True):
    scanned = 0; total = 0
    for day, rows in partitions.items():
        if prune and not (day_from <= day <= day_to): continue      # skipped using partition metadata only
        scanned += len(rows)
        total += sum(r["amount"] for r in rows if day_from <= day <= day_to)
    return total, scanned
for prune in (False, True):
    total, scanned = query("2026-03-14", "2026-03-15", prune)
    print(f"prune={prune}: revenue {total:,}, rows scanned {scanned:,}")`,run:true}],
q:[{q:"What does an open table format like Apache Iceberg add on top of Parquet files in object storage?",a:`<p>A metadata layer tracking which files make up each table snapshot, enabling ACID commits (concurrent writers don't corrupt tables), schema and partition evolution without rewriting data, time travel to earlier snapshots, efficient pruning via file-level statistics, and engine independence (Spark, Trino, Flink, Snowflake read the same table).</p>`,
 f:[["What's time travel useful for?","Reproducing a model's training data, auditing, and recovering from bad writes by reading or restoring an earlier snapshot."]]}],
fx:{0:[["The boss wants to see today's sales, at most five minutes old. Does your warehouse still help?","For everything up to yesterday, yes, but for today, a nightly load is too slow. Either the changes flow in all day (CDC), but then the computing part hardly rests, and that costs money. Or a small query adds up today's orders on a read-only copy of the app's database. First I'd ask what the boss does differently with a number that's five minutes old. Often an hour is enough."]]}});

MORE({id:"data.star",
deep:`<p><b>Dimensional modelling:</b> <b>fact tables</b> hold measurable events at a declared grain (one row per order line) with foreign keys and numeric measures; <b>dimension tables</b> describe context (customer, product, date, store) with descriptive attributes. Star schemas keep dimensions denormalised (fewer joins, easy for BI); snowflake schemas normalise them. <b>Slowly changing dimensions:</b> type 1 overwrites (no history), type 2 adds a new row with validity dates for each change (preserves history), type 3 keeps a previous value column. Use surrogate keys for dimensions and a date dimension for calendars, holidays and fiscal periods.</p>`,
ex:[{t:"A star schema with a type 2 slowly changing customer dimension",code:R`import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE dim_customer(customer_sk INTEGER PRIMARY KEY, customer_id TEXT, city TEXT, valid_from TEXT, valid_to TEXT);
CREATE TABLE dim_product(product_sk INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE fct_sales(day TEXT, customer_sk INT, product_sk INT, qty INT, revenue REAL);
-- valid_to: the first day that no longer counts
INSERT INTO dim_customer VALUES (1,'c42','Berlin','2025-01-01','2026-07-01'), (2,'c42','Munich','2026-07-01','9999-12-31'),
                                (3,'c7','Paris','2025-01-01','9999-12-31');
INSERT INTO dim_product VALUES (1,'Pen','office'), (2,'Desk','furniture');
INSERT INTO fct_sales VALUES ('2026-03-10',1,1,10,15.0), ('2026-08-02',2,2,1,250.0), ('2026-08-05',3,1,4,6.0);
""")
print("revenue by the city the customer lived in at the time of sale (history preserved):")
for row in db.execute("""SELECT c.city, p.category, SUM(f.revenue) FROM fct_sales f
                         JOIN dim_customer c ON c.customer_sk = f.customer_sk JOIN dim_product p ON p.product_sk = f.product_sk
                         GROUP BY c.city, p.category ORDER BY 3 DESC"""): print("  ", row)
print("current city of c42:", db.execute("SELECT city FROM dim_customer WHERE customer_id='c42' AND valid_to='9999-12-31'").fetchone()[0])`,run:true}],
q:[{q:"What is the 'grain' of a fact table and why decide it first?",a:`<p>The grain is what one row represents (one order line, one daily account balance, one page view). Deciding it first determines which dimensions and measures belong, prevents mixing levels of detail (which causes double counting), and makes the table's meaning unambiguous for everyone querying it.</p>`,
 f:[["What are additive vs semi-additive measures?","Additive (revenue) sum across all dimensions; semi-additive (account balance) sum across accounts but not across time, where you take the latest or average."]]}],
fx:{0:[["A customer buys three cups and sends one back three weeks later. Do you change the row of the sale?","No: the sale did happen, and last month's report must still say the same tomorrow. I add a row for the return, with its own date: minus one cup and minus its price. Then every sum includes it by itself. If a return has facts of its own, such as the reason, it gets its own table. Either way, I keep the order number, so I can find the sale."]]}});

MORE({id:"data.parquet",
deep:`<p><b>Parquet layout:</b> a file is split into row groups (e.g. 128 MB); within each, data is stored column by column in pages with encodings (dictionary for repeated values, run-length, delta) and compression (Snappy, Zstd); the footer stores the schema and per-column statistics (min, max, null count). <b>Benefits:</b> read only needed columns (projection pushdown), skip row groups using statistics (predicate pushdown), excellent compression, typed schema. Avoid many tiny files (metadata overhead): compact them. Related formats: ORC (similar), Avro (row-based, good for streaming and schema evolution), Arrow (columnar in-memory format for zero-copy exchange).</p>`,
ex:[{t:"Row vs columnar storage: compression and reading one column",code:R`import json, zlib, random
random.seed(0)
rows = [{"id": i, "country": random.choice(["DE", "IN", "US", "BR"]), "status": random.choice(["paid", "refunded"]),
         "amount": round(random.uniform(1, 100), 2)} for i in range(20_000)]
row_bytes = "\n".join(json.dumps(r) for r in rows).encode()
columns = {k: [r[k] for r in rows] for k in rows[0]}
col_bytes = {k: json.dumps(v).encode() for k, v in columns.items()}
row_c = len(zlib.compress(row_bytes)); col_c = sum(len(zlib.compress(b)) for b in col_bytes.values())
print(f"row-oriented:    raw {len(row_bytes):,} B, compressed {row_c:,} B")
print(f"column-oriented: raw {sum(map(len, col_bytes.values())):,} B, compressed {col_c:,} B")
print(f"query SUM(amount): row store reads {row_c:,} B, column store reads {len(zlib.compress(col_bytes['amount'])):,} B")
dict_enc = {v: i for i, v in enumerate(sorted(set(columns["country"])))}
print("dictionary encoding of 'country':", dict_enc, "-> each value stored as a tiny integer")`,run:true}],
q:[{q:"Why are many small Parquet files a problem, and how do you fix it?",a:`<p>Each file adds metadata reads, open calls and task scheduling overhead; tiny files also compress poorly and have little to skip. Streaming writers and over-partitioning create them. Fix with compaction jobs (rewrite into ~128 MB–1 GB files), fewer partition columns, and table formats that manage compaction.</p>`,
 f:[["What's over-partitioning?","Partitioning by high-cardinality columns (user_id, minute) creates huge numbers of tiny partitions; partition by date, cluster or sort by others."]]}],
fx:{0:[["Suppose a query needs every column and every row. What is left of the advantage?","The biggest part is gone: there's nothing to skip. But the file is usually still much smaller, so there's less to fetch. And a number is stored as a number. In a CSV, each one has to be read character by character and turned into a number, and that keeps the CPU busy. The price: the rows have to be put together again from all their columns."]]}});

MORE({id:"data.spark",
deep:`<p><b>Execution model:</b> a driver builds a DAG of transformations (lazy); actions (count, write) trigger a job split into stages at shuffle boundaries; stages run as tasks, one per partition, on executors. <b>Narrow</b> transformations (map, filter) don't move data; <b>wide</b> ones (groupBy, join, distinct) shuffle data across the network: the main cost. <b>Tuning:</b> right number of partitions, broadcast joins for small tables, avoiding skew (salting hot keys, adaptive query execution), caching reused DataFrames, filtering and selecting columns early, using DataFrame APIs instead of Python UDFs (or vectorised pandas UDFs).</p>`,
ex:[{t:"Data skew and the salting fix, simulated",code:R`import random
from collections import Counter
random.seed(5)
keys = ["popular_seller"] * 60_000 + [f"seller{i}" for i in range(40_000)]
def partition_sizes(keys, n=8): return sorted(Counter(hash(k) % n for k in keys).values(), reverse=True)
before = partition_sizes(keys)
print("rows per partition (no salting):", before, "-> slowest task does", f"{before[0] / (len(keys) / 8):.1f}x the average work")
SALTS = 8
salted = [f"{k}#{random.randrange(SALTS)}" if k == "popular_seller" else k for k in keys]
after = partition_sizes(salted)
print("rows per partition (salted):    ", after, "-> slowest task", f"{after[0] / (len(keys) / 8):.1f}x average")
print("then aggregate the partial results per original key in a second, small step")`,run:true}],
q:[{q:"When would you use a broadcast join?",a:`<p>When joining a large table with a small one (a lookup or dimension table that fits in executor memory, roughly tens to hundreds of MB): Spark sends the small table to every executor, so the large table is joined locally without a shuffle. Spark does this automatically below a size threshold; you can hint it.</p>`,
 f:[["What goes wrong if the 'small' table is actually big?","Executors run out of memory or the broadcast itself becomes slow; fall back to a sort-merge join."]]}],
fx:{0:[["The job only counts the rows for each key. Is the hot key still a problem?","Hardly: before the shuffle, each task counts its own rows. So if 100 million rows have the same key and there are 200 tasks, only 200 small results travel for it. A sum or a maximum works in the same way. But for a normal join, a window function or a list of all values, Spark needs every row of the key in one place. There the hot key hurts."]]}});

MORE({id:"data.streaming",
deep:`<p><b>Concepts:</b> event time (when it happened) vs processing time (when seen); windows (tumbling, sliding, session); <b>watermarks</b> (a moving estimate that events older than T have arrived, triggering window results and bounding state); allowed lateness and side outputs for late events; state (keyed state backed by RocksDB, checkpointed); exactly-once results via checkpoints plus transactional or idempotent sinks. Tools: Apache Flink, Kafka Streams, Spark Structured Streaming, and streaming databases. Use streaming when freshness matters (fraud, alerting, live dashboards); batch remains simpler for most analytics.</p>`,
ex:[{t:"Event-time tumbling windows with a watermark and late events",code:R`from collections import defaultdict
events = [(3, "a"), (7, "b"), (12, "c"), (5, "late-but-ok"), (18, "d"), (25, "e"), (8, "too-late"), (31, "f")]   # (event_time, id)
WINDOW, LATENESS = 10, 6
windows, emitted, max_seen = defaultdict(list), set(), 0
for t, eid in events:
    max_seen = max(max_seen, t); watermark = max_seen - LATENESS
    w = t // WINDOW * WINDOW
    if w + WINDOW <= watermark:
        print(f"t={t:2} {eid:12} window [{w},{w + WINDOW}) already closed -> side output (late)"); continue
    windows[w].append(eid)
    for start in sorted(windows):
        if start + WINDOW <= watermark and start not in emitted:
            emitted.add(start); print(f"watermark {watermark:2}: emit window [{start},{start + WINDOW}) count={len(windows[start])} {windows[start]}")
print("still open:", {k: v for k, v in windows.items() if k not in emitted})`,run:true}],
q:[{q:"What does 'exactly-once' mean in stream processing, and how is it achieved?",a:`<p>Each event affects the final results exactly once, even with failures and retries (events may still be processed more than once internally). Achieved by checkpointing operator state and input offsets together (Flink's distributed snapshots), and making outputs transactional (two-phase commit sinks, Kafka transactions) or idempotent (upserts by key), so replay after a failure doesn't duplicate results.</p>`,
 f:[["Why is end-to-end exactly-once hard with external systems?","The sink must participate: an email or a non-idempotent HTTP call can't be rolled back, so you design for idempotency instead."]]}],
fx:{0:[["Your live chart always falls at the right edge, and the boss is alarmed every time. What's going on?","The last minutes aren't complete yet: the current one has only just begun, and for the ones before it, late events are still missing. So the line falls, although nothing has happened. Either show only closed windows: then the chart is two or three minutes behind. Or draw the open ones in grey, as a first guess. An alarm should look only at closed windows, or it rings every minute."]]}});

MORE({id:"data.airflow",
deep:`<p><b>Airflow concepts:</b> DAGs of tasks defined in Python, scheduled by intervals; each run has a logical date (the data interval it processes); operators (Python, SQL, Kubernetes, sensors); XComs for small metadata between tasks; retries with backoff, deadline alerts (since version 3.1; the older SLAs are gone), pools for concurrency limits; backfills and catchup for past intervals. <b>Best practices:</b> idempotent, deterministic tasks parameterised by the data interval (not "now"); keep heavy processing out of the scheduler (push it to Spark, warehouses or containers); small, atomic tasks; no top-level expensive code in DAG files. Alternatives: Dagster (asset-oriented), Prefect, cloud-native schedulers.</p>`,
ex:[{t:"Backfilling a DAG: tasks parameterised by the data interval are safe to re-run",code:R`from datetime import date, timedelta
from graphlib import TopologicalSorter
warehouse = {}
def extract(ds): return [f"{ds}-order-{i}" for i in range(3)]
def transform(rows): return len(rows)
def load(ds, n): warehouse[ds] = n                         # overwrite the partition for this date: idempotent
dag = {"extract": set(), "transform": {"extract"}, "load": {"transform"}}
order = list(TopologicalSorter(dag).static_order())
def run(ds):
    rows = n = None
    for task in order:
        if task == "extract": rows = extract(ds)
        elif task == "transform": n = transform(rows)
        elif task == "load": load(ds, n)
    return order
start = date(2026, 3, 10)
for i in range(4): run((start + timedelta(days=i)).isoformat())   # backfill 4 days
run("2026-03-11")                                                   # re-run one day after a fix
print("task order:", order); print("warehouse partitions:", warehouse)`,run:true}],
q:[{q:"What's the difference between the logical date and the time a DAG run actually executes?",a:`<p>The logical date (execution date) identifies the data interval a run is responsible for, e.g. the run for 2026-03-14 processes that day's data and starts after the interval ends (just after midnight on the 15th). In Airflow 3 you choose a schedule with data intervals for this; a plain cron schedule starts at the logical date itself. Tasks should use the interval boundaries passed in, not the wall clock, so backfills and reruns process the right data.</p>`,
 f:[["What happens if a task uses datetime.now() instead?","Backfills and retries process the wrong period, giving inconsistent, non-reproducible results."]]}],
fx:{0:[["The task asks a website for the exchange rate, and the website only knows today's. What happens in a backfill?","Every day of the past gets today's rate, and no error tells you. Overwriting the partition doesn't help, because the input has changed. So store the website's answer when you get it, one file for each day, and let all later steps read this copy. For the days before you began, you need a source with old rates. If there is none, leave the gap open."]]}});

// ---------- Graphics ----------

MORE({id:"gfx.color",
deep:`<p><b>Representing colour:</b> RGB (additive, for screens; 8 bits per channel = 16.7 million colours), RGBA with alpha for transparency, HSL/HSV (intuitive hue, saturation, lightness), CMYK (subtractive, for print), and perceptual spaces (CIELAB, OKLCH, used in modern CSS) where equal numeric steps look equally different. <b>Gamma and sRGB:</b> stored values are gamma-encoded; blending and lighting maths should happen in linear space. <b>Wide gamut and HDR:</b> Display P3, Rec. 2020, 10-bit colour. <b>Images</b> are grids of pixels; resolution × channels × bit depth gives raw size.</p>`,
ex:[{t:"Colour conversions, gamma-correct blending and alpha compositing",code:R`import colorsys
def hex_to_rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
r, g, b = hex_to_rgb("#3366CC")
h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
print(f"#3366CC -> RGB {r, g, b} -> HSL ({h * 360:.0f} deg, {s:.0%}, {l:.0%})")
to_lin = lambda c: (c / 255) ** 2.2
to_srgb = lambda c: round(255 * c ** (1 / 2.2))
naive = (255 + 0) // 2
linear = to_srgb((to_lin(255) + to_lin(0)) / 2)
print(f"50% blend of white and black: naive {naive} vs gamma-correct {linear} (looks like true mid-grey)")
def over(fg, bg, alpha): return tuple(round(alpha * f + (1 - alpha) * b) for f, b in zip(fg, bg))
print("red at 25% opacity over blue:", over((255, 0, 0), (0, 0, 255), 0.25))
print("4K RGBA frame:", 3840 * 2160 * 4 / 1e6, "MB; at 60 fps that's", round(3840 * 2160 * 4 * 60 / 1e9, 2), "GB/s uncompressed")`,run:true}],
q:[{q:"Why should colour blending and lighting be computed in linear space rather than on sRGB values?",a:`<p>sRGB values are gamma-encoded to match human perception and use bits efficiently, so they aren't proportional to light intensity. Averaging them directly gives results that are too dark (and wrong highlights in lighting). Convert to linear, do the maths, then convert back; GPUs do this automatically with sRGB texture formats.</p>`,
 f:[["What visual artefact shows naive blending?","Dark fringes in gradients and antialiased edges, and colours that look muddy when mixed."]]}],
fx:{0:[["The screen shows 60 such pictures a second. How can a 4K film come over the internet at all?","With about a thousandth of the data. The screen gets 33 MB × 60, so 2 GB or 16 gigabits a second, and the film comes with roughly 16 megabits. Most numbers are easy to guess: neighbouring pixels are alike, and so are two pictures in a row. The file mainly stores what's different. Your device works out the rest, so the full amount only flows from chip to screen."]]}});

MORE({id:"gfx.jpeg",
deep:`<p><b>JPEG pipeline:</b> convert RGB to YCbCr; subsample colour (4:2:0, since eyes are less sensitive to colour detail); split into 8×8 blocks; apply the discrete cosine transform (DCT) to get frequency coefficients; <b>quantise</b> (divide and round: the lossy step, discarding high frequencies more); then entropy-code (zig-zag order, run-length, Huffman). Sharp edges need high frequencies, so text gets ringing artefacts. <b>PNG:</b> lossless (filters + DEFLATE), great for UI, text and transparency. <b>WebP and AVIF:</b> modern codecs (from VP8 and AV1) with better compression, alpha and HDR; JPEG XL offers lossless JPEG recompression.</p>`,
ex:[{t:"The DCT and quantisation on one 8x8 block: where JPEG's savings come from",code:R`import math
block = [[52, 55, 61, 66, 70, 61, 64, 73], [63, 59, 55, 90, 109, 85, 69, 72], [62, 59, 68, 113, 144, 104, 66, 73],
         [63, 58, 71, 122, 154, 106, 70, 69], [67, 61, 68, 104, 126, 88, 68, 70], [79, 65, 60, 70, 77, 68, 58, 75],
         [85, 71, 64, 59, 55, 61, 65, 83], [87, 79, 69, 68, 65, 76, 78, 94]]
C = lambda u: 1 / math.sqrt(2) if u == 0 else 1
def dct(b):
    return [[0.25 * C(u) * C(v) * sum((b[x][y] - 128) * math.cos((2 * x + 1) * u * math.pi / 16) * math.cos((2 * y + 1) * v * math.pi / 16)
             for x in range(8) for y in range(8)) for v in range(8)] for u in range(8)]
def idct(F):
    return [[round(0.25 * sum(C(u) * C(v) * F[u][v] * math.cos((2 * x + 1) * u * math.pi / 16) * math.cos((2 * y + 1) * v * math.pi / 16)
             for u in range(8) for v in range(8)) + 128) for y in range(8)] for x in range(8)]
Q = [[16, 11, 10, 16, 24, 40, 51, 61], [12, 12, 14, 19, 26, 58, 60, 55], [14, 13, 16, 24, 40, 57, 69, 56], [14, 17, 22, 29, 51, 87, 80, 62],
     [18, 22, 37, 56, 68, 109, 103, 77], [24, 35, 55, 64, 81, 104, 113, 92], [49, 64, 78, 87, 103, 121, 120, 101], [72, 92, 95, 98, 112, 100, 103, 99]]
F = dct(block)
q = [[round(F[u][v] / Q[u][v]) for v in range(8)] for u in range(8)]
print("quantised coefficients (most become 0, which compresses extremely well):")
for row in q: print("  ", row)
print("non-zero:", sum(1 for row in q for c in row if c), "of 64")
rec = idct([[q[u][v] * Q[u][v] for v in range(8)] for u in range(8)])
err = max(abs(rec[x][y] - block[x][y]) for x in range(8) for y in range(8))
print("reconstructed first row:", rec[0], "| max pixel error:", err)`,run:true}],
q:[{q:"Which image format would you choose for: a photo on a website, a logo, a screenshot of code, an animated sticker?",a:`<p>Photo: AVIF or WebP with a JPEG fallback (via the picture element), responsive sizes. Logo: SVG (scalable vector), or PNG/WebP lossless if raster. Screenshot of code: PNG or lossless WebP (sharp text, no artefacts). Animated sticker: animated WebP or AVIF, or a short muted video (MP4/WebM) instead of GIF, which is huge and limited to 256 colours.</p>`,
 f:[["How do you serve modern formats without breaking old browsers?","The picture element with several source types, or content negotiation on the Accept header at the CDN."]]}],
fx:{0:[["The picture is a photo with a line of text on it. Which format do you take now?","On a website, I'd take it apart: the photo as AVIF or JPEG, and the words as normal text on top. Then the letters are sharp at every size, and a screen reader can read them aloud. If it must be one file, I choose a high quality and keep the colour at full resolution, because coloured letters suffer most. PNG would keep them sharp, but make the photo huge."]]}});

MORE({id:"gfx.video",
deep:`<p><b>Compression:</b> exploit spatial redundancy within frames (like JPEG) and temporal redundancy between frames: I-frames (complete images, keyframes), P-frames (predicted from previous frames with motion vectors plus residuals), B-frames (from past and future frames). A GOP (group of pictures) starts at an I-frame; seeking jumps to keyframes. Codecs: H.264/AVC (universal), H.265/HEVC, VP9, AV1 (royalty-free, efficient), VVC. <b>Streaming:</b> adaptive bitrate (HLS, DASH): the video is encoded at several quality levels and cut into segments of a few seconds; the player picks the level per segment based on bandwidth and buffer. Low-latency streaming uses smaller chunks or WebRTC.</p>`,
ex:[{t:"Adaptive bitrate: a player choosing quality from bandwidth and buffer",code:R`ladder = [(240, 0.4), (480, 1.2), (720, 2.8), (1080, 5.0), (2160, 16.0)]      # (height, Mbps)
bandwidth = [8, 9, 7, 3, 1.5, 1.2, 4, 10, 12, 12]                            # measured Mbps per 4 s segment
buffer, SEG = 4.0, 4
for i, bw in enumerate(bandwidth):
    safe = bw * (0.8 if buffer > 8 else 0.6)                                 # be cautious when the buffer is low
    height, rate = max((h, r) for h, r in ladder if r <= safe) if safe >= ladder[0][1] else ladder[0]
    download_time = rate * SEG / bw
    buffer = buffer - download_time + SEG
    stall = " STALL" if buffer < 0 else ""
    buffer = max(buffer, 0)
    print(f"segment {i}: bandwidth {bw:5.1f} Mbps -> {height:4}p ({rate} Mbps), buffer {buffer:4.1f}s{stall}")`,run:true}],
q:[{q:"Why does live streaming have more latency than a video call, and how is it reduced?",a:`<p>HLS/DASH players buffer several segments of several seconds each for smooth playback, and encoding plus CDN distribution add delay: 10–30 seconds is typical. Low-latency HLS/DASH use small partial segments and chunked transfer (2–5 s); WebRTC delivers sub-second latency by sending frames directly over UDP with minimal buffering, at higher cost and smaller scale.</p>`,
 f:[["Why is CDN caching easy for HLS?","Segments are ordinary immutable files fetched over HTTP, so every viewer of a stream requests the same cacheable objects."]]}],
fx:{0:[["How do encoders cope?","Insert a new I-frame at scene changes (scene-cut detection) and use more bitrate briefly."]]}});

MORE({id:"gfx.pipeline",
deep:`<p><b>Rasterisation pipeline:</b> the application submits vertex buffers and draw calls → <b>vertex shader</b> transforms vertices (model → world → view → clip space with a model-view-projection matrix) → primitive assembly and clipping → perspective divide and viewport transform → <b>rasterisation</b> (which pixels each triangle covers, interpolating attributes) → <b>fragment shader</b> computes each pixel's colour (textures, lighting) → depth test (z-buffer keeps the nearest), blending → framebuffer. APIs: Vulkan, Direct3D 12, Metal, WebGPU, OpenGL. Performance: minimise draw calls and state changes (batching, instancing), level of detail, culling.</p>`,
ex:[{t:"Rasterising a triangle with edge functions and a depth buffer, drawn in text",code:R`W, H = 40, 20
frame = [["." for _ in range(W)] for _ in range(H)]
depth = [[float("inf")] * W for _ in range(H)]
def edge(a, b, p): return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
def draw(tri, z, ch):
    a, b, c = tri
    for y in range(H):
        for x in range(W):
            p = (x + 0.5, y + 0.5)
            w0, w1, w2 = edge(b, c, p), edge(c, a, p), edge(a, b, p)
            if (w0 >= 0 and w1 >= 0 and w2 >= 0) or (w0 <= 0 and w1 <= 0 and w2 <= 0):
                if z < depth[y][x]: depth[y][x] = z; frame[y][x] = ch      # depth test: keep the nearest
draw(((2, 2), (30, 5), (10, 18)), z=5.0, ch="#")
draw(((15, 1), (38, 12), (20, 19)), z=2.0, ch="o")       # nearer: drawn on top where they overlap
print("\n".join("".join(r) for r in frame))`,run:true}],
q:[{q:"What is a draw call and why do games try to reduce them?",a:`<p>A command from the CPU telling the GPU to draw a set of primitives with the current state (shaders, textures, buffers). Each call has CPU and driver overhead, so thousands of small calls bottleneck the CPU while the GPU idles. Techniques: batching objects sharing materials, instancing (one call for many copies), texture atlases, and modern low-overhead APIs (Vulkan, D3D12, Metal).</p>`,
 f:[["What's frustum culling?","Skipping objects outside the camera's view volume before submitting them."]]}],
fx:{0:[["Now stand so close to a tile that one dot of the texture covers 50 pixels. Does a mipmap help there too?","No: there are too few dots already, and the smaller versions have even fewer. The card can only mix the four nearest dots (bilinear filtering), so you see a blur instead of squares. Real detail needs a larger texture, and double the width and height costs four times the memory. So many games lay a second, small texture with fine scratches over it, and only show it from close up."]]}});

MORE({id:"gfx.shaders",
deep:`<p><b>Shaders</b> are small programs run massively in parallel on the GPU, written in GLSL, HLSL, MSL or WGSL. <b>Vertex shaders</b> run per vertex (positions, normals, skinning for animation); <b>fragment (pixel) shaders</b> run per pixel (texturing, lighting models like Lambert diffuse and Blinn-Phong specular, physically based rendering, normal mapping, shadows, post-processing effects like bloom and tone mapping); <b>compute shaders</b> do general parallel work (particles, physics, ML). Inputs: uniforms (same for all), attributes (per vertex), varyings (interpolated from vertex to fragment), textures. Branch-heavy code and dependent texture reads are slow.</p>`,
ex:[{t:"A 'fragment shader' as a Python function evaluated per pixel: Lambert-lit sphere",code:R`import math
W, H = 48, 24
light = (0.6, 0.6, 0.55); n = math.sqrt(sum(c * c for c in light)); light = tuple(c / n for c in light)
SHADES = " .:-=+*#%@"
def fragment(u, v):                       # u, v in [-1, 1]: like a shader's per-pixel input
    r2 = u * u + v * v
    if r2 > 1: return " "
    normal = (u, v, math.sqrt(1 - r2))    # sphere surface normal
    diffuse = max(0.0, sum(a * b for a, b in zip(normal, light)))      # Lambert's cosine law
    return SHADES[min(len(SHADES) - 1, int((0.08 + 0.92 * diffuse) * (len(SHADES) - 1)))]
for y in range(H):
    print("".join(fragment((x - W / 2) / (W / 2), (H / 2 - y) / (H / 2)) for x in range(W)))`,run:true}],
q:[{q:"What is normal mapping?",a:`<p>A texture storing surface normal directions per pixel, used in the fragment shader's lighting instead of the geometry's smooth normal. It makes a flat or low-polygon surface look detailed (bricks, wrinkles, scratches) at little cost, because only lighting changes, not geometry (silhouettes stay flat).</p>`,
 f:[["What's physically based rendering (PBR)?","Lighting models based on physical properties (albedo, roughness, metalness) and energy conservation, so materials look consistent under any lighting."]]}],
fx:{0:[["You want waves on a lake. Which of the two shaders makes them?","Both: the vertex shader lifts and lowers the corners, so big waves really go up and down. For that, the lake needs many small triangles, because nothing can bend between two corners. The small ripples are a job for the fragment shader. It tilts the normal of each pixel, so the light glitters although nothing moves there. Corners for every little ripple would be far too many."]]}});

MORE({id:"gfx.math",
deep:`<p><b>Toolkit:</b> vectors (add, scale, length, normalise), dot product (angle between vectors, projection, facing tests, lighting), cross product (perpendicular vector, surface normals, winding/orientation), matrices for transforms (translation, rotation, scale; 4×4 homogeneous coordinates combine them; order matters), quaternions for smooth, gimbal-lock-free rotations (slerp), interpolation (lerp, smoothstep, easing functions), coordinate spaces (local, world, view, clip, screen), and trigonometry for angles and circular motion.</p>`,
ex:[{t:"Dot products, cross products, rotation and interpolation for game logic",code:R`import math
def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def length(a): return math.sqrt(dot(a, a))
def norm(a): l = length(a); return tuple(x / l for x in a)
player, facing = (0, 0), norm((1, 0))
for enemy in [(5, 1), (-3, 2), (4, 4)]:
    to_enemy = norm(sub(enemy, player)); cosang = dot(facing, to_enemy)
    angle = math.degrees(math.acos(max(-1, min(1, cosang))))
    seen = cosang > math.cos(math.radians(45))                     # inside a 90 degree view cone
    side = "left" if facing[0] * to_enemy[1] - facing[1] * to_enemy[0] > 0 else "right"   # 2-D cross product sign
    print(f"enemy at {enemy}: angle {angle:5.1f} deg, on the {side}, {'visible' if seen else 'not visible'}")
def rotate(p, deg):
    a = math.radians(deg); return (round(p[0] * math.cos(a) - p[1] * math.sin(a), 3), round(p[0] * math.sin(a) + p[1] * math.cos(a), 3))
print("rotate (1, 0) by 90 degrees:", rotate((1, 0), 90))
lerp = lambda a, b, t: a + (b - a) * t
smooth = lambda t: t * t * (3 - 2 * t)
print("linear vs smoothstep easing:", [round(lerp(0, 10, t / 4), 2) for t in range(5)], [round(lerp(0, 10, smooth(t / 4)), 2) for t in range(5)])`,run:true}],
q:[{q:"Why does the order of matrix transformations matter?",a:`<p>Matrix multiplication isn't commutative: rotating first and then translating turns the object in place and then moves it. Translating first and then rotating swings it around the origin, like a planet in its orbit. Typically you apply scale, then rotate, then translate (M = T · R · S applied to column vectors).</p>`,
 f:[["What's gimbal lock?","Losing a degree of rotational freedom when two rotation axes align with Euler angles; quaternions avoid it."]]}],
fx:{0:[["How do you check line of sight too?","Cast a ray from the player to the enemy and test it against obstacles."]]}});

MORE({id:"gfx.gameloop",
deep:`<p><b>Structure:</b> process input → update game state → render, repeated each frame. <b>Timing:</b> variable timestep (update by elapsed dt: simple, but physics becomes frame-rate dependent and unstable with large dt); <b>fixed timestep with an accumulator</b> (run physics in fixed steps such as 1/60 s, render as fast as possible, interpolating between the last two states for smoothness); cap the steps per frame to avoid a "spiral of death". Other concerns: frame pacing and vsync, entity-component-system (ECS) architectures for cache-friendly updates, and determinism for replays and networked games.</p>`,
ex:[{t:"Fixed timestep vs variable timestep: same physics, different frame rates",code:R`def simulate_variable(frame_times):
    y, v = 100.0, 0.0
    for dt in frame_times: v -= 9.81 * dt; y += v * dt
    return y
def simulate_fixed(frame_times, step=1 / 60):
    y, v, acc = 100.0, 0.0, 0.0
    for dt in frame_times:
        acc += dt
        while acc >= step: v -= 9.81 * step; y += v * step; acc -= step
    return y
smooth = [1 / 60] * 120                      # 2 seconds at 60 fps
choppy = [1 / 15] * 30                       # 2 seconds at 15 fps
print(f"variable timestep: 60 fps -> y={simulate_variable(smooth):.2f}, 15 fps -> y={simulate_variable(choppy):.2f}  (results differ)")
print(f"fixed timestep:    60 fps -> y={simulate_fixed(smooth):.2f}, 15 fps -> y={simulate_fixed(choppy):.2f}  (identical)")
print(f"exact answer: y = 100 - 0.5*9.81*2^2 = {100 - 0.5 * 9.81 * 4:.2f}")`,run:true}],
q:[{q:"What's the 'spiral of death' in a fixed-timestep loop?",a:`<p>If one frame takes long, the accumulator demands several physics steps; if those steps take longer than the time they simulate, the next frame needs even more steps, and the game grinds to a halt. Clamp the maximum accumulated time or steps per frame, accepting slow motion instead of a freeze.</p>`,
 f:[["Slow motion is fine if I play alone. What if two people play over a network, and one computer is too slow?","Then its world falls further and further behind the other one, and the two no longer play the same game. There are two usual ways out. Either everybody waits for the slowest computer, so the game gets slow for all. Or a server keeps the time and doesn't wait: the slow computer jumps to the state that the server sends. Then only this one player sees the picture jump."]]}],
fx:{0:[["For a few seconds, the game should run at a fifth of its speed, as in an action film. What do you change in the loop?","Only the clock: each frame puts just a fifth of the real time into the accumulator. A step still stands for 1/60 s, so a jump gets exactly as high as before. There are only 12 steps a second now, but the picture stays smooth, because each frame is drawn between two of them. Shorter steps would also work, but then the physics gives slightly different results."]]}});

MORE({id:"gfx.physics",
deep:`<p><b>Pipeline:</b> integrate forces into velocities and positions (semi-implicit Euler or Verlet), detect collisions in two phases: <b>broad phase</b> (cheaply find candidate pairs: uniform grids/spatial hashing, sweep-and-prune, bounding volume hierarchies, quadtrees/octrees) and <b>narrow phase</b> (exact tests: circles/spheres, AABBs, the separating axis theorem for convex shapes, GJK), then resolve (push objects apart, apply impulses with restitution and friction). Fast objects need continuous collision detection to avoid tunnelling through thin walls.</p>`,
ex:[{t:"Broad phase with a spatial hash: far fewer pair checks than all-pairs",code:R`import random, math
from collections import defaultdict
random.seed(2)
N, R = 600, 3.0
balls = [(random.uniform(0, 300), random.uniform(0, 300)) for _ in range(N)]
def collide(a, b): return math.dist(a, b) < 2 * R
naive_checks = N * (N - 1) // 2
naive = {(i, j) for i in range(N) for j in range(i + 1, N) if collide(balls[i], balls[j])}
CELL = 2 * R; grid = defaultdict(list)
for i, (x, y) in enumerate(balls): grid[(int(x // CELL), int(y // CELL))].append(i)
checks, found = 0, set()
for (cx, cy), members in grid.items():
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for i in members:
                for j in grid.get((cx + dx, cy + dy), []):
                    if i < j: checks += 1; found.add((i, j)) if collide(balls[i], balls[j]) else None
print(f"all pairs: {naive_checks:,} checks, {len(naive)} collisions")
print(f"spatial hash: {checks:,} checks, {len(found)} collisions, same result: {found == naive}")`,run:true}],
q:[{q:"What is tunnelling and how do physics engines prevent it?",a:`<p>A fast object moves so far in one step that it's on one side of a thin wall in one frame and the other side in the next, never overlapping, so no collision is detected. Fixes: continuous collision detection (sweep the shape along its path and find the time of impact), smaller time steps or substeps for fast objects, and thicker colliders.</p>`,
 f:[["What's the separating axis theorem?","Two convex shapes don't overlap if and only if some axis exists onto which their projections don't overlap."]]}],
fx:{0:[["Now the hero runs down a slope and keeps lifting off, in many tiny hops. Where do they come from?","The hero moves straight ahead, but the ground falls away. On a slope of 30°, a step of 50 mm ends 29 mm above it, and gravity pulls the hero down by only 3 mm at first. So the hero flies, lands and lifts off again. The repair: let the speed point along the ground. Or pull the hero down to it each time, unless somebody has pressed jump."]]}});

MORE({id:"gfx.raytracing",
deep:`<p><b>Ray tracing:</b> for each pixel, cast a ray from the camera, find the nearest intersection, then cast secondary rays for shadows, reflections and refractions. <b>Path tracing</b> randomly samples many light paths per pixel (Monte Carlo) to compute global illumination (soft shadows, colour bleeding), converging to photorealism, noisy at low sample counts. Acceleration structures (BVHs) make intersection tests logarithmic; RTX hardware accelerates BVH traversal; real-time games use hybrid rendering (rasterise, then ray-trace reflections and shadows) with AI denoising and upscaling (DLSS, FSR).</p>`,
ex:[{t:"A tiny ray tracer: ray-sphere intersection, shading and a shadow ray",code:R`import math
W, H = 56, 24
spheres = [((0.0, -0.3, 3.0), 1.0), ((1.6, 0.4, 4.0), 0.6)]
light = (-5.0, 5.0, -3.0)
def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def norm(a): l = math.sqrt(dot(a, a)); return tuple(x / l for x in a)
def hit(origin, d):
    best = None
    for center, r in spheres:
        oc = sub(origin, center); b = dot(oc, d); c = dot(oc, oc) - r * r; disc = b * b - c
        if disc >= 0:
            t = -b - math.sqrt(disc)
            if t > 1e-4 and (best is None or t < best[0]): best = (t, center)
    return best
SH = " .,:;ox%#@"
for y in range(H):
    row = ""
    for x in range(W):
        d = norm(((x - W / 2) / (W / 2) * 1.2, (H / 2 - y) / (H / 2) * 0.7, 1.0))
        h = hit((0, 0, 0), d)
        if not h: row += " "; continue
        p = tuple(t * h[0] for t in d); n = norm(sub(p, h[1])); to_l = norm(sub(light, p))
        lit = max(0, dot(n, to_l))
        if hit(p, to_l): lit *= 0.2                       # shadow ray blocked
        row += SH[min(len(SH) - 1, int(lit * (len(SH) - 1)) + 1)]
    print(row)`,run:true}],
q:[{q:"Why are path-traced images noisy, and how is the noise removed?",a:`<p>Each pixel's colour is a Monte Carlo estimate from a limited number of random light paths; with few samples the estimate's variance shows as grain. Noise falls with the square root of the sample count, so halving it needs 4x the samples. Real-time renderers use few samples plus denoisers (often neural networks using normals, depth and previous frames) and temporal accumulation.</p>`,
 f:[["What is importance sampling?","Sending more rays in directions that contribute most (towards lights, along reflection lobes), reducing noise for the same cost."]]}],
fx:{0:[["Can ray tracing ever be the cheaper of the two?","Yes, if the scene has far more triangles than the picture has pixels. A rasteriser has to work on every triangle in view, even if a hundred of them share one pixel. A ray only walks down the tree, and that gets one level deeper when the number of triangles doubles. That suits films, where a forest may have billions of leaves. Games use simpler models for what's far away."]]}});

MORE({id:"gfx.bezier",
deep:`<p><b>Bézier curves:</b> defined by control points; quadratic (3 points) and cubic (4 points) are standard in fonts (TrueType uses quadratic, PostScript/CFF cubic), SVG paths, CSS easing (cubic-bezier) and animation tools. De Casteljau's algorithm evaluates them by repeated linear interpolation and splits them. Curves pass through the end points and are tangent to the first and last control segments. <b>Splines</b> join segments smoothly (B-splines, Catmull-Rom through points). <b>Vector graphics</b> describe shapes mathematically, scaling without blur; rasterisers fill paths with antialiasing at render time.</p>`,
ex:[{t:"De Casteljau's algorithm: evaluating a cubic Bézier and a CSS easing curve",code:R`def lerp(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def bezier(points, t):
    while len(points) > 1: points = [lerp(points[i], points[i + 1], t) for i in range(len(points) - 1)]
    return points[0]
ctrl = [(0, 0), (10, 30), (40, 30), (50, 0)]
W, H = 52, 16; canvas = [[" "] * W for _ in range(H)]
for i in range(200):
    x, y = bezier(ctrl, i / 199); canvas[H - 1 - int(y / 30 * (H - 1) * 0.95)][int(x)] = "*"
for x, y in ctrl: canvas[H - 1 - int(y / 30 * (H - 1) * 0.95)][int(x)] = "O"
print("\n".join("".join(r) for r in canvas))
def css_ease(x1, y1, x2, y2, progress):          # CSS cubic-bezier(x1, y1, x2, y2): solve x(t) = progress, return y(t)
    lo, hi = 0.0, 1.0
    for _ in range(40):
        t = (lo + hi) / 2
        if bezier([(0, 0), (x1, y1), (x2, y2), (1, 1)], t)[0] < progress: lo = t
        else: hi = t
    return bezier([(0, 0), (x1, y1), (x2, y2), (1, 1)], t)[1]
print("ease-in-out progress:", [round(css_ease(0.42, 0, 0.58, 1, p / 10), 2) for p in range(11)])`,run:true}],
q:[{q:"How do CSS easing functions like ease-in-out relate to Bézier curves?",a:`<p>cubic-bezier(x1, y1, x2, y2) defines a cubic Bézier from (0,0) to (1,1) with two control points; x is time progress and y is animation progress. For a given time, the browser solves for the curve parameter whose x matches and uses its y. ease-in-out is cubic-bezier(0.42, 0, 0.58, 1): slow at both ends, faster in the middle.</p>`,
 f:[["What happens if y values go outside 0–1?","The animation overshoots (back easing), useful for playful bounce effects."]]}],
fx:{0:[["When would you still use PNG for an icon?","When it comes from a stranger, or when I have to deliver a PNG. An SVG file can contain JavaScript, and it runs if somebody opens the file directly on my site. So I'd turn uploaded logos into PNG, which can't run anything. App stores such as Google Play want a PNG of a fixed size. And a drawing with thousands of tiny shapes can be smaller as a PNG."]]}});

MORE({id:"gfx.cuda",
deep:`<p><b>CUDA model:</b> a <b>kernel</b> runs across a grid of thread blocks; each thread computes its global index (blockIdx × blockDim + threadIdx) and processes its element. Threads in a block share fast on-chip shared memory and can synchronise; warps of 32 threads execute together. <b>Performance:</b> coalesced memory access (adjacent threads reading adjacent addresses), using shared memory for reuse (tiling in matrix multiply), enough occupancy to hide memory latency, minimal host-device transfers, avoiding warp divergence. Higher-level options: CuPy, Numba, Triton (Python-like kernels used in PyTorch), and libraries (cuBLAS, cuDNN, Thrust).</p>`,
ex:[{t:"How CUDA maps threads to data, and why tiling reduces memory traffic",code:R`block_dim, n = 256, 1000
grid_dim = (n + block_dim - 1) // block_dim
print(f"vector of {n} elements -> {grid_dim} blocks x {block_dim} threads = {grid_dim * block_dim} threads (some idle)")
def kernel_vector_add(block_idx, thread_idx, a, b, out):
    i = block_idx * block_dim + thread_idx              # global index
    if i < len(a): out[i] = a[i] + b[i]                 # bounds check for the last block
a, b = list(range(n)), [2 * x for x in range(n)]; out = [0] * n
for blk in range(grid_dim):                               # the GPU runs these in parallel
    for t in range(block_dim): kernel_vector_add(blk, t, a, b, out)
print("out[0], out[999]:", out[0], out[999])
N, TILE = 1024, 32
naive_reads = 2 * N ** 3                                  # every multiply reads A and B from global memory
tiled_reads = 2 * N ** 3 // TILE                          # each loaded tile is reused TILE times from shared memory
print(f"{N}x{N} matmul global memory reads: naive {naive_reads:,} vs tiled {tiled_reads:,} ({TILE}x fewer)")`,run:true}],
q:[{q:"What is memory coalescing and why does it matter on GPUs?",a:R`<p>Coalescing means that the hardware puts the memory requests of a warp together into a few big ones. A GPU never fetches a single number, but always a piece of 32 bytes, and the 32 threads of a warp ask at the same moment. If thread i reads element i of an array of 4-byte numbers, four such pieces are normally enough for all of them.</p>
<p>If the addresses are spread out, each thread may need a piece of its own. That's up to 32 pieces, and only 4 bytes of each are used. Many kernels are limited by the memory and not by the arithmetic, so they get much slower.</p>
<p>So I store the data the way the threads read it: one array for all the x values and one for all the y values, not one array of points (structure of arrays). And data that a block of threads needs again and again, such as a tile of a matrix, I first copy into the fast shared memory.</p>`,
 f:[["Why is Triton popular for writing kernels?","It lets you write block-level kernels in Python-like code while the compiler handles coalescing, shared memory and scheduling details."]]}]});

MORE({id:"gfx.ar",
deep:`<p><b>VR</b> renders two views (one per eye) at high refresh rates (72–120 Hz) with lens distortion correction, tracking head pose with IMUs and cameras (inside-out tracking, 6 degrees of freedom). <b>AR/MR</b> overlays virtual content on the real world: passthrough video (Quest, Vision Pro) or optical see-through (HoloLens, glasses). Core techniques: SLAM (simultaneous localisation and mapping), plane and mesh detection, anchors, hand and eye tracking, foveated rendering (full detail only where the eye looks), and reprojection (warping the last frame to the newest head pose) to cut perceived latency. Frameworks: ARKit, ARCore, OpenXR, Unity, Unreal, WebXR.</p>`,
ex:[{t:"A motion-to-photon latency budget, and how reprojection helps",code:R`budget = {"sensor sampling": 1.0, "pose prediction + game logic": 3.0, "render (both eyes)": 8.0,
          "compositor + lens distortion": 2.0, "display scan-out": 5.5}
total = sum(budget.values())
for k, v in budget.items(): print(f"  {k:30} {v:4.1f} ms")
print(f"  {'motion-to-photon':30} {total:4.1f} ms  (target under ~20 ms to avoid discomfort)")
refresh = 90; frame_ms = 1000 / refresh
print(f"at {refresh} Hz each frame has {frame_ms:.1f} ms; rendering must fit or frames are dropped")
late_render = 14.0
print(f"render took {late_render} ms > {frame_ms:.1f} ms -> reproject the previous frame to the newest head pose, so the view still tracks your head")
pixels_full = 2 * 2064 * 2208
foveated = pixels_full * (0.15 + 0.85 * 0.25)                       # 15% of the image at full res, the rest at quarter
print(f"foveated rendering shades ~{foveated / pixels_full:.0%} of the pixels")`,run:true}],
q:[{q:"What is foveated rendering?",a:`<p>Rendering full resolution only where the user is looking (the fovea sees sharp detail in a small area) and lower resolution in the periphery. With eye tracking (dynamic foveation) it cuts shading work dramatically without visible quality loss, freeing GPU budget for higher frame rates or detail.</p>`,
 f:[["What's the risk if eye tracking lags?","The low-resolution region can be visible where the user just looked, so tracking must be fast and predictive."]]}],
fx:{0:[["A server far away draws the pictures, and the network adds 40 ms. Can VR still work?","For turning your head, yes. The headset measures the angle again at the last moment and shifts the finished picture, so the room stays in place. The server must draw a bit more than you see, or a fast turn shows black edges. But no shift helps with what you do: your sword follows 40 ms later than usual. In a calm puzzle nobody minds, in a fight you'd notice."]]}});
