// Practice for the web lessons: URLs and HTTP, HTML and CSS rules, the event loop,
// DOM diffing, routing, validation, JWTs, PKCE, CORS, WebSocket frames, caching and
// performance, accessibility, structural types and GraphQL, as small runnable Python
// problems, plus open-ended questions and exercises for every web lesson.

// ---------- web.how ----------
P({id:"wb1",tp:"net",c:"web.how",t:"Parse a URL by hand",d:"E",pr:1,p:`Write <code>parse_url(url)</code> returning a dict with <code>scheme, host, port, path, query, fragment</code>. Port defaults to 80 for http and 443 for https; path defaults to "/"; query is a dict (a key without "=" maps to ""); fragment is "" if absent. Don't use urllib.`,
sig:"parse_url(url)",
T:[["parse_url('https://shop.example.com/cart?item=42&gift#top')","{'scheme': 'https', 'host': 'shop.example.com', 'port': 443, 'path': '/cart', 'query': {'item': '42', 'gift': ''}, 'fragment': 'top'}"],["parse_url('http://localhost:8000')","{'scheme': 'http', 'host': 'localhost', 'port': 8000, 'path': '/', 'query': {}, 'fragment': ''}"],["parse_url('http://a.com/x/y?q=1')['path']","'/x/y'"]],
h:[`Split off the fragment (#) first, then the query (?), then scheme://, then host[:port] from the path.`],
sol:R`def parse_url(url):
    url, _, fragment = url.partition("#")
    url, _, qs = url.partition("?")
    scheme, _, rest = url.partition("://")
    hostport, slash, path = rest.partition("/")
    path = "/" + path if slash else "/"
    host, _, port = hostport.partition(":")
    port = int(port) if port else {"http": 80, "https": 443}[scheme]
    query = {}
    for part in qs.split("&") if qs else []:
        k, _, v = part.partition("=")
        query[k] = v
    return {"scheme": scheme, "host": host, "port": port, "path": path, "query": query, "fragment": fragment}`,
why:`Every web request starts here: the browser resolves the host with DNS, connects to the port (TLS for https), and sends the path and query in the request line. The fragment never leaves the browser: servers don't see it. Real code should use urllib.parse, which handles encoding and edge cases.`,
w:["Splitting on every special character at once gets confused by '?' inside fragments.","Peel the URL apart from the right: fragment, query, then scheme, host and path.",["Remove #fragment","Remove ?query and parse key=value pairs","scheme://host:port/path with defaults"],"Values are percent-encoded in real URLs (%20); decode with urllib.parse.unquote."]});

P({id:"wb2",tp:"net",c:"web.how",t:"Write and parse raw HTTP",d:"M",pr:1,p:`Write <code>build_request(method, host, path, headers=None, body="")</code> returning the raw HTTP/1.1 request text: request line, a <code>Host</code> header first, then the given headers in order, a <code>Content-Length</code> header if there's a body, a blank line, then the body. Lines end with "\\r\\n". Then <code>parse_response(raw)</code> returning <code>(status_code, headers_dict_lowercased, body)</code>.`,
sig:"build_request(method, host, path, headers=None, body=\"\")",st:R`def build_request(method, host, path, headers=None, body=""):
    pass

def parse_response(raw):
    pass`,
setup:R`RAW = "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nX-Request-Id: abc\r\n\r\nno such page"`,
T:[["build_request('GET', 'example.com', '/')","'GET / HTTP/1.1\\r\\nHost: example.com\\r\\n\\r\\n'"],["build_request('POST', 'api.io', '/items', {'Content-Type': 'application/json'}, '{\"a\":1}')","'POST /items HTTP/1.1\\r\\nHost: api.io\\r\\nContent-Type: application/json\\r\\nContent-Length: 7\\r\\n\\r\\n{\"a\":1}'"],["parse_response(RAW)","(404, {'content-type': 'text/plain', 'x-request-id': 'abc'}, 'no such page')"]],
h:[`Headers and body are separated by the first "\\r\\n\\r\\n". Header names are case-insensitive, hence lowercasing.`],
sol:R`def build_request(method, host, path, headers=None, body=""):
    lines = [method + " " + path + " HTTP/1.1", "Host: " + host]
    for k, v in (headers or {}).items():
        lines.append(k + ": " + v)
    if body:
        lines.append("Content-Length: " + str(len(body.encode())))
    return "\r\n".join(lines) + "\r\n\r\n" + body

def parse_response(raw):
    head, _, body = raw.partition("\r\n\r\n")
    lines = head.split("\r\n")
    status = int(lines[0].split(" ")[1])
    headers = {}
    for line in lines[1:]:
        k, _, v = line.partition(":")
        headers[k.strip().lower()] = v.strip()
    return status, headers, body`,
why:`HTTP/1.1 is just text over a TCP (or TLS) connection. Seeing it raw makes headers, status codes and Content-Length concrete, and helps when debugging with curl -v. HTTP/2 and HTTP/3 keep the same meaning but use binary frames over multiplexed streams.`,
w:["Treating HTTP as magic hidden inside libraries.","It's a request line, headers, a blank line and a body.",["Join lines with CRLF","Content-Length counts bytes","Split the response at the blank line"],"Content-Length counts bytes, not characters: use len(body.encode())."]});

// ---------- web.html ----------
P({id:"wb3",tp:"net",c:"web.html",t:"Check that HTML tags are properly nested",d:"M",pr:1,p:`Write <code>check_html(html)</code> returning "ok" or the first problem: <code>"unexpected &lt;/x&gt;"</code> for a closing tag that doesn't match the open one, or <code>"unclosed &lt;x&gt;"</code> for the innermost tag still open at the end. Void elements (br, img, input, meta, link, hr) never need closing. Tags may have attributes. Use a regular expression to find tags.`,
sig:"check_html(html)",
T:[["check_html('<div><p>Hi <b>there</b></p><img src=\"a.png\"></div>')","'ok'"],["check_html('<ul><li>One</ul>')","'unexpected </ul>'"],["check_html('<main><section><h1>Title</h1>')","'unclosed <section>'"],["check_html('<p>line<br>break</p>')","'ok'"]],
h:[`Match tags with re.findall(r"<(/?)([a-zA-Z0-9]+)[^>]*>", html); push opening tags, pop on closing.`],
sol:R`import re
VOID = {"br", "img", "input", "meta", "link", "hr"}
def check_html(html):
    stack = []
    for closing, name in re.findall(r"<(/?)([a-zA-Z0-9]+)[^>]*>", html):
        name = name.lower()
        if name in VOID:
            continue
        if not closing:
            stack.append(name)
        elif stack and stack[-1] == name:
            stack.pop()
        else:
            return "unexpected </" + name + ">"
    return "unclosed <" + stack[-1] + ">" if stack else "ok"`,
why:`Browsers silently repair broken HTML, often not the way you meant, which produces odd layout and accessibility bugs. Validators use exactly this stack check. (Regex is fine for this exercise; real HTML parsing should use a proper parser like html.parser.)`,
w:["Counting opening and closing tags misses wrong order like <b><i></b></i>.","Use a stack: the last opened tag must close first.",["Find tags","Skip void elements","Push on open, pop on matching close"],"Remember void elements like <br> and <img>."]});

P({id:"wb4",tp:"net",c:"web.html",t:"Escape text for HTML",d:"E",pr:1,p:`Write <code>escape_html(s)</code> that replaces <code>&amp; &lt; &gt; " '</code> with <code>&amp;amp; &amp;lt; &amp;gt; &amp;quot; &amp;#x27;</code>, and <code>render_list(items)</code> returning <code>"&lt;ul&gt;" + "&lt;li&gt;…&lt;/li&gt;"… + "&lt;/ul&gt;"</code> with each item escaped.`,
sig:"escape_html(s)",st:R`def escape_html(s):
    pass

def render_list(items):
    pass`,
T:[["escape_html('Tom & Jerry <3')","'Tom &amp; Jerry &lt;3'"],["escape_html('\"hi\" it\\'s')","'&quot;hi&quot; it&#x27;s'"],["render_list(['a', '<script>alert(1)</script>'])","'<ul><li>a</li><li>&lt;script&gt;alert(1)&lt;/script&gt;</li></ul>'"],["escape_html('&lt;')","'&amp;lt;'"]],
h:[`Replace & first, or you'd double-escape the other entities.`],
sol:R`def escape_html(s):
    for a, b in (("&", "&amp;"), ("<", "&lt;"), (">", "&gt;"), ('"', "&quot;"), ("'", "&#x27;")):
        s = s.replace(a, b)
    return s

def render_list(items):
    return "<ul>" + "".join("<li>" + escape_html(i) + "</li>" for i in items) + "</ul>"`,
why:`Inserting user text into HTML without escaping is how cross-site scripting happens. Template engines (Jinja2, React's JSX) escape by default for this reason; only opt out for trusted HTML.`,
w:["Concatenating user input straight into HTML.","Escape the characters that HTML treats as syntax.",["& first","Then < > \" '","Escape every item when rendering"],"Escaping order matters: & must come first."]});

// ---------- web.css ----------
P({id:"wb5",tp:"net",c:"web.css",t:"CSS specificity and the cascade",d:"M",pr:1,p:`Write <code>specificity(selector)</code> returning <code>(ids, classes, elements)</code>: count <code>#id</code>, <code>.class</code>/<code>[attr]</code>/<code>:pseudo-class</code>, and element names (and <code>::pseudo-element</code>s) in a simple selector string (combinators are spaces, &gt;, + or ~; ignore <code>*</code>). Then <code>winner(rules)</code>: rules are <code>(selector, value, important)</code> in source order; return the value that applies: !important beats normal, then higher specificity, then the later rule.`,
sig:"specificity(selector)",st:R`def specificity(selector):
    pass

def winner(rules):
    pass`,
T:[["specificity('#nav .item a:hover')","(1, 2, 1)"],["specificity('ul > li + li::before')","(0, 0, 4)"],["specificity('input[type=\"text\"].big')","(0, 2, 1)"],["winner([('p', 'red', False), ('.intro', 'blue', False), ('p', 'green', False)])","'blue'"],["winner([('#main p', 'red', False), ('p', 'gray', True)])","'gray'"],["winner([('.a', 'x', False), ('.b', 'y', False)])","'y'"]],
h:[`Tokenize with a regex: r"#[\\w-]+|\\.[\\w-]+|\\[[^\\]]*\\]|::[\\w-]+|:[\\w-]+|[a-zA-Z][\\w-]*". Then compare (important, specificity, index) tuples with max.`],
sol:R`import re
def specificity(selector):
    ids = classes = elements = 0
    for tok in re.findall(r"#[\w-]+|\.[\w-]+|\[[^\]]*\]|::[\w-]+|:[\w-]+|[a-zA-Z][\w-]*", selector):
        if tok[0] == "#":
            ids += 1
        elif tok[0] in ".[" or (tok[0] == ":" and tok[1] != ":"):
            classes += 1
        else:
            elements += 1
    return ids, classes, elements

def winner(rules):
    best = max(range(len(rules)), key=lambda i: (rules[i][2], specificity(rules[i][0]), i))
    return rules[best][1]`,
why:`"Why isn't my CSS applying?" is almost always the cascade: a more specific selector elsewhere wins. Knowing the (ids, classes, elements) comparison explains it, and is why modern CSS prefers flat single-class selectors (BEM, utility classes) and avoids !important wars.`,
w:["Adding !important until things look right.","Compare importance, then specificity tuples, then source order.",["Count ids, classes/attributes/pseudo-classes, elements","Compare tuples left to right","Later rule wins ties"],"Inline styles beat all selectors; !important beats inline styles."]});

P({id:"wb6",tp:"net",c:"web.css",t:"How flexbox shares space",d:"M",pr:1,p:`Write <code>flex_layout(container, items)</code>: items are <code>(basis, grow, shrink)</code> in pixels. If there's free space (container − sum of bases > 0), share it in proportion to grow; if items overflow, take the overflow away in proportion to shrink × basis (like CSS). Return the final widths rounded to 1 decimal.`,
sig:"flex_layout(container, items)",
T:[["flex_layout(600, [(100, 1, 1), (100, 2, 1), (100, 0, 1)])","[200.0, 300.0, 100.0]"],["flex_layout(300, [(200, 0, 1), (200, 0, 1)])","[150.0, 150.0]"],["flex_layout(300, [(200, 0, 0), (200, 0, 1)])","[200.0, 100.0]"],["flex_layout(500, [(100, 0, 1), (100, 0, 1)])","[100.0, 100.0]"]],
h:[`Shrinking is weighted by shrink × basis, so bigger items give up more.`],
sol:R`def flex_layout(container, items):
    free = container - sum(b for b, g, s in items)
    if free >= 0:
        total = sum(g for b, g, s in items)
        return [round(b + (free * g / total if total else 0), 1) for b, g, s in items]
    weights = [s * b for b, g, s in items]
    total = sum(weights)
    return [round(b + (free * w / total if total else 0), 1) for (b, g, s), w in zip(items, weights)]`,
why:`<code>flex: 1</code> means grow 1, shrink 1, basis 0%. Understanding grow and shrink explains why one item hogs space or a sidebar collapses (set <code>flex-shrink: 0</code> on things that mustn't shrink). Real flexbox also respects min/max widths, which can redistribute space again.`,
w:["Guessing flex values until the layout looks right.","Free space is shared by grow; overflow is taken by shrink × basis.",["Free space = container − bases","Positive: add in proportion to grow","Negative: subtract in proportion to shrink × basis"],"With grow 0 everywhere, extra space stays empty."]});

// ---------- web.js ----------
P({id:"wb7",tp:"net",c:"web.js",t:"Predict the event loop order",d:"M",pr:1,p:`Simulate JavaScript's event loop. A program is a list of statements: <code>("log", x)</code>, <code>("timeout", [stmts])</code> (setTimeout 0: a macrotask), <code>("promise", [stmts])</code> (a resolved promise's .then: a microtask). Run the main script; after it and after every macrotask, run all microtasks (including ones they queue) before the next macrotask. Write <code>event_loop(program)</code> returning the logged values in order.`,
sig:"event_loop(program)",
T:[["event_loop([('log', 1), ('timeout', [('log', 2)]), ('promise', [('log', 3)]), ('log', 4)])","[1, 4, 3, 2]"],["event_loop([('timeout', [('log', 'a'), ('promise', [('log', 'b')])]), ('timeout', [('log', 'c')])])","['a', 'b', 'c']"],["event_loop([('promise', [('log', 1), ('promise', [('log', 2)]), ('timeout', [('log', 3)])]), ('log', 0)])","[0, 1, 2, 3]"]],
h:[`Keep two deques. A helper run(stmts) executes statements, appending to the queues.`],
sol:R`from collections import deque
def event_loop(program):
    out, macro, micro = [], deque(), deque()
    def run(stmts):
        for kind, arg in stmts:
            if kind == "log":
                out.append(arg)
            elif kind == "timeout":
                macro.append(arg)
            else:
                micro.append(arg)
    def drain():
        while micro:
            run(micro.popleft())
    run(program)
    drain()
    while macro:
        run(macro.popleft())
        drain()
    return out`,
why:`JavaScript runs on one thread: long synchronous work blocks rendering and input. Promises (microtasks) always run before the next timer or event (macrotask), which explains classic interview puzzles and why an endless chain of microtasks can freeze a page.`,
w:["Assuming setTimeout(fn, 0) runs immediately.","Synchronous code first, then all microtasks, then one macrotask, repeat.",["Run the script, queuing tasks","Drain microtasks","Run one macrotask, drain again"],"Microtasks queued by microtasks run in the same drain."]});

P({id:"wb8",tp:"net",c:"web.js",t:"Debounce and throttle",d:"M",pr:1,p:`Given the times (ms) a handler is triggered, return the times it actually runs. <code>debounce(times, wait)</code>: run once <code>wait</code> ms after the last trigger in a burst (a trigger within wait of the previous one restarts the timer). <code>throttle(times, wait)</code>: run immediately on a trigger if at least <code>wait</code> ms have passed since the last run, otherwise ignore it (leading edge only).`,
sig:"debounce(times, wait)",st:R`def debounce(times, wait):
    pass

def throttle(times, wait):
    pass`,
T:[["debounce([0, 100, 200, 1000, 1100], 300)","[500, 1400]"],["debounce([0, 400, 800], 300)","[300, 700, 1100]"],["throttle([0, 100, 200, 1000, 1100], 300)","[0, 1000]"],["throttle([0, 300, 599, 600], 300)","[0, 300, 600]"]],
h:[`Debounce: a burst ends when the gap to the next trigger is at least wait.`],
sol:R`def debounce(times, wait):
    out = []
    for i, t in enumerate(times):
        if i + 1 == len(times) or times[i + 1] - t >= wait:
            out.append(t + wait)
    return out

def throttle(times, wait):
    out = []
    for t in times:
        if not out or t - out[-1] >= wait:
            out.append(t)
    return out`,
why:`Search-as-you-type should debounce (wait until typing pauses, then send one request); scroll and resize handlers should throttle (run at most every N ms). Both cut wasted work and API calls dramatically.`,
w:["Running an expensive handler on every keystroke or scroll event.","Debounce waits for quiet; throttle limits the rate.",["Debounce: fire wait ms after a trigger with no follow-up","Throttle: fire if wait ms since the last run","Ignore the rest"],"Lodash's throttle also fires a trailing call by default; this version is leading-only."]});

// ---------- web.dom ----------
P({id:"wb9",tp:"net",c:"web.dom",t:"Diff two keyed lists like a virtual DOM",d:"M",pr:1,p:`Write <code>diff_keyed(old, new)</code> for lists of <code>(key, text)</code>. Return a list of operations: <code>("remove", key)</code> for keys gone (in old order), then for each new item in order: <code>("insert", key, index)</code> if the key is new, <code>("update", key, text)</code> if the key exists with different text. Finally, <code>("order", [keys])</code> if the surviving old keys appear in a different relative order than in new (omit if unchanged).`,
sig:"diff_keyed(old, new)",
T:[["diff_keyed([('a', 'A'), ('b', 'B'), ('c', 'C')], [('a', 'A'), ('c', 'C!'), ('d', 'D')])","[('remove', 'b'), ('update', 'c', 'C!'), ('insert', 'd', 2)]"],["diff_keyed([('a', 'A'), ('b', 'B')], [('b', 'B'), ('a', 'A')])","[('order', ['b', 'a'])]"],["diff_keyed([('x', '1')], [('x', '1')])","[]"]],
h:[`Build a dict from the old list. Surviving keys' order: compare [k for k in old if k in new] with [k for k in new if k in old].`],
sol:R`def diff_keyed(old, new):
    old_d, new_d = dict(old), dict(new)
    ops = [("remove", k) for k, _ in old if k not in new_d]
    for i, (k, text) in enumerate(new):
        if k not in old_d:
            ops.append(("insert", k, i))
        elif old_d[k] != text:
            ops.append(("update", k, text))
    before = [k for k, _ in old if k in new_d]
    after = [k for k, _ in new if k in old_d]
    if before != after:
        ops.append(("order", after))
    return ops`,
why:`Touching the real DOM is slow, so frameworks compute minimal changes. Keys let React and others match items between renders: reordering moves nodes instead of re-creating them, and state (like an input's text) stays with the right item. Using array indexes as keys breaks this when lists reorder.`,
w:["Re-rendering the whole list destroys focus, scroll and input state.","Match items by stable key; compute removes, inserts, updates and moves.",["Removed keys","New keys and changed text","Detect reordering of surviving keys"],"Index keys make every item look 'changed' after an insert at the top."]});

P({id:"wb10",tp:"net",c:"web.dom",t:"Event bubbling and stopPropagation",d:"M",pr:1,p:`The DOM is given as <code>parent</code>: node → parent (root's parent is None). <code>handlers</code> maps node → list of <code>(name, stops)</code>. Write <code>dispatch(target, parent, handlers)</code>: an event bubbles from target up to the root; at each node run its handlers in order (recording name); if any handler on a node stops propagation, finish that node's handlers but go no higher. Return the list of handler names run.`,
sig:"dispatch(target, parent, handlers)",
setup:R`PARENT = {"html": None, "body": "html", "list": "body", "item": "list", "button": "item"}`,
T:[["dispatch('button', PARENT, {'button': [('click-btn', False)], 'list': [('delegate', False)], 'html': [('analytics', False)]})","['click-btn', 'delegate', 'analytics']"],["dispatch('button', PARENT, {'button': [('a', True), ('b', False)], 'body': [('c', False)]})","['a', 'b']"],["dispatch('item', PARENT, {'button': [('x', False)], 'item': [('y', False)]})","['y']"]],
h:[`Walk up with node = parent[node] until None.`],
sol:R`def dispatch(target, parent, handlers):
    out, node = [], target
    while node is not None:
        stop = False
        for name, stops in handlers.get(node, []):
            out.append(name)
            stop = stop or stops
        if stop:
            break
        node = parent[node]
    return out`,
why:`Bubbling enables event delegation: one listener on a list handles clicks on every item, even items added later. stopPropagation blocks ancestors (stopImmediatePropagation would also skip the node's remaining handlers). Real events also have a capture phase going down first.`,
w:["Adding a listener to every list item, including future ones.","Events bubble up; listen once on an ancestor.",["Start at the target","Run each node's handlers","Stop climbing if propagation was stopped"],"Handlers on the target's descendants never run."]});

// ---------- web.react ----------
P({id:"wb11",tp:"net",c:"web.react",t:"Build a tiny useState",d:"M",pr:1,p:`Implement a minimal hooks runtime. <code>Runtime(component)</code> stores a list of state slots. <code>render()</code> resets the hook index, calls <code>component(rt)</code> and returns its output, counting renders in <code>rt.renders</code>. Inside the component, <code>rt.use_state(initial)</code> returns <code>(value, set_value)</code> for the next slot (initialised on first render). Calling set_value stores the new value and, if it changed, re-renders immediately. Hooks are matched by call order.`,
sig:"Runtime(component)",st:R`class Runtime:
    def __init__(self, component):
        pass

    def use_state(self, initial):
        pass

    def render(self):
        pass`,
setup:R`SETTERS = {}
def Counter(rt):
    count, set_count = rt.use_state(0)
    name, set_name = rt.use_state("ann")
    SETTERS["count"], SETTERS["name"] = set_count, set_name
    return name + ":" + str(count)`,
T:[["(lambda rt: (rt.render(), rt.renders))(Runtime(Counter))","('ann:0', 1)"],["(lambda rt: (rt.render(), SETTERS['count'](5), SETTERS['name']('bo'), rt.render(), rt.renders))(Runtime(Counter))","('ann:0', None, None, 'bo:5', 4)"],["(lambda rt: (rt.render(), SETTERS['count'](0), rt.renders))(Runtime(Counter))","('ann:0', None, 1)"]],
h:[`Each use_state call takes slot i = self.i and increments self.i. The setter closes over i.`],
sol:R`class Runtime:
    def __init__(self, component):
        self.component, self.slots, self.i, self.renders = component, [], 0, 0

    def use_state(self, initial):
        i = self.i
        self.i += 1
        if i == len(self.slots):
            self.slots.append(initial)
        def set_value(v):
            if self.slots[i] != v:
                self.slots[i] = v
                self.render()
        return self.slots[i], set_value

    def render(self):
        self.i = 0
        self.renders += 1
        return self.component(self)`,
why:`Hooks are stored in a list per component and matched by call order, which is why the Rules of Hooks forbid calling them inside conditions or loops: skipping one shifts every later slot. Setting the same value skips the re-render, as React does. (Real React batches updates instead of rendering synchronously.)`,
w:["Thinking state lives inside the function's local variables.","State lives in slots outside the component, matched by call order.",["Reset the index each render","Allocate a slot on first call","Setter updates the slot and re-renders if changed"],"A conditional hook call would read the wrong slot."]});

// ---------- web.ssr ----------
P({id:"wb12",tp:"net",c:"web.ssr",t:"Incremental static regeneration",d:"M",pr:1,p:`Simulate ISR / stale-while-revalidate for one page. <code>requests</code> is a list of request times (seconds). The page was built at time 0 with version 1. A request returns the cached version; if the cache is older than <code>revalidate</code> seconds at request time, that request still gets the stale page, but triggers a rebuild that finishes <code>build_time</code> seconds later with the next version (only one rebuild at a time). Write <code>isr(requests, revalidate, build_time)</code> returning the version served for each request.`,
sig:"isr(requests, revalidate, build_time)",
T:[["isr([5, 30, 61, 62, 70, 200], 60, 5)","[1, 1, 1, 1, 2, 2]"],["isr([10, 20], 60, 5)","[1, 1]"],["isr([100, 101, 105, 300, 310], 60, 3)","[1, 1, 2, 2, 3]"]],
h:[`Track (version, built_at) and a pending rebuild finishing time. Before serving, apply a finished rebuild.`],
sol:R`def isr(requests, revalidate, build_time):
    version, built_at, pending = 1, 0, None
    out = []
    for t in requests:
        if pending is not None and pending <= t:
            version, built_at, pending = version + 1, pending, None
        out.append(version)
        if pending is None and t - built_at > revalidate:
            pending = t + build_time
    return out`,
why:`Static pages are fast and cheap (served from a CDN) but go stale; server rendering is fresh but costs compute on every request. ISR and stale-while-revalidate serve the cached page instantly and refresh it in the background, so users never wait for a build and content is at most slightly out of date.`,
w:["Choosing between always-stale static pages and slow per-request rendering.","Serve stale, rebuild in the background, swap when ready.",["Apply finished rebuilds","Serve the current version","Trigger one rebuild when stale"],"The request that triggers the rebuild still gets the stale page."]});

// ---------- web.rest ----------
P({id:"wb13",tp:"net",c:"web.rest",t:"A REST router with path parameters",d:"M",pr:1,p:`Implement <code>Router</code> with <code>add(method, pattern, name)</code> where patterns look like <code>/users/{id}/posts/{post_id}</code>, and <code>match(method, path)</code> returning <code>(status, name, params)</code>: (200, name, params) on a match; (405, None, {}) if the path matches some route but not with this method; (404, None, {}) otherwise. Parameters are strings; a segment matches literally unless it's {param}. Routes are tried in the order added.`,
sig:"Router()",st:R`class Router:
    def __init__(self):
        pass

    def add(self, method, pattern, name):
        pass

    def match(self, method, path):
        pass`,
setup:R`r = Router()
r.add("GET", "/users", "list_users")
r.add("POST", "/users", "create_user")
r.add("GET", "/users/me", "current_user")
r.add("GET", "/users/{id}", "get_user")
r.add("DELETE", "/users/{id}", "delete_user")
r.add("GET", "/users/{id}/posts/{post_id}", "get_post")`,
T:[["r.match('GET', '/users/42')","(200, 'get_user', {'id': '42'})"],["r.match('GET', '/users/7/posts/99')","(200, 'get_post', {'id': '7', 'post_id': '99'})"],["r.match('GET', '/users/me')","(200, 'current_user', {})"],["r.match('PUT', '/users/42')","(405, None, {})"],["r.match('GET', '/orders')","(404, None, {})"]],
h:[`Split pattern and path on "/" and compare segment by segment; equal lengths are required.`],
sol:R`class Router:
    def __init__(self):
        self.routes = []

    def add(self, method, pattern, name):
        self.routes.append((method, pattern.strip("/").split("/"), name))

    def _params(self, segs, parts):
        if len(segs) != len(parts):
            return None
        params = {}
        for s, p in zip(segs, parts):
            if s.startswith("{") and s.endswith("}"):
                params[s[1:-1]] = p
            elif s != p:
                return None
        return params

    def match(self, method, path):
        parts = path.strip("/").split("/")
        path_found = False
        for m, segs, name in self.routes:
            params = self._params(segs, parts)
            if params is None:
                continue
            if m == method:
                return 200, name, params
            path_found = True
        return (405, None, {}) if path_found else (404, None, {})`,
why:`Every web framework (FastAPI, Flask, Express) has a router like this. Order matters: /users/me must be added before /users/{id} or "me" becomes an id. Returning 405 Method Not Allowed rather than 404 tells API clients the resource exists but the verb is wrong.`,
w:["A long if/elif chain over path strings.","Match segments, capturing {params}; distinguish 404 from 405.",["Split into segments","Literal segments must match; {x} captures","No match → 404; path matches but not method → 405"],"Put literal routes like /users/me before /users/{id}."]});

P({id:"wb14",tp:"net",c:"web.rest",t:"Pick the right status code",d:"E",pr:1,p:`Write <code>status_for(event)</code> mapping API outcomes to HTTP status codes: created → 201, ok → 200, deleted (no body) → 204, invalid_json → 400, validation_failed → 422, no_auth → 401, forbidden → 403, missing → 404, duplicate → 409, too_many → 429, crash → 500, upstream_down → 503. Then <code>is_retryable(code)</code>: True for 408, 429 and 5xx except 501.`,
sig:"status_for(event)",st:R`def status_for(event):
    pass

def is_retryable(code):
    pass`,
T:[["[status_for(e) for e in ['created', 'deleted', 'no_auth', 'forbidden', 'duplicate']]","[201, 204, 401, 403, 409]"],["[status_for(e) for e in ['validation_failed', 'too_many', 'upstream_down']]","[422, 429, 503]"],["[c for c in [200, 400, 404, 408, 429, 500, 501, 503] if is_retryable(c)]","[408, 429, 500, 503]"]],
h:[`A dict lookup for the first; ranges for the second.`],
sol:R`CODES = {"created": 201, "ok": 200, "deleted": 204, "invalid_json": 400, "validation_failed": 422,
         "no_auth": 401, "forbidden": 403, "missing": 404, "duplicate": 409, "too_many": 429,
         "crash": 500, "upstream_down": 503}
def status_for(event):
    return CODES[event]

def is_retryable(code):
    return code in (408, 429) or (500 <= code < 600 and code != 501)`,
why:`Status codes are the contract clients and infrastructure rely on: 4xx means "fix your request, retrying won't help" (except 408/429), 5xx means "our problem, maybe retry with backoff". 401 means "who are you?" (not logged in); 403 means "I know who you are, and no".`,
w:["Returning 200 with {\"error\": ...} for everything.","Use status codes so clients and proxies can react correctly.",["2xx success","4xx client error","5xx server error; retry only the transient ones"],"401 vs 403 is a classic interview question."]});

// ---------- web.fastapi ----------
P({id:"wb15",tp:"net",c:"web.fastapi",t:"Validate a request body like Pydantic",d:"M",pr:1,p:`A schema maps field → spec dict with <code>type</code> (str, int, float, bool or list), optional <code>required</code> (default True), <code>default</code>, <code>min</code>/<code>max</code> (numbers: value; str/list: length). Write <code>validate(schema, data)</code> returning <code>(clean, errors)</code>: clean holds validated values (defaults filled, ints accepted for float fields and converted), errors is a list of <code>(field, message)</code> in schema order with messages "missing", "expected &lt;type&gt;", "too small" or "too large". Booleans are not ints. Unknown fields are ignored.`,
sig:"validate(schema, data)",
setup:R`USER = {"name": {"type": str, "min": 1, "max": 20}, "age": {"type": int, "min": 0, "max": 150},
        "score": {"type": float, "required": False, "default": 0.0}, "tags": {"type": list, "required": False, "default": [], "max": 3}}`,
T:[["validate(USER, {'name': 'Ann', 'age': 30, 'score': 4})","({'name': 'Ann', 'age': 30, 'score': 4.0, 'tags': []}, [])"],["validate(USER, {'name': '', 'age': True, 'tags': [1, 2, 3, 4]})[1]","[('name', 'too small'), ('age', 'expected int'), ('tags', 'too large')]"],["validate(USER, {'age': 200})[1]","[('name', 'missing'), ('age', 'too large')]"]],
h:[`isinstance(True, int) is True in Python, so check bool explicitly.`],
sol:R`def validate(schema, data):
    clean, errors = {}, []
    for field, spec in schema.items():
        t = spec["type"]
        if field not in data:
            if spec.get("required", True):
                errors.append((field, "missing"))
            else:
                clean[field] = spec.get("default")
            continue
        v = data[field]
        ok = isinstance(v, t) and not (isinstance(v, bool) and t is not bool)
        if t is float and isinstance(v, int) and not isinstance(v, bool):
            v, ok = float(v), True
        if not ok:
            errors.append((field, "expected " + t.__name__))
            continue
        size = len(v) if t in (str, list) else v
        if "min" in spec and size < spec["min"]:
            errors.append((field, "too small"))
        elif "max" in spec and size > spec["max"]:
            errors.append((field, "too large"))
        else:
            clean[field] = v
    return clean, errors`,
why:`FastAPI uses Pydantic models to do exactly this from type hints: invalid requests get a 422 with a list of field errors before your code runs. Validating at the edge keeps handlers simple and protects the database from junk.`,
w:["Checking fields ad hoc inside each handler.","Declare a schema once; validate, coerce and collect all errors.",["Missing → error or default","Type check (bool is not int)","Range/length checks"],"Report all errors at once, so clients can fix everything in one go."]});

P({id:"wb16",tp:"net",c:"web.fastapi",t:"Resolve dependencies like Depends()",d:"M",pr:1,p:`Providers are given as <code>name → (function, [dependency names])</code>. Write <code>solve(providers, target)</code> that calls each needed provider once per request (cache results), passing dependency results as positional arguments, and returns the target's result. Also return the call order: <code>(result, order)</code>.`,
sig:"solve(providers, target)",
setup:R`PROV = {
    "settings": (lambda: {"db_url": "sqlite://"}, []),
    "db": (lambda s: "conn(" + s["db_url"] + ")", ["settings"]),
    "token": (lambda: "abc", []),
    "user": (lambda db, tok: "user<" + tok + ">@" + db, ["db", "token"]),
    "handler": (lambda user, db: "ok:" + user + "|" + db, ["user", "db"]),
}`,
T:[["solve(PROV, 'handler')","('ok:user<abc>@conn(sqlite://)|conn(sqlite://)', ['settings', 'db', 'token', 'user', 'handler'])"],["solve(PROV, 'db')","('conn(sqlite://)', ['settings', 'db'])"],["solve(PROV, 'token')[1]","['token']"]],
h:[`A recursive get(name) with a cache dict; append to order after calling the function.`],
sol:R`def solve(providers, target):
    cache, order = {}, []
    def get(name):
        if name not in cache:
            fn, deps = providers[name]
            args = [get(d) for d in deps]
            cache[name] = fn(*args)
            order.append(name)
        return cache[name]
    return get(target), order`,
why:`FastAPI's Depends() builds this graph from function signatures: a handler declares it needs the current user, which needs a DB session and a token. Each dependency runs once per request even if several things need it, and tests can override providers (swap the real DB for a fake).`,
w:["Handlers creating their own DB connections and parsing tokens by hand.","Declare what you need; let the framework build and cache it per request.",["Recurse into dependencies","Cache each result","Call with resolved arguments"],"db is needed twice but created once."]});

// ---------- web.auth ----------
P({id:"wb17",tp:"net",c:"web.auth",t:"Sign and verify a JWT (HS256)",d:"H",pr:1,p:`Write <code>make_jwt(payload, secret)</code> and <code>verify_jwt(token, secret, now)</code>. A JWT is base64url(header) + "." + base64url(payload) + "." + base64url(HMAC-SHA256 signature of the first two parts), with no "=" padding; the header is <code>{"alg": "HS256", "typ": "JWT"}</code>; JSON uses <code>separators=(",", ":")</code> and sorted keys. verify_jwt returns <code>("ok", payload)</code>, <code>("bad signature", None)</code>, <code>("bad alg", None)</code> if the header's alg isn't HS256, or <code>("expired", None)</code> if <code>exp</code> ≤ now. Compare signatures with hmac.compare_digest.`,
sig:"make_jwt(payload, secret)",st:R`import base64, hashlib, hmac, json

def make_jwt(payload, secret):
    pass

def verify_jwt(token, secret, now):
    pass`,
setup:R`import base64, json
def b64(d):
    return base64.urlsafe_b64encode(json.dumps(d, separators=(",", ":"), sort_keys=True).encode()).rstrip(b"=").decode()`,
T:[["make_jwt({'sub': 'u1', 'exp': 100}, 'k').split('.')[:2]","['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9', 'eyJleHAiOjEwMCwic3ViIjoidTEifQ']"],["verify_jwt(make_jwt({'sub': 'u1', 'exp': 100}, 'k'), 'k', 50)","('ok', {'exp': 100, 'sub': 'u1'})"],["verify_jwt(make_jwt({'sub': 'u1', 'exp': 100}, 'k'), 'k', 100)","('expired', None)"],["verify_jwt(make_jwt({'sub': 'u1', 'exp': 100}, 'k'), 'other', 50)","('bad signature', None)"],["(lambda t: verify_jwt(b64({'alg': 'none', 'typ': 'JWT'}) + '.' + t.split('.')[1] + '.', 'k', 50))(make_jwt({'sub': 'admin', 'exp': 100}, 'k'))","('bad alg', None)"],["(lambda p: verify_jwt(p[0] + '.' + b64({'sub': 'admin', 'exp': 100}) + '.' + p[2], 'k', 50))(make_jwt({'sub': 'u1', 'exp': 100}, 'k').split('.'))","('bad signature', None)"]],
h:[`Padding back for decoding: s + "=" * (-len(s) % 4). Check alg before trusting anything else.`],
sol:R`import base64, hashlib, hmac, json

def _enc(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()

def _dec(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))

def _json(d):
    return json.dumps(d, separators=(",", ":"), sort_keys=True).encode()

def make_jwt(payload, secret):
    signing = _enc(_json({"alg": "HS256", "typ": "JWT"})) + "." + _enc(_json(payload))
    sig = hmac.new(secret.encode(), signing.encode(), hashlib.sha256).digest()
    return signing + "." + _enc(sig)

def verify_jwt(token, secret, now):
    h, p, s = token.split(".")
    if json.loads(_dec(h)).get("alg") != "HS256":
        return "bad alg", None
    expected = _enc(hmac.new(secret.encode(), (h + "." + p).encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(expected, s):
        return "bad signature", None
    payload = json.loads(_dec(p))
    if payload.get("exp", float("inf")) <= now:
        return "expired", None
    return "ok", payload`,
why:`A JWT is signed, not encrypted: anyone can read the payload, but nobody can change it without the key. Real attacks include changing alg to "none" or confusing RS256 with HS256, so verifiers must pin the expected algorithm. Short expiry plus refresh tokens limits the damage of a stolen token, since JWTs can't easily be revoked.`,
w:["Trusting a token's payload because it decodes cleanly.","Recompute the HMAC over header.payload and compare in constant time.",["Encode header and payload as base64url JSON","Sign with HMAC-SHA256","Verify alg, signature, then exp"],"Never accept alg: none, and never put secrets in the payload."]});

// ---------- web.oauth ----------
P({id:"wb18",tp:"net",c:"web.oauth",t:"PKCE and the authorization code flow",d:"M",pr:1,p:`Write <code>challenge(verifier)</code> returning the S256 PKCE code challenge: base64url (no padding) of SHA-256 of the verifier. Then implement <code>AuthServer</code> with <code>authorize(client_id, redirect_uri, code_challenge, state)</code> returning a redirect URL <code>redirect_uri + "?code=CODE&amp;state=" + state</code> (codes are "c1", "c2", …; the redirect_uri must be registered for the client, else return "error: bad redirect_uri"), and <code>token(code, verifier)</code> returning "access-&lt;code&gt;" if the code exists, hasn't been used, and the verifier matches its challenge, else "error: invalid_grant".`,
sig:"challenge(verifier)",st:R`import base64, hashlib

def challenge(verifier):
    pass

class AuthServer:
    def __init__(self, clients):
        pass

    def authorize(self, client_id, redirect_uri, code_challenge, state):
        pass

    def token(self, code, verifier):
        pass`,
setup:R`CLIENTS = {"app": ["https://app.example/cb"]}
V = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"`,
T:[["challenge(V)","'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'"],["AuthServer(CLIENTS).authorize('app', 'https://evil.example/cb', challenge(V), 'xyz')","'error: bad redirect_uri'"],["(lambda s: (s.authorize('app', 'https://app.example/cb', challenge(V), 'xyz'), s.token('c1', 'wrong'), s.token('c1', V), s.token('c1', V)))(AuthServer(CLIENTS))","('https://app.example/cb?code=c1&state=xyz', 'error: invalid_grant', 'access-c1', 'error: invalid_grant')"]],
h:[`Store code → challenge; delete the code once it's exchanged (even a failed attempt could also invalidate it, but here only success consumes it).`],
sol:R`import base64, hashlib

def challenge(verifier):
    return base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()

class AuthServer:
    def __init__(self, clients):
        self.clients, self.codes, self.n = clients, {}, 0

    def authorize(self, client_id, redirect_uri, code_challenge, state):
        if redirect_uri not in self.clients.get(client_id, []):
            return "error: bad redirect_uri"
        self.n += 1
        code = "c" + str(self.n)
        self.codes[code] = code_challenge
        return redirect_uri + "?code=" + code + "&state=" + state

    def token(self, code, verifier):
        if code in self.codes and challenge(verifier) == self.codes[code]:
            del self.codes[code]
            return "access-" + code
        return "error: invalid_grant"`,
why:`The authorization code travels through the browser and can be intercepted. PKCE binds it to a secret verifier only the real app knows, so a stolen code is useless. Exact redirect URI matching stops attackers from receiving codes, the state parameter stops CSRF on the callback, and one-time codes prevent replay.`,
w:["The implicit flow returned tokens directly in the URL, exposed to history and logs.","Exchange a one-time code plus a PKCE verifier for the token, server to server.",["challenge = base64url(sha256(verifier))","Check redirect URI; issue a code","Exchange once if the verifier matches"],"The test vector is from RFC 7636."]});

// ---------- web.cors ----------
P({id:"wb19",tp:"net",c:"web.cors",t:"Would the browser allow this request?",d:"M",pr:1,p:`Write <code>cors_check(origin, target_origin, method, headers, credentials, policy)</code> returning <code>(preflight_needed, allowed)</code>. Same origin: (False, True). A request is "simple" (no preflight) if the method is GET, HEAD or POST and every header is in {accept, accept-language, content-language, content-type} (case-insensitive; for this exercise ignore content-type values). The server policy has <code>origins</code> (a list, may contain "*"), <code>methods</code>, <code>headers</code> (lowercase) and <code>credentials</code> (bool). Allowed requires: origin allowed ("*" doesn't count when credentials are sent), and for preflighted requests the method and all headers allowed; and if credentials are sent, policy credentials True.`,
sig:"cors_check(origin, target_origin, method, headers, credentials, policy)",
setup:R`API = {"origins": ["https://app.example"], "methods": ["GET", "POST", "PUT"], "headers": ["content-type", "authorization"], "credentials": True}
OPEN = {"origins": ["*"], "methods": ["GET"], "headers": [], "credentials": False}`,
T:[["cors_check('https://a.com', 'https://a.com', 'DELETE', ['X-Thing'], True, OPEN)","(False, True)"],["cors_check('https://app.example', 'https://api.example', 'PUT', ['Authorization'], True, API)","(True, True)"],["cors_check('https://evil.example', 'https://api.example', 'GET', [], False, API)","(False, False)"],["cors_check('https://x.io', 'https://pub.example', 'GET', ['Accept'], False, OPEN)","(False, True)"],["cors_check('https://x.io', 'https://pub.example', 'GET', [], True, OPEN)","(False, False)"],["cors_check('https://app.example', 'https://api.example', 'DELETE', [], False, API)","(True, False)"]],
h:[`Compute preflight first; then check origin, credentials, and (if preflighted) method and headers.`],
sol:R`SIMPLE_HEADERS = {"accept", "accept-language", "content-language", "content-type"}
def cors_check(origin, target_origin, method, headers, credentials, policy):
    if origin == target_origin:
        return False, True
    hs = [h.lower() for h in headers]
    preflight = method not in ("GET", "HEAD", "POST") or any(h not in SIMPLE_HEADERS for h in hs)
    origin_ok = origin in policy["origins"] or ("*" in policy["origins"] and not credentials)
    ok = origin_ok and (not credentials or policy["credentials"])
    if preflight:
        ok = ok and method in policy["methods"] and all(h in policy["headers"] for h in hs)
    return preflight, ok`,
why:`CORS is enforced by browsers to protect users: a malicious site can't read responses from your bank's API using your cookies. Servers opt in per origin. It's not server security: curl ignores it, so APIs still need authentication. "*" can't be combined with credentials, a common surprise.`,
w:["Thinking CORS errors are a server bug fixed by allowing everything.","The browser asks the server (preflight) which origins, methods and headers it accepts.",["Same origin: always fine","Non-simple method or header → preflight","Check origin, credentials, methods, headers"],"A blocked response may still have reached the server; CORS blocks reading it."]});

// ---------- web.websockets ----------
P({id:"wb20",tp:"net",c:"web.websockets",t:"Encode and decode WebSocket frames",d:"H",pr:1,p:`Write <code>encode_frame(text, mask=None)</code> producing a final text frame as bytes: byte 0 = 0x81; byte 1 = mask bit (0x80 if mask given) | payload length (if &lt; 126), or 126 followed by a 2-byte big-endian length (up to 65535); then the 4-byte mask key if given; then the payload (UTF-8), XORed with the mask key cycling. Then <code>decode_frame(data)</code> returning <code>(opcode, text)</code>.`,
sig:"encode_frame(text, mask=None)",st:R`def encode_frame(text, mask=None):
    pass

def decode_frame(data):
    pass`,
T:[["encode_frame('Hi')","b'\\x81\\x02Hi'"],["encode_frame('Hi', mask=b'\\x01\\x02\\x03\\x04')","b'\\x81\\x82\\x01\\x02\\x03\\x04Ik'"],["len(encode_frame('x' * 300))","304"],["decode_frame(encode_frame('héllo', mask=b'abcd'))","(1, 'héllo')"],["decode_frame(encode_frame('y' * 200))","(1, '" + "y".repeat(200) + "')"]],
h:[`payload[i] ^ mask[i % 4]. When decoding, read byte 1's low 7 bits; 126 means read 2 more bytes for the length.`],
sol:R`def encode_frame(text, mask=None):
    payload = text.encode()
    n = len(payload)
    head = bytearray([0x81])
    m = 0x80 if mask else 0
    if n < 126:
        head.append(m | n)
    else:
        head.append(m | 126)
        head += n.to_bytes(2, "big")
    if mask:
        head += mask
        payload = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
    return bytes(head) + payload

def decode_frame(data):
    opcode = data[0] & 0x0F
    masked = data[1] & 0x80
    n = data[1] & 0x7F
    i = 2
    if n == 126:
        n = int.from_bytes(data[2:4], "big")
        i = 4
    mask = None
    if masked:
        mask = data[i:i + 4]
        i += 4
    payload = data[i:i + n]
    if mask:
        payload = bytes(b ^ mask[j % 4] for j, b in enumerate(payload))
    return opcode, payload.decode()`,
why:`After an HTTP Upgrade handshake, WebSockets send small binary frames both ways over one TCP connection, with only 2–14 bytes of overhead, far less than repeated HTTP requests. Browsers must mask client frames so that proxies can't be tricked into caching attacker-controlled bytes.`,
w:["Polling an HTTP endpoint every second for updates.","Keep one connection open and exchange small framed messages.",["Byte 0: FIN + opcode","Byte 1: mask bit + length (126 → 16-bit length)","Optional mask key, payload XORed"],"Length counts bytes after UTF-8 encoding, not characters."]});

// ---------- web.perf ----------
P({id:"wb21",tp:"net",c:"web.perf",t:"Page load waterfall",d:"M",pr:1,p:`Resources have a download time and dependencies (a resource can start only after all its dependencies finish, e.g. a CSS file found by parsing HTML). The browser downloads at most <code>conns</code> resources at once; when a connection frees, the ready resource that became ready earliest starts (ties by name). Write <code>load_time(resources, conns)</code> where resources map name → (duration, [deps]); return <code>(total_time, start_times)</code> with start_times sorted by name.`,
sig:"load_time(resources, conns)",
setup:R`PAGE = {"html": (100, []), "css": (50, ["html"]), "js": (80, ["html"]), "font": (40, ["css"]),
        "img1": (60, ["html"]), "img2": (60, ["html"]), "data": (30, ["js"])}`,
T:[["load_time(PAGE, 6)","(210, {'css': 100, 'data': 180, 'font': 150, 'html': 0, 'img1': 100, 'img2': 100, 'js': 100})"],["load_time(PAGE, 2)[0]","270"],["load_time({'a': (10, [])}, 1)","(10, {'a': 0})"]],
h:[`Event simulation: a heap of running (finish, name); a list of ready (ready_time, name). At each step, start ready resources while connections are free, else advance to the next finish.`],
sol:R`import heapq
def load_time(resources, conns):
    pending = {n: set(d) for n, (dur, d) in resources.items()}
    ready = [(0, n) for n, d in pending.items() if not d]
    running, start, t = [], {}, 0
    done = set()
    while ready or running:
        ready.sort()
        while ready and len(running) < conns and ready[0][0] <= t:
            _, n = ready.pop(0)
            start[n] = t
            heapq.heappush(running, (t + resources[n][0], n))
        if not running:
            t = ready[0][0]
            continue
        t, n = heapq.heappop(running)
        done.add(n)
        for m, d in pending.items():
            if n in d:
                d.discard(n)
                if not d and m not in done and m not in start:
                    ready.append((t, m))
    return t, dict(sorted(start.items()))`,
why:`Page speed is often limited by the critical path, the longest dependency chain (html → js → data here), not total bytes. That's why preloading key resources, inlining critical CSS, deferring scripts and HTTP/2 multiplexing help: they break chains and parallelise downloads.`,
w:["Measuring only total page size.","Find the critical dependency chain and parallelise everything else.",["Start resources when dependencies finish","Respect the connection limit","Total time = last finish"],"With HTTP/1.1, browsers allowed ~6 connections per host; HTTP/2 multiplexes on one."]});

P({id:"wb22",tp:"net",c:"web.perf",t:"HTTP caching decisions",d:"M",pr:1,p:`Write <code>cache_action(headers, age, has_etag_match)</code> for a cached response that is <code>age</code> seconds old. Headers is a dict of response cache headers (lowercase). Return: "no-store" if Cache-Control contains no-store (don't cache at all); "revalidate" if it contains no-cache, or if the response is stale (age ≥ max-age, default 0) — but if revalidating and has_etag_match is True return "304" (server says not modified); "stale-ok" if stale but within stale-while-revalidate seconds after max-age (serve stale, refresh in background); otherwise "fresh".`,
sig:"cache_action(headers, age, has_etag_match)",
T:[["cache_action({'cache-control': 'public, max-age=3600'}, 100, False)","'fresh'"],["cache_action({'cache-control': 'max-age=60'}, 120, True)","'304'"],["cache_action({'cache-control': 'max-age=60, stale-while-revalidate=300'}, 120, False)","'stale-ok'"],["cache_action({'cache-control': 'no-store'}, 0, True)","'no-store'"],["cache_action({'cache-control': 'no-cache'}, 0, False)","'revalidate'"],["cache_action({}, 5, False)","'revalidate'"]],
h:[`Parse directives: split on ",", strip, then split each on "=".`],
sol:R`def cache_action(headers, age, has_etag_match):
    d = {}
    for part in headers.get("cache-control", "").split(","):
        part = part.strip()
        if part:
            k, _, v = part.partition("=")
            d[k] = v
    if "no-store" in d:
        return "no-store"
    max_age = int(d.get("max-age") or 0)
    swr = int(d.get("stale-while-revalidate") or 0)
    if "no-cache" not in d:
        if age < max_age:
            return "fresh"
        if age < max_age + swr:
            return "stale-ok"
    return "304" if has_etag_match else "revalidate"`,
why:`The fastest request is one never made. Fingerprinted static assets (app.3f9a.js) can be cached for a year with immutable; HTML uses no-cache with an ETag so browsers revalidate cheaply (a 304 has no body). no-store is for sensitive data. Misconfigured caching causes either stale apps after deploys or needless downloads.`,
w:["Same caching headers for everything.","Long max-age for fingerprinted assets, revalidation for HTML, no-store for secrets.",["Parse Cache-Control","no-store / no-cache rules","Fresh, stale-while-revalidate window, or revalidate (maybe 304)"],"no-cache doesn't mean don't cache; it means revalidate before using."]});

P({id:"wb23",tp:"net",c:"web.perf",t:"Rate Core Web Vitals",d:"E",pr:1,p:`Write <code>p75(values)</code> (nearest-rank 75th percentile: sorted value at index ceil(0.75 × n) − 1) and <code>vitals_report(lcp_ms, inp_ms, cls)</code> taking lists of field measurements and returning a dict metric → (p75, rating) where ratings follow Google's thresholds: LCP good ≤ 2500, poor > 4000; INP good ≤ 200, poor > 500; CLS good ≤ 0.1, poor > 0.25; otherwise "needs improvement".`,
sig:"vitals_report(lcp_ms, inp_ms, cls)",st:R`import math

def p75(values):
    pass

def vitals_report(lcp_ms, inp_ms, cls):
    pass`,
T:[["p75([1, 2, 3, 4])","3"],["vitals_report([1800, 2200, 2600, 3900], [80, 120, 150, 600], [0.01, 0.02, 0.3, 0.05])","{'LCP': (2600, 'needs improvement'), 'INP': (150, 'good'), 'CLS': (0.05, 'good')}"],["vitals_report([5000], [700], [0.4])","{'LCP': (5000, 'poor'), 'INP': (700, 'poor'), 'CLS': (0.4, 'poor')}"]],
h:[`A helper rate(v, good, poor).`],
sol:R`import math

def p75(values):
    s = sorted(values)
    return s[math.ceil(0.75 * len(s)) - 1]

def vitals_report(lcp_ms, inp_ms, cls):
    def rate(v, good, poor):
        return "good" if v <= good else "poor" if v > poor else "needs improvement"
    out = {}
    for name, vals, good, poor in (("LCP", lcp_ms, 2500, 4000), ("INP", inp_ms, 200, 500), ("CLS", cls, 0.1, 0.25)):
        v = p75(vals)
        out[name] = (v, rate(v, good, poor))
    return out`,
why:`Core Web Vitals measure what users feel: loading (Largest Contentful Paint), responsiveness (Interaction to Next Paint, which replaced FID in 2024) and visual stability (Cumulative Layout Shift). They're judged at the 75th percentile of real users, so a fast developer laptop proves nothing.`,
w:["Testing speed only on a fast laptop on office Wi-Fi.","Measure real users and judge the 75th percentile against thresholds.",["p75 per metric","Compare with good/poor thresholds","Report ratings"],"Fix LCP with faster servers, preloaded hero images; INP by breaking up long tasks; CLS by reserving space for images and ads."]});

// ---------- web.a11y ----------
P({id:"wb24",tp:"net",c:"web.a11y",t:"Colour contrast ratio (WCAG)",d:"M",pr:1,p:`Write <code>contrast(fg, bg)</code> for hex colours like "#777777", rounded to 2 decimals: relative luminance L = 0.2126 R + 0.7152 G + 0.0722 B where each channel c = v/255 is linearised as c/12.92 if c ≤ 0.03928 else ((c + 0.055)/1.055)^2.4; ratio = (L_light + 0.05)/(L_dark + 0.05). Then <code>wcag(fg, bg, large=False)</code> returning "AAA" (≥ 7, or ≥ 4.5 for large text), "AA" (≥ 4.5, or ≥ 3 large) or "fail".`,
sig:"contrast(fg, bg)",st:R`def contrast(fg, bg):
    pass

def wcag(fg, bg, large=False):
    pass`,
T:[["contrast('#000000', '#ffffff')","21.0"],["contrast('#777777', '#ffffff')","4.48"],["wcag('#777777', '#ffffff')","'fail'"],["wcag('#777777', '#ffffff', large=True)","'AA'"],["wcag('#595959', '#ffffff')","'AAA'"]],
h:[`Parse with int(hex[1:3], 16). Order the luminances so the ratio is ≥ 1.`],
sol:R`def _lum(hexcol):
    def lin(v):
        c = v / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexcol[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

def contrast(fg, bg):
    a, b = sorted((_lum(fg), _lum(bg)), reverse=True)
    return round((a + 0.05) / (b + 0.05), 2)

def wcag(fg, bg, large=False):
    r = contrast(fg, bg)
    aaa, aa = (4.5, 3) if large else (7, 4.5)
    return "AAA" if r >= aaa else "AA" if r >= aa else "fail"`,
why:`Low-contrast grey text is one of the most common accessibility failures, and it hurts everyone in sunlight or on cheap screens, not just people with low vision. #777 on white looks fine to many designers but fails AA for body text; #767676 is the lightest grey that passes.`,
w:["Judging contrast by eye on a bright monitor.","Compute the WCAG ratio from relative luminance.",["Linearise sRGB channels","Weighted luminance","(lighter + 0.05)/(darker + 0.05) against thresholds"],"Large text is 24px, or 18.66px bold, and above."]});

P({id:"wb25",tp:"net",c:"web.a11y",t:"Find common accessibility errors",d:"M",pr:1,p:`Write <code>audit(html)</code> using <code>html.parser.HTMLParser</code>. Report, in document order, <code>(problem, detail)</code> tuples: <code>("img missing alt", src)</code> for &lt;img&gt; without an alt attribute (alt="" is fine: decorative); <code>("input without label", id or name)</code> for &lt;input&gt; (except type hidden/submit/button) that has no aria-label and whose id isn't referenced by any &lt;label for=…&gt; in the page; <code>("skipped heading", "h1->h3")</code> when a heading level jumps by more than one from the previous heading.`,
sig:"audit(html)",
setup:R`PAGE = ('<h1>Shop</h1><img src="logo.png" alt="Acme"><img src="spacer.gif" alt="">'
        '<h3>Deals</h3><img src="sale.jpg"><label for="q">Search</label><input id="q">'
        '<input id="email" type="email"><input type="hidden" name="t"><input name="zip" aria-label="Zip code">'
        '<h4>Small print</h4>')`,
T:[["audit(PAGE)","[('skipped heading', 'h1->h3'), ('img missing alt', 'sale.jpg'), ('input without label', 'email')]"],["audit('<h2>A</h2><h3>B</h3><h2>C</h2>')","[]"],["audit('<input name=\"x\">')","[('input without label', 'x')]"]],
h:[`Labels may come after inputs, so collect label targets first, then report. Store events in a list during parsing.`],
sol:R`from html.parser import HTMLParser
def audit(html):
    events, label_for = [], set()
    class P(HTMLParser):
        def handle_starttag(self, tag, attrs):
            a = dict(attrs)
            if tag == "label" and "for" in a:
                label_for.add(a["for"])
            events.append((tag, a))
    P().feed(html)
    out, last = [], None
    for tag, a in events:
        if tag == "img" and "alt" not in a:
            out.append(("img missing alt", a.get("src")))
        elif tag == "input" and a.get("type") not in ("hidden", "submit", "button"):
            if "aria-label" not in a and a.get("id") not in label_for:
                out.append(("input without label", a.get("id") or a.get("name")))
        elif len(tag) == 2 and tag[0] == "h" and tag[1].isdigit():
            level = int(tag[1])
            if last is not None and level > last + 1:
                out.append(("skipped heading", "h" + str(last) + "->" + tag))
            last = level
    return out`,
why:`Screen reader users navigate by headings and rely on alt text and labels to know what images and inputs are. These are the most common automated-check failures (axe, Lighthouse). Automated tools catch roughly a third of issues; keyboard and screen-reader testing find the rest.`,
w:["Treating accessibility as a final polish step.","Automate checks for missing alt, labels and heading order in CI.",["Parse the page, collecting labels","Flag images without alt and unlabelled inputs","Track heading levels for skips"],"alt=\"\" is correct for purely decorative images."]});

// ---------- web.typescript ----------
P({id:"wb26",tp:"net",c:"web.typescript",t:"Structural type checking",d:"M",pr:1,p:`Types are described in Python: "string", "number", "boolean", a dict (an object type: every key required unless it ends with "?"), a list with one element type (an array), or a tuple of types (a union). Write <code>check(value, t, path="value")</code> returning a list of error strings like <code>"value.address.zip: expected string"</code> or <code>"value.tags: missing"</code>. Extra keys are allowed (structural typing). Booleans are not numbers. Array element paths use [i].`,
sig:"check(value, t, path=\"value\")",
setup:R`USER_T = {"id": "number", "name": "string", "email?": "string", "tags": ["string"],
          "address": {"city": "string", "zip": ("string", "number")}}`,
T:[["check({'id': 1, 'name': 'Ann', 'tags': ['a'], 'address': {'city': 'Oslo', 'zip': 123}, 'extra': True}, USER_T)","[]"],["check({'id': '1', 'name': 'Ann', 'tags': ['a', 2], 'address': {'city': 'Oslo', 'zip': None}}, USER_T)","['value.id: expected number', 'value.tags[1]: expected string', 'value.address.zip: expected string | number']"],["check({'id': True, 'name': 'B', 'email': 5}, USER_T)","['value.id: expected number', 'value.email: expected string', 'value.tags: missing', 'value.address: missing']"]],
h:[`Recursive. A union passes if any member produces no errors; describe it by joining member names with " | ".`],
sol:R`def _name(t):
    if isinstance(t, str):
        return t
    if isinstance(t, tuple):
        return " | ".join(_name(x) for x in t)
    if isinstance(t, list):
        return _name(t[0]) + "[]"
    return "object"

def check(value, t, path="value"):
    if isinstance(t, tuple):
        return [] if any(not check(value, m, path) for m in t) else [path + ": expected " + _name(t)]
    if isinstance(t, str):
        ok = {"string": isinstance(value, str),
              "number": isinstance(value, (int, float)) and not isinstance(value, bool),
              "boolean": isinstance(value, bool)}[t]
        return [] if ok else [path + ": expected " + t]
    if isinstance(t, list):
        if not isinstance(value, list):
            return [path + ": expected " + _name(t)]
        return [e for i, v in enumerate(value) for e in check(v, t[0], path + "[" + str(i) + "]")]
    if not isinstance(value, dict):
        return [path + ": expected object"]
    errors = []
    for key, sub in t.items():
        optional = key.endswith("?")
        k = key.rstrip("?")
        if k not in value:
            if not optional:
                errors.append(path + "." + k + ": missing")
        else:
            errors += check(value[k], sub, path + "." + k)
    return errors`,
why:`TypeScript checks shapes, not class names: any object with the right properties fits. Unions, optional properties and arrays are the bread and butter of typing JSON. Types vanish at runtime, though, so data from APIs still needs runtime validation (Zod, or Pydantic on the Python side), which is what this function is.`,
w:["Trusting that API responses match the types you wrote.","Check shapes recursively: primitives, arrays, objects, unions.",["Primitives by isinstance (bool isn't number)","Arrays: check each element","Objects: required/optional keys; unions: any member passes"],"Extra properties are fine structurally."]});

// ---------- web.graphql ----------
P({id:"wb27",tp:"net",c:"web.graphql",t:"Resolve a GraphQL-style selection",d:"M",pr:1,p:`A query selection is a nested dict: field → None (a scalar) or field → sub-selection. Write <code>resolve(obj, selection)</code> returning only the selected fields: dict values recurse, lists of dicts apply the sub-selection to each element. A field missing from obj is returned as None. Then <code>count_fields(selection)</code> returning the total number of fields requested (all levels), as used for query cost limits.`,
sig:"resolve(obj, selection)",st:R`def resolve(obj, selection):
    pass

def count_fields(selection):
    pass`,
setup:R`DATA = {"id": 1, "name": "Ann", "email": "a@x.io", "posts": [{"id": 10, "title": "Hi", "body": "...", "likes": 3},
        {"id": 11, "title": "Yo", "body": "...", "likes": 5}], "manager": {"id": 2, "name": "Bo", "email": "b@x.io"}}
Q = {"name": None, "posts": {"title": None, "likes": None}, "manager": {"name": None}, "phone": None}`,
T:[["resolve(DATA, Q)","{'name': 'Ann', 'posts': [{'title': 'Hi', 'likes': 3}, {'title': 'Yo', 'likes': 5}], 'manager': {'name': 'Bo'}, 'phone': None}"],["count_fields(Q)","7"],["resolve(DATA, {'id': None})","{'id': 1}"]],
h:[`Recursion on the selection; handle list values with a comprehension.`],
sol:R`def resolve(obj, selection):
    out = {}
    for field, sub in selection.items():
        v = obj.get(field)
        if sub is None or v is None:
            out[field] = v
        elif isinstance(v, list):
            out[field] = [resolve(x, sub) for x in v]
        else:
            out[field] = resolve(v, sub)
    return out

def count_fields(selection):
    return sum(1 + (count_fields(sub) if sub else 0) for sub in selection.values())`,
why:`GraphQL lets clients ask for exactly the fields they need in one round trip, avoiding over-fetching and many REST calls. The costs: N+1 database queries per nested list (fixed with DataLoader batching), harder HTTP caching, and expensive deeply nested queries, hence depth and cost limits.`,
w:["Several REST calls and large responses for one screen.","Return exactly the selected fields, recursing into nested objects and lists.",["Walk the selection","Recurse for objects, map over lists","Missing fields → null"],"A client could nest posts → author → posts… so servers limit depth and cost."]});

P({id:"wb28",tp:"net",c:"web.graphql",t:"Fix N+1 queries with batching",d:"M",pr:1,p:`Implement <code>Loader(batch_fn)</code> like DataLoader: <code>load(key)</code> queues a key and returns a function that, when called after <code>dispatch()</code>, returns the value. <code>dispatch()</code> calls <code>batch_fn(unique_keys_in_order)</code> once with all queued keys (it returns a dict key → value) and caches results; keys already cached aren't requested again. Count batch_fn calls in <code>calls</code>.`,
sig:"Loader(batch_fn)",st:R`class Loader:
    def __init__(self, batch_fn):
        pass

    def load(self, key):
        pass

    def dispatch(self):
        pass`,
setup:R`USERS = {1: "Ann", 2: "Bo", 3: "Cy"}
SEEN = []
def fetch_users(ids):
    SEEN.append(list(ids))
    return {i: USERS[i] for i in ids}`,
T:[["(lambda L: (lambda fs: (L.dispatch(), [f() for f in fs], L.calls))([L.load(a) for a in [1, 2, 1, 3]]))(Loader(fetch_users))","(None, ['Ann', 'Bo', 'Ann', 'Cy'], 1)"],["(SEEN.clear(), (lambda L: (L.load(1), L.dispatch(), L.load(1), L.load(2), L.dispatch(), SEEN))(Loader(fetch_users)))[1][-1]","[[1], [2]]"],["(lambda L: (L.dispatch(), L.calls))(Loader(fetch_users))","(None, 0)"]],
h:[`Keep a queue (list) and a cache (dict). The returned function reads cache[key].`],
sol:R`class Loader:
    def __init__(self, batch_fn):
        self.batch_fn, self.queue, self.cache, self.calls = batch_fn, [], {}, 0

    def load(self, key):
        if key not in self.cache and key not in self.queue:
            self.queue.append(key)
        return lambda: self.cache[key]

    def dispatch(self):
        if not self.queue:
            return None
        keys, self.queue = self.queue, []
        self.calls += 1
        self.cache.update(self.batch_fn(keys))`,
why:`Resolving the author of each of 100 posts naively runs 100 queries (plus one for the posts): the N+1 problem. DataLoader collects keys requested in the same tick and fetches them in one <code>WHERE id IN (...)</code> query, with a per-request cache. The same issue appears with ORMs (fixed by select_related/joinedload).`,
w:["One database query per nested item.","Collect keys, fetch them in one batch, cache per request.",["load() queues a key, returns a getter","dispatch() calls the batch function once","Cache results; skip cached keys"],"Create a new loader per request so users never see each other's cached data."]});

// ---------- practice sets ----------
PRAC("web.how", {x:[["What happens when you type a URL?", "Explain step by step what happens between typing https://shop.example.com/cart into a browser and seeing the page, at the depth you'd give in an interview.", "<b>1. Parse:</b> the browser parses the URL (scheme https, host, path); checks HSTS to force HTTPS. <b>2. DNS:</b> browser cache → OS cache → resolver (ISP or 1.1.1.1) → root → .com TLD → the domain's authoritative servers → IP address (often a CDN edge). <b>3. Connect:</b> TCP three-way handshake (or QUIC for HTTP/3), then the TLS handshake: certificate verified against trusted CAs, keys agreed. <b>4. Request:</b> GET /cart with Host, cookies, Accept headers. <b>5. Server side:</b> CDN or load balancer → web server → application code → database or cache → HTML response with status, headers (caching, cookies). <b>6. Render:</b> parse HTML into the DOM, fetch CSS (CSSOM), JS, images in parallel; build render tree, layout, paint, composite; JS runs and may fetch more data. <b>7. Afterwards:</b> connections are kept alive for further requests; resources are cached per their headers."]], q:[
["What is the difference between the internet and the web?", "The internet is the global network of networks moving packets (IP, TCP, UDP). The web is one application on top: documents and apps addressed by URLs and fetched over HTTP."],
["What does DNS do, and why can changes take time to appear?", "DNS translates names to IP addresses through a hierarchy of servers. Answers are cached by resolvers and browsers for their TTL, so changes propagate only as caches expire."],
["HTTP vs HTTPS?", "HTTPS is HTTP over TLS: the connection is encrypted and the server is authenticated by a certificate, protecting against eavesdropping and tampering. Browsers mark plain HTTP as insecure, and many features require HTTPS."],
["What are HTTP methods, and which are idempotent?", "GET (read), POST (create or action), PUT (replace), PATCH (partial update), DELETE (remove), plus HEAD and OPTIONS. GET, HEAD, PUT, DELETE and OPTIONS are idempotent; POST and PATCH generally aren't."],
["What's new in HTTP/2 and HTTP/3?", "HTTP/2 multiplexes many requests over one TCP connection with binary framing and header compression. HTTP/3 runs over QUIC (UDP), avoiding TCP head-of-line blocking and making connection setup and network changes faster."],
["What is a cookie, and what do HttpOnly, Secure and SameSite do?", "A small piece of data the server asks the browser to store and send back with requests (sessions, preferences). HttpOnly hides it from JavaScript, Secure sends it only over HTTPS, SameSite limits sending it on cross-site requests (CSRF protection)."],
]});
PRAC("web.html", {x:[["Make a form semantic and accessible", "Rewrite a signup form built entirely from &lt;div&gt;s with click handlers (a 'button' div, placeholder text instead of labels, red borders for errors) into good HTML. List what you'd change and why.", "Use a &lt;form&gt; with a submit &lt;button type=\"submit\"&gt; (keyboard and Enter work for free). Give every input a visible &lt;label for&gt; (placeholders disappear when typing and aren't reliable labels). Use the right input types (email, password, tel) with autocomplete attributes for mobile keyboards and password managers. Use required, minlength and pattern for built-in validation, plus server-side validation. Show errors as text linked with aria-describedby and aria-invalid, not just colour. Group related fields with &lt;fieldset&gt;/&lt;legend&gt;. Use headings and landmarks (&lt;main&gt;) around it. Result: works with keyboards, screen readers, password managers and without JavaScript."]], q:[
["What is semantic HTML, and why does it matter?", "Using elements for their meaning (header, nav, main, article, button, label) instead of generic divs. It gives accessibility and keyboard behaviour for free, helps search engines, and makes code easier to read."],
["What's the difference between block and inline elements?", "Block elements (div, p, h1) start on a new line and take the full width; inline elements (span, a, strong) flow within text and only take the width they need. CSS display can change either."],
["What do the async and defer attributes on script tags do?", "Normally a script blocks HTML parsing while it downloads and runs. async downloads in parallel and runs as soon as it's ready (order not guaranteed); defer downloads in parallel and runs in order after parsing finishes."],
["Why use a button element instead of a clickable div?", "Buttons are focusable, respond to Enter and Space, announce themselves to screen readers, and submit forms. A div needs tabindex, a role, key handlers and more to imitate that."],
["What goes in the head of an HTML document?", "Metadata: title, charset, viewport meta tag for mobile, description, links to CSS, favicon, preload hints, social sharing (Open Graph) tags and scripts (ideally deferred)."],
]});
PRAC("web.css", {x:[["Lay out a page", "Build (or describe) the CSS for a responsive page: a header bar with a logo on the left and nav on the right, a three-column card grid that becomes one column on phones, and a footer stuck to the bottom of short pages.", "Header: <code>display: flex; justify-content: space-between; align-items: center;</code>. Cards: <code>display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1rem;</code> — this wraps to fewer columns automatically with no media query (or use repeat(3, 1fr) with a media query switching to 1fr below ~640px). Sticky footer: make body <code>min-height: 100vh; display: flex; flex-direction: column;</code> and give main <code>flex: 1</code>. Use rem units for spacing, max-width on the content container, and box-sizing: border-box globally."]], q:[
["Explain the CSS box model.", "Every element is a box of content, padding, border and margin. With box-sizing: content-box (the default), width covers only the content; with border-box, width includes padding and border, which is easier to reason about."],
["Flexbox vs grid: when do you use each?", "Flexbox lays items out in one dimension (a row or a column), great for navbars and aligning items. Grid handles two dimensions (rows and columns together), great for page layouts and card grids. They combine well."],
["How does CSS specificity work?", "Selectors are compared by (ids, classes/attributes/pseudo-classes, elements); the higher tuple wins, later rules break ties, inline styles beat selectors, and !important overrides normal declarations."],
["What is the difference between position relative, absolute, fixed and sticky?", "Relative offsets from its normal spot and becomes a positioning context; absolute is removed from flow and placed relative to the nearest positioned ancestor; fixed is relative to the viewport; sticky behaves normally until scrolled to a threshold, then sticks."],
["How do you make a site responsive?", "A viewport meta tag, fluid layouts (flex, grid, percentages), relative units (rem, %, vw), media or container queries for breakpoints, responsive images (srcset), and designing mobile-first."],
]});
PRAC("web.js", {q:[
["What is the difference between let, const and var?", "var is function-scoped and hoisted (usable before declaration as undefined). let and const are block-scoped with a temporal dead zone; const can't be reassigned (but objects it points to can be mutated)."],
["What is a closure?", "A function that remembers variables from the scope where it was created, even after that scope has finished. Used for private state, callbacks and factories."],
["Explain the event loop, microtasks and macrotasks.", "JavaScript runs one call stack. When it's empty, all queued microtasks (promise callbacks) run, then one macrotask (timers, I/O, events), then microtasks again, with rendering in between. Long synchronous code blocks everything."],
["== vs ===?", "=== compares value and type without conversion; == converts types first, leading to surprises (0 == '' is true). Use === almost always."],
["What is the difference between async/await and promises?", "async/await is syntax on top of promises: an async function returns a promise, and await pauses the function until a promise settles, making asynchronous code read like synchronous code. Errors are handled with try/catch."],
["What does 'this' refer to in JavaScript?", "It depends on how a function is called: the object before the dot for methods, undefined (strict mode) for plain calls, the new object with new, and whatever is bound with call/apply/bind. Arrow functions don't have their own this; they use the enclosing one."],
]});
PRAC("web.dom", {q:[
["What are the steps of the critical rendering path?", "Parse HTML into the DOM, parse CSS into the CSSOM, combine them into the render tree, compute layout (sizes and positions), paint pixels, and composite layers to the screen."],
["Reflow vs repaint?", "Reflow (layout) recalculates positions and sizes, triggered by changing geometry (width, adding elements); it's expensive and can cascade. Repaint redraws pixels without layout changes (colour). Transform and opacity can often skip both and only composite."],
["What is layout thrashing?", "Alternating DOM writes and layout reads (offsetHeight) in a loop forces the browser to recalculate layout repeatedly. Batch reads, then writes (or use requestAnimationFrame)."],
["What is event delegation?", "Attaching one listener to a parent and using event bubbling plus event.target to handle events for many children, including ones added later. It saves memory and setup work."],
["What is the virtual DOM, and is it always faster?", "An in-memory representation of the UI that frameworks diff against the previous version to apply minimal real DOM updates. It isn't inherently faster than careful direct DOM updates; it makes declarative UI efficient enough. Some frameworks (Svelte, Solid) skip it with compile-time or fine-grained reactivity."],
]});
PRAC("web.react", {x:[["Design a component tree", "Design the components, state and data flow for a todo app with filters (all/active/done), adding, toggling, and a count of remaining items. Where does each piece of state live?", "Components: App → AddTodoForm, FilterBar, TodoList → TodoItem, and Footer (remaining count). State: <b>todos</b> (array of {id, text, done}) lives in App (or a context/store) because several children need it; <b>filter</b> also lives in App since FilterBar sets it and TodoList reads it; the <b>input text</b> lives locally in AddTodoForm. Derived values (visible todos, remaining count) are computed during render, not stored. Events flow up via callbacks (onAdd, onToggle, setFilter); data flows down via props. Keys are todo ids, not indexes. If the app grows, move todos into a reducer (useReducer) or a store and fetch with a data library."]], q:[
["What are props and state?", "Props are inputs passed from parent to child, read-only in the child. State is data a component owns and changes over time; updating state re-renders the component."],
["Why do lists need keys?", "Keys let React match items between renders, so it moves, updates and preserves state for the right elements. Use stable ids, not array indexes, when lists can reorder or change."],
["What does useEffect do, and what are common mistakes?", "It runs side effects after render (data fetching, subscriptions), re-running when dependencies change, with a cleanup function. Mistakes: missing dependencies (stale values), infinite loops from setting state each run, and using effects for things that can be computed during render."],
["What are the rules of hooks, and why do they exist?", "Call hooks only at the top level of components or custom hooks, never in conditions or loops. React matches hook state by call order, so the order must be the same on every render."],
["How do you avoid unnecessary re-renders?", "Keep state close to where it's used, split components, memoise expensive children with React.memo and values or callbacks with useMemo/useCallback, and use selectors in stores. Measure with the Profiler first."],
["What are React Server Components?", "Components that run only on the server, can access data directly, and send rendered output without their JavaScript to the client, reducing bundle size. Interactive parts are marked as client components."],
]});
PRAC("web.ssr", {x:[["Choose rendering strategies", "Pick a rendering strategy for each page of an online store and justify it: the home page, a product page (10,000 products, prices change daily), search results, the cart and checkout, and the blog.", "<b>Home:</b> SSG or ISR with short revalidation (changes with promotions, same for everyone, must be fast). <b>Product pages:</b> ISR, pre-build popular products and generate others on first request, revalidate every few minutes or on price change (on-demand revalidation); SEO-critical and cacheable. <b>Search results:</b> SSR (depends on the query, should be crawlable for common searches) or CSR for filtering within a page. <b>Cart and checkout:</b> CSR or SSR without caching: personal, dynamic, not for search engines. <b>Blog:</b> SSG, rebuilt on publish. Personal bits (user name, cart count) are fetched client-side so pages stay cacheable."]], q:[
["CSR vs SSR?", "Client-side rendering sends a mostly empty HTML page and JavaScript builds the UI in the browser: simple to host, slower first view, weaker SEO. Server-side rendering sends full HTML per request: faster first content and better SEO, but needs servers and then hydration."],
["What is static site generation (SSG)?", "Rendering pages to HTML at build time and serving them from a CDN. Fastest and cheapest, but content is only as fresh as the last build."],
["What is hydration, and why can it be slow?", "Making server-rendered HTML interactive by running the JavaScript to attach event handlers and state. The page looks ready but doesn't respond until hydration finishes; large bundles make this slow. Partial hydration, islands and server components reduce it."],
["What is incremental static regeneration (ISR)?", "Serving static pages that are regenerated in the background after a set time or on demand, combining static speed with fresher content."],
["When does SEO need server-rendered HTML?", "Search crawlers can run JavaScript but slowly and less reliably, and link previews (social media) usually don't. Public content pages that need to rank or be shared should be server-rendered or static."],
]});
PRAC("web.rest", {x:[["Design a REST API", "Design the REST API for a library system with books, members and loans: endpoints, methods, status codes, pagination, filtering and errors.", "<b>Resources:</b> GET /books?author=…&available=true&limit=20&cursor=… (200, with next cursor); GET /books/{id} (200/404); POST /books (201 + Location header, 422 on invalid). Members similarly. <b>Loans:</b> POST /loans {book_id, member_id} → 201, or 409 if the book is already on loan; PATCH /loans/{id} {returned_at} or POST /loans/{id}/return → 200; GET /members/{id}/loans. <b>Conventions:</b> plural nouns, no verbs in paths (except actions modelled as sub-resources), JSON bodies, consistent error format {\"error\": {\"code\", \"message\", \"details\"}}, auth via bearer tokens (401/403), rate limits (429 with Retry-After), versioning (/v1), idempotency keys on POST, ETags for caching and optimistic concurrency."]], q:[
["What makes an API RESTful?", "Resources identified by URLs, standard HTTP methods with their meaning, statelessness (each request carries what it needs), representations like JSON, meaningful status codes, and cacheability."],
["PUT vs PATCH?", "PUT replaces the whole resource with the representation sent (idempotent); PATCH applies a partial update."],
["How would you paginate a large collection?", "Offset/limit is simple but slow for deep pages and unstable when data changes. Cursor (keyset) pagination uses the last seen key (WHERE id > last), which is fast and stable; return a next cursor."],
["How do you version an API?", "In the URL (/v1/), a header or media type. Prefer additive, backward-compatible changes (new optional fields) and only bump versions for breaking changes, with a deprecation period."],
["What is an idempotency key?", "A unique client-generated key sent with a non-idempotent request (like a payment POST). The server stores the result per key and returns the same result if the request is retried, preventing duplicates."],
]});
PRAC("web.fastapi", {x:[["Build a small FastAPI service", "Write (or outline) a FastAPI app for notes: Pydantic models for create and response, CRUD endpoints, a dependency that provides a database session, an auth dependency, and tests.", "Models: <code>class NoteIn(BaseModel): title: str = Field(min_length=1, max_length=100); body: str = ''</code> and <code>class NoteOut(NoteIn): id: int; created_at: datetime</code>. Dependencies: <code>def get_db(): db = Session(); try: yield db; finally: db.close()</code> and <code>def current_user(token: str = Depends(oauth2_scheme), db = Depends(get_db))</code> raising HTTPException(401). Routes: <code>@app.post('/notes', response_model=NoteOut, status_code=201)</code>, GET list with limit/offset query params, GET by id (404 if missing or not the user's), PATCH, DELETE (204). Tests: TestClient with <code>app.dependency_overrides[get_db] = fake_db</code>, checking status codes, validation errors (422) and auth. Run with uvicorn; async endpoints for I/O-bound work."]], q:[
["Why is FastAPI popular for Python APIs?", "Type hints drive request validation and serialisation (via Pydantic), automatic OpenAPI docs, dependency injection, and async support, with good performance and little boilerplate."],
["What's the difference between def and async def endpoints in FastAPI?", "async def endpoints run on the event loop and should await non-blocking I/O; blocking calls inside them freeze the server. Plain def endpoints run in a thread pool, which is safer for blocking libraries."],
["How does FastAPI's dependency injection help testing?", "Dependencies (DB sessions, current user, settings) are declared as parameters, and tests can replace them with app.dependency_overrides, e.g. a test database or a fake user."],
["How do you handle errors consistently?", "Raise HTTPException with status codes for expected errors, register exception handlers for custom exceptions, and let validation errors return 422 with field details. Log unexpected errors and return a generic 500."],
["WSGI vs ASGI?", "WSGI is the synchronous Python server interface (Flask, Django classic) with one request per worker thread. ASGI supports async, WebSockets and long-lived connections (FastAPI, Starlette, modern Django), served by Uvicorn or Hypercorn."],
]});
PRAC("web.auth", {q:[
["Sessions vs JWTs?", "Sessions store state on the server and give the browser an opaque id in a cookie: easy to revoke, needs a shared store. JWTs carry signed claims the server can verify without lookup: scalable across services, but hard to revoke before expiry and larger."],
["Where should a browser app store tokens?", "Preferably in HttpOnly, Secure, SameSite cookies, which JavaScript (and so XSS) can't read, combined with CSRF protection. localStorage is readable by any script on the page."],
["What are access and refresh tokens?", "A short-lived access token (minutes) is sent with API calls; a long-lived refresh token gets new access tokens. If an access token leaks, it expires soon; refresh tokens can be rotated and revoked."],
["What is multi-factor authentication?", "Requiring two or more kinds of evidence: something you know (password), have (phone, security key) or are (biometrics). Phishing-resistant options like passkeys and FIDO2 keys are strongest."],
["What are passkeys?", "Credentials based on public-key cryptography (WebAuthn): the device keeps a private key per site, unlocked by biometrics or PIN, and signs a challenge. No shared secret to steal or phish."],
]});
PRAC("web.oauth", {x:[["Explain 'Sign in with Google'", "Walk through what happens, step by step, when a user clicks 'Sign in with Google' on a web app that uses OpenID Connect with the authorization code flow and PKCE. Name the tokens and what the app checks.", "1. The app creates a random state and a PKCE verifier and challenge, then redirects the browser to Google's authorize endpoint with client_id, redirect_uri, scope=openid email profile, response_type=code, state, code_challenge. 2. The user logs in at Google and consents. 3. Google redirects to the registered redirect_uri with code and state; the app checks state matches. 4. The app's backend exchanges the code plus verifier (and client secret if confidential) at the token endpoint. 5. Google returns an ID token (a JWT saying who the user is), an access token (for Google APIs) and maybe a refresh token. 6. The app verifies the ID token: signature using Google's published keys, issuer, audience = its client_id, expiry, nonce. 7. The app finds or creates the user by the sub claim and starts its own session (cookie). The password never touches the app."]], q:[
["What problem does OAuth 2.0 solve?", "Delegated authorisation: letting an app access a user's data at another service (calendar, photos) without getting the user's password, with limited scopes and revocable tokens."],
["OAuth 2.0 vs OpenID Connect?", "OAuth 2.0 is about authorisation (access tokens for APIs). OpenID Connect adds authentication on top: an ID token (a JWT) that tells the app who the user is, plus standard user info."],
["Why is the authorization code flow with PKCE recommended?", "Tokens are exchanged server-to-server or bound to a verifier, not exposed in URLs. PKCE protects against stolen authorization codes, so it's recommended for all clients, including mobile apps and single-page apps."],
["What is the state parameter for?", "A random value the app sends and checks on return, preventing CSRF on the callback (an attacker logging the victim into the attacker's account)."],
["What are scopes?", "Named permissions an app requests (read:calendar, email). The user consents to them, and the access token is limited to them, enabling least privilege."],
]});
PRAC("web.cors", {q:[
["What is the same-origin policy?", "Browsers let scripts read responses only from the same origin (scheme, host and port). It stops a malicious site from reading your data from other sites using your cookies."],
["What is CORS?", "Cross-Origin Resource Sharing: a way for a server to tell browsers, with Access-Control-Allow-* headers, which other origins may read its responses."],
["When does the browser send a preflight request?", "For non-simple requests: methods other than GET/HEAD/POST, custom headers like Authorization, or content types like application/json. It sends OPTIONS first, asking whether the real request is allowed."],
["Why can't you use Access-Control-Allow-Origin: * with credentials?", "Allowing any site to make credentialed requests and read the responses would let every website read users' private data. Browsers require an explicit origin when cookies or auth are included."],
["Does CORS protect your API from attackers?", "No. It's enforced by browsers to protect users; scripts, curl and servers ignore it. APIs still need authentication, authorisation and CSRF protection."],
]});
PRAC("web.websockets", {x:[["Design a live notifications service", "Design real-time notifications for a web app with 1 million concurrent users: connection protocol, scaling, delivery when a user is offline, and reconnection.", "Use WebSockets (or SSE, since traffic is mostly server → client) terminated at a fleet of connection servers behind a load balancer (sticky not required if state is external). Each server holds ~50–100k connections; a registry (Redis) maps user → server. Producers publish notifications to a message bus (Kafka/Redis pub-sub); a router delivers to the right connection servers. Persist notifications in a database with read status so offline users fetch them on next load (and send push notifications to mobile). Clients reconnect with exponential backoff plus jitter and send the last received id to catch up. Heartbeats (ping/pong) detect dead connections. Authenticate on connect with a short-lived token. Drain connections gradually during deploys."]], q:[
["What is a WebSocket, and how is the connection established?", "A full-duplex, persistent connection between browser and server. It starts as an HTTP request with an Upgrade: websocket header; after a 101 Switching Protocols response, both sides send framed messages over the same TCP connection."],
["WebSockets vs Server-Sent Events vs long polling?", "WebSockets are bidirectional and good for chat and games. SSE is one-way server-to-client over plain HTTP with automatic reconnect, good for feeds and notifications. Long polling holds HTTP requests open until data arrives; it's a fallback that works everywhere."],
["How do you scale WebSocket servers?", "Many connections per server with async I/O, horizontal scaling behind a load balancer, a pub-sub layer (Redis, Kafka) so any server can deliver to any user, and a mapping from users to connections."],
["How do you handle reconnection and missed messages?", "Clients reconnect with exponential backoff and jitter, send the last message id they received, and the server replays missed messages from a store or log."],
["How do you authenticate WebSocket connections?", "Validate a token or session cookie during the handshake (often a short-lived token in the first message or query string), check the Origin header, and re-authorise per channel subscription."],
]});
PRAC("web.perf", {x:[["Speed up a slow page", "A product page has an LCP of 5.2 s on mobile: a 2 MB hero image, three render-blocking CSS files, a 900 KB JavaScript bundle, web fonts and a slow API call for prices. Give a prioritised plan.", "1. <b>Hero image (likely the LCP element):</b> serve modern formats (AVIF/WebP), responsive sizes with srcset, compress to ~100–200 KB, add fetchpriority=\"high\" and don't lazy-load it. 2. <b>Server response:</b> cache HTML at a CDN (or SSR with caching), check TTFB. 3. <b>CSS:</b> inline critical CSS, combine and minify the rest, load non-critical CSS asynchronously. 4. <b>JavaScript:</b> code-split by route, defer non-critical scripts, remove unused dependencies, drop third-party scripts that aren't earning their cost. 5. <b>Fonts:</b> preload the main font, font-display: swap, subset. 6. <b>Prices:</b> render with the HTML server-side or cache the API; reserve space to avoid layout shift. 7. Measure with Lighthouse and real-user monitoring at p75 before and after each change."]], q:[
["What are Core Web Vitals?", "Google's user-experience metrics: Largest Contentful Paint (loading, good ≤ 2.5 s), Interaction to Next Paint (responsiveness, good ≤ 200 ms) and Cumulative Layout Shift (visual stability, good ≤ 0.1), measured at the 75th percentile of real users."],
["How do you reduce JavaScript bundle size?", "Code-splitting and lazy loading, tree-shaking, removing or replacing heavy dependencies, analysing bundles, server-side rendering or server components, and avoiding unnecessary polyfills."],
["What is lazy loading?", "Deferring loading of off-screen images, iframes and code until they're needed (loading=\"lazy\", dynamic import()). It speeds up the initial load but shouldn't be used for above-the-fold content like the LCP image."],
["How does a CDN improve performance?", "It caches content on servers close to users, cutting latency, offloading the origin, and often providing compression, HTTP/2–3 and TLS termination at the edge."],
["Lab data vs field data?", "Lab data (Lighthouse) is measured in a controlled environment: repeatable, good for debugging. Field data (real-user monitoring, Chrome UX Report) reflects real devices and networks and is what actually matters for users and rankings."],
]});
PRAC("web.a11y", {x:[["Audit a page for accessibility", "Describe how you'd audit a web page for accessibility and list the ten issues you'd check first.", "<b>Process:</b> run automated tools (axe, Lighthouse) for quick wins; navigate with the keyboard only; use a screen reader (VoiceOver, NVDA) on key flows; zoom to 200% and test a narrow viewport; check with reduced motion and high contrast. <b>Top checks:</b> 1. text contrast (4.5:1); 2. alt text on meaningful images; 3. labels on every form field; 4. keyboard access to everything, with visible focus; 5. logical heading structure and landmarks; 6. buttons and links are real &lt;button&gt;/&lt;a&gt; elements; 7. errors announced and not only shown in colour; 8. modals trap and return focus, Esc closes; 9. no keyboard traps or unexpected focus jumps; 10. captions for video, and the page language set."]], q:[
["What is WCAG, and what are its principles?", "The Web Content Accessibility Guidelines; level AA is the usual legal and industry target. Principles: perceivable, operable, understandable and robust (POUR)."],
["What is ARIA, and what's the first rule of ARIA?", "Attributes that add roles, states and labels for assistive technology. First rule: don't use ARIA if a native HTML element does the job, because native elements come with behaviour and semantics built in."],
["How do you make a site keyboard-accessible?", "Use native interactive elements, keep a logical tab order, show visible focus styles, support Enter, Space, Esc and arrows in custom widgets, manage focus in modals, and provide a skip-to-content link."],
["Why shouldn't you rely on colour alone?", "Colour-blind users and screen reader users may miss the meaning. Pair colour with text, icons or patterns (an error message, not just a red border)."],
["How do you test accessibility?", "Automated checkers catch some issues; manual keyboard testing, screen reader testing, zoom and contrast checks, and testing with disabled users find the rest. Add automated checks to CI."],
]});
PRAC("web.typescript", {q:[
["What benefits does TypeScript bring?", "Static type checking catches bugs before running code, gives editor autocompletion and safe refactoring, and documents intent. Types are removed at compile time, so there's no runtime cost."],
["interface vs type alias?", "Both describe object shapes. Interfaces can be extended and merged (declaration merging) and suit object contracts; type aliases also handle unions, intersections, tuples and mapped types. Either is fine for most objects."],
["What is structural typing?", "Compatibility is based on shape, not declared names: any value with the required properties fits a type, unlike nominal typing in Java or C#."],
["any vs unknown?", "any turns off type checking for a value. unknown accepts anything but forces you to narrow the type (with typeof, instanceof or validation) before using it, so it's the safe choice for untrusted data."],
["What are generics?", "Type parameters that let functions and types work with many types while keeping type information, like function first<T>(items: T[]): T, so callers get precise return types."],
["Why do you still need runtime validation with TypeScript?", "Types disappear at runtime, so data from APIs, users or files isn't checked. Validate at boundaries with a library like Zod, which can also infer the static type from the schema."],
]});
PRAC("web.graphql", {x:[["REST, GraphQL or gRPC?", "Choose an API style for each and justify: (a) a public API for third-party developers, (b) a mobile app's backend with many screens needing different nested data, (c) internal service-to-service calls with high throughput, (d) a dashboard streaming live metrics.", "(a) <b>REST:</b> universally understood, cacheable with HTTP, easy to document and rate-limit per endpoint. (b) <b>GraphQL</b> (or a backend-for-frontend): screens fetch exactly the nested data they need in one request, reducing round trips on slow mobile networks; needs DataLoader, depth/cost limits and persisted queries. (c) <b>gRPC:</b> compact Protobuf over HTTP/2, generated typed clients, streaming, deadlines; schema evolution via field numbers. (d) <b>gRPC server streaming</b> internally, with WebSockets or SSE to the browser (browsers can't speak raw gRPC without gRPC-Web)."]], q:[
["What problems does GraphQL solve compared with REST?", "Over-fetching (getting fields you don't need), under-fetching (many requests for one screen) and versioning: clients request exactly the fields they need in one query against a typed schema."],
["What are the downsides of GraphQL?", "HTTP caching is harder (usually one POST endpoint), N+1 queries need batching, expensive queries need depth and cost limits, error handling is less standard, and the server is more complex."],
["What is gRPC?", "A framework for remote procedure calls using Protocol Buffers over HTTP/2, with generated clients in many languages, streaming in both directions, and deadlines. Common for internal microservice communication."],
["What is the N+1 problem in GraphQL, and how is it fixed?", "Resolving a field for each item in a list triggers one query per item. DataLoader batches keys requested in the same tick into one query and caches them per request."],
["How do Protocol Buffers handle schema changes?", "Fields are identified by numbers, so you can add new optional fields and old clients ignore them; you must never reuse or change the number of an existing field."],
]});
