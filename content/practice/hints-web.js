// Web development: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so every lesson
// has an understand → use → think-it-through set, and 3-level hints for the older problems.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xh1",tp:"net",c:"web.how",t:"A tiny HTTP server, by hand (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`This is the whole request/response cycle as text. <code>parse_request(raw)</code> splits a raw HTTP/1.1 request into the method, the path, the query (a dict), the headers (a dict with lowercase names) and the body. <code>respond(status, obj)</code> builds a raw response with a JSON body and a correct <code>Content-Length</code> (in bytes, not characters). <code>handle(raw)</code> routes the request: 200 from the handler, 405 if the path exists for another method, otherwise 404. Fill the blanks.`,
sig:"parse_request(raw) / respond(status, obj) / handle(raw)",
st:R`import json

ROUTES = {("GET", "/hello"): lambda q: (200, {"msg": "hi " + q.get("name", "there")})}
REASONS = {200: "OK", 404: "Not Found", 405: "Method Not Allowed"}

def parse_request(raw):
    head, _, body = raw.partition(___)
    request_line, *header_lines = head.split("\r\n")
    method, target, version = request_line.split(" ")
    path, _, qs = target.partition(___)
    query = dict(p.split("=", 1) for p in qs.split("&") if p)
    headers = {}
    for line in header_lines:
        k, _, v = line.partition(":")
        headers[k.strip().___()] = v.strip()
    return method, path, query, headers, body

def respond(status, obj):
    body = json.dumps(obj, ensure_ascii=False)
    return ("HTTP/1.1 " + str(status) + " " + REASONS[status] + "\r\n"
            "Content-Type: application/json\r\n"
            "Content-Length: " + str(len(body.___())) + "\r\n\r\n" + body)

def handle(raw):
    method, path, query, headers, body = parse_request(raw)
    if (method, path) in ROUTES:
        return respond(*ROUTES[(method, path)](query))
    if any(p == path for m, p in ROUTES):
        return respond(___, {"error": "method not allowed"})
    return respond(404, {"error": "not found"})`,
T:[["parse_request('GET /hello?name=ann&x=1 HTTP/1.1\\r\\nHost: a.test\\r\\nUser-Agent: t\\r\\n\\r\\n')","('GET', '/hello', {'name': 'ann', 'x': '1'}, {'host': 'a.test', 'user-agent': 't'}, '')"],["parse_request('POST /hello HTTP/1.1\\r\\nContent-Length: 2\\r\\n\\r\\nhi')[4]","'hi'"],["handle('GET /hello?name=ann HTTP/1.1\\r\\nHost: a.test\\r\\n\\r\\n')","'HTTP/1.1 200 OK\\r\\nContent-Type: application/json\\r\\nContent-Length: 17\\r\\n\\r\\n{\"msg\": \"hi ann\"}'"],["handle('POST /hello HTTP/1.1\\r\\nHost: a.test\\r\\n\\r\\n').split('\\r\\n')[0]","'HTTP/1.1 405 Method Not Allowed'"],["handle('GET /nope HTTP/1.1\\r\\nHost: a.test\\r\\n\\r\\n').split('\\r\\n')[0]","'HTTP/1.1 404 Not Found'"],["respond(200, {'msg': 'zoë'}).split('\\r\\n')[2]","'Content-Length: 15'"]],
h:["Headers end at the first empty line.","The query starts after the question mark.","Header names are case-insensitive; Content-Length counts bytes."],
hz:["An HTTP/1.1 message is text: a first line, header lines ending in <code>\\r\\n</code>, an empty line, then the body. A request target is a path optionally followed by <code>?</code> and a query. Content-Length is a number of bytes.","Split once on the empty line to separate head and body; split the target once on the question mark. Store header names in one case so lookups work whatever the client sent. Measure the body after encoding it to UTF-8. A path that matches with a different method is not \"not found\".","Blanks, in order: <code>\"\\r\\n\\r\\n\"</code>, <code>\"?\"</code>, <code>lower</code>, <code>encode</code>, and 405."],
sol:R`import json

ROUTES = {("GET", "/hello"): lambda q: (200, {"msg": "hi " + q.get("name", "there")})}
REASONS = {200: "OK", 404: "Not Found", 405: "Method Not Allowed"}

def parse_request(raw):
    head, _, body = raw.partition("\r\n\r\n")
    request_line, *header_lines = head.split("\r\n")
    method, target, version = request_line.split(" ")
    path, _, qs = target.partition("?")
    query = dict(p.split("=", 1) for p in qs.split("&") if p)
    headers = {}
    for line in header_lines:
        k, _, v = line.partition(":")
        headers[k.strip().lower()] = v.strip()
    return method, path, query, headers, body

def respond(status, obj):
    body = json.dumps(obj, ensure_ascii=False)
    return ("HTTP/1.1 " + str(status) + " " + REASONS[status] + "\r\n"
            "Content-Type: application/json\r\n"
            "Content-Length: " + str(len(body.encode())) + "\r\n\r\n" + body)

def handle(raw):
    method, path, query, headers, body = parse_request(raw)
    if (method, path) in ROUTES:
        return respond(*ROUTES[(method, path)](query))
    if any(p == path for m, p in ROUTES):
        return respond(405, {"error": "method not allowed"})
    return respond(404, {"error": "not found"})`,
why:`Every web framework does exactly this under the hood: split the message on the blank line, read the request line and headers, route on (method, path), and write a status line, headers and a body whose length is counted in bytes.`,
w:["Search the raw text for each piece with string slicing.","Partition on the fixed separators, normalise header names, route on (method, path), count body bytes.",["partition on \\r\\n\\r\\n, then on ?","lowercase header names","len(body.encode()) for Content-Length","405 when only the method is wrong"],"Using len(body) for Content-Length, which is wrong as soon as the body has a non-ASCII character."]});

P({id:"xh2",tp:"net",c:"web.html",t:"Fix the product card's HTML",d:"E",pr:1,kind:"bug",
p:`<code>render_card(p)</code> turns a product dict (<code>id</code>, <code>name</code>, <code>img</code>) into HTML: an <code>&lt;article class="card"&gt;</code> holding an <code>&lt;h2&gt;</code> with the name, an <code>&lt;img&gt;</code> whose <code>alt</code> is the name, and a real <code>&lt;button type="button" data-id="…"&gt;Add to cart&lt;/button&gt;</code>. Every piece of product text must be escaped with <code>html.escape</code> (names come from sellers and may contain <code>&lt;</code>, <code>&amp;</code> or quotes). <code>page(title, cards)</code> wraps the cards in a full document. The code has three bugs. Find and fix them.`,
sig:"render_card(p) / page(title, cards)",
st:R`import html

def render_card(p):
    name = p["name"]
    return ('<article class="card">'
            '<h2>' + name + '</h2>'
            '<img src="' + html.escape(p["img"]) + '">'
            '<div class="btn" data-id="' + str(p["id"]) + '">Add to cart</div>'
            '</article>')

def page(title, cards):
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
            '<title>' + html.escape(title) + '</title></head>'
            '<body><main>' + "".join(cards) + '</main></body></html>')`,
T:[["render_card({'id': 7, 'name': 'Mug', 'img': 'mug.png'})","'<article class=\"card\"><h2>Mug</h2><img src=\"mug.png\" alt=\"Mug\"><button type=\"button\" data-id=\"7\">Add to cart</button></article>'"],["render_card({'id': 1, 'name': 'Tom & <b>Jerry</b>', 'img': 'tj.png'})","'<article class=\"card\"><h2>Tom &amp; &lt;b&gt;Jerry&lt;/b&gt;</h2><img src=\"tj.png\" alt=\"Tom &amp; &lt;b&gt;Jerry&lt;/b&gt;\"><button type=\"button\" data-id=\"1\">Add to cart</button></article>'"],["render_card({'id': 2, 'name': 'The \"Best\" Pen', 'img': 'pen.png'}).count('&quot;')","4"],["'<button type=\"button\" data-id=\"3\">' in render_card({'id': 3, 'name': 'Cup', 'img': 'c.png'})","True"],["page('Shop', [render_card({'id': 7, 'name': 'Mug', 'img': 'mug.png'})]).startswith('<!DOCTYPE html><html lang=\"en\">')","True"]],
h:["Look at every place product text goes into the HTML.","Images need a text alternative.","An action that isn't navigation should be a real button."],
hz:["Semantic HTML: actions are <code>&lt;button&gt;</code>s, images carry <code>alt</code> text, and text from users must be escaped, with quotes escaped too when it goes inside an attribute.","Check the three places the name or the action appears: the heading text is inserted raw, the image has no alt attribute, and the action is a div that keyboards and screen readers can't use.","Escape the name once (<code>html.escape</code> escapes quotes by default, so it's safe in the alt attribute), add <code>alt=\"…name…\"</code> to the img, and replace the div with <code>&lt;button type=\"button\" data-id=\"…\"&gt;</code> … <code>&lt;/button&gt;</code>."],
sol:R`import html

def render_card(p):
    name = html.escape(p["name"])
    return ('<article class="card">'
            '<h2>' + name + '</h2>'
            '<img src="' + html.escape(p["img"]) + '" alt="' + name + '">'
            '<button type="button" data-id="' + str(p["id"]) + '">Add to cart</button>'
            '</article>')

def page(title, cards):
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
            '<title>' + html.escape(title) + '</title></head>'
            '<body><main>' + "".join(cards) + '</main></body></html>')`,
why:`The page looked the same before and after, but now keyboard and screen-reader users can use the button, the image has a meaning, and a seller can't inject markup or script through a product name.`,
w:["Build HTML by gluing raw strings together.","Escape every piece of data; choose elements for their meaning.",["html.escape(name) (quotes included, for the alt attribute)","alt on every img","button instead of div"],"Escaping only the visible text but not attribute values, where a quote ends the attribute."]});

P({id:"xh3",tp:"net",c:"web.css",t:"Run the cascade (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A small cascade engine. Rules are <code>(selector, property, value, important)</code> in source order, with simple selectors only: <code>tag</code>, <code>.class</code> or <code>#id</code>. An element is a dict with <code>tag</code>, optional <code>id</code> and <code>classes</code>. <code>computed(rules, el, parent_style)</code> returns the element's style: it starts from the parent's values for <b>inherited</b> properties (<code>color</code>, <code>font-size</code>), then for each property the matching declaration with the highest (important, specificity, source order) wins. Fill the blanks.`,
sig:"matches(sel, el) / spec(sel) / computed(rules, el, parent_style=None)",
st:R`INHERITED = {"color", "font-size"}

def matches(sel, el):
    if sel.startswith("#"):
        return el.get("id") == sel[1:]
    if sel.startswith("."):
        return sel[1:] ___ el.get("classes", [])
    return el["tag"] == sel

def spec(sel):
    if sel.startswith("#"):
        return (1, 0, 0)
    if sel.startswith("."):
        return (0, 1, 0)
    return (0, 0, 1)

def computed(rules, el, parent_style=None):
    style = {k: v for k, v in (parent_style or {}).items() if k in ___}
    best = {}
    for order, (sel, prop, value, important) in enumerate(rules):
        if matches(sel, el):
            key = (___, spec(sel), ___)
            if prop not in best or key > best[prop][0]:
                best[prop] = (key, value)
    for prop, (key, value) in best.items():
        style[prop] = value
    return style`,
setup:R`RULES = [("p", "color", "black", False), (".note", "color", "blue", False),
         ("#warn", "color", "red", False), ("p", "color", "gray", True),
         ("p", "margin", "8px", False), ("p", "margin", "4px", False),
         (".note", "border", "1px solid", False)]
NOTE = {"tag": "p", "classes": ["note"]}
WARN = {"tag": "div", "id": "warn", "classes": ["note"]}`,
T:[["matches('.note', NOTE)","True"],["matches('#warn', NOTE)","False"],["computed(RULES, NOTE)","{'color': 'gray', 'margin': '4px', 'border': '1px solid'}"],["computed(RULES, WARN)","{'color': 'red', 'border': '1px solid'}"],["computed(RULES, {'tag': 'span'}, {'color': 'green', 'margin': '9px', 'font-size': '20px'})","{'color': 'green', 'font-size': '20px'}"],["computed([('span', 'color', 'pink', False)], {'tag': 'span'}, {'color': 'green'})","{'color': 'pink'}"]],
h:["A class matches if it's in the element's list.","Only some properties pass from parent to child.","Tuples compare column by column: importance first, source order last."],
hz:["The cascade compares declarations by importance, then specificity, then source order. Inheritance gives a child its parent's value for properties like <code>color</code> when no rule sets them.","A class selector matches when its name is one of the element's classes. The starting style should keep only inherited properties from the parent. Build a tuple whose order matches the cascade's priorities, so a plain <code>&gt;</code> picks the winner.","Blanks: <code>in</code>, <code>INHERITED</code>, then <code>important</code> and <code>order</code> as the first and last items of the key."],
sol:R`INHERITED = {"color", "font-size"}

def matches(sel, el):
    if sel.startswith("#"):
        return el.get("id") == sel[1:]
    if sel.startswith("."):
        return sel[1:] in el.get("classes", [])
    return el["tag"] == sel

def spec(sel):
    if sel.startswith("#"):
        return (1, 0, 0)
    if sel.startswith("."):
        return (0, 1, 0)
    return (0, 0, 1)

def computed(rules, el, parent_style=None):
    style = {k: v for k, v in (parent_style or {}).items() if k in INHERITED}
    best = {}
    for order, (sel, prop, value, important) in enumerate(rules):
        if matches(sel, el):
            key = (important, spec(sel), order)
            if prop not in best or key > best[prop][0]:
                best[prop] = (key, value)
    for prop, (key, value) in best.items():
        style[prop] = value
    return style`,
why:`This is the real priority order browsers use (minus origins and layers): importance, then specificity, then order, with inherited values as the fallback. Seeing it as a tuple comparison makes most CSS mysteries easy to explain.`,
w:["Let the last matching rule win.","Inherited defaults first; then per property, the max of (important, specificity, order).",["class match: name in classes","keep only INHERITED from the parent","key = (important, spec, order)"],"Inheriting every property (margins and borders don't inherit)."]});

P({id:"xh4",tp:"net",c:"web.js",t:"Fix the closures and the event loop",d:"E",pr:1,kind:"bug",
p:`Two JavaScript ideas, modelled in Python. <code>make_handlers(names)</code> returns one click handler per name; each must return <code>"clicked " + its own name</code>. <code>Loop</code> is an event loop: <code>set_timeout(fn)</code> queues a task, <code>then(fn)</code> queues a microtask, and <code>run(main)</code> runs <code>main()</code>, then all microtasks (including ones queued while draining), then the tasks one at a time <b>in the order they were queued</b>, draining every microtask after each task. It returns <code>self.log</code>. There are three bugs.`,
sig:"make_handlers(names) / Loop()",
st:R`from collections import deque

def make_handlers(names):
    handlers = []
    for name in names:
        handlers.append(lambda: "clicked " + name)
    return handlers

class Loop:
    def __init__(self):
        self.micro, self.macro, self.log = deque(), deque(), []

    def set_timeout(self, fn):
        self.macro.append(fn)

    def then(self, fn):
        self.micro.append(fn)

    def drain(self):
        if self.micro:
            self.micro.popleft()()

    def run(self, main):
        main()
        self.drain()
        while self.macro:
            self.macro.pop()()
            self.drain()
        return self.log`,
setup:R`def demo():
    L = Loop()
    def main():
        L.log.append("sync 1")
        L.set_timeout(lambda: L.log.append("timeout 1"))
        L.set_timeout(lambda: (L.log.append("timeout 2"), L.then(lambda: L.log.append("micro in timeout"))))
        L.then(lambda: (L.log.append("micro 1"), L.then(lambda: L.log.append("micro 2"))))
        L.log.append("sync 2")
    return L.run(main)`,
T:[["[h() for h in make_handlers(['save', 'undo', 'redo'])]","['clicked save', 'clicked undo', 'clicked redo']"],["demo()","['sync 1', 'sync 2', 'micro 1', 'micro 2', 'timeout 1', 'timeout 2', 'micro in timeout']"],["Loop().run(lambda: None)","[]"],["(lambda L: L.run(lambda: (L.set_timeout(lambda: L.log.append('a')), L.set_timeout(lambda: L.log.append('b')))))(Loop())","['a', 'b']"]],
h:["What value of name does each lambda see when it's finally called?","Microtasks queued by microtasks must run too.","Tasks are first in, first out."],
hz:["A closure captures a variable, not its value at creation time. The event loop runs all microtasks (even newly queued ones) before the next task, and tasks run in FIFO order.","After the loop, every lambda sees the last name. <code>drain</code> runs only one microtask, so a microtask that queues another leaves it waiting past a task. Popping from the right of the task deque runs the newest task first.","Bind the current value with a default argument (<code>lambda name=name: …</code>), change <code>if</code> to <code>while</code> in <code>drain</code>, and use <code>popleft()</code> for tasks."],
sol:R`from collections import deque

def make_handlers(names):
    handlers = []
    for name in names:
        handlers.append(lambda name=name: "clicked " + name)
    return handlers

class Loop:
    def __init__(self):
        self.micro, self.macro, self.log = deque(), deque(), []

    def set_timeout(self, fn):
        self.macro.append(fn)

    def then(self, fn):
        self.micro.append(fn)

    def drain(self):
        while self.micro:
            self.micro.popleft()()

    def run(self, main):
        main()
        self.drain()
        while self.macro:
            self.macro.popleft()()
            self.drain()
        return self.log`,
why:`These are the two JavaScript behaviours that most often surprise people: closures share loop variables, and promise callbacks (microtasks) all run before the next timer or event (task).`,
w:["Assume each lambda remembers the name it was created with.","Bind values explicitly; drain microtasks completely; run tasks FIFO.",["lambda name=name","while self.micro in drain","self.macro.popleft()"],"Fixing only the order of tasks and missing that a microtask queued by a microtask must also run before the next task."]});

P({id:"xh5",tp:"net",c:"web.dom",t:"The rendering pipeline in code (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four small models of how the browser renders. <code>stages_for(prop)</code> returns the pipeline stages a change to that CSS property triggers. <code>forced_layouts(ops)</code> counts synchronous layouts: <code>"w"</code> writes a layout property (marks layout dirty), <code>"r"</code> reads a layout value (forces a layout if dirty). <code>batch(ops)</code> reorders the operations so all reads come before all writes. <code>bubble(target, parent, listeners)</code> returns the nodes with listeners, in the order a bubbling event reaches them (the root's parent is <code>None</code>). Fill the blanks.`,
sig:"stages_for(prop) / forced_layouts(ops) / batch(ops) / bubble(target, parent, listeners)",
st:R`LAYOUT = {"width", "height", "top", "left", "margin", "font-size"}
PAINT = {"color", "background", "box-shadow", "border-color"}

def stages_for(prop):
    if prop in LAYOUT:
        return ["layout", "paint", "composite"]
    if prop in ___:
        return ["paint", "composite"]
    return ["composite"]

def forced_layouts(ops):
    dirty, count = False, 0
    for op in ops:
        if op == "w":
            dirty = ___
        elif dirty:
            count += 1
            dirty = False
    return count

def batch(ops):
    return sorted(ops, key=lambda op: op != ___)

def bubble(target, parent, listeners):
    path, node = [], target
    while node is not ___:
        if node in listeners:
            path.append(node)
        node = parent[node]
    return path`,
setup:R`PARENT = {"html": None, "body": "html", "ul": "body", "li": "ul", "a": "li"}`,
T:[["[stages_for(p) for p in ('width', 'color', 'transform')]","[['layout', 'paint', 'composite'], ['paint', 'composite'], ['composite']]"],["forced_layouts(['w', 'r', 'w', 'r', 'w', 'r'])","3"],["forced_layouts(batch(['w', 'r', 'w', 'r', 'w', 'r']))","0"],["batch(['w', 'r', 'w', 'r'])","['r', 'r', 'w', 'w']"],["bubble('a', PARENT, {'ul', 'html', 'a'})","['a', 'ul', 'html']"],["bubble('body', PARENT, {'li'})","[]"]],
h:["Colour changes need paint but not layout.","A write leaves layout out of date.","sorted is stable: False sorts before True."],
hz:["A change triggers its most expensive stage and everything after it: geometry → layout, paint, composite; colours → paint, composite; transform/opacity → composite only. Reading a layout value while layout is dirty forces a synchronous layout. Events bubble from the target up to the root.","Check the paint set second. A write marks the state dirty; a read after a write costs a layout and cleans it. To batch, sort with a key that is False for reads, so reads come first and each group keeps its order. Walk up the parent links until you fall off the root.","Blanks: <code>PAINT</code>, <code>True</code>, <code>\"r\"</code> and <code>None</code>."],
sol:R`LAYOUT = {"width", "height", "top", "left", "margin", "font-size"}
PAINT = {"color", "background", "box-shadow", "border-color"}

def stages_for(prop):
    if prop in LAYOUT:
        return ["layout", "paint", "composite"]
    if prop in PAINT:
        return ["paint", "composite"]
    return ["composite"]

def forced_layouts(ops):
    dirty, count = False, 0
    for op in ops:
        if op == "w":
            dirty = True
        elif dirty:
            count += 1
            dirty = False
    return count

def batch(ops):
    return sorted(ops, key=lambda op: op != "r")

def bubble(target, parent, listeners):
    path, node = [], target
    while node is not None:
        if node in listeners:
            path.append(node)
        node = parent[node]
    return path`,
why:`The pipeline explains most rendering performance advice: animate compositor-only properties, never interleave layout reads and writes, and lean on bubbling for delegation.`,
w:["Treat every DOM change as equally expensive.","Map properties to stages, track a dirty flag, sort reads first, walk up parents.",["PAINT set for colour changes","write → dirty = True","sort key: op != 'r'","stop at None"],"Counting a layout for every read, even when nothing was written since the last one."]});

// ---------- new ladder problems ----------
P({id:"nh1",tp:"net",c:"web.how",t:"Split a stream of pipelined HTTP requests",d:"H",pr:2,
p:`A server reads bytes from a TCP connection, and one read can hold several HTTP/1.1 requests back to back, with the last one possibly cut off. Write <code>parse_stream(data)</code> returning <code>(requests, rest)</code>: <code>requests</code> is a list of <code>(method, path, body)</code> for every <b>complete</b> request at the start of <code>data</code>, and <code>rest</code> is the leftover text (an incomplete request to keep until more bytes arrive). Each request is a request line, header lines, an empty line, then exactly <code>Content-Length</code> characters of body (0 if there's no such header; names are case-insensitive). Raise <code>ValueError</code> if a request line doesn't have exactly three space-separated parts.`,
sig:"parse_stream(data)",st:R`def parse_stream(data):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["len(data) ≤ 10⁵","Text is ASCII, so characters and bytes are the same","Lines end with \\r\\n"],
T:[["parse_stream('GET /a HTTP/1.1\\r\\nHost: x\\r\\n\\r\\nGET /b HTTP/1.1\\r\\nHost: x\\r\\n\\r\\n')","([('GET', '/a', ''), ('GET', '/b', '')], '')"],["parse_stream('POST /p HTTP/1.1\\r\\ncontent-length: 5\\r\\n\\r\\nhelloGET /q HTTP/1.1\\r\\n')","([('POST', '/p', 'hello')], 'GET /q HTTP/1.1\\r\\n')"],["parse_stream('POST /p HTTP/1.1\\r\\nContent-Length: 10\\r\\n\\r\\nhalf')","([], 'POST /p HTTP/1.1\\r\\nContent-Length: 10\\r\\n\\r\\nhalf')"],["parse_stream('')","([], '')"],["err(lambda: parse_stream('BROKEN\\r\\n\\r\\n'))","'ValueError'"],["parse_stream('PUT /x HTTP/1.1\\r\\nCONTENT-LENGTH: 2\\r\\n\\r\\nokDELETE /y HTTP/1.1\\r\\n\\r\\n')","([('PUT', '/x', 'ok'), ('DELETE', '/y', '')], '')"]],
h:["Loop: find the end of the headers, read the length, check you have the whole body."],
hz:["HTTP/1.1 messages carry their own framing: the headers end at the first <code>\\r\\n\\r\\n</code>, and <code>Content-Length</code> says how much body follows. Without both, the receiver can't know where one request stops and the next starts.","Keep a position in the string. Each round, look for the end of the headers from that position; if it's missing, the rest is incomplete. Parse the request line and headers, compute where the body ends, and if the data is shorter than that, stop and keep everything from the start of this request as <code>rest</code>.","<code>i = 0</code>; loop: <code>end = data.find(\"\\r\\n\\r\\n\", i)</code>, break if −1; split the head into lines; check the request line has three parts; read the content length from the lowercased header names; <code>body_end = end + 4 + n</code>, break if it's past the data; append <code>(method, path, body)</code>; <code>i = body_end</code>. Return <code>(requests, data[i:])</code>."],
sol:R`def parse_stream(data):
    out, i = [], 0
    while True:
        end = data.find("\r\n\r\n", i)
        if end == -1:
            break
        lines = data[i:end].split("\r\n")
        parts = lines[0].split(" ")
        if len(parts) != 3:
            raise ValueError("bad request line")
        n = 0
        for line in lines[1:]:
            k, _, v = line.partition(":")
            if k.strip().lower() == "content-length":
                n = int(v.strip())
        body_end = end + 4 + n
        if body_end > len(data):
            break
        out.append((parts[0], parts[1], data[end + 4:body_end]))
        i = body_end
    return out, data[i:]`,
why:`This is the framing problem every HTTP/1.1 server solves: TCP delivers a stream, not messages, so the parser must use the blank line and Content-Length to find message boundaries and keep partial data for the next read.`,
w:["Split the data on blank lines.","Walk forward: find the header end, read Content-Length, take exactly that much body, repeat; keep the incomplete tail.",["find \\r\\n\\r\\n from position i","Content-Length (case-insensitive), default 0","stop if the body isn't all there","rest = data[i:]"],"Splitting on \\r\\n\\r\\n, which breaks when a body itself contains a blank line or runs into the next request."]});

P({id:"nh2",tp:"net",c:"web.html",t:"A tiny CSS selector engine",d:"H",pr:2,
p:`Write <code>select(html, selector)</code> that parses the HTML with <code>html.parser.HTMLParser</code> into a tree and returns the text content (all text inside, joined and stripped) of every element matching the selector, in document order. A selector is one or more <b>compound</b> parts separated by spaces (the descendant combinator). A compound part is an optional tag name followed by any number of <code>.class</code> and <code>#id</code> pieces, e.g. <code>nav</code>, <code>.item</code>, <code>a.active</code>, <code>li#top.big</code>. Elements can have several classes (<code>class="a b"</code>). Void elements (<code>br img input meta link hr</code>) have no end tag.`,
sig:"select(html, selector)",st:R`def select(html, selector):
    pass`,
setup:R`PAGE = ('<header><nav><a class="link active" href="/">Home</a> <a class="link" href="/shop">Shop</a></nav></header>'
        '<main><ul id="list"><li class="item">Tea<br></li><li class="item big" id="top">Cake <b>new</b></li></ul>'
        '<p class="item">Not in the list</p></main>')`,
cons:["The HTML is well formed apart from void elements","Selectors use only tag names, .class, #id and spaces"],
T:[["select(PAGE, 'nav a')","['Home', 'Shop']"],["select(PAGE, 'a.active')","['Home']"],["select(PAGE, '.item')","['Tea', 'Cake new', 'Not in the list']"],["select(PAGE, 'ul .item')","['Tea', 'Cake new']"],["select(PAGE, 'li#top.big b')","['new']"],["select(PAGE, 'main nav')","[]"],["select(PAGE, '#list.item')","[]"]],
h:["Build a tree first; then for each element, check its own compound part and look for the others among its ancestors."],
hz:["A descendant selector <code>A B</code> matches an element that matches <code>B</code> and has <i>some</i> ancestor matching <code>A</code>. A compound part is a set of conditions on one element: tag, every listed class, and id.","Build nodes with a tag, attributes, children and a parent pointer using a stack in the parser (don't push void elements). To test an element, match the last compound against it, then walk up the ancestors matching the remaining compounds from right to left; greedily taking the nearest matching ancestor for each one is enough.","Parse each compound with a regex into (tag, classes, id). <code>matches(node, comp)</code> checks all three. For each node in document order: if it matches the last compound, set <code>i</code> = second-to-last and walk <code>a = node.parent</code> upwards, decreasing <code>i</code> whenever <code>a</code> matches compound <code>i</code>; it matches if <code>i</code> drops below 0. Text content is a recursive join of text pieces."],
sol:R`import re
from html.parser import HTMLParser

VOID = {"br", "img", "input", "meta", "link", "hr"}

class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.kids = tag, attrs, parent, []

def build(html):
    root = Node("#root", {}, None)
    order = []
    class P(HTMLParser):
        def __init__(self):
            super().__init__()
            self.cur = root
        def handle_starttag(self, tag, attrs):
            n = Node(tag, dict(attrs), self.cur)
            self.cur.kids.append(n)
            order.append(n)
            if tag not in VOID:
                self.cur = n
        def handle_endtag(self, tag):
            node = self.cur
            while node is not root and node.tag != tag:
                node = node.parent
            if node is not root:
                self.cur = node.parent
        def handle_data(self, data):
            self.cur.kids.append(data)
    P().feed(html)
    return order

def text(n):
    return "".join(k if isinstance(k, str) else text(k) for k in n.kids)

def parse(comp):
    tag = re.match(r"[a-zA-Z][\w-]*", comp)
    return (tag.group(0).lower() if tag else None,
            set(re.findall(r"\.([\w-]+)", comp)),
            (re.findall(r"#([\w-]+)", comp) or [None])[0])

def matches(n, comp):
    tag, classes, ident = comp
    if tag and n.tag != tag:
        return False
    if not classes <= set((n.attrs.get("class") or "").split()):
        return False
    return ident is None or n.attrs.get("id") == ident

def select(html, selector):
    comps = [parse(c) for c in selector.split()]
    out = []
    for n in build(html):
        if not matches(n, comps[-1]):
            continue
        i, a = len(comps) - 2, n.parent
        while i >= 0 and a is not None and a.tag != "#root":
            if matches(a, comps[i]):
                i -= 1
            a = a.parent
        if i < 0:
            out.append(text(n).strip())
    return out`,
why:`Browsers match selectors right to left exactly like this: test the element against the last compound, then search its ancestors. That's also why a selector's last part (the "key selector") matters most for performance.`,
w:["Search the raw HTML with regular expressions.","Parse into a tree; match the last compound on the element, then the rest on its ancestors, right to left.",["stack-based tree building, voids not pushed","compound = (tag, classes, id)","greedy walk up the ancestors","text = recursive join, stripped"],"Requiring the compounds to match direct parents (the child combinator) instead of any ancestor."]});

P({id:"nh3",tp:"net",c:"web.css",t:"How big is the box?",d:"E",pr:1,
p:`Write <code>box(width, padding, border, margin, sizing)</code> for one horizontal dimension, returning a tuple <code>(content, border_box, margin_box)</code>: the content width, the visible width including padding and border, and the total space taken including margins. <code>padding</code>, <code>border</code> and <code>margin</code> are applied on both sides. <code>sizing</code> is <code>"content-box"</code> (width is the content) or <code>"border-box"</code> (width includes padding and border; content can't go below 0).`,
sig:"box(width, padding, border, margin, sizing)",st:R`def box(width, padding, border, margin, sizing):
    pass`,
cons:["All values are non-negative integers ≤ 10⁴"],
T:[["box(300, 20, 1, 10, 'content-box')","(300, 342, 362)"],["box(300, 20, 1, 10, 'border-box')","(258, 300, 320)"],["box(100, 0, 0, 0, 'border-box')","(100, 100, 100)"],["box(30, 20, 5, 0, 'border-box')","(0, 50, 50)"],["box(0, 8, 2, 4, 'content-box')","(0, 20, 28)"]],
h:["Padding and border are on both sides: multiply by 2."],
hz:["The box model: content, then padding, then border, then margin, each added on both sides. <code>box-sizing</code> decides whether <code>width</code> means the content or the border box.","For content-box, the content is the width and the border box adds 2 × (padding + border). For border-box, the border box is the width and the content is what's left after removing padding and border, unless padding and border alone are wider, in which case the box grows to fit them.","<code>edges = 2 * (padding + border)</code>. content-box: <code>content = width</code>. border-box: <code>content = max(0, width - edges)</code>. Then <code>border_box = content + edges</code> and <code>margin_box = border_box + 2 * margin</code>."],
sol:R`def box(width, padding, border, margin, sizing):
    edges = 2 * (padding + border)
    content = width if sizing == "content-box" else max(0, width - edges)
    border_box = content + edges
    return content, border_box, border_box + 2 * margin`,
why:`This is why most stylesheets start with <code>*, *::before, *::after { box-sizing: border-box }</code>: the number you write is the size you see.`,
w:["Assume width is always the visible size.","Compute the edges once; the sizing mode only decides where width applies.",["edges = 2 × (padding + border)","border-box content = max(0, width − edges)","margin box adds 2 × margin"],"Forgetting that padding and border count on both sides."]});

P({id:"nh4",tp:"net",c:"web.css",t:"Resolve em, rem and % font sizes",d:"H",pr:2,
p:`Write <code>font_sizes(chain)</code> for a chain of nested elements, starting with the root <code>html</code> element and going down one child at a time. Each entry is that element's <code>font-size</code> value: <code>"Npx"</code>, <code>"Nem"</code> (× the parent's computed size), <code>"N%"</code> (same, as a percentage), <code>"Nrem"</code> (× the <b>root element's computed</b> size) or <code>None</code> (not set: inherit the parent's size). For the root element, "the parent" is the browser default of 16px, and <code>rem</code> on the root itself also means 16px. Return the computed sizes in px, rounded to 2 decimals.`,
sig:"font_sizes(chain)",st:R`def font_sizes(chain):
    pass`,
cons:["1 ≤ len(chain) ≤ 100","Numbers are positive"],
T:[["font_sizes([None, '1.5em', '2rem', '50%'])","[16, 24.0, 32.0, 16.0]"],["font_sizes(['62.5%', '1.6rem', '2em'])","[10.0, 16.0, 32.0]"],["font_sizes(['20px', None, '0.5em', None, '3rem'])","[20.0, 20.0, 10.0, 10.0, 60.0]"],["font_sizes(['2rem'])","[32.0]"],["font_sizes(['1.2em', '1.2em', '1.2em'])","[19.2, 23.04, 27.65]"],["font_sizes([None])","[16]"]],
h:["Compute the root first: its size is what every rem below refers to."],
hz:["em and % are relative to the parent's <b>computed</b> size, so they compound down the tree. rem is relative to the root element's computed size, which can itself be changed (the old <code>62.5%</code> trick makes 1rem = 10px). Unset font-size is inherited.","Walk the chain keeping the parent's size (16 for the root's parent). For the first element, compute its size and remember it as the root size; units on the root resolve against 16. For every later element, rem uses the remembered root size, em and % use the parent size, px is absolute, and <code>None</code> copies the parent.","<code>parent = 16; root = None</code>. For each value: if None, size = parent; elif ends with rem, size = n × (root if root is not None else 16); elif em, n × parent; elif %, n / 100 × parent; else px. If root is None, set root = size. Append <code>round(size, 2)</code>, set parent = size."],
sol:R`def font_sizes(chain):
    parent, root, out = 16, None, []
    for v in chain:
        if v is None:
            size = parent
        elif v.endswith("rem"):
            size = float(v[:-3]) * (root if root is not None else 16)
        elif v.endswith("em"):
            size = float(v[:-2]) * parent
        elif v.endswith("%"):
            size = float(v[:-1]) / 100 * parent
        else:
            size = float(v[:-2])
        if root is None:
            root = size
        out.append(round(size, 2))
        parent = size
    return out`,
why:`Nested <code>em</code> sizes compound (1.2 × 1.2 × 1.2), which is why deep components drift in size; <code>rem</code> doesn't, but it follows whatever the root element is set to. Browsers do exactly this computation for every element.`,
w:["Treat rem as 16px always and em as relative to 16px.","One pass down the chain: em/% use the parent's computed size, rem uses the root's computed size.",["root's parent is 16px","remember the root's computed size","None inherits"],"Order of the checks: test \"rem\" before \"em\", because every rem value also ends with \"em\"."]});

P({id:"nh5",tp:"net",c:"web.js",t:"Call it only once (closures)",d:"E",pr:1,
p:`Write <code>once(fn)</code> returning a new function that calls <code>fn</code> with its arguments the first time it's called and returns the result; every later call returns that first result without calling <code>fn</code> again (like lodash's <code>once</code>, used for "initialise only once" code). Each function returned by <code>once</code> has its own memory.`,
sig:"once(fn)",st:R`def once(fn):
    pass`,
setup:R`CALLS = []
def init(name="db"):
    CALLS.append(name)
    return "connected to " + name

def three_calls():
    CALLS.clear()
    f = once(init)
    f()
    f()
    f()
    return len(CALLS)`,
T:[["(lambda f: (f('a'), f('b'), f()))(once(init))","('connected to a', 'connected to a', 'connected to a')"],["three_calls()","1"],["(lambda f, g: (f('x'), g('y')))(once(init), once(init))","('connected to x', 'connected to y')"],["once(lambda: None)()","None"],["(lambda f: (f(), f()))(once(lambda: [1]))","([1], [1])"]],
h:["The returned function needs to remember two things: whether it has run, and what it returned."],
hz:["A closure keeps the variables of the function that created it alive. Each call to <code>once</code> creates fresh variables, so each returned function has its own memory.","Store a flag and a result in <code>once</code>'s scope. The inner function checks the flag: on the first call it runs <code>fn</code>, saves the result and sets the flag. Use a separate flag rather than testing the result, because <code>fn</code> may legitimately return <code>None</code>.","In <code>once</code>: <code>done = False; result = None</code>. Define <code>wrapper(*args, **kwargs)</code> with <code>nonlocal done, result</code>; if not done, set result = fn(...) and done = True; return result. Return wrapper."],
sol:R`def once(fn):
    done, result = False, None
    def wrapper(*args, **kwargs):
        nonlocal done, result
        if not done:
            result = fn(*args, **kwargs)
            done = True
        return result
    return wrapper`,
why:`Closures are how JavaScript (and Python) keep private state without classes: event handlers, memoisation, rate limiters and module patterns all work this way.`,
w:["Use a global variable to remember the call.","Keep the flag and result in the enclosing scope; nonlocal lets the inner function update them.",["done flag and result in once's scope","nonlocal in the wrapper","separate flag so None results still count"],"Testing 'if result is None' as the flag, so a function that returns None runs every time."]});

P({id:"nh6",tp:"net",c:"web.js",t:"Build a promise with a microtask queue",d:"H",pr:2,
p:`Implement a tiny promise and its microtask queue. <code>MiniPromise()</code> starts pending. <code>p.resolve(value)</code> fulfils it (later calls are ignored); if <code>value</code> is itself a <code>MiniPromise</code>, <code>p</code> instead adopts it (fulfils when that one does, with its value). <code>p.then(fn)</code> returns a new promise <code>q</code>; once <code>p</code> is fulfilled, a microtask is queued that calls <code>fn(value)</code> and resolves <code>q</code> with the result. Callbacks never run synchronously, even if <code>p</code> is already fulfilled: they're appended to a module-level queue, and <code>run_microtasks()</code> runs queued jobs in order (including jobs added while running) until the queue is empty.`,
sig:"MiniPromise / run_microtasks()",st:R`class MiniPromise:
    pass

def run_microtasks():
    pass`,
setup:R`def demo_chain():
    log = []
    p = MiniPromise()
    p.then(lambda v: log.append(("a", v)) or v + 1).then(lambda v: log.append(("b", v)))
    log.append("sync")
    p.resolve(1)
    log.append("after resolve")
    run_microtasks()
    return log

def demo_late():
    log = []
    p = MiniPromise()
    p.resolve("x")
    p.resolve("ignored")
    p.then(lambda v: log.append(v))
    log.append("then called")
    run_microtasks()
    return log

def demo_adopt():
    log = []
    inner, outer = MiniPromise(), MiniPromise()
    outer.then(lambda v: log.append("outer " + v))
    outer.resolve(inner)
    run_microtasks()
    log.append("inner pending")
    inner.resolve("done")
    run_microtasks()
    return log

def demo_interleave():
    log = []
    a, b = MiniPromise(), MiniPromise()
    a.then(lambda v: log.append("a1")).then(lambda v: log.append("a2"))
    b.then(lambda v: log.append("b1")).then(lambda v: log.append("b2"))
    a.resolve(0)
    b.resolve(0)
    run_microtasks()
    return log

def demo_return_promise():
    log = []
    later = MiniPromise()
    p = MiniPromise()
    p.then(lambda v: later).then(lambda v: log.append(v))
    p.resolve(1)
    run_microtasks()
    log.append("waiting")
    later.resolve("from later")
    run_microtasks()
    return log`,
T:[["demo_chain()","[\"sync\", \"after resolve\", (\"a\", 1), (\"b\", 2)]"],["demo_late()","['then called', 'x']"],["demo_adopt()","['inner pending', 'outer done']"],["demo_interleave()","['a1', 'b1', 'a2', 'b2']"],["demo_return_promise()","['waiting', 'from later']"]],
h:["Keep a list of callbacks while pending; on fulfil, queue one job per callback."],
hz:["A promise is a small state machine: pending, then fulfilled with a value exactly once. Reactions (<code>then</code> callbacks) always run later, as microtasks, in the order they were registered. A <code>then</code> returns a new promise, which is how chains work; resolving with a promise means \"follow that one\".","Give each promise a state, a value and a list of waiting reactions. <code>then(fn)</code> creates <code>q</code> and a job <i>call fn with my value, then resolve q with the result</i>: queue it now if already fulfilled, else store it. <code>resolve</code> ignores repeat calls; if given a MiniPromise, it calls <code>value.then(self._fulfil)</code> instead of fulfilling. Fulfilling queues every stored job.","Module-level <code>QUEUE = deque()</code>. Fields: <code>done</code>, <code>locked</code>, <code>value</code>, <code>waiting</code>. <code>resolve(v)</code>: return if locked; lock; if v is a MiniPromise, <code>v.then(self._fulfil)</code>, else <code>self._fulfil(v)</code>. <code>_fulfil(v)</code>: set value and done, push every waiting job onto QUEUE. <code>then(fn)</code>: make q, define job = <code>lambda: q.resolve(fn(self.value))</code>, queue or store it, return q. <code>run_microtasks</code>: while QUEUE: popleft()()."],
sol:R`from collections import deque

QUEUE = deque()

class MiniPromise:
    def __init__(self):
        self.done, self.locked, self.value, self.waiting = False, False, None, []

    def resolve(self, value):
        if self.locked:
            return
        self.locked = True
        if isinstance(value, MiniPromise):
            value.then(self._fulfil)
        else:
            self._fulfil(value)

    def _fulfil(self, value):
        self.value, self.done = value, True
        for job in self.waiting:
            QUEUE.append(job)
        self.waiting = []

    def then(self, fn):
        q = MiniPromise()
        job = lambda: q.resolve(fn(self.value))
        if self.done:
            QUEUE.append(job)
        else:
            self.waiting.append(job)
        return q

def run_microtasks():
    while QUEUE:
        QUEUE.popleft()()`,
why:`This is the core of the Promises/A+ spec (without rejection): one-shot settlement, reactions queued as microtasks in registration order, and adoption of returned promises. The interleaving test shows why two chains advance one step each, alternately.`,
w:["Call the then callbacks directly inside resolve.","Store reactions while pending; on fulfil, queue them; then returns a new promise resolved by the callback's result.",["state + value + waiting list","resolve: lock once; adopt a MiniPromise via then","then: queue now or store","run_microtasks drains a shared deque"],"Running callbacks synchronously when the promise is already fulfilled, which breaks the 'always async' guarantee (the late test)."]});

P({id:"nh7",tp:"net",c:"web.dom",t:"Which scripts block the parser?",d:"E",pr:1,
p:`Each script tag is given as a dict of its attributes, e.g. <code>{"src": "app.js", "defer": True}</code>. Write <code>script_timing(attrs)</code> returning <code>"blocks parsing"</code>, <code>"after parsing"</code> or <code>"when downloaded"</code>: <code>async</code> wins over everything (runs as soon as it arrives); otherwise <code>defer</code> or <code>type="module"</code> runs after parsing; inline scripts (no <code>src</code>) ignore <code>defer</code> and block, unless they're modules; any other script blocks the parser. Then write <code>blocking(scripts)</code> returning the <code>src</code> (or <code>"inline"</code>) of every parser-blocking script, in order.`,
sig:"script_timing(attrs) / blocking(scripts)",st:R`def script_timing(attrs):
    pass

def blocking(scripts):
    pass`,
cons:["Up to 100 scripts"],
T:[["script_timing({'src': 'a.js'})","'blocks parsing'"],["script_timing({'src': 'a.js', 'defer': True})","'after parsing'"],["script_timing({'src': 'a.js', 'async': True, 'defer': True})","'when downloaded'"],["script_timing({'defer': True})","'blocks parsing'"],["script_timing({'type': 'module'})","'after parsing'"],["blocking([{'src': 'analytics.js', 'async': True}, {'src': 'jquery.js'}, {}, {'src': 'app.js', 'defer': True}])","['jquery.js', 'inline']"]],
h:["Check the attributes in priority order: async, then module/defer, then default."],
hz:["Classic scripts stop the HTML parser because they might call <code>document.write</code>. <code>defer</code> delays them until parsing finishes; <code>async</code> runs them whenever they arrive. Modules are deferred by default. <code>defer</code> means nothing without <code>src</code>.","Test conditions from the most specific: async (with a src, or on a module) first; then module; then defer with a src; everything else blocks. <code>blocking</code> just filters with that function.","<code>script_timing</code>: if async and (src or module) → \"when downloaded\"; if module → \"after parsing\"; if defer and src → \"after parsing\"; else \"blocks parsing\". <code>blocking</code>: <code>[s.get(\"src\", \"inline\") for s in scripts if script_timing(s) == \"blocks parsing\"]</code>."],
sol:R`def script_timing(attrs):
    src = "src" in attrs
    module = attrs.get("type") == "module"
    if attrs.get("async") and (src or module):
        return "when downloaded"
    if module:
        return "after parsing"
    if attrs.get("defer") and src:
        return "after parsing"
    return "blocks parsing"

def blocking(scripts):
    return [s.get("src", "inline") for s in scripts if script_timing(s) == "blocks parsing"]`,
why:`Parser-blocking scripts in the head delay everything after them, which hurts first paint and LCP. Auditing for them is one of the first steps of any web performance review.`,
w:["Assume every script downloads in the background.","Classify by attribute priority: async, module, defer-with-src, else blocking.",["async needs src (or a module)","modules defer by default","inline defer is ignored"],"Treating an inline script with defer as deferred."]});

P({id:"nh8",tp:"net",c:"web.dom",t:"Block layout with collapsing margins",d:"H",pr:2,
p:`Lay out block boxes vertically, as normal flow does. A node is a dict: <code>name</code>, <code>mt</code> and <code>mb</code> (top and bottom margins), and either <code>h</code> (a fixed content height) or <code>kids</code> (child nodes, stacked inside it); <code>"hidden": True</code> means <code>display: none</code>. Write <code>layout(nodes)</code> for the list of top-level siblings and return a dict <code>name → y</code> (the top of each visible box, page top = 0), covering nested boxes too. Rules: the first top-level box starts at its own <code>mt</code>; between two adjacent visible siblings the gap is <code>max(previous mb, next mt)</code> (margins collapse); hidden boxes take no space and are left out. Assume every parent has padding, so children's margins stay inside it: a parent's height is its first visible child's <code>mt</code> + the stacked children with collapsed gaps + the last visible child's <code>mb</code> (0 with no visible children).`,
sig:"layout(nodes)",st:R`def layout(nodes):
    pass`,
setup:R`def B(name, mt=0, mb=0, h=None, kids=None, hidden=False):
    d = {"name": name, "mt": mt, "mb": mb}
    if kids is not None:
        d["kids"] = kids
    else:
        d["h"] = h or 0
    if hidden:
        d["hidden"] = True
    return d`,
cons:["Up to 1,000 nodes in total","Margins and heights are non-negative integers"],
T:[["layout([B('a', 10, 20, 50), B('b', 30, 0, 40)])","{'a': 10, 'b': 90}"],["layout([B('a', 0, 20, 10), B('x', 50, 50, 99, hidden=True), B('b', 5, 0, 10)])","{'a': 0, 'b': 30}"],["layout([B('box', 10, 10, kids=[B('c1', 5, 15, 20), B('c2', 25, 5, 30)]), B('after', 20, 0, 5)])","{'box': 10, 'c1': 15, 'c2': 60, 'after': 115}"],["layout([])","{}"],["layout([B('empty', 8, 8, kids=[]), B('n', 0, 0, 1)])","{'empty': 8, 'n': 16}"],["layout([B('p', 0, 0, kids=[B('q', 4, 4, kids=[B('r', 2, 2, 10)])])])","{'p': 0, 'q': 4, 'r': 6}"]],
h:["Write a helper that lays out a list of siblings starting at some y and returns where the content ends."],
hz:["In normal flow, block boxes stack vertically. Adjacent vertical margins between siblings collapse to the larger one rather than adding. <code>display: none</code> boxes don't exist for layout. A box's height comes from its content when it has children.","Use one recursive helper for a list of siblings: it skips hidden ones, places each box at <code>y + gap</code> (the first gap is the box's own <code>mt</code>, later gaps are <code>max(prev mb, mt)</code>), recurses into children starting at the box's top to get its height, and returns the bottom of the content plus the last box's <code>mb</code>.","<code>place(nodes, y, out)</code>: <code>prev = None</code>; for each visible node: <code>y += node.mt if prev is None else max(prev.mb, node.mt)</code>; record <code>out[name] = y</code>; height = <code>h</code> or <code>place(kids, y, out) - y</code>; <code>y += height</code>; prev = node. Return <code>y + (prev.mb if prev else 0)</code>. <code>layout</code> calls <code>place(nodes, 0, out)</code> and returns out."],
sol:R`def layout(nodes):
    out = {}

    def place(siblings, y):
        prev = None
        for n in siblings:
            if n.get("hidden"):
                continue
            y += n["mt"] if prev is None else max(prev["mb"], n["mt"])
            out[n["name"]] = y
            if "kids" in n:
                height = place(n["kids"], y) - y
            else:
                height = n["h"]
            y += height
            prev = n
        return y + (prev["mb"] if prev else 0)

    place(nodes, 0)
    return out`,
why:`This is the heart of the block formatting context in browsers' layout engines. Margin collapsing is the most common "why is this gap the wrong size?" question in CSS, and display:none boxes really do vanish from layout.`,
w:["Add every margin to the running total.","Recursive sibling layout: first gap is mt, later gaps collapse to max(mb, mt), parents size to their content.",["skip hidden boxes","gap = max(prev mb, mt)","parent height = children's extent incl. first mt and last mb","record y before descending"],"Adding mb + mt between siblings instead of taking the larger one."]});

// ---------- 3-level hints and constraints for the lessons' older problems ----------
PX("wb1",{cons:["The URL is well formed and uses http or https","No user:password@ part"],hz:[
"A URL has a fixed shape: <code>scheme://host[:port]/path?query#fragment</code>. Each separator appears at most once in a known order, so <code>str.partition</code> can peel the pieces off one at a time.",
"Peel from the end inwards: the fragment comes after the first <code>#</code>, the query after the first <code>?</code> of what remains, then the scheme before <code>://</code>. What's left is host[:port] and an optional path after the first <code>/</code>. Missing pieces get defaults: port from the scheme (80 or 443), path <code>/</code>.",
"Partition on <code>#</code>, then <code>?</code>, then <code>://</code>, then <code>/</code> (put the slash back on the path, or use <code>/</code>), then <code>:</code> for the port. Build the query dict by splitting on <code>&amp;</code> and partitioning each part on <code>=</code> (missing value → <code>\"\"</code>). Return the six fields."]});
PX("wb2",{hz:[
"HTTP/1.1 messages are text: a start line, header lines, an empty line, then the body, all with <code>\\r\\n</code> line endings. <code>Content-Length</code> is the body size in bytes.",
"To build: put the request line and the Host header first, then the caller's headers in order, then Content-Length only if there is a body (measured after encoding), join with <code>\\r\\n</code>, and finish the head with an extra blank line. To parse: split once on the blank line, take the code from the status line, and lowercase header names.",
"<code>build_request</code>: list of lines → <code>\"\\r\\n\".join(lines) + \"\\r\\n\\r\\n\" + body</code>. <code>parse_response</code>: <code>head, _, body = raw.partition(\"\\r\\n\\r\\n\")</code>; <code>lines = head.split(\"\\r\\n\")</code>; status = int of the second word of line 0; headers from <code>partition(\":\")</code> with stripped, lowercased names. Return <code>(status, headers, body)</code>."]});
PX("wb3",{cons:["len(html) ≤ 10⁵","Tag names are letters and digits"],hz:[
"Proper nesting is a stack problem: the most recently opened tag must be the first one closed. Void elements (<code>br</code>, <code>img</code>, …) never open anything. A regex like <code>&lt;(/?)([a-zA-Z0-9]+)[^&gt;]*&gt;</code> finds tags with their attributes.",
"Walk the tags in order: push opening tags, and for a closing tag check it matches the top of the stack. A closing tag that doesn't match (or meets an empty stack) is the first problem. If the walk finishes with tags still open, the innermost one (top of the stack) is the problem.",
"Lowercase each name; skip voids; push on open; on close, pop if <code>stack[-1] == name</code>, else return <code>\"unexpected &lt;/name&gt;\"</code>. After the loop return <code>\"unclosed &lt;top&gt;\"</code> if the stack is non-empty, else <code>\"ok\"</code>."]});
PX("wb4",{hz:[
"Five characters are special in HTML: <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>\"</code> and <code>'</code>. Escaping replaces each with an entity so the browser shows it as text.",
"Order matters: replace <code>&amp;</code> first, otherwise the <code>&amp;</code> inside the entities you just inserted would be escaped again (<code>&amp;lt;</code> → <code>&amp;amp;lt;</code>). <code>render_list</code> escapes each item before wrapping it in <code>&lt;li&gt;</code>.",
"Loop over the pairs (&amp; first, then &lt;, &gt;, \", ') calling <code>s.replace</code>. <code>render_list</code>: <code>\"&lt;ul&gt;\" + \"\".join(\"&lt;li&gt;\" + escape_html(i) + \"&lt;/li&gt;\" for i in items) + \"&lt;/ul&gt;\"</code>."]});
PX("wb5",{cons:["Selectors are simple: no :not(), :is() or nesting"],hz:[
"Specificity is a triple (ids, classes, elements): <code>#id</code> counts in the first column; <code>.class</code>, <code>[attr]</code> and <code>:pseudo-class</code> in the second; element names and <code>::pseudo-elements</code> in the third. The cascade compares importance, then specificity, then source order.",
"Tokenise the selector with one regex that recognises each kind of token (ids, classes, attribute brackets, <code>::</code> before <code>:</code>, element names), then count by the token's first character. Python tuples compare column by column, so a key of <code>(important, specificity, index)</code> orders rules exactly like the cascade.",
"<code>re.findall(r\"#[\\w-]+|\\.[\\w-]+|\\[[^\\]]*\\]|::[\\w-]+|:[\\w-]+|[a-zA-Z][\\w-]*\", sel)</code>; count ids (<code>#</code>), classes (<code>.</code>, <code>[</code>, single <code>:</code>) and elements (the rest). <code>winner</code>: the index with the max key <code>(rules[i][2], specificity(rules[i][0]), i)</code>; return its value."]});
PX("wb6",{cons:["1 ≤ len(items) ≤ 100","Sizes in pixels"],hz:[
"Flexbox first places items at their <code>flex-basis</code>. Positive free space is handed out in proportion to <code>flex-grow</code>; negative free space (overflow) is taken away in proportion to <code>flex-shrink × basis</code>, so big items shrink more.",
"Compute <code>free = container − sum(bases)</code>. If it's ≥ 0, each item gets <code>free × grow / total_grow</code> extra (nothing if total grow is 0). If it's negative, weight each item by <code>shrink × basis</code> and subtract its share of the overflow.",
"Branch on the sign of free. Grow: <code>b + free * g / total</code>. Shrink: <code>weights = [s * b ...]</code>, then <code>b + free * w / total</code> (free is negative). Guard a zero total, round to 1 decimal."]});
PX("wb7",{hz:[
"JavaScript's event loop: run the script to completion; then drain the microtask queue completely (promise callbacks, including ones queued while draining); then take one macrotask (timer) and repeat the drain.",
"Write a small interpreter for statements: <code>log</code> appends, <code>timeout</code> enqueues its body as a macrotask, <code>promise</code> enqueues its body as a microtask. The schedule is then: run main, drain, and while there are macrotasks: run one, drain.",
"Use two deques. <code>run(stmts)</code> dispatches on the kind. <code>drain()</code>: <code>while micro: run(micro.popleft())</code>. Main flow: <code>run(program); drain(); while macro: run(macro.popleft()); drain()</code>. Return the log."]});
PX("wb8",{cons:["times is sorted ascending","0 ≤ len(times) ≤ 10⁵"],hz:[
"Debounce waits for a pause: it fires <code>wait</code> ms after the <i>last</i> trigger in a burst. Throttle fires at most once per <code>wait</code> ms, on the leading edge.",
"For debounce, a trigger ends its burst if it's the last one or the next trigger is at least <code>wait</code> later; each burst end fires at <code>t + wait</code>. For throttle, keep the time of the last run and accept a trigger only if at least <code>wait</code> has passed since then.",
"debounce: for each index i, if it's the last or <code>times[i+1] - t &gt;= wait</code>, append <code>t + wait</code>. throttle: append t if the output is empty or <code>t - out[-1] &gt;= wait</code>."]});
PX("wb9",{cons:["Keys are unique within each list"],hz:[
"Keyed diffing matches items by key, not by position: a key that disappears is removed, a new key is inserted, a key whose content changed is updated, and surviving keys may need reordering.",
"Turn both lists into dicts for lookups. Removes come from walking the old list; inserts and updates from walking the new list with indexes. For order, compare the sequence of surviving keys as they appear in old with their order in new.",
"<code>old_d, new_d = dict(old), dict(new)</code>; removes for old keys not in new_d; for <code>i, (k, text)</code> in new: insert if k not in old_d, update if the text differs. <code>before</code> = old keys still in new, <code>after</code> = new keys that were in old; if they differ append <code>(\"order\", after)</code>."]});
PX("wb10",{hz:[
"DOM events bubble: after the target's handlers run, the event moves to its parent, then the grandparent, up to the root. <code>stopPropagation()</code> lets the current node's other handlers finish but stops the climb.",
"Walk from the target using the parent map until you reach <code>None</code>. At each node, run all its handlers in order and remember whether any of them stopped propagation; if so, stop after this node.",
"<code>node = target</code>; while node is not None: <code>stop = False</code>; for each (name, stops): append name, <code>stop = stop or stops</code>; if stop, break; <code>node = parent[node]</code>. Return the names."]});

P({id:"xh6",tp:"net",c:"web.react",t:"State, effects and keys (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A to-do app the React way, in Python. <code>reducer(state, action)</code> returns a <b>new</b> state for <code>"add"</code> and <code>"toggle"</code> actions and the <b>same</b> object for anything else. <code>App(state)</code> is a pure component returning a tree <code>(tag, props, children)</code>; list items get <code>key</code> = the to-do's id. <code>Store.dispatch(action)</code> re-renders only when the reducer returned a different object (reference check, like React). <code>effect_runs(prev_deps, deps)</code> says whether a <code>useEffect</code> runs: always on the first render (<code>prev_deps</code> is <code>None</code>), always when there's no dependency list (<code>deps</code> is <code>None</code>), otherwise only if the dependencies changed. Fill the blanks.`,
sig:"reducer(state, action) / App(state) / Store / effect_runs(prev_deps, deps)",
st:R`def reducer(state, action):
    if action["type"] == "add":
        todo = {"id": action["id"], "text": action["text"], "done": False}
        return {___, "todos": state["todos"] + [todo]}
    if action["type"] == "toggle":
        todos = [dict(t, done=not t["done"]) if t["id"] == action["id"] else t for t in state["todos"]]
        return {**state, "todos": todos}
    return state

def App(state):
    items = [("li", {"key": t[___]}, t["text"]) for t in state["todos"]]
    left = sum(1 for t in state["todos"] if not t["done"])
    return ("div", {}, [("h1", {}, str(left) + " left"), ("ul", {}, items)])

class Store:
    def __init__(self, state):
        self.state, self.renders = state, 0
        self.view = self.render()

    def render(self):
        self.renders += 1
        return App(self.state)

    def dispatch(self, action):
        new = reducer(self.state, action)
        if new ___ self.state:
            self.state = new
            self.view = self.render()

def effect_runs(prev_deps, deps):
    return prev_deps is None or deps is None or prev_deps ___ deps`,
setup:R`START = {"todos": [], "filter": "all"}`,
T:[["reducer(START, {'type': 'add', 'id': 1, 'text': 'milk'})","{'todos': [{'id': 1, 'text': 'milk', 'done': False}], 'filter': 'all'}"],["(lambda s: (s, START))(reducer(START, {'type': 'add', 'id': 1, 'text': 'milk'}))[1]","{'todos': [], 'filter': 'all'}"],["reducer(START, {'type': 'unknown'}) is START","True"],["(lambda st: (st.dispatch({'type': 'add', 'id': 7, 'text': 'tea'}), st.dispatch({'type': 'nope'}), st.dispatch({'type': 'toggle', 'id': 7}), st.renders, st.view))(Store(START))[3:]","(3, ('div', {}, [('h1', {}, '0 left'), ('ul', {}, [('li', {'key': 7}, 'tea')])]))"],["App({'todos': [{'id': 3, 'text': 'a', 'done': True}, {'id': 4, 'text': 'b', 'done': False}]})","('div', {}, [('h1', {}, '1 left'), ('ul', {}, [('li', {'key': 3}, 'a'), ('li', {'key': 4}, 'b')])])"],["[effect_runs(None, ['u1']), effect_runs(['u1'], ['u1']), effect_runs(['u1'], ['u2']), effect_runs([], None)]","[True, False, True, True]"]],
h:["Copy the old state's other fields into the new dict.","The key should be a stable id, not the text or the position.","Re-render only when the object is a different one."],
hz:["React state is immutable: an update builds a new object and leaves the old one untouched. React decides what changed by reference, and matches list items by a stable key. An effect runs on mount, when there's no dependency list, or when a dependency changed.","The add branch must copy the existing fields (<code>filter</code>) into the new dict and replace <code>todos</code> with a new list. Keys come from the data's id. <code>dispatch</code> compares identities, not contents. <code>effect_runs</code> compares the two dependency lists by value.","Blanks: <code>**state</code>, <code>\"id\"</code>, <code>is not</code>, <code>!=</code>."],
sol:R`def reducer(state, action):
    if action["type"] == "add":
        todo = {"id": action["id"], "text": action["text"], "done": False}
        return {**state, "todos": state["todos"] + [todo]}
    if action["type"] == "toggle":
        todos = [dict(t, done=not t["done"]) if t["id"] == action["id"] else t for t in state["todos"]]
        return {**state, "todos": todos}
    return state

def App(state):
    items = [("li", {"key": t["id"]}, t["text"]) for t in state["todos"]]
    left = sum(1 for t in state["todos"] if not t["done"])
    return ("div", {}, [("h1", {}, str(left) + " left"), ("ul", {}, items)])

class Store:
    def __init__(self, state):
        self.state, self.renders = state, 0
        self.view = self.render()

    def render(self):
        self.renders += 1
        return App(self.state)

    def dispatch(self, action):
        new = reducer(self.state, action)
        if new is not self.state:
            self.state = new
            self.view = self.render()

def effect_runs(prev_deps, deps):
    return prev_deps is None or deps is None or prev_deps != deps`,
why:`This is the shape of every React (and Redux) app: pure components, immutable updates, re-render on a new reference, stable keys for lists and dependency-driven effects.`,
w:["Mutate state['todos'] and call render every time.","Return new objects for real changes and the same object otherwise; render on identity change.",["{**state, 'todos': new_list}","key = todo id","new is not self.state","prev_deps != deps"],"Comparing states with == in dispatch, which hides accidental mutations and costs a deep comparison."]});

P({id:"xh7",tp:"net",c:"web.ssr",t:"When does the user see the page? (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>timeline(strategy, rtt, render, data, js, run)</code> models one page load (all in ms) and returns <code>(first_content, interactive)</code>. <b>CSR</b>: the HTML arrives after one round trip, then the JavaScript downloads and runs, then it fetches the data, and only then is anything shown; it's interactive at the same moment. <b>SSR</b>: the server fetches data and renders before the HTML arrives; it becomes interactive after the JavaScript downloads and hydrates. <b>SSG</b>: pre-built HTML arrives after one round trip; then download and hydrate. <code>choose(per_user, changes_often)</code> picks a strategy: per-user pages → <code>"SSR"</code>; shared pages that change often → <code>"ISR"</code>; otherwise <code>"SSG"</code>. Fill the blanks.`,
sig:"timeline(strategy, rtt=100, render=150, data=150, js=300, run=200) / choose(per_user, changes_often)",
st:R`def timeline(strategy, rtt=100, render=150, data=150, js=300, run=200):
    if strategy == "CSR":
        t = rtt + js + run + ___
        return t, t
    if strategy == "SSR":
        html = rtt + data + ___
        return html, html + js + ___
    if strategy == "SSG":
        return rtt, rtt + js + run
    raise ValueError(strategy)

def choose(per_user, changes_often):
    if per_user:
        return "SSR"
    if changes_often:
        return ___
    return "SSG"`,
T:[["timeline('CSR')","(750, 750)"],["timeline('SSR')","(400, 900)"],["timeline('SSG')","(100, 600)"],["timeline('SSR', rtt=50, render=20, data=30, js=100, run=50)","(100, 250)"],["timeline('CSR', js=1000)","(1450, 1450)"],["[choose(True, True), choose(False, True), choose(False, False)]","['SSR', 'ISR', 'SSG']"]],
h:["CSR can only show content once it has the data.","SSR's server work happens before the HTML arrives; hydration needs the JS to run."],
hz:["Each strategy moves work to a different place: CSR does everything in the browser after the page arrives, SSR does data fetching and rendering on the server before responding, SSG did it at build time. Hydration (download + run JS) is what makes server HTML interactive.","For CSR, add the data fetch after the script has run. For SSR, the HTML is ready after the round trip plus the server's data fetch and render; interactivity adds both download and execution of the JavaScript. Pages shared by everyone but changing often are the ISR case.","Blanks: <code>data</code>, <code>render</code>, <code>run</code>, <code>\"ISR\"</code>."],
sol:R`def timeline(strategy, rtt=100, render=150, data=150, js=300, run=200):
    if strategy == "CSR":
        t = rtt + js + run + data
        return t, t
    if strategy == "SSR":
        html = rtt + data + render
        return html, html + js + run
    if strategy == "SSG":
        return rtt, rtt + js + run
    raise ValueError(strategy)

def choose(per_user, changes_often):
    if per_user:
        return "SSR"
    if changes_often:
        return "ISR"
    return "SSG"`,
why:`The numbers show the real trade-off: SSR and SSG show content far earlier than CSR, but interactivity still waits for JavaScript, which is why shipping less JavaScript matters for every strategy.`,
w:["Assume server rendering makes everything faster.","Add up the steps in the order each strategy performs them.",["CSR: rtt + js + run + data","SSR: rtt + data + render, then + js + run","shared & changing → ISR"],"Forgetting that hydration happens after the HTML arrives, so SSR's interactive time includes the HTML time."]});

P({id:"xh8",tp:"net",c:"web.rest",t:"Fix the to-do API's status codes",d:"E",pr:1,kind:"bug",
p:`<code>TodoAPI.handle(method, path, body=None)</code> serves a REST resource and returns <code>(status, body)</code>: <code>GET /todos</code> → 200 and the list; <code>POST /todos</code> with a <code>title</code> → <b>201</b> and the new to-do (ids 1, 2, 3…), or 422 if the title is missing or empty; <code>GET /todos/{id}</code> → 200 and the to-do, or 404; <code>DELETE /todos/{id}</code> → <b>204 with body <code>None</code></b>, or 404; any other method on a known path → 405. There are three bugs.`,
sig:"TodoAPI().handle(method, path, body=None)",
st:R`class TodoAPI:
    def __init__(self):
        self.todos, self.next_id = {}, 1

    def handle(self, method, path, body=None):
        parts = path.strip("/").split("/")
        if parts[0] != "todos" or len(parts) > 2:
            return 404, {"error": "not found"}
        if len(parts) == 1:
            if method == "GET":
                return 200, list(self.todos.values())
            if method == "POST":
                if not (body or {}).get("title"):
                    return 422, {"error": "title is required"}
                todo = {"id": self.next_id, "title": body["title"]}
                self.todos[self.next_id] = todo
                self.next_id += 1
                return 200, todo
            return 405, {"error": "method not allowed"}
        todo_id = int(parts[1])
        if method == "GET":
            return 200, self.todos.get(todo_id)
        if method == "DELETE":
            if todo_id not in self.todos:
                return 404, {"error": "not found"}
            del self.todos[todo_id]
            return 200, {"deleted": todo_id}
        return 405, {"error": "method not allowed"}`,
T:[["TodoAPI().handle('POST', '/todos', {'title': 'milk'})","(201, {'id': 1, 'title': 'milk'})"],["TodoAPI().handle('POST', '/todos', {'title': ''})[0]","422"],["(lambda a: (a.handle('POST', '/todos', {'title': 'x'}), a.handle('GET', '/todos/1')))(TodoAPI())[1]","(200, {'id': 1, 'title': 'x'})"],["TodoAPI().handle('GET', '/todos/9')[0]","404"],["(lambda a: (a.handle('POST', '/todos', {'title': 'x'}), a.handle('DELETE', '/todos/1'), a.handle('DELETE', '/todos/1')))(TodoAPI())[1:]","((204, None), (404, {'error': 'not found'}))"],["TodoAPI().handle('PUT', '/todos')[0]","405"],["(lambda a: (a.handle('POST', '/todos', {'title': 'a'}), a.handle('POST', '/todos', {'title': 'b'}), a.handle('GET', '/todos')))(TodoAPI())[2]","(200, [{'id': 1, 'title': 'a'}, {'id': 2, 'title': 'b'}])"]],
h:["What status means \"created\"?","What should GET return for an id that doesn't exist?","A successful DELETE often has no body at all."],
hz:["Status codes are part of the API contract: 201 for a created resource, 404 for a resource that doesn't exist, 204 for success with no body.","Look at the three success paths and the missing-resource path. Creating returns the generic 200; fetching an unknown id returns 200 with <code>None</code> instead of saying it's not there; deleting returns a body with 200.","Return <code>201, todo</code> from POST; in GET, return <code>404, {\"error\": \"not found\"}</code> when the id isn't in <code>self.todos</code>; return <code>204, None</code> after deleting."],
sol:R`class TodoAPI:
    def __init__(self):
        self.todos, self.next_id = {}, 1

    def handle(self, method, path, body=None):
        parts = path.strip("/").split("/")
        if parts[0] != "todos" or len(parts) > 2:
            return 404, {"error": "not found"}
        if len(parts) == 1:
            if method == "GET":
                return 200, list(self.todos.values())
            if method == "POST":
                if not (body or {}).get("title"):
                    return 422, {"error": "title is required"}
                todo = {"id": self.next_id, "title": body["title"]}
                self.todos[self.next_id] = todo
                self.next_id += 1
                return 201, todo
            return 405, {"error": "method not allowed"}
        todo_id = int(parts[1])
        if method == "GET":
            if todo_id not in self.todos:
                return 404, {"error": "not found"}
            return 200, self.todos[todo_id]
        if method == "DELETE":
            if todo_id not in self.todos:
                return 404, {"error": "not found"}
            del self.todos[todo_id]
            return 204, None
        return 405, {"error": "method not allowed"}`,
why:`Clients, caches, retries and monitoring all branch on the status code, so "200 with an error in the body" or "200 for everything" quietly breaks them. Getting the codes right is most of what makes an API feel RESTful.`,
w:["Return 200 whenever nothing crashed.","Pick the code for each outcome: 201 created, 204 no content, 404 missing, 405 wrong method, 422 invalid.",["POST → 201","GET of a missing id → 404","DELETE → 204, None"],"Returning (200, None) for a missing resource, so clients can't tell 'not found' from 'found but empty'."]});

P({id:"xh9",tp:"net",c:"web.fastapi",t:"Type hints into validation, like FastAPI (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A miniature FastAPI. <code>App.get(path)</code> is a decorator that registers a handler. <code>App.call(path, query)</code> finds the handler and builds its arguments from the query dict (all values are strings) using <code>inspect.signature</code>: each parameter is converted with its type hint (<code>int</code>, <code>float</code>, <code>str</code>, or <code>bool</code>, where only "true"/"1" and "false"/"0" are accepted); a missing parameter uses its default, or is an error if it has none. It returns <code>(200, result)</code>, <code>(404, None)</code> for an unknown path, or <code>(422, errors)</code> with a list of <code>(name, "missing")</code> / <code>(name, "invalid")</code> in parameter order. Fill the blanks.`,
sig:"App().get(path) / App().call(path, query)",
st:R`import inspect

def convert(text, typ):
    if typ is bool:
        if text.lower() in ("true", "1"):
            return True
        if text.lower() in ("false", "0"):
            return False
        raise ValueError(text)
    return typ(text)

class App:
    def __init__(self):
        self.routes = {}

    def get(self, path):
        def register(fn):
            self.routes[path] = fn
            return ___
        return register

    def call(self, path, query):
        fn = self.routes.get(path)
        if fn is None:
            return 404, None
        kwargs, errors = {}, []
        for name, param in inspect.signature(fn).___.items():
            if name not in query:
                if param.default is inspect.Parameter.empty:
                    errors.append((name, "missing"))
                else:
                    kwargs[name] = param.___
                continue
            try:
                kwargs[name] = convert(query[name], param.___)
            except ValueError:
                errors.append((name, "invalid"))
        if errors:
            return 422, errors
        return 200, fn(**kwargs)`,
setup:R`app = App()

@app.get("/items")
def list_items(category: str, limit: int = 10, in_stock: bool = False, max_price: float = 100.0):
    return [category, limit, in_stock, max_price]`,
T:[["app.call('/items', {'category': 'tea'})","(200, ['tea', 10, False, 100.0])"],["app.call('/items', {'category': 'tea', 'limit': '3', 'in_stock': 'true', 'max_price': '9.5'})","(200, ['tea', 3, True, 9.5])"],["app.call('/items', {'limit': 'lots'})","(422, [('category', 'missing'), ('limit', 'invalid')])"],["app.call('/items', {'category': 'x', 'in_stock': 'yes please'})","(422, [('in_stock', 'invalid')])"],["app.call('/nope', {})","(404, None)"],["list_items('a')","['a', 10, False, 100.0]"]],
h:["A decorator must give back a function, or the name becomes None.","A signature object has a mapping of parameters; each parameter has a default and an annotation."],
hz:["FastAPI reads your function's signature: each parameter's name, type hint (annotation) and default decide where the value comes from, how it's converted and whether it's required. Decorators that register a function must still return it.","<code>register</code> should hand the function back unchanged so the module still has it. <code>inspect.signature(fn)</code> exposes an ordered mapping of name → Parameter; a missing optional parameter takes its default, and conversion uses its annotation.","Blanks: <code>fn</code>, <code>parameters</code>, <code>default</code>, <code>annotation</code>."],
sol:R`import inspect

def convert(text, typ):
    if typ is bool:
        if text.lower() in ("true", "1"):
            return True
        if text.lower() in ("false", "0"):
            return False
        raise ValueError(text)
    return typ(text)

class App:
    def __init__(self):
        self.routes = {}

    def get(self, path):
        def register(fn):
            self.routes[path] = fn
            return fn
        return register

    def call(self, path, query):
        fn = self.routes.get(path)
        if fn is None:
            return 404, None
        kwargs, errors = {}, []
        for name, param in inspect.signature(fn).parameters.items():
            if name not in query:
                if param.default is inspect.Parameter.empty:
                    errors.append((name, "missing"))
                else:
                    kwargs[name] = param.default
                continue
            try:
                kwargs[name] = convert(query[name], param.annotation)
            except ValueError:
                errors.append((name, "invalid"))
        if errors:
            return 422, errors
        return 200, fn(**kwargs)`,
why:`This is the trick behind FastAPI (and Typer): the function signature is the specification. Validation, defaults and error reporting all come from type hints you'd write anyway.`,
w:["Parse each query parameter by hand in every handler.","Read the signature once; convert by annotation, fall back to defaults, collect all errors.",["register returns fn","signature(fn).parameters","param.default for missing optional values","convert with param.annotation"],"Stopping at the first error instead of reporting every invalid field at once."]});

P({id:"xh10",tp:"net",c:"web.auth",t:"Fix the session login",d:"E",pr:1,kind:"bug",
p:`A session-based login. <code>login(user, password, now)</code> checks the password and, if it's right, creates a session that expires one hour later and returns the <code>Set-Cookie</code> value <code>"session=&lt;id&gt;; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600"</code> (or <code>None</code> for a wrong password). <code>current_user(cookie, now)</code> reads the <code>session</code> value from a <code>Cookie</code> header like <code>"theme=dark; session=abc"</code> and returns the user while the session is valid (<code>now</code> before its expiry); expired sessions are deleted. <code>logout(cookie)</code> must <b>end the session on the server</b> and return a cookie that clears it. There are three bugs.`,
sig:"login(user, password, now) / current_user(cookie, now) / logout(cookie)",
st:R`import hashlib, hmac, secrets

SALT = b"demo-salt"
USERS = {"ann": hashlib.sha256(SALT + b"correct horse").hexdigest()}
SESSIONS = {}

def login(user, password, now):
    stored = USERS.get(user)
    given = hashlib.sha256(SALT + password.encode()).hexdigest()
    if stored is None or not hmac.compare_digest(stored, given):
        return None
    sid = secrets.token_urlsafe(32)
    SESSIONS[sid] = (user, now + 3600)
    return "session=" + sid + "; Secure; SameSite=Lax; Path=/; Max-Age=3600"

def session_id(cookie):
    for part in cookie.split(";"):
        name, _, value = part.strip().partition("=")
        if name == "session":
            return value
    return None

def current_user(cookie, now):
    sid = session_id(cookie)
    rec = SESSIONS.get(sid)
    if rec is None:
        return None
    user, expires = rec
    if now < expires:
        del SESSIONS[sid]
        return None
    return user

def logout(cookie):
    return "session=; Max-Age=0; Path=/"`,
setup:R`def sid_of(set_cookie):
    return set_cookie.split(";")[0].split("=", 1)[1]`,
T:[["login('ann', 'wrong', 0)","None"],["'HttpOnly' in login('ann', 'correct horse', 0)","True"],["(lambda c: current_user('theme=dark; session=' + sid_of(c), 100))(login('ann', 'correct horse', 0))","'ann'"],["(lambda c: current_user('session=' + sid_of(c), 3600))(login('ann', 'correct horse', 0))","None"],["(lambda c: (logout('session=' + sid_of(c)), current_user('session=' + sid_of(c), 10))[1])(login('ann', 'correct horse', 0))","None"],["(lambda a, b: sid_of(a) != sid_of(b) and len(sid_of(a)) >= 40)(login('ann', 'correct horse', 0), login('ann', 'correct horse', 0))","True"],["current_user('session=nope', 0)","None"]],
h:["Which cookie attribute stops JavaScript from reading the cookie?","Check the direction of the expiry comparison.","Clearing the browser's cookie doesn't end the session on the server."],
hz:["A session cookie should be <code>HttpOnly</code>, <code>Secure</code> and <code>SameSite</code>. A session is valid only while the current time is before its expiry. Logging out means deleting the server-side record; the browser's copy of the id could have been stolen.","The cookie string is missing one attribute. <code>current_user</code> deletes sessions that are still valid and accepts expired ones, because the comparison is reversed. <code>logout</code> only sends a clearing cookie, so the old id keeps working.","Add <code>HttpOnly; </code> to the cookie, change the test to <code>if now &gt;= expires</code>, and in <code>logout</code> do <code>SESSIONS.pop(session_id(cookie), None)</code> before returning the clearing cookie."],
sol:R`import hashlib, hmac, secrets

SALT = b"demo-salt"
USERS = {"ann": hashlib.sha256(SALT + b"correct horse").hexdigest()}
SESSIONS = {}

def login(user, password, now):
    stored = USERS.get(user)
    given = hashlib.sha256(SALT + password.encode()).hexdigest()
    if stored is None or not hmac.compare_digest(stored, given):
        return None
    sid = secrets.token_urlsafe(32)
    SESSIONS[sid] = (user, now + 3600)
    return "session=" + sid + "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600"

def session_id(cookie):
    for part in cookie.split(";"):
        name, _, value = part.strip().partition("=")
        if name == "session":
            return value
    return None

def current_user(cookie, now):
    sid = session_id(cookie)
    rec = SESSIONS.get(sid)
    if rec is None:
        return None
    user, expires = rec
    if now >= expires:
        del SESSIONS[sid]
        return None
    return user

def logout(cookie):
    SESSIONS.pop(session_id(cookie), None)
    return "session=; Max-Age=0; Path=/"`,
why:`Server-side sessions are easy to revoke only if logout actually deletes them. HttpOnly keeps the id away from injected scripts, and expiry checks bound how long a stolen id is useful. (Real password storage uses a slow hash; see the passwords lesson.)`,
w:["Treat logout as a browser-side action.","Random id → server record with expiry; strict cookie flags; delete the record on logout.",["add HttpOnly","now >= expires means expired","SESSIONS.pop on logout"],"Thinking that a Max-Age=0 cookie logs the user out everywhere: anyone holding the old id can still use it."]});

P({id:"xh11",tp:"net",c:"web.oauth",t:"The client side of OAuth with PKCE (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The steps an OAuth client performs. <code>make_challenge(verifier)</code> returns the S256 PKCE challenge: base64url of the SHA-256 of the verifier, with the <code>=</code> padding removed. <code>authorize_url(base, client_id, redirect_uri, scopes, state, challenge)</code> builds the URL the user is sent to, with query parameters in this order: <code>response_type=code</code>, <code>client_id</code>, <code>redirect_uri</code>, <code>scope</code> (the scopes joined by spaces), <code>state</code>, <code>code_challenge</code>, <code>code_challenge_method=S256</code>, encoded with <code>urlencode</code>. <code>read_callback(url, expected_state)</code> returns the <code>code</code> from the redirect back, raising <code>ValueError("state mismatch")</code> if the state differs and <code>ValueError(error)</code> if the URL carries an <code>error</code> parameter. Fill the blanks.`,
sig:"make_challenge(verifier) / authorize_url(...) / read_callback(url, expected_state)",
st:R`import base64, hashlib
from urllib.parse import urlencode, urlsplit, parse_qs

def make_challenge(verifier):
    digest = hashlib.___(verifier.encode()).digest()
    return base64.urlsafe_b64encode(digest).___(b"=").decode()

def authorize_url(base, client_id, redirect_uri, scopes, state, challenge):
    params = {"response_type": "code", "client_id": client_id, "redirect_uri": redirect_uri,
              "scope": ___.join(scopes), "state": state,
              "code_challenge": challenge, "code_challenge_method": "S256"}
    return base + "?" + urlencode(params)

def read_callback(url, expected_state):
    q = {k: v[0] for k, v in parse_qs(urlsplit(url).query).items()}
    if "error" in q:
        raise ValueError(q["error"])
    if q.get("state") ___ expected_state:
        raise ValueError("state mismatch")
    return q["code"]`,
setup:R`def err(f):
    try:
        f()
    except ValueError as e:
        return str(e)
    return "no error"`,
T:[["make_challenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')","'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'"],["authorize_url('https://auth.example/authorize', 'app1', 'https://app.example/cb', ['openid', 'photos.read'], 'st1', 'CH')","'https://auth.example/authorize?response_type=code&client_id=app1&redirect_uri=https%3A%2F%2Fapp.example%2Fcb&scope=openid+photos.read&state=st1&code_challenge=CH&code_challenge_method=S256'"],["read_callback('https://app.example/cb?code=abc&state=st1', 'st1')","'abc'"],["err(lambda: read_callback('https://app.example/cb?code=abc&state=evil', 'st1'))","'state mismatch'"],["err(lambda: read_callback('https://app.example/cb?error=access_denied&state=st1', 'st1'))","'access_denied'"],["err(lambda: read_callback('https://app.example/cb?code=abc', 'st1'))","'state mismatch'"]],
h:["S256 means SHA-256.","base64url output ends in = padding that PKCE drops.","OAuth scopes are separated by spaces."],
hz:["PKCE's S256 method hashes the verifier with SHA-256 and encodes it as unpadded base64url. OAuth scope values are one space-separated string. The <code>state</code> returned on the callback must equal the one you generated.","Use the hashlib function for SHA-256 and the bytes method that removes trailing characters. Join the scope list with a space. Compare the returned state for inequality and treat a missing state as a mismatch.","Blanks: <code>sha256</code>, <code>rstrip</code>, <code>\" \"</code>, <code>!=</code>."],
sol:R`import base64, hashlib
from urllib.parse import urlencode, urlsplit, parse_qs

def make_challenge(verifier):
    digest = hashlib.sha256(verifier.encode()).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b"=").decode()

def authorize_url(base, client_id, redirect_uri, scopes, state, challenge):
    params = {"response_type": "code", "client_id": client_id, "redirect_uri": redirect_uri,
              "scope": " ".join(scopes), "state": state,
              "code_challenge": challenge, "code_challenge_method": "S256"}
    return base + "?" + urlencode(params)

def read_callback(url, expected_state):
    q = {k: v[0] for k, v in parse_qs(urlsplit(url).query).items()}
    if "error" in q:
        raise ValueError(q["error"])
    if q.get("state") != expected_state:
        raise ValueError("state mismatch")
    return q["code"]`,
why:`These three functions are the security-relevant half of an OAuth login on the client: a PKCE challenge so a stolen code is useless, a correctly encoded authorize URL, and a state check that blocks login CSRF.`,
w:["Paste the parameters into the URL by hand and trust the callback.","Hash the verifier for PKCE, urlencode the request, and verify state before using the code.",["hashlib.sha256 + rstrip(b'=')","' '.join(scopes)","state != expected → reject","error parameter → raise"],"Skipping the check when state is missing from the callback."]});

// ---------- new ladder problems ----------
P({id:"nh9",tp:"net",c:"web.react",t:"How many DOM moves does a keyed update need?",d:"H",pr:2,
p:`A list re-renders from <code>old</code> keys to <code>new</code> keys (each list has unique keys). Keys only in <code>old</code> are removed, keys only in <code>new</code> are inserted, and the surviving keys may need to move. The fewest moves keeps the largest set of survivors that are already in the right relative order and moves all the others. Write <code>list_patch(old, new)</code> returning <code>(removed, inserted, moved)</code> counts. It must be fast for 10⁵ keys.`,
sig:"list_patch(old, new)",st:R`def list_patch(old, new):
    pass`,
cons:["0 ≤ len(old), len(new) ≤ 10⁵","Keys are unique within each list"],
T:[["list_patch(['a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd'])","(0, 0, 0)"],["list_patch(['a', 'b', 'c', 'd'], ['d', 'a', 'b', 'c'])","(0, 0, 1)"],["list_patch(['a', 'b', 'c', 'd', 'e'], ['e', 'd', 'c', 'b', 'a'])","(0, 0, 4)"],["list_patch(['a', 'b', 'c'], ['c', 'x', 'a'])","(1, 1, 1)"],["list_patch([], ['a', 'b'])","(0, 2, 0)"],["list_patch(list(range(100000)), list(range(1, 100000)) + [0])","(0, 0, 1)"]],
h:["Write each survivor's old position in new order; the items that can stay are an increasing subsequence."],
hz:["Survivors that keep their relative order can stay put; everything else must move. In terms of positions, that's the longest increasing subsequence (LIS), the same idea Vue and Inferno use in their keyed diff.","Map each old key to its index. Walk <code>new</code>; for each key that also existed in old, record its old index. The longest increasing run (not necessarily contiguous) of those indexes is the set that can stay; moves = survivors − LIS length. Use the O(n log n) patience method with <code>bisect</code>.","<code>pos = {k: i for i, k in enumerate(old)}</code>; <code>seq = [pos[k] for k in new if k in pos]</code>; removed = len(old) − len(seq); inserted = len(new) − len(seq). LIS: <code>tails = []</code>; for x in seq: <code>j = bisect_left(tails, x)</code>; append or replace. moved = len(seq) − len(tails)."],
sol:R`from bisect import bisect_left

def list_patch(old, new):
    pos = {k: i for i, k in enumerate(old)}
    seq = [pos[k] for k in new if k in pos]
    tails = []
    for x in seq:
        j = bisect_left(tails, x)
        if j == len(tails):
            tails.append(x)
        else:
            tails[j] = x
    return len(old) - len(seq), len(new) - len(seq), len(seq) - len(tails)`,
why:`Moving one item to the front shouldn't cost a move per item; finding the longest already-ordered run is what makes keyed list updates cheap, and it only works because keys identify items across renders.`,
w:["Count every survivor whose index changed.","Survivors' old indexes in new order; the LIS stays, the rest move.",["old index map","sequence of old positions in new order","patience LIS with bisect","moves = survivors − LIS"],"Counting index changes: moving one item to the front shifts every other index and gives n−1 instead of 1."]});

P({id:"nh10",tp:"net",c:"web.ssr",t:"Choose a rendering strategy",d:"E",pr:1,
p:`Write <code>strategy(page)</code> for a page described by booleans <code>per_user</code> (content differs per logged-in user), <code>needs_seo</code> (must be indexed by search engines) and <code>changes</code>, one of <code>"never"</code>, <code>"hourly"</code> or <code>"always"</code> (changes on every request). Rules, in order: per-user pages behind a login with no SEO need → <code>"CSR"</code>; per-user pages that need SEO, or content that changes on every request → <code>"SSR"</code>; shared content that changes hourly → <code>"ISR"</code>; otherwise <code>"SSG"</code>. Then <code>plan(pages)</code> takes a dict name → page and returns a dict strategy → sorted list of page names (only strategies that are used).`,
sig:"strategy(page) / plan(pages)",st:R`def strategy(page):
    pass

def plan(pages):
    pass`,
setup:R`def pg(per_user=False, needs_seo=False, changes="never"):
    return {"per_user": per_user, "needs_seo": needs_seo, "changes": changes}`,
T:[["strategy(pg(per_user=True))","'CSR'"],["strategy(pg(per_user=True, needs_seo=True))","'SSR'"],["strategy(pg(needs_seo=True, changes='always'))","'SSR'"],["strategy(pg(needs_seo=True, changes='hourly'))","'ISR'"],["strategy(pg(needs_seo=True))","'SSG'"],["plan({'home': pg(needs_seo=True, changes='hourly'), 'about': pg(needs_seo=True), 'dashboard': pg(per_user=True), 'search': pg(needs_seo=True, changes='always'), 'blog': pg(needs_seo=True)})","{'SSG': ['about', 'blog'], 'CSR': ['dashboard'], 'ISR': ['home'], 'SSR': ['search']}"]],
h:["Apply the rules top to bottom and return at the first match."],
hz:["Each strategy fits a combination of who sees the page (everyone or one user), whether search engines must see the content, and how fresh it must be.","Check per-user first: without SEO it's a client-rendered app page; with SEO it must be rendered per request. Then freshness for shared pages: per-request changes need SSR, hourly changes suit ISR, and stable content is pre-built. <code>plan</code> groups names by the result.","<code>strategy</code>: if per_user → \"SSR\" if needs_seo else \"CSR\"; if changes == \"always\" → \"SSR\"; if \"hourly\" → \"ISR\"; else \"SSG\". <code>plan</code>: for each name in sorted order, append to <code>out.setdefault(strategy(page), [])</code>."],
sol:R`def strategy(page):
    if page["per_user"]:
        return "SSR" if page["needs_seo"] else "CSR"
    if page["changes"] == "always":
        return "SSR"
    if page["changes"] == "hourly":
        return "ISR"
    return "SSG"

def plan(pages):
    out = {}
    for name in sorted(pages):
        out.setdefault(strategy(pages[name]), []).append(name)
    return out`,
why:`Real sites mix strategies page by page; interviewers want to hear the reasoning (audience, SEO, freshness), not one strategy for everything.`,
w:["Use one strategy for the whole site.","Decide per page: who sees it, does SEO matter, how fresh must it be.",["per-user: CSR, or SSR if SEO","always-fresh shared: SSR","hourly: ISR; else SSG"],"Sending every SEO page to SSR, even content that could be pre-built."]});

P({id:"nh11",tp:"net",c:"web.ssr",t:"How much JavaScript does the page ship?",d:"H",pr:2,
p:`A page is a tree of component nodes <code>(name, interactive, children)</code>, and <code>sizes</code> maps each component name to the KB of JavaScript its code needs. A component's code is shipped at most once, however many times it's used. Write <code>shipped(tree, sizes, mode)</code> returning <code>(kb, islands)</code>. With <code>mode="hydrate-all"</code> (classic SSR), the code of every component in the tree ships and there is 1 island (the whole page) if the tree is non-empty. With <code>mode="islands"</code>, only components inside an interactive node's subtree ship (the interactive node itself and all its descendants), and <code>islands</code> is the number of interactive nodes that have no interactive ancestor.`,
sig:"shipped(tree, sizes, mode)",st:R`def shipped(tree, sizes, mode):
    pass`,
setup:R`SIZES = {"Page": 5, "Header": 3, "Nav": 4, "Article": 6, "Markdown": 40, "Like": 2, "Icon": 1, "Comments": 25, "Footer": 2}
PAGE = ("Page", False, [
    ("Header", False, [("Nav", False, [("Icon", False, [])])]),
    ("Article", False, [("Markdown", False, []), ("Like", True, [("Icon", False, [])])]),
    ("Comments", True, [("Like", True, [("Icon", False, [])])]),
    ("Footer", False, [])])`,
cons:["Up to 10⁴ nodes","Every component in the tree is in sizes"],
T:[["shipped(PAGE, SIZES, 'hydrate-all')","(88, 1)"],["shipped(PAGE, SIZES, 'islands')","(28, 2)"],["shipped(('A', False, [('B', False, [])]), {'A': 1, 'B': 2}, 'islands')","(0, 0)"],["shipped(('A', True, [('B', False, [])]), {'A': 1, 'B': 2}, 'islands')","(3, 1)"],["shipped(('Root', False, [('X', True, []), ('X', True, []), ('Y', False, [('X', True, [])])]), {'Root': 9, 'X': 4, 'Y': 1}, 'islands')","(4, 3)"]],
h:["Walk the tree carrying a flag: am I inside an interactive subtree already?"],
hz:["Hydration needs the code of every component that will run in the browser. In an islands architecture, only interactive components and whatever they render need code; the static rest stays HTML. Code is bundled per component, so count each component once.","Do one recursive walk with a flag <code>inside</code>. A node ships if the mode is hydrate-all or it is inside an interactive subtree (including the interactive node itself). A node starts a new island when it's interactive and <code>inside</code> was false. Collect shipped names in a set.","<code>walk(node, inside)</code>: <code>name, inter, kids = node</code>; <code>now = inside or inter</code>; if inter and not inside: islands += 1; if mode == \"hydrate-all\" or now: add name to the set; recurse into kids with <code>now</code>. kb = sum of sizes over the set. For hydrate-all, islands = 1."],
sol:R`def shipped(tree, sizes, mode):
    names, islands = set(), 0

    def walk(node, inside):
        nonlocal islands
        name, inter, kids = node
        now = inside or inter
        if inter and not inside:
            islands += 1
        if mode == "hydrate-all" or now:
            names.add(name)
        for k in kids:
            walk(k, now)

    walk(tree, False)
    kb = sum(sizes[n] for n in names)
    return kb, (1 if mode == "hydrate-all" else islands)`,
why:`On content-heavy pages, the big components (here a Markdown renderer) are usually static. Hydrating only the islands cut the shipped JavaScript from 88 KB to 28 KB in this example, which is the whole pitch of Astro-style islands and React Server Components.`,
w:["Sum the sizes of every node, duplicates included.","One walk with an 'inside interactive' flag; ship each component once.",["now = inside or interactive","new island when interactive and not inside","set of names; sum sizes once"],"Counting a component's size once per use instead of once per bundle."]});

P({id:"nh12",tp:"net",c:"web.rest",t:"Cursor pagination over a changing feed",d:"H",pr:2,
p:`A feed lists posts newest first: by <code>created</code> descending, and for equal times by <code>id</code> descending. Write <code>page(posts, limit, cursor=None)</code> returning <code>(ids, next_cursor)</code>: the ids of the next <code>limit</code> posts after the cursor (from the start if the cursor is <code>None</code>), and a cursor for the following page, or <code>None</code> if there are no more posts. A cursor is the <code>(created, id)</code> pair of the last post returned, and it must stay correct when posts are inserted or deleted between calls: never repeat or skip a post that existed when the first page was read.`,
sig:"page(posts, limit, cursor=None)",st:R`def page(posts, limit, cursor=None):
    pass`,
setup:R`def P(i, t):
    return {"id": i, "created": t}

FEED = [P(1, 100), P(2, 105), P(3, 105), P(4, 110), P(5, 120), P(6, 130)]

def scroll_with_insert():
    feed = list(FEED)
    first, cur = page(feed, 2)
    feed.append(P(7, 140))
    feed = [p for p in feed if p["id"] != 3]
    second, cur = page(feed, 2, cur)
    third, cur = page(feed, 2, cur)
    return first, second, third, cur`,
cons:["0 ≤ len(posts) ≤ 10⁵","ids are unique","1 ≤ limit ≤ 100"],
T:[["page(FEED, 2)","([6, 5], (120, 5))"],["page(FEED, 3, (120, 5))","([4, 3, 2], (105, 2))"],["page(FEED, 10, (105, 2))","([1], None)"],["page(FEED, 6)","([6, 5, 4, 3, 2, 1], None)"],["page([], 5)","([], None)"],["scroll_with_insert()","([6, 5], [4, 2], [1], None)"]],
h:["Sort by the pair (created, id) descending; the cursor is a pair you compare against."],
hz:["Cursor (keyset) pagination remembers <i>where you are</i> in the sort order instead of <i>how many</i> items you've seen. Ties in the sort key must be broken by a unique field so the order is total.","Sort the posts by <code>(created, id)</code> descending. The next page is the posts whose pair is strictly smaller than the cursor pair (tuples compare element by element), taking <code>limit</code> of them. New posts sort before the cursor and deleted ones simply vanish, so nothing shifts.","<code>order = sorted(posts, key=lambda p: (p[\"created\"], p[\"id\"]), reverse=True)</code>; if cursor, keep those with <code>(created, id) &lt; cursor</code>. <code>chunk = rest[:limit]</code>; next cursor = the last pair of chunk if <code>len(rest) &gt; limit</code>, else None. Return the ids and the cursor."],
sol:R`def page(posts, limit, cursor=None):
    order = sorted(posts, key=lambda p: (p["created"], p["id"]), reverse=True)
    if cursor is not None:
        order = [p for p in order if (p["created"], p["id"]) < tuple(cursor)]
    chunk = order[:limit]
    more = len(order) > limit
    nxt = (chunk[-1]["created"], chunk[-1]["id"]) if chunk and more else None
    return [p["id"] for p in chunk], nxt`,
why:`This is how feeds at scale paginate: <code>WHERE (created, id) &lt; (:c, :i) ORDER BY created DESC, id DESC LIMIT n</code> uses an index and stays stable under inserts, where OFFSET gets slower and shows duplicates.`,
w:["Use page numbers and slice by offset.","Sort by a unique composite key; each page is 'strictly after the cursor'.",["sort by (created, id) desc","filter pair < cursor","cursor = last pair if more remain"],"Sorting by created alone: posts with the same timestamp can be repeated or skipped at a page boundary."]});

P({id:"nh13",tp:"net",c:"web.fastapi",t:"Convert query strings with type hints",d:"E",pr:1,
p:`Query parameters always arrive as text. Write <code>coerce(text, typ)</code> converting it to <code>int</code>, <code>float</code>, <code>str</code> or <code>bool</code> (for bool accept "true", "1", "yes", "on" and "false", "0", "no", "off", in any case), raising <code>ValueError</code> if it can't. Then <code>parse_query(spec, query)</code>: <code>spec</code> maps a parameter name to <code>(type, default)</code>, where a default of <code>REQUIRED</code> means there is none. Return <code>(values, errors)</code>: <code>values</code> holds converted values (or defaults) for valid parameters; <code>errors</code> lists <code>(name, "missing")</code> or <code>(name, "invalid")</code> in spec order.`,
sig:"coerce(text, typ) / parse_query(spec, query)",st:R`REQUIRED = object()

def coerce(text, typ):
    pass

def parse_query(spec, query):
    pass`,
setup:R`SPEC = {"q": (str, REQUIRED), "page": (int, 1), "exact": (bool, False), "min_price": (float, 0.0)}`,
T:[["[coerce('42', int), coerce('2.5', float), coerce('Yes', bool), coerce('OFF', bool), coerce('hi', str)]","[42, 2.5, True, False, 'hi']"],["parse_query(SPEC, {'q': 'tea'})","({'q': 'tea', 'page': 1, 'exact': False, 'min_price': 0.0}, [])"],["parse_query(SPEC, {'q': 'tea', 'page': '3', 'exact': 'true', 'min_price': '9.99'})","({'q': 'tea', 'page': 3, 'exact': True, 'min_price': 9.99}, [])"],["parse_query(SPEC, {'page': 'two', 'exact': 'maybe'})","({'min_price': 0.0}, [('q', 'missing'), ('page', 'invalid'), ('exact', 'invalid')])"],["parse_query({}, {'extra': '1'})","({}, [])"]],
h:["bool('false') is True in Python, so booleans need their own parsing."],
hz:["Type hints tell a framework how to turn text into values; anything that can't be converted is a client error (422), and parameters without defaults are required. Python's <code>bool()</code> of any non-empty string is True, so booleans need a word list.","<code>coerce</code>: handle bool with two sets of accepted words, otherwise call the type on the text (int() and float() already raise ValueError for bad input). <code>parse_query</code>: walk the spec in order; a missing name either takes its default or records \"missing\"; a present name is coerced, recording \"invalid\" on ValueError.","bool: <code>t = text.lower()</code>; True if in the yes-set, False if in the no-set, else raise. Others: <code>return typ(text)</code>. parse: for name, (typ, default): if name not in query → append missing if default is REQUIRED else values[name] = default; else try values[name] = coerce(...) except ValueError → invalid."],
sol:R`REQUIRED = object()

def coerce(text, typ):
    if typ is bool:
        t = text.lower()
        if t in ("true", "1", "yes", "on"):
            return True
        if t in ("false", "0", "no", "off"):
            return False
        raise ValueError(text)
    return typ(text)

def parse_query(spec, query):
    values, errors = {}, []
    for name, (typ, default) in spec.items():
        if name not in query:
            if default is REQUIRED:
                errors.append((name, "missing"))
            else:
                values[name] = default
            continue
        try:
            values[name] = coerce(query[name], typ)
        except ValueError:
            errors.append((name, "invalid"))
    return values, errors`,
why:`This is what happens before a FastAPI endpoint runs: convert each parameter by its hint, fill defaults, and report every problem at once as a 422.`,
w:["Use bool(text) and int(text) and let crashes become 500s.","Convert by type with a word list for bools; collect missing and invalid errors in order.",["bool word lists","typ(text) for the rest","REQUIRED sentinel vs default","catch ValueError → invalid"],"Using bool(text), which turns 'false' into True."]});

P({id:"nh14",tp:"net",c:"web.fastapi",t:"async def, def, and a blocked event loop",d:"H",pr:2,
p:`Several requests arrive at time 0, in list order. Each is <code>(cpu, io)</code>: seconds of Python work, then seconds of waiting on I/O. Write <code>finish_times(requests, mode, pool=40)</code> returning when each request finishes. <code>"async"</code>: the endpoint awaits its I/O; one event loop runs the CPU parts one at a time in arrival order, and I/O waits overlap freely, so a request finishes at (the time its CPU part ends) + its io. <code>"blocking"</code>: an <code>async def</code> endpoint that blocks on I/O; the loop is stuck for cpu + io of each request, one after another. <code>"threads"</code>: a <code>def</code> endpoint run in a thread pool of size <code>pool</code>; each request takes the thread that frees up first (in arrival order) and holds it for cpu + io (ignore the GIL). Round results to 3 decimals.`,
sig:"finish_times(requests, mode, pool=40)",st:R`def finish_times(requests, mode, pool=40):
    pass`,
cons:["0 ≤ len(requests) ≤ 10⁵","1 ≤ pool ≤ 1000","Times are non-negative"],
T:[["finish_times([(0, 1), (0, 1), (0, 1)], 'async')","[1, 1, 1]"],["finish_times([(0, 1), (0, 1), (0, 1)], 'blocking')","[1, 2, 3]"],["finish_times([(0.1, 1), (0.1, 1), (0.1, 1)], 'async')","[1.1, 1.2, 1.3]"],["finish_times([(0, 1)] * 5, 'threads', pool=2)","[1, 1, 2, 2, 3]"],["finish_times([(0.5, 0), (0.5, 0)], 'async')","[0.5, 1.0]"],["finish_times([(0, 3), (0, 1), (0, 1), (0, 1)], 'threads', pool=2)","[3, 1, 2, 3]"],["finish_times([], 'async')","[]"]],
h:["async: keep a running total of CPU time. threads: a min-heap of when each thread becomes free."],
hz:["An event loop runs Python code on one thread, switching tasks only at <code>await</code>. Waiting on I/O with <code>await</code> lets other requests run; a blocking call holds the loop. A thread pool runs <code>def</code> endpoints in parallel up to its size, queuing the rest.","async: the CPU parts form a queue on the single loop, so request i's CPU ends at the sum of the CPU parts up to and including it; then its I/O runs concurrently with everything. blocking: everything is sequential. threads: each request starts when the earliest thread is free and occupies it for cpu + io.","async: <code>clock += cpu; out.append(round(clock + io, 3))</code>. blocking: <code>clock += cpu + io; out.append(round(clock, 3))</code>. threads: <code>free = [0] * min(pool, len(requests))</code> as a heap; for each request <code>start = heappop(free)</code>, <code>end = start + cpu + io</code>, push end, append round(end, 3)."],
sol:R`import heapq

def finish_times(requests, mode, pool=40):
    out, clock = [], 0
    if mode == "async":
        for cpu, io in requests:
            clock += cpu
            out.append(round(clock + io, 3))
    elif mode == "blocking":
        for cpu, io in requests:
            clock += cpu + io
            out.append(round(clock, 3))
    else:
        free = [0] * min(pool, len(requests))
        heapq.heapify(free)
        for cpu, io in requests:
            start = heapq.heappop(free)
            end = start + cpu + io
            heapq.heappush(free, end)
            out.append(round(end, 3))
    return out`,
why:`This is the reason for FastAPI's rule of thumb: async def only if everything inside awaits; otherwise plain def. Async shines when requests mostly wait; CPU work still serialises on the loop, and one blocking call makes every request wait in line.`,
w:["Assume async is always faster.","Model the loop as one CPU queue with overlapping I/O; blocking as fully serial; threads as a pool of workers.",["async: cumulative cpu + own io","blocking: cumulative cpu + io","threads: heap of free times"],"Letting CPU parts overlap in async mode: the event loop runs only one piece of Python at a time."]});

P({id:"nh15",tp:"net",c:"web.auth",t:"Read a JWT's claims (no key needed)",d:"E",pr:1,
p:`A JWT is three base64url parts (no padding) joined by dots: header, payload, signature. Write <code>claims(token)</code> returning the payload as a dict (raise <code>ValueError</code> if the token doesn't have exactly three parts), and <code>seconds_left(token, now)</code> returning how many seconds remain before its <code>exp</code> claim (negative if expired, <code>None</code> if there is no <code>exp</code>). No key is needed for either: the point is that anyone holding a token can read it.`,
sig:"claims(token) / seconds_left(token, now)",st:R`def claims(token):
    pass

def seconds_left(token, now):
    pass`,
setup:R`import base64 as _b, json as _j
def mk(payload):
    enc = lambda d: _b.urlsafe_b64encode(_j.dumps(d, separators=(",", ":")).encode()).rstrip(b"=").decode()
    return enc({"alg": "HS256", "typ": "JWT"}) + "." + enc(payload) + ".c2lnbmF0dXJl"

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["claims(mk({'sub': 'u42', 'role': 'admin'}))","{'sub': 'u42', 'role': 'admin'}"],["claims(mk({'name': 'Zoë', 'n': 1}))","{'name': 'Zoë', 'n': 1}"],["seconds_left(mk({'sub': 'a', 'exp': 1000}), 400)","600"],["seconds_left(mk({'sub': 'a', 'exp': 1000}), 1300)","-300"],["seconds_left(mk({'sub': 'a'}), 0)","None"],["err(lambda: claims('only.two'))","'ValueError'"]],
h:["base64url decoding needs the padding put back: add '=' until the length is a multiple of 4."],
hz:["A JWT's header and payload are JSON encoded with base64url and no <code>=</code> padding. Decoding needs no key; only <i>verifying</i> the signature does.","Split on dots and check there are three parts. Take the middle part, restore the padding (<code>-len(s) % 4</code> equals signs), decode with <code>urlsafe_b64decode</code>, then parse the JSON. For the time left, read <code>exp</code> and subtract <code>now</code>.","<code>parts = token.split(\".\")</code>; raise unless 3; <code>s = parts[1]</code>; <code>json.loads(base64.urlsafe_b64decode(s + \"=\" * (-len(s) % 4)))</code>. <code>seconds_left</code>: <code>exp = claims(token).get(\"exp\")</code>; return None if missing else <code>exp - now</code>."],
sol:R`import base64, json

def claims(token):
    parts = token.split(".")
    if len(parts) != 3:
        raise ValueError("a JWT has three parts")
    s = parts[1]
    return json.loads(base64.urlsafe_b64decode(s + "=" * (-len(s) % 4)))

def seconds_left(token, now):
    exp = claims(token).get("exp")
    return None if exp is None else exp - now`,
why:`Debuggers like jwt.io do exactly this, which is the lesson: a signed JWT is readable by anyone who has it. Never put secrets or sensitive personal data in the payload, and always verify the signature before trusting the claims.`,
w:["Assume you need the secret key to read a token.","Split, re-pad, base64url-decode, parse JSON.",["three parts or ValueError","padding = -len(s) % 4","exp − now, None if missing"],"Using standard base64 decoding, which fails on the - and _ characters of base64url."]});

P({id:"nh16",tp:"net",c:"web.oauth",t:"Build the authorize URL and read the callback",d:"E",pr:1,
p:`Write <code>auth_url(base, client_id, redirect_uri, scopes, state)</code> returning <code>base + "?" + urlencode(params)</code> with params in this order: <code>response_type=code</code>, <code>client_id</code>, <code>redirect_uri</code>, <code>scope</code> (scopes joined by single spaces), <code>state</code>. Then write <code>callback(url, expected_state)</code> returning <code>("ok", code)</code> when the redirect carries a code and the right state, <code>("error", value)</code> when it carries an <code>error</code> parameter (users can press "Deny"), and <code>("rejected", "state")</code> when the state is missing or wrong (check state before anything else).`,
sig:"auth_url(base, client_id, redirect_uri, scopes, state) / callback(url, expected_state)",st:R`def auth_url(base, client_id, redirect_uri, scopes, state):
    pass

def callback(url, expected_state):
    pass`,
T:[["auth_url('https://id.example/auth', 'app', 'https://app.example/cb', ['openid', 'email'], 'abc')","'https://id.example/auth?response_type=code&client_id=app&redirect_uri=https%3A%2F%2Fapp.example%2Fcb&scope=openid+email&state=abc'"],["callback('https://app.example/cb?code=xyz&state=abc', 'abc')","('ok', 'xyz')"],["callback('https://app.example/cb?error=access_denied&state=abc', 'abc')","('error', 'access_denied')"],["callback('https://app.example/cb?code=xyz&state=zzz', 'abc')","('rejected', 'state')"],["callback('https://app.example/cb?code=xyz', 'abc')","('rejected', 'state')"],["callback('https://app.example/cb?error=access_denied&state=bad', 'abc')","('rejected', 'state')"]],
h:["urllib.parse has urlencode, urlsplit and parse_qs."],
hz:["The authorize request is an ordinary URL with query parameters; <code>urlencode</code> escapes values like the redirect URI. The callback must carry the same <code>state</code> the client generated, or it might be an attacker's forged response.","Build a dict in the required order and encode it. To read the callback, split the URL, parse the query (each value comes back as a list), compare state first, then look for <code>error</code>, then return the code.","<code>params = {\"response_type\": \"code\", \"client_id\": ..., \"redirect_uri\": ..., \"scope\": \" \".join(scopes), \"state\": state}</code>. Callback: <code>q = parse_qs(urlsplit(url).query)</code>; if <code>q.get(\"state\", [None])[0] != expected_state</code> → rejected; if \"error\" in q → (\"error\", q[\"error\"][0]); else (\"ok\", q[\"code\"][0])."],
sol:R`from urllib.parse import urlencode, urlsplit, parse_qs

def auth_url(base, client_id, redirect_uri, scopes, state):
    params = {"response_type": "code", "client_id": client_id, "redirect_uri": redirect_uri,
              "scope": " ".join(scopes), "state": state}
    return base + "?" + urlencode(params)

def callback(url, expected_state):
    q = parse_qs(urlsplit(url).query)
    if q.get("state", [None])[0] != expected_state:
        return "rejected", "state"
    if "error" in q:
        return "error", q["error"][0]
    return "ok", q["code"][0]`,
why:`Every OAuth login starts and ends with these two steps. Encoding mistakes break redirects, and a missing state check is the classic login-CSRF hole.`,
w:["Concatenate the parameters by hand and use whatever code comes back.","urlencode the request; on the callback check state first, then error, then code.",["ordered params dict + urlencode","' '.join(scopes)","state check before error/code"],"Handling the error case before checking state, so a forged error response is trusted."]});

P({id:"nh17",tp:"net",c:"web.oauth",t:"Refresh-token rotation with reuse detection",d:"H",pr:2,
p:`Implement <code>TokenService</code>. <code>login(user, now)</code> starts a new token <b>family</b> and returns <code>(access, refresh)</code>. Access tokens are named <code>"a1"</code>, <code>"a2"</code>, … and refresh tokens <code>"r1"</code>, <code>"r2"</code>, …, numbered by two separate counters across all users. An access token is valid for 300 seconds (<code>now &lt; issued + 300</code>). <code>refresh(rt, now)</code>: if <code>rt</code> is the current refresh token of a live family, issue a new pair in the same family and make <code>rt</code> used; if <code>rt</code> was <b>already used</b>, that's a sign it was stolen, so revoke the whole family (every access and refresh token in it) and return <code>None</code>; unknown tokens or tokens of revoked families return <code>None</code>. <code>check(access, now)</code> returns the user for a valid access token of a live family, else <code>None</code>.`,
sig:"TokenService()",st:R`class TokenService:
    pass`,
setup:R`def theft():
    s = TokenService()
    a1, r1 = s.login("ann", 0)
    log = [s.check(a1, 50)]
    a2, r2 = s.refresh(r1, 100)
    log.append(s.check(a2, 120))
    log.append(s.refresh(r1, 150))
    log.append(s.check(a2, 160))
    log.append(s.refresh(r2, 170))
    return log`,
cons:["Up to 10⁴ operations","now never decreases"],
T:[["(lambda s: s.login('ann', 0))(TokenService())","('a1', 'r1')"],["(lambda s: (s.login('ann', 0), s.check('a1', 299), s.check('a1', 300)))(TokenService())[1:]","('ann', None)"],["(lambda s: (s.login('ann', 0), s.refresh('r1', 10), s.check('a2', 20)))(TokenService())[1:]","(('a2', 'r2'), 'ann')"],["theft()","['ann', 'ann', None, None, None]"],["(lambda s: (s.login('ann', 0), s.login('bo', 0), s.refresh('r1', 5), s.refresh('r1', 6), s.check('a2', 7), s.refresh('r2', 8)))(TokenService())[2:]","(('a3', 'r3'), None, 'bo', ('a4', 'r4'))"],["TokenService().refresh('r9', 0)","None"]],
h:["Record, for each token, its family; for each family, the user, whether it's revoked and its current refresh token."],
hz:["Refresh-token rotation issues a new refresh token on every use. Because a legitimate client always uses the newest one, a request with an old (already used) refresh token means two parties hold the family: the server can't tell who's who, so it revokes everything.","Keep three maps: refresh token → family, access token → (family, issued time), family → {user, current refresh, revoked}. <code>refresh</code>: look up the family; if missing or revoked → None; if the token isn't the family's current one, it was used before → revoke and return None; otherwise issue a new pair and make it current. <code>check</code>: family alive and token not expired.","Counters <code>na</code>, <code>nr</code>. <code>_issue(fam, now)</code> creates <code>a{na}</code> and <code>r{nr}</code>, records them and sets <code>families[fam][\"current\"]</code>. <code>login</code>: new family id, store user, call <code>_issue</code>. <code>refresh</code>: <code>fam = self.rt.get(rt)</code> … as above. <code>check</code>: <code>fam, t = self.at.get(access, (None, 0))</code>; valid if fam exists, not revoked and <code>now &lt; t + 300</code>."],
sol:R`class TokenService:
    def __init__(self):
        self.na = self.nr = self.nf = 0
        self.at, self.rt, self.fam = {}, {}, {}

    def _issue(self, fam, now):
        self.na += 1
        self.nr += 1
        access, refresh = "a" + str(self.na), "r" + str(self.nr)
        self.at[access] = (fam, now)
        self.rt[refresh] = fam
        self.fam[fam]["current"] = refresh
        return access, refresh

    def login(self, user, now):
        self.nf += 1
        self.fam[self.nf] = {"user": user, "current": None, "revoked": False}
        return self._issue(self.nf, now)

    def refresh(self, rt, now):
        fam = self.rt.get(rt)
        if fam is None or self.fam[fam]["revoked"]:
            return None
        if self.fam[fam]["current"] != rt:
            self.fam[fam]["revoked"] = True
            return None
        return self._issue(fam, now)

    def check(self, access, now):
        fam, issued = self.at.get(access, (None, 0))
        if fam is None or self.fam[fam]["revoked"] or now >= issued + 300:
            return None
        return self.fam[fam]["user"]`,
why:`This is the defence the OAuth security best-practice document recommends for public clients: rotation limits a stolen refresh token to one use, and reuse detection turns that one use into a signal that shuts the whole session down.`,
w:["Let any refresh token be used any number of times.","Families of tokens; only the newest refresh token is valid; reuse revokes the family.",["token → family maps","current refresh per family","old token used → revoke family","access valid while now < issued + 300"],"Only rejecting the reused token instead of revoking the family, which leaves the thief's newest tokens working."]});

// ---------- 3-level hints for the older problems ----------
PX("wb11",{hz:[
"React hooks are stored in a list of slots per component and matched by <b>call order</b>: the first <code>use_state</code> call in a render always reads slot 0, the second slot 1, and so on. A setter that changes the value triggers a re-render.",
"Keep <code>slots</code> and an index <code>i</code> on the runtime. <code>render</code> resets <code>i</code> to 0 and calls the component. <code>use_state</code> takes slot <code>i</code> (creating it with the initial value the first time), increments <code>i</code>, and returns the value plus a setter that remembers <i>its own</i> slot number.",
"<code>use_state(initial)</code>: <code>i = self.i; self.i += 1</code>; if <code>i == len(self.slots)</code> append initial. Define <code>set_value(v)</code> closing over <code>i</code>: if the value differs, store it and call <code>self.render()</code>. <code>render</code>: reset index, count the render, return <code>self.component(self)</code>."]});
PX("ze1",{hz:[
"<code>useEffect</code> runs after the first render, and afterwards only when its dependency array changed; with no array (<code>None</code>) it runs after every render, and an empty array means mount only.",
"Remember each effect's dependencies from the previous render by name. For each render, an effect runs if it's the first render, if its deps are <code>None</code>, or if its deps differ from what was stored; then store the new deps either way.",
"<code>prev = {}</code>; for each render index i: <code>ran = []</code>; for <code>name, deps</code>: if <code>i == 0 or deps is None or deps != prev.get(name)</code> append name; set <code>prev[name] = deps</code>. Append <code>sorted(ran)</code>."]});
PX("wb12",{cons:["requests are sorted ascending","1 ≤ revalidate, build_time ≤ 10⁴"],hz:[
"ISR is stale-while-revalidate for pages: a request always gets the cached page immediately; if that page is older than the revalidation period, the request also starts a background rebuild, and later requests see the new version once it's finished. Only one rebuild runs at a time.",
"Track the current version, when it was built, and when a pending rebuild will finish (or None). For each request in time order: first apply a finished rebuild (pending ≤ t), then serve the current version, then start a rebuild if none is pending and the page is too old.",
"<code>version, built_at, pending = 1, 0, None</code>. For each t: if pending is not None and pending ≤ t → <code>version += 1; built_at = pending; pending = None</code>. Append version. If pending is None and <code>t - built_at &gt; revalidate</code> → <code>pending = t + build_time</code>."]});
PX("ze2",{hz:[
"Hydration expects the browser's first render to produce exactly the tree the server sent. A mismatch is found by walking both trees together and reporting the first place they differ (depth-first, left to right).",
"Recurse with a path string. Text nodes compare directly. Element nodes differ if their tags or numbers of children differ; otherwise recurse into each pair of children, adding <code>tag</code> (and <code>[i]</code> when the parent has more than one child) to the path, and return the first non-empty result.",
"<code>label(n)</code> is \"#text\" or the tag. <code>here = path or label(server)</code>. If either is a string: return None if equal else here. If tags or child counts differ: return here. <code>many = len(children) &gt; 1</code>; for i, (a, b): <code>sub = here + \"/\" + label(a) + (f\"[{i}]\" if many else \"\")</code>; recurse and return the first hit; else None."]});
PX("wb13",{hz:[
"A router matches the request path segment by segment against each pattern: literal segments must be equal, <code>{name}</code> segments capture whatever is there. HTTP distinguishes \"no such path\" (404) from \"path exists, wrong method\" (405).",
"Store routes as (method, pattern segments, name) in order. For a request, split the path and try each route: if the segments match, return 200 when the method matches too; otherwise remember that the path was found. After the loop, return 405 if some route matched the path, else 404.",
"<code>_params(segs, parts)</code>: None if lengths differ; for each pair, capture <code>{x}</code> into a dict or fail on a literal mismatch. <code>match</code>: <code>parts = path.strip(\"/\").split(\"/\")</code>; for each route compute params; skip None; return (200, name, params) if methods match, else set <code>path_found = True</code>. End: (405, None, {}) or (404, None, {})."]});
PX("wb14",{hz:[
"HTTP status codes group outcomes: 2xx success (200 OK, 201 Created, 204 No Content), 4xx client errors (400 malformed, 401 not authenticated, 403 not allowed, 404 missing, 409 conflict, 422 invalid data, 429 rate-limited), 5xx server errors (500, 503).",
"<code>status_for</code> is a lookup table from event name to code. For retries, a request is worth repeating when the failure is temporary: a timeout (408), rate limiting (429) or a server error, except 501 Not Implemented, which will never succeed.",
"Build a dict <code>CODES</code> and return <code>CODES[event]</code>. <code>is_retryable(code)</code>: <code>code in (408, 429) or (500 &lt;= code &lt; 600 and code != 501)</code>."]});
PX("wb15",{hz:[
"Request validation in the Pydantic style: for each schema field check presence (required or default), then type (bool is a subclass of int in Python, so exclude it explicitly; ints are accepted for float fields and converted), then constraints (min/max apply to the value for numbers and to the length for strings and lists).",
"Loop over the schema in order. Missing: record \"missing\" if required, else store the default. Present: test the type, converting int → float when the field is a float; on a type failure record \"expected &lt;type&gt;\" and move on. Then compare the value (or its length) with min and max, recording \"too small\"/\"too large\", or store it in <code>clean</code>.",
"<code>ok = isinstance(v, t) and not (isinstance(v, bool) and t is not bool)</code>; if <code>t is float</code> and v is a non-bool int → <code>v = float(v); ok = True</code>. <code>size = len(v) if t in (str, list) else v</code>; check min then max with elif; else <code>clean[field] = v</code>. Return <code>(clean, errors)</code>."]});
PX("wb16",{hz:[
"Dependency injection resolves a graph: to build the target, first build each of its dependencies, recursively. Within one request each provider must run at most once, even if several things depend on it.",
"Write a recursive <code>get(name)</code> with a cache dict: if the name isn't cached, resolve its dependencies by calling <code>get</code> on each, call the provider function with those results in order, cache the result and record the name in the call order list. Dependencies finish before the things that need them, so the order is a post-order.",
"<code>cache, order = {}, []</code>. <code>get(name)</code>: if not cached: <code>fn, deps = providers[name]</code>; <code>args = [get(d) for d in deps]</code>; <code>cache[name] = fn(*args)</code>; <code>order.append(name)</code>. Return <code>(get(target), order)</code>."]});
PX("wb17",{hz:[
"An HS256 JWT is <code>base64url(header) . base64url(payload) . base64url(HMAC-SHA256(key, first two parts))</code>, without <code>=</code> padding. Verification recomputes the HMAC and compares in constant time, rejects any algorithm other than the one the server expects, and checks <code>exp</code>.",
"Encode JSON deterministically (sorted keys, compact separators) so the same payload always gives the same token. To verify: split into three parts, decode the header and reject if alg isn't HS256, recompute the signature over <code>h + \".\" + p</code> and compare with <code>hmac.compare_digest</code>, then decode the payload and check <code>exp &gt; now</code>.",
"Helpers: <code>_enc(b)</code> = urlsafe_b64encode then rstrip <code>=</code>; <code>_dec(s)</code> re-pads with <code>-len(s) % 4</code>. <code>make_jwt</code>: signing input, HMAC digest, join. <code>verify_jwt</code>: alg check → \"bad alg\"; signature check → \"bad signature\"; <code>payload.get(\"exp\", inf) &lt;= now</code> → \"expired\"; else (\"ok\", payload)."]});
PX("ze3",{hz:[
"Sessions usually have two limits: an idle timeout (no activity for too long) and an absolute timeout (too long since login, however active). Each successful check counts as activity.",
"Store each session as [user, created, last_seen] under an id from a counter. On check: unknown id → None; if either limit is exceeded, delete the session and return None; otherwise update last_seen and return the user. Logout just deletes.",
"<code>login</code>: <code>self.n += 1; sid = f\"s{self.n}\"; self.s[sid] = [user, t, t]</code>. <code>check</code>: <code>rec = self.s.get(sid)</code>; if <code>t - last &gt; idle or t - created &gt; absolute</code> → del and None; else <code>rec[2] = t</code> and return user. <code>logout</code>: <code>self.s.pop(sid, None)</code>."]});
PX("wb18",{hz:[
"PKCE's S256 challenge is base64url (no padding) of SHA-256 of the verifier. The authorization server remembers the challenge with the code it issues; at the token step the client must present a verifier that hashes to it. Codes are single-use and redirect URIs must be registered exactly.",
"<code>authorize</code> checks the redirect URI against the client's registered list, creates the next code, stores code → challenge, and returns the redirect URL with code and state. <code>token</code> succeeds only if the code exists and <code>challenge(verifier)</code> equals the stored one; then the code is deleted so it can't be reused.",
"<code>challenge</code>: <code>base64.urlsafe_b64encode(hashlib.sha256(v.encode()).digest()).rstrip(b\"=\").decode()</code>. <code>authorize</code>: reject unregistered URIs; <code>self.n += 1</code>; store; return <code>redirect_uri + \"?code=\" + code + \"&amp;state=\" + state</code>. <code>token</code>: check, <code>del self.codes[code]</code>, return <code>\"access-\" + code</code>; else \"error: invalid_grant\"."]});
PX("ze4",{hz:[
"An authorization code is bound to the client and the redirect URI it was issued for, expires quickly (here 600 s) and works only once. Redirect URIs must match a registered value exactly.",
"<code>authorize</code> validates the URI, issues the next code and records <code>[client_id, redirect_uri, t, used]</code>. <code>exchange</code> rejects if the code is unknown, already used, issued to another client, used with a different redirect URI, or too old; otherwise it marks the code used and returns the token.",
"<code>authorize</code>: raise <code>ValueError(\"bad redirect\")</code> if not registered; <code>code = f\"c{n}\"</code>; store the record. <code>exchange</code>: <code>rec = self.codes.get(code)</code>; if <code>not rec or rec[3] or rec[0] != client_id or rec[1] != redirect_uri or t - rec[2] &gt;= 600</code> → \"invalid_grant\"; else <code>rec[3] = True</code>, \"token\"."]});

}
