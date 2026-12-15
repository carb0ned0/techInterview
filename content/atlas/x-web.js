// More for web and mobile development: deeper notes, runnable examples, more questions with follow-ups,
// and new lessons on accessibility, TypeScript, GraphQL and push notifications.

MORE({id:"web.how",
deep:`<p><b>The parts of a web app:</b> the <b>client</b> (browser: HTML for structure, CSS for style, JavaScript for behaviour), the <b>server</b> (receives HTTP requests, runs business logic, talks to databases and other services, returns HTML or JSON), the <b>database</b>, and in between: DNS, CDNs, load balancers, caches. <b>Full-stack</b> means working across both sides. Modern apps often split into a single-page front end calling a JSON API, or render pages on the server (Django, Rails, Next.js server components) and add interactivity on top.</p>`,
ex:[{t:"A complete request/response cycle in a few lines: router, handler, JSON, status codes",code:R`import json
DB = {"todos": [{"id": 1, "title": "learn HTTP", "done": False}]}
def list_todos(req): return 200, DB["todos"]
def create_todo(req):
    body = json.loads(req["body"] or "{}")
    if not body.get("title"): return 422, {"error": "title is required"}
    todo = {"id": len(DB["todos"]) + 1, "title": body["title"], "done": False}
    DB["todos"].append(todo); return 201, todo
ROUTES = {("GET", "/todos"): list_todos, ("POST", "/todos"): create_todo}
def server(req):
    handler = ROUTES.get((req["method"], req["path"]))
    status, data = handler(req) if handler else (404, {"error": "not found"})
    return f"HTTP/1.1 {status}\nContent-Type: application/json\n\n{json.dumps(data)}"
for req in [{"method": "GET", "path": "/todos", "body": None},
            {"method": "POST", "path": "/todos", "body": '{"title": "build an API"}'},
            {"method": "POST", "path": "/todos", "body": "{}"},
            {"method": "DELETE", "path": "/nope", "body": None}]:
    print(f"{req['method']} {req['path']}\n{server(req)}\n")`,run:true}],
q:[{q:"What is the difference between a website and a web application?",a:`<p>A website mainly presents content (mostly static pages: blogs, docs, marketing). A web application is interactive software running in the browser: users log in, create and change data, and the UI updates dynamically (email, banking, editors). The line is blurry; the distinction is mostly about how much state and logic there is.</p>`,
 f:[["Which needs a database?","Almost every web app; a static website may need none at all and can be served from a CDN."]]}],
fx:{0:[["Where does business logic belong?","On the server: the client can't be trusted, so validation and authorisation must be enforced server-side even if the UI also checks."]]}});

MORE({id:"web.html",
deep:`<p><b>Essentials:</b> the document structure (doctype, html, head with meta charset and viewport, title, links to CSS; body), semantic elements (header, nav, main, article, section, aside, footer, button vs div), forms (label + input with name/type, required, pattern; method and action; the browser's built-in validation), links and images (alt text), and tables for tabular data. Metadata matters for SEO and sharing (title, meta description, Open Graph tags). Browsers are forgiving: invalid HTML is repaired, sometimes in surprising ways.</p>`,
ex:[{t:"Parsing HTML into a tree and auditing it for missing alt text and labels",code:R`from html.parser import HTMLParser
page = """<html><body><header><nav><a href="/">Home</a></nav></header>
<main><h1>Shop</h1><img src="pen.jpg"><img src="logo.png" alt="Acme logo">
<form><input id="email" type="email"><label for="q">Search</label><input id="q"></form>
<div onclick="buy()">Buy</div></main></body></html>"""
class Audit(HTMLParser):
    def __init__(self): super().__init__(); self.depth, self.labels, self.inputs, self.issues = 0, set(), [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs); print("  " * self.depth + f"<{tag}>"); self.depth += 1
        if tag == "img" and "alt" not in a: self.issues.append(f"img {a.get('src')} has no alt text")
        if tag == "label": self.labels.add(a.get("for"))
        if tag == "input": self.inputs.append(a.get("id"))
        if tag == "div" and "onclick" in a: self.issues.append("clickable <div>: use a <button> (keyboard and screen readers)")
    def handle_endtag(self, tag): self.depth -= 1
a = Audit(); a.feed(page)
a.issues += [f"input #{i} has no <label>" for i in a.inputs if i not in a.labels]
print("\nissues:", *a.issues, sep="\n - ")`,run:true}],
q:[{q:"Why should a clickable element be a <button> rather than a <div> with a click handler?",a:`<p>A button is focusable with the keyboard, activates with Enter and Space, is announced as a button by screen readers, and works with forms. A div has none of this unless you add tabindex, role="button", key handlers and focus styles yourself, which is easy to get wrong.</p>`,
 f:[["When is a link (<a>) right instead of a button?","When it navigates somewhere (has a URL); buttons perform actions."]]}],
fx:{0:[["Name three semantic elements and what they tell the browser.","nav (navigation links), main (the page's primary content, one per page), article (self-contained content such as a post)."]]}});

CON({id:"web.a11y",d:"web",lv:1,after:"web.html",n:"Accessibility (a11y): building for everyone",
eli5:`Some people use a screen reader that reads the page aloud, some use only a keyboard, some need bigger text or stronger colours. Accessibility means your site works for all of them, and it usually makes the site better for everyone else too.`,
body:`<ul><li><b>Perceivable:</b> text alternatives for images (alt), captions for video, enough colour contrast (WCAG AA: 4.5:1 for normal text), don't convey meaning by colour alone.</li>
<li><b>Operable:</b> everything works with a keyboard (Tab order, visible focus, no keyboard traps), enough time, no flashing content, large enough touch targets.</li>
<li><b>Understandable:</b> clear labels and error messages, consistent navigation, the page's language set.</li>
<li><b>Robust:</b> semantic HTML first; ARIA (role, aria-label, aria-expanded, aria-live) only to fill gaps (the first rule of ARIA: don't use ARIA if a native element does the job).</li></ul>
<p><b>Testing:</b> navigate with only the keyboard; use a screen reader (VoiceOver, NVDA); automated checks (axe, Lighthouse) catch around a third of issues. Accessibility is also a legal requirement in many places (ADA, the European Accessibility Act, in force since 2025).</p>`,
keys:["Semantic HTML gives most accessibility for free.","Every interactive element must work with the keyboard and show focus.","Alt text, labels and 4.5:1 contrast.","ARIA fills gaps; it doesn't replace native elements."],
q:[{q:"How would you make a custom dropdown menu accessible?",a:`<p>Prefer a native select if it fits. Otherwise: a button that toggles the menu with aria-expanded and aria-controls; the menu items reachable with arrow keys, Enter to choose, Escape to close and return focus to the button; visible focus styles; appropriate roles (menu/menuitem or listbox/option); and test with a screen reader.</p>`,
 f:[["Why return focus to the button on close?","Otherwise keyboard and screen-reader users lose their place on the page."]]},
 {q:"What makes good alt text?",a:`<p>It conveys the image's purpose in context, concisely: a product photo gets "Blue ceramic mug, 350 ml"; a decorative flourish gets alt="" so screen readers skip it; an image link describes the destination; a chart summarises the key insight (with the data available elsewhere).</p>`,
 f:[["Why not write 'image of...'?","Screen readers already announce it as an image."]]},
 {q:"How do you announce dynamic updates, like 'Item added to cart', to screen reader users?",a:`<p>Use an ARIA live region: an element with aria-live="polite" (or role="status") that exists in the page from the start; when you change its text, screen readers announce it without moving focus. Use assertive only for urgent messages.</p>`,
 f:[["Why must the live region exist before the update?","Screen readers watch regions present in the page; one inserted along with its text is often not announced."]]}],
ex:[{t:"Checking colour contrast against WCAG",code:R`def luminance(hex_colour):
    rgb = [int(hex_colour.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
def contrast(fg, bg):
    hi, lo = sorted((luminance(fg), luminance(bg)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)
for fg, bg in [("#000000", "#ffffff"), ("#767676", "#ffffff"), ("#999999", "#ffffff"), ("#ffffff", "#0066cc"), ("#ffcc00", "#ffffff")]:
    r = contrast(fg, bg)
    print(f"{fg} on {bg}: {r:5.2f}:1  AA normal text {'pass' if r >= 4.5 else 'FAIL'}, large text {'pass' if r >= 3 else 'FAIL'}")`,run:true}],
rel:{c:["web.html","web.css","mobile.intro"]}});

MORE({id:"web.css",
deep:`<p><b>The cascade</b> decides which rule wins: importance (!important), then <b>specificity</b> (inline &gt; id &gt; class/attribute/pseudo-class &gt; element), then source order. <b>Box model:</b> content + padding + border + margin; use <code>box-sizing: border-box</code> so width includes padding and border. <b>Layout:</b> normal flow, Flexbox (one dimension), Grid (two dimensions), positioning (relative, absolute, fixed, sticky). <b>Responsive design:</b> fluid units (%, rem, vw), media queries, container queries, mobile-first. <b>Modern CSS:</b> custom properties (variables), nesting, :has(), clamp() for fluid type.</p>`,
ex:[{t:"A CSS specificity calculator",code:R`import re
def specificity(selector):
    s = re.sub(r"::?[a-z-]+\(", " (", selector)                    # crude handling of :not( etc.
    ids = len(re.findall(r"#[\w-]+", s))
    classes = len(re.findall(r"\.[\w-]+|\[[^\]]+\]|(?<!:):(?!:)[\w-]+", s))
    elements = len(re.findall(r"(?:^|[\s>+~(])([a-zA-Z][\w-]*)", s)) + len(re.findall(r"::[\w-]+", selector))
    return ids, classes, elements
rules = ["p", ".intro p", "#main .intro p", "nav a:hover", "ul li.active a", "a::after", "#cart"]
for r in sorted(rules, key=specificity, reverse=True): print(f"{str(specificity(r)):10} {r}")
print("highest specificity wins; ties go to the rule that appears later")`,run:true}],
q:[{q:"How would you centre a div horizontally and vertically?",a:`<p>On the parent: <code>display: grid; place-items: center;</code> or <code>display: flex; justify-content: center; align-items: center;</code>. For a fixed overlay, <code>position: fixed; inset: 0; margin: auto;</code> with a set width and height also works.</p>`,
 f:[["What does margin: 0 auto do?","Centres a block element horizontally when it has a width."]]},
 {q:"What's the difference between rem, em, px and %?",a:`<p>px is an absolute CSS pixel; em is relative to the element's font size (compounds when nested); rem is relative to the root font size (consistent, respects user font-size settings); % is relative to the parent (width, or font size for font-size). Use rem for type and spacing to respect accessibility settings.</p>`,
 f:[["What's clamp(1rem, 2.5vw, 2rem)?","A fluid value that scales with the viewport but never below 1rem or above 2rem."]]}],
fx:{0:[["Can you use both together?","Yes: Grid for the page layout and Flexbox inside components, such as a navbar's items."]]}});

MORE({id:"web.js",
deep:`<p><b>Core concepts:</b> values and types (primitives vs objects; == coerces, === doesn't), let/const block scope vs var function scope and hoisting, closures, this (depends on how a function is called; arrow functions capture it lexically), prototypes and classes, destructuring and spread, modules (import/export), promises and async/await, and the <b>event loop</b>: the call stack runs synchronous code; when it's empty, all <b>microtasks</b> (promise callbacks) run, then one <b>macrotask</b> (timers, I/O, events), then rendering may happen.</p>`,
ex:[{t:"The event loop's ordering rules, simulated: sync code, microtasks, then macrotasks",code:R`from collections import deque
log, micro, macro = [], deque(), deque()
def setTimeout(fn): macro.append(fn)
def promise_then(fn): micro.append(fn)
# console.log('A'); setTimeout(() => log('B')); Promise.resolve().then(() => log('C'));
# queueMicrotask(() => { log('D'); setTimeout(() => log('E')) }); console.log('F')
log.append("A")
setTimeout(lambda: log.append("B"))
promise_then(lambda: log.append("C"))
def d(): log.append("D"); setTimeout(lambda: log.append("E"))
promise_then(d)
log.append("F")
def drain():
    while micro: micro.popleft()()          # all microtasks run before the next macrotask
drain()
while macro:
    macro.popleft()(); drain()
print(" ".join(log), " <- the same order a browser prints")`,run:true}],
q:[{q:"What is a closure? Give a practical use.",a:`<p>A function that remembers the variables from the scope where it was created, even after that scope has finished. Uses: private state (a counter factory), callbacks and event handlers that need context, memoisation, and partial application.</p>`,
 f:[["What's the classic var-in-a-loop bug?","With var, all callbacks share one variable and see its final value; let creates a fresh binding per iteration."]]},
 {q:"What's the difference between == and === in JavaScript?",a:`<p>=== compares without type conversion (same type and value). == converts types first with complicated rules ("0" == 0 is true, null == undefined is true, [] == false is true). Use === almost always.</p>`,
 f:[["How do you compare objects by value?","=== compares references; compare fields yourself or with a deep-equality helper."]]}]});

CON({id:"web.typescript",d:"web",lv:2,after:"web.js",n:"TypeScript: JavaScript with types",
eli5:`TypeScript is JavaScript with labels on every box saying what goes inside. A checker reads the labels before the code runs and shouts if you put a number where a name should go. Then the labels are peeled off and ordinary JavaScript runs.`,
body:`<ul><li><b>What it is:</b> a superset of JavaScript adding static types, compiled (type-checked and stripped) to plain JavaScript. Types don't exist at runtime.</li>
<li><b>Basics:</b> annotations (<code>let n: number</code>), inference, interfaces and type aliases, union types (<code>"draft" | "published"</code>), optional properties (<code>title?: string</code>), generics (<code>Array&lt;T&gt;</code>), and strict null checks.</li>
<li><b>Structural typing:</b> compatibility is about shape, not names.</li>
<li><b>Narrowing:</b> typeof/instanceof checks, discriminated unions (a <code>kind</code> field) and exhaustive switch with <code>never</code>.</li>
<li><b>Utility types:</b> Partial, Required, Pick, Omit, Record, ReturnType.</li>
<li><b>Escape hatches:</b> any (turns checking off), unknown (safe: must narrow before use), type assertions (as).</li>
<li><b>Runtime validation:</b> data from APIs isn't checked by TypeScript; validate with zod or similar (like Pydantic in Python).</li></ul>`,
keys:["Types are checked at compile time and erased at runtime.","Prefer unknown to any; narrow before use.","Discriminated unions + exhaustive switch catch missing cases.","Validate external data at runtime (zod)."],
q:[{q:"What's the difference between any and unknown?",a:`<p>any disables type checking: you can do anything with it and errors slip through. unknown accepts any value but you can't use it until you narrow it (typeof checks, validation). unknown is the safe choice for data of unknown shape, such as parsed JSON.</p>`,
 f:[["What's never used for?","Values that can't exist: functions that always throw, and exhaustiveness checks in switch default branches."]]},
 {q:"If TypeScript checks types, why do you still need runtime validation?",a:`<p>Types are erased at compile time. JSON from an API, user input, local storage and environment variables arrive untyped at runtime; a type annotation is just a promise. Validate at boundaries with a schema library (zod, valibot) that both checks the data and produces the TypeScript type.</p>`,
 f:[["What's the Python equivalent?","Type hints checked by mypy, with Pydantic validating data at runtime."]]},
 {q:"What is a discriminated union, and why is it useful?",a:`<p>A union of object types that share a literal field (e.g. <code>{kind: "circle", r: number} | {kind: "square", side: number}</code>). Checking <code>shape.kind</code> narrows the type in each branch, and a <code>never</code> check in the default branch makes the compiler flag any unhandled new variant.</p>`,
 f:[["Where does this pattern show up in React apps?","Reducer actions and request state such as {status: 'loading'} | {status: 'error', error} | {status: 'ok', data}."]]}],
ex:[{t:"The same ideas in Python: Literal unions, TypedDict and exhaustive matching",code:R`from typing import Literal, TypedDict, Union, assert_never
class Circle(TypedDict): kind: Literal["circle"]; r: float
class Square(TypedDict): kind: Literal["square"]; side: float
Shape = Union[Circle, Square]
def area(s: Shape) -> float:
    match s["kind"]:
        case "circle": return 3.14159 * s["r"] ** 2
        case "square": return s["side"] ** 2
        case _ as unreachable: assert_never(unreachable)   # a type checker flags any unhandled kind
print(area({"kind": "circle", "r": 1}), area({"kind": "square", "side": 3}))
# Types are not checked at runtime (just like TypeScript):
try: area({"kind": "triangle", "base": 2})
except AssertionError as e: print("runtime only caught it via assert_never:", type(e).__name__)`,run:true}],
rel:{c:["web.js","lang.typing","web.react"]}});

MORE({id:"web.dom",
deep:`<p><b>The critical rendering path:</b> HTML → DOM; CSS → CSSOM (CSS blocks rendering); synchronous scripts block parsing (use defer or async); DOM + CSSOM → render tree → <b>layout</b> (geometry) → <b>paint</b> (pixels into layers) → <b>composite</b> (GPU combines layers). Changing geometry triggers layout (expensive), colours trigger paint, transform and opacity only compositing (cheap; ideal for animations). <b>Layout thrashing:</b> alternating DOM writes and reads of layout properties (offsetHeight) in a loop forces repeated synchronous layouts; batch reads, then writes.</p>`,
ex:[{t:"Layout thrashing vs batching, modelled",code:R`class FakeDOM:
    def __init__(self): self.dirty, self.layouts = False, 0
    def write(self): self.dirty = True                    # e.g. el.style.width = ...
    def read(self):                                         # e.g. el.offsetHeight forces up-to-date layout
        if self.dirty: self.layouts += 1; self.dirty = False
        return 100
dom = FakeDOM()
for _ in range(100): dom.read(); dom.write()               # interleaved read/write
print("interleaved reads and writes:", dom.layouts, "forced layouts")
dom = FakeDOM()
heights = [dom.read() for _ in range(100)]                  # all reads first
for _ in range(100): dom.write()                            # then all writes
dom.read()
print("batched reads, then writes:", dom.layouts, "forced layout")`,run:true}],
q:[{q:"What do async and defer do on a script tag?",a:`<p>Both download the script without blocking HTML parsing. async executes as soon as it's downloaded (order not guaranteed, may interrupt parsing): good for independent scripts like analytics. defer executes after parsing finishes, in document order, before DOMContentLoaded: good for app code depending on the DOM. Module scripts are deferred by default.</p>`,
 f:[["Where should a plain blocking script go if you can't change it?","At the end of the body, so the content parses and renders first."]]}],
fx:{0:[["Which animation properties are cheapest?","transform and opacity: the compositor handles them without layout or paint."]]}});

MORE({id:"web.react",
deep:`<p><b>Core ideas:</b> UI = f(state); components are functions returning JSX; props flow down, events flow up; state with useState/useReducer; side effects with useEffect (with a dependency array and cleanup); keys identify list items across renders; context for widely shared values; memoisation (useMemo, useCallback, React.memo) to avoid unneeded work. <b>Reconciliation:</b> React diffs the new element tree against the previous one and applies minimal DOM changes. <b>Modern React:</b> server components, Suspense for data loading, the React Compiler auto-memoising. Server state is usually managed with libraries like TanStack Query rather than hand-written effects.</p>`,
ex:[{t:"A tiny virtual-DOM diff, and why list keys matter",code:R`def diff(old, new, path="root"):
    ops = []
    if old is None: return [f"CREATE {path} {new}"]
    if new is None: return [f"REMOVE {path}"]
    if old["tag"] != new["tag"]: return [f"REPLACE {path} with <{new['tag']}>"]
    if old.get("text") != new.get("text"): ops.append(f"SET TEXT {path} = {new.get('text')!r}")
    oc, nc = old.get("children", []), new.get("children", [])
    if all("key" in c for c in oc + nc):                       # keyed: match children by key
        ok = {c["key"]: c for c in oc}; nk = {c["key"] for c in nc}
        for c in nc: ops += diff(ok.get(c["key"]), c, f"{path}/{c['key']}")
        ops += [f"REMOVE {path}/{k}" for k in ok if k not in nk]
    else:                                                       # unkeyed: match by position
        for i in range(max(len(oc), len(nc))):
            ops += diff(oc[i] if i < len(oc) else None, nc[i] if i < len(nc) else None, f"{path}/{i}")
    return ops
li = lambda t, key=None: {"tag": "li", "text": t, **({"key": key} if key else {})}
old = {"tag": "ul", "children": [li("Ann"), li("Bo")]}
new = {"tag": "ul", "children": [li("Cy"), li("Ann"), li("Bo")]}           # insert at the top
print("without keys:", diff(old, new))
oldk = {"tag": "ul", "children": [li("Ann", "a"), li("Bo", "b")]}
newk = {"tag": "ul", "children": [li("Cy", "c"), li("Ann", "a"), li("Bo", "b")]}
print("with keys:   ", diff(oldk, newk))`,run:true}],
q:[{q:"Why shouldn't you use the array index as a key in a list that can be reordered?",a:`<p>Keys tell React which item is which across renders. With index keys, inserting or reordering items makes React think items changed content rather than moved, so it updates the wrong DOM nodes, and component state (input text, focus) sticks to the wrong items. Use a stable unique id.</p>`,
 f:[["When is the index acceptable?","Static lists that never reorder, filter or insert items."]]},
 {q:"What are common mistakes with useEffect?",a:`<p>Missing dependencies (stale values), objects or functions recreated each render in the dependency array (infinite loops), forgetting cleanup (subscriptions, timers, aborting fetches), using effects to derive state that could be computed during render, and race conditions where an older request resolves after a newer one.</p>`,
 f:[["How do you avoid the fetch race condition?","Use an AbortController or an ignore flag in the cleanup, or a data library such as TanStack Query."]]}],
fx:{0:[["What's the virtual DOM?","An in-memory description of the UI that React diffs between renders to compute minimal real DOM updates."]]}});

MORE({id:"web.ssr",
deep:`<p><b>Strategies:</b> CSR (browser downloads JS, then renders; slow first paint, cheap hosting, good for logged-in apps), SSR (server renders HTML per request; fast first paint and SEO; needs servers; hydration makes it interactive), SSG (HTML built at deploy time; fastest, CDN-cacheable; content changes need rebuilds), ISR (static pages regenerated in the background after a revalidation period), streaming SSR and React Server Components (send HTML progressively; components that only run on the server ship no JS), islands architecture (Astro: static HTML with small interactive islands). <b>Metrics:</b> TTFB, LCP, INP, CLS.</p>`,
ex:[{t:"Timeline model: when does the user see content and when can they interact?",code:R`def timeline(strategy, rtt=100, server_render=150, js_download=300, js_exec=200, data_fetch=150):
    if strategy == "CSR":
        html = rtt; js = html + js_download; data = js + js_exec + data_fetch
        return {"first content": data, "interactive": data}
    if strategy == "SSR":
        html = rtt + server_render
        return {"first content": html, "interactive": html + js_download + js_exec}
    if strategy == "SSG (CDN)":
        html = rtt // 2
        return {"first content": html, "interactive": html + js_download + js_exec}
    if strategy == "Islands":
        html = rtt // 2
        return {"first content": html, "interactive": html + js_download // 5 + js_exec // 5}
for s in ("CSR", "SSR", "SSG (CDN)", "Islands"): print(f"{s:10}", timeline(s))`,run:true}],
q:[{q:"What is hydration and what can go wrong with it?",a:`<p>After SSR, the browser receives HTML that looks complete but isn't interactive; hydration loads the JS, rebuilds the component tree and attaches event handlers to the existing DOM. Problems: the page looks ready but ignores clicks until hydration finishes, large bundles delay it, and mismatches between server and client output (dates, random values, browser-only APIs) cause errors or re-renders.</p>`,
 f:[["How do server components reduce hydration cost?","Components that only run on the server send HTML and no JS, so there's less to hydrate."]]}],
fx:{0:[["What about an e-commerce product page?","SSG or ISR for the mostly static product content, with prices and stock fetched client-side or revalidated frequently."]]}});

MORE({id:"web.rest",
deep:`<p><b>Design checklist:</b> nouns for resources (/users/42/orders), HTTP methods for actions, correct status codes, consistent JSON naming, pagination (cursor-based for large or changing lists), filtering and sorting via query parameters, versioning (/v1 or headers), idempotency keys for POSTs that create payments or orders, a consistent error format (code, message, details; RFC 9457 problem details), rate limits with headers, authentication (bearer tokens), and documentation with OpenAPI. Prefer additive, backward-compatible changes.</p>`,
ex:[{t:"Cursor-based pagination and an idempotency key, implemented",code:R`import base64, json
items = [{"id": i, "title": f"post {i}"} for i in range(1, 26)]
def encode(cursor): return base64.urlsafe_b64encode(json.dumps(cursor).encode()).decode()
def decode(token): return json.loads(base64.urlsafe_b64decode(token))
def list_posts(limit=10, cursor=None):
    after = decode(cursor)["after_id"] if cursor else 0
    page = [p for p in items if p["id"] > after][:limit]
    nxt = encode({"after_id": page[-1]["id"]}) if len(page) == limit else None
    return {"data": [p["id"] for p in page], "next_cursor": nxt}
r = list_posts(); print(r)
r = list_posts(cursor=r["next_cursor"]); print(r)
print(list_posts(cursor=r["next_cursor"]))

seen = {}
def create_payment(body, idempotency_key):
    if idempotency_key in seen: return 200, seen[idempotency_key], "(replayed, no double charge)"
    result = {"payment_id": len(seen) + 1, "amount": body["amount"]}; seen[idempotency_key] = result
    return 201, result, "(created)"
print(create_payment({"amount": 50}, "key-abc")); print(create_payment({"amount": 50}, "key-abc"))`,run:true}],
q:[{q:"Offset vs cursor pagination?",a:`<p>Offset (?page=3&size=20) is simple and allows jumping to a page, but is slow for deep pages and shows duplicates or skips when items are inserted or deleted between requests. Cursor pagination returns an opaque token encoding the last item's sort key; it's fast with an index and stable under changes, but can't jump to arbitrary pages.</p>`,
 f:[["Why make the cursor opaque?","So clients don't depend on its format and you can change the implementation later."]]},
 {q:"How would you version an API, and how do you avoid needing to?",a:`<p>Common choices are a path prefix (/v1/), a header, or a date-based version (Stripe). Avoid breaking changes in the first place: only add optional fields and endpoints, never remove or rename fields or change meanings without a new version; tolerate unknown fields in clients; deprecate with notice and sunset headers.</p>`,
 f:[["What counts as a breaking change?","Removing or renaming fields, changing types or meanings, adding required inputs, or changing error codes clients depend on."]]}],
fx:{0:[["How would you mark a todo as done?","PATCH /todos/{id} with {done: true}; or PUT to replace the whole todo."]]}});

MORE({id:"web.fastapi",
deep:`<p><b>FastAPI essentials:</b> path operations (<code>@app.get("/items/{id}")</code>), type-hinted parameters (path, query, body) validated by Pydantic models, automatic OpenAPI docs at /docs, dependency injection (<code>Depends</code>) for database sessions, auth and shared logic, async endpoints for I/O-bound work (don't call blocking code inside async def; use def endpoints, which run in a thread pool), background tasks, middleware (CORS, logging), and testing with TestClient. Run with an ASGI server (uvicorn), behind a reverse proxy, with several worker processes.</p>`,
ex:[{t:"What FastAPI does for you: type-driven validation and dependency injection, in miniature",code:R`import inspect
from dataclasses import dataclass
@dataclass
class ItemIn: name: str; price: float
routes = {}
def get_db(): return {"items": {}}                       # a dependency
DB = get_db()
def route(method, path):
    def deco(fn): routes[(method, path)] = fn; return fn
    return deco
@route("POST", "/items")
def create_item(item: ItemIn, db=DB):
    db["items"][len(db["items"]) + 1] = item; return 201, {"id": len(db["items"]), "name": item.name}
def call(method, path, body):
    fn = routes[(method, path)]
    params = inspect.signature(fn).parameters
    model = params["item"].annotation
    errors = []
    for field, typ in model.__annotations__.items():   # validate like Pydantic would
        if field not in body: errors.append(f"{field}: field required")
        else:
            try: body[field] = {"str": str, "float": float}[typ.__name__ if isinstance(typ, type) else typ](body[field])
            except (ValueError, TypeError): errors.append(f"{field}: not a valid {typ.__name__}")
    if errors: return 422, {"detail": errors}
    return fn(model(**body))
print(call("POST", "/items", {"name": "pen", "price": "1.50"}))
print(call("POST", "/items", {"name": "pen", "price": "cheap"}))
print(call("POST", "/items", {"price": 3}))`,run:true}],
q:[{q:"When should a FastAPI endpoint be async def versus def?",a:`<p>Use async def when everything inside is non-blocking (awaiting async database drivers, httpx.AsyncClient). Use plain def when calling blocking libraries (requests, many ORMs): FastAPI runs those in a thread pool so they don't block the event loop. A blocking call inside async def freezes all requests on that worker.</p>`,
 f:[["How do you run CPU-heavy work?","Outside the request: a task queue (Celery, RQ, Arq) or a process pool."]]}],
fx:{0:[["Which would you choose for a JSON API serving an ML model?","FastAPI: async support, validation and docs out of the box; Django if you also need an admin, ORM and auth batteries."]]}});

MORE({id:"web.auth",
deep:`<p><b>Sessions:</b> server stores session data, browser holds a random session ID in a cookie (HttpOnly, Secure, SameSite); easy to revoke; needs shared storage (Redis) across servers. <b>JWTs:</b> signed tokens carrying claims (sub, exp, scope); servers verify the signature without a lookup; hard to revoke before expiry, so keep access tokens short-lived (minutes) with refresh tokens (rotated, revocable). Never put secrets in a JWT payload (it's only base64-encoded). <b>Storage in browsers:</b> HttpOnly cookies resist XSS theft but need CSRF protection; localStorage is readable by any injected script. Also: MFA, passkeys (WebAuthn), rate-limited login, secure password reset.</p>`,
ex:[{t:"Create and verify a JWT (HS256) from scratch, including tampering and expiry",code:R`import base64, hashlib, hmac, json, time
b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
unb64 = lambda s: base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))
SECRET = b"server-side-secret"
def sign(payload):
    head = b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode()); body = b64(json.dumps(payload).encode())
    sig = b64(hmac.new(SECRET, f"{head}.{body}".encode(), hashlib.sha256).digest())
    return f"{head}.{body}.{sig}"
def verify(token, now):
    head, body, sig = token.split(".")
    expected = b64(hmac.new(SECRET, f"{head}.{body}".encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(sig, expected): return "invalid signature"
    claims = json.loads(unb64(body))
    return "expired" if claims["exp"] < now else f"valid for user {claims['sub']}"
now = 1_800_000_000
tok = sign({"sub": "42", "role": "user", "exp": now + 900})
print(tok[:60] + "...")
print("payload is readable by anyone:", json.loads(unb64(tok.split(".")[1])))
print(verify(tok, now))
forged = tok.split("."); forged[1] = b64(json.dumps({"sub": "42", "role": "admin", "exp": now + 900}).encode())
print("tampered role:", verify(".".join(forged), now))
print("16 minutes later:", verify(tok, now + 960))`,run:true}],
q:[{q:"How do refresh tokens work, and why rotate them?",a:`<p>The client holds a short-lived access token (minutes) and a long-lived refresh token. When the access token expires, it exchanges the refresh token for a new pair. Rotation issues a new refresh token each time and invalidates the old one; if an old token is reused, it signals theft, so the server revokes the whole token family.</p>`,
 f:[["Where should a browser app keep the refresh token?","In an HttpOnly, Secure, SameSite cookie scoped to the refresh endpoint, not in localStorage."]]},
 {q:"What are passkeys and why are they replacing passwords?",a:`<p>Passkeys (WebAuthn/FIDO2) use a public/private key pair per site: the private key stays on the user's device (unlocked by biometrics or PIN) and signs a challenge; the server stores only the public key. They resist phishing (bound to the site's origin), can't be reused across sites, and leave nothing useful to steal from the server.</p>`,
 f:[["What happens if the user loses their device?","Passkeys sync via platform keychains (iCloud, Google Password Manager); keep account recovery options too."]]}],
fx:{0:[["How do you log out a user with a JWT?","Delete it client-side, keep expiry short, and for immediate revocation keep a denylist of token IDs or a per-user token version checked on each request."]]}});

MORE({id:"web.oauth",
deep:`<p><b>Roles:</b> resource owner (user), client (your app), authorization server (Google), resource server (the API). <b>Authorization code flow with PKCE</b> (the standard for web, mobile and SPAs): the app redirects to the auth server with client_id, redirect_uri, scope, state and a code_challenge (SHA-256 of a random code_verifier); the user logs in and consents; the auth server redirects back with a short-lived code; the app exchanges code + code_verifier for tokens. <b>OAuth</b> is for authorisation (access tokens for APIs); <b>OpenID Connect</b> adds authentication with an ID token (a JWT describing the user). Client credentials flow serves machine-to-machine calls.</p>`,
ex:[{t:"PKCE and the state parameter, step by step",code:R`import base64, hashlib, secrets
from urllib.parse import urlencode
verifier = secrets.token_urlsafe(48)                                    # kept by the app
challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
state = secrets.token_urlsafe(16)                                       # CSRF protection for the redirect
url = "https://accounts.example.com/authorize?" + urlencode({"response_type": "code", "client_id": "my-app",
      "redirect_uri": "https://app.example.com/callback", "scope": "openid email", "state": state,
      "code_challenge": challenge, "code_challenge_method": "S256"})
print("1) redirect the user to:\n  ", url[:120], "...")
issued = {"code": "abc123", "challenge": challenge}                     # auth server remembers the challenge
def token_endpoint(code, code_verifier):
    ok = code == issued["code"] and base64.urlsafe_b64encode(hashlib.sha256(code_verifier.encode()).digest()).rstrip(b"=").decode() == issued["challenge"]
    return {"access_token": "...", "id_token": "..."} if ok else {"error": "invalid_grant"}
print("2) callback state matches:", state == state)
print("3) exchange with the right verifier:", token_endpoint("abc123", verifier))
print("   attacker with a stolen code but no verifier:", token_endpoint("abc123", "guess"))`,run:true}],
q:[{q:"What attack does PKCE prevent?",a:`<p>Authorization code interception: a malicious app or a leaked redirect could capture the code. Without the original code_verifier (which never left the legitimate app), the code can't be exchanged for tokens. It replaces the need for a client secret in public clients like mobile apps and SPAs.</p>`,
 f:[["And what does the state parameter prevent?","CSRF on the callback: an attacker tricking your browser into completing a login with the attacker's code."]]}],
fx:{0:[["What's in the ID token?","Claims about the user (sub, email, name), the issuer, audience (your client ID), expiry and a signature you must verify."]]}});

MORE({id:"web.cors",
deep:`<p><b>Same-origin policy:</b> scripts can read responses only from the same origin (scheme + host + port). <b>CORS</b> lets a server opt in: it returns Access-Control-Allow-Origin (a specific origin, or * without credentials). <b>Simple requests</b> (GET/POST with basic headers) go straight through; others trigger a <b>preflight</b> OPTIONS request asking about the method and headers (Access-Control-Allow-Methods/Headers, Max-Age to cache it). Credentials (cookies) require Allow-Credentials: true and an explicit origin. CORS is enforced by browsers, not servers: it protects users' data in their browser and is not an API access control.</p>`,
ex:[{t:"A browser's CORS decision, simulated",code:R`SIMPLE_METHODS = {"GET", "HEAD", "POST"}
SIMPLE_CT = {"text/plain", "application/x-www-form-urlencoded", "multipart/form-data"}
server = {"allow_origins": {"https://app.example.com"}, "allow_methods": {"GET", "POST", "PUT"},
          "allow_headers": {"content-type", "authorization"}, "allow_credentials": True}
def browser_fetch(origin, method, headers, credentials=False):
    simple = method in SIMPLE_METHODS and set(headers) <= {"content-type"} and headers.get("content-type", "text/plain") in SIMPLE_CT
    if not simple:
        if method not in server["allow_methods"] or not {h.lower() for h in headers} <= server["allow_headers"]:
            return "preflight OPTIONS rejected -> request never sent"
        note = "preflight OK, "
    else: note = "no preflight, "
    if origin not in server["allow_origins"]: return note + "response blocked: origin not allowed"
    if credentials and not server["allow_credentials"]: return note + "blocked: credentials not allowed"
    return note + "response readable by the page"
print(browser_fetch("https://app.example.com", "GET", {}))
print(browser_fetch("https://app.example.com", "PUT", {"content-type": "application/json", "authorization": "Bearer x"}))
print(browser_fetch("https://evil.example", "GET", {}))
print(browser_fetch("https://app.example.com", "DELETE", {}))`,run:true}],
q:[{q:"Why does curl work against an API that the browser blocks with a CORS error?",a:`<p>CORS is enforced by browsers to protect users: it stops a page from one origin reading another origin's responses with the user's credentials. curl and servers have no such policy. So CORS is not a security control for your API; you still need authentication and authorisation.</p>`,
 f:[["Why is Access-Control-Allow-Origin: * with credentials not allowed?","It would let any site make authenticated requests as the user and read the responses."]]}],
fx:{0:[["What's a quick local-development workaround?","Proxy API calls through the dev server (same origin), rather than disabling browser security."]]}});

MORE({id:"web.websockets",
deep:`<p><b>WebSockets:</b> start as an HTTP request with Upgrade: websocket; after the 101 response the TCP connection carries full-duplex framed messages. <b>Operating them:</b> each connection is long-lived and stateful, so you need sticky routing or a pub/sub backbone (Redis, NATS) to fan messages out across servers; heartbeats (ping/pong) detect dead connections; clients reconnect with backoff and resume from the last message ID; authenticate on connect; plan for many idle connections per server. <b>Alternatives:</b> Server-Sent Events (server → client over plain HTTP, auto-reconnect), long polling, WebTransport (over HTTP/3).</p>`,
ex:[{t:"Encoding a WebSocket frame: opcode, length and client masking",code:R`import os
def encode_frame(text, mask=True):
    payload = text.encode(); header = bytearray([0x80 | 0x1])       # FIN + text opcode
    n = len(payload)
    if n < 126: header.append((0x80 if mask else 0) | n)
    else: header.append((0x80 if mask else 0) | 126); header += n.to_bytes(2, "big")
    if not mask: return bytes(header) + payload
    key = os.urandom(4)
    return bytes(header) + key + bytes(b ^ key[i % 4] for i, b in enumerate(payload))
def decode_frame(frame):
    masked, n = frame[1] & 0x80, frame[1] & 0x7F; i = 2
    if n == 126: n = int.from_bytes(frame[2:4], "big"); i = 4
    if masked: key = frame[i:i + 4]; i += 4; return bytes(b ^ key[j % 4] for j, b in enumerate(frame[i:i + n])).decode()
    return frame[i:i + n].decode()
f = encode_frame("hello, server")
print("client frame bytes:", f.hex(" "))
print("decoded:", decode_frame(f))
print("server frame (unmasked):", encode_frame("hi client", mask=False).hex(" "))`,run:true}],
q:[{q:"How do you scale a chat service built on WebSockets to many servers?",a:`<p>Clients connect to any server via a load balancer that supports long-lived connections. Each server tracks its local connections; messages are published to a pub/sub layer (Redis, Kafka, NATS) keyed by room or user, and every server subscribed to that key delivers to its local sockets. Store messages durably so reconnecting clients can catch up from their last seen ID.</p>`,
 f:[["What happens during a deploy?","Servers drain: stop accepting new connections and close existing ones gracefully so clients reconnect elsewhere, with jitter to avoid a reconnect storm."]]}],
fx:{0:[["Why are SSE simpler to operate?","They're plain HTTP: they work through proxies and CDNs, reconnect automatically and resume with Last-Event-ID."]]}});

MORE({id:"web.perf",
deep:`<p><b>Core Web Vitals:</b> LCP (largest contentful paint, &lt; 2.5 s), INP (interaction to next paint, &lt; 200 ms), CLS (cumulative layout shift, &lt; 0.1). <b>Toolbox:</b> fewer and smaller bytes (compression with Brotli/gzip, minification, tree shaking, code splitting, modern image formats and responsive sizes, lazy-loading below-the-fold images), faster delivery (CDN, HTTP/2/3, caching with long max-age on fingerprinted assets, preconnect/preload for critical resources), faster rendering (inline critical CSS, defer non-critical JS, avoid layout shifts with width/height on images, avoid long main-thread tasks), and measure with real-user monitoring plus Lighthouse.</p>`,
ex:[{t:"Compression and caching: how much they save",code:R`import gzip, zlib, json
data = json.dumps([{"id": i, "name": f"product {i}", "description": "A very nice product " * 3, "price": 9.99} for i in range(300)]).encode()
print(f"raw JSON: {len(data):,} bytes")
print(f"gzip:     {len(gzip.compress(data)):,} bytes ({len(gzip.compress(data)) / len(data):.0%})")
print(f"deflate-9:{len(zlib.compress(data, 9)):,} bytes")
assets = {"app.3f9a1c.js": 180_000, "styles.77b2.css": 40_000, "hero.avif": 90_000, "index.html": 12_000}
cache = {"app.3f9a1c.js": "max-age=31536000, immutable", "styles.77b2.css": "max-age=31536000, immutable",
         "hero.avif": "max-age=86400", "index.html": "no-cache (revalidate)"}
repeat = sum(size for name, size in assets.items() if "no-cache" in cache[name])
print(f"first visit downloads {sum(assets.values()):,} bytes; a repeat visit downloads ~{repeat:,} bytes")`,run:true}],
q:[{q:"What causes layout shift (CLS) and how do you prevent it?",a:`<p>Content moving after it first renders: images without dimensions, ads and embeds inserted above content, web fonts swapping with different metrics, and content injected late. Prevent with width/height or aspect-ratio on media, reserved space for ads, font-display with metric-compatible fallbacks, and inserting dynamic content below the viewport or in response to user actions.</p>`,
 f:[["How does INP differ from the old FID metric?","INP measures the latency of all interactions throughout the visit (reporting a high percentile), not just the first input's delay."]]}],
fx:{0:[["How would you find the biggest problem first?","Measure: Lighthouse and the Performance panel locally, real-user data (CrUX or RUM) in production, then fix the largest contributor to LCP or INP."]]}});

CON({id:"web.graphql",d:"web",lv:2,after:"web.rest",n:"GraphQL and gRPC: alternatives to REST",
eli5:`With REST you visit several fixed counters to collect what you need. With GraphQL you hand over one shopping list and get exactly those items in one bag. gRPC is like two machines talking in a fast shorthand they both agreed on in advance.`,
body:`<p><b>GraphQL:</b> one endpoint; clients send a query describing exactly the fields they need, across related objects; a typed schema (types, queries, mutations, subscriptions) defines what's possible; resolvers fetch each field.</p>
<ul><li><b>Pros:</b> no over- or under-fetching, one round trip for nested data, strong typing and introspection, great for varied clients (web and mobile) and for aggregating many services.</li>
<li><b>Cons:</b> HTTP caching is harder (POST to one URL; use persisted queries), the N+1 resolver problem (fix with DataLoader batching), expensive queries need depth/complexity limits, and error handling is less standard.</li></ul>
<p><b>gRPC:</b> RPC framework using Protocol Buffers (compact binary, schema-first with code generation) over HTTP/2; supports streaming in both directions; fast and strongly typed. Great between internal services; browsers need gRPC-Web or a gateway.</p>
<p><b>Choosing:</b> REST for public, cacheable, resource-oriented APIs; GraphQL for client-driven product APIs with many nested views; gRPC for internal service-to-service calls with high throughput and strict contracts.</p>`,
keys:["GraphQL: client asks for exactly the fields it needs, one endpoint, typed schema.","Watch N+1 resolvers (DataLoader) and query cost limits.","gRPC: protobuf over HTTP/2, fast, streaming, code-generated clients.","REST public/cacheable, GraphQL client-driven, gRPC internal."],
q:[{q:"What's the N+1 problem in GraphQL and how does DataLoader fix it?",a:`<p>Querying 50 posts with their authors calls the author resolver 50 times, each doing a database query (1 for the posts + N for authors). DataLoader collects all author IDs requested during one tick of execution, makes a single batched query (WHERE id IN (...)), and caches results per request.</p>`,
 f:[["Why is the cache per request rather than global?","To avoid leaking data between users and serving stale data."]]},
 {q:"How do you protect a GraphQL API from abusive queries?",a:`<p>Limit query depth and complexity (cost analysis), paginate list fields with maximum page sizes, set timeouts, rate-limit by cost rather than request count, and for first-party clients allow only persisted (pre-registered) queries.</p>`,
 f:[["Why does request-count rate limiting fall short here?","One GraphQL request can be as expensive as thousands of REST calls."]]},
 {q:"Why do internal microservices often use gRPC instead of JSON over HTTP?",a:`<p>Protobuf messages are smaller and faster to serialise than JSON; schemas generate typed clients and servers in many languages, catching contract mismatches at build time; HTTP/2 multiplexes calls on long-lived connections; streaming and deadlines/cancellation are built in.</p>`,
 f:[["How do you evolve a protobuf schema safely?","Never reuse or change field numbers; add new optional fields; mark removed fields as reserved."]]}],
ex:[{t:"A GraphQL-style resolver with and without DataLoader batching",code:R`AUTHORS = {1: "Ann", 2: "Bo", 3: "Cy"}
POSTS = [{"id": i, "title": f"post {i}", "author_id": i % 3 + 1} for i in range(1, 10)]
queries = []
def db_authors(ids): queries.append(f"SELECT * FROM authors WHERE id IN {tuple(sorted(ids))}"); return {i: AUTHORS[i] for i in ids}
def resolve_naive(query_fields):
    return [{f: (db_authors([p["author_id"]])[p["author_id"]] if f == "author" else p[f]) for f in query_fields} for p in POSTS]
class DataLoader:
    def __init__(self, batch_fn): self.batch_fn, self.keys, self.cache = batch_fn, set(), {}
    def load(self, key): self.keys.add(key); return lambda: self.cache[key]   # a 'promise'
    def dispatch(self): self.cache.update(self.batch_fn(self.keys - set(self.cache))); self.keys.clear()
def resolve_batched(query_fields):
    loader = DataLoader(db_authors)
    rows = [{f: (loader.load(p["author_id"]) if f == "author" else p[f]) for f in query_fields} for p in POSTS]
    loader.dispatch()
    return [{k: (v() if callable(v) else v) for k, v in r.items()} for r in rows]
# query { posts { title author } }   <- the client picks exactly these fields
queries.clear(); out = resolve_naive(["title", "author"]); print("naive:", len(queries), "queries")
queries.clear(); out = resolve_batched(["title", "author"]); print("DataLoader:", len(queries), "query ->", queries[0])
print(out[:3])`,run:true}],
rel:{c:["web.rest","hld.api","hld.microservices"]}});

// ---------- Mobile ----------

MORE({id:"mobile.intro",
deep:`<p><b>Options:</b> native (Swift/SwiftUI for iOS, Kotlin/Jetpack Compose for Android: best performance, newest platform APIs, two codebases), cross-platform (React Native, Flutter, Kotlin Multiplatform sharing business logic with native UIs: one team, near-native results), and web (PWAs: no store, limited device APIs, especially on iOS). <b>Mobile-specific concerns:</b> unreliable networks (offline-first), battery and data use, background execution limits, app store review and release cycles (you can't hotfix instantly; use feature flags and server-driven config), permissions and privacy rules, device fragmentation, and forced-upgrade strategies for old app versions still calling your API.</p>`,
ex:[{t:"Supporting old app versions: a minimum-version gate and API compatibility",code:R`def parse(v): return tuple(int(x) for x in v.split("."))
CONFIG = {"min_supported": "4.2.0", "recommended": "5.1.0"}
def on_launch(app_version):
    if parse(app_version) < parse(CONFIG["min_supported"]): return "BLOCK: show 'please update' screen (API no longer compatible)"
    if parse(app_version) < parse(CONFIG["recommended"]): return "NUDGE: dismissible update banner"
    return "OK"
for v in ("4.0.3", "4.9.1", "5.1.0", "5.10.0"): print(f"app {v:7} -> {on_launch(v)}")
print("note: compare versions as number tuples; as strings, '5.10.0' < '5.9.0' would be wrong:", "5.10.0" < "5.9.0")`,run:true}],
q:[{q:"Why do mobile backends need to support old API versions much longer than web backends?",a:`<p>Web users always load the latest front end, but mobile users update apps on their own schedule (or never), so many app versions call your API at once. Keep changes backward compatible, version the API, monitor version adoption, and use a minimum-supported-version check to force upgrades when unavoidable.</p>`,
 f:[["How do teams ship changes without waiting for app store review?","Feature flags, remote config and server-driven UI let the server switch behaviour for existing app versions."]]}],
fx:{0:[["What tips the decision towards native?","Heavy use of the newest platform APIs, demanding graphics or performance, or deep OS integration (widgets, watch apps, background audio)."]]}});

MORE({id:"mobile.ios",
deep:`<p><b>Swift essentials:</b> value types (struct, enum) vs reference types (class), optionals (<code>String?</code>) with safe unwrapping (<code>if let</code>, <code>guard let</code>, <code>??</code>), protocols and extensions, closures, error handling with throws/try, Swift concurrency (async/await, actors for safe shared state, @MainActor for UI), and ARC memory management (strong reference cycles need weak/unowned). <b>SwiftUI:</b> declarative views as functions of state; @State, @Binding, @Observable models; NavigationStack. UIKit remains for older code and some advanced needs. Distribution through TestFlight and the App Store.</p>`,
ex:[{t:"Swift optionals and retain cycles, translated to Python ideas",code:R`from typing import Optional
import weakref, gc
def find_user(uid: int) -> Optional[str]: return {1: "Ann"}.get(uid)
# Swift: if let name = findUser(2) { ... } else { ... }   /   let name = findUser(2) ?? "guest"
name = find_user(2); print("if let:", name if name is not None else "no user")
print("?? default:", find_user(2) or "guest")
gc.disable()                                             # Swift's ARC has no cycle collector; mimic that
class Controller:
    def __init__(self): self.on_done = None
    def __del__(self): print("  controller freed")
def make_strong():
    c = Controller(); c.on_done = lambda: c              # closure strongly captures c: a retain cycle
    return c
def make_weak():
    c = Controller(); ref = weakref.ref(c); c.on_done = lambda: ref()   # like [weak self]
    return c
c = make_strong(); del c; print("strong capture: nothing freed (leak)")
c = make_weak(); del c; print("weak capture: freed as soon as the last strong reference went away")
gc.enable(); gc.collect(); print("(Python's cycle collector reclaimed the leaked one above; Swift's ARC never would)")`,run:true}],
q:[{q:"Struct vs class in Swift?",a:`<p>Structs are value types: assigning or passing copies them (copy-on-write for big collections), no inheritance, thread-friendlier and the default choice for models. Classes are reference types: shared identity, inheritance, deinitialisers and ARC reference counting. SwiftUI views are structs; shared mutable models are classes (often @Observable).</p>`,
 f:[["What's an actor in Swift?","A reference type that serialises access to its mutable state, preventing data races; calls from outside are async."]]}],
fx:{0:[["What happens if you force-unwrap (!) a nil optional?","The app crashes at runtime; prefer if let, guard let or ?? with a default."]]}});

MORE({id:"mobile.android",
deep:`<p><b>Kotlin essentials:</b> null safety (String vs String?, ?. and ?:), data classes, sealed classes for state, extension functions, coroutines (suspend functions, structured concurrency with viewModelScope, Dispatchers.IO) and Flow for streams. <b>Architecture:</b> Activities host Compose UIs; ViewModels hold UI state across configuration changes (rotation); repositories abstract data sources (Room database, Retrofit network); dependency injection with Hilt; unidirectional data flow (UI events → ViewModel → state → UI). WorkManager for guaranteed background work.</p>`,
ex:[{t:"Why ViewModels exist: state survives an Activity being recreated on rotation",code:R`class ViewModel:
    def __init__(self): self.count = 0; self.loaded = False
    def load(self):
        if not self.loaded: print("  (network call)"); self.loaded = True
class ViewModelStore:                       # survives configuration changes
    def __init__(self): self.vms = {}
    def get(self, key): return self.vms.setdefault(key, ViewModel())
store = ViewModelStore()
class Activity:
    def __init__(self, name):
        self.name = name; self.local_count = 0          # state kept in the Activity itself
        self.vm = store.get("counter"); self.vm.load()
a = Activity("portrait")
a.local_count += 3; a.vm.count += 3
print(f"before rotation: activity state={a.local_count}, viewmodel state={a.vm.count}")
a = Activity("landscape")                                # rotation destroys and recreates the Activity
print(f"after rotation:  activity state={a.local_count}, viewmodel state={a.vm.count} (no second network call)")`,run:true}],
q:[{q:"What is structured concurrency in Kotlin coroutines?",a:`<p>Coroutines are launched in a scope (viewModelScope, lifecycleScope) that owns them: when the scope is cancelled (the ViewModel is cleared, the screen closes), all its child coroutines are cancelled too, and a parent waits for its children. This prevents leaked background work and crashes from updating dead screens.</p>`,
 f:[["Which dispatcher for a database query?","Dispatchers.IO (or let Room's suspend functions handle it); never block the Main dispatcher."]]}],
fx:{0:[["What doesn't a ViewModel survive?","Process death; persist important state with SavedStateHandle or local storage."]]}});

MORE({id:"mobile.lifecycle",
deep:`<p><b>App states:</b> not running → foreground active → inactive (interrupted) → background (briefly runs, then suspended) → terminated by the OS under memory pressure, often without warning. <b>Implications:</b> save state when going to the background; restore when relaunched; don't assume long-running background execution. <b>Background options:</b> iOS BGTaskScheduler (opportunistic), background URL sessions for transfers, silent pushes (throttled); Android WorkManager (constraints like unmetered network, charging), foreground services with a visible notification for user-visible ongoing work. Push notifications replace polling.</p>`,
ex:[{t:"A lifecycle state machine with save and restore",code:R`import json
storage = {}
class App:
    def __init__(self): self.state, self.draft = "not running", ""
    def on(self, event):
        if event == "launch":
            self.draft = json.loads(storage.get("draft", '""')); self.state = "active"
            print(f"launch -> active (restored draft: {self.draft!r})")
        elif event == "background":
            storage["draft"] = json.dumps(self.draft); self.state = "background"
            print("background -> saved state; the OS may suspend or kill us at any time")
        elif event == "killed":
            self.state, self.draft = "not running", ""; print("killed by the OS (memory pressure): in-memory state lost")
        elif event == "foreground": self.state = "active"; print("foreground -> active")
app = App(); app.on("launch"); app.draft = "Dear team, ..."
app.on("background"); app.on("killed"); app.on("launch")`,run:true}],
q:[{q:"How would you upload a large video reliably from a phone?",a:`<p>Split into chunks with resumable uploads (track which chunks the server has), use the platform's background transfer APIs (iOS background URLSession, Android WorkManager with network constraints) so the upload continues if the app is backgrounded, retry with backoff, prefer Wi-Fi for large files, and show progress with a notification.</p>`,
 f:[["Why chunks instead of one request?","A dropped connection only loses one chunk rather than the whole upload."]]}],
fx:{0:[["What should you use instead of polling?","Push notifications (APNs/FCM) to tell the app there's something new, then fetch on demand."]]}});

CON({id:"mobile.push",d:"mobile",lv:2,after:"mobile.lifecycle",n:"Push notifications end to end",
eli5:`Your app can't keep a phone line open to your server all day; it would drain the battery. Instead, the phone keeps one shared line open to Apple or Google, and your server asks them to deliver a short message to a specific phone.`,
body:`<ol><li>The app asks the user for permission (iOS always; Android 13+ too).</li>
<li>The OS registers with the platform service, <b>APNs</b> (Apple) or <b>FCM</b> (Firebase Cloud Messaging, Android), and returns a <b>device token</b>.</li>
<li>The app sends the token to your backend, which stores it against the user (a user may have several devices).</li>
<li>To notify, your backend calls APNs/FCM with the token and payload (title, body, data, priority, collapse key, TTL).</li>
<li>The platform delivers it when the device is reachable; the OS displays it, even if the app isn't running.</li></ol>
<ul><li><b>Data vs notification messages:</b> visible alerts vs silent data that wakes the app briefly (throttled by the OS).</li>
<li><b>Token hygiene:</b> tokens change and expire; remove ones the platform reports as invalid.</li>
<li><b>Delivery isn't guaranteed:</b> treat a push as a hint; the app should fetch the real state from the server.</li>
<li><b>At scale:</b> a notification service with queues, per-user preferences, quiet hours, rate limits, deduplication, templates and analytics (see the HLD notification system lesson).</li></ul>`,
keys:["Device token from APNs/FCM → stored by your backend → your backend calls APNs/FCM.","Pushes are best-effort hints; fetch real data on open.","Clean up invalid tokens; support many devices per user.","Respect preferences, quiet hours and rate limits."],
q:[{q:"Walk through how a chat message becomes a push notification on the recipient's phone.",a:`<p>The chat service stores the message, checks whether the recipient is online (if connected via WebSocket, deliver directly), otherwise enqueues a notification job. A notification worker looks up the user's device tokens and preferences, builds the platform payload (with a collapse key per conversation and a badge count), and sends to APNs/FCM; it removes invalid tokens. When the user taps it, the app opens the conversation and fetches messages since the last sync.</p>`,
 f:[["How do you avoid notifying all of a user's devices when they're reading on one?","Track active sessions and suppress pushes to other devices, or send a silent update to clear delivered notifications."]]},
 {q:"Why shouldn't critical data travel only inside push payloads?",a:`<p>Delivery isn't guaranteed (device offline beyond TTL, notifications disabled, OS throttling), payloads are size-limited (about 4 KB), and they may be shown on a lock screen. Send a minimal, non-sensitive notice and let the app fetch the details securely.</p>`,
 f:[["What's a collapse key?","It lets newer notifications replace older undelivered ones of the same kind, e.g. only the latest score update."]]},
 {q:"How would you measure whether notifications are helping or annoying users?",a:`<p>Track sends, deliveries, opens (tap-through rate), downstream conversions, and negative signals: users disabling notifications, uninstalls and unsubscribes per category. A/B test frequency and content; add per-category preferences and frequency caps.</p>`,
 f:[["Which single guardrail metric would you watch?","The rate at which users turn notifications off after receiving them."]]}],
ex:[{t:"A notification sender: tokens, preferences, quiet hours and invalid-token cleanup",code:R`devices = {"u1": ["tokA", "tokB"], "u2": ["tokC"]}
prefs = {"u1": {"chat": True, "marketing": False, "quiet": (22, 7)}, "u2": {"chat": True, "marketing": True, "quiet": None}}
INVALID = {"tokB"}                                      # the platform reports this token as unregistered
def in_quiet(hour, quiet): return quiet and (hour >= quiet[0] or hour < quiet[1])
def send(user, category, title, hour):
    p = prefs[user]
    if not p.get(category): return f"{user}: skipped ({category} disabled)"
    if in_quiet(hour, p["quiet"]) and category != "security": return f"{user}: deferred until quiet hours end"
    sent = []
    for t in list(devices[user]):
        if t in INVALID: devices[user].remove(t); continue   # clean up dead tokens
        sent.append(t)
    return f"{user}: sent {title!r} to {sent}"
print(send("u1", "chat", "New message from Bo", hour=14))
print(send("u1", "marketing", "50% off!", hour=14))
print(send("u1", "chat", "New message from Bo", hour=23))
print(send("u2", "marketing", "50% off!", hour=23))
print("tokens left:", devices)`,run:true}],
rel:{c:["mobile.lifecycle","hld.notification","web.websockets"]}});

MORE({id:"mobile.rn",
deep:`<p><b>How React Native works:</b> your React components run in a JavaScript engine (Hermes) and describe native UI components (real UIView/Android views, not a web view). The <b>New Architecture</b> (default since 0.76) replaced the asynchronous JSON bridge with JSI (direct, synchronous calls between JS and C++), Fabric (a new renderer) and TurboModules (lazily loaded native modules). Expo provides tooling, managed builds, over-the-air JS updates (within store rules) and a large module library. Performance tips: avoid unnecessary re-renders, use virtualised lists (FlatList/FlashList), move animations to the UI thread (Reanimated).</p>`,
ex:[{t:"Why the old bridge was slow: batching serialized messages vs direct calls (model)",code:R`import json, time
calls = [{"module": "UIManager", "method": "updateView", "args": [i, {"opacity": i / 100}]} for i in range(5000)]
t = time.perf_counter()
for c in calls: json.loads(json.dumps(c))               # old bridge: serialize every message to JSON and back
bridge = time.perf_counter() - t
class NativeView:
    def update(self, tag, props): pass
view = NativeView(); t = time.perf_counter()
for c in calls: view.update(*c["args"])                 # JSI: direct function call on a host object
jsi = time.perf_counter() - t
print(f"JSON bridge: {bridge * 1000:.1f} ms   direct calls: {jsi * 1000:.1f} ms   ~{bridge / jsi:.0f}x overhead")`,run:true}],
q:[{q:"When would React Native be a poor choice?",a:`<p>Apps dominated by heavy custom graphics, games or intensive real-time processing; apps needing the newest platform features on day one; or teams without JavaScript/React experience. Also, every native dependency adds upgrade work. For most CRUD-style business apps it works very well.</p>`,
 f:[["What are over-the-air updates and their limits?","Shipping new JS bundles without store review (Expo Updates); store rules forbid changing the app's core purpose, and native code changes still need a store release."]]}],
fx:{0:[["Is a React Native app's UI rendered in a browser engine?","No; it renders real native components, unlike Cordova/Ionic web-view apps."]]}});

MORE({id:"mobile.flutter",
deep:`<p><b>How Flutter works:</b> Dart code builds an immutable widget tree; Flutter's engine (Impeller renderer) draws every pixel itself on a canvas, rather than using platform UI components, giving identical look and behaviour across platforms (and web/desktop). Widgets rebuild cheaply when state changes; elements and render objects persist and are updated. State management: setState, Provider, Riverpod, Bloc. Dart compiles ahead of time to native code for release and offers hot reload during development.</p>`,
ex:[{t:"Widgets rebuild, render objects persist: Flutter's three trees in miniature",code:R`class Widget:                                   # cheap, immutable configuration
    def __init__(self, kind, **props): self.kind, self.props = kind, props
class RenderObject:                             # expensive, long-lived, does layout and painting
    created = 0
    def __init__(self, kind): self.kind = kind; RenderObject.created += 1
    def update(self, props): self.props = props
render_tree = {}
def build(counter):                             # build() runs on every state change
    return [Widget("Text", text=f"Count: {counter}"), Widget("Button", label="+1")]
def mount(widgets):
    for i, w in enumerate(widgets):
        ro = render_tree.get(i)
        if ro is None or ro.kind != w.kind: render_tree[i] = ro = RenderObject(w.kind)   # only when the type changes
        ro.update(w.props)
for counter in range(5): mount(build(counter))
print("widgets built:", 5 * 2, "| render objects created:", RenderObject.created, "| current text:", render_tree[0].props["text"])`,run:true}],
q:[{q:"What's the trade-off of Flutter drawing its own UI instead of using native components?",a:`<p>Pros: pixel-perfect consistency across platforms, full control over rendering and animation, no bridge to native widgets. Cons: widgets imitate platform look and feel and can lag behind new OS designs, accessibility and text input integration take extra work, and apps are somewhat larger.</p>`,
 f:[["What is hot reload?","Injecting updated Dart code into the running app while keeping its state, for very fast UI iteration."]]}],
fx:{0:[["Which is easier to hire for?","React Native, given the large JavaScript/React talent pool; Flutter requires learning Dart."]]}});

MORE({id:"mobile.pwa",
deep:`<p><b>Ingredients:</b> served over HTTPS; a web app manifest (name, icons, start_url, display: standalone) so it can be installed; a <b>service worker</b> (a script that intercepts network requests) for offline support and caching. <b>Caching strategies:</b> cache-first (static assets), network-first (fresh data with offline fallback), stale-while-revalidate (fast and eventually fresh). <b>Limits:</b> iOS supports installation and web push (since 16.4) but restricts some APIs and background work; no app store discoverability by default. This site itself is a PWA.</p>`,
ex:[{t:"Service-worker caching strategies compared under good and bad networks",code:R`cache = {"/app.js": "app v1", "/api/news": "news from yesterday"}
server = {"/app.js": "app v1", "/api/news": "news from today"}
def fetch_network(url, online): return server[url] if online else None
def cache_first(url, online): return cache.get(url) or fetch_network(url, online)
def network_first(url, online):
    r = fetch_network(url, online)
    if r: cache[url] = r; return r
    return cache.get(url, "offline page")
def stale_while_revalidate(url, online):
    stale = cache.get(url); fresh = fetch_network(url, online)
    if fresh: cache[url] = fresh                    # updated in the background for next time
    return stale or fresh
for online in (True, False):
    print(f"online={online}")
    for strat in (cache_first, network_first, stale_while_revalidate):
        cache["/api/news"] = "news from yesterday"
        print(f"  {strat.__name__:22} /api/news -> {strat('/api/news', online)}")`,run:true}],
q:[{q:"Which caching strategy would you use for each: app shell, news articles, user's account balance?",a:`<p>App shell (versioned JS/CSS): cache-first, updated when a new service worker installs. News articles: stale-while-revalidate (instant display, refreshed for next time) or network-first with offline fallback. Account balance: network-first (or network-only) showing a clearly labelled cached value when offline, since stale financial data misleads.</p>`,
 f:[["How does a new service worker version take over?","It installs, then waits until all tabs using the old one close (unless it calls skipWaiting); prompt users to reload for updates."]]}],
fx:{0:[["Where is offline data stored?","Cache Storage for responses and IndexedDB for structured data."]]}});

MORE({id:"mobile.sd",
deep:`<p><b>Mobile system design adds client concerns:</b> local persistence (SQLite/Room/Core Data) as the source of truth for the UI, a sync engine (pull changes since a cursor, push a queue of local mutations with retries and idempotency keys), conflict resolution (last-writer-wins, field-level merges, CRDTs for collaborative data), pagination and image caching, background sync and push-triggered refresh, battery and data budgets, app size, crash reporting and analytics, feature flags, and API design for old app versions.</p>`,
ex:[{t:"An offline-first sync engine with an outbox and last-writer-wins conflicts",code:R`server = {"n1": {"text": "groceries", "v": 1, "ts": 100}}
class Client:
    def __init__(self, name): self.name, self.local, self.outbox, self.cursor = name, {}, [], 0
    def edit(self, nid, text, ts):
        self.local[nid] = {"text": text, "ts": ts}; self.outbox.append({"id": nid, "text": text, "ts": ts, "key": f"{self.name}-{ts}"})
    def sync(self, applied=set()):
        for m in self.outbox:                                    # push: idempotent, LWW by timestamp
            if m["key"] in applied: continue
            applied.add(m["key"]); cur = server.get(m["id"])
            if not cur or m["ts"] > cur["ts"]: server[m["id"]] = {"text": m["text"], "v": (cur or {"v": 0})["v"] + 1, "ts": m["ts"]}
        self.outbox.clear()
        self.local = {k: {"text": v["text"], "ts": v["ts"]} for k, v in server.items()}   # pull
phone, laptop = Client("phone"), Client("laptop")
phone.sync(); laptop.sync()
phone.edit("n1", "groceries: milk", ts=200)          # offline on the plane
laptop.edit("n1", "groceries: eggs", ts=250)         # later edit elsewhere
laptop.edit("n2", "call mum", ts=260)
phone.sync(); laptop.sync(); phone.sync()
print("server:", server); print("phone sees:", phone.local)`,run:true}],
q:[{q:"What are the downsides of last-writer-wins and what are the alternatives?",a:`<p>LWW silently discards one user's concurrent edit and depends on clocks (device clocks drift; use server-assigned versions or hybrid logical clocks). Alternatives: field-level merges (edits to different fields both survive), keeping both versions and asking the user, operational transforms or CRDTs for collaborative text, and domain-specific rules (sum quantity changes).</p>`,
 f:[["When is LWW perfectly fine?","Single-user data edited on one device at a time, such as settings or a profile."]]}],
fx:{0:[["How do you make the push step safe to retry?","Give each queued change an idempotency key so the server applies it once even if the request is resent."]]}});
