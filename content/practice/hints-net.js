// Networking, part 1 (internet, URLs, OSI, IP, DNS, TCP/UDP, handshake, HTTP, HTTP/2 and 3, TLS, sockets):
// exercises, new ladder problems and 3-level hints for the older problems. Part 2 is hints-net2.js.
{
// ---------- net.internet ----------
P({id:"xf17",tp:"net",c:"net.internet",t:"Packets, reassembly and TTL (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three small pieces of the internet. <code>packetize(msg, size)</code> splits a message into chunks of at most <code>size</code> characters and returns <code>(seq, total, chunk)</code> tuples, seq counting from 0. <code>reassemble(arrived)</code> takes packets in any order, possibly with duplicates, and returns the message, or <code>None</code> if any sequence number is missing (or nothing arrived). <code>hop(ttl, routers)</code> sends a packet through a list of routers: each router takes one off the TTL and drops the packet if it reaches 0, giving <code>"dropped at r2"</code>; a packet that passes every router gives <code>"delivered"</code>. Fill the blanks.`,
sig:"packetize(msg, size) / reassemble(arrived) / hop(ttl, routers)",
st:R`def packetize(msg, size):
    chunks = [msg[i:i + ___] for i in range(0, len(msg), size)]
    return [(seq, len(chunks), c) for seq, c in ___(chunks)]

def reassemble(arrived):
    if not arrived:
        return None
    total = arrived[0][1]
    got = {seq: c for seq, _, c in arrived}
    if len(got) ___ total:
        return None
    return "".join(got[i] for i in range(total))

def hop(ttl, routers):
    for r in routers:
        ttl -= 1
        if ttl ___ 0:
            return "dropped at " + r
    return "delivered"`,
T:[["packetize('Hello you', 4)","[(0, 3, 'Hell'), (1, 3, 'o yo'), (2, 3, 'u')]"],["packetize('', 3)","[]"],["reassemble([(1, 3, 'o y'), (2, 3, 'ou'), (0, 3, 'Hell')])","'Hello you'"],["reassemble([(0, 2, 'ab'), (0, 2, 'ab')])","None"],["reassemble(packetize('abcdefg', 2)[::-1])","'abcdefg'"],["reassemble([])","None"],["hop(64, ['r1', 'r2', 'r3'])","'delivered'"],["hop(2, ['r1', 'r2', 'r3'])","'dropped at r2'"],["hop(1, ['r1'])","'dropped at r1'"]],
h:["Each slice is size characters long.","You need the index next to each chunk.","Duplicates collapse in a dict, so count its keys."],
hz:["A message travels as numbered packets that may arrive shuffled or twice; the receiver files them by sequence number. Every IP packet also carries a TTL that each router lowers by one, so a packet caught in a routing loop dies instead of circling forever.","<code>packetize</code> slices <code>size</code> characters at a time and numbers the chunks with the built-in that pairs an index with each item. <code>reassemble</code> stores chunks in a dict keyed by seq, so a duplicate overwrites itself; the message is complete only when the dict holds exactly <code>total</code> keys. <code>hop</code> drops the packet as soon as the TTL hits zero.","Blanks: <code>size</code>, <code>enumerate</code>, <code>!=</code>, <code>==</code>."],
sol:R`def packetize(msg, size):
    chunks = [msg[i:i + size] for i in range(0, len(msg), size)]
    return [(seq, len(chunks), c) for seq, c in enumerate(chunks)]

def reassemble(arrived):
    if not arrived:
        return None
    total = arrived[0][1]
    got = {seq: c for seq, _, c in arrived}
    if len(got) != total:
        return None
    return "".join(got[i] for i in range(total))

def hop(ttl, routers):
    for r in routers:
        ttl -= 1
        if ttl == 0:
            return "dropped at " + r
    return "delivered"`,
why:`Counting packets instead of distinct sequence numbers would accept two copies of packet 0 as a complete two-packet message, which the fourth test catches. <code>traceroute</code> is built on <code>hop</code>: it sends packets with TTL 1, 2, 3… and each router that drops one sends back an ICMP "time exceeded" message, revealing itself.`,
w:["Join the chunks in arrival order.","Number the pieces, file them by number, and let TTL kill lost packets.",["slice size characters at a time","enumerate for sequence numbers","complete when distinct seqs == total","drop when TTL reaches 0"],"Checking len(arrived) == total, which a duplicate fools."]});

P({id:"nf26",tp:"net",c:"net.internet",t:"Store-and-forward: why packets beat one big message",d:"H",pr:2,
p:`A router must receive a whole packet before it forwards it (<b>store-and-forward</b>). A path is a list of links <code>(mbps, prop_ms)</code>: sending <code>b</code> bytes on a link takes <code>b * 8 / (mbps * 1000)</code> ms, then the bits need <code>prop_ms</code> to reach the other end. Each link sends one packet at a time, in order. Write <code>transfer_ms(size_bytes, links, packet_bytes)</code>: split the data into packets of <code>packet_bytes</code> (the last may be smaller) and return the time in ms, rounded to 3 decimals, until the last byte reaches the far end. A packet starts on a link when it has fully arrived there <b>and</b> the link has finished the previous packet.`,
sig:"transfer_ms(size_bytes, links, packet_bytes)",st:R`def transfer_ms(size_bytes, links, packet_bytes):
    pass`,
cons:["1 ≤ size_bytes ≤ 10⁷","1 ≤ len(links) ≤ 20","1 ≤ packet_bytes"],
T:[["transfer_ms(1500, [(12, 0)], 1500)","1.0"],["transfer_ms(15000, [(12, 0), (12, 0), (12, 0)], 15000)","30.0"],["transfer_ms(15000, [(12, 0), (12, 0), (12, 0)], 1500)","12.0"],["transfer_ms(3000, [(100, 5), (10, 20)], 1500)","27.52"],["transfer_ms(4000, [(8, 1)], 1500)","5.0"]],
h:["Track when each link becomes free again."],
hz:["With one big message every router waits for all of it before passing it on, so the transmission time is paid once per link. Small packets <b>pipeline</b>: while router 2 forwards packet 1, router 1 is already receiving packet 2. The slowest link then sets the pace.","Simulate packet by packet. For each packet, walk the links in order, keeping <code>ready</code> = when the packet is fully at the start of this link. It begins when both it is ready and the link is free; the link is busy for the transmission time; it arrives at the next hop after transmission plus propagation.","<code>free = [0.0] * len(links)</code>. For each packet (size <code>packet_bytes</code>, or the remainder for the last): <code>ready = 0.0</code>; per link <code>start = max(ready, free[j])</code>, <code>tx = sz * 8 / (mbps * 1000)</code>, <code>free[j] = start + tx</code>, <code>ready = start + tx + prop</code>. Return <code>round(ready, 3)</code> of the last packet."],
sol:R`import math

def transfer_ms(size_bytes, links, packet_bytes):
    n = math.ceil(size_bytes / packet_bytes)
    last = size_bytes - (n - 1) * packet_bytes
    free = [0.0] * len(links)
    ready = 0.0
    for i in range(n):
        sz = packet_bytes if i < n - 1 else last
        ready = 0.0
        for j, (mbps, prop) in enumerate(links):
            start = max(ready, free[j])
            tx = sz * 8 / (mbps * 1000)
            free[j] = start + tx
            ready = start + tx + prop
    return round(ready, 3)`,
why:`Tests 2 and 3 are the point: 15 KB over three 12 Mbps hops takes 30 ms as one message but 12 ms as ten packets, since after the first packet the hops work in parallel. Test 4 shows the slow 10 Mbps link becoming the bottleneck: the second packet has to wait for it.`,
w:["Add up size / bandwidth over all links once for the whole message.","Simulate each packet hop by hop; a link is a queue that serves one packet at a time.",["split into packets, last one smaller","start = max(arrived here, link free)","link busy for tx, next hop gets it after tx + prop","answer = arrival of the last packet"],"Forgetting that a packet may have to wait for the link to finish the previous one."]});

// ---------- net.url ----------
P({id:"xf18",tp:"net",c:"net.url",t:"Fix the relative-link resolver",d:"E",pr:1,kind:"bug",
p:`A browser turns every link on a page into a full URL using the page's URL as the base. <code>join(base, ref)</code> follows these rules: a ref with <code>://</code> is already absolute; <code>//host/x</code> keeps the base's scheme; <code>/x</code> keeps scheme and host; <code>?q</code> keeps the whole base path; anything else is relative to the base's <b>directory</b> (the path up to its last <code>/</code>). <code>normalize(path)</code> removes <code>.</code> segments and lets <code>..</code> remove the previous one (never going above the root). The code has three bugs. Find and fix them.`,
sig:"join(base, ref) / normalize(path)",
st:R`def split(url):
    scheme, rest = url.split("://", 1)
    rest, _, query = rest.partition("?")
    host, _, path = rest.partition("/")
    return scheme, host, "/" + path, query

def normalize(path):
    out = []
    for seg in path.split("/")[1:]:
        if seg == "..":
            out.pop()
        elif seg != ".":
            out.append(seg)
    return "/" + "/".join(out)

def join(base, ref):
    if "://" in ref:
        return ref
    scheme, host, path, query = split(base)
    if ref.startswith("//"):
        return scheme + "://" + ref
    if ref.startswith("/"):
        return scheme + "://" + host + normalize(ref)
    if ref.startswith("?"):
        return scheme + "://" + host + path + ref
    rpath, q, rquery = ref.partition("?")
    directory = path
    return scheme + "://" + host + normalize(directory + rpath) + q + rquery`,
setup:R`B = "https://shop.com/docs/guide/intro.html?v=2"`,
T:[["join(B, 'http://other.org/x')","'http://other.org/x'"],["join(B, '//cdn.shop.com/app.js')","'https://cdn.shop.com/app.js'"],["join(B, '/about')","'https://shop.com/about'"],["join(B, '?v=3')","'https://shop.com/docs/guide/intro.html?v=3'"],["join(B, 'setup.html')","'https://shop.com/docs/guide/setup.html'"],["join(B, '../api/./index.html?x=1')","'https://shop.com/docs/api/index.html?x=1'"],["join(B, '../../../../top')","'https://shop.com/top'"],["normalize('/a/./b/../c')","'/a/c'"]],
h:["A scheme-relative ref already starts with two slashes.","Which directory holds intro.html?","What does .. do at the root?"],
hz:["Relative links are resolved against the base URL, the way <code>cd</code> resolves paths against the current directory. <code>..</code> goes up one level but the root is as high as you can go.","Look at the <code>//</code> case: the ref already brings its two slashes, so only a colon belongs between scheme and ref. The relative case must drop the file name from the base path before appending. And <code>normalize</code> crashes on more <code>..</code> than there are segments.","Fix to <code>scheme + \":\" + ref</code>, <code>directory = path[:path.rfind(\"/\") + 1]</code>, and guard the pop with <code>if out:</code>."],
sol:R`def split(url):
    scheme, rest = url.split("://", 1)
    rest, _, query = rest.partition("?")
    host, _, path = rest.partition("/")
    return scheme, host, "/" + path, query

def normalize(path):
    out = []
    for seg in path.split("/")[1:]:
        if seg == "..":
            if out:
                out.pop()
        elif seg != ".":
            out.append(seg)
    return "/" + "/".join(out)

def join(base, ref):
    if "://" in ref:
        return ref
    scheme, host, path, query = split(base)
    if ref.startswith("//"):
        return scheme + ":" + ref
    if ref.startswith("/"):
        return scheme + "://" + host + normalize(ref)
    if ref.startswith("?"):
        return scheme + "://" + host + path + ref
    rpath, q, rquery = ref.partition("?")
    directory = path[:path.rfind("/") + 1]
    return scheme + "://" + host + normalize(directory + rpath) + q + rquery`,
why:`The rules are those of RFC 3986, and <code>urllib.parse.urljoin</code> implements them; knowing them explains why a link to <code>setup.html</code> on <code>/docs/guide/intro.html</code> goes to <code>/docs/guide/setup.html</code> and not to <code>/docs/guide/intro.html/setup.html</code>. Scheme-relative <code>//cdn…</code> links were once popular so a page could load assets over whichever of http or https it used.`,
w:["Glue the ref onto the end of the base URL.","Resolve like cd: keep what the ref doesn't replace, then clean up . and ..",["absolute → as is","// → base scheme","/ → base scheme and host","? → base path","else → base directory + ref, normalized"],"Using the full base path (with the file name) as the directory."]});

P({id:"nf27",tp:"net",c:"net.url",t:"What happens when you type a URL: redirects, HSTS, DNS and connections",d:"H",pr:2,
p:`Simulate a browser loading a URL. <code>dns</code> maps host → IP; <code>pages</code> maps <code>"scheme://host/path"</code> (no port) to <code>(status, value)</code>: for 301/302/307/308 the value is the <code>Location</code> (absolute, or a path on the same scheme and host), otherwise it is the body; a missing URL is <code>(404, "not found")</code>. Write <code>load(url, dns, pages, hsts=(), max_redirects=5)</code> returning <code>(final_url, status, body, stats)</code> where <code>stats = {"requests": …, "dns": …, "connections": …}</code>. Rules: an <code>http</code> URL whose host is in <code>hsts</code> is upgraded to https <b>before</b> any request; each host is looked up in DNS once (then cached; an unknown host raises <code>LookupError</code>); one connection per <code>(host, port)</code> is opened and reused, ports defaulting to 80/443; following more than <code>max_redirects</code> redirects raises <code>RuntimeError</code>. URLs here have no query string.`,
sig:"load(url, dns, pages, hsts=(), max_redirects=5)",st:R`def load(url, dns, pages, hsts=(), max_redirects=5):
    pass`,
setup:R`DNS = {"shop.com": "203.0.113.5", "www.shop.com": "203.0.113.5", "cdn.shop.com": "198.51.100.9"}
PAGES = {
    "http://shop.com/": (301, "https://shop.com/"),
    "https://shop.com/": (301, "https://www.shop.com/"),
    "https://www.shop.com/": (200, "home"),
    "https://www.shop.com/old": (301, "/new"),
    "https://www.shop.com/new": (200, "new page"),
    "https://cdn.shop.com/a": (302, "/b"),
    "https://cdn.shop.com/b": (302, "/a"),
}

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["0 ≤ max_redirects ≤ 20","every URL has the form scheme://host[:port]/path with scheme http or https"],
T:[["load('http://shop.com/', DNS, PAGES)","('https://www.shop.com/', 200, 'home', {'requests': 3, 'dns': 2, 'connections': 3})"],["load('http://shop.com/', DNS, PAGES, hsts={'shop.com'})","('https://www.shop.com/', 200, 'home', {'requests': 2, 'dns': 2, 'connections': 2})"],["load('https://www.shop.com/old', DNS, PAGES, max_redirects=1)","('https://www.shop.com/new', 200, 'new page', {'requests': 2, 'dns': 1, 'connections': 1})"],["load('https://www.shop.com/missing', DNS, PAGES)[1:3]","(404, 'not found')"],["err(lambda: load('https://cdn.shop.com/a', DNS, PAGES))","'RuntimeError'"],["err(lambda: load('http://shop.com/', DNS, PAGES, max_redirects=1))","'RuntimeError'"],["err(lambda: load('https://nope.shop.com/', DNS, PAGES))","'LookupError'"]],
h:["Loop: parse, upgrade, resolve, connect, request, then either return or follow the Location."],
hz:["Typing a URL starts a chain: HSTS may upgrade http to https without touching the network, DNS turns the host into an IP (cached), the browser opens a TCP (and TLS) connection to IP and port, or reuses one, sends the request, and follows redirects until it gets a real answer. Redirect loops are cut off by a limit.","Keep a DNS cache dict, a set of open <code>(host, port)</code> pairs and a redirect counter outside a <code>while True</code> loop. Each pass handles one request. A relative Location keeps the current scheme and host.","Each pass: split <code>scheme://hostport/path</code>; if http and host in hsts switch to https and drop the port; default the port; resolve once (count it, or raise <code>LookupError</code>); add the connection if new (count it); count the request; look up <code>pages.get(url, (404, \"not found\"))</code>. Not a redirect → return. Else <code>redirects += 1</code>, raise <code>RuntimeError</code> past the limit, and set <code>url</code> from the Location."],
sol:R`def load(url, dns, pages, hsts=(), max_redirects=5):
    cache, conns = {}, set()
    stats = {"requests": 0, "dns": 0, "connections": 0}
    redirects = 0
    while True:
        scheme, rest = url.split("://", 1)
        hostport, _, path = rest.partition("/")
        host, _, port = hostport.partition(":")
        if scheme == "http" and host in hsts:
            scheme, port = "https", ""
        port = int(port) if port else {"http": 80, "https": 443}[scheme]
        path = "/" + path
        if host not in cache:
            if host not in dns:
                raise LookupError(host)
            cache[host] = dns[host]
            stats["dns"] += 1
        if (host, port) not in conns:
            conns.add((host, port))
            stats["connections"] += 1
        stats["requests"] += 1
        url = scheme + "://" + host + path
        status, value = pages.get(url, (404, "not found"))
        if status not in (301, 302, 307, 308):
            return url, status, value, stats
        redirects += 1
        if redirects > max_redirects:
            raise RuntimeError("too many redirects")
        url = value if "://" in value else scheme + "://" + host + value`,
why:`The first two tests show what HSTS buys: without it the first request goes out over plain http on port 80 (where an attacker could tamper with the redirect), with it the browser goes straight to https and saves a round trip. Sites that redirect <code>shop.com</code> → <code>www.shop.com</code> pay one extra connection on every first visit.`,
w:["Do one request and return whatever comes back.","A loop that does one request per pass, with caches for DNS and connections and a counter for redirects.",["HSTS upgrade before anything else","DNS once per host","connection once per (host, port)","follow Location; relative keeps scheme and host","raise past max_redirects"],"Counting the first request as a redirect, so max_redirects=1 already fails on a single redirect."]});

// ---------- net.osi ----------
P({id:"xf19",tp:"net",c:"net.osi",t:"Layers and header overhead (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>LAYER</code> gives each protocol's OSI layer number and <code>HEADER</code> its header size in bytes (Ethernet's 18 = 14-byte header + 4-byte checksum trailer). A stack is listed top to bottom, e.g. <code>["TCP", "IP", "Ethernet"]</code>. <code>stack_ok(stack)</code>: every protocol sits on a strictly lower layer than the one above it. <code>wire_bytes(payload, stack)</code>: payload plus every header. <code>efficiency(payload, stack)</code>: payload as a percentage of the wire bytes, 1 decimal. <code>max_payload(mtu, stack)</code>: the MTU limits what goes inside the Ethernet frame, so subtract every header except Ethernet's. Fill the blanks.`,
sig:"stack_ok(stack) / wire_bytes(payload, stack) / efficiency(payload, stack) / max_payload(mtu, stack)",
st:R`LAYER = {"HTTP": 7, "DNS": 7, "TLS": 6, "TCP": 4, "UDP": 4, "IP": 3, "Ethernet": 2}
HEADER = {"Ethernet": 18, "IP": 20, "TCP": 20, "UDP": 8}

def stack_ok(stack):
    return all(LAYER[a] ___ LAYER[b] for a, b in zip(stack, stack[___:]))

def wire_bytes(payload, stack):
    return payload + sum(HEADER.get(p, 0) for p in stack)

def efficiency(payload, stack):
    return round(100 * payload / ___(payload, stack), 1)

def max_payload(mtu, stack):
    return mtu - sum(HEADER.get(p, 0) for p in stack if p ___ "Ethernet")`,
T:[["stack_ok(['HTTP', 'TLS', 'TCP', 'IP', 'Ethernet'])","True"],["stack_ok(['TCP', 'HTTP', 'IP'])","False"],["stack_ok(['TCP', 'UDP', 'IP'])","False"],["wire_bytes(1, ['UDP', 'IP', 'Ethernet'])","47"],["efficiency(1460, ['TCP', 'IP', 'Ethernet'])","96.2"],["efficiency(1, ['UDP', 'IP', 'Ethernet'])","2.1"],["max_payload(1500, ['TCP', 'IP', 'Ethernet'])","1460"],["max_payload(1500, ['UDP', 'IP', 'Ethernet'])","1472"]],
h:["Pair each protocol with the one just below it.","Strictly lower means equal layers fail too.","Reuse the function above."],
hz:["Encapsulation: each layer wraps the one above in its own header. Those headers are pure overhead, which is why tiny packets are inefficient and why the Maximum Transmission Unit (1500 bytes on Ethernet) leaves 1460 bytes for TCP data.","Pair neighbours by zipping the list with itself shifted by one. Efficiency divides by the wire size you already compute. The MTU counts the IP packet, so only the Ethernet header is left out of the subtraction.","Blanks: <code>&gt;</code>, <code>1</code>, <code>wire_bytes</code>, <code>!=</code>."],
sol:R`LAYER = {"HTTP": 7, "DNS": 7, "TLS": 6, "TCP": 4, "UDP": 4, "IP": 3, "Ethernet": 2}
HEADER = {"Ethernet": 18, "IP": 20, "TCP": 20, "UDP": 8}

def stack_ok(stack):
    return all(LAYER[a] > LAYER[b] for a, b in zip(stack, stack[1:]))

def wire_bytes(payload, stack):
    return payload + sum(HEADER.get(p, 0) for p in stack)

def efficiency(payload, stack):
    return round(100 * payload / wire_bytes(payload, stack), 1)

def max_payload(mtu, stack):
    return mtu - sum(HEADER.get(p, 0) for p in stack if p != "Ethernet")`,
why:`1460 is TCP's usual Maximum Segment Size (MSS), and 1472 is the largest UDP payload that avoids IP fragmentation on Ethernet. A one-byte payload (a keystroke over SSH, say) spends 46 of its 47 bytes on headers; real Ethernet even pads frames up to a 64-byte minimum.`,
w:["Treat the MTU as the payload size.","Every layer adds a header; the MTU covers IP and everything above.",["zip(stack, stack[1:]) for neighbours","strictly greater layer numbers","efficiency = payload / wire bytes","MTU minus non-Ethernet headers"],"Subtracting the Ethernet header from the MTU too (giving 1442)."]});

P({id:"nf28",tp:"net",c:"net.osi",t:"Dissect a frame layer by layer, like Wireshark",d:"H",pr:2,
p:`Write <code>dissect(frame)</code> for raw Ethernet frames, returning one summary line per layer. <b>Ethernet</b>: bytes 0–5 destination MAC, 6–11 source MAC, 12–13 EtherType → <code>"Ethernet src -> dst"</code> (MACs as lowercase <code>aa:bb:…</code>). EtherType 0x86DD adds <code>"IPv6 (not parsed)"</code>; anything but 0x0800 adds <code>"EtherType 0x0806"</code> (4 hex digits) and stops. <b>IPv4</b>: header length = low 4 bits of byte 0 × 4, total length = bytes 2–3, TTL byte 8, protocol byte 9, addresses bytes 12–15 and 16–19 → <code>"IPv4 src -> dst ttl=64"</code>. Protocol 6, <b>TCP</b>: ports, sequence number (bytes 4–7), header length = high 4 bits of byte 12 × 4, flags byte 13 → <code>"TCP 51000 -> 80 [SYN, ACK] seq=1000"</code>, flag names in the order FIN, SYN, RST, PSH, ACK, URG. Protocol 17, <b>UDP</b>: ports and length (bytes 4–5, header included) → <code>"UDP 53000 -> 53 len=10"</code>. Other protocols add <code>"IP proto 1"</code> and stop. Finally, if the TCP/UDP data is non-empty, add <code>"Payload 15 bytes"</code>. Careful: short frames are padded with zeros to 60 bytes, and headers can carry options.`,
sig:"dissect(frame)",st:R`def dissect(frame):
    pass`,
setup:R`F1 = bytes.fromhex("02000000000202000000000108004500002c12344000400600000a0000025db8d822c7380050000003e8000000006002ffff00000000020405b40000")
F2 = bytes.fromhex("02000000000102000000000208004500003712344000400600005db8d8220a0000020050c73800001b58000003f45018ffff00000000485454502f312e3120323030204f4b")
F3 = bytes.fromhex("02000000000202000000000108004600002212344000011100000a0000020808080801010101cf080035000a00001234000000000000000000000000")
F4 = bytes.fromhex("02000000000202000000000186dd60000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000")
F5 = bytes.fromhex("02000000000202000000000108004500001812344000400100000a0000020a0000010800000000000000000000000000000000000000000000000000")`,
cons:["14 ≤ len(frame) ≤ 1518","IPv4 and TCP/UDP headers are complete when present"],
T:[["dissect(F1)","['Ethernet 02:00:00:00:00:01 -> 02:00:00:00:00:02', 'IPv4 10.0.0.2 -> 93.184.216.34 ttl=64', 'TCP 51000 -> 80 [SYN] seq=1000']"],["dissect(F2)","['Ethernet 02:00:00:00:00:02 -> 02:00:00:00:00:01', 'IPv4 93.184.216.34 -> 10.0.0.2 ttl=64', 'TCP 80 -> 51000 [PSH, ACK] seq=7000', 'Payload 15 bytes']"],["dissect(F3)","['Ethernet 02:00:00:00:00:01 -> 02:00:00:00:00:02', 'IPv4 10.0.0.2 -> 8.8.8.8 ttl=1', 'UDP 53000 -> 53 len=10', 'Payload 2 bytes']"],["dissect(F4)","['Ethernet 02:00:00:00:00:01 -> 02:00:00:00:00:02', 'IPv6 (not parsed)']"],["dissect(F5)","['Ethernet 02:00:00:00:00:01 -> 02:00:00:00:00:02', 'IPv4 10.0.0.2 -> 10.0.0.1 ttl=64', 'IP proto 1']"],["dissect(F1[:12] + b'\\x08\\x06' + F1[14:])","['Ethernet 02:00:00:00:00:01 -> 02:00:00:00:00:02', 'EtherType 0x0806']"]],
h:["Cut the IP packet at its total length before looking inside."],
hz:["Each layer's header says how to find the next one: EtherType names the network protocol, the IP protocol field names the transport, and length fields say where each header ends. A dissector peels them off in order, which is decapsulation done on real bytes.","Work on slices: <code>ip = frame[14:]</code>, then <code>seg = ip[ihl:total]</code>. Cutting at the IP total length throws away the Ethernet padding; using the header-length fields (not a fixed 20) skips options. <code>struct.unpack(\"!H\", …)</code> reads big-endian 16-bit numbers.","Ethernet line; branch on EtherType. IPv4: <code>ihl = (ip[0] &amp; 15) * 4</code>, <code>total = struct.unpack(\"!H\", ip[2:4])[0]</code>, line with <code>ip[8]</code>. TCP: <code>sport, dport, seq = struct.unpack(\"!HHI\", seg[:8])</code>, <code>off = (seg[12] &gt;&gt; 4) * 4</code>, flags from <code>seg[13]</code>, <code>data = seg[off:]</code>. UDP: <code>data = seg[8:length]</code>. Add the payload line if <code>data</code>."],
sol:R`import struct

FLAGS = [(0x01, "FIN"), (0x02, "SYN"), (0x04, "RST"), (0x08, "PSH"), (0x10, "ACK"), (0x20, "URG")]

def mac(b):
    return ":".join("%02x" % x for x in b)

def dotted(b):
    return ".".join(str(x) for x in b)

def dissect(frame):
    out = ["Ethernet " + mac(frame[6:12]) + " -> " + mac(frame[0:6])]
    etype = struct.unpack("!H", frame[12:14])[0]
    if etype == 0x86DD:
        return out + ["IPv6 (not parsed)"]
    if etype != 0x0800:
        return out + ["EtherType 0x%04x" % etype]
    ip = frame[14:]
    ihl = (ip[0] & 0x0F) * 4
    total = struct.unpack("!H", ip[2:4])[0]
    ttl, proto = ip[8], ip[9]
    out.append("IPv4 " + dotted(ip[12:16]) + " -> " + dotted(ip[16:20]) + " ttl=" + str(ttl))
    seg = ip[ihl:total]
    if proto == 6:
        sport, dport, seq = struct.unpack("!HHI", seg[:8])
        off = (seg[12] >> 4) * 4
        names = [n for bit, n in FLAGS if seg[13] & bit]
        out.append("TCP %d -> %d [%s] seq=%d" % (sport, dport, ", ".join(names), seq))
        data = seg[off:]
    elif proto == 17:
        sport, dport, length = struct.unpack("!HHH", seg[:6])
        out.append("UDP %d -> %d len=%d" % (sport, dport, length))
        data = seg[8:length]
    else:
        return out + ["IP proto " + str(proto)]
    if data:
        out.append("Payload %d bytes" % len(data))
    return out`,
why:`F1 is a SYN with a 4-byte MSS option and 2 bytes of Ethernet padding: assume a 20-byte TCP header, or ignore the IP total length, and you report a phantom payload. F3 has a 24-byte IP header (an option) and TTL 1, the kind of packet traceroute sends. These are exactly the fields Wireshark's packet list shows.`,
w:["Assume every header is 20 bytes and the payload runs to the end of the frame.","Let each header's own length fields tell you where the next layer starts and where the data ends.",["Ethernet: MACs + EtherType","IPv4: ihl, total length, TTL, protocol","cut seg = ip[ihl:total]","TCP: data offset and flags; UDP: length","payload line only if data"],"Counting the zero padding of a short frame as payload."]});

// ---------- net.ip ----------
P({id:"xf20",tp:"net",c:"net.ip",t:"Fix the IPv4 address helpers",d:"E",pr:1,kind:"bug",
p:`Routers and firewalls treat IPv4 addresses as 32-bit numbers. <code>ip_to_int</code> and <code>int_to_ip</code> convert between dotted form and the number (first octet = highest byte). <code>mask(prefix)</code> is the netmask with the top <code>prefix</code> bits set (/24 → 255.255.255.0). <code>usable_range(cidr)</code> returns the first and last host addresses of the subnet: everything between the network address and the broadcast address (assume prefixes up to /30). <code>same_subnet(a, b, prefix)</code> says whether two hosts share a subnet. The code has three bugs. Find and fix them.`,
sig:"ip_to_int(ip) / int_to_ip(n) / mask(prefix) / usable_range(cidr) / same_subnet(a, b, prefix)",
st:R`def ip_to_int(ip):
    a, b, c, d = map(int, ip.split("."))
    return (a << 24) | (b << 16) | (c << 8) | d

def int_to_ip(n):
    return ".".join(str((n >> s) & 255) for s in (0, 8, 16, 24))

def mask(prefix):
    return (0xFFFFFFFF << prefix) & 0xFFFFFFFF

def usable_range(cidr):
    ip, p = cidr.split("/")
    p = int(p)
    net = ip_to_int(ip) & mask(p)
    bcast = net | (~mask(p) & 0xFFFFFFFF)
    return int_to_ip(net + 1), int_to_ip(bcast)

def same_subnet(a, b, prefix):
    return ip_to_int(a) & mask(prefix) == ip_to_int(b) & mask(prefix)`,
T:[["ip_to_int('192.168.1.10')","3232235786"],["int_to_ip(3232235786)","'192.168.1.10'"],["int_to_ip(mask(24))","'255.255.255.0'"],["int_to_ip(mask(20))","'255.255.240.0'"],["mask(0)","0"],["usable_range('192.168.1.77/24')","('192.168.1.1', '192.168.1.254')"],["usable_range('10.1.2.3/30')","('10.1.2.1', '10.1.2.2')"],["usable_range('172.16.5.4/22')","('172.16.4.1', '172.16.7.254')"],["[same_subnet('10.0.1.5', '10.0.2.9', 16), same_subnet('10.0.1.5', '10.0.2.9', 24)]","[True, False]"]],
h:["Which octet comes out first in the dotted string?","How many zero bits does a /24 mask end with?","Can a host use the broadcast address?"],
hz:["An IPv4 address is 32 bits written as four bytes, most significant first. A /n prefix means the top n bits are the network part; the mask has those bits set. The all-zeros host (network address) and all-ones host (broadcast) aren't assignable.","<code>int_to_ip</code> must emit the highest byte first, so the shift amounts must go from big to small. The mask needs <code>32 - prefix</code> zero bits at the bottom, not <code>prefix</code>. The last usable host is one below the broadcast address.","Fix to <code>(24, 16, 8, 0)</code>, <code>0xFFFFFFFF &lt;&lt; (32 - prefix)</code>, and <code>int_to_ip(bcast - 1)</code>."],
sol:R`def ip_to_int(ip):
    a, b, c, d = map(int, ip.split("."))
    return (a << 24) | (b << 16) | (c << 8) | d

def int_to_ip(n):
    return ".".join(str((n >> s) & 255) for s in (24, 16, 8, 0))

def mask(prefix):
    return (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF

def usable_range(cidr):
    ip, p = cidr.split("/")
    p = int(p)
    net = ip_to_int(ip) & mask(p)
    bcast = net | (~mask(p) & 0xFFFFFFFF)
    return int_to_ip(net + 1), int_to_ip(bcast - 1)

def same_subnet(a, b, prefix):
    return ip_to_int(a) & mask(prefix) == ip_to_int(b) & mask(prefix)`,
why:`<code>same_subnet</code> is the decision every host makes before sending: same subnet → deliver directly (ARP for the MAC), different → hand the packet to the default gateway. Note that in Python <code>&amp;</code> binds tighter than <code>==</code>, so it needs no brackets, unlike in C. The <code>&amp; 0xFFFFFFFF</code> matters because Python ints don't wrap at 32 bits.`,
w:["Print octets in whatever order the shifts happen to produce.","Masks are bit patterns: AND with the mask gives the network, OR with its complement gives the broadcast.",["highest byte first: shifts 24, 16, 8, 0","mask = all ones shifted left by 32 - prefix","first host = network + 1","last host = broadcast - 1"],"Shifting the mask by prefix, which gives 255.0.0.0 for a /24."]});

P({id:"nf29",tp:"net",c:"net.ip",t:"Classify an IPv4 address",d:"E",pr:1,
p:`Write <code>classify(ip)</code> returning which special range an IPv4 address falls in: <code>"loopback"</code> (127.0.0.0/8), <code>"private"</code> (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), <code>"link-local"</code> (169.254.0.0/16, self-assigned when DHCP fails), <code>"shared"</code> (100.64.0.0/10, used by carrier-grade NAT), <code>"multicast"</code> (224.0.0.0/4) or else <code>"public"</code>.`,
sig:"classify(ip)",st:R`def classify(ip):
    pass`,
cons:["ip is a valid dotted IPv4 address"],
T:[["[classify(x) for x in ['10.1.2.3', '192.168.0.5', '127.0.0.1', '8.8.8.8']]","['private', 'private', 'loopback', 'public']"],["[classify(x) for x in ['172.16.0.1', '172.31.255.255', '172.32.0.1', '172.15.0.1']]","['private', 'private', 'public', 'public']"],["[classify(x) for x in ['192.169.0.5', '169.254.10.20', '224.0.0.251', '239.1.1.1']]","['public', 'link-local', 'multicast', 'multicast']"],["[classify(x) for x in ['100.64.0.1', '100.127.255.1', '100.128.0.1']]","['shared', 'shared', 'public']"]],
h:["A /12 or /10 doesn't end on an octet boundary: work out the range of the second octet."],
hz:["Some address blocks are reserved: private ranges (RFC 1918) are reused inside every home and office behind NAT, loopback never leaves the machine, link-local is what a host gives itself when DHCP fails, and multicast addresses a group.","Split into four ints and test the first one or two octets. For prefixes that aren't multiples of 8, convert to a range: /12 on 172.16 covers second octets 16–31; /10 on 100.64 covers 64–127; /4 on 224 covers first octets 224–239.","<code>a, b, c, d = map(int, ip.split(\".\"))</code>; test loopback (<code>a == 127</code>), private (<code>a == 10</code>, <code>a == 172 and 16 &lt;= b &lt;= 31</code>, <code>a == 192 and b == 168</code>), link-local, shared (<code>a == 100 and 64 &lt;= b &lt;= 127</code>), multicast (<code>224 &lt;= a &lt;= 239</code>), else public."],
sol:R`def classify(ip):
    a, b, c, d = map(int, ip.split("."))
    if a == 127:
        return "loopback"
    if a == 10 or (a == 172 and 16 <= b <= 31) or (a == 192 and b == 168):
        return "private"
    if a == 169 and b == 254:
        return "link-local"
    if a == 100 and 64 <= b <= 127:
        return "shared"
    if 224 <= a <= 239:
        return "multicast"
    return "public"`,
why:`A 169.254.x.x address is a classic troubleshooting clue: the machine never heard back from a DHCP server. 172.32.0.1 being public catches anyone who remembers "172.something is private" instead of the exact /12.`,
w:["Treat all of 172.x.x.x as private.","Turn each prefix into a range of octet values.",["split into four ints","/8 and /16 → compare whole octets","/12, /10, /4 → range of one octet","default public"],"Writing 172.16–172.32 or 100.64–100.128 with an off-by-one at the top."]});

P({id:"nf30",tp:"net",c:"net.ip",t:"Carve a network into subnets (VLSM)",d:"H",pr:2,
p:`An office has one block, say <code>192.168.10.0/24</code>, and departments that each need a number of hosts. Write <code>allocate(base, needs)</code> (needs: name → hosts) giving each department the smallest subnet whose usable hosts (size − 2) cover its need. Allocate the largest needs first (ties by name) from the start of the block, one after another, and return a list of <code>(name, "a.b.c.d/p")</code> in allocation order. If a subnet would run past the end of the block, raise <code>ValueError</code>. The smallest subnet is a /30.`,
sig:"allocate(base, needs)",st:R`def allocate(base, needs):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["base is a valid CIDR from /8 to /30","1 ≤ hosts ≤ 2²⁴"],
T:[["allocate('192.168.10.0/24', {'sales': 50, 'eng': 100, 'ops': 20, 'link': 2})","[('eng', '192.168.10.0/25'), ('sales', '192.168.10.128/26'), ('ops', '192.168.10.192/27'), ('link', '192.168.10.224/30')]"],["allocate('10.0.0.0/24', {'d': 62, 'b': 62, 'c': 62, 'a': 62})","[('a', '10.0.0.0/26'), ('b', '10.0.0.64/26'), ('c', '10.0.0.128/26'), ('d', '10.0.0.192/26')]"],["allocate('10.0.0.0/24', {'x': 126, 'y': 1})","[('x', '10.0.0.0/25'), ('y', '10.0.0.128/30')]"],["allocate('10.0.0.0/30', {'p2p': 2})","[('p2p', '10.0.0.0/30')]"],["err(lambda: allocate('10.0.0.0/24', {'a': 200, 'b': 60}))","'ValueError'"],["allocate('10.0.0.0/24', {'a': 63})","[('a', '10.0.0.0/25')]"]],
h:["Find the smallest power of two that is at least hosts + 2."],
hz:["Variable-length subnet masking gives each subnet only the space it needs. A subnet must start at a multiple of its own size; handing out the biggest blocks first, back to back, keeps every block aligned automatically.","Convert the base to an integer start and end. Sort by (−hosts, name). For each, grow host bits from 2 until 2^bits − 2 ≥ hosts; the prefix is 32 − bits. If <code>cur + size</code> passes the end, raise; else record and move <code>cur</code> on.","<code>start = ip_to_int(ip) &amp; mask(p)</code>, <code>end = start + 2 ** (32 - p)</code>. For each sorted need: <code>bits = 2</code>; <code>while 2 ** bits - 2 &lt; hosts: bits += 1</code>; <code>size = 2 ** bits</code>; check <code>cur + size &gt; end</code>; append <code>(name, int_to_ip(cur) + \"/\" + str(32 - bits))</code>; <code>cur += size</code>."],
sol:R`def ip_to_int(ip):
    a, b, c, d = map(int, ip.split("."))
    return (a << 24) | (b << 16) | (c << 8) | d

def int_to_ip(n):
    return ".".join(str((n >> s) & 255) for s in (24, 16, 8, 0))

def allocate(base, needs):
    ip, p = base.split("/")
    p = int(p)
    start = ip_to_int(ip) & ((0xFFFFFFFF << (32 - p)) & 0xFFFFFFFF)
    end = start + 2 ** (32 - p)
    cur = start
    out = []
    for name, hosts in sorted(needs.items(), key=lambda kv: (-kv[1], kv[0])):
        bits = 2
        while 2 ** bits - 2 < hosts:
            bits += 1
        size = 2 ** bits
        if cur + size > end:
            raise ValueError("does not fit: " + name)
        out.append((name, int_to_ip(cur) + "/" + str(32 - bits)))
        cur += size
    return out`,
why:`The last test is the classic trap: 63 hosts don't fit a /26 (64 addresses, 62 usable) because the network and broadcast addresses are taken. Allocating smallest first would leave gaps, since a /25 can't start at .64; largest first keeps every subnet on a boundary of its own size.`,
w:["Give every department the same size, or allocate in input order.","Smallest power of two ≥ hosts + 2, biggest first, packed back to back.",["sort by (-hosts, name)","host bits: smallest with 2^bits - 2 ≥ hosts","prefix = 32 - bits","raise if past the block end"],"Using 2^bits ≥ hosts and forgetting the two reserved addresses."]});

// ---------- net.dns ----------
P({id:"xf21",tp:"net",c:"net.dns",t:"A caching resolver with TTLs and CNAMEs (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>zone</code> maps a name to <code>(type, value, ttl)</code> with type <code>"A"</code> (value is an IP) or <code>"CNAME"</code> (value is another name). <code>lookup(name, now)</code> answers from the cache while the entry is still fresh (<code>now</code> before its expiry time); otherwise it asks upstream (counted in <code>upstream</code>) and caches the answer until <code>now + ttl</code>. <code>resolve(name, now)</code> follows CNAMEs until it reaches an A record, giving up with <code>None</code> after 8 steps (a CNAME loop). Fill the blanks.`,
sig:"Resolver(zone) with lookup(name, now), resolve(name, now), upstream",
st:R`class Resolver:
    def __init__(self, zone):
        self.zone = zone
        self.cache = {}
        self.upstream = 0

    def lookup(self, name, now):
        hit = self.cache.get(name)
        if hit and now ___ hit[2]:
            return hit[0], hit[1]
        self.upstream += 1
        rtype, value, ttl = self.zone[name]
        self.cache[name] = (rtype, value, now ___ ttl)
        return rtype, value

    def resolve(self, name, now):
        for _ in range(8):
            rtype, value = self.lookup(name, now)
            if rtype == ___:
                return value
            name = ___
        return None`,
setup:R`ZONE = {
    "www.shop.com": ("CNAME", "shop.cdn.net", 3600),
    "shop.cdn.net": ("A", "198.51.100.7", 60),
    "api.shop.com": ("A", "203.0.113.9", 300),
    "a.loop": ("CNAME", "b.loop", 60),
    "b.loop": ("CNAME", "a.loop", 60),
}`,
T:[["(lambda r: (r.resolve('api.shop.com', 0), r.upstream))(Resolver(ZONE))","('203.0.113.9', 1)"],["(lambda r: (r.resolve('www.shop.com', 0), r.upstream))(Resolver(ZONE))","('198.51.100.7', 2)"],["(lambda r: (r.resolve('www.shop.com', 0), r.resolve('www.shop.com', 30), r.upstream))(Resolver(ZONE))","('198.51.100.7', '198.51.100.7', 2)"],["(lambda r: (r.resolve('www.shop.com', 0), r.resolve('www.shop.com', 60), r.upstream))(Resolver(ZONE))","('198.51.100.7', '198.51.100.7', 3)"],["(lambda r: (r.resolve('www.shop.com', 0), r.resolve('www.shop.com', 3600), r.upstream))(Resolver(ZONE))","('198.51.100.7', '198.51.100.7', 4)"],["(lambda r: (r.resolve('a.loop', 0), r.upstream))(Resolver(ZONE))","(None, 2)"]],
h:["At exactly the expiry time the entry is stale.","The expiry is an absolute time.","A CNAME's value is the next name to look up."],
hz:["Every DNS answer carries a TTL: how many seconds a resolver may reuse it. A CNAME says \"this name is an alias, go and look up that one\", and each link of the chain is cached on its own TTL.","Freshness compares <code>now</code> with the stored expiry and must fail at the expiry moment itself. The stored expiry is the current time plus the TTL. The loop stops at an A record and otherwise moves on to the alias target.","Blanks: <code>&lt;</code>, <code>+</code>, <code>\"A\"</code>, <code>value</code>."],
sol:R`class Resolver:
    def __init__(self, zone):
        self.zone = zone
        self.cache = {}
        self.upstream = 0

    def lookup(self, name, now):
        hit = self.cache.get(name)
        if hit and now < hit[2]:
            return hit[0], hit[1]
        self.upstream += 1
        rtype, value, ttl = self.zone[name]
        self.cache[name] = (rtype, value, now + ttl)
        return rtype, value

    def resolve(self, name, now):
        for _ in range(8):
            rtype, value = self.lookup(name, now)
            if rtype == "A":
                return value
            name = value
        return None`,
why:`Tests 4 and 5 show the two TTLs at work: at t = 60 only the CDN's short-lived A record has expired (one upstream query), at t = 3600 both have. CDNs keep A-record TTLs short so they can move traffic quickly, while the CNAME pointing at them can be cached for an hour. Lowering a TTL a day before a migration is the standard trick.`,
w:["Cache forever, or follow CNAMEs without a limit.","Cache each record until now + ttl and walk the alias chain with a step limit.",["fresh while now < expiry","store expiry = now + ttl","stop at an A record","otherwise follow the CNAME value; give up after 8"],"Using <= for freshness, which serves an answer one second past its TTL."]});

P({id:"nf31",tp:"net",c:"net.dns",t:"Look up records in a zone file",d:"E",pr:1,
p:`A zone file lists DNS records one per line: <code>name ttl class type value</code>, e.g. <code>shop.com. 3600 IN A 203.0.113.5</code>. The value is everything after the type (an MX value is <code>10 mail.shop.com.</code>). <code>;</code> starts a comment, and blank lines are ignored. Write <code>lookup(zone, name, rtype)</code> returning the values of every record with that name and type, in file order. Names and types are case-insensitive and a trailing dot on a name doesn't matter.`,
sig:"lookup(zone, name, rtype)",st:R`def lookup(zone, name, rtype):
    pass`,
setup:R`Z = ["; zone for shop.com",
     "shop.com. 3600 IN A 203.0.113.5",
     "shop.com. 3600 IN A 203.0.113.6",
     "WWW.shop.com. 300 IN CNAME shop.com.",
     "",
     "shop.com. 3600 IN MX 10 mail.shop.com.",
     "shop.com. 3600 IN TXT \"v=spf1 -all\"  ; anti-spoofing",
     "mail.shop.com. 3600 IN A 203.0.113.25"]`,
cons:["0 ≤ len(zone) ≤ 10⁵","values contain no ;"],
T:[["lookup(Z, 'shop.com', 'A')","['203.0.113.5', '203.0.113.6']"],["lookup(Z, 'www.shop.com.', 'cname')","['shop.com.']"],["lookup(Z, 'shop.com', 'MX')","['10 mail.shop.com.']"],["lookup(Z, 'shop.com', 'TXT')","['\"v=spf1 -all\"']"],["lookup(Z, 'mail.shop.com', 'AAAA')","[]"]],
h:["Split each line into at most five parts."],
hz:["A zone file is the source of truth an authoritative DNS server loads. A name can have several records of one type (two A records spread load), and each type means something different: A is IPv4, AAAA IPv6, CNAME an alias, MX a mail server, TXT free text such as SPF rules.","Strip the comment first, skip empty lines, then split into name, TTL, class, type and the rest. Compare names after lower-casing and removing a trailing dot, and types after upper-casing.","For each line: <code>line = line.split(\";\", 1)[0].strip()</code>; skip if empty; <code>n, ttl, cls, t, value = line.split(None, 4)</code>; if <code>n.lower().rstrip(\".\") == name.lower().rstrip(\".\")</code> and <code>t.upper() == rtype.upper()</code>, append <code>value</code>."],
sol:R`def lookup(zone, name, rtype):
    name = name.lower().rstrip(".")
    out = []
    for line in zone:
        line = line.split(";", 1)[0].strip()
        if not line:
            continue
        n, ttl, cls, t, value = line.split(None, 4)
        if n.lower().rstrip(".") == name and t.upper() == rtype.upper():
            out.append(value)
    return out`,
why:`<code>split(None, 4)</code> keeps multi-word values like MX's priority and host together. The trailing dot marks a fully qualified name in zone files; without it the server would append the zone's own name.`,
w:["Split on every space and take the last word as the value.","Clean the line, split into five fields, compare normalised name and type.",["drop comments and blanks","split(None, 4)","normalise case and trailing dot","collect matches in order"],"Losing the priority of an MX record by taking only the last word."]});

P({id:"nf32",tp:"net",c:"net.dns",t:"An iterative resolver: root, TLD, authoritative",d:"H",pr:2,
p:`<code>servers</code> maps a server name to <code>{"ns": {zone: server}, "records": {name: (type, value)}}</code>. A server answers a query for <code>name</code> from its records if it has one; otherwise it refers you to the server for the <b>longest</b> zone in its <code>ns</code> map that contains the name (<code>name == zone</code> or ends with <code>"." + zone</code>); with neither, the name doesn't exist. Write class <code>Resolver(servers)</code> with <code>resolve(name)</code> returning the IP or <code>None</code>, counting every query sent in <code>queries</code>. It starts at <code>"root"</code>, but caches answers (by name) and referrals (zone → server), and starts each lookup at the closest zone it already knows. CNAME answers are followed (with a fresh lookup of the target); more than 8 CNAMEs in a row raise <code>RuntimeError</code>. Negative answers are not cached.`,
sig:"Resolver(servers) with resolve(name), queries",st:R`class Resolver:
    def __init__(self, servers):
        self.servers = servers
        self.queries = 0

    def resolve(self, name):
        pass`,
setup:R`SERVERS = {
    "root": {"ns": {"com": "tld-com", "org": "tld-org"}, "records": {}},
    "tld-com": {"ns": {"shop.com": "ns-shop", "cdn.com": "ns-cdn"}, "records": {}},
    "tld-org": {"ns": {}, "records": {}},
    "ns-shop": {"ns": {}, "records": {"shop.com": ("A", "203.0.113.5"),
                                      "www.shop.com": ("CNAME", "edge.cdn.com"),
                                      "x.shop.com": ("CNAME", "y.shop.com"),
                                      "y.shop.com": ("CNAME", "x.shop.com")}},
    "ns-cdn": {"ns": {}, "records": {"edge.cdn.com": ("A", "198.51.100.7")}},
}

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["names are lowercase without a trailing dot","the referral chain from root has at most 10 steps"],
T:[["(lambda r: (r.resolve('shop.com'), r.queries))(Resolver(SERVERS))","('203.0.113.5', 3)"],["(lambda r: (r.resolve('www.shop.com'), r.queries))(Resolver(SERVERS))","('198.51.100.7', 5)"],["(lambda r: [r.resolve('www.shop.com'), r.resolve('shop.com'), r.resolve('www.shop.com'), r.queries])(Resolver(SERVERS))","['198.51.100.7', '203.0.113.5', '198.51.100.7', 6]"],["(lambda r: (r.resolve('nope.org'), r.queries))(Resolver(SERVERS))","(None, 2)"],["(lambda r: (r.resolve('nope.shop.com'), r.resolve('shop.com'), r.queries))(Resolver(SERVERS))","(None, '203.0.113.5', 4)"],["err(lambda: Resolver(SERVERS).resolve('x.shop.com'))","'RuntimeError'"]],
h:["Keep a dict zone → server, seeded with {\"\": \"root\"}, and pick the longest matching zone."],
hz:["Your laptop asks a recursive resolver, and that resolver does the real work iteratively: root says \"ask the .com servers\", .com says \"ask shop.com's name servers\", and they give the answer. Caching the referrals means the next .com name skips the root entirely, which is why the root servers see so little traffic.","Keep two caches: answers by name and known zones (seeded with the empty zone → root). To resolve, pick the server of the longest known zone containing the name and loop: count a query; if the server has the record, cache and stop; else find its longest matching delegation, cache it and move there, or return None. Then an A record is the answer and a CNAME recurses with depth + 1.","<code>_closest(name)</code>: longest <code>z</code> in <code>self.zones</code> with <code>z == \"\"</code>, <code>name == z</code> or <code>name.endswith(\".\" + z)</code>. In <code>resolve(name, depth=0)</code>: raise if <code>depth &gt; 8</code>; use the cached answer or run the referral loop; then <code>return value</code> for A, else <code>return self.resolve(value, depth + 1)</code>."],
sol:R`class Resolver:
    def __init__(self, servers):
        self.servers = servers
        self.queries = 0
        self.answers = {}
        self.zones = {"": "root"}

    @staticmethod
    def _in(name, zone):
        return zone == "" or name == zone or name.endswith("." + zone)

    def _longest(self, name, zones):
        best = None
        for z in zones:
            if self._in(name, z) and (best is None or len(z) > len(best)):
                best = z
        return best

    def resolve(self, name, depth=0):
        if depth > 8:
            raise RuntimeError("CNAME chain too long")
        if name in self.answers:
            rec = self.answers[name]
        else:
            server = self.zones[self._longest(name, self.zones)]
            while True:
                self.queries += 1
                data = self.servers[server]
                if name in data["records"]:
                    rec = data["records"][name]
                    self.answers[name] = rec
                    break
                zone = self._longest(name, data["ns"])
                if zone is None:
                    return None
                self.zones[zone] = data["ns"][zone]
                server = data["ns"][zone]
        kind, value = rec
        if kind == "A":
            return value
        return self.resolve(value, depth + 1)`,
why:`The CNAME in test 2 costs only two extra queries, not three, because the .com referral learned for shop.com is reused for cdn.com. In test 3 the cached shop.com zone makes the second lookup a single query and the third costs nothing. Real resolvers also cache negative answers (for the SOA record's minimum TTL), which this one skips.`,
w:["Always start at root, or only cache final answers.","Cache referrals as well as answers and start from the deepest zone you know.",["zones = {\"\": \"root\"}","pick the longest known zone containing the name","query; answer → cache; referral → cache zone, move on","follow CNAMEs with a depth limit"],"Matching zones by plain endswith, so \"op.com\" would wrongly contain \"shop.com\"."]});

// ---------- net.tcpudp ----------
P({id:"xf22",tp:"net",c:"net.tcpudp",t:"Fix the Go-Back-N sender",d:"E",pr:1,kind:"bug",
p:`TCP-style reliability in miniature. Segments 0…n−1 are sent in rounds: each round the sender transmits every segment from <code>base</code> up to the window size (but never past n). Each segment in <code>lost</code> is lost the first time it is sent. The receiver only accepts segments in order, so after a loss it throws away everything later in that round, and next round the sender goes back to the <b>first</b> lost segment. <code>go_back_n(n, window, lost)</code> returns <code>(rounds, segments_sent)</code>. For contrast, <code>udp_send(n, lost)</code> just returns the segments that got through, with no retransmission. The code has three bugs. Find and fix them.`,
sig:"go_back_n(n, window, lost) / udp_send(n, lost)",
st:R`def go_back_n(n, window, lost):
    lost = set(lost)
    base = rounds = sent = 0
    while base < n:
        rounds += 1
        end = base + window
        sent += end - base
        hit = sorted(s for s in lost if base <= s < end)
        lost -= set(hit[:1])
        base = hit[-1] if hit else end
    return rounds, sent

def udp_send(n, lost):
    return [s for s in range(n) if s not in set(lost)]`,
T:[["go_back_n(10, 4, [])","(3, 10)"],["go_back_n(10, 4, [2])","(3, 12)"],["go_back_n(10, 4, [1, 3])","(4, 13)"],["go_back_n(5, 8, [4])","(2, 6)"],["go_back_n(0, 4, [])","(0, 0)"],["go_back_n(6, 1, [0, 5])","(8, 8)"],["udp_send(6, [2, 4])","[0, 1, 3, 5]"]],
h:["How many segments are left to send near the end?","Every segment sent this round has had its one chance to be lost.","Where does the receiver's in-order stream stop?"],
hz:["Go-Back-N keeps a window of unacknowledged segments in flight. The receiver ACKs cumulatively, so one loss forces the sender to resend that segment and everything after it. UDP has no such machinery: lost is lost.","The window must be clipped at n. All segments transmitted this round have used up their single loss, not only the first. The next round restarts at the earliest loss, because nothing after it was accepted.","Fix to <code>end = min(base + window, n)</code>, <code>lost -= set(hit)</code>, <code>base = hit[0] if hit else end</code>."],
sol:R`def go_back_n(n, window, lost):
    lost = set(lost)
    base = rounds = sent = 0
    while base < n:
        rounds += 1
        end = min(base + window, n)
        sent += end - base
        hit = sorted(s for s in lost if base <= s < end)
        lost -= set(hit)
        base = hit[0] if hit else end
    return rounds, sent

def udp_send(n, lost):
    return [s for s in range(n) if s not in set(lost)]`,
why:`One lost segment in test 2 costs two extra transmissions (segments 2 and 3 are both resent): that waste is why modern TCP adds selective acknowledgements (SACK), which let the sender resend only the hole. UDP would simply have delivered 9 of 10 segments.`,
w:["Resend only the lost segment, or resume after the last loss.","The receiver's in-order point is the first loss; everything from there is resent.",["clip the window at n","count every transmission","all segments sent this round used their loss","restart at the first lost segment"],"Restarting from the last lost segment, skipping data the receiver never accepted."]});

P({id:"nf33",tp:"net",c:"net.tcpudp",t:"TCP congestion window: slow start, AIMD and loss",d:"H",pr:2,
p:`TCP Reno, one event per round trip, with the window <code>cwnd</code> counted in segments. <code>"ack"</code> (a round with no loss): below <code>ssthresh</code> the window doubles (<b>slow start</b>) but not past ssthresh; at or above it, it grows by 1 (<b>congestion avoidance</b>). <code>"dup3"</code> (three duplicate ACKs, a single loss): ssthresh = max(cwnd // 2, 2) and cwnd = ssthresh (fast recovery). <code>"timeout"</code>: ssthresh = max(cwnd // 2, 2) and cwnd = 1. Write <code>cwnd_trace(events, ssthresh, cwnd=1)</code> returning cwnd after each event, and <code>rounds_to_send(total, ssthresh)</code>: starting from cwnd 1 with no losses, how many round trips until at least <code>total</code> segments have been sent (each round sends cwnd segments, then grows it as for "ack").`,
sig:"cwnd_trace(events, ssthresh, cwnd=1) / rounds_to_send(total, ssthresh)",st:R`def cwnd_trace(events, ssthresh, cwnd=1):
    pass

def rounds_to_send(total, ssthresh):
    pass`,
cons:["0 ≤ len(events) ≤ 10⁵","2 ≤ ssthresh","0 ≤ total ≤ 10⁹"],
T:[["cwnd_trace(['ack'] * 5, 8)","[2, 4, 8, 9, 10]"],["cwnd_trace(['ack'] * 5 + ['dup3', 'ack', 'timeout', 'ack', 'ack', 'ack'], 8)","[2, 4, 8, 9, 10, 5, 6, 1, 2, 3, 4]"],["cwnd_trace(['timeout', 'ack', 'ack'], 64, cwnd=3)","[1, 2, 3]"],["cwnd_trace(['ack', 'ack', 'ack'], 6)","[2, 4, 6]"],["cwnd_trace([], 8)","[]"],["[rounds_to_send(100, 64), rounds_to_send(100, 8), rounds_to_send(1, 8), rounds_to_send(0, 8)]","[7, 12, 1, 0]"]],
h:["Put the growth rule in one helper and use it in both functions."],
hz:["TCP probes for bandwidth: exponential growth until the slow-start threshold, then additive increase, and multiplicative decrease when loss signals congestion. Duplicate ACKs mean data is still flowing, so Reno halves; a timeout means the pipe may be empty, so it restarts from 1. The sawtooth that results is TCP's famous shape.","Write <code>grow(cwnd, ssthresh)</code>: <code>min(cwnd * 2, ssthresh)</code> below the threshold, else <code>cwnd + 1</code>. The trace applies one rule per event and records cwnd. For the round count, loop: send cwnd segments, count a round, grow, until the sent total reaches the target.","<code>cwnd_trace</code>: for each event, ack → grow; dup3 → <code>ssthresh = max(cwnd // 2, 2); cwnd = ssthresh</code>; timeout → same ssthresh, <code>cwnd = 1</code>; append. <code>rounds_to_send</code>: <code>sent = rounds = 0; cwnd = 1</code>; <code>while sent &lt; total: sent += cwnd; rounds += 1; cwnd = grow(cwnd, ssthresh)</code>."],
sol:R`def grow(cwnd, ssthresh):
    return min(cwnd * 2, ssthresh) if cwnd < ssthresh else cwnd + 1

def cwnd_trace(events, ssthresh, cwnd=1):
    out = []
    for ev in events:
        if ev == "ack":
            cwnd = grow(cwnd, ssthresh)
        elif ev == "dup3":
            ssthresh = max(cwnd // 2, 2)
            cwnd = ssthresh
        elif ev == "timeout":
            ssthresh = max(cwnd // 2, 2)
            cwnd = 1
        out.append(cwnd)
    return out

def rounds_to_send(total, ssthresh):
    sent = rounds = 0
    cwnd = 1
    while sent < total:
        sent += cwnd
        rounds += 1
        cwnd = grow(cwnd, ssthresh)
    return rounds`,
why:`<code>rounds_to_send</code> shows why a low threshold hurts short transfers: 100 segments take 7 round trips with ssthresh 64 but 12 with ssthresh 8, because linear growth is slow. That is why a fresh connection's first round trips dominate the load time of small web pages, and why reusing warm connections helps.`,
w:["Double the window forever, or reset to 1 on every loss.","Exponential below ssthresh, +1 above; halve on dup ACKs, restart from 1 on timeout.",["grow: min(2·cwnd, ssthresh) or cwnd + 1","dup3: ssthresh = cwnd // 2 (≥ 2), cwnd = ssthresh","timeout: same ssthresh, cwnd = 1","count rounds until sent ≥ total"],"Letting slow start overshoot ssthresh (8 → 16) instead of capping the doubling at it."]});

// ---------- hints for the older problems ----------
PX("nw1",{cons:["0 ≤ len(packets) ≤ 10⁴","all packets of one message share the same total"],hz:[
"Packets can arrive in any order or twice; the sequence number says where each chunk belongs and the total says how many there should be.",
"Put the chunks in a dict keyed by seq so duplicates collapse. The message is complete only if every seq from 0 to total − 1 is present.",
"Return None for an empty list. <code>total = packets[0][1]</code>; <code>got = {seq: chunk for seq, _, chunk in packets}</code>; if any <code>i</code> in <code>range(total)</code> is missing return None; else join <code>got[i]</code> in order."]});
PX("zs11",{cons:["0 ≤ len(data) ≤ 65535"],hz:[
"Ones' complement addition adds 16-bit words and wraps any carry out of bit 15 back into bit 0. The checksum is the complement of that sum, so a packet that includes its own correct checksum sums to all ones.",
"Pad odd-length data with a zero byte. Combine each pair of bytes into a big-endian word, add it, and fold: <code>s = (s &amp; 0xFFFF) + (s &gt;&gt; 16)</code>. Flip the bits and keep 16 of them.",
"<code>_sum</code>: loop <code>i</code> in steps of 2, <code>s += (data[i] &lt;&lt; 8) | data[i + 1]</code>, then fold. <code>checksum = ~_sum(data) &amp; 0xFFFF</code>. <code>valid(data)</code> is <code>checksum(data) == 0</code>."]});
PX("nw2",{cons:["url has the form scheme://host[:port][/path][?query]","scheme is http or https"],hz:[
"A URL is scheme, host, optional port, path and query, separated by <code>://</code>, <code>:</code>, <code>/</code> and <code>?</code>. Missing pieces get defaults: port 80 or 443, path <code>/</code>.",
"Peel it from the outside: split off the scheme at <code>://</code>, the query at <code>?</code>, the path at the first <code>/</code>, then the port at <code>:</code>. <code>str.partition</code> is ideal because it always returns three parts.",
"<code>scheme, rest = url.split(\"://\", 1)</code>; <code>rest, _, qs = rest.partition(\"?\")</code>; <code>hostport, slash, path = rest.partition(\"/\")</code>; <code>host, _, port = hostport.partition(\":\")</code>. Build the query dict with <code>pair.partition(\"=\")</code> for each <code>&amp;</code>-separated pair, and fill in the defaults."]});
PX("zs12",{cons:["0 ≤ len(s) ≤ 10⁵","decode input is well-formed"],hz:[
"URLs may only contain a small set of characters. Everything else is encoded as UTF-8 bytes, each written <code>%XX</code>. A non-ASCII letter like é becomes two escapes.",
"Encode: turn the text into bytes and map each byte to itself if it is unreserved, else to <code>%</code> plus two uppercase hex digits. Decode: walk the string, turning <code>%XX</code> into one byte and <code>+</code> into a space, collect bytes, and decode UTF-8 at the end.",
"<code>\"\".join(chr(b) if b in SAFE else f\"%{b:02X}\" for b in s.encode())</code>. For decode, use a <code>bytearray</code> and an index <code>i</code>: on <code>%</code> append <code>int(s[i + 1:i + 3], 16)</code> and skip 3, else append the character's bytes and skip 1; return <code>out.decode()</code>."]});
PX("nw3",{cons:["layer names contain no [ or ]","0 ≤ len(layers) ≤ 10"],hz:[
"Encapsulation: going down the stack, each layer wraps what it received in its own header; going up, each layer strips its own wrapper.",
"Encapsulating is a loop that wraps the current string in <code>name[…]</code>, top layer first so the bottom layer ends up outermost. Decapsulating peels the outermost name off until no wrapper is left, then reverses the list to get top-to-bottom order.",
"<code>for layer in layers: data = layer + \"[\" + data + \"]\"</code>. For decapsulate: while the frame ends with <code>]</code> and contains <code>[</code>, <code>name, frame = frame.split(\"[\", 1)</code>, drop the last character, record the name. Return <code>(names[::-1], frame)</code>."]});
PX("zs13",{cons:["len(b) ≥ 20"],hz:[
"The IPv4 header is a fixed 20-byte layout: version and header length share the first byte, then total length, flags, TTL, protocol, checksum and two 4-byte addresses. Header length is counted in 4-byte words.",
"<code>struct.unpack(\"!BBHHHBBH4s4s\", b[:20])</code> reads all fields big-endian in one go. Split the first byte with <code>&gt;&gt; 4</code> and <code>&amp; 0x0F</code>, multiply the length by 4, and test the DF bit with <code>&amp; 0x4000</code>.",
"Unpack, then build the dict: version <code>vihl &gt;&gt; 4</code>, ihl <code>(vihl &amp; 15) * 4</code>, protocol via <code>{1: \"ICMP\", 6: \"TCP\", 17: \"UDP\"}.get(p, p)</code>, addresses with <code>\".\".join(str(x) for x in src)</code>, and <code>bool(flags &amp; 0x4000)</code>."]});
PX("nw4",{cons:["ip and the network are valid dotted IPv4 addresses","0 ≤ prefix ≤ 32"],hz:[
"An address is in a subnet when its first <code>prefix</code> bits equal the network's. A mask with those bits set, ANDed with each address, keeps exactly the network part.",
"Turn each dotted address into a 32-bit int (multiply by 256 and add each octet). Build the mask by shifting all-ones left by <code>32 - prefix</code> and keeping 32 bits. Compare the two ANDed values.",
"<code>mask = (0xFFFFFFFF &lt;&lt; (32 - bits)) &amp; 0xFFFFFFFF</code>; return <code>to_int(ip) &amp; mask == to_int(net) &amp; mask</code>. /0 gives mask 0, so everything matches."]});
PX("nw5",{cons:["cidr is a valid IPv4 address with a prefix from /0 to /32"],hz:[
"The network address has all host bits 0, the broadcast address all host bits 1, and the hosts are everything in between. /31 links and /32 single hosts are special-cased.",
"Convert to an int, AND with the mask for the network, OR with the inverted mask for the broadcast, and convert both back. The block has 2^(32 − prefix) addresses.",
"<code>net = v &amp; mask</code>; <code>bcast = net | (~mask &amp; 0xFFFFFFFF)</code>; <code>size = 2 ** (32 - n)</code>; hosts = <code>size - 2</code> if <code>n &lt; 31</code> else <code>size</code>. Format with shifts 24, 16, 8, 0."]});
PX("nw6",{cons:["0 ≤ len(records) ≤ 10⁴"],hz:[
"A CNAME says a name is an alias for another name; resolving means following aliases until an A record gives an IP. A broken chain or a cycle has no answer.",
"Loop while the name is in the records, remembering the names you have visited. An A record returns its IP; a CNAME moves to its target; revisiting a name means a loop.",
"<code>seen = set()</code>; <code>while name in records and name not in seen:</code> add it, unpack <code>kind, value</code>, return value for A, else <code>name = value</code>. After the loop return None."]});
PX("nw7",{cons:["0 ≤ ttl","now never decreases between calls"],hz:[
"A DNS cache keeps each answer only for its TTL. Storing the absolute expiry time (now + ttl) makes the freshness check a single comparison.",
"<code>put</code> stores <code>(ip, now + ttl)</code> under the name. <code>get</code> returns the IP only if the entry exists and <code>now</code> is strictly before its expiry.",
"<code>self.d[name] = (ip, now + ttl)</code>; in get, <code>ip, exp = self.d.get(name, (None, 0))</code> and return <code>ip if now &lt; exp else None</code>. TTL 0 is expired at once."]});
PX("nw8",{cons:["0 ≤ len(segments) ≤ 10⁴","overlapping segments carry the same data"],hz:[
"A TCP receiver hands bytes to the application strictly in order. Segments ahead of a gap wait in a buffer; the ACK number is the next byte it still needs.",
"Keep <code>nxt</code> (the next expected offset) and a dict of buffered segments by seq. After storing each new segment, drain the buffer while it holds a segment starting at <code>nxt</code>.",
"For each <code>seq, data</code>: if <code>seq &gt;= nxt</code> store <code>buf[seq] = data</code>; then <code>while nxt in buf: chunk = buf.pop(nxt); out += chunk; nxt += len(chunk)</code>. Return <code>(out, nxt)</code>."]});
PX("zs14",{cons:["0 < rtt_ms","0 < window_bytes, mbps"],hz:[
"TCP can have only one window of unacknowledged data in flight per round trip, so throughput ≤ window / RTT. The bandwidth-delay product is how much data must be in flight to keep a link busy.",
"Convert units carefully: bytes to bits (× 8), milliseconds to seconds (÷ 1000), bits per second to megabits (÷ 10⁶). For the window, go the other way and round up.",
"<code>round(window_bytes * 8 / (rtt_ms / 1000) / 1e6, 1)</code>; <code>math.ceil(mbps * 1e6 / 8 * rtt_ms / 1000)</code>."]});
}
{
// ---------- net.handshake ----------
P({id:"xf23",tp:"net",c:"net.handshake",t:"Fix the connection pool",d:"E",pr:1,kind:"bug",
p:`Opening a TCP + TLS connection costs round trips, so clients keep idle connections in a <b>pool</b>. <code>get(host, now)</code> returns an idle connection to that host if one has been idle for less than <code>idle_timeout</code> seconds (most recently released first; stale ones are discarded, as the server or a NAT has probably closed them), otherwise it "handshakes" a new connection with the next id (1, 2, 3…) and counts it in <code>handshakes</code>. <code>release(host, cid, now)</code> puts a connection back as idle. The helper <code>run(timeout, ops)</code> in the tests replays a list of operations. The code has three bugs. Find and fix them.`,
sig:"Pool(idle_timeout) with get(host, now), release(host, cid, now), handshakes",
st:R`class Pool:
    def __init__(self, idle_timeout):
        self.idle = {}
        self.idle_timeout = idle_timeout
        self.handshakes = 0
        self.next_id = 1

    def get(self, host, now):
        conns = self.idle.get(host, [])
        while conns:
            cid, last = conns.pop()
            if now - last > self.idle_timeout:
                return cid
        self.handshakes += 1
        cid = self.next_id
        return cid

    def release(self, host, cid, now):
        self.idle[host] = [(cid, now)]`,
setup:R`def run(timeout, ops):
    p = Pool(timeout)
    out = []
    for op in ops:
        if op[0] == "get":
            out.append(p.get(op[1], op[2]))
        else:
            p.release(op[1], op[2], op[3])
    return out, p.handshakes`,
T:[["run(30, [('get', 'x', 0), ('rel', 'x', 1, 1), ('get', 'x', 10)])","([1, 1], 1)"],["run(30, [('get', 'x', 0), ('rel', 'x', 1, 1), ('get', 'x', 40)])","([1, 2], 2)"],["run(30, [('get', 'x', 0), ('rel', 'x', 1, 0), ('get', 'x', 30)])","([1, 2], 2)"],["run(30, [('get', 'x', 0), ('get', 'x', 0), ('rel', 'x', 1, 1), ('rel', 'x', 2, 1), ('get', 'x', 5), ('get', 'x', 5)])","([1, 2, 2, 1], 2)"],["run(30, [('get', 'x', 0), ('rel', 'x', 1, 1), ('get', 'y', 2)])","([1, 2], 2)"]],
h:["Which connections are safe to reuse: recently used or long idle?","Do new connections really get new ids?","What happens to the other idle connections on release?"],
hz:["A pool saves a TCP and TLS handshake every time it hands out an existing connection. Idle connections go stale (servers and NATs close them), so the pool only reuses ones idle for less than a timeout.","Check the freshness test's direction, whether the id counter moves on after a handshake, and whether <code>release</code> adds to the host's idle list or replaces it.","Fix to <code>now - last &lt; self.idle_timeout</code>, add <code>self.next_id += 1</code>, and use <code>self.idle.setdefault(host, []).append((cid, now))</code>."],
sol:R`class Pool:
    def __init__(self, idle_timeout):
        self.idle = {}
        self.idle_timeout = idle_timeout
        self.handshakes = 0
        self.next_id = 1

    def get(self, host, now):
        conns = self.idle.get(host, [])
        while conns:
            cid, last = conns.pop()
            if now - last < self.idle_timeout:
                return cid
        self.handshakes += 1
        cid = self.next_id
        self.next_id += 1
        return cid

    def release(self, host, cid, now):
        self.idle.setdefault(host, []).append((cid, now))`,
why:`Real pools (urllib3, database drivers) work this way, plus a size limit. The idle timeout should be shorter than the server's keep-alive timeout; otherwise the client reuses a connection the server just closed and the request fails, a classic intermittent bug.`,
w:["Open a new connection per request.","Keep a per-host stack of idle connections with timestamps; reuse fresh ones, drop stale ones.",["fresh means now - last < timeout","new connection: count it, assign and advance the id","release appends to the host's list"],"Overwriting the idle list on release, which leaks every other idle connection."]});

P({id:"nf34",tp:"net",c:"net.handshake",t:"Round trips before the first byte",d:"E",pr:1,
p:`Write <code>first_byte_ms(rtt, tls=None, reused=False)</code>: the time until the first byte of the response arrives, counting round trips and ignoring server time. A new connection needs the TCP handshake (1 round trip), then TLS: <code>None</code> (plain HTTP) adds nothing, <code>"1.2"</code> adds 2, <code>"1.3"</code> adds 1, <code>"1.3-resumed"</code> (0-RTT resumption) adds 0. Then the request and response take 1 round trip. A <code>reused</code> connection skips all handshakes.`,
sig:"first_byte_ms(rtt, tls=None, reused=False)",st:R`def first_byte_ms(rtt, tls=None, reused=False):
    pass`,
cons:["0 ≤ rtt ≤ 10⁴","tls is None, \"1.2\", \"1.3\" or \"1.3-resumed\""],
T:[["first_byte_ms(50)","100"],["first_byte_ms(50, '1.2')","200"],["first_byte_ms(50, '1.3')","150"],["first_byte_ms(50, '1.3-resumed')","100"],["first_byte_ms(50, '1.2', reused=True)","50"],["[first_byte_ms(100, t) for t in (None, '1.3', '1.2')]","[200, 300, 400]"]],
h:["Count round trips, then multiply by rtt."],
hz:["Every handshake is a round trip spent before any useful data. TCP needs one; TLS 1.2 needs two more, TLS 1.3 one, and a resumed TLS 1.3 session can send data right away. A kept-alive connection pays none of it.","Add up the handshake round trips (zero if reused), add one for the request itself, multiply by the RTT. A small dict maps the TLS version to its extra round trips.","<code>hs = 0 if reused else 1 + {None: 0, \"1.2\": 2, \"1.3\": 1, \"1.3-resumed\": 0}[tls]</code>; return <code>(hs + 1) * rtt</code>."],
sol:R`def first_byte_ms(rtt, tls=None, reused=False):
    hs = 0
    if not reused:
        hs = 1 + {None: 0, "1.2": 2, "1.3": 1, "1.3-resumed": 0}[tls]
    return (hs + 1) * rtt`,
why:`On a 100 ms path a fresh TLS 1.2 connection waits 400 ms for a response a reused one gets in 100 ms. This simple arithmetic is behind keep-alive, connection pools, TLS 1.3, QUIC and putting CDN edges near users.`,
w:["Count only the request's round trip.","Handshake round trips + 1, times the RTT; reuse skips the handshakes.",["TCP: 1","TLS: 2, 1 or 0 extra","request: 1","multiply by rtt"],"Charging the handshakes on a reused connection."]});

P({id:"nf35",tp:"net",c:"net.handshake",t:"SYN flood: backlog, timeouts and SYN cookies",d:"H",pr:2,
p:`A server keeps <b>half-open</b> connections (SYN received, SYN-ACK sent, waiting for the client's ACK) in a backlog of at most <code>backlog</code> entries; an entry expires <code>timeout</code> seconds after its SYN (gone at times ≥ syn time + timeout). Events are <code>(t, kind, client)</code> in time order. Write <code>syn_server(events, backlog, timeout, cookies=False)</code> returning <code>(established, dropped)</code>. Without cookies: before each event remove expired entries; a <code>"syn"</code> from a client already half-open is ignored, otherwise it's stored if there is room, else dropped (counted); an <code>"ack"</code> from a half-open client establishes the connection and frees its slot; other ACKs are ignored. With <code>cookies=True</code> the server stores nothing: it encodes the state in the SYN-ACK, so every SYN is answered and an ACK from any client that sent a SYN (and hasn't completed yet) is established; nothing is ever dropped.`,
sig:"syn_server(events, backlog, timeout, cookies=False)",st:R`def syn_server(events, backlog, timeout, cookies=False):
    pass`,
setup:R`EV = [(0, "syn", "a"), (0, "syn", "b"), (1, "syn", "x1"), (1, "syn", "x2"), (2, "syn", "c"),
      (2, "ack", "a"), (3, "ack", "c"), (5, "syn", "d"), (6, "ack", "d"), (7, "ack", "b")]`,
cons:["0 ≤ len(events) ≤ 10⁵","1 ≤ backlog","1 ≤ timeout"],
T:[["syn_server(EV, 3, 10)","(3, 2)"],["syn_server(EV, 3, 4)","(2, 2)"],["syn_server(EV, 3, 10, cookies=True)","(4, 0)"],["syn_server(EV, 10, 10)","(4, 0)"],["syn_server([], 1, 1)","(0, 0)"],["syn_server([(0, 'syn', 'a'), (0, 'syn', 'a'), (1, 'ack', 'a'), (2, 'ack', 'a')], 1, 5)","(1, 0)"],["syn_server([(0, 'ack', 'z')], 1, 5, cookies=True)","(0, 0)"]],
h:["Expire old entries before handling each event."],
hz:["A SYN flood sends SYNs (x1, x2 here) and never ACKs, filling the half-open backlog so real clients are dropped. A short timeout frees slots sooner but cuts off slow clients. SYN cookies remove the state altogether: the server's initial sequence number encodes what it needs, so the backlog can't fill.","Keep a dict client → SYN time for the half-open backlog. At each event first delete entries with <code>t0 + timeout &lt;= t</code>. Then handle syn (ignore repeats, store if room, else drop) or ack (establish if present). In cookie mode use a set of clients that have sent a SYN instead, with no limit.","<code>for c in [c for c, t0 in half.items() if t0 + timeout &lt;= t]: del half[c]</code>. syn: cookies → <code>issued.add(client)</code>; elif already in half → skip; elif <code>len(half) &lt; backlog</code> → store; else <code>dropped += 1</code>. ack: cookie mode and in issued → discard and count; normal mode and in half → delete and count."],
sol:R`def syn_server(events, backlog, timeout, cookies=False):
    half, issued = {}, set()
    established = dropped = 0
    for t, kind, client in events:
        for c in [c for c, t0 in half.items() if t0 + timeout <= t]:
            del half[c]
        if kind == "syn":
            if cookies:
                issued.add(client)
            elif client in half:
                continue
            elif len(half) < backlog:
                half[client] = t
            else:
                dropped += 1
        elif kind == "ack":
            if cookies and client in issued:
                issued.discard(client)
                established += 1
            elif not cookies and client in half:
                del half[client]
                established += 1
    return established, dropped`,
why:`With a backlog of 3 the two attack SYNs push out client c. Shortening the timeout to 4 s doesn't help c and also loses client b, whose ACK arrives at 7 s. SYN cookies serve all four real clients. Linux switches cookies on automatically when the SYN queue overflows (net.ipv4.tcp_syncookies).`,
w:["Store every SYN forever, or forget to expire entries.","A bounded dict of half-open entries with expiry, versus stateless cookies.",["expire entries with t0 + timeout <= t first","syn: ignore repeats, store if room, else drop","ack: establish only if half-open (or issued, with cookies)","cookies never drop"],"Removing expired entries after handling the event, so a slot that should be free counts as taken."]});

// ---------- net.http ----------
P({id:"xf24",tp:"net",c:"net.http",t:"Build a request, parse a response (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`HTTP/1.1 messages are text: a start line, header lines, an empty line, then the body, with every line ending in CRLF (<code>\\r\\n</code>). <code>build_request(method, path, headers, body="")</code> writes a request, adding a <code>Content-Length</code> header (the body's length in UTF-8 <b>bytes</b>) when there is a body. <code>parse_response(raw)</code> returns <code>(code, reason, headers, body)</code> with the code as an int, the reason phrase kept whole (it may contain spaces), header names lowercased and values stripped. Fill the blanks.`,
sig:"build_request(method, path, headers, body) / parse_response(raw)",
st:R`def build_request(method, path, headers, body=""):
    lines = [method + " " + path + " HTTP/1.1"]
    if body:
        headers = dict(headers, **{"Content-Length": str(len(body.___()))})
    for name, value in headers.items():
        lines.append(name + ": " + value)
    return "\r\n".join(lines) + ___ + body

def parse_response(raw):
    head, _, body = raw.partition("\r\n\r\n")
    status_line, *rest = head.split("\r\n")
    version, code, reason = status_line.split(" ", ___)
    headers = {}
    for line in rest:
        name, _, value = line.partition(":")
        headers[name.strip().___()] = value.strip()
    return int(code), reason, headers, body`,
T:[["build_request('GET', '/', {'Host': 'a.com'})","'GET / HTTP/1.1\\r\\nHost: a.com\\r\\n\\r\\n'"],["build_request('POST', '/api', {'Host': 'a.com'}, 'héllo')","'POST /api HTTP/1.1\\r\\nHost: a.com\\r\\nContent-Length: 6\\r\\n\\r\\nhéllo'"],["parse_response('HTTP/1.1 404 Not Found\\r\\nContent-Type: text/plain\\r\\n\\r\\nnope')","(404, 'Not Found', {'content-type': 'text/plain'}, 'nope')"],["parse_response('HTTP/1.1 204 No Content\\r\\nX-Id:  7 \\r\\n\\r\\n')","(204, 'No Content', {'x-id': '7'}, '')"]],
h:["Content-Length counts bytes, not characters.","The last header line needs its CRLF, then an empty line.","Split the status line at most twice."],
hz:["HTTP/1.1 framing is the CRLF line ending and the empty line that ends the headers; Content-Length then says how many body bytes follow. Header names are case-insensitive.","For the length, turn the body into bytes first. After joining the lines you still need the final line's CRLF plus the empty line. Splitting the status line on at most two spaces keeps \"Not Found\" together. Lowercase header names so lookups don't depend on how the server capitalised them.","Blanks: <code>encode</code>, <code>\"\\r\\n\\r\\n\"</code>, <code>2</code>, <code>lower</code>."],
sol:R`def build_request(method, path, headers, body=""):
    lines = [method + " " + path + " HTTP/1.1"]
    if body:
        headers = dict(headers, **{"Content-Length": str(len(body.encode()))})
    for name, value in headers.items():
        lines.append(name + ": " + value)
    return "\r\n".join(lines) + "\r\n\r\n" + body

def parse_response(raw):
    head, _, body = raw.partition("\r\n\r\n")
    status_line, *rest = head.split("\r\n")
    version, code, reason = status_line.split(" ", 2)
    headers = {}
    for line in rest:
        name, _, value = line.partition(":")
        headers[name.strip().lower()] = value.strip()
    return int(code), reason, headers, body`,
why:`"héllo" is 5 characters but 6 bytes in UTF-8; a Content-Length of 5 would make the server cut the body short and read the last byte as the start of the next request. Getting framing wrong is the root of request smuggling attacks between proxies and servers.`,
w:["Use len(body) and join lines with a plain \\n.","CRLF line endings, an empty line after the headers, and a byte count for the body.",["Content-Length = len(body.encode())","end headers with \\r\\n\\r\\n","split(\" \", 2) for the status line","lowercase header names"],"Counting characters instead of bytes for Content-Length."]});

P({id:"nf36",tp:"net",c:"net.http",t:"Status families and safe retries",d:"E",pr:1,
p:`Write <code>family(status)</code> returning <code>"informational"</code> (1xx), <code>"success"</code> (2xx), <code>"redirect"</code> (3xx), <code>"client error"</code> (4xx), <code>"server error"</code> (5xx) or <code>"invalid"</code>. Write <code>should_retry(method, status)</code>: 429 (rate limited) and 503 (unavailable) mean the request wasn't processed, so any method may retry; 408, 500, 502 and 504 may or may not have been processed, so only idempotent methods (GET, HEAD, OPTIONS, PUT, DELETE, any letter case) retry; nothing else retries.`,
sig:"family(status) / should_retry(method, status)",st:R`def family(status):
    pass

def should_retry(method, status):
    pass`,
cons:["0 ≤ status ≤ 999"],
T:[["[family(s) for s in (200, 301, 404, 503, 101, 99, 600)]","['success', 'redirect', 'client error', 'server error', 'informational', 'invalid', 'invalid']"],["[should_retry('POST', s) for s in (429, 503, 502, 500, 400)]","[True, True, False, False, False]"],["[should_retry('get', s) for s in (502, 504, 408, 404, 201)]","[True, True, True, False, False]"],["should_retry('PUT', 500)","True"]],
h:["status // 100 gives the family."],
hz:["The first digit of a status code says who is responsible: 4xx means fix the request, 5xx means the server or something behind it failed. Whether a retry is safe depends on whether the first attempt may already have taken effect and on whether repeating the method is harmless.","<code>family</code> is a lookup on <code>status // 100</code>. <code>should_retry</code> checks the always-safe codes first, then the maybe-processed codes combined with an idempotent method.","<code>{1: \"informational\", ...}.get(status // 100, \"invalid\")</code>. Retry: <code>status in (429, 503)</code> or (<code>status in (408, 500, 502, 504)</code> and <code>method.upper() in IDEMPOTENT</code>)."],
sol:R`IDEMPOTENT = {"GET", "HEAD", "OPTIONS", "PUT", "DELETE"}

def family(status):
    return {1: "informational", 2: "success", 3: "redirect",
            4: "client error", 5: "server error"}.get(status // 100, "invalid")

def should_retry(method, status):
    if status in (429, 503):
        return True
    return status in (408, 500, 502, 504) and method.upper() in IDEMPOTENT`,
why:`A 502 on a POST is the dangerous case: the backend may have created the order before the proxy lost the response. Retrying it blindly double-charges; an idempotency key makes it safe. Real clients also honour Retry-After on 429 and 503 and back off exponentially.`,
w:["Retry every 5xx for every method.","Retry only when it can't cause a repeated side effect.",["family from status // 100","429, 503: always retry","408, 500, 502, 504: only idempotent methods","method compared case-insensitively"],"Treating POST as idempotent, or forgetting that method names may be lowercase."]});

P({id:"nf37",tp:"net",c:"net.http",t:"An HTTP cache: max-age, ETags and 304",d:"H",pr:2,
p:`Write class <code>Cache(origin)</code> with <code>get(url, now)</code> returning <code>(body, how)</code>. <code>origin.fetch(url, etag=None)</code> returns <code>(status, headers, body)</code>; headers hold <code>Cache-Control</code> and <code>ETag</code>, and status is 304 with an empty body when the etag you sent is still current. Rules: a stored entry is fresh while <code>now &lt; stored_time + max_age</code> → <code>"HIT"</code> without contacting the origin. Otherwise fetch, sending the stored ETag if there is an entry: on 304 keep the stored body, reset its freshness from the new headers and return <code>"REVALIDATED"</code>; on 200 store the new body and ETag → <code>"MISS"</code>. <code>Cache-Control</code> is <code>"max-age=N"</code>, <code>"no-cache"</code> (store, but revalidate every time: max-age 0) or <code>"no-store"</code> (never store, and drop any stored copy).`,
sig:"Cache(origin) with get(url, now)",st:R`class Cache:
    def __init__(self, origin):
        self.origin = origin

    def get(self, url, now):
        pass`,
setup:R`class Origin:
    def __init__(self):
        self.version = 1
        self.calls = 0
        self.policy = {"/logo": "max-age=60", "/feed": "no-cache", "/me": "no-store"}

    def fetch(self, url, etag=None):
        self.calls += 1
        tag = '"v%d"' % self.version
        headers = {"Cache-Control": self.policy[url], "ETag": tag}
        if etag == tag:
            return 304, headers, ""
        return 200, headers, url + " v" + str(self.version)

def bump(o):
    o.version += 1`,
cons:["now never decreases between calls","Cache-Control is one of the three forms above"],
T:[["(lambda o: (lambda c: [c.get('/logo', 0), c.get('/logo', 30), c.get('/logo', 60), o.calls])(Cache(o)))(Origin())","[('/logo v1', 'MISS'), ('/logo v1', 'HIT'), ('/logo v1', 'REVALIDATED'), 2]"],["(lambda o: (lambda c: [c.get('/logo', 0), c.get('/logo', 60), bump(o), c.get('/logo', 100), c.get('/logo', 130)])(Cache(o)))(Origin())","[('/logo v1', 'MISS'), ('/logo v1', 'REVALIDATED'), None, ('/logo v1', 'HIT'), ('/logo v2', 'MISS')]"],["(lambda o: (lambda c: [c.get('/feed', 0), c.get('/feed', 0), bump(o), c.get('/feed', 1), o.calls])(Cache(o)))(Origin())","[('/feed v1', 'MISS'), ('/feed v1', 'REVALIDATED'), None, ('/feed v2', 'MISS'), 3]"],["(lambda o: (lambda c: [c.get('/me', 0), c.get('/me', 1), o.calls])(Cache(o)))(Origin())","[('/me v1', 'MISS'), ('/me v1', 'MISS'), 2]"]],
h:["Store body, etag and an absolute expiry time per URL."],
hz:["HTTP caching has two parts. <b>Freshness</b>: within max-age a cache answers without asking anyone. <b>Validation</b>: after that it asks \"has it changed since version X?\" with If-None-Match, and a 304 costs a round trip but no body. no-cache means always validate; no-store means don't keep it at all.","Keep a dict url → {body, etag, expires}. In <code>get</code>: fresh entry → HIT. Else fetch with the entry's etag (or None). Parse Cache-Control into a TTL (None for no-store). 304 → update <code>expires</code>, REVALIDATED. 200 → store (or drop if no-store), MISS.","Policy: <code>None</code> for <code>\"no-store\"</code>, <code>int(cc[8:])</code> for <code>max-age=</code>, else 0. On 304: <code>entry[\"expires\"] = now + ttl</code>. On 200: <code>self.store[url] = {\"body\": body, \"etag\": headers[\"ETag\"], \"expires\": now + ttl}</code> unless ttl is None, in which case <code>self.store.pop(url, None)</code>."],
sol:R`class Cache:
    def __init__(self, origin):
        self.origin = origin
        self.store = {}

    @staticmethod
    def _ttl(cc):
        if cc == "no-store":
            return None
        if cc.startswith("max-age="):
            return int(cc[8:])
        return 0

    def get(self, url, now):
        entry = self.store.get(url)
        if entry and now < entry["expires"]:
            return entry["body"], "HIT"
        status, headers, body = self.origin.fetch(url, entry["etag"] if entry else None)
        ttl = self._ttl(headers["Cache-Control"])
        if status == 304:
            entry["expires"] = now + ttl
            return entry["body"], "REVALIDATED"
        if ttl is None:
            self.store.pop(url, None)
        else:
            self.store[url] = {"body": body, "etag": headers["ETag"], "expires": now + ttl}
        return body, "MISS"`,
why:`Test 2 shows the cost of freshness: after the 304 at t = 60 the logo is fresh again until 120, so at t = 100 the cache serves v1 although v2 exists. That's why static assets use long max-age with a version in the file name (app.3f2a.js), and HTML uses no-cache with ETags.`,
w:["Ask the origin every time, or cache forever.","Fresh → serve; stale → revalidate with the ETag; obey no-store.",["entry = {body, etag, expires}","fresh while now < expires","stale: fetch with If-None-Match","304 → refresh expiry; 200 → replace","no-store → never keep"],"Forgetting to reset the expiry after a 304, so every later request revalidates again."]});

// ---------- net.http2 ----------
P({id:"xf25",tp:"net",c:"net.http2",t:"Header compression with a shared table (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A simplified HPACK. Both ends keep the same <code>table</code>, a list of <code>(name, value)</code> pairs. <code>encode(headers, table)</code> replaces each pair already in the table by its index (an int) and sends new pairs as they are, adding them to the table. <code>decode(items, table)</code> reverses it, adding literal pairs to its own table so both tables stay identical. <code>saved_bytes(requests)</code> encodes a list of header lists over one connection and returns the bytes saved, counting a literal pair as len(name) + len(value) bytes and an index as 1 byte. Fill the blanks.`,
sig:"encode(headers, table) / decode(items, table) / saved_bytes(requests)",
st:R`def encode(headers, table):
    out = []
    for pair in headers:
        if pair in table:
            out.append(table.___(pair))
        else:
            out.append(pair)
            table.___(pair)
    return out

def decode(items, table):
    out = []
    for it in items:
        if isinstance(it, ___):
            out.append(table[it])
        else:
            out.append(it)
            table.append(it)
    return out

def saved_bytes(requests):
    table, saved = [], 0
    for headers in requests:
        for item, pair in zip(encode(headers, table), headers):
            if isinstance(item, int):
                saved += len(pair[0]) + len(pair[1]) - ___
    return saved`,
setup:R`H1 = [(":method", "GET"), (":path", "/"), ("user-agent", "demo/1.0"), ("cookie", "id=42")]
H2 = [(":method", "GET"), (":path", "/app.js"), ("user-agent", "demo/1.0"), ("cookie", "id=42")]`,
T:[["encode(H1, [])","[(':method', 'GET'), (':path', '/'), ('user-agent', 'demo/1.0'), ('cookie', 'id=42')]"],["(lambda t: (encode(H1, t), encode(H2, t))[1])([])","[0, (':path', '/app.js'), 2, 3]"],["(lambda t1, t2: decode(encode(H1, t1), t2) == H1 and decode(encode(H2, t1), t2) == H2 and t1 == t2)([], [])","True"],["saved_bytes([H1, H2])","36"],["saved_bytes([H1])","0"],["saved_bytes([H1, H1, H1])","82"]],
h:["Which list method finds a position?","Which list method adds to the end?","What type is an index?"],
hz:["Requests on one connection repeat most headers (cookies, user agent, accept). HTTP/2 keeps a table of recently sent headers on both sides, so a repeat costs an index instead of the full text. Both sides must update their tables identically, which is why they're tied to one connection.","<code>encode</code> looks up the pair's position or appends it. <code>decode</code> tells indexes from literal pairs by type. A saved pair saves its full length minus the one byte the index costs.","Blanks: <code>index</code>, <code>append</code>, <code>int</code>, <code>1</code>."],
sol:R`def encode(headers, table):
    out = []
    for pair in headers:
        if pair in table:
            out.append(table.index(pair))
        else:
            out.append(pair)
            table.append(pair)
    return out

def decode(items, table):
    out = []
    for it in items:
        if isinstance(it, int):
            out.append(table[it])
        else:
            out.append(it)
            table.append(it)
    return out

def saved_bytes(requests):
    table, saved = [], 0
    for headers in requests:
        for item, pair in zip(encode(headers, table), headers):
            if isinstance(item, int):
                saved += len(pair[0]) + len(pair[1]) - 1
    return saved`,
why:`Real HPACK adds a static table of 61 common headers, Huffman-codes literals and evicts old entries to bound memory; HTTP/3's QPACK changes it so streams arriving out of order can't desynchronise the tables. The gains are large because a cookie can be hundreds of bytes and pages make dozens of requests.`,
w:["Compress every request separately.","Keep a table both sides update the same way; repeats become indexes.",["seen pair → table.index(pair)","new pair → send and append","decode: int means look it up","saving = length - 1 per indexed pair"],"Decoding without adding literals to the table, so the two tables drift apart."]});

P({id:"nf38",tp:"net",c:"net.http2",t:"Head-of-line blocking: TCP versus QUIC",d:"H",pr:2,
p:`Frames of several streams are sent one per tick: frame i (belonging to stream <code>packets[i]</code>) leaves at time i and arrives at i + 1, unless i is in <code>lost</code>, in which case its retransmission arrives at i + <code>rto</code>. Over <b>TCP</b> the application gets a frame only when it and every earlier frame have arrived (one ordered byte stream). Over <b>QUIC</b> it gets a frame once it and every earlier frame <b>of the same stream</b> have arrived. Write <code>hol(packets, lost, rto)</code> returning <code>(tcp, quic)</code>: two dicts mapping each stream to the time its last frame is delivered.`,
sig:"hol(packets, lost, rto)",st:R`def hol(packets, lost, rto):
    pass`,
cons:["0 ≤ len(packets) ≤ 10⁵","rto ≥ 1"],
T:[["hol([1, 3, 5, 1, 3, 5], set(), 10)","({1: 4, 3: 5, 5: 6}, {1: 4, 3: 5, 5: 6})"],["hol([1, 3, 5, 1, 3, 5], {1}, 10)","({1: 11, 3: 11, 5: 11}, {1: 4, 3: 11, 5: 6})"],["hol([1, 1, 1, 3, 3, 3], {0}, 20)","({1: 20, 3: 20}, {1: 20, 3: 6})"],["hol([], set(), 5)","({}, {})"],["hol([7, 9], {1}, 4)","({7: 1, 9: 5}, {7: 1, 9: 5})"]],
h:["Delivery time = the latest arrival among the frames it has to wait for."],
hz:["HTTP/2 multiplexes streams, but over TCP they share one ordered byte stream, so a lost packet holds back every stream behind it. QUIC orders each stream separately, so the loss only delays the stream it belonged to.","First compute each frame's arrival time. Walk the frames in order keeping two running maxima: the latest arrival of all frames so far (TCP) and the latest arrival per stream (QUIC). A frame is delivered at the running maximum that applies to it; the stream's last frame sets the stream's time.","<code>arrive = [i + (rto if i in lost else 1) for i in range(len(packets))]</code>. Then for each <code>i, s</code>: <code>latest = max(latest, arrive[i])</code>; <code>tcp[s] = latest</code>; <code>per[s] = max(per.get(s, 0), arrive[i])</code>; <code>quic[s] = per[s]</code>."],
sol:R`def hol(packets, lost, rto):
    arrive = [i + (rto if i in lost else 1) for i in range(len(packets))]
    tcp, quic, per = {}, {}, {}
    latest = 0
    for i, s in enumerate(packets):
        latest = max(latest, arrive[i])
        tcp[s] = latest
        per[s] = max(per.get(s, 0), arrive[i])
        quic[s] = per[s]
    return tcp, quic`,
why:`In test 2 one lost frame of stream 3 makes all three streams finish at 11 over TCP, while over QUIC streams 1 and 5 finish at 4 and 6. On lossy mobile links this is why HTTP/2 can do worse than several HTTP/1.1 connections, and why HTTP/3 exists.`,
w:["Delay only the lost frame itself in both models.","TCP waits for all earlier frames; QUIC waits only for earlier frames of the same stream.",["arrival = i + 1, or i + rto if lost","TCP: running max over all frames","QUIC: running max per stream","stream time = time of its last frame"],"Applying the TCP running maximum to QUIC too, which hides the whole point."]});

// ---------- net.tls ----------
P({id:"xf26",tp:"net",c:"net.tls",t:"Fix the key exchange and the record layer",d:"E",pr:1,kind:"bug",
p:`A toy TLS. <code>public(p, g, secret)</code> is a side's Diffie-Hellman public value and <code>shared(p, other_public, secret)</code> the shared secret both sides compute; <code>key_from</code> turns it into a key. A <code>Channel(key)</code> protects records: <code>seal(data)</code> returns <code>(data, tag)</code> where the tag is an HMAC-SHA256 over the 8-byte record sequence number followed by the data, and the send sequence then goes up by one. <code>open(record)</code> checks the tag against its own receive sequence number, raises <code>ValueError</code> if it doesn't match (tampering, replay, reordering or the wrong key), and only then moves the receive sequence on. The code has three bugs. Find and fix them.`,
sig:"public(p, g, secret) / shared(p, other_public, secret) / Channel(key) with seal(data), open(record)",
st:R`import hmac, hashlib

def public(p, g, secret):
    return pow(g, secret, p)

def shared(p, other_public, secret):
    return pow(secret, other_public, p)

def key_from(s):
    return hashlib.sha256(str(s).encode()).digest()

class Channel:
    def __init__(self, key):
        self.key = key
        self.send_seq = 0
        self.recv_seq = 0

    def _tag(self, seq, data):
        return hmac.new(self.key, seq.to_bytes(8, "big") + data, hashlib.sha256).digest()

    def seal(self, data):
        tag = self._tag(self.send_seq, data)
        return data, tag

    def open(self, record):
        data, tag = record
        self.recv_seq += 1
        if not hmac.compare_digest(tag, self._tag(self.recv_seq, data)):
            raise ValueError("bad record")
        return data`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["[public(23, 5, 6), public(23, 5, 15)]","[8, 19]"],["[shared(23, 19, 6), shared(23, 8, 15)]","[2, 2]"],["(lambda a, b: [b.open(a.seal(b'hi')), b.open(a.seal(b'there'))])(Channel(key_from(2)), Channel(key_from(2)))","[b'hi', b'there']"],["(lambda a, b: (lambda r: err(lambda: b.open((b'pay 99', r[1]))))(a.seal(b'pay 10')))(Channel(key_from(2)), Channel(key_from(2)))","'ValueError'"],["(lambda a, b: (lambda r: (b.open(r), err(lambda: b.open(r))))(a.seal(b'x')))(Channel(key_from(2)), Channel(key_from(2)))","(b'x', 'ValueError')"],["(lambda a, b: (a.seal(b'one'), err(lambda: b.open(a.seal(b'two')))))(Channel(key_from(2)), Channel(key_from(2)))[1]","'ValueError'"],["err(lambda: Channel(key_from(3)).open(Channel(key_from(2)).seal(b'x')))","'ValueError'"]],
h:["Which number is the base and which the exponent?","Does the sender's sequence number ever change?","Which sequence number should the first record be checked against?"],
hz:["In Diffie-Hellman each side raises the other's public value to its own secret, mod p. TLS records carry an implicit sequence number inside the MAC, so a replayed, dropped or reordered record fails verification; both sides count records in step.","<code>shared</code> has base and exponent swapped. <code>seal</code> must advance <code>send_seq</code> after tagging. <code>open</code> must check against the current <code>recv_seq</code> and advance it only after the tag verifies.","Fix to <code>pow(other_public, secret, p)</code>, add <code>self.send_seq += 1</code> in <code>seal</code>, and move <code>self.recv_seq += 1</code> after the check in <code>open</code>."],
sol:R`import hmac, hashlib

def public(p, g, secret):
    return pow(g, secret, p)

def shared(p, other_public, secret):
    return pow(other_public, secret, p)

def key_from(s):
    return hashlib.sha256(str(s).encode()).digest()

class Channel:
    def __init__(self, key):
        self.key = key
        self.send_seq = 0
        self.recv_seq = 0

    def _tag(self, seq, data):
        return hmac.new(self.key, seq.to_bytes(8, "big") + data, hashlib.sha256).digest()

    def seal(self, data):
        tag = self._tag(self.send_seq, data)
        self.send_seq += 1
        return data, tag

    def open(self, record):
        data, tag = record
        if not hmac.compare_digest(tag, self._tag(self.recv_seq, data)):
            raise ValueError("bad record")
        self.recv_seq += 1
        return data`,
why:`The replay test is why the sequence number is inside the MAC: an attacker who resends a valid "pay 10" record gets it rejected because the receiver now expects record 1. The sixth test shows the other side: if a record goes missing, the next one fails too, so TLS treats any MAC failure as fatal and closes the connection.`,
w:["MAC only the data.","MAC the sequence number with the data and keep both counters in step.",["shared = other_public ** secret mod p","seal: tag with send_seq, then increment","open: verify with recv_seq, then increment","any mismatch raises"],"Advancing the receive counter before verifying, so even genuine records fail."]});

P({id:"nf39",tp:"net",c:"net.tls",t:"Negotiate the TLS version and cipher",d:"E",pr:1,
p:`In the hello messages the client lists the TLS versions and cipher suites it supports (ciphers in order of preference) and the server picks. Write <code>negotiate(client_versions, server_versions, client_ciphers, server_ciphers)</code>: choose the highest version both support (versions are strings like <code>"1.2"</code>; compare them as numbers), then the client's most preferred cipher that the server also supports, returning <code>(version, cipher)</code>. With no common version return <code>"protocol_version"</code>; with no common cipher <code>"handshake_failure"</code> (the names of the real TLS alerts).`,
sig:"negotiate(client_versions, server_versions, client_ciphers, server_ciphers)",st:R`def negotiate(client_versions, server_versions, client_ciphers, server_ciphers):
    pass`,
cons:["each list has at most 20 entries"],
T:[["negotiate(['1.3', '1.2'], ['1.2', '1.3'], ['AES_128_GCM', 'CHACHA20'], ['CHACHA20', 'AES_128_GCM'])","('1.3', 'AES_128_GCM')"],["negotiate(['1.2'], ['1.2', '1.3'], ['CHACHA20'], ['AES_256_GCM', 'CHACHA20'])","('1.2', 'CHACHA20')"],["negotiate(['1.0', '1.1'], ['1.2', '1.3'], ['AES_128_GCM'], ['AES_128_GCM'])","'protocol_version'"],["negotiate(['1.3'], ['1.3'], ['AES_128_GCM'], ['CHACHA20'])","'handshake_failure'"]],
h:["Intersect, then take the maximum."],
hz:["Negotiation picks the best option both sides support. Servers drop old versions (TLS 1.0 and 1.1 are deprecated) and weak ciphers, so an old client fails the handshake with an alert instead of connecting insecurely.","Intersect the version lists and take the highest, comparing version numbers as tuples of ints. Then walk the client's ciphers in order and return the first one the server has.","<code>common = set(client_versions) &amp; set(server_versions)</code>; if empty return the alert; <code>max(common, key=lambda v: tuple(int(x) for x in v.split(\".\")))</code>; loop over <code>client_ciphers</code>; fall through to <code>\"handshake_failure\"</code>."],
sol:R`def negotiate(client_versions, server_versions, client_ciphers, server_ciphers):
    common = set(client_versions) & set(server_versions)
    if not common:
        return "protocol_version"
    version = max(common, key=lambda v: tuple(int(x) for x in v.split(".")))
    for c in client_ciphers:
        if c in server_ciphers:
            return version, c
    return "handshake_failure"`,
why:`Picking the highest common version is what protects against downgrade attacks: TLS 1.3 even signs the negotiation, so an attacker in the middle can't strip the client's list down to an old, breakable version. Many servers prefer their own cipher order instead of the client's; either is a valid policy.`,
w:["Take the first entries of each list.","Highest common version, then the client's first cipher the server accepts.",["intersect versions; none → protocol_version","max by numeric tuple","client's preference order for ciphers","none → handshake_failure"],"Comparing version strings alphabetically, which breaks as soon as a part has two digits."]});

// ---------- net.sockets ----------
P({id:"xf27",tp:"net",c:"net.sockets",t:"Framing, sendall and recv_exact (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three helpers every socket program needs, tested with fake sockets. <code>LineReader.feed(chunk)</code> buffers bytes and returns the complete newline-terminated lines received so far (without the newline), keeping any unfinished tail. <code>sendall(send, data)</code> calls <code>send</code> (which may accept only part of the data and returns how many bytes it took) until everything is sent, raising <code>ConnectionError</code> if it accepts 0 bytes; it returns the total. <code>recv_exact(recv, n)</code> calls <code>recv(max_bytes)</code> until it has exactly n bytes, raising <code>ConnectionError</code> if the peer closes first (recv returns <code>b""</code>). Fill the blanks.`,
sig:"LineReader().feed(chunk) / sendall(send, data) / recv_exact(recv, n)",
st:R`class LineReader:
    def __init__(self):
        self.buf = b""

    def feed(self, chunk):
        self.buf ___ chunk
        *lines, self.buf = self.buf.split(b"\n")
        return lines

def sendall(send, data):
    total = 0
    while total < len(data):
        n = send(data[___:])
        if n == 0:
            raise ConnectionError("peer closed")
        total ___ n
    return total

def recv_exact(recv, n):
    out = b""
    while len(out) < n:
        chunk = recv(n - len(out))
        if chunk == ___:
            raise ConnectionError("closed early")
        out += chunk
    return out`,
setup:R`def make_send(limit, wire):
    def send(data):
        part = data[:limit]
        wire.append(part)
        return len(part)
    return send

def make_recv(data, step):
    pos = [0]
    def recv(n):
        chunk = data[pos[0]:pos[0] + min(n, step)]
        pos[0] += len(chunk)
        return chunk
    return recv

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["(lambda r: [r.feed(b'BUY 10\\nSEL'), r.feed(b'L 5\\nBUY 2\\n'), r.buf])(LineReader())","[[b'BUY 10'], [b'SELL 5', b'BUY 2'], b'']"],["(lambda r: [r.feed(b'a'), r.feed(b'b'), r.feed(b'\\n\\n')])(LineReader())","[[], [], [b'ab', b'']]"],["(lambda w: (sendall(make_send(3, w), b'hello world'), w))([])","(11, [b'hel', b'lo ', b'wor', b'ld'])"],["err(lambda: sendall(make_send(0, []), b'x'))","'ConnectionError'"],["sendall(make_send(3, []), b'')","0"],["recv_exact(make_recv(b'abcdefgh', 3), 7)","b'abcdefg'"],["err(lambda: recv_exact(make_recv(b'abc', 2), 5))","'ConnectionError'"]],
h:["Add the chunk to the buffer.","Send what hasn't gone yet.","What does recv return when the peer has closed?"],
hz:["A TCP socket is a byte stream: <code>send</code> may take only part of your data, <code>recv</code> may return any amount up to what you asked, and an empty result means the other side closed. Code that ignores this works on localhost and breaks on real networks.","The reader appends to its buffer, then splits; the last piece is the unfinished tail. <code>sendall</code> slices from the number of bytes already sent and adds what each call took. <code>recv_exact</code> treats an empty bytes object as end of stream.","Blanks: <code>+=</code>, <code>total</code>, <code>+=</code>, <code>b\"\"</code>."],
sol:R`class LineReader:
    def __init__(self):
        self.buf = b""

    def feed(self, chunk):
        self.buf += chunk
        *lines, self.buf = self.buf.split(b"\n")
        return lines

def sendall(send, data):
    total = 0
    while total < len(data):
        n = send(data[total:])
        if n == 0:
            raise ConnectionError("peer closed")
        total += n
    return total

def recv_exact(recv, n):
    out = b""
    while len(out) < n:
        chunk = recv(n - len(out))
        if chunk == b"":
            raise ConnectionError("closed early")
        out += chunk
    return out`,
why:`Python's <code>socket.sendall</code> is exactly this loop. <code>recv_exact</code> is what you pair with a length prefix: read 4 bytes for the length, then exactly that many for the message. Without the empty-read check, a closed peer would make the loop spin forever.`,
w:["Treat each recv as one message and each send as complete.","Buffer, loop until done, and treat b\"\" as end of stream.",["feed: append, split, keep the tail","sendall: send data[total:], add n","0 bytes accepted → error","recv_exact: loop until n bytes, b\"\" → error"],"Resending the whole buffer after a partial send, which duplicates the bytes that already went out."]});

P({id:"nf40",tp:"net",c:"net.sockets",t:"One loop, many clients: a line-echo server",d:"H",pr:2,
p:`Simulate a single-threaded event-loop server. Events are <code>(t, client, kind, data)</code> in time order, as an epoll loop would see them: <code>"connect"</code> registers the client with an empty buffer, unless <code>max_clients</code> are already connected, in which case reply <code>"BUSY"</code> and don't register (a reconnect of a registered client resets its buffer); <code>"data"</code> appends to that client's buffer and replies with each complete line (ending in <code>\\n</code>) in upper case, keeping the unfinished tail; data from a client that isn't connected is ignored; <code>"close"</code> forgets the client and any partial line. Write <code>serve(events, max_clients)</code> returning <code>(replies, peak)</code>: replies as <code>(t, client, text)</code> in order, and the largest number of clients connected at once.`,
sig:"serve(events, max_clients)",st:R`def serve(events, max_clients):
    pass`,
setup:R`EV = [(0, "a", "connect", ""), (1, "b", "connect", ""), (2, "a", "data", "hel"), (3, "b", "data", "hi\nyo"),
      (4, "c", "connect", ""), (5, "a", "data", "lo\n"), (6, "b", "close", ""), (7, "c", "connect", ""),
      (8, "c", "data", "x\ny\n"), (9, "b", "data", "late\n")]`,
cons:["0 ≤ len(events) ≤ 10⁵","1 ≤ max_clients"],
T:[["serve(EV, 2)","([(3, 'b', 'HI'), (4, 'c', 'BUSY'), (5, 'a', 'HELLO'), (8, 'c', 'X'), (8, 'c', 'Y')], 2)"],["serve(EV, 3)","([(3, 'b', 'HI'), (5, 'a', 'HELLO'), (8, 'c', 'X'), (8, 'c', 'Y')], 3)"],["serve([], 1)","([], 0)"],["serve([(0, 'a', 'data', 'hi\\n')], 1)","([], 0)"]],
h:["One dict client → buffer is all the state you need."],
hz:["An event-loop server never blocks on one client. It keeps per-connection state (here, a buffer of unfinished input) and reacts to whichever socket is ready, so a slow client sending \"hel\" doesn't stop another client's \"hi\" from being answered. A connection limit protects memory and file descriptors.","Keep <code>bufs</code> (client → partial line). connect: refuse with BUSY at the limit, else reset the buffer and update the peak. data: if registered, append, split on newlines, reply to every complete line, keep the tail. close: pop the client.","connect: <code>if len(bufs) &gt;= max_clients</code> → BUSY; else <code>bufs[client] = \"\"</code>, <code>peak = max(peak, len(bufs))</code>. data: <code>bufs[client] += data</code>; <code>*lines, bufs[client] = bufs[client].split(\"\\n\")</code>; append <code>(t, client, line.upper())</code> for each. close: <code>bufs.pop(client, None)</code>."],
sol:R`def serve(events, max_clients):
    bufs, out, peak = {}, [], 0
    for t, client, kind, data in events:
        if kind == "connect":
            if len(bufs) >= max_clients:
                out.append((t, client, "BUSY"))
            else:
                bufs[client] = ""
                peak = max(peak, len(bufs))
        elif kind == "data" and client in bufs:
            bufs[client] += data
            *lines, bufs[client] = bufs[client].split("\n")
            for line in lines:
                out.append((t, client, line.upper()))
        elif kind == "close":
            bufs.pop(client, None)
    return out, peak`,
why:`Client a's "hel" + "lo\\n" is answered once, at t = 5, while b is served at t = 3 in between: per-client buffers are what make one thread fair to everyone. Client c is refused at t = 4 but gets in at t = 7 once b's close frees a slot. asyncio's StreamReader.readline does the same buffering for you.`,
w:["Answer each data event directly, or use one shared buffer for all clients.","Per-client buffers, a connection limit and a peak counter.",["connect: BUSY at the limit, else reset buffer","data: append, split, reply per complete line","ignore data from unknown clients","close: drop the client and its partial line"],"Counting a refused client in the peak, or keeping the buffer of a closed client so its old partial line leaks into a reconnect."]});

// ---------- hints for the older problems (lessons 7-11) ----------
PX("nw9",{cons:["0 ≤ len(events) ≤ 10⁴"],hz:[
"TCP is a state machine: each side moves through states like LISTEN, SYN_SENT, ESTABLISHED and TIME_WAIT as it sends and receives SYN, ACK and FIN. An event that isn't allowed in the current state is a protocol error.",
"Put the allowed transitions in a dict keyed by <code>(state, event)</code>. Start in CLOSED and look up each event; a missing key means ERROR.",
"<code>T = {(\"CLOSED\", \"listen\"): \"LISTEN\", ...}</code> with the nine transitions; loop: <code>if (state, e) not in T: return \"ERROR\"</code>; <code>state = T[(state, e)]</code>; return the state."]});
PX("zs15",{cons:["0 ≤ isn_c, isn_s < 2³²","0 ≤ len(sends) ≤ 10⁴"],hz:[
"A SYN consumes one sequence number even though it carries no data, so after the handshake each side's next byte is its ISN + 1. Each data segment's seq is that side's next byte, and its ack is the next byte it expects from the other side.",
"Write the three handshake segments by hand. Then keep a dict of each side's next sequence number; for each send, emit (side, \"DATA\", nxt[side], nxt[other]) and advance nxt[side] by the bytes sent.",
"<code>out = [(\"c\", \"SYN\", isn_c, 0), (\"s\", \"SYN-ACK\", isn_s, isn_c + 1), (\"c\", \"ACK\", isn_c + 1, isn_s + 1)]</code>; <code>nxt = {\"c\": isn_c + 1, \"s\": isn_s + 1}</code>; for each send append and <code>nxt[side] += n</code>."]});
PX("nw10",{cons:["raw is a well-formed HTTP/1.1 request"],hz:[
"An HTTP/1.1 request is the request line, header lines, an empty line, then the body, with CRLF line endings. Header names are case-insensitive.",
"Split once at the first empty line (<code>\\r\\n\\r\\n</code>) to separate head and body. Split the head into lines: the first gives method, path and version; each other line is a name and value around the first colon.",
"<code>head, _, body = raw.partition(\"\\r\\n\\r\\n\")</code>; <code>method, path, version = lines[0].split(\" \", 2)</code>; for each header <code>name, _, value = line.partition(\":\")</code> and store <code>name.strip().lower()</code> → <code>value.strip()</code>."]});
PX("zs16",{cons:["raw is a valid chunked body","1 ≤ size"],hz:[
"Chunked encoding lets a server stream a body of unknown length: each chunk is its size in hex, CRLF, the bytes, CRLF, and a zero-size chunk ends it. Extensions after a semicolon on the size line are ignored.",
"Decode with an index: find the CRLF that ends the size line, parse the hex before any <code>;</code>, stop at 0, otherwise take that many bytes and skip them plus their CRLF. Encode by slicing the body and writing each piece's hex size, CRLF, piece, CRLF, then the final <code>0\\r\\n\\r\\n</code>.",
"<code>j = raw.index(b\"\\r\\n\", i)</code>; <code>n = int(raw[i:j].split(b\";\")[0], 16)</code>; <code>body += raw[j + 2:j + 2 + n]</code>; <code>i = j + 2 + n + 2</code>. For encoding use <code>b\"%x\\r\\n\" % len(part) + part + b\"\\r\\n\"</code>."]});
PX("nw11",{cons:["0 ≤ n ≤ 10⁶","1 ≤ conns ≤ 100"],hz:[
"HTTP/1.1 without pipelining fetches one resource per connection per round trip; HTTP/2 sends every request at once over a single connection.",
"With conns parallel connections, n requests take ceil(n / conns) rounds. HTTP/2 needs one round if there is anything to fetch.",
"Return <code>((n + conns - 1) // conns, 1 if n else 0)</code>."]});
PX("zs17",{cons:["0 ≤ body length ≤ 10⁶","1 ≤ max_frame"],hz:[
"HTTP/2 splits every response into frames tagged with a stream ID and interleaves them, so no single response monopolises the connection. The last frame of a stream carries END_STREAM.",
"Keep a dict of bytes left per stream. Repeat rounds over the stream ids in ascending order: send min(max_frame, left) bytes, mark the frame as ending if nothing is left, and remove finished streams. A zero-length body still gets one (empty) ending frame.",
"<code>left = dict(streams)</code>; <code>while left: for sid in sorted(left): n = min(max_frame, left[sid]); left[sid] -= n; done = left[sid] == 0; out.append((sid, n, done)); if done: del left[sid]</code>. Iterating over <code>sorted(left)</code> makes a copy, so deleting inside the loop is safe."]});
PX("nw12",{cons:["key and msg are strings up to 10⁴ characters"],hz:[
"An HMAC is a keyed hash: only someone with the key can produce the tag, and any change to the message changes it. Comparing tags must take the same time whether they differ early or late, or an attacker can learn the tag byte by byte.",
"Encode key and message to bytes, compute HMAC-SHA256 and return the hex digest. Verify by recomputing and comparing with <code>hmac.compare_digest</code>.",
"<code>hmac.new(key.encode(), msg.encode(), hashlib.sha256).hexdigest()</code>; <code>return hmac.compare_digest(sign(key, msg), tag)</code>."]});
PX("zs18",{cons:["1 ≤ len(chain) ≤ 10","dates are ISO strings YYYY-MM-DD"],hz:[
"Validating a certificate chain means checking every certificate's dates, that the leaf names the host, that each certificate was issued by the next one, that every issuer is a CA, and that the chain ends at a root you trust.",
"ISO dates compare correctly as strings. A wildcard name <code>*.example.com</code> matches exactly one extra label: split the host once at the first dot and compare the rest. Walk adjacent pairs with <code>zip(chain, chain[1:])</code> for the issuer and CA checks, in the order the problem gives.",
"Check expiry over all certificates; then names on <code>chain[0]</code>; then for each child/parent pair: issuer ≠ parent subject → \"broken chain\", parent not CA → \"not a CA\"; finally <code>chain[-1][\"issuer\"]</code> must be a root subject; else \"ok\"."]});
PX("nw13",{cons:["0 ≤ len(requests) ≤ 10⁴"],hz:[
"A port can be bound once per address. Binding to 0.0.0.0 means every interface, so it clashes with any specific address on the same port, and vice versa.",
"Keep a list of successful binds. For each request, it clashes if some bound entry has the same port and either the same IP or a wildcard on either side. Failed binds aren't recorded.",
"<code>clash = any(p == port and (i == ip or \"0.0.0.0\" in (i, ip)) for i, p in bound)</code>; append \"EADDRINUSE\" or record the bind and append \"ok\"."]});
PX("zs19",{cons:["lo ≤ hi","0 < time_wait"],hz:[
"Every outgoing connection to the same destination needs its own local port, and a closed connection holds its port in TIME_WAIT. So the port range divided by the TIME_WAIT time is the sustainable connection rate.",
"The range lo..hi inclusive has hi − lo + 1 ports. Rate = ports / time_wait; ports needed = rate × time_wait, rounded up.",
"<code>round((hi - lo + 1) / time_wait, 1)</code> and <code>math.ceil(rate * time_wait)</code>."]});
}
