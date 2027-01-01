// Web development, in the lesson layout: the opening problem (hook), objectives, level names, common mistakes,
// Test yourself (multiple choice, output and code questions), the Learn exercise, summary, glossary, and the
// best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Kevin Powell": { w: "a CSS specialist whose free tutorials and courses are among the most recommended for learning modern HTML and CSS properly.",
    l: [["Kevin Powell's site", "https://www.kevinpowell.co/", "articles, free courses and newsletters on CSS"], ["Conquering Responsive Layouts (free course)", "https://courses.kevinpowell.co/conquering-responsive-layouts", "a 21-day course on flexible layouts"]] },
  "Chrome for Developers": { w: "the Chrome team's official channel: talks by the engineers who build the browser's rendering engine, DevTools and the web.dev guidance.",
    l: [["web.dev", "https://web.dev/articles/rendering-performance", "Google's guides to rendering, performance and accessibility"], ["Inside look at modern web browser", "https://developer.chrome.com/blog/inside-browser-part3", "how Chrome turns HTML into pixels, illustrated"]] },
  "Web Dev Simplified": { w: "Kyle Cook's channel: clear, practical explanations of web concepts used by a very large audience of front-end developers.",
    l: [["Web Dev Simplified blog", "https://blog.webdevsimplified.com/", "written versions of many of the videos"]] },
  "OktaDev": { w: "the developer channel of Okta, an identity company whose engineers help write the OAuth and OpenID specifications; its illustrated guide is a standard introduction.",
    l: [["An Illustrated Guide to OAuth and OpenID Connect", "https://developer.okta.com/blog/2019/10/21/illustrated-guide-to-oauth-and-oidc", "the article behind the video"], ["OAuth 2.0 Simplified", "https://www.oauth.com/", "Aaron Parecki's free online book on OAuth"]] }
});
{
MORE({id:"web.how",
hook:{s:`<p>You type <code>shop.example.com/cart</code> and press Enter. About 300 ms later your cart appears. In between, your laptop found the IP address of a server on another continent, opened a connection, agreed encryption keys, sent a few hundred bytes of plain text, and got back an HTML page that asked for 40 more files.</p>`,
 q:`What actually travels between the browser and the server, and which side does which job?`,
 a:`the request/response cycle: URL → DNS → TCP and TLS → an HTTP request (method, path, headers, body) → a response (status, headers, body), and how the work splits between front end and back end. You'll take URLs and raw HTTP messages apart by hand.`},
obj:["Name the parts of a URL and follow a request from the address bar through DNS, TCP/TLS and HTTP to the rendered page","Read and write raw HTTP/1.1 requests and responses: request line, headers, blank line, body, status codes","Explain what runs in the browser (HTML, CSS, JavaScript) and what runs on the server (logic, data, auth), and why"],
pit:["Thinking the <code>#fragment</code> reaches the server: the browser keeps it and uses it to scroll or for client-side routing.","Forgetting the blank line (<code>\\r\\n\\r\\n</code>) that ends the headers: without it the server keeps waiting for more headers.","Measuring <code>Content-Length</code> in characters instead of bytes: \"é\" is one character but two bytes in UTF-8.","Doing security checks only in the browser: anyone can edit front-end code or call the API directly, so the server must check again."],
mcq:[["In <code>https://shop.example.com:8443/cart?item=42#reviews</code>, which part is never sent to the server?",["The path <code>/cart</code>","The query string <code>?item=42</code>","The fragment <code>#reviews</code>","The port number <code>8443</code>"],2,"The fragment stays in the browser: it scrolls to an element or drives client-side routing. The port picks the connection; path and query go in the request line."],
 ["Before the browser can open a TCP connection to <code>shop.example.com</code>, what does it need?",["The server's TLS certificate, checked by the browser","The server's IP address, found through DNS","The server's answer to a first HTTP request","The server's cookie from an earlier visit to the site"],1,"TCP connects to an IP address, so the name must be resolved first (browser cache, OS cache, then a DNS resolver). TLS and HTTP come after the connection exists."],
 ["A response comes back with status <code>304 Not Modified</code>. What should the browser do?",["Show the new version that came with the response","Use the copy that it already has in its cache","Follow the address in the <code>Location</code> header","Send the request again without the cache headers"],1,"304 answers a conditional request (<code>If-None-Match</code> or <code>If-Modified-Since</code>): nothing has changed, so the cached copy is still good and no body is sent. The number starts with a 3, but it isn't a redirect."],
 ["Where should the check \"is this user allowed to see order 42?\" run?",["In the browser, because it knows who is logged in","On the server, because users can change code in the browser","In the browser, because that way the server gets fewer requests","In the page's CSS, which can hide the order from other people"],1,"The browser runs on the user's own computer. They can edit the JavaScript, look at hidden parts of the page, or leave the browser out and call your API with curl. Front-end checks are for convenience; the server must enforce the rule."],
 {k:"out",code:R`from urllib.parse import urlsplit, parse_qs
u = urlsplit("https://shop.example.com/cart?item=42&item=7&gift=1#top")
print(u.hostname, u.port, u.path)
print(parse_qs(u.query)["item"], u.fragment)`,a:"shop.example.com None /cart\n['42', '7'] top",why:"<code>urlsplit</code> only reports a port that is written in the URL, so it's <code>None</code> here (the browser would use 443 for https). <code>parse_qs</code> keeps every value of a repeated key in a list."},
 {k:"out",code:R`raw = "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nContent-Length: 9\r\n\r\nno such page"
head, _, body = raw.partition("\r\n\r\n")
status_line, *headers = head.split("\r\n")
n = int(dict(h.split(": ", 1) for h in headers)["Content-Length"])
print(status_line.split(" ", 2)[1], len(headers), repr(body[:n]))`,a:"404 2 'no such p'",why:"The blank line separates the head from the body. The status code is the second word of the status line. <code>Content-Length</code> says how many bytes belong to this message, so a client reads exactly 9 and stops, whatever follows."},
 {k:"val",q:"The browser fetches the page, then every stylesheet, script and image it references (links are only followed when clicked). What is <code>requests</code>?",code:R`import re
html = ('<link rel="stylesheet" href="a.css"><script src="app.js"></script>'
        '<img src="logo.png"><a href="/about">About</a>')
fetched = re.findall(r'<(?:link|script|img)[^>]*(?:src|href)="([^"]+)"', html)
requests = 1 + len(fetched)`,a:"4",ev:"requests",why:"The page itself plus <code>a.css</code>, <code>app.js</code> and <code>logo.png</code>. The <code>&lt;a&gt;</code> isn't fetched until someone clicks it. Real pages often make dozens of requests, which is why HTTP/2 multiplexing and caching matter."},
 {k:"pick",q:"A server receives requests built by this function and hangs, waiting. Which line is wrong?",code:R`def build(method, host, path):
    lines = [method + " " + path + " HTTP/1.1",
             "Host: " + host]
    return "\r\n".join(lines) + "\r\n"`,o:["line 2","line 3","line 4"],a:2,why:"The headers must end with an empty line, so the message needs <code>\\r\\n\\r\\n</code> after the last header. With a single <code>\\r\\n</code> the server can't tell the headers are finished."}],
sum:`<p>The web is a conversation: the browser turns a URL into an IP address (DNS), opens a connection (TCP, plus TLS for https), sends an HTTP request (method, path and query, headers, optional body) and gets a response (status code, headers, body). HTTP/1.1 is plain text with <code>\\r\\n</code> line endings and a blank line before the body; <code>Content-Length</code> says how many bytes follow. The fragment never leaves the browser.</p><p>The front end (HTML for structure, CSS for style, JavaScript for behaviour) runs on the user's machine and can't be trusted; the back end runs your logic, owns the data and enforces every rule. Most pages are many requests: the HTML first, then the CSS, scripts, images and API calls it refers to.</p>`,
gl:[["URL","An address: scheme://host:port/path?query#fragment."],["DNS","The system that turns a host name into an IP address."],["HTTP request","Method and target, headers, a blank line, then an optional body."],["status code","Three digits summing up the result: 2xx success, 3xx redirect, 4xx client error, 5xx server error."],["header","A <code>Name: value</code> line of metadata, such as Content-Type or Cookie."],["Content-Length","The body's size in bytes, so the reader knows where the message ends."],["front end / back end","Code that runs in the browser versus code that runs on servers."]],
q:[{q:R`You press "Save" on a page, and nothing happens. How do you find out whether the problem is in the front end or in the back end?`,a:R`<p>I look at what goes between the two: the requests. I open the browser's developer tools, choose "Network" and press "Save" again.</p>
<ul>
<li><b>No new request:</b> it's the front end. Often the "Console" shows a red error from the JavaScript.</li>
<li><b>An answer with 4xx:</b> the server refused the request. Perhaps a field is missing (400 or 422), or nobody is logged in (401). So I compare what was sent with what the server expects.</li>
<li><b>An answer with 5xx, or none at all:</b> something failed on the server or on the way there. So I look into the server's log.</li>
<li><b>An answer with 200 that says "saved":</b> the back end is happy, and the page does nothing with the answer.</li>
</ul>
<p>So one click tells me where to look next. It's a hint, not a proof: a 400 can also come from a wrong check on the server.</p>`,f:[["The answer was a 200, but after a reload the old name is back. Where do you look now?",R`In the back end, most likely. A reload gets the data from the server again, so the old name comes from there. Either it said "saved" without saving, or it reads an old copy, for example from a cache. So I look into the database: is the new name there?`],["It happens to only one customer, and you can't see their screen. What do you do?","I look in the server's log for this customer and this minute. If the request is there, I see what became of it. If there's nothing, it got stuck on their side: an old page from the cache, a blocked script, an extension. A private window is a quick test for that."]]},
 {q:"What's the difference between GET and POST, and what does idempotent mean?",a:`<p>GET reads a resource and must have no side effects, so browsers, CDNs and crawlers may cache or repeat it; its parameters go in the URL. POST submits data in the body and usually creates something or triggers an action. A method is idempotent if repeating it has the same effect as doing it once: GET, PUT and DELETE are; POST isn't, so retrying a failed POST can create duplicates unless you use an idempotency key.</p>`}],
exr:"xh1",
vbest:{y:"AlkDbnbv7dk",t:"What happens when you type a URL into your browser?",c:"ByteByteGo",m:"5:20"},
vmore:[["What happens when you type google.com into your browser? (Hussein Nasser, video)","https://www.youtube.com/watch?v=dh406O2v_1c","a 45-minute deep dive into every step, from DNS to TLS to rendering"],["An overview of HTTP (MDN)","https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview","the reference for messages, methods and headers"]]});

MORE({id:"web.html",
hook:{s:`<p>A shop's "Buy" button is a <code>&lt;div onclick="buy()"&gt;</code> styled to look like a button. With a mouse it works. A customer who uses the keyboard can't reach it with Tab; a screen reader reads it as plain text; and a search engine sees a page made of anonymous boxes.</p>`,
 q:`If the page looks exactly the same, why does it matter which tag you used?`,
 a:`HTML describes what things are, not how they look. Semantic elements give you keyboard support, screen-reader roles and better search results for free. You'll learn the document structure, forms, alt text and escaping, and check pages with Python's HTML parser.`},
obj:["Write a well-formed page with the right head (charset, viewport, title) and semantic body elements","Use forms, labels, links and images accessibly (labels for inputs, alt text, real buttons)","Escape user text so it displays as text, and parse HTML into a tree to check it"],
pit:["Using <code>&lt;div&gt;</code> or <code>&lt;span&gt;</code> with a click handler instead of <code>&lt;button&gt;</code>: no keyboard focus, no Enter/Space, no role for screen readers.","Leaving out <code>alt</code>, or writing alt text like \"image\": describe what the image tells the user, or use <code>alt=\"\"</code> for pure decoration.","Inputs without a <code>&lt;label&gt;</code>: placeholder text disappears as you type and isn't a reliable name.","Pasting user text into HTML without escaping it, which lets <code>&lt;script&gt;</code> run (cross-site scripting)."],
mcq:[["A \"Delete\" action runs JavaScript and doesn't go to another page. Which element should it be?",["<code>&lt;button type=\"button\"&gt;</code>","<code>&lt;div onclick=\"remove()\"&gt;</code>","<code>&lt;a href=\"#delete\"&gt;</code>","<code>&lt;span role=\"button\"&gt;</code>"],0,"A button is focusable, works with Enter and Space, and is announced as a button. Links are for navigation; divs and spans need a lot of extra code to behave like either."],
 ["What happens with <code>&lt;img src=\"chart.png\"&gt;</code> (no alt) for a screen-reader user?",["The reader says that the image is only there for decoration","The reader may say the file name, which doesn't help","The browser describes the image with the title of the page","The browser doesn't load the image, as the tag isn't valid"],1,"The image still loads, but some readers say something like \"chart dot png\", some just say \"image\", and some skip it: the user learns nothing. Write alt text that gives the same information as the image (\"Sales doubled in March\"). Only <code>alt=\"\"</code> marks an image as decoration."],
 ["The browser receives <code>&lt;p&gt;One&lt;p&gt;Two</code>. What does it build?",["One paragraph that says \"OneTwo\"","Two paragraphs, one after the other","One paragraph, with the second one inside it","No paragraphs, as the end tags are missing"],1,"A <code>&lt;p&gt;</code> can't contain another <code>&lt;p&gt;</code>, so the parser closes the first one when the second starts. HTML even lets you leave out this end tag. For markup that's really broken, the standard defines the repair, so the browser builds a page in any case."],
 ["Why must user text be escaped before it goes into a page?",["So that other people can't read what the user has typed","So that the browser treats it as plain text, not as HTML","So that letters such as é and ü are shown correctly","So that the database can store it without causing an SQL error"],1,"If a comment contains <code>&lt;script&gt;…</code> and you insert it raw, the browser runs it. Escaping turns <code>&lt;</code> into <code>&amp;lt;</code> and so on, so it's displayed, not executed. Letters such as é are a matter of the charset, and SQL is protected by parameters."],
 {k:"out",code:R`import html
name = 'Tom & "Jerry" <3'
print(html.escape(name))
print(html.escape(name, quote=False))`,a:"Tom &amp; &quot;Jerry&quot; &lt;3\nTom &amp; \"Jerry\" &lt;3",why:"<code>html.escape</code> always replaces <code>&amp;</code>, <code>&lt;</code> and <code>&gt;</code>. By default it also escapes quotes, which you need inside attribute values; <code>quote=False</code> is only safe for text between tags."},
 {k:"out",code:R`from html.parser import HTMLParser
class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.seen = []
    def handle_starttag(self, tag, attrs):
        self.seen.append(tag)
p = Tags()
p.feed('<NAV><a href="/">Home</a><br><IMG src="x.png" alt=""></nav>')
print(p.seen)`,a:"['nav', 'a', 'br', 'img']",why:"Tag names in HTML aren't case-sensitive, so the parser lowercases them. Void elements like <code>br</code> and <code>img</code> have a start tag and no end tag."},
 {k:"val",q:"How many inputs does this audit flag as having no accessible name?",code:R`labels = {"email"}      # ids that a <label for="..."> points at
inputs = [{"id": "email"}, {"id": "phone"},
          {"name": "q", "aria-label": "Search"},
          {"type": "hidden", "name": "token"}]
problems = [i for i in inputs
            if i.get("type") != "hidden"
            and "aria-label" not in i
            and i.get("id") not in labels]`,a:"1",ev:"len(problems)",why:"Only <code>phone</code>: <code>email</code> has a label, the search box has <code>aria-label</code>, and hidden inputs aren't shown to anyone."},
 {k:"pick",q:"<code>balanced(['div', 'p', '/p'])</code> returns True although the div is never closed. Which line causes that?",code:R`def balanced(tags):
    stack = []
    for t in tags:
        if t.startswith("/"):
            if not stack or stack.pop() != t[1:]:
                return False
        else:
            stack.append(t)
    return True`,o:["line 4","line 5","line 8","line 9"],a:3,why:"After the loop, anything left on the stack is an unclosed tag. The last line should be <code>return not stack</code>."}],
sum:`<p>HTML is a tree of elements that says what each part of the page <i>is</i>: headings, navigation, the main content, articles, forms, buttons. The head carries the charset, viewport, title and links to CSS; the body uses semantic elements (<code>header</code>, <code>nav</code>, <code>main</code>, <code>article</code>, <code>footer</code>, <code>button</code>) so browsers, screen readers and search engines understand it. Inputs need labels, images need alt text, and actions need real buttons.</p><p>Browsers repair broken markup by fixed rules, and they treat anything that looks like a tag as markup, so user text must be escaped before it goes into a page. Python's <code>html.parser</code> turns HTML into a stream of start tags, end tags and text, which is enough to build a tree, audit a page or run a simple selector.</p>`,
gl:[["element","A start tag, its content and an end tag, such as <code>&lt;p&gt;Hi&lt;/p&gt;</code>."],["void element","An element with no content or end tag: br, img, input, meta, link, hr."],["semantic HTML","Choosing elements for their meaning (nav, main, button) rather than generic divs."],["alt text","A text alternative for an image, read by screen readers and shown if the image fails."],["label","An element that names a form control; clicking it focuses the control."],["escaping","Replacing special characters such as &lt; and &amp; with entities so they show as text."],["DOM","The tree of objects the browser builds from the HTML."]],
q:[{q:"What goes in the <code>&lt;head&gt;</code> of a page, and why?",a:`<p>Things about the page rather than on it: <code>&lt;meta charset="utf-8"&gt;</code> so text decodes correctly, the viewport meta tag so phones don't zoom out to a desktop layout, the <code>&lt;title&gt;</code> (tab name, search results), a meta description and Open Graph tags for search and link previews, links to stylesheets and icons, and scripts (with <code>defer</code> so they don't block parsing).</p>`},
 {q:"How do browsers deal with invalid HTML?",a:`<p>They never refuse to show a page. The HTML standard defines a parsing algorithm with exact recovery rules: unclosed paragraphs and list items are closed automatically, misnested tags are rearranged, stray end tags are ignored, and missing <code>html</code>/<code>head</code>/<code>body</code> elements are added. So the DOM you see in DevTools can differ from your source, which is a common cause of styling and script surprises; validators catch these mistakes.</p>`}],
exr:"xh2",
vbest:{y:"YOsMJQfwqow",t:"HTML & CSS for Absolute Beginners: Semantic HTML",c:"Kevin Powell",m:"9:33"},
vmore:[["HTML section elements are a lie (sort of) (Kevin Powell, video)","https://www.youtube.com/watch?v=ULdkpU51hTQ","what section, article and aside really do for accessibility"],["HTML elements reference (MDN)","https://developer.mozilla.org/en-US/docs/Web/HTML/Element","every element, grouped by purpose"]]});

MORE({id:"web.css",
hook:{s:`<p>You write <code>.button { color: blue }</code>, but the buttons stay red. DevTools shows your rule crossed out, beaten by <code>#header a { color: red }</code> from a stylesheet you've never opened. In the same afternoon, a sidebar with <code>width: 300px</code> measures 342 pixels on screen.</p>`,
 q:`Who decides which CSS rule wins, and why isn't 300px 300 pixels?`,
 a:`the cascade (importance, then specificity, then order), the box model and <code>box-sizing</code>, relative units, and how flexbox shares space. You'll compute specificity, box sizes, flex widths and font sizes the way the browser does.`},
obj:["Predict which declaration wins using importance, specificity (id, class, element counts) and source order","Compute an element's size from the box model, with content-box and border-box sizing","Explain how flexbox shares free space and how em, rem and % sizes resolve"],
pit:["Fixing a specificity fight with <code>!important</code> or an id: the next fix needs an even stronger rule. Keep selectors flat (one class) instead.","Forgetting that padding and border are added to <code>width</code> unless you set <code>box-sizing: border-box</code>.","Mixing up <code>em</code> (relative to the parent's font size, so nested ems compound) and <code>rem</code> (relative to the root element).","Using Grid or Flexbox by habit: flexbox is content-out along one axis; grid is layout-in, lining things up in rows and columns at once."],
mcq:[["An <code>&lt;a&gt;</code> inside <code>#nav</code> matches both <code>#nav a { color: red }</code> and <code>.menu .item a.link { color: blue }</code>. Which colour does it get?",["Blue: three classes count for more than one id","Red: one id beats any number of classes","Blue: of two matching rules, the later one wins","The default colour: rules in conflict cancel out"],1,"Specificity is compared like a version number: (1, 0, 1) beats (0, 3, 1), because the id column is compared first. The order of the rules only matters when both are equal."],
 ["A box has <code>width: 300px; padding: 20px; border: 1px solid</code> and the default <code>box-sizing</code>. How wide is it on screen?",["300px","320px","342px","362px"],2,"With <code>content-box</code>, width is the content only: 300 + 2 × 20 + 2 × 1 = 342. With <code>border-box</code> it would be exactly 300."],
 ["When is CSS Grid the better choice than Flexbox?",["When items should stay in one row and share its free space","When items should line up in rows and columns at once","When the content should decide how wide each of the items is","When the page also has to work in browsers that are very old"],1,"Flexbox distributes items along one axis and lets content decide sizes. Grid defines rows and columns up front, so items line up in two dimensions."],
 ["The root font size is 16px and an element's parent is 20px. What is <code>1.5rem</code> on that element?",["24px","30px","16px","20px"],0,"rem always refers to the root element's font size: 1.5 × 16 = 24. <code>1.5em</code> would use the parent: 30px."],
 {k:"out",code:R`rules = [("p", (0, 0, 1)), (".intro p", (0, 1, 1)),
         ("#main p", (1, 0, 1)), ("p.lead.big", (0, 2, 1))]
winner = max(rules, key=lambda r: r[1])
print(winner[0])
print(sorted(r[1] for r in rules)[1])`,a:"#main p\n(0, 1, 1)",why:"Tuples compare column by column, exactly like specificity: the id column decides first, so <code>#main p</code> wins. Sorted, the order is (0,0,1), (0,1,1), (0,2,1), (1,0,1)."},
 {k:"out",code:R`def outer(width, padding, border, margin, sizing):
    if sizing == "border-box":
        box = width
    else:
        box = width + 2 * padding + 2 * border
    return box, box + 2 * margin
print(outer(300, 20, 1, 10, "content-box"))
print(outer(300, 20, 1, 10, "border-box"))`,a:"(342, 362)\n(300, 320)",why:"The first number is the border box (what you see), the second includes the margins (the space it takes up). <code>border-box</code> keeps the visible box equal to the width you wrote."},
 {k:"val",q:"Flexbox shares the free space in proportion to <code>flex-grow</code>. What is <code>widths[1]</code>?",code:R`container = 900
items = [(200, 1), (100, 2), (300, 0)]   # (flex-basis, flex-grow)
free = container - sum(b for b, g in items)
total = sum(g for b, g in items)
widths = [b + free * g / total for b, g in items]`,a:["300.0","300"],ev:"widths[1]",why:"Free space is 900 − 600 = 300. The second item gets 2/3 of it (200) on top of its basis of 100. The third item has grow 0, so it stays at 300."},
 {k:"pick",q:"With the chain <code>[\"20px\", \"2rem\"]</code> this returns 40, but the answer should be 32 (root 16px). Which line is wrong?",code:R`def font_px(chain, root=16):
    size = root
    for value in chain:
        if value.endswith("rem"):
            size = float(value[:-3]) * size
        elif value.endswith("em"):
            size = float(value[:-2]) * size
        elif value.endswith("px"):
            size = float(value[:-2])
    return size`,o:["line 4","line 5","line 7","line 9"],a:1,why:"rem must multiply the root size, not the current (inherited) size: <code>float(value[:-3]) * root</code>. Only em compounds through the parents."}],
sum:`<p>When several declarations set the same property on an element, the cascade picks one: <code>!important</code> first, then the most specific selector (compare ids, then classes/attributes/pseudo-classes, then elements), then the one that comes last. Some properties, like <code>color</code> and <code>font-size</code>, are inherited from the parent when nothing sets them. Every box is content + padding + border + margin; <code>box-sizing: border-box</code> makes <code>width</code> include padding and border.</p><p>Layout algorithms decide where boxes go: normal flow, Flexbox for one axis (free space shared by <code>flex-grow</code>, overflow taken by <code>flex-shrink</code> × basis), Grid for rows and columns. Relative units keep designs flexible: em follows the parent, rem the root, % the parent's value. Knowing the rules lets you debug by reasoning instead of adding <code>!important</code>.</p>`,
gl:[["cascade","The algorithm that picks one value when several rules set the same property."],["specificity","A selector's weight as (ids, classes, elements), compared column by column."],["box model","Content, padding, border and margin around every element."],["box-sizing","Whether width means the content box (content-box) or includes padding and border (border-box)."],["inheritance","Some properties, like color and font-size, pass from parent to child when not set."],["flex-grow / flex-shrink","How a flex item shares free space, or gives up space when items overflow."],["rem / em","Font-relative units: rem uses the root element, em uses the parent (or the element itself for non-font properties)."]],
q:[{q:"What is the box model, and what does <code>box-sizing: border-box</code> change?",a:`<p>Every element is a rectangle made of content, padding, border and margin. By default (<code>content-box</code>) <code>width</code> sets only the content, so padding and border make the box bigger than the number you wrote. <code>border-box</code> makes <code>width</code> include padding and border, which makes layouts predictable; most projects set it on every element. Margins are outside the box, and vertical margins between blocks collapse into the larger one.</p>`}],
exr:"xh3",
vbest:{y:"c0kfcP_nD9E",t:"CSS Specificity explained",c:"Kevin Powell",m:"13:27"},
vmore:[["Flexbox or grid: how to decide? (Kevin Powell, video)","https://www.youtube.com/watch?v=3elGSZSWTbM","the layout half of this lesson"],["Conquering Responsive Layouts (free course)","https://courses.kevinpowell.co/conquering-responsive-layouts","Kevin Powell's free 21-day course on flexible layouts"],["Specificity (MDN)","https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity","the exact rules, with examples"]]});

MORE({id:"web.js",
hook:{s:`<p>You write <code>console.log("A")</code>, then a <code>setTimeout</code> with a delay of 0, then a promise <code>.then</code>, then <code>console.log("B")</code>. The console prints A, B, the promise, and only then the timeout. In the same file, five buttons created in a <code>var</code> loop all report that they are button 5.</p>`,
 q:`In what order does JavaScript really run your code, and what exactly do closures remember?`,
 a:`the event loop (call stack, microtask queue, task queue), closures, and how promises and <code>async</code>/<code>await</code> schedule work. You'll model them in Python, where closures and event loops work almost the same way. (One difference: calling an async function starts it at once in JavaScript. In Python nothing runs until you await it or make a task of it.)`},
obj:["Predict output order using the event loop: synchronous code, then all microtasks, then one task at a time","Explain closures and the classic loop-variable bug, in JavaScript and in Python","Describe how promises and async/await schedule continuations, and run independent work concurrently"],
pit:["Expecting <code>setTimeout(fn, 0)</code> to run before promise callbacks: timers are tasks, promise reactions are microtasks, and all microtasks run first.","Capturing a loop variable in a closure and expecting each function to keep its own value (use <code>let</code> in JavaScript, a default argument in Python).","Writing <code>await</code> in a loop for independent requests, so they run one after another; start them all and use <code>Promise.all</code>.","Using <code>==</code>, which converts types (<code>0 == \"\"</code> is true); use <code>===</code>."],
mcq:[["What does this print? <code>console.log(1); setTimeout(() =&gt; console.log(2), 0); Promise.resolve().then(() =&gt; console.log(3)); console.log(4);</code>",["1 2 3 4","1 4 3 2","1 4 2 3","1 3 4 2"],1,"Synchronous code runs first (1, 4). When the stack is empty, all microtasks run (3), then the next task: the timer (2)."],
 ["What are <code>0 == \"\"</code> and <code>0 === \"\"</code> in JavaScript?",["true and true","true and false","false and false","false and true"],1,"<code>==</code> converts both sides (the empty string becomes 0); <code>===</code> compares type and value with no conversion, which is why style guides insist on it."],
 ["<code>for (var i = 0; i &lt; 3; i++) setTimeout(() =&gt; console.log(i));</code> prints what?",["0 1 2","3 3 3","2 2 2","undefined three times"],1,"<code>var</code> creates one variable for the whole function; by the time the timers run, the loop has finished and <code>i</code> is 3. With <code>let</code>, each iteration gets its own binding: 0 1 2."],
 ["What does <code>await</code> do inside an async function?",["It stops all JavaScript on the page until the promise settles","It pauses this function, while other code can go on running","It runs the rest of the function on a second thread","It starts the promise, which does nothing until then"],1,"At <code>await</code> the function pauses and its caller goes on. When the promise settles, the rest of the function is queued as a microtask. JavaScript stays single-threaded, and the promise's work began when it was created, not at the <code>await</code>."],
 {k:"out",code:R`fns = [lambda: i for i in range(3)]
print([f() for f in fns])
fns = [lambda i=i: i for i in range(3)]
print([f() for f in fns])`,a:"[2, 2, 2]\n[0, 1, 2]",why:"A closure captures the variable, not its value at that moment. All three lambdas look up the same <code>i</code>, which ends at 2. A default argument copies the value when each lambda is created: the Python version of switching <code>var</code> to <code>let</code>."},
 {k:"out",code:R`from collections import deque
log, micro, macro = [], deque(), deque()
log.append("A")
macro.append(lambda: log.append("B"))
micro.append(lambda: (log.append("C"), macro.append(lambda: log.append("D"))))
micro.append(lambda: log.append("E"))
log.append("F")
while micro: micro.popleft()()
while macro:
    macro.popleft()()
    while micro: micro.popleft()()
print(" ".join(log))`,a:"A F C E B D",why:"The script logs A and F. Then every microtask runs (C, which queues a new task, and E). Then tasks run one at a time in order: B, then D."},
 {k:"val",q:"What is <code>result</code>?",code:R`def make_counter():
    count = 0
    def inc():
        nonlocal count
        count += 1
        return count
    return inc

a, b = make_counter(), make_counter()
a(); a(); b()
result = a() + b()`,a:"5",ev:"result",why:"Each call to <code>make_counter</code> creates a new <code>count</code> that only its own <code>inc</code> can see. <code>a</code> reaches 3 and <code>b</code> reaches 2."},
 {k:"pick",q:"Each fetch takes 1 second, so <code>main</code> takes 2. Which change makes both fetches wait at the same time (about 1 second), like <code>Promise.all</code>?",code:R`import asyncio

async def fetch(name, secs):
    await asyncio.sleep(secs)
    return name

async def main():
    a = await fetch("user", 1)
    b = await fetch("orders", 1)
    return a, b`,o:["Lines 8 and 9: <code>a, b = await fetch(\"user\", 1), await fetch(\"orders\", 1)</code>","Lines 8 and 9: <code>a, b = await asyncio.gather(fetch(\"user\", 1), fetch(\"orders\", 1))</code>","Lines 8 and 9: <code>a, b = asyncio.run(fetch(\"user\", 1)), asyncio.run(fetch(\"orders\", 1))</code>","Line 4: <code>time.sleep(secs)</code>"],a:1,why:"Two awaits run one after the other, on two lines or on one: the second fetch only starts when the first is done. <code>gather</code> (like <code>Promise.all</code>) starts both and waits for all of them. <code>time.sleep</code> would block the whole event loop, and <code>asyncio.run</code> can't be called while a loop is already running."}],
sum:`<p>JavaScript runs on one thread with an event loop: synchronous code runs to completion on the call stack; then every queued microtask runs (promise reactions, <code>await</code> continuations, <code>queueMicrotask</code>), including ones queued along the way; then one task (a timer, an I/O callback, a click) runs, and the cycle repeats, with rendering in between. That's why a resolved promise beats <code>setTimeout(…, 0)</code>, and why a long loop freezes the page.</p><p>A closure is a function plus the variables it captured from where it was defined. It keeps those variables alive (counters, memoisation, event handlers), but it captures variables, not values, which causes the classic loop bug. Promises represent future values; <code>async</code>/<code>await</code> is syntax over them. Start independent work together and wait with <code>Promise.all</code>; use <code>===</code>; reach for TypeScript on bigger code bases.</p>`,
gl:[["event loop","The cycle that runs tasks, drains microtasks and lets the browser render."],["call stack","The functions currently running; the event loop waits for it to be empty."],["microtask","A high-priority callback (promise reactions, await continuations) run before the next task."],["task (macrotask)","A callback from a timer, I/O or user event; one runs per loop turn."],["closure","A function together with the variables it captured from its enclosing scope."],["promise","An object for a value that will be available later: pending, then fulfilled or rejected."],["async/await","Syntax that pauses a function at await and resumes it when the promise settles."]],
q:[{q:"What's the difference between callbacks and promises, and what does async/await add?",a:`<p>With callbacks you pass a function to be called later; nesting several gives "callback hell", and errors must be passed by hand. A promise is a value representing the future result: you can chain <code>.then</code>, catch errors in one place, and combine promises (<code>Promise.all</code>, <code>race</code>, <code>allSettled</code>). <code>async</code>/<code>await</code> lets you write promise code that reads top to bottom, with ordinary <code>try</code>/<code>catch</code>; under the hood each <code>await</code> is a <code>.then</code>.</p>`}],
exr:"xh4",
vbest:{y:"8aGhZQkoFbQ",t:"What the heck is the event loop anyway? | Philip Roberts | JSConf EU",c:"JSConf",m:"26:53"},
vmore:[["Jake Archibald: In The Loop (JSConf, video)","https://www.youtube.com/watch?v=cCOL7MC4Pl0","tasks, microtasks and rendering, by a Chrome engineer"],["Loupe","http://latentflip.com/loupe/","Philip Roberts' tool that animates the call stack and queues for your own code"],["Tasks, microtasks, queues and schedules","https://jakearchibald.com/2015/tasks-microtasks-queues-and-schedules/","Jake Archibald's interactive article on the same ordering rules"]]});

MORE({id:"web.dom",
hook:{s:`<p>A product grid animates each card's <code>left</code> from 0 to 200px. On a laptop it's smooth; on a mid-range phone it stutters. Changing it to <code>transform: translateX(200px)</code> makes it smooth everywhere. On another page, a loop that reads <code>offsetHeight</code> and then sets <code>style.height</code> for 500 rows can freeze the tab for a second.</p>`,
 q:`What does the browser do between receiving HTML and showing pixels, and why are some changes so much more expensive than others?`,
 a:`the rendering pipeline: DOM and CSSOM, the render tree, layout, paint and composite, what blocks it, and which changes trigger which stages. You'll model reflows, event bubbling, list diffing and block layout.`},
obj:["Describe the critical rendering path from HTML and CSS to pixels, and what blocks it (CSS, synchronous scripts)","Say which stages a change triggers (layout, paint, composite) and avoid layout thrashing","Explain event capture and bubbling, delegation, and how frameworks diff a tree to update the DOM"],
pit:["Animating <code>width</code>, <code>top</code> or <code>left</code> (layout every frame) instead of <code>transform</code> and <code>opacity</code> (compositor only).","Interleaving DOM writes with reads of layout values like <code>offsetHeight</code> in a loop, forcing a synchronous layout each time; read everything first, then write.","Putting a plain <code>&lt;script&gt;</code> in the head, which stops HTML parsing until it downloads and runs; use <code>defer</code>.","Thinking <code>visibility: hidden</code> removes an element from layout: it still takes space; only <code>display: none</code> leaves the render tree."],
mcq:[["Which property is cheapest to animate?",["<code>width</code>","<code>top</code>","<code>background-color</code>","<code>transform</code>"],3,"<code>transform</code> (and <code>opacity</code>) can be handled by the compositor on the GPU without layout or paint. Geometry changes redo layout; colour changes redo paint."],
 ["A <code>&lt;script src=\"app.js\"&gt;</code> with no attributes sits in the <code>&lt;head&gt;</code>. What happens?",["It downloads in the background while parsing continues","HTML parsing stops until the script has downloaded and run","It runs after the page has loaded","It never runs"],1,"Classic scripts block the parser because they might change the document. <code>defer</code> downloads in parallel and runs after parsing, in order; <code>async</code> runs as soon as it arrives."],
 ["How do <code>display: none</code> and <code>visibility: hidden</code> differ?",["<code>display: none</code> deletes it from the DOM, <code>visibility: hidden</code> leaves it there","<code>display: none</code> takes up no space, <code>visibility: hidden</code> still does","<code>display: none</code> keeps its space, <code>visibility: hidden</code> gives it up","<code>display: none</code> hides only the text, <code>visibility: hidden</code> the whole box"],1,"Both elements stay in the DOM. With <code>display: none</code> an element leaves the render tree and gets no box at all; with <code>visibility: hidden</code> its box is laid out but not painted."],
 ["Why can one click listener on a <code>&lt;ul&gt;</code> handle clicks on every <code>&lt;li&gt;</code>, even ones added later?",["The browser notices new children and copies the listener to them","The click on an item bubbles up the tree and reaches the list","The list covers its items, so it gets the click instead of them","The listener checks the list for new items before each click"],1,"This is event delegation: the list hears every click that bubbles up and finds the clicked item through <code>event.target</code>. You need fewer listeners, and new items work without extra code. <code>stopPropagation()</code> stops the bubbling."],
 {k:"out",code:R`STAGE = {"width": 3, "top": 3, "color": 2, "background": 2,
         "transform": 1, "opacity": 1}
NAMES = {1: "composite", 2: "paint+composite",
         3: "layout+paint+composite"}
for change in (["opacity"], ["color", "transform"], ["transform", "width"]):
    print(NAMES[max(STAGE[p] for p in change)])`,a:"composite\npaint+composite\nlayout+paint+composite",why:"A frame does the most expensive stage any change needs, and every stage after it. One <code>width</code> change is enough to force layout for the whole frame."},
 {k:"out",code:R`class DOM:
    def __init__(self):
        self.dirty, self.layouts = False, 0
    def write(self):
        self.dirty = True
    def read(self):
        if self.dirty:
            self.layouts += 1
            self.dirty = False
d, e = DOM(), DOM()
for _ in range(5):
    d.write(); d.read()
for _ in range(5): e.read()
for _ in range(5): e.write()
e.read()
print(d.layouts, e.layouts)`,a:"5 1",why:"Reading a layout value after a write forces the browser to lay out immediately. Interleaving costs one layout per pair; batching all reads before all writes costs one (here, the final read)."},
 {k:"val",q:"The user clicks the <code>span</code>. How many handlers run?",code:R`parent = {"span": "button", "button": "li", "li": "ul",
          "ul": "body", "body": None}
handlers = {"button": "stop", "ul": "log", "body": "log"}
node, ran = "span", []
while node:
    if node in handlers:
        ran.append(node)
        if handlers[node] == "stop":
            break
    node = parent[node]`,a:"1",ev:"len(ran)",why:"The event bubbles from the span to the button, whose handler calls <code>stopPropagation()</code>, so the list and body handlers never see it."},
 {k:"pick",q:"This function decides whether an element gets a box in the render tree. Which line is wrong?",code:R`def in_render_tree(style):
    if style.get("display") == "none":
        return False
    if style.get("visibility") == "hidden":
        return False
    return True`,o:["line 2","line 4","Neither: both are right"],a:1,why:"Elements with <code>visibility: hidden</code> are still laid out and take up space; they just aren't painted. Only <code>display: none</code> (and non-visual elements like <code>head</code>) leave the render tree."}],
sum:`<p>The browser parses HTML into the DOM and CSS into the CSSOM, combines them into a render tree (everything that takes up space on the page), runs <b>layout</b> to compute every box's size and position, <b>paints</b> pixels into layers, and <b>composites</b> the layers on the GPU. CSS blocks rendering and classic scripts block parsing, so stylesheets go early and scripts get <code>defer</code>. Core Web Vitals (LCP, INP, CLS) measure how this feels to users.</p><p>Every DOM or style change re-runs part of the pipeline: geometry changes cost layout + paint + composite, colours cost paint + composite, <code>transform</code> and <code>opacity</code> only composite, once the element has a layer of its own. Reading a layout value after a write forces a synchronous layout, so batch reads before writes. Events travel down (capture) and up (bubble) the tree, which makes delegation possible; frameworks diff a virtual tree, using keys to match list items, to touch the real DOM as little as possible.</p>`,
gl:[["DOM","The tree of element objects built from the HTML."],["CSSOM","The tree of styles built from all the CSS."],["render tree","The elements that take up space, with their computed styles. display:none leaves an element out; visibility:hidden only makes it invisible, so it stays in."],["layout (reflow)","Computing the size and position of every box."],["paint","Filling in the pixels of each box (text, colours, borders, shadows) into layers."],["composite","Combining painted layers on the GPU; transforms and opacity can change here alone."],["layout thrashing","Alternating writes and layout reads so the browser must re-layout again and again."],["event bubbling","An event travelling from its target up through each ancestor."]],
q:[{q:"What is layout thrashing and how do you avoid it?",a:`<p>Browsers batch layout work until a frame is drawn. If code changes styles and then reads a layout value (<code>offsetHeight</code>, <code>getBoundingClientRect</code>), the browser must lay out immediately to answer; doing that in a loop forces a layout per iteration. Fix it by doing all reads first and then all writes, by using <code>requestAnimationFrame</code> to schedule writes, or by caching measurements. DevTools shows it as purple "Layout" blocks with a forced-reflow warning.</p>`},
 {q:"What is event delegation, and when is it useful?",a:`<p>Instead of a listener on every child, put one listener on a common ancestor and look at <code>event.target</code> (or <code>closest()</code>) to see which child was clicked. It works because most events bubble. It saves memory on long lists, and children added later work without new listeners. It doesn't work for events that don't bubble (like <code>focus</code>; use <code>focusin</code>), and a child that calls <code>stopPropagation()</code> hides its events.</p>`}],
exr:"xh5",
vbest:{y:"m-J-tbAlFic",t:"Life of a pixel (Chrome University 2019)",c:"Chrome for Developers",m:"36:43"},
vmore:[["Inside look at modern web browser, part 3 (Chrome for Developers)","https://developer.chrome.com/blog/inside-browser-part3","the renderer's parse, style, layout, paint and composite steps, illustrated"],["Rendering performance (web.dev)","https://web.dev/articles/rendering-performance","the pixel pipeline and which properties trigger which stages"],["Avoid large, complex layouts and layout thrashing (web.dev)","https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing","forced synchronous layouts, with fixes"]]});

MORE({id:"web.react",
hook:{s:`<p>A to-do app built with jQuery has grown to 3,000 lines. Ticking a box must update the list, the counter in the header, the "clear completed" button and the filter tabs, and every new feature adds another place that can fall out of sync. A rewrite in React replaces all of that with one rule: describe what the screen should look like for the current data, and let the framework work out what changed.</p>`,
 q:`How can "re-render everything when data changes" be both simple and fast?`,
 a:`UI = f(state): components are functions of props and state, React compares the new tree with the previous one (reconciliation, matching list items by key) and changes only what differs in the DOM. You'll build a tiny hooks runtime, reason about effects and keys, and compute minimal list moves.`},
obj:["Explain UI = f(state), components, props flowing down and events flowing up","Use state and effects correctly: immutable updates, dependency arrays, cleanup","Explain reconciliation and why stable keys matter for lists"],
pit:["Mutating state in place (<code>todos.push(x)</code>) instead of creating a new array: React compares references and may not re-render.","Leaving out dependencies of <code>useEffect</code>, so it uses stale values, or adding objects created every render, so it runs every time.","Using the array index as the key in a list that can be reordered or filtered: state and DOM nodes get attached to the wrong items.","Calling hooks inside conditions or loops: hooks are matched by call order, so the order must be the same every render."],
mcq:[["What does \"UI = f(state)\" mean in React?",["A component changes the page step by step whenever data changes","A component describes how the screen looks for the current data","The state is kept in the page itself, for example in its text","The page is loaded again from the server when the state changes"],1,"You never write \"add this li, change that text\". You return the whole description again, and React works out what has to change on the page."],
 ["A list of editable rows uses <code>key={index}</code>. The user deletes the first row. What goes wrong?",["React throws an error, because two rows now have the same key","React mixes up the rows, so half-typed text is in the wrong one","React builds all the rows again from scratch, which is slow","React doesn't update the list, because the keys look the same"],1,"Every remaining row moves up by one key, so React reuses the DOM nodes and the component state of the row that was there before. Use a stable id from the data as the key. An index only works for lists that never reorder, insert or delete."],
 ["When does <code>useEffect(fn, [userId])</code> run?",["After every render, with the current <code>userId</code> as its argument","After the first render, and after each one where <code>userId</code> changed","After the first render, and when the component is removed","Before the first render, and before each one where <code>userId</code> changed"],1,"The dependency array is compared with the previous render's. No array means every render; an empty array means only after mounting. The returned cleanup runs before the next effect and on unmount."],
 ["Why can't hooks be called inside an <code>if</code>?",["React runs hooks after rendering, when the <code>if</code> is already over","React finds each hook's state by the order of the calls","React can only follow conditions that are written in JSX","React would create new state each time the <code>if</code> is true"],1,"React keeps a list of slots per component and walks through it in order on each render. If one call is skipped, every hook after it reads the wrong slot. You'll build exactly this in the practice problem."],
 {k:"out",code:R`def should_run(prev, deps):
    return prev is None or deps is None or prev != deps

renders = [["u1"], ["u1"], ["u2"], None]
prev, ran = None, []
for i, deps in enumerate(renders):
    ran.append(should_run(prev if i else None, deps))
    prev = deps
print(ran)`,a:"[True, False, True, True]",why:"The first render always runs the effect. The second has the same dependencies, so it's skipped. The third changed <code>u1</code> to <code>u2</code>. The last has no dependency array (<code>None</code>), which means \"run after every render\"."},
 {k:"out",code:R`state = {"todos": ["a"]}
same = state
state["todos"].append("b")
print(state is same, state["todos"])
new = {**state, "todos": state["todos"] + ["c"]}
print(new is state, len(state["todos"]), len(new["todos"]))`,a:"True ['a', 'b']\nFalse 2 3",why:"Mutating keeps the same object, so a reference check (what React's <code>setState</code> and memo use) sees \"no change\". Spreading into a new object with a new list makes the change visible and leaves the old state untouched."},
 {k:"val",q:"A hooks runtime stores state in slots matched by call order. How many slots does it hold after two renders?",code:R`slots, i = [], 0

def use_state(initial):
    global i
    if i == len(slots):
        slots.append(initial)
    i += 1
    return slots[i - 1]

def render(show_extra):
    global i
    i = 0
    use_state("name")
    if show_extra:
        use_state("extra")
    use_state(0)

render(False)
render(True)`,a:"3",ev:"len(slots)",why:"The first render creates 2 slots (\"name\", 0). The second render calls three hooks, so a third slot appears, and the conditional hook now reads slot 1, which holds 0, not \"extra\": the bug that the rules of hooks prevent."},
 {k:"pick",q:"Clicking \"add\" doesn't re-render the list. Which line is the bug?",code:R`def add_todo(state, text):
    todos = state["todos"]
    todos.append(text)
    return {**state, "todos": todos}

def needs_render(old, new):
    return old["todos"] is not new["todos"]`,o:["line 2","line 3","line 4","line 7"],a:1,why:"<code>append</code> mutates the existing list, so old and new state share it and the reference check says nothing changed. Build a new list: <code>todos = state[\"todos\"] + [text]</code> (or <code>[...todos, text]</code> in JavaScript)."}],
sum:`<p>React describes UI as a function of state: components are functions that take props and return elements; data flows down through props and events flow up through callbacks. State lives in hooks (<code>useState</code>, <code>useReducer</code>) matched by call order, so hooks can't be conditional. Updates must create new objects, because React decides what changed by comparing references.</p><p>Side effects (fetching, subscriptions, timers) go in <code>useEffect</code>, which runs after render when its dependencies change and cleans up before the next run. On every update React reconciles the new element tree with the previous one: same type → update in place, different type → replace, and list items matched by <code>key</code>, which must be a stable id. Frameworks like Next.js add routing, server rendering and server components on top.</p>`,
gl:[["component","A function that takes props and returns a description of UI."],["props","Inputs passed from a parent component to a child; read-only."],["state","Data owned by a component that changes over time; changing it re-renders."],["hook","A function like useState or useEffect that gives a component state or effects, matched by call order."],["effect","Code that runs after rendering to sync with the outside world, with optional cleanup."],["reconciliation","Comparing the new element tree with the previous one to find out what has to change in the DOM."],["key","A stable identity for a list item so React can match it across renders."]],
q:[{q:"What happens when you call a state setter in React?",a:`<p>React schedules a re-render of that component (several updates in the same event are batched). On the re-render the component function runs again with the new state, returns new elements, and React reconciles them against the previous tree, committing only the DOM changes needed. If the new value is the same reference as the old one (<code>Object.is</code>), React can skip the render. That's why state must be updated immutably.</p>`}],
exr:"xh6",
vbest:{y:"Tn6-PIqc4UM",t:"React in 100 Seconds",c:"Fireship",m:"2:08"},
vmore:[["Thinking in React (react.dev)","https://react.dev/learn/thinking-in-react","the official walkthrough from mock-up to components and state"],["Preserving and resetting state (react.dev)","https://react.dev/learn/preserving-and-resetting-state","how position and keys decide which state survives a render"],["Synchronizing with effects: useEffect reference (react.dev)","https://react.dev/reference/react/useEffect","dependencies, cleanup and common mistakes"]]});

MORE({id:"web.ssr",
hook:{s:`<p>A marketing team's new site is a React single-page app. On a fast laptop it looks fine, but on a mid-range phone the first 3 seconds are a blank white screen while 900 KB of JavaScript downloads and runs, and a search engine that doesn't run JavaScript finds only an empty <code>&lt;div id="root"&gt;</code>. The engineers argue about SSR, SSG, ISR and "islands" for a week.</p>`,
 q:`Where should HTML be produced, and when: in the browser, on every request, or once at build time?`,
 a:`the rendering strategies (CSR, SSR, SSG, ISR, streaming, islands), what each costs in time to first content, interactivity, freshness and server load, and how hydration ties them together. You'll model timelines, revalidation and the JavaScript each strategy ships.`},
obj:["Describe CSR, SSR, SSG and ISR, and when each fits (SEO, personalisation, how often content changes)","Explain hydration, its cost, and how hydration mismatches happen","Compare strategies by time to first content, time to interactive, freshness and server cost"],
pit:["Using CSR for content pages that need search traffic and fast first paint (blogs, product pages).","Rendering per request (SSR) content that is the same for everyone and rarely changes, when SSG or a CDN cache would do.","Hydration mismatches from rendering differently on server and client (dates, <code>Math.random()</code>, <code>window</code> checks).","Assuming SSR makes a page interactive sooner: the HTML appears earlier, but buttons only work after the JavaScript has downloaded and hydrated."],
mcq:[["Which strategy fits a logged-in analytics dashboard best?",["SSG: the pages are built once and come quickly from a CDN","CSR: the data is personal, and search engines don't need to see it","ISR: each page is built again once a day in the background","Islands: the page is static, and only the menu is interactive"],1,"Per-user, fast-changing data can't be pre-built, and search engines can't see it anyway. CSR keeps hosting simple; SSR helps if first paint matters."],
 ["What is hydration?",["Filling an empty page with HTML that JavaScript builds in the browser","Making HTML from the server interactive by running its JavaScript","Sending the HTML in pieces, so that the first part shows early","Building a static page again once its data is out of date"],1,"The server sends ready HTML; the browser then runs the same components and attaches event handlers and state to that markup. Until hydration finishes, the page is visible but not interactive."],
 ["A news article page is the same for every reader and changes a few times a day. Which is the best default?",["SSR: build the HTML for each request, so that it's up to date","ISR: serve ready HTML from a CDN and rebuild it when it's old","CSR: send an empty page, and let the browser load the article","WebSockets: keep a connection open and push each new version"],1,"Ready HTML from a CDN is the fastest and cheapest. ISR rebuilds a page after a set time, or on demand when an editor publishes, without rebuilding the whole site. SSR would do the same work again for every reader."],
 ["What does an \"islands\" architecture (e.g. Astro) change?",["The page is split into parts that load as you scroll down","The page is static, and only interactive parts load JavaScript","The page is rendered in the browser, one component after another","The page is cut into frames, and each comes from another server"],1,"Most content pages are mostly static. Hydrating only the carousel or the cart button can cut the JavaScript by an order of magnitude."],
 {k:"out",code:R`def timeline(strategy, rtt=100, render=150, data=150, js=300, run=200):
    if strategy == "CSR":
        t = rtt + js + run + data
        return t, t
    if strategy == "SSR":
        html = rtt + data + render
        return html, html + js + run
    return rtt, rtt + js + run            # SSG from a CDN

for s in ("CSR", "SSR", "SSG"):
    print(s, *timeline(s))`,a:"CSR 750 750\nSSR 400 900\nSSG 100 600",why:"Each line shows (first content, interactive) in ms. CSR shows nothing until JavaScript has run and fetched data. SSR shows content much sooner but becomes interactive later than CSR here, because the JavaScript only starts after the HTML arrives. SSG is fastest on both."},
 {k:"out",code:R`version, built_at, pending = 1, 0, None
served = []
for t in [10, 70, 72, 80, 200]:
    if pending is not None and pending <= t:
        version, built_at, pending = version + 1, pending, None
    served.append(version)
    if pending is None and t - built_at > 60:
        pending = t + 5
print(served)`,a:"[1, 1, 1, 2, 2]",why:"At t=70 the page is older than 60 s: that visitor still gets version 1 (stale-while-revalidate) and triggers a rebuild finishing at 75. t=72 also gets version 1. From t=80 the new version is served. At t=200 it is stale again, so a new rebuild starts, but that visitor still sees version 2."},
 {k:"val",q:"Server and client render the same component. What path does the comparison report as the first mismatch?",code:R`def first_diff(a, b, path="root"):
    if a == b:
        return None
    if isinstance(a, str) or isinstance(b, str):
        return path
    for i, (x, y) in enumerate(zip(a[1], b[1])):
        found = first_diff(x, y, path + "/" + a[0] + str(i))
        if found:
            return found
    return path

server = ("div", [("h1", ["Hi"]), ("p", ["Today is Monday"])])
client = ("div", [("h1", ["Hi"]), ("p", ["Today is Tuesday"])])
result = first_diff(server, client)`,a:"root/div1/p0",ev:"result",why:"The heading matches; the paragraph's text differs because the date was computed separately on the server and in the browser. Time, randomness and browser-only APIs are the usual causes of hydration mismatches."},
 {k:"pick",q:"This chooses a strategy per page. Which line gives a wrong choice for a public blog post that never changes?",code:R`def choose(page):
    if page["per_user"]:
        return "CSR or SSR"
    if page["needs_seo"]:
        return "SSR"
    if page["changes_often"]:
        return "ISR"
    return "SSG"`,o:["line 2","line 4","line 6","line 7"],a:1,why:"A public post needs SEO but is the same for everyone, so it can be pre-built. Checking SEO before freshness sends every SEO page to SSR. Check <code>changes_often</code> first and return SSG/ISR for public pages; reserve SSR for pages that must be fresh on every request."}],
sum:`<p>CSR sends an almost empty page and lets JavaScript build it: cheap to host, good for app-like pages behind a login, slow to first content and weak for SEO. SSR renders HTML per request: fast first content and good SEO, at the cost of servers and a gap before hydration makes the page interactive. SSG builds HTML at deploy time and serves it from a CDN: fastest and cheapest, for content that is the same for everyone. ISR regenerates static pages after a revalidation period, serving the stale copy while it rebuilds.</p><p>Hydration is the bridge: the browser re-runs the components to attach behaviour to server HTML, so it costs JavaScript and CPU, and the server and client must render identically. Streaming SSR, React Server Components and islands reduce that cost by sending HTML progressively and shipping JavaScript only for the parts that are interactive. Choose per page, using TTFB, LCP and INP to judge.</p>`,
gl:[["CSR","Client-side rendering: the browser builds the page with JavaScript."],["SSR","Server-side rendering: HTML is generated on each request."],["SSG","Static site generation: HTML is generated once at build time."],["ISR","Incremental static regeneration: static pages rebuilt in the background after a revalidation period."],["hydration","Running the components in the browser to make server-rendered HTML interactive."],["islands architecture","Static HTML with small, independently hydrated interactive components."],["TTFB","Time to first byte: how long until the first byte of the response arrives."]],
q:[{q:"What do React Server Components change compared with classic SSR?",a:`<p>In classic SSR every component renders on the server <i>and</i> ships its JavaScript to the browser for hydration. Server Components run only on the server: they can read databases directly, and their code never reaches the browser; only components marked as client components ship JavaScript and hydrate. The result is less JavaScript, data fetching close to the data, and streaming of the rendered output, at the cost of a more complex mental model (what runs where, what can be passed between them).</p>`},
 {q:"How would you decide the rendering strategy for an e-commerce site?",a:`<p>Per page. Home, category and product pages need SEO and fast LCP and are mostly the same for everyone: SSG/ISR with on-demand revalidation when a product changes, with price and stock fetched or streamed separately if they change fast. Search results depend on the query: SSR with caching. Cart, checkout and account pages are per-user and not indexed: SSR or CSR behind the login. Keep interactive widgets small so hydration stays cheap.</p>`}],
exr:"xh7",
vbest:{y:"p02AIAoImzU",t:"WTF Do These Even Mean",c:"Web Dev Simplified",m:"13:44"},
vmore:[["Rendering on the Web (web.dev)","https://web.dev/articles/rendering-on-the-web","Google's comparison of every strategy, with timelines"],["Web Dev Simplified blog","https://blog.webdevsimplified.com/","written articles from the same teacher"]]});

MORE({id:"web.rest",
hook:{s:`<p>A mobile app shows a feed of posts, 20 at a time. Users report that when they scroll while new posts are arriving, some posts appear twice and others are skipped. Meanwhile, a flaky network makes the app retry "create order", and a few customers are charged twice.</p>`,
 q:`What makes an HTTP API predictable when lists change and requests get retried?`,
 a:`REST design: resources as nouns, HTTP methods as verbs, the right status codes, cursor pagination for changing lists, and idempotency keys for safe retries. You'll build a router, choose status codes and paginate a feed that changes underneath you.`},
obj:["Design resource URLs and map operations to HTTP methods and status codes","Explain statelessness, idempotency and why retries need idempotency keys","Paginate with cursors and keep APIs backward compatible with versioning"],
pit:["Putting verbs in URLs (<code>/getUser</code>, <code>/createOrder</code>) instead of using methods on resources (<code>GET /users/42</code>, <code>POST /orders</code>).","Returning 200 with <code>{\"error\": …}</code> in the body: clients, caches and monitoring all rely on the status code.","Offset pagination on lists that change: inserts shift every page, causing duplicates and gaps.","Retrying non-idempotent POSTs without an idempotency key, creating duplicate orders or payments."],
mcq:[["Which is the most RESTful way to fetch the orders of user 42?",["<code>GET /getOrders?user=42</code>","<code>GET /users/42/orders</code>","<code>POST /users/42/orders/list</code>","<code>GET /orders/fetch/42</code>"],1,"URLs name resources (nouns, plural, nested for ownership); the HTTP method says what to do with them."],
 ["A client sends a valid token but asks for another customer's invoice. Which status should the API return?",["401 Unauthorized, as the client isn't allowed to see it","403 Forbidden, or 404 to hide that the invoice exists","400 Bad Request, or 422 to say that the id is wrong","200 OK, with a message in the body that access is denied"],1,"401 means \"we don't know who you are\" (missing or bad credentials), and 403 means \"we know, and you're not allowed\". Many APIs return 404 instead, so that nobody learns that the invoice exists. The request itself is well formed, so 400 and 422 don't fit, and a 200 hides the error from clients and monitoring."],
 ["Which methods are idempotent?",["GET, PUT, DELETE","POST and PATCH","Only GET","All of them"],0,"Repeating a GET, a PUT (set to this value) or a DELETE leaves the server in the same state as doing it once. POST usually creates a new thing each time, so retries need an idempotency key."],
 ["Why is cursor pagination better than <code>?page=3</code> for a busy feed?",["It lets the client jump straight to any page, such as page 40","It continues after a given item, so new posts shift nothing","It loads the whole list once, so later pages come from memory","It counts the pages from the end, so old posts keep their page"],1,"With page numbers, a new item at the top pushes everything down, so the next page repeats an item. A cursor says \"continue after item 950\", which stays correct while the list changes and lets the database seek with an index. The price: you can't jump straight to page 40."],
 {k:"out",code:R`def status(method, found, valid=True):
    if not valid:
        return 422
    if method == "POST":
        return 201
    if not found:
        return 404
    return 204 if method == "DELETE" else 200

print(status("GET", True), status("POST", False), status("DELETE", True))
print(status("PUT", False), status("PATCH", True, valid=False))`,a:"200 201 204\n404 422",why:"Read → 200, create → 201 (with a Location header), delete with no body → 204, unknown resource → 404, well-formed but invalid data → 422."},
 {k:"out",code:R`posts = [5, 4, 3, 2, 1]              # newest first
page1 = posts[0:2]
posts.insert(0, 6)                    # a new post arrives
offset_page2 = posts[2:4]
cursor_page2 = [p for p in posts if p < page1[-1]][:2]
print(page1, offset_page2, cursor_page2)`,a:"[5, 4] [4, 3] [3, 2]",why:"The new post shifts every item down one place, so the offset-based page 2 repeats post 4. The cursor (\"older than 4\") continues exactly where the reader left off."},
 {k:"val",q:"The client retries the same payment twice after timeouts. How many charges exist at the end?",code:R`charges, seen = [], {}

def create_charge(idempotency_key, amount):
    if idempotency_key in seen:
        return seen[idempotency_key]
    charge = {"id": len(charges) + 1, "amount": amount}
    charges.append(charge)
    seen[idempotency_key] = charge
    return charge

for _ in range(3):
    create_charge("order-77-pay", 4999)
create_charge("order-78-pay", 1500)`,a:"2",ev:"len(charges)",why:"The three attempts share one idempotency key, so the server stores the first result and replays it. Only the different order creates a second charge. This is how payment APIs make POST safe to retry."},
 {k:"pick",q:"<code>PUT /users/42</code> is sent twice because of a retry, and the user ends up with two addresses. Which line breaks idempotency?",code:R`def put_user(db, user_id, body):
    user = db.setdefault(user_id, {"addresses": []})
    user["name"] = body["name"]
    user["addresses"].append(body["address"])
    return 200, user`,o:["line 2","line 3","line 4","line 5"],a:2,why:"PUT means \"replace the resource with this representation\", so doing it twice must give the same result. Appending is not idempotent; set <code>user[\"addresses\"] = [body[\"address\"]]</code>, or use POST to a sub-resource for adding."}],
sum:`<p>REST models an API as resources with URLs (<code>/users/42/orders</code>) and uses HTTP methods for actions: GET reads, POST creates, PUT replaces, PATCH updates part, DELETE removes. Status codes report the outcome (2xx success, 4xx the client's fault, 5xx the server's), and errors use a consistent body such as RFC 9457 problem details. Each request carries everything needed (statelessness), which makes scaling and caching easy.</p><p>Reliable APIs plan for change and failure: cursor pagination stays correct while lists change; idempotent methods and idempotency keys make retries safe; versioning and additive, backward-compatible changes keep old clients working; OpenAPI documents the contract. Most REST interview questions are really about these trade-offs.</p>`,
gl:[["resource","A thing the API exposes, named by a URL such as /orders/17."],["idempotent","Repeating the request has the same effect as sending it once."],["idempotency key","A client-chosen id that lets the server recognise and replay a retried request."],["cursor pagination","Paging by \"continue after this item\" instead of by offset."],["statelessness","Each request contains all the information needed; the server keeps no session between requests."],["OpenAPI","A standard format for describing an HTTP API's endpoints, parameters and schemas."]],
q:[{q:"What is the difference between PUT and PATCH?",a:`<p>PUT replaces the whole resource with the body you send: missing fields are cleared or reset, and sending it twice gives the same result (idempotent). PATCH applies a partial change, such as one field, using a format like JSON Merge Patch or JSON Patch. PATCH can be idempotent (set a field) or not (append to a list), so check the semantics. Many APIs use PATCH for edits because clients rarely have the full resource.</p>`}],
exr:"xh8",
vbest:{y:"-mN3VyJuCjM",t:"What Is REST API? Examples And How To Use It: Crash Course System Design #3",c:"ByteByteGo",m:"5:21"},
vmore:[["Good APIs vs bad APIs: 7 tips for API design (ByteByteGo, video)","https://www.youtube.com/watch?v=_gQaygjm_hg","idempotency, versioning, pagination and naming"],["RFC 9457: Problem Details for HTTP APIs","https://www.rfc-editor.org/rfc/rfc9457","the standard format for API error bodies"]]});

MORE({id:"web.fastapi",
hook:{s:`<p>A Flask endpoint reads <code>request.args["limit"]</code> and passes it straight to the database; one day someone sends <code>limit=lots</code> and the server returns a 500. The team moves to FastAPI and writes <code>def list_items(limit: int = 20)</code>: bad input now gets a clear 422, the docs page writes itself, and database sessions are injected with <code>Depends</code>. A month later the whole API freezes under load, because someone called a slow, blocking function inside an <code>async def</code> endpoint.</p>`,
 q:`How does a framework turn type hints into validation, and when does async help or hurt?`,
 a:`how FastAPI uses type hints and Pydantic to convert and validate input, dependency injection for shared resources like database sessions, and how async endpoints, sync endpoints and the thread pool behave under load. You'll build each piece in miniature.`},
obj:["Declare path, query and body parameters with type hints and understand how they are converted and validated (422 on bad input)","Use dependency injection (Depends) for shared resources like database sessions and auth","Choose between async def and def endpoints, and avoid blocking the event loop"],
pit:["Calling blocking code (<code>requests.get</code>, <code>time.sleep</code>, a sync database driver) inside <code>async def</code>: it freezes the event loop and every other request on that worker.","Returning ORM objects or internal fields directly instead of a response model, leaking data like password hashes.","Creating a database connection per request by hand instead of a dependency with cleanup (<code>yield</code>).","Running a single uvicorn worker in production and expecting it to use every CPU core."],
mcq:[["A FastAPI endpoint is <code>def get_item(item_id: int)</code> and the client requests <code>/items/abc</code>. What happens?",["The function gets the string \"abc\", as hints aren't checked","FastAPI answers with 422, and the function isn't called","The function fails with a ValueError, and the client gets a 500","FastAPI finds no matching route, so the client gets a 404"],1,"Path and query values arrive as text. Plain Python ignores type hints, but FastAPI uses them to convert the values, and answers with a 422 that lists the problems if that fails. The route itself did match, so it isn't a 404."],
 ["When should an endpoint be <code>async def</code>?",["When it does heavy calculations that should run in parallel","When everything that it waits for can be awaited","When it uses a blocking library, so that others aren't held up","When the client doesn't need to wait for the answer"],1,"That means an async database driver or <code>httpx.AsyncClient</code>, for example. A blocking call inside <code>async def</code> stops the single event loop, while a plain <code>def</code> endpoint runs in a worker thread, so blocking only ties up that thread. Heavy calculations belong in a separate process or a job queue."],
 ["What does <code>Depends(get_db)</code> give you?",["One result of <code>get_db</code>, made at start-up and shared by all requests","The result of <code>get_db</code>, which FastAPI calls once per request","The function <code>get_db</code> itself, which you call when you need it","A background task that runs <code>get_db</code> after the response is sent"],1,"FastAPI calls <code>get_db</code> (and whatever it depends on) for each request and reuses the result within that request. If <code>get_db</code> uses <code>yield</code>, the code after it runs as cleanup. Endpoints get database sessions, the current user and settings in this way, and tests can replace them with <code>app.dependency_overrides</code>."],
 ["Where do FastAPI's interactive docs at <code>/docs</code> come from?",["From an OpenAPI file that you write and keep up to date","From your routes, type hints and Pydantic models","From the docstrings, which have to describe each parameter","From the requests, headers and answers the app has seen so far"],1,"FastAPI builds an OpenAPI schema from them, and <code>/docs</code> displays it; a docstring only adds a description. The same type information drives validation and documentation, so the two can't drift apart."],
 {k:"out",code:R`import inspect

def list_items(category: str, limit: int = 20, in_stock: bool = False):
    return category, limit, in_stock

for name, p in inspect.signature(list_items).parameters.items():
    default = "required" if p.default is inspect.Parameter.empty else p.default
    print(name, p.annotation.__name__, default)`,a:"category str required\nlimit int 20\nin_stock bool False",why:"This is the information FastAPI reads from your function: each parameter's name, type hint and default. A parameter without a default is required; the hint says how to convert the incoming text."},
 {k:"out",code:R`def to_bool(text):
    t = text.lower()
    if t in ("true", "1", "yes", "on"):
        return True
    if t in ("false", "0", "no", "off"):
        return False
    raise ValueError(text)

print([to_bool(x) for x in ["True", "0", "on"]], bool("false"))`,a:"[True, False, True] True",why:"Query strings are text, and <code>bool(\"false\")</code> is True because any non-empty string is truthy. Frameworks parse booleans from a list of accepted words instead, as Pydantic does."},
 {k:"val",q:"Three requests arrive at once; each waits 1 second on I/O. The endpoint is <code>async def</code> but calls a blocking sleep. When does the last request finish (in seconds)?",code:R`def finish_times(n, io_secs, blocking):
    times, clock = [], 0
    for _ in range(n):
        if blocking:
            clock += io_secs
            times.append(clock)
        else:
            times.append(io_secs)
    return times

result = max(finish_times(3, 1, blocking=True))`,a:"3",ev:"result",why:"A blocking call inside an async endpoint holds the event loop, so the requests are served one after another: 1, 2, 3 seconds. With a real <code>await</code> all three would finish after about 1 second."},
 {k:"pick",q:"Which line will freeze every request on this worker under load?",code:R`import httpx, requests

async def weather(city: str):
    async with httpx.AsyncClient() as client:
        r1 = await client.get("https://api.example/now/" + city)
    r2 = requests.get("https://api.example/week/" + city)
    return r1.json(), r2.json()`,o:["line 3","line 4","line 5","line 6"],a:3,why:"<code>requests.get</code> is synchronous: inside <code>async def</code> it blocks the event loop until the response arrives. Use the async client for both calls, or make the endpoint a plain <code>def</code>."}],
sum:`<p>FastAPI reads your function signatures: path parameters, query parameters (simple typed arguments with defaults) and bodies (Pydantic models) are converted and validated from their type hints, and anything invalid gets a 422 with details before your code runs. The same information produces the OpenAPI schema and the <code>/docs</code> page. Response models control what goes back out.</p><p><code>Depends</code> builds per-request values (database sessions, the current user, settings) from small provider functions, each called once per request by default and cleaned up after. Endpoints can be <code>async def</code> (only if everything inside awaits) or <code>def</code> (run in a thread pool); blocking inside async freezes the worker. In production run several workers behind a reverse proxy; choose Flask for minimal apps and Django when you want an ORM, admin and auth built in.</p>`,
gl:[["path operation","A function registered for a method and path, such as @app.get(\"/items/{id}\")."],["Pydantic model","A class with typed fields that validates and converts incoming data."],["422 Unprocessable Content","The status for a well-formed request whose data fails validation."],["dependency injection","Declaring what a function needs and letting the framework build and pass it."],["ASGI","The async interface between Python web apps and servers like uvicorn."],["event loop","The single thread that runs async code by switching between tasks at each await."]],
q:[{q:"How would you structure a FastAPI project for a team?",a:`<p>Split by feature with <code>APIRouter</code> (users, orders), each with its routes, Pydantic schemas (separate input and output models), and a service layer that holds business logic; keep database access in a repository or ORM layer. Shared dependencies (DB session with <code>yield</code>, current user, settings via pydantic-settings) live in one module. Use Alembic for migrations, <code>TestClient</code> with <code>dependency_overrides</code> for tests, and run uvicorn workers behind a reverse proxy in a container.</p>`},
 {q:"Why does FastAPI return 422 rather than 400 for invalid input?",a:`<p>422 means the request was syntactically fine (valid JSON, correct content type) but the data didn't pass validation (a string where an int was expected, a value out of range). 400 is the usual answer when the server can't even parse the body, but FastAPI sends 422 for broken JSON too. Its 422 body lists each problem with its location (<code>[\"query\", \"limit\"]</code>), the message and the type, so clients can show precise errors.</p>`}],
exr:"xh9",
vbest:{y:"7AMjmCTumuo",t:"Python FastAPI Tutorial (Part 1): Getting Started - Web App + REST API",c:"Corey Schafer",m:"23:54"},
vmore:[["Python FastAPI Tutorial (Part 6): Completing CRUD (Corey Schafer, video)","https://www.youtube.com/watch?v=VyoGAoxQhxM","PUT, PATCH and DELETE with the right status codes"],["Concurrency and async/await (FastAPI docs)","https://fastapi.tiangolo.com/async/","when to use async def, explained by FastAPI's author"],["Dependencies (FastAPI docs)","https://fastapi.tiangolo.com/tutorial/dependencies/","the Depends system step by step"]]});

MORE({id:"web.auth",
hook:{s:`<p>A startup stores a JWT in <code>localStorage</code>, valid for 30 days. An employee leaves, and the team realises there is no way to log them out: the server never checks anything except the signature. A month later, an XSS bug in a comment widget lets an attacker's script read every visitor's token straight out of <code>localStorage</code>.</p>`,
 q:`How does a server remember who you are between requests, and what does each approach cost?`,
 a:`session cookies versus signed tokens (JWTs): where state lives, how revocation and expiry work, how to store credentials in the browser safely, and how short-lived access tokens with refresh tokens combine the best of both. You'll read, sign and verify JWTs and run sessions with timeouts.`},
obj:["Compare server-side sessions and stateless tokens: storage, scaling, revocation, expiry","Read and verify a JWT (header, payload, signature) and know what it does and doesn't protect","Store credentials safely in the browser (HttpOnly, Secure, SameSite cookies) and use short-lived tokens with refresh"],
pit:["Putting secrets or personal data in a JWT payload: it's only base64url-encoded, so anyone holding the token can read it.","Long-lived JWTs with no revocation: a stolen or leaked token stays valid until it expires.","Storing tokens in <code>localStorage</code>, where any injected script can read them; prefer HttpOnly cookies (with CSRF protection).","Trusting the token's <code>alg</code> header or comparing signatures with <code>==</code>; fix the algorithm on the server and use a constant-time compare."],
mcq:[["What does the server store with session-based auth?",["The key to sign each token, but nothing about the users","A record with the user and the expiry, under a random id","The user's password, which the cookie is compared with","A signed token that holds the user's name, role and expiry"],1,"The browser only holds the random, unguessable id in a cookie. Logging out or revoking means deleting the record, which is the big advantage over signed tokens that the server doesn't keep."],
 ["Anyone who gets a JWT can read its payload. Why?",["It's encrypted with the server's public key, which anyone can get","It's encoded and signed, but neither of these hides it","It's hashed with a fast algorithm, so it can be guessed quickly","It's encrypted, and the browser decrypts it for the page"],1,"The header and payload are base64url, which anyone can turn back into text. The signature only proves that nobody has changed them. So put in only what's fine to reveal: user id, roles, expiry."],
 ["Which cookie attributes should a session cookie have?",["<code>HttpOnly</code> alone, since it also encrypts the cookie","<code>HttpOnly</code>, <code>Secure</code> and <code>SameSite=Lax</code>, plus a sensible expiry","<code>Secure</code>, <code>SameSite=None</code> and a very long <code>Max-Age</code>","<code>Domain</code>, <code>Path=/</code> and <code>Max-Age=0</code>, to keep it on one site"],1,"<code>HttpOnly</code> keeps scripts away from the cookie, so XSS can't steal it. <code>Secure</code> keeps it off plain HTTP, and <code>SameSite</code> (<code>Lax</code> or <code>Strict</code>) leaves it out of most cross-site requests, a strong defence against CSRF. A <code>Max-Age</code> of 0 would delete the cookie at once, and a very long one gives a thief more time."],
 ["Why pair a short-lived access token with a refresh token?",["A stolen refresh token is harmless, as it expires in minutes","A stolen access token soon expires, and refreshing can be refused","The access token proves who you are, and the refresh token what you may do","The refresh token is a spare one, in case the access token gets lost"],1,"Access tokens are checked without a database lookup, so they're hard to revoke, but they only live for minutes. The refresh token is stored safely, is replaced after each use and can be revoked. So a leaked access token is soon useless, and most requests stay stateless."],
 {k:"out",code:R`import base64, json
header = {"alg": "HS256", "typ": "JWT"}
payload = {"sub": "u42", "role": "admin", "exp": 1700000000}
enc = lambda d: base64.urlsafe_b64encode(json.dumps(d, separators=(",", ":")).encode()).rstrip(b"=").decode()
token = enc(header) + "." + enc(payload) + ".signature"
middle = token.split(".")[1]
decoded = json.loads(base64.urlsafe_b64decode(middle + "=" * (-len(middle) % 4)))
print(decoded["role"], len(token.split(".")))`,a:"admin 3",why:"A JWT is three base64url parts joined by dots. Anyone can decode the middle one without any key: that's why the payload must never hold secrets. Only the signature needs the key."},
 {k:"out",code:R`import hashlib, hmac
key = b"server-key"
msg = b"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1NDIifQ"
sig = hmac.new(key, msg, hashlib.sha256).hexdigest()
tampered = msg.replace(b"NDIi", b"NDMi")
print(len(sig), hmac.compare_digest(sig, hmac.new(key, msg, hashlib.sha256).hexdigest()))
print(hmac.compare_digest(sig, hmac.new(key, tampered, hashlib.sha256).hexdigest()))`,a:"64 True\nFalse",why:"HMAC-SHA256 gives a 32-byte tag (64 hex characters). Recomputing it over the same bytes matches; changing even one character of the payload (here the user id) gives a completely different tag, so the server rejects it."},
 {k:"val",q:"A session has an idle timeout of 30 minutes and an absolute timeout of 8 hours. Requests arrive at these minutes after login. At which minute is the user first logged out?",code:R`def first_logout(times, idle=30, absolute=480):
    last = 0
    for t in times:
        if t - last > idle or t > absolute:
            return t
        last = t
    return None

result = first_logout([10, 35, 60, 100, 120])`,a:"100",ev:"result",why:"Each request refreshes the idle timer. The gap from 60 to 100 is 40 minutes, more than the 30-minute idle limit, so the session has expired by then. The absolute limit would end even a busy session after 8 hours."},
 {k:"pick",q:"This verifies an HS256 token. Which line is a security bug?",code:R`def verify(token, key):
    header, payload, sig = token.split(".")
    alg = json.loads(b64decode(header))["alg"]
    if alg == "none":
        return json.loads(b64decode(payload))
    expected = b64encode(hmac.new(key, (header + "." + payload).encode(), sha256).digest())
    return json.loads(b64decode(payload)) if hmac.compare_digest(expected, sig) else None`,o:["line 2","line 4","line 6","line 7"],a:1,why:"Trusting the token's own <code>alg</code> lets an attacker send an unsigned token with <code>\"alg\": \"none\"</code> and any payload. The server must decide the algorithm (here HS256) and reject everything else."}],
sum:`<p>With <b>sessions</b>, the server stores who you are and the browser holds only a random id in a cookie: easy to revoke (delete the record) and the data stays private, but every request needs a lookup in a shared store. With <b>tokens</b> such as JWTs, the server signs the claims (<code>sub</code>, <code>exp</code>, roles) and verifies the signature on each request without a lookup: easy to scale and use across services, but hard to revoke and readable by anyone who holds them.</p><p>Good practice combines them: short-lived access tokens, rotated refresh tokens that can be revoked, credentials in <code>HttpOnly; Secure; SameSite</code> cookies rather than <code>localStorage</code>, idle and absolute session timeouts, a server-chosen algorithm and constant-time signature checks. Passwords are hashed with a slow algorithm, and MFA or passkeys protect the login itself.</p>`,
gl:[["session","Server-side record of a logged-in user, found by a random id stored in a cookie."],["JWT","JSON Web Token: base64url header, payload and signature joined by dots."],["claim","A statement inside a token, such as sub (subject) or exp (expiry time)."],["HMAC","A keyed hash used to sign data so tampering can be detected."],["HttpOnly cookie","A cookie that JavaScript can't read, which protects it from XSS theft."],["refresh token","A longer-lived credential used only to get new access tokens; rotated and revocable."],["SameSite","A cookie attribute that controls whether it's sent on cross-site requests."]],
q:[{q:"How do you log a user out everywhere if you use JWTs?",a:`<p>Signed tokens can't be recalled, so you limit their lifetime and add a little state. Keep access tokens short (5–15 minutes) and revoke the refresh tokens (delete them, or bump a per-user token version that is embedded in tokens and checked on refresh). For immediate effect, keep a deny-list of token ids (<code>jti</code>) until they expire, or check a per-user "valid after" timestamp on sensitive operations. At that point you have reintroduced part of a session store, which is the honest trade-off.</p>`}],
exr:"xh10",
vbest:{y:"fyTxwIa-1U0",t:"Session Vs JWT: The Differences You May Not Know!",c:"ByteByteGo",m:"7:00"},
vmore:[["Why is JWT popular? (ByteByteGo, video)","https://www.youtube.com/watch?v=P2CPd9ynFLg","the structure of a JWT and when it fits"],["Session Management Cheat Sheet (OWASP)","https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html","cookie attributes, timeouts and session id rules"],["RFC 7519: JSON Web Token","https://datatracker.ietf.org/doc/html/rfc7519","the standard, including the registered claims"]]});

MORE({id:"web.oauth",
hook:{s:`<p>A photo-printing site wants to import your pictures from a cloud drive. The old way was to ask for your drive password, which gave the site full access to everything, forever, and it stored the password in its own database. Today you click "Connect", log in on the drive's own page, approve "read photos only", and the printing site never sees your password.</p>`,
 q:`How can an app get limited, revocable access to your account without ever seeing your password?`,
 a:`OAuth 2.0's authorization code flow with PKCE: the roles, scopes, the <code>state</code> parameter, the short-lived code exchanged for tokens, and how OpenID Connect adds "who is this user" with an ID token. You'll build both sides of the flow and refresh-token rotation.`},
obj:["Name OAuth's roles and walk through the authorization code flow with PKCE","Explain what state, PKCE, exact redirect URIs and short-lived codes each defend against","Distinguish OAuth (authorisation, access tokens) from OpenID Connect (authentication, ID tokens)"],
pit:["Using OAuth access tokens as proof of who the user is: use OpenID Connect's ID token for login.","Skipping or not checking <code>state</code>, which lets an attacker log a victim into the attacker's account (login CSRF).","Matching redirect URIs by prefix or pattern instead of exactly, which lets codes be sent to an attacker's page.","Using the implicit flow or putting tokens in URLs; use the authorization code flow with PKCE, even for single-page and mobile apps."],
mcq:[["In \"Sign in with Google\" for a recipe site, who is the authorization server?",["The recipe site, which asks for access to the account","The Google login service, which issues the tokens to the site","The user, who agrees to give the recipe site access","The Google API, which returns the user's name and picture"],1,"The client is the recipe site, the resource owner is the user, the authorization server is Google's login and consent service, and the resource server is the API holding the data."],
 ["What does PKCE protect against?",["Somebody who steals the access token and uses it at the API","Somebody who intercepts the code and exchanges it for tokens","Somebody who builds a copy of the login page to collect passwords","Somebody who guesses the user's password by trying many"],1,"At the start, the client sends a hash of a random secret; when it exchanges the code, it sends the secret itself. A code stolen on the way, for example by a malicious app on the same phone, is useless without it. A stolen access token would still work."],
 ["Why does the client send a random <code>state</code> and check it on the redirect back?",["To make sure that the authorization code wasn't changed on the way","To make sure that this browser started the login","To make sure that the user typed the right password","To make sure that the code is used only once"],1,"Without it, an attacker can send a victim a callback URL with the attacker's own code, which silently logs the victim into the attacker's account (login CSRF). The authorization server itself makes sure that a code works only once."],
 ["What does OpenID Connect add to OAuth 2.0?",["A refresh token, so that the user stays logged in for longer","An ID token, which tells the app who has logged in","A code verifier, so that a stolen code is useless","An encrypted channel, so that tokens can't be read on the way"],1,"OAuth answers \"may this app access these resources?\". OpenID Connect answers \"who just logged in?\", with a signed JWT that has claims such as <code>sub</code>, <code>iss</code>, <code>aud</code> and <code>exp</code>, and with a standard userinfo endpoint. Refresh tokens and PKCE already belong to OAuth."],
 {k:"out",code:R`import base64, hashlib
verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
digest = hashlib.sha256(verifier.encode()).digest()
challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode()
print(len(digest), len(challenge))
print(challenge)`,a:"32 43\nE9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",why:"This is the example from the PKCE standard (RFC 7636). The challenge is base64url of the SHA-256 of the verifier, without padding: 32 bytes become 43 characters. Only the challenge is sent at the start; the verifier is revealed only when exchanging the code."},
 {k:"out",code:R`from urllib.parse import urlencode, urlsplit, parse_qs
url = "https://auth.example/authorize?" + urlencode({
    "response_type": "code", "client_id": "app1",
    "redirect_uri": "https://app.example/cb", "scope": "openid photos.read",
    "state": "x7f2"})
q = parse_qs(urlsplit(url).query)
print(q["scope"], q["redirect_uri"][0])`,a:"['openid photos.read'] https://app.example/cb",why:"<code>urlencode</code> escapes the redirect URI and the space in the scope (<code>openid+photos.read</code>), and <code>parse_qs</code> decodes them again. The scope lists what the app is asking for; <code>openid</code> makes it an OpenID Connect login."},
 {k:"val",q:"An attacker intercepted code <code>c1</code> but doesn't know the verifier. What does the attacker's exchange return?",code:R`import base64, hashlib
def s256(v):
    return base64.urlsafe_b64encode(hashlib.sha256(v.encode()).digest()).rstrip(b"=").decode()

codes = {"c1": s256("real-verifier-from-the-app")}

def exchange(code, verifier):
    if code in codes and s256(verifier) == codes.pop(code):
        return "tokens"
    return "invalid_grant"

attacker = exchange("c1", "guessed-verifier")
app = exchange("c1", "real-verifier-from-the-app")`,a:"invalid_grant",ev:"attacker",why:"The hash of the guessed verifier doesn't match the stored challenge. Note that the code was also used up by that failed attempt (<code>pop</code>), so the app's own exchange fails too and it must restart the flow: codes are strictly single-use."},
 {k:"pick",q:"This checks the redirect URI when a client starts the flow. Which line lets an attacker steal codes?",code:R`REGISTERED = {"app1": ["https://app.example/cb"]}

def redirect_ok(client_id, redirect_uri):
    allowed = REGISTERED.get(client_id, [])
    return any(redirect_uri.startswith(u) for u in allowed)`,o:["line 1","line 4","line 5"],a:2,why:"A prefix check also accepts other pages of the same site, such as <code>https://app.example/cb/../go?to=evil.example</code>, and one of them may pass the code on. If somebody registers <code>https://app.example</code> without a path, even <code>https://app.example.evil.example</code> fits. Compare exactly: <code>redirect_uri in allowed</code>."}],
sum:`<p>OAuth 2.0 lets a user grant an app (the client) limited access, described by <b>scopes</b>, to their data on a resource server, without sharing their password. In the <b>authorization code flow with PKCE</b>, the client redirects the user to the authorization server with its client id, an exactly registered redirect URI, the scopes, a random <code>state</code> and a <code>code_challenge</code>; the user logs in and consents; the browser comes back with a short-lived, single-use code; the client exchanges code + <code>code_verifier</code> for an access token (and usually a refresh token).</p><p>Each piece blocks an attack: <code>state</code> stops login CSRF, PKCE makes stolen codes useless, exact redirect URIs stop codes being sent elsewhere, short lifetimes and refresh-token rotation limit stolen tokens. <b>OpenID Connect</b> adds authentication on top with a signed ID token. Machine-to-machine calls use the client credentials flow instead.</p>`,
gl:[["OAuth 2.0","A framework for delegated authorisation: an app gets scoped, revocable access tokens."],["OpenID Connect","An identity layer on OAuth that adds a signed ID token describing the user."],["scope","A named permission the client asks for, such as photos.read."],["authorization code","A short-lived, single-use code the client exchanges for tokens."],["PKCE","Proof Key for Code Exchange: a hashed secret that ties the code to the client that started the flow."],["state","A random value that ties the callback to the login this browser started."],["refresh token rotation","Issuing a new refresh token on each use and treating reuse of an old one as theft."]],
q:[{q:"What's the difference between an access token and an ID token?",a:R`<p>An access token is a key. An ID token is a statement about who has logged in.</p>
<p>The <b>access token</b> comes from OAuth and is meant for an API: whoever holds it may do certain things, for example read a calendar. My app only passes it on. OAuth alone doesn't tell my app who the user is.</p>
<p>The <b>ID token</b> was added by OpenID Connect and is meant for my app. It's a signed JWT: who the user is (<code>sub</code>), who says so (<code>iss</code>), for which app (<code>aud</code>) and until when (<code>exp</code>).</p>
<p>So for "Sign in with…" I use OpenID Connect, with the authorisation code flow and PKCE. I check the signature, <code>iss</code>, <code>aud</code>, <code>exp</code> and my <code>nonce</code>, and then start my own session. An ID token doesn't belong in an API call. And an access token doesn't prove who's there: it may have been issued for another app.</p>`},
 {q:"How do you handle OAuth in a single-page app?",a:`<p>Use the authorization code flow with PKCE (the implicit flow is deprecated). Better still, use a backend-for-frontend: a small server does the code exchange, keeps the tokens server-side, and gives the browser an HttpOnly session cookie, so no tokens are exposed to JavaScript. If the SPA must hold tokens, keep them in memory, use short lifetimes and refresh-token rotation, and protect against XSS.</p>`}],
exr:"xh11",
vbest:{y:"t18YB3xDfXI",t:"An Illustrated Guide to OAuth and OpenID Connect",c:"OktaDev",m:"16:36"},
vmore:[["OAuth 2.0 and OpenID Connect (in plain English) (OktaDev, video)","https://www.youtube.com/watch?v=996OiexHze0","the hour-long classic talk by Nate Barbettini"],["PKCE (OAuth 2.0 Simplified)","https://www.oauth.com/oauth2-servers/pkce/","how the code verifier and challenge work, step by step"]]});

MORE({id:"web.cors",
hook:{s:`<p>Your front end at <code>https://app.example.com</code> calls your own API at <code>https://api.example.com</code>. The request shows up in the API's logs with a 200, yet the browser console says <i>"blocked by CORS policy"</i> and your code never sees the data. Running the same request with <code>curl</code> works perfectly.</p>`,
 q:`If the server answered, why won't the browser let your code read the response, and why doesn't curl care?`,
 a:`the same-origin policy, what counts as an origin, how CORS headers let a server opt in, when the browser sends a preflight, how credentials change the rules, and why CORS protects users rather than your API. You'll make the browser's decision and answer preflights.`},
obj:["Define an origin (scheme, host, port) and explain what the same-origin policy blocks","Predict when a request is simple and when the browser sends a preflight OPTIONS request","Configure Access-Control-* headers correctly, including credentials and caching, and explain why CORS is not access control"],
pit:["Answering <code>Access-Control-Allow-Origin: *</code> together with credentials: browsers reject it; echo the specific allowed origin and add <code>Vary: Origin</code>.","Reflecting any <code>Origin</code> header back without checking it against an allow-list, which lets any site read your users' data with their cookies.","Thinking CORS protects the API: curl, scripts and servers ignore it. It only stops other sites' JavaScript from reading responses in a user's browser.","Forgetting to handle the OPTIONS preflight (or to list custom headers like <code>Authorization</code>), so only non-simple requests fail."],
mcq:[["Which pair is the same origin?",["<code>http://shop.example</code> and <code>https://shop.example</code>","<code>https://shop.example</code> and <code>https://shop.example:443/cart</code>","<code>https://shop.example</code> and <code>https://api.shop.example</code>","<code>https://shop.example:8080</code> and <code>https://shop.example</code>"],1,"An origin is scheme + host + port. 443 is the default port for https, so the second pair matches; a different scheme, subdomain or port is a different origin. The path doesn't matter."],
 ["Which request triggers a preflight?",["<code>GET</code> with no custom headers","A form-style <code>POST</code> with <code>Content-Type: application/x-www-form-urlencoded</code>","<code>PUT</code> with <code>Content-Type: application/json</code> and an <code>Authorization</code> header","Loading an image"],2,"PUT isn't a simple method, and JSON content type and Authorization aren't simple headers. The browser first asks with OPTIONS whether that method and those headers are allowed."],
 ["The API's logs show the request succeeded, but the browser reports a CORS error. What happened?",["The server noticed a foreign origin and sent back an empty answer","The browser got the answer, but refused to give it to the page","The browser stopped the request before it left the computer","The preflight failed, and the browser sent the request anyway"],1,"Simple requests are sent first and checked afterwards: here the answer had no matching <code>Access-Control-Allow-Origin</code> header. CORS doesn't stop such requests from happening (CSRF is a separate problem); it stops the page from reading the answer. After a failed preflight, the request itself isn't sent at all."],
 ["Why does <code>curl</code> work against an API that the browser blocks?",["curl uses your login, so the server trusts it more than a page","curl ignores the CORS headers, which only browsers enforce","curl asks the server for permission first, with a preflight","curl runs on your own computer, so it has the same origin"],1,"The rule protects a browser's user from the scripts of other sites, and curl runs no such scripts. In most cases the server answers both in the same way, and it's the browser that keeps the answer from the page. So CORS can't be your API's security: use authentication and authorisation on the server for that."],
 {k:"out",code:R`from urllib.parse import urlsplit
DEFAULT = {"http": 80, "https": 443}

def origin(url):
    u = urlsplit(url)
    return (u.scheme, u.hostname, u.port or DEFAULT[u.scheme])

a = origin("https://app.example.com/dashboard")
print(a == origin("https://app.example.com:443/api"))
print(a == origin("https://api.example.com/data"), a[2])`,a:"True\nFalse 443",why:"Writing the default port explicitly doesn't change the origin, and the path is ignored. A different host (even a subdomain of the same site) is a different origin."},
 {k:"out",code:R`SIMPLE_METHODS = {"GET", "HEAD", "POST"}
SIMPLE_HEADERS = {"accept", "accept-language", "content-language", "content-type"}
SIMPLE_TYPES = {"text/plain", "application/x-www-form-urlencoded", "multipart/form-data"}

def needs_preflight(method, headers):
    if method not in SIMPLE_METHODS:
        return True
    for name, value in headers.items():
        if name.lower() not in SIMPLE_HEADERS:
            return True
        if name.lower() == "content-type" and value not in SIMPLE_TYPES:
            return True
    return False

print(needs_preflight("POST", {"Content-Type": "text/plain"}),
      needs_preflight("POST", {"Content-Type": "application/json"}),
      needs_preflight("DELETE", {}))`,a:"False True True",why:"A POST with a form-like content type is simple. Sending JSON is not (the content type isn't on the list), and DELETE is never simple. That's why most JSON APIs see a preflight before every new kind of request."},
 {k:"val",q:"The policy allows <code>https://app.example</code> with credentials. Which origins can read the response (how many in <code>ok</code>)?",code:R`policy = {"origins": {"https://app.example"}, "credentials": True}

def allowed(origin, with_cookies):
    if origin in policy["origins"]:
        return True
    return "*" in policy["origins"] and not with_cookies

requests = [("https://app.example", True), ("https://evil.example", True),
            ("https://app.example", False), ("http://app.example", True)]
ok = [r for r in requests if allowed(*r)]`,a:"2",ev:"len(ok)",why:"Only the exact origin <code>https://app.example</code> is allowed, with or without cookies. <code>http://</code> is a different scheme, so a different origin."},
 {k:"pick",q:"This middleware adds CORS headers. Which line is a security hole?",code:R`def add_cors(request, response):
    origin = request.headers.get("Origin")
    response.headers["Access-Control-Allow-Origin"] = origin
    response.headers["Access-Control-Allow-Credentials"] = "true"
    response.headers["Vary"] = "Origin"
    return response`,o:["line 2","line 3","line 4","line 5"],a:1,why:"Echoing whatever Origin arrives, together with credentials, allows <i>every</i> website to read logged-in users' data. Check the origin against an allow-list before echoing it."}],
sum:`<p>Browsers isolate sites by <b>origin</b> (scheme + host + port): a script may send requests anywhere, but it can only <i>read</i> responses from its own origin. <b>CORS</b> lets a server relax that for chosen origins: it answers with <code>Access-Control-Allow-Origin</code> (a specific origin, or <code>*</code> for public data without credentials). Simple requests (GET/HEAD/POST with basic headers and form-like content types) are sent directly and checked afterwards; anything else first gets a <b>preflight</b> <code>OPTIONS</code> request asking about the method and headers, which the server answers with <code>Allow-Methods</code>, <code>Allow-Headers</code> and a <code>Max-Age</code> for caching.</p><p>Cookies need <code>Access-Control-Allow-Credentials: true</code> plus an explicit origin (never <code>*</code>) and <code>Vary: Origin</code> so caches keep responses apart. CORS is enforced by browsers to protect users; it doesn't authenticate anyone, so the API still needs real authorisation, and state-changing endpoints still need CSRF protection.</p>`,
gl:[["origin","The scheme, host and port of a URL, such as (https, app.example.com, 443)."],["same-origin policy","The browser rule that scripts can only read responses from their own origin."],["CORS","Cross-Origin Resource Sharing: headers a server sends to allow other origins to read its responses."],["preflight","An OPTIONS request the browser sends first to ask whether a non-simple request is allowed."],["simple request","A GET, HEAD or POST with only basic headers and form-like content types; no preflight."],["Access-Control-Allow-Credentials","Allows the response to a request with cookies to be read; requires an explicit origin."],["Vary: Origin","Tells caches the response differs by Origin, so one origin's answer isn't served to another."]],
q:[{q:"How do you configure CORS for an API used by your own front end and by third-party sites?",a:`<p>Keep an allow-list of origins. For your own front end (cookies), echo the request's origin only if it is on the list, with <code>Allow-Credentials: true</code> and <code>Vary: Origin</code>. For public, read-only, token-authenticated endpoints, <code>Allow-Origin: *</code> without credentials is fine. Answer OPTIONS preflights with the allowed methods and headers and a <code>Max-Age</code> to cache them. Often the simplest fix is to serve the API under the same origin (a <code>/api</code> path behind the same domain) so no CORS is needed.</p>`},
 {q:"What's the difference between CORS and CSRF?",a:`<p>CORS controls whether another site's script can <i>read</i> a response. CSRF is about another site making a user's browser <i>send</i> a state-changing request with their cookies; simple requests are sent even if CORS would block reading the answer. So CORS doesn't prevent CSRF: use SameSite cookies, CSRF tokens, or require a custom header or JSON content type (which forces a preflight).</p>`}],
exr:"xh12",
vbest:{y:"PNtFSVU-YTI",t:"Learn CORS In 6 Minutes",c:"Web Dev Simplified",m:"6:06"},
vmore:[["CORS in 100 Seconds (Fireship, video)","https://www.youtube.com/watch?v=4KHiSt0oLJ0","a quick recap of the same idea"],["Cross-Origin Resource Sharing (MDN)","https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS","the full rules, including which requests are simple"]]});

MORE({id:"web.websockets",
hook:{s:`<p>A trading dashboard polls <code>/prices</code> every second. With 50,000 users that's 50,000 requests a second, almost all returning "nothing changed", and prices still arrive up to a second late. Switching to WebSockets makes updates instant and cuts the traffic, until the team adds a second server and half the users stop receiving messages sent by users on the other server.</p>`,
 q:`How do you keep a two-way connection open between browser and server, and what changes when connections are long-lived?`,
 a:`how a WebSocket starts as an HTTP request and upgrades, the frame format, heartbeats and reconnection with backoff, and how to scale stateful connections with a pub/sub backbone. You'll compute the handshake, encode frames and fan messages out.`},
obj:["Describe the WebSocket upgrade handshake and how it differs from request/response HTTP","Read and write WebSocket frames (opcode, length, client masking)","Operate WebSockets at scale: heartbeats, reconnect with backoff and jitter, pub/sub between servers, and when SSE or polling is better"],
pit:["Keeping connection state on one server without a pub/sub layer, so users on different servers can't reach each other.","Reconnecting immediately in a tight loop after an outage, which floods the server the moment it comes back; use exponential backoff with jitter.","Not sending heartbeats: proxies and load balancers silently drop idle connections, and dead clients pile up.","Using WebSockets for one-way updates where Server-Sent Events (plain HTTP, automatic reconnect) would be simpler."],
mcq:[["How does a WebSocket connection start?",["As a new TCP connection on a port that's kept for WebSockets","As an HTTP request that asks the server to switch protocols","As a UDP handshake, which is then upgraded to TCP","As an HTTP request that the server leaves unanswered for now"],1,"The browser sends a GET with <code>Upgrade: websocket</code>, and the server answers <code>101 Switching Protocols</code>. After that, both sides can send frames over the same TCP connection at any time. Because it starts as HTTP, it uses ports 80 and 443 and works with TLS and most proxies."],
 ["When are Server-Sent Events (SSE) a better fit than WebSockets?",["When both sides send many small messages, as in a game","When only the server has news to send, as with live scores","When the messages are binary, as with audio or video","When the client sends more than the server, as with uploads"],1,"SSE is a one-way stream of text over plain HTTP, and the browser reconnects by itself. That suits notifications, live scores and the tokens of an LLM. WebSockets earn their extra complexity when the client also sends a steady stream of messages, or when the data is binary."],
 ["Chat users connected to server A don't receive messages from users on server B. What's the usual fix?",["Sticky sessions, so that each user stays on the same server","A shared pub/sub channel that all the servers listen to","A shared database in which both servers store the messages","Shorter heartbeats, so that lost messages are noticed sooner"],1,"Each server only knows its own sockets. A pub/sub backbone (Redis, NATS, Kafka) passes every message to all the servers, and each delivers it to its own connections. Sticky sessions don't help two people on different servers, and storing a message doesn't tell the other server that it's there."],
 ["Why do clients mask the frames they send?",["To keep the content secret from anyone who listens in","To keep proxies from mistaking the data for HTTP requests","To let the server check that nothing was changed on the way","To let the server tell which client a frame came from"],1,"An attacker's page could send bytes that look like an HTTP request, and a faulty proxy might then put a false answer into its cache. A random key for each frame makes the bytes unpredictable. It's no protection against eavesdroppers, because the key travels in the frame: that's the job of TLS (<code>wss://</code>)."],
 {k:"out",code:R`import base64, hashlib
GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
key = "dGhlIHNhbXBsZSBub25jZQ=="
accept = base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()
print(accept)
print(len(base64.b64decode(key)))`,a:"s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\n16",why:"This is the example from RFC 6455. The server proves it understood the WebSocket request by hashing the client's random 16-byte key with a fixed GUID and returning it as <code>Sec-WebSocket-Accept</code>."},
 {k:"out",code:R`payload = "Hi".encode()
mask = bytes([1, 2, 3, 4])
masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
frame = bytes([0x81, 0x80 | len(payload)]) + mask + masked
print(frame[0] & 0x0F, frame[1] & 0x7F, len(frame))
print(bytes(b ^ mask[i % 4] for i, b in enumerate(frame[6:])).decode())`,a:"1 2 8\nHi",why:"Byte 0 is FIN + opcode 1 (text); byte 1 has the mask bit and the length 2; then 4 bytes of mask key and 2 bytes of payload: 8 bytes. XOR with the same key undoes the mask."},
 {k:"val",q:"Reconnect delays use exponential backoff, capped at 30 s, with \"full jitter\" factors given (normally random). What is the total wait before the 5th attempt (the sum of the first 5 delays)?",code:R`def delays(n, base=1, cap=30, jitter=None):
    out = []
    for i in range(n):
        d = min(cap, base * 2 ** i)
        out.append(d * (jitter[i] if jitter else 1))
    return out

result = sum(delays(5, jitter=[1, 1, 0.5, 0.5, 1]))`,a:["25.0","25"],ev:"result",why:"Without jitter the delays are 1, 2, 4, 8, 16; the factors halve the third and fourth: 1 + 2 + 2 + 4 + 16 = 25. Random jitter spreads thousands of reconnecting clients over time instead of all retrying at once."},
 {k:"pick",q:"A chat server broadcasts a message to everyone in a room. Which line causes a crash when a client has disconnected?",code:R`def broadcast(rooms, room, sender, text):
    delivered = 0
    for conn in rooms[room]:
        if conn is not sender:
            conn.send(text)
            delivered += 1
    return delivered`,o:["line 3","line 4","line 5","line 7"],a:2,why:"Sending on a closed connection raises. Real servers wrap the send, remove dead connections from the room (often found by heartbeats), and carry on with the others."}],
sum:`<p>A WebSocket starts life as an HTTP GET with <code>Upgrade: websocket</code> and a random <code>Sec-WebSocket-Key</code>; the server replies <code>101 Switching Protocols</code> with <code>Sec-WebSocket-Accept</code> (SHA-1 of the key plus a fixed GUID, base64). From then on the TCP connection carries small frames in both directions: an opcode (text, binary, ping, pong, close), a length, a mask (required from clients) and the payload.</p><p>Long-lived connections change operations: each server holds thousands of stateful sockets, so messages for users on other servers travel over a pub/sub backbone; ping/pong heartbeats detect dead peers; clients reconnect with exponential backoff and jitter and resume from the last message id; authentication happens at connect time. For server-to-client streams, Server-Sent Events are simpler; for occasional updates, polling may be enough.</p>`,
gl:[["WebSocket","A full-duplex message channel over one TCP connection, started by an HTTP upgrade."],["101 Switching Protocols","The HTTP response that accepts the upgrade to WebSocket."],["frame","The unit on the wire: opcode, flags, length, optional mask key and payload."],["masking","XOR-ing client payloads with a random 4-byte key, required by the protocol."],["heartbeat","Periodic ping/pong messages that keep a connection alive and detect dead peers."],["exponential backoff with jitter","Waiting longer after each failure, with randomness, before reconnecting."],["Server-Sent Events","A one-way server-to-client stream over ordinary HTTP with automatic reconnection."]],
q:[{q:"In your drawing app, each move of the pen is sent over the WebSocket at once. On a weak line, the others see it later and later. Why, and what do you do?",a:R`<p>The page writes faster than the line can carry, and a WebSocket never leaves anything out. Say the pen sends 60 positions a second with 100 bytes each, so 6 KB, and the line manages 4 KB. Then 2 KB more wait every second. After a minute that's 120 KB, and what I draw now arrives 30 seconds later.</p>
<p><code>send()</code> doesn't complain: it puts the message into a buffer and returns at once. <code>ws.bufferedAmount</code> shows how much is still waiting in the browser.</p>
<p>So I collect the points, and the next bundle leaves only when the server has confirmed the last one. On a weak line, that makes fewer and bigger bundles, and nothing piles up. It's also less to carry: most of the 100 bytes were packing.</p>
<p>In a drawing, every point counts. For a mouse pointer, only the newest place matters, so I throw the older ones away.</p>`,f:[["The line breaks, and the page opens a new one. What happens to the points that were still waiting?","Whatever was in the buffer is gone, because it belongs to the old line. So the page keeps each bundle, with a number, until the server has confirmed it. After the reconnect it sends the missing one again, and the server ignores a number that it already has."],["Would WebRTC be better for this?","For the pointer, it can be. A WebRTC data channel can be told not to repeat lost packets and not to wait for the right order, so an old position never holds up a new one. For the drawing itself, every point must arrive, and in the right order. And WebRTC is more work to set up."]]},
 {q:"Your page loads the list of prices and then opens a WebSocket for the changes. Now and then, one price stays wrong until somebody reloads. Why?",a:R`<p>Because a change can fall into the gap between the two steps. The server reads the list, and a moment later the line is open. If a price changes in between, the list was too early for it and the line too late. The page never hears of it, until this price changes again.</p>
<p>So I turn the order round:</p>
<ul>
<li>Open the WebSocket first, and only collect what arrives.</li>
<li>When the line is open, load the list. It says how far it goes, for example "up to change 840".</li>
<li>Drop the collected changes up to 840, and apply the rest. From now on, each change goes onto the page at once.</li>
</ul>
<p>For that, the server numbers its changes. The numbers also help later: if 912 comes right after 910, one is missing, and the page loads the list again.</p>`,f:[["The list comes out of a cache and is ten seconds old. Does that still work?","Only because of the numbers. If the list goes up to change 790, and the first one that I've collected is 841, then 791 to 840 are missing. So the page loads the list again, past the cache. To notice it in a quiet minute too, I let the server name its newest number as soon as the line opens."],["Why doesn't the server send the list as the first message over the WebSocket?","It can, and then the page has less to do. But the gap only moves to the server: between reading the list and signing the page up for changes. So the server has to keep to the right order too. And I lose the cache: if 50,000 pages open at once, a CDN can hand out the list, while my servers would have to send it 50,000 times."]]}],
exr:"xh13",
vbest:{y:"2Nt-ZrNP22A",t:"WebSockets Crash Course - Handshake, Use-cases, Pros & Cons and more",c:"Hussein Nasser",m:"47:33"},
vmore:[["What really happens during a WebSockets connection (Hussein Nasser, video)","https://www.youtube.com/watch?v=5tBmkxpeTyE","the handshake and frames, seen in Wireshark"],["RFC 6455: The WebSocket Protocol","https://datatracker.ietf.org/doc/html/rfc6455","the specification, with the handshake example used here"]]});

MORE({id:"web.perf",
hook:{s:`<p>A shop's product page scores 98 in Lighthouse on the developer's laptop, but real-user data says the largest image appears after 4.8 seconds for half of mobile visitors, and the page jumps when a late banner pushes the "Buy" button down just as people tap it. Sales from mobile lag desktop by 30%.</p>`,
 q:`What makes a page feel slow to real users, and which fixes actually move the numbers?`,
 a:`the Core Web Vitals (LCP, INP, CLS) measured at the 75th percentile, and the toolbox behind them: send fewer bytes, cache aggressively with fingerprinted files, load the critical path first, and keep the main thread free. You'll rate field data, model a load waterfall and make caching decisions.`},
obj:["Explain LCP, INP and CLS, their thresholds, and why they're judged at the 75th percentile of real users","Use caching correctly: fingerprinted assets cached forever, HTML revalidated, ETags and stale-while-revalidate","Find and fix the critical path: fewer and smaller bytes, priorities, lazy loading, no layout shifts or long tasks"],
pit:["Optimising lab scores on a fast machine while ignoring field data from real (slower, mobile) users.","Long cache lifetimes on files whose names don't change: users keep old CSS/JS after a deploy. Fingerprint file names, then cache them for a year.","Lazy-loading the hero image: it's usually the LCP element and should load first (<code>fetchpriority=\"high\"</code>).","Images and embeds without width and height, and late-inserted banners, which shift the layout (CLS)."],
mcq:[["Which metric measures how quickly the page responds when the user clicks or types?",["LCP","CLS","INP","TTFB"],2,"Interaction to Next Paint: the delay from an input to the next frame showing its effect (good ≤ 200 ms). LCP measures loading, CLS visual stability."],
 ["Why are Core Web Vitals judged at the 75th percentile?",["So that half of the visits are faster and half are slower","So that a good score is true for three visits out of four","So that the slowest visit decides, however rare it is","So that only three quarters of the visits are measured"],1,"At p75, three visits in four are at least as good as the score says. An average or a median can look fine while people with slow phones or networks suffer, and if the slowest visit counted, one bad connection would decide."],
 ["You deploy new CSS and some users still see the old styling for days. What's the standard fix?",["Empty the CDN after each deploy, so that no old copy is left","Put a hash of the content into the file name of the CSS","Send a hash of the CSS as its <code>ETag</code>, and cache the file for a year","Mark the CSS as <code>immutable</code>, so that browsers ask for changes"],1,"A changed file gets a new name, such as <code>app.3f9a2c.css</code>, so it can be cached for a year (<code>max-age=31536000, immutable</code>). The small HTML is sent with <code>no-cache</code>, so it points to the newest file. Emptying the CDN doesn't reach the browsers' own caches, and an ETag isn't checked while the copy is fresh."],
 ["Which change most directly improves CLS?",["Loading the largest image first, with a high priority","Reserving space for images by setting their width and height","Splitting long tasks, so that clicks are answered sooner","Moving the files to a CDN, so that they arrive sooner"],1,"Things jump when content appears without space reserved for it. A width and height (or <code>aspect-ratio</code>) keep the box free, and embeds and late banners need the same. Loading the main image first helps LCP, and shorter tasks help INP."],
 {k:"out",code:R`import math

def p75(values):
    s = sorted(values)
    return s[math.ceil(0.75 * len(s)) - 1]

lcp = [1200, 1900, 2300, 2600, 3100, 4800, 2000, 1500]
v = p75(lcp)
rating = "good" if v <= 2500 else "poor" if v > 4000 else "needs improvement"
print(v, rating)`,a:"2600 needs improvement",why:"Sorted: 1200, 1500, 1900, 2000, 2300, 2600, 3100, 4800. The 75th percentile by nearest rank is the 6th value, 2600 ms, over the 2.5 s \"good\" threshold, even though most visits were fast."},
 {k:"out",code:R`import hashlib

def fingerprint(name, content):
    stem, ext = name.rsplit(".", 1)
    return stem + "." + hashlib.sha256(content).hexdigest()[:8] + "." + ext

a = fingerprint("app.css", b"body { color: black }")
b = fingerprint("app.css", b"body { color: black }")
c = fingerprint("app.css", b"body { color: navy }")
print(a == b, a == c, len(a))`,a:"True False 16",why:"The same content always gets the same name, so it can be cached forever; any change produces a new name. <code>app.</code> + 8 hex characters + <code>.css</code> is 16 characters."},
 {k:"val",q:"A response is 100 seconds old in the cache. What does the browser do: \"fresh\", \"stale-ok\" (serve it and refresh in the background) or \"revalidate\"?",code:R`def decide(cache_control, age):
    d = dict((p.strip().split("=") + [""])[:2] for p in cache_control.split(","))
    if "no-store" in d or "no-cache" in d:
        return "revalidate"
    max_age = int(d.get("max-age") or 0)
    swr = int(d.get("stale-while-revalidate") or 0)
    if age < max_age:
        return "fresh"
    return "stale-ok" if age < max_age + swr else "revalidate"

result = decide("max-age=60, stale-while-revalidate=120", 100)`,a:"stale-ok",ev:"result",why:"After 60 s the response is stale, but within the extra 120 s window the browser may serve it immediately while fetching a fresh copy in the background, so the user doesn't wait."},
 {k:"pick",q:"This adds attributes to the images of a product page. Which line hurts LCP?",code:R`def img_attrs(img, index):
    attrs = {"src": img["src"], "width": img["w"], "height": img["h"]}
    attrs["loading"] = "lazy"
    attrs["decoding"] = "async"
    if index == 0:
        attrs["alt"] = img["alt"]
    return attrs`,o:["line 2","line 3","line 4","line 5"],a:1,why:"The first (hero) image is usually the LCP element; lazy-loading it delays its download until layout. Lazy-load only images below the fold, and give the hero <code>fetchpriority=\"high\"</code>. (Every image needs alt text too, not just the first.)"}],
sum:`<p>Speed is judged by what real users experience, measured in the field and scored at the 75th percentile: <b>LCP</b> (largest contentful paint, good ≤ 2.5 s) for loading, <b>INP</b> (interaction to next paint, ≤ 200 ms) for responsiveness, and <b>CLS</b> (cumulative layout shift, ≤ 0.1) for visual stability. Lab tools like Lighthouse help you debug, but field data decides.</p><p>The fixes fall into a few groups: send fewer, smaller bytes (compression, modern image formats and sizes, less JavaScript, code splitting); deliver them sooner (CDN, HTTP/2 and 3, preconnect, fingerprinted assets cached for a year with HTML revalidated); load the critical path first (prioritise the LCP image, defer non-critical scripts, lazy-load below the fold); and keep the main thread free and the layout stable (break up long tasks, reserve space for images and late content).</p>`,
gl:[["LCP","Largest Contentful Paint: when the biggest text or image block in the viewport is rendered."],["INP","Interaction to Next Paint: how long the page takes to visibly respond to user input."],["CLS","Cumulative Layout Shift: how much visible content moves unexpectedly."],["field data (RUM)","Measurements from real users' browsers, as opposed to lab tests."],["fingerprinting","Putting a content hash in a file name so it can be cached forever."],["stale-while-revalidate","Serve a slightly stale cached response immediately and refresh it in the background."],["critical rendering path","The resources the browser must fetch and process before it can show the first meaningful content."]],
q:[{q:"How would you find out why a page's INP is poor?",a:`<p>Start from field data (CrUX, your RUM) to see which pages and interactions are slow and on which devices. Reproduce in DevTools' Performance panel with CPU throttling, record the interaction, and look for long tasks on the main thread: big event handlers, heavy re-renders, layout thrashing, third-party scripts. Fix by doing less work per interaction, yielding to the browser (break up tasks, <code>scheduler.yield()</code>/<code>setTimeout</code>), showing feedback first and deferring the rest, and moving heavy work to a web worker.</p>`,
 f:[["Until 2024, FID stood in its place. What does INP see that FID didn't?","FID looked only at the first tap, and only at how long it had to wait before the page began to work on it. INP looks at every tap and every key of the visit, and measures until the screen changes. In the end it reports nearly the slowest one. So a page that starts well and gets slow later could pass before, and now it can't."]]},
 {q:"On Monday, you repaired the slow photo. A week later, Google's report still says that the page is too slow. Did the repair fail?",a:R`<p>Probably not. The report doesn't show today, it puts the last 28 days together. After a week, at most about a quarter of the visits in it have seen the new page.</p>
<p>And it looks at the 75th percentile: the LCP is good only if three quarters of the visits have it within 2.5 seconds. Say 40% of the visits were slower than that before, and 10% are now. After seven days, three quarters of the mix are old and one quarter is new. That makes 32.5% slow visits, still too many. If all days are equally busy, it takes at least 14 days until it's down to 25%.</p>
<p>So I don't wait for the report. A small script measures the LCP of my own visitors, and I compare the days before and after Monday. If nothing has changed there, the repair did fail: people are waiting for something else.</p>`,f:[["Every single visit is faster now, but the 75th percentile has got worse. How can that be?","Other people are being counted. Before, many with a weak line left before the photo was there, so their long wait never got into the numbers. Now they stay, and count as slow. So compare like with like: the same country, the same kind of phone."],["How do you prove that it was your repair, and not just a quiet week?","I show the old page to half of the visitors for a few days, chosen by chance. Then both halves have the same days, and about the same mix of phones and networks. The only big difference is the repair."]]}],
exr:"xh14",
vbest:{y:"F0NYT7DIlDQ",t:"Understanding performance with Core Web Vitals",c:"Chrome for Developers",m:"8:47"},
vmore:[["Optimize for Core Web Vitals (Chrome for Developers, video)","https://www.youtube.com/watch?v=AQqFZ5t8uNc","a longer talk with concrete fixes for each metric"],["Web Vitals (web.dev)","https://web.dev/articles/vitals","definitions, thresholds and how they're measured"],["Prevent unnecessary network requests with the HTTP Cache (web.dev)","https://web.dev/articles/http-cache","Cache-Control, ETags and fingerprinted URLs"]]});

MORE({id:"web.a11y",
hook:{s:`<p>A bank's new "Transfer" form looks great. A blind customer using a screen reader hears "edit text, edit text, edit text, button" with no idea which field is which. A customer with a motor impairment who uses only the keyboard can't open the custom account dropdown. A user with low vision can't read the light grey hint text. The bank gets a legal complaint the same month.</p>`,
 q:`What does it take for a page to work for people who don't use it the way you do?`,
 a:`the four principles (perceivable, operable, understandable, robust), semantic HTML first, accessible names, keyboard support and focus order, colour contrast, and ARIA only to fill gaps. You'll compute contrast ratios, audit markup, focus order and accessible names.`},
obj:["Apply the WCAG principles: text alternatives, contrast, keyboard operability, clear labels and errors","Give every control an accessible name and build custom widgets with the right keyboard behaviour and ARIA states","Test accessibility with the keyboard, a screen reader and automated tools, knowing what each can and can't find"],
pit:["Reaching for ARIA first: a native <code>&lt;button&gt;</code>, <code>&lt;select&gt;</code> or <code>&lt;a href&gt;</code> gives you keyboard support and semantics for free (the first rule of ARIA).","Removing focus outlines (<code>outline: none</code>) without a visible replacement, so keyboard users can't see where they are.","Using colour alone to show errors or status (red border only); add text or an icon with a label.","Positive <code>tabindex</code> values, which create a confusing focus order different from the visual order."],
mcq:[["What is the first rule of ARIA?",["Give each element a role, so that screen readers know what it is","Use a native HTML element wherever one does the job","Give each control an <code>aria-label</code>, even if it has visible text","Use ARIA to add the keyboard support that HTML lacks"],1,"Native elements come with keyboard behaviour, focus and semantics. ARIA only changes what assistive technology is told; it adds no behaviour, and wrong ARIA is worse than none."],
 ["What contrast ratio does WCAG AA require for normal-size body text?",["2:1","3:1","4.5:1","7:1"],2,"4.5:1 for normal text and 3:1 for large text (about 24px, or 18.5px bold). AAA raises these to 7:1 and 4.5:1."],
 ["A shopping cart shows \"Item added\" in a corner without moving focus. How do screen-reader users find out?",["The reader notices any new text on the page and announces it","The message is in a live region, so the reader announces it","The message has an <code>aria-label</code>, which makes the reader announce it","The message has <code>tabindex=\"0\"</code>, which makes the reader jump to it"],1,"A live region (<code>aria-live=\"polite\"</code> or <code>role=\"status\"</code>) announces changes to its content without moving the focus. <code>polite</code> waits for a pause; <code>assertive</code> interrupts and should be rare. A label or a tabindex doesn't make the reader say anything by itself."],
 ["How much of accessibility can automated checkers like axe or Lighthouse find?",["About 90%, so a score of 100 means the page is accessible","About a third, such as missing alt text or low contrast","Hardly anything, as only a person can judge a page","Only the visual part, such as low contrast or small text"],1,"A tool sees that alt text is missing, but not whether it makes sense, or whether a custom widget works with the keyboard. So also go through the page with Tab and try a screen reader such as VoiceOver or NVDA. (The exact share depends on how you count.)"],
 {k:"out",code:R`def lin(v):
    c = v / 255
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

def lum(hex_colour):
    r, g, b = (int(hex_colour[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

def ratio(a, b):
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return round((hi + 0.05) / (lo + 0.05), 2)

print(ratio("#000000", "#ffffff"), ratio("#767676", "#ffffff") >= 4.5)`,a:"21.0 True",why:"Black on white is the maximum, 21:1. <code>#767676</code> on white is about 4.54:1, the lightest grey that still passes AA for body text; the popular <code>#777777</code> just fails at 4.48."},
 {k:"out",code:R`def focus_order(elements):
    positive = sorted((e for e in elements if e.get("tabindex", 0) > 0),
                      key=lambda e: e["tabindex"])
    natural = [e for e in elements
               if e.get("tabindex") == 0 or ("tabindex" not in e and e["focusable"])]
    return [e["id"] for e in positive + natural]

page = [{"id": "logo", "focusable": True}, {"id": "search", "focusable": True, "tabindex": 2},
        {"id": "card", "focusable": False}, {"id": "menu", "focusable": False, "tabindex": 0},
        {"id": "skip", "focusable": True, "tabindex": 1}, {"id": "hidden", "focusable": True, "tabindex": -1}]
print(focus_order(page))`,a:"['skip', 'search', 'logo', 'menu']",why:"Positive tabindex values come first in numeric order, then everything else in document order: natively focusable elements and those given <code>tabindex=\"0\"</code>. <code>-1</code> removes an element from the Tab order (it can still be focused by script). Positive values are why focus jumps around unexpectedly."},
 {k:"val",q:"How many images in this list fail the alt-text check?",code:R`images = [{"src": "logo.png", "alt": "Acme Bank"},
          {"src": "divider.png", "alt": ""},
          {"src": "chart.png"},
          {"src": "photo.jpg", "alt": "photo.jpg"},
          {"src": "team.jpg", "alt": "image"}]

def bad(img):
    alt = img.get("alt")
    if alt is None:
        return True
    return alt.lower() in ("image", "photo", "picture") or alt == img["src"]

failures = [i["src"] for i in images if bad(i)]`,a:"3",ev:"len(failures)",why:"<code>chart.png</code> has no alt at all, and <code>photo.jpg</code> and <code>team.jpg</code> have alt text that says nothing. An empty alt on the divider is correct: it marks the image as decorative so screen readers skip it."},
 {k:"pick",q:"A custom toggle is built from a <code>div</code>. Which line is the missing piece that makes it usable from the keyboard?",code:R`def toggle_attrs(on):
    return {"role": "switch",
            "aria-checked": "true" if on else "false",
            "aria-label": "Dark mode",
            "class": "toggle"}`,o:["<code>\"type\": \"button\"</code>, plus a handler for clicks","<code>\"aria-disabled\": \"false\"</code>, plus a focus style in the CSS","<code>\"aria-keyshortcuts\": \"Space\"</code>, plus a hint for the user","<code>\"tabindex\": \"0\"</code>, plus a handler for the Space key"],a:3,why:"ARIA only tells assistive technology what the div is. <code>tabindex=\"0\"</code> puts it into the Tab order, and the handler makes Space switch it. A native <code>&lt;button aria-pressed&gt;</code> or <code>&lt;input type=\"checkbox\"&gt;</code> has both built in, so it's the better starting point."}],
sum:`<p>Accessibility follows four principles (WCAG): <b>perceivable</b> (text alternatives, captions, 4.5:1 contrast, not colour alone), <b>operable</b> (everything works with a keyboard, visible focus, logical focus order, no traps, enough time), <b>understandable</b> (clear labels, instructions and error messages, predictable behaviour, the page language set) and <b>robust</b> (valid, semantic markup that assistive technology understands).</p><p>Semantic HTML does most of the work: headings in order, landmarks, real buttons and links, labels tied to inputs, alt text. Every control needs an accessible name (from its content, a label, <code>aria-labelledby</code> or <code>aria-label</code>). ARIA describes roles and states for custom widgets and announces dynamic changes through live regions, but adds no behaviour, so custom widgets need keyboard handling too. Test with the keyboard, a screen reader and automated tools; it's both good engineering and, in many countries, the law.</p>`,
gl:[["WCAG","Web Content Accessibility Guidelines; levels A, AA (the usual target) and AAA."],["screen reader","Software that reads the page aloud or to a braille display, such as VoiceOver or NVDA."],["accessible name","The text assistive technology announces for an element, e.g. a button's label."],["ARIA","Attributes (role, aria-*) that describe semantics and state to assistive technology."],["contrast ratio","How different text and background luminance are, from 1:1 to 21:1."],["focus order","The order in which Tab moves through interactive elements."],["live region","An area whose content changes are announced by screen readers."]],
q:[{q:"How do you test a page for accessibility?",a:`<p>Use the keyboard only: can you reach and operate everything, is focus always visible, is the order logical, can you escape dialogs? Use a screen reader on a key flow and listen for names, roles and states. Zoom to 200% and check reflow. Run automated checks (axe, Lighthouse) in CI to catch missing alt text, labels and contrast. Then involve people with disabilities in testing for the things tools can't judge.</p>`}],
exr:"xh15",
vbest:{y:"g2tzEil5TL0",t:"Why do semantics matter? -- #A11ycasts 08",c:"Chrome for Developers",m:"10:12"},
vmore:[["Just use button (A11ycasts #05, video)","https://www.youtube.com/watch?v=CZGqnp06DnI","what a native button gives you that a div doesn't"],["Learn Accessibility (web.dev)","https://web.dev/learn/accessibility","a free course from the Chrome team"],["Why you shouldn't use a div for everything (Kevin Powell, video)","https://www.youtube.com/watch?v=YAqRQoN8ykI","accessible buttons and navigation, built step by step"]]});

MORE({id:"web.typescript",
hook:{s:`<p>An order page crashes in production with <code>Cannot read properties of null (reading 'street')</code>. The API had started returning <code>shippingAddress</code> as <code>null</code> for digital products, and nothing in the JavaScript noticed. After the team adopts TypeScript with <code>strictNullChecks</code>, the editor underlines every place that forgets the null case, before the code ever runs. Then a different crash arrives: the API sends <code>"price": "9.99"</code> as a string, and TypeScript didn't catch it.</p>`,
 q:`What exactly does TypeScript check, and where does its protection stop?`,
 a:`static types for JavaScript: annotations and inference, structural typing, unions and narrowing, discriminated unions with exhaustive checks, generics and utility types, and why types vanish at run time so external data still needs validation. You'll check shapes, generate types and test assignability.`},
obj:["Explain what TypeScript checks at compile time and why types are erased at run time","Model data with interfaces, unions, optional properties and generics, and narrow unions safely","Use discriminated unions with exhaustive checks, and validate external data at run time"],
pit:["Using <code>any</code> to silence an error: it turns checking off for everything it touches. Use <code>unknown</code> and narrow.","Trusting types for data from outside (API responses, JSON, form input): TypeScript can't see it at run time; validate with zod or similar.","Type assertions (<code>as User</code>) on unverified data, which tell the compiler to believe something that may be false.","Missing a case in a union: add an exhaustive <code>switch</code> with a <code>never</code> check so new cases become compile errors."],
mcq:[["What happens to TypeScript types when the code runs?",["The browser checks them again before it runs the code","They no longer exist, as the compiler has removed them","They become checks that throw an error for a wrong value","They tell the browser how each value is stored in memory"],1,"The compiler checks the types and writes plain JavaScript without them. That's why an API that returns the wrong shape isn't caught at run time unless you validate the data yourself."],
 ["What's the difference between <code>any</code> and <code>unknown</code>?",["<code>any</code> accepts every value, <code>unknown</code> only <code>null</code> and <code>undefined</code>","<code>any</code> turns checks off, <code>unknown</code> must be narrowed before use","<code>any</code> is checked at run time, <code>unknown</code> isn't checked at all","<code>any</code> must be narrowed before use, <code>unknown</code> turns checks off"],1,"Both accept every value. With <code>any</code> you can then do anything unchecked; with <code>unknown</code> you first have to narrow it (<code>typeof</code>, <code>instanceof</code>, a validator). That makes <code>unknown</code> the safe choice for <code>JSON.parse</code> results and caught errors."],
 ["TypeScript accepts an object with extra properties where an interface is expected (when it isn't a fresh literal). Why?",["The compiler removes the extra properties in the assignment","A type fits if it has at least the required properties","An interface is only a hint, so its properties aren't checked","The object's type was declared to extend the interface"],1,"This is structural typing: compatibility is about the shape (which properties, with which types), not about names or <code>extends</code>. The extra properties stay in the object; the interface just doesn't mention them. Fresh object literals get an extra check for unknown properties, to catch typos."],
 ["What does a discriminated union like <code>{kind: \"circle\", r: number} | {kind: \"square\", side: number}</code> give you?",["A shape with an unknown <code>kind</code> is rejected at run time","After a check of <code>kind</code>, the compiler knows the other fields","All shapes have <code>r</code> and <code>side</code>, and the unused one is optional","The compiler fills in <code>kind</code>, based on the fields you set"],1,"The literal <code>kind</code> field is the discriminant: inside <code>case \"circle\"</code> the compiler knows there's an <code>r</code> and no <code>side</code>. With a <code>never</code> check in the default branch, a new member turns every switch that forgets it into a compile error. At run time, nothing is checked."],
 {k:"out",code:R`def ts_type(v):
    if isinstance(v, bool):
        return "boolean"
    if isinstance(v, (int, float)):
        return "number"
    if isinstance(v, str):
        return "string"
    if v is None:
        return "null"
    if isinstance(v, list):
        return (ts_type(v[0]) if v else "unknown") + "[]"
    return "object"

print([ts_type(x) for x in [True, 3, 2.5, "a", None, [1, 2], [], {"a": 1}]])`,a:"['boolean', 'number', 'number', 'string', 'null', 'number[]', 'unknown[]', 'object']",why:"JavaScript has one <code>number</code> type for ints and floats. Booleans must be tested before numbers because in Python <code>True</code> is an <code>int</code>. An empty array tells you nothing about its element type, so <code>unknown[]</code> is the honest answer."},
 {k:"out",code:R`def area(shape):
    kind = shape["kind"]
    if kind == "circle":
        return round(3.14159 * shape["r"] ** 2, 1)
    if kind == "square":
        return shape["side"] ** 2
    raise TypeError("unhandled kind: " + kind)

print(area({"kind": "circle", "r": 2}), area({"kind": "square", "side": 3}))
try:
    area({"kind": "triangle", "base": 2, "h": 3})
except TypeError as e:
    print(e)`,a:"12.6 9\nunhandled kind: triangle",why:"This is the runtime version of an exhaustive switch. In TypeScript the final branch would be <code>const _x: never = shape</code>, turning the missing <code>triangle</code> case into a compile error instead of a crash."},
 {k:"val",q:"This structural checker reports problems with an API response. How many errors does it find?",code:R`SCHEMA = {"id": int, "price": float, "title": str}

def errors(data):
    out = []
    for key, typ in SCHEMA.items():
        if key not in data:
            out.append(key + ": missing")
        elif not isinstance(data[key], typ) or isinstance(data[key], bool):
            out.append(key + ": expected " + typ.__name__)
    return out

result = errors({"id": 7, "price": "9.99", "extra": True})`,a:"2",ev:"len(result)",why:"<code>price</code> is a string, not a number, and <code>title</code> is missing; the extra field is fine under structural typing. TypeScript alone would never see this, because the data arrives at run time: this is what validators like zod do."},
 {k:"pick",q:"Which line throws away TypeScript's protection for this API response?",code:R`async function loadUser(id: string) {
  const res = await fetch("/api/users/" + id);
  const data = await res.json();
  const user = data as User;
  return user.address.street;
}`,o:["line 2","line 3","line 4","line 5"],a:2,why:"<code>res.json()</code> returns untyped data, and <code>as User</code> just tells the compiler to trust it. If <code>address</code> is null at run time, line 5 crashes. Parse with a validator (<code>UserSchema.parse(data)</code>) instead."}],
sum:`<p>TypeScript adds a static type checker to JavaScript: annotations where you want them, inference everywhere else, and compile-time errors when values don't fit. Types are <b>structural</b> (shape, not name), can be combined as unions (<code>\"draft\" | \"published\"</code>), made optional (<code>title?: string</code>) or generic (<code>Array&lt;T&gt;</code>), and transformed with utility types (<code>Partial</code>, <code>Pick</code>, <code>Omit</code>, <code>Record</code>). With <code>strictNullChecks</code>, <code>null</code> and <code>undefined</code> must be handled explicitly.</p><p>Unions are used safely by <b>narrowing</b>: <code>typeof</code>, <code>instanceof</code>, <code>in</code> checks, and discriminated unions with an exhaustive <code>never</code> check. Then the types are erased: nothing is checked at run time, so data crossing a boundary (APIs, JSON, forms, localStorage) must be validated with a runtime schema such as zod. Prefer <code>unknown</code> to <code>any</code> and validators to <code>as</code>.</p>`,
gl:[["type erasure","Types are removed when TypeScript compiles to JavaScript; nothing is checked at run time."],["structural typing","Compatibility is decided by shape (which properties, what types), not by declared names."],["union type","A value that can be one of several types, such as string | number."],["narrowing","Refining a union to a specific member using checks the compiler understands."],["discriminated union","A union whose members share a literal field (like kind) that identifies each member."],["never","The type with no values; used to prove a switch handles every case."],["unknown","A safe top type: anything can be assigned to it, but it must be narrowed before use."]],
q:[{q:"What are generics, and when would you write a generic function?",a:`<p>Generics are type parameters: <code>function first&lt;T&gt;(items: T[]): T | undefined</code> works for any element type while keeping the link between input and output, so <code>first([1, 2])</code> is a <code>number | undefined</code>. Write one when a function or type works the same way for many types (containers, API clients like <code>get&lt;T&gt;(url)</code>, utility helpers) and you want callers to keep precise types instead of <code>any</code>. Constraints (<code>T extends { id: string }</code>) say what the function needs from T.</p>`}],
exr:"xh16",
vbest:{y:"ahCwqrYpIuM",t:"TypeScript - The Basics",c:"Fireship",m:"12:01"},
vmore:[["TypeScript in 100 Seconds (Fireship, video)","https://www.youtube.com/watch?v=zQnBQ4tB3ZA","the shortest possible overview"],["Narrowing (TypeScript handbook)","https://www.typescriptlang.org/docs/handbook/2/narrowing.html","typeof, in, discriminated unions and exhaustiveness checking"],["Zod","https://zod.dev/","the most common library for runtime validation with inferred types"]]});

MORE({id:"web.graphql",
hook:{s:`<p>A mobile app's profile screen makes five REST calls (user, posts, comments per post, followers, settings) and downloads 200 KB of JSON to show 2 KB of information. The team adds a GraphQL endpoint and the screen becomes one query asking for exactly the fields it shows. Then the database graph lights up: the posts resolver runs one query per post to fetch each author, 101 queries for one screen.</p>`,
 q:`When does a client-driven query language beat fixed endpoints, and what new problems does it bring?`,
 a:`GraphQL's schema, queries and resolvers, the N+1 problem and DataLoader batching, query depth and cost limits, and how gRPC's Protocol Buffers over HTTP/2 suit service-to-service calls. You'll resolve selections, batch loads, measure query depth and encode protobuf varints.`},
obj:["Explain how a GraphQL query selects fields across related objects and how resolvers produce them","Fix the N+1 problem with batching and protect an API with depth and cost limits","Compare REST, GraphQL and gRPC (payloads, caching, streaming, tooling) and choose for a given client"],
pit:["Naive resolvers that fetch related objects one at a time (N+1 queries); batch with DataLoader.","Accepting arbitrarily deep or expensive queries: one nested query can ask for millions of objects. Enforce depth and cost limits, or allow only persisted queries.","Expecting HTTP caching to work as with REST: GraphQL usually POSTs to one URL, so caching needs persisted queries or a client cache.","Exposing gRPC straight to browsers: they can't speak native gRPC; use gRPC-Web or a gateway."],
mcq:[["What problem does GraphQL mainly solve for front ends?",["Slow database queries: all related tables are read in one join","Too much or too little data: you ask for exactly what you need","Repeated downloads: each response is cached under its own URL","Missing permissions: each user only gets what they may see or edit"],1,"The problem is called over-fetching and under-fetching. One query replaces several REST calls and leaves out unused fields, which matters most on slow mobile networks. HTTP caching gets harder, and fast database access and permissions are still the server's job."],
 ["What's the N+1 problem in GraphQL?",["A client needs N+1 requests, because each field has its own URL","One query for the list is followed by one more for each item","A query with N levels is split up and runs once for each level","The same query is sent N times, because responses aren't cached"],1,"Resolvers run per field and per object, so a list of 100 posts with their authors can take 101 database queries. DataLoader collects the keys requested in one tick and loads them with a single batched query."],
 ["Why do internal microservices often use gRPC?",["Its messages are plain text, and they're easy to read in logs","Its messages are compact, and client code comes from a schema","Its calls work in all browsers without an extra gateway","Its services share no schema, so each one can change as it likes"],1,"The shared Protocol Buffers schema is a strong contract, and with code generated from it, teams make fewer mistakes when their services talk to each other. The binary encoding is smaller and faster to parse than JSON, and HTTP/2 allows streaming in both directions. Browsers can't speak native gRPC, but internal services don't need that."],
 ["How do you protect a public GraphQL API from abusive queries?",["Switch off introspection, so that nobody can see the schema","Limit the depth and the estimated cost of every query","Batch database calls with DataLoader, so that queries stay cheap","Encrypt the traffic with HTTPS, so that queries can't be altered"],1,"One nested query (friends of friends of friends…) can ask for millions of objects, even with batching. A cost estimate (fields × list sizes) rejects it before it runs. Pagination, timeouts and rate limits per client help too, and some APIs accept only persisted, pre-approved queries."],
 {k:"out",code:R`def resolve(obj, sel):
    out = {}
    for field, sub in sel.items():
        v = obj.get(field)
        if sub is None or v is None:
            out[field] = v
        elif isinstance(v, list):
            out[field] = [resolve(x, sub) for x in v]
        else:
            out[field] = resolve(v, sub)
    return out

user = {"id": 1, "name": "Ann", "email": "ann@example.com",
        "posts": [{"title": "Hi", "body": "long text", "likes": 3}]}
print(resolve(user, {"name": None, "posts": {"title": None}}))`,a:"{'name': 'Ann', 'posts': [{'title': 'Hi'}]}",why:"The response mirrors the query's shape: only the requested fields come back, nested selections apply to each item of a list, and <code>email</code>, <code>body</code> and <code>likes</code> are never sent."},
 {k:"out",code:R`queries = []

def user_by_id(i):
    queries.append("SELECT user " + str(i))
    return {"id": i}

def users_by_ids(ids):
    queries.append("SELECT users " + str(sorted(set(ids))))
    return {i: {"id": i} for i in ids}

posts = [{"author": a} for a in [1, 2, 1, 3, 2]]
naive = [user_by_id(p["author"]) for p in posts]
n_naive = len(queries)
batched = users_by_ids([p["author"] for p in posts])
print(n_naive, len(queries) - n_naive, queries[-1])`,a:"5 1 SELECT users [1, 2, 3]",why:"Resolving each post's author separately costs one query per post (plus the one that loaded the posts: N+1). Collecting the keys first and loading them in one batch, de-duplicated, costs a single query."},
 {k:"val",q:"Servers reject queries deeper than some limit. What is the depth of this selection?",code:R`def depth(sel):
    return 1 + max((depth(s) for s in sel.values() if s), default=0)

query = {"user": {"name": None,
                  "friends": {"name": None,
                              "friends": {"name": None}}},
         "settings": {"theme": None}}
result = depth(query)`,a:"4",ev:"result",why:"<code>user</code> → <code>friends</code> → <code>friends</code> → <code>name</code> is four levels. Each extra \"friends\" level multiplies the work, which is why depth limits (often 7–10) are a standard protection."},
 {k:"pick",q:"This encodes an unsigned integer as a protobuf varint (7 bits per byte, low bits first, top bit set when more bytes follow). Which line is wrong?",code:R`def varint(n):
    out = bytearray()
    while True:
        byte = n & 0x7F
        n >>= 7
        if n:
            out.append(byte)
        else:
            out.append(byte)
            return bytes(out)`,o:["line 4","line 5","line 7","line 9"],a:2,why:"When more bytes follow, the continuation bit must be set: <code>out.append(byte | 0x80)</code>. Without it, 300 would encode as <code>2c 02</code> and decode as just 44; the correct encoding is <code>ac 02</code>."}],
sum:`<p><b>GraphQL</b> exposes one endpoint and a typed schema. Clients send queries that select exactly the fields they need across related objects (and mutations to change data, subscriptions for updates); the server runs a resolver per field. It shines when many different clients need different slices of a rich data graph, and it gives strong tooling through introspection. The costs: naive resolvers cause N+1 queries (fix with DataLoader batching and caching), arbitrary queries need depth and cost limits, HTTP caching is harder, and errors come back inside a 200 response.</p><p><b>gRPC</b> uses Protocol Buffers (a compact binary format defined by a schema, with generated clients) over HTTP/2, with unary and streaming calls: ideal between internal services. <b>REST</b> remains the simplest, most cacheable choice for public resource APIs. Many systems use all three: REST or GraphQL at the edge, gRPC inside.</p>`,
gl:[["schema","The typed description of every object, field, query and mutation a GraphQL API offers."],["resolver","The function that produces the value of one field."],["N+1 problem","One query for a list plus one query per item for a related field."],["DataLoader","A utility that batches and caches loads requested during one tick of execution."],["persisted query","A pre-registered query identified by a hash, so clients can't send arbitrary queries."],["Protocol Buffers","Google's schema-based binary serialisation format used by gRPC."],["varint","A variable-length integer encoding: 7 bits per byte with a continuation bit."]],
q:[{q:"When would you not choose GraphQL?",a:`<p>When the API is simple and resource-shaped, when HTTP caching through CDNs matters a lot (public, read-heavy content), when you serve file uploads and downloads mostly, or when the team can't invest in the extra machinery (schema design, DataLoader, cost limits, monitoring per resolver). For internal service-to-service calls, gRPC is usually a better fit; for public APIs used by many unknown clients, REST with good docs is easier to adopt.</p>`}],
exr:"xh17",
vbest:{y:"yWzKJPw_VzM",t:"What Is GraphQL? REST vs. GraphQL",c:"ByteByteGo",m:"5:15"},
vmore:[["What is RPC? gRPC introduction (ByteByteGo, video)","https://www.youtube.com/watch?v=gnchfOojMk4","the gRPC half of this lesson"],["Learn GraphQL (graphql.org)","https://graphql.org/learn/","the official introduction to queries, schemas and execution"],["Protocol Buffers encoding","https://protobuf.dev/programming-guides/encoding/","varints, field tags and wire types, explained by the protobuf team"]]});

}
