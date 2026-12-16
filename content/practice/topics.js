// Practice topics beyond DSA. Their problems link to a course lesson with c: "<concept id>",
// so each lesson shows its own problems, and the arena can filter by these topics.
TOPICS.push(
{id:"pyl",n:"Python language",pr:5,hrs:4,old:null,
trig:"\"What does this print?\", \"write a decorator\", \"make this class iterable\": questions that test Python itself, not an algorithm.",
eli5:`Knowing Python well is like knowing your kitchen: where every tool is and what it's for. These problems make you use each tool once, so it's there when you need it.`,
ideas:["Prefer the built-ins: <code>sum</code>, <code>any</code>, <code>all</code>, <code>sorted(key=...)</code>, <code>enumerate</code>, <code>zip</code>.","Know what is mutable (list, dict, set) and what isn't (int, str, tuple).","Generators (<code>yield</code>) produce values lazily; decorators wrap functions.","Raise specific exceptions; catch only what you can handle."],
tpl:R`def solve(items):
    # comprehension: build a new list in one line
    return [x * 2 for x in items if x > 0]`},
{id:"sql",n:"SQL & databases",pr:5,hrs:4,old:null,
trig:"Any question with tables: \"top customers by revenue\", \"users with no orders\", \"second highest salary\", \"running total\".",
eli5:`A database is a set of spreadsheets. SQL is how you ask questions about them: pick rows (WHERE), join sheets (JOIN), group and count (GROUP BY).`,
ideas:["Order of a query: FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.","LEFT JOIN keeps every row on the left; missing matches become NULL.","WHERE filters rows; HAVING filters groups.","Window functions (<code>ROW_NUMBER() OVER (PARTITION BY ...)</code>) rank inside groups without collapsing rows."],
tpl:R`def query():
    return """
    SELECT c.name, SUM(o.amount) AS total
    FROM customers c
    JOIN orders o ON o.customer_id = c.id
    GROUP BY c.id
    ORDER BY total DESC
    """`},
{id:"sys",n:"OS, concurrency & hardware",pr:5,hrs:4,old:null,
trig:"Scheduling, memory, caches, locks, bits and bytes: \"simulate LRU page replacement\", \"is this state safe?\", \"how many cache hits?\".",
eli5:`The operating system is the manager of a busy office: it decides who uses the printer (CPU), where files go (memory), and stops people fighting over the same stapler (locks).`,
ideas:["Simulating an OS policy (scheduling, page replacement) is just careful bookkeeping with queues and dicts.","A cache hit means the data was already in fast memory; count hits and misses.","Deadlock needs four conditions at once; break any one to prevent it.","Bits: <code>&amp;</code> masks, <code>|</code> sets, <code>^</code> flips, <code>&lt;&lt;</code> / <code>&gt;&gt;</code> shift."],
tpl:R`from collections import deque

def simulate(events):
    queue = deque(events)
    while queue:
        e = queue.popleft()
        # update state, maybe push e back
    return ...`},
{id:"net",n:"Networking & web",pr:5,hrs:3,old:null,
trig:"IPs, URLs, HTTP, headers, cookies, caching: \"parse this request\", \"is this IP in the subnet?\", \"build the query string\".",
eli5:`The internet is a postal service. IP addresses are street addresses, HTTP is the letter format, and headers are notes written on the envelope.`,
ideas:["An IPv4 address is 4 bytes; a /24 network shares the first 24 bits.","HTTP is text: a request line, headers, a blank line, then the body.","URLs: scheme://host:port/path?query#fragment. Encode special characters.","Caches decide freshness with headers like <code>Cache-Control: max-age</code> and <code>ETag</code>."],
tpl:R`def parse(line):
    method, path, version = line.split(" ")
    return method, path, version`},
{id:"sysd",n:"System design building blocks",pr:5,hrs:5,old:null,
trig:"The algorithms inside big systems: consistent hashing, rate limiters, Bloom filters, quorums, IDs, pagination, retries.",
eli5:`A big system is built from small, clever parts. Each part solves one problem, like a rate limiter that says "slow down" or a hash ring that decides which server keeps your data.`,
ideas:["Most building blocks are a dict, a heap, a sorted list or a counter used cleverly.","Pass time in as a parameter (<code>now</code>) so the logic is testable.","Think about what happens when a node is added or removed.","Every design trades something: memory vs accuracy, latency vs consistency."],
tpl:R`class Component:
    def __init__(self, config):
        self.state = {}

    def handle(self, request, now):
        # decide using self.state, then update it
        return True`},
{id:"lld",n:"Design patterns & low-level design",pr:5,hrs:4,old:null,
trig:"\"Design the classes for...\", \"which pattern fits here?\", \"make it easy to add a new type\".",
eli5:`Design patterns are recipes cooks keep reusing. Once you know "Observer" or "Strategy", you recognise the problem and already know a good shape for the code.`,
ideas:["Give each class one job; pass collaborators in (dependency injection).","Prefer composition over inheritance.","Strategy = swap an algorithm; Observer = notify subscribers; Factory = hide which class gets built; State = behaviour depends on the current state.","Write the public methods first, then the data they need."],
tpl:R`class Notifier:
    def __init__(self):
        self.subscribers = []

    def subscribe(self, fn):
        self.subscribers.append(fn)

    def publish(self, event):
        for fn in self.subscribers:
            fn(event)`},
{id:"ml",n:"Machine learning & AI engineering",pr:5,hrs:5,old:null,
trig:"\"Implement gradient descent\", \"compute precision and recall\", \"cosine similarity\", \"chunk this document\", \"softmax with temperature\".",
eli5:`Machine learning is maths you can write with loops. These problems build the core pieces in plain Python, so the libraries stop being magic.`,
ideas:["A model is a function with numbers (weights) you adjust to reduce a loss.","Metrics: precision = TP / (TP + FP), recall = TP / (TP + FN).","Similarity between embeddings: cosine = dot(a, b) / (|a| × |b|).","Softmax turns scores into probabilities; subtract the max first for stability."],
tpl:R`import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(a):
    return math.sqrt(dot(a, a))`},
{id:"eng",n:"Engineering, security, cloud & data",pr:5,hrs:4,old:null,
trig:"Real work tasks: compare versions, validate input, hash passwords, retry with backoff, deduplicate events, parse logs, roll out a feature flag.",
eli5:`This is the everyday toolbox of a working engineer: small, careful programs that keep real systems safe, reliable and tidy.`,
ideas:["Validate input at the edge; never trust what users send.","Make retries safe with idempotency keys and backoff with jitter.","Data pipelines: parse → clean → deduplicate → aggregate.","Write the test cases first: normal, empty, boundary, invalid."],
tpl:R`def process(records):
    seen, out = set(), []
    for r in records:
        if r["id"] in seen:
            continue
        seen.add(r["id"])
        out.append(r)
    return out`},
);
