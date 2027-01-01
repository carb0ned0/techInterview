// Practice for the Computer networks lessons: runnable problems that make each protocol concrete
// (URL parsing, subnets, DNS, TCP reassembly and states, HTTP parsing, NAT, routing), practice
// questions and written exercises.

// ---------- net.internet ----------
P({id:"nw1",tp:"net",c:"net.internet",t:"Split into packets and reassemble",d:"E",pr:1,p:`The internet moves data in small packets that can arrive out of order. Write <code>reassemble(packets)</code>: each packet is <code>(seq, total, chunk)</code>. Return the message (chunks joined in seq order, seq starting at 0), or None if any packet is missing or the list is empty. Duplicates may arrive.`,
sig:"reassemble(packets)",
T:[["reassemble([(1, 3, 'lo '), (0, 3, 'Hel'), (2, 3, 'you')])","'Hello you'"],["reassemble([(0, 2, 'a')])","None"],["reassemble([(0, 2, 'a'), (1, 2, 'b'), (0, 2, 'a')])","'ab'"],["reassemble([])","None"]],
h:[`Put chunks in a dict by seq; check you have all of 0..total−1.`],
sol:R`def reassemble(packets):
    if not packets:
        return None
    total = packets[0][1]
    got = {seq: chunk for seq, _, chunk in packets}
    if any(i not in got for i in range(total)):
        return None
    return "".join(got[i] for i in range(total))`,
why:`IP itself doesn't guarantee order or delivery; TCP adds sequence numbers so the receiver can do exactly this (and ask for missing pieces).`,
w:["Joining packets in arrival order scrambles the message.","Index by sequence number.",["dict seq → chunk (duplicates overwrite harmlessly)","Any of 0..total−1 missing → None","Join in order"],"An empty list has no total to check: return None."]});

// ---------- net.url ----------
P({id:"nw2",tp:"net",c:"net.url",t:"Parse a URL by hand",d:"M",pr:1,p:`Write <code>parse_url(url)</code> returning a dict with <code>scheme</code>, <code>host</code>, <code>port</code> (int; default 80 for http and 443 for https), <code>path</code> (default "/") and <code>query</code> (a dict of key → value; no repeated keys). Don't use urllib.`,
sig:"parse_url(url)",
T:[["parse_url('https://example.com/search?q=cats&page=2')","{'scheme': 'https', 'host': 'example.com', 'port': 443, 'path': '/search', 'query': {'q': 'cats', 'page': '2'}}"],["parse_url('http://localhost:8000')","{'scheme': 'http', 'host': 'localhost', 'port': 8000, 'path': '/', 'query': {}}"],["parse_url('http://a.io/x/y?flag')['query']","{'flag': ''}"]],
h:[`Split off "scheme://" first, then the query at "?", then path at the first "/", then the port at ":".`],
sol:R`def parse_url(url):
    scheme, rest = url.split("://", 1)
    rest, _, qs = rest.partition("?")
    hostport, slash, path = rest.partition("/")
    host, _, port = hostport.partition(":")
    query = {}
    for pair in qs.split("&") if qs else []:
        k, _, v = pair.partition("=")
        query[k] = v
    return {"scheme": scheme, "host": host,
            "port": int(port) if port else {"http": 80, "https": 443}[scheme],
            "path": "/" + path if slash else "/", "query": query}`,
why:`This is step one of "what happens when you type a URL": the browser works out where to connect (host, port) and what to ask for (path, query). Real code uses urllib.parse, which also handles user info, fragments and percent-encoding.`,
w:["Regexes for URLs are notoriously easy to get wrong.","Peel off one piece at a time with partition.",["scheme before '://'","query after '?', then path after the first '/'","port after ':', else the scheme's default"],"partition never raises when the separator is missing, which keeps the code short."]});

// ---------- net.osi ----------
P({id:"nw3",tp:"net",c:"net.osi",t:"Encapsulation, layer by layer",d:"E",pr:2,p:`Each layer wraps the data from the layer above in its own header. Write <code>encapsulate(data, layers)</code> where <code>layers</code> goes from the top (e.g. "HTTP") to the bottom (e.g. "Ethernet"), returning a string like <code>"Ethernet[IP[TCP[HTTP[hi]]]]"</code>, and <code>decapsulate(frame)</code> that returns <code>(list of layers top to bottom, data)</code>.`,
sig:"encapsulate(data, layers)",st:R`def encapsulate(data, layers):
    pass

def decapsulate(frame):
    pass`,
T:[["encapsulate('hi', ['HTTP', 'TCP', 'IP', 'Ethernet'])","'Ethernet[IP[TCP[HTTP[hi]]]]'"],["encapsulate('x', [])","'x'"],["decapsulate('Ethernet[IP[UDP[DNS[q]]]]')","(['DNS', 'UDP', 'IP', 'Ethernet'], 'q')"],["decapsulate('raw')","([], 'raw')"]],
h:[`Wrap from the top layer outward: loop over layers in order.`,`Unwrap: while the string ends with "]", split at the first "[".`],
sol:R`def encapsulate(data, layers):
    for layer in layers:
        data = layer + "[" + data + "]"
    return data

def decapsulate(frame):
    outer = []
    while frame.endswith("]") and "[" in frame:
        name, frame = frame.split("[", 1)
        frame = frame[:-1]
        outer.append(name)
    return outer[::-1], frame`,
why:`A router only unwraps up to the IP header; a switch only up to Ethernet. Each layer can change without the others knowing, which is the whole point of layering.`,
w:["Hard-coding four layers breaks for UDP, QUIC or tunnels.","Wrap in a loop; unwrap in a loop.",["encapsulate: data = layer[data] for each layer, top first","decapsulate: peel the outermost name each time","Reverse the collected names so they read top to bottom"],"The application data is innermost; Ethernet is outermost on the wire."]});

// ---------- net.ip ----------
P({id:"nw4",tp:"net",c:"net.ip",t:"Is this IP in the subnet?",d:"M",pr:1,p:`Write <code>in_subnet(ip, cidr)</code>: does an IPv4 address belong to a network like <code>"192.168.1.0/24"</code>? Convert addresses to 32-bit integers yourself (no ipaddress module).`,
sig:"in_subnet(ip, cidr)",
T:[["in_subnet('192.168.1.77', '192.168.1.0/24')","True"],["in_subnet('192.168.2.1', '192.168.1.0/24')","False"],["in_subnet('10.20.30.40', '10.0.0.0/8')","True"],["in_subnet('8.8.8.8', '0.0.0.0/0')","True"],["in_subnet('172.16.5.4', '172.16.4.0/23')","True"],["in_subnet('172.16.6.1', '172.16.4.0/23')","False"]],
h:[`ip → int: for each of the 4 parts, value = value * 256 + part.`,`mask = the top n bits set: <code>(0xFFFFFFFF &lt;&lt; (32 - n)) &amp; 0xFFFFFFFF</code>. Same network if ip &amp; mask == net &amp; mask.`],
sol:R`def to_int(ip):
    v = 0
    for part in ip.split("."):
        v = v * 256 + int(part)
    return v

def in_subnet(ip, cidr):
    net, bits = cidr.split("/")
    mask = (0xFFFFFFFF << (32 - int(bits))) & 0xFFFFFFFF
    return to_int(ip) & mask == to_int(net) & mask`,
why:`Every host does this check to decide whether to send a packet straight to the destination (same subnet) or to the router. Firewalls and cloud security groups match CIDR ranges the same way.`,
w:["Comparing the first three octets as strings only works for /24.","Masks on 32-bit integers handle any prefix length.",["Convert both addresses to integers","Build the mask from the prefix length","Compare the masked values"],"/0 means 'every address': the mask is 0, so everything matches."]});

P({id:"nw5",tp:"net",c:"net.ip",t:"Subnet calculator",d:"M",pr:2,p:`Write <code>subnet(cidr)</code> returning a dict with the <code>network</code> address, <code>broadcast</code> address (both dotted strings) and number of usable <code>hosts</code> (total addresses minus network and broadcast; for /31 and /32 use 2 and 1).`,
sig:"subnet(cidr)",
T:[["subnet('192.168.1.130/25')","{'network': '192.168.1.128', 'broadcast': '192.168.1.255', 'hosts': 126}"],["subnet('10.0.0.0/8')","{'network': '10.0.0.0', 'broadcast': '10.255.255.255', 'hosts': 16777214}"],["subnet('1.2.3.4/32')","{'network': '1.2.3.4', 'broadcast': '1.2.3.4', 'hosts': 1}"],["subnet('1.2.3.4/31')['hosts']","2"]],
h:[`network = ip &amp; mask; broadcast = network | ~mask (within 32 bits).`,`To print an int as dotted quad: take (v &gt;&gt; 24) &amp; 255, (v &gt;&gt; 16) &amp; 255, ...`],
sol:R`def subnet(cidr):
    ip, bits = cidr.split("/")
    n = int(bits)
    v = 0
    for part in ip.split("."):
        v = v * 256 + int(part)
    mask = (0xFFFFFFFF << (32 - n)) & 0xFFFFFFFF
    net = v & mask
    bcast = net | (~mask & 0xFFFFFFFF)
    dot = lambda x: ".".join(str((x >> s) & 255) for s in (24, 16, 8, 0))
    size = 2 ** (32 - n)
    return {"network": dot(net), "broadcast": dot(bcast), "hosts": size - 2 if n < 31 else size}`,
why:`Cloud VPC design is this arithmetic: a /16 VPC split into /24 subnets gives 256 subnets of 251 usable hosts each (AWS reserves 5 per subnet).`,
w:["Counting addresses by hand for each prefix is slow and error-prone.","Masks give network and broadcast; 2^(32 − n) gives the size.",["Parse and build the mask","network = ip & mask, broadcast = network | inverted mask","hosts = size − 2 (special cases for /31 and /32)"],"/31 links (point-to-point) use both addresses; there's no broadcast."]});

// ---------- net.dns ----------
P({id:"nw6",tp:"net",c:"net.dns",t:"Resolve through CNAME chains",d:"M",pr:1,p:`<code>records</code> maps a name to either <code>("A", ip)</code> or <code>("CNAME", other_name)</code>. Write <code>resolve(records, name)</code> returning the IP, following CNAMEs. Return None if a name is missing or the chain loops.`,
sig:"resolve(records, name)",
setup:R`DNS = {"www.shop.com": ("CNAME", "shop.cdn.net"), "shop.cdn.net": ("CNAME", "edge7.cdn.net"),
       "edge7.cdn.net": ("A", "203.0.113.7"), "api.shop.com": ("A", "198.51.100.2"),
       "loop1.com": ("CNAME", "loop2.com"), "loop2.com": ("CNAME", "loop1.com"), "broken.com": ("CNAME", "gone.com")}`,
T:[["resolve(DNS, 'www.shop.com')","'203.0.113.7'"],["resolve(DNS, 'api.shop.com')","'198.51.100.2'"],["resolve(DNS, 'loop1.com')","None"],["resolve(DNS, 'broken.com')","None"],["resolve(DNS, 'nope.com')","None"]],
h:[`Loop: look up the name; an A record ends it; a CNAME replaces the name. Keep a set of names seen to detect loops.`],
sol:R`def resolve(records, name):
    seen = set()
    while name in records and name not in seen:
        seen.add(name)
        kind, value = records[name]
        if kind == "A":
            return value
        name = value
    return None`,
why:`CDNs work this way: your www name is a CNAME to the CDN, which answers with the edge server nearest the user. Real resolvers also cap chain length.`,
w:["Recursion without a visited set loops forever on a CNAME cycle.","Follow the chain with a visited set.",["While the name exists and wasn't seen","A → return the IP; CNAME → follow it","Missing name or loop → None"],"A CNAME can't coexist with other records at the same name, which is why the bare domain (shop.com) can't usually be a CNAME."]});

P({id:"nw7",tp:"net",c:"net.dns",t:"A DNS cache with TTLs",d:"M",pr:2,p:`Resolvers cache answers for their TTL (time to live, seconds). Write <code>class DnsCache</code> with <code>put(name, ip, ttl, now)</code> and <code>get(name, now)</code>, which returns the IP if the entry hasn't expired (now &lt; stored time + ttl), else None.`,
sig:"DnsCache()",st:R`class DnsCache:
    def __init__(self):
        pass

    def put(self, name, ip, ttl, now):
        pass

    def get(self, name, now):
        pass`,
setup:R`def scenario():
    c = DnsCache()
    c.put("a.com", "1.1.1.1", 60, now=100)
    c.put("b.com", "2.2.2.2", 5, now=100)
    out = [c.get("a.com", 103), c.get("b.com", 104), c.get("b.com", 105), c.get("x.com", 150)]
    c.put("a.com", "9.9.9.9", 60, now=170)
    out.append(c.get("a.com", 229))
    return out`,
T:[["scenario()","['1.1.1.1', '2.2.2.2', None, None, '9.9.9.9']"],["DnsCache().get('z', 0)","None"],["(lambda c: (c.put('k', 'v', 0, 5), c.get('k', 5))[1])(DnsCache())","None"]],
h:[`Store name → (ip, expires_at) with expires_at = now + ttl.`],
sol:R`class DnsCache:
    def __init__(self):
        self.d = {}

    def put(self, name, ip, ttl, now):
        self.d[name] = (ip, now + ttl)

    def get(self, name, now):
        ip, exp = self.d.get(name, (None, 0))
        return ip if now < exp else None`,
why:`TTLs are the trade-off between speed and freshness: long TTLs mean fewer lookups but slow propagation when you change an IP. Lower the TTL before a planned migration.`,
w:["Storing the TTL instead of the expiry time forces you to remember when it was stored.","Store the absolute expiry time.",["put: d[name] = (ip, now + ttl)","get: return ip if now < expiry","Missing → None"],"TTL 0 means don't cache at all."]});

// ---------- net.tcpudp ----------
P({id:"nw8",tp:"net",c:"net.tcpudp",t:"TCP receiver: reorder and ACK",d:"M",pr:1,p:`A TCP receiver gets segments <code>(seq, data)</code> where seq is the byte offset of the data's first byte (stream starts at 0). Segments may arrive out of order or duplicated. Write <code>receive(segments)</code> returning <code>(delivered, ack)</code>: the contiguous bytes from offset 0 that can be handed to the application, and the next byte offset it expects (what it would ACK).`,
sig:"receive(segments)",
T:[["receive([(0, 'He'), (2, 'llo')])","('Hello', 5)"],["receive([(2, 'llo'), (0, 'He')])","('Hello', 5)"],["receive([(0, 'ab'), (4, 'ef')])","('ab', 2)"],["receive([(0, 'ab'), (0, 'ab'), (2, 'cd')])","('abcd', 4)"],["receive([])","('', 0)"]],
h:[`Buffer out-of-order segments in a dict by seq; after each arrival, deliver while the buffer has the next expected offset.`],
sol:R`def receive(segments):
    buf, out, nxt = {}, "", 0
    for seq, data in segments:
        if seq >= nxt:
            buf[seq] = data
        while nxt in buf:
            chunk = buf.pop(nxt)
            out += chunk
            nxt += len(chunk)
    return out, nxt`,
why:`A gap stalls delivery even if later data has arrived: that's TCP head-of-line blocking, and it's the reason HTTP/3 moved to QUIC over UDP, where streams don't block each other.`,
w:["Delivering segments as they arrive scrambles the stream.","Buffer until the gap fills; ACK the next byte you need.",["Keep segments with seq ≥ next expected","While buf has nxt: append it, advance nxt","Return delivered text and nxt (the ACK)"],"Duplicate segments must not be delivered twice."]});

// ---------- net.handshake ----------
P({id:"nw9",tp:"net",c:"net.handshake",t:"A TCP state machine",d:"M",pr:2,p:`Simulate a simplified TCP connection's state. Start in <code>CLOSED</code>. Transitions (event: from → to):
<ul><li>"listen": CLOSED → LISTEN</li><li>"connect" (send SYN): CLOSED → SYN_SENT</li><li>"syn" (receive SYN): LISTEN → SYN_RCVD</li><li>"synack" (receive SYN+ACK): SYN_SENT → ESTABLISHED</li><li>"ack": SYN_RCVD → ESTABLISHED</li><li>"close" (send FIN): ESTABLISHED → FIN_WAIT</li><li>"fin" (receive FIN): ESTABLISHED → CLOSE_WAIT, FIN_WAIT → TIME_WAIT</li><li>"timeout": TIME_WAIT → CLOSED</li></ul>
Write <code>tcp_state(events)</code> returning the final state, or <code>"ERROR"</code> as soon as an event isn't valid in the current state.`,
sig:"tcp_state(events)",
T:[["tcp_state(['connect', 'synack'])","'ESTABLISHED'"],["tcp_state(['listen', 'syn', 'ack'])","'ESTABLISHED'"],["tcp_state(['connect', 'synack', 'close', 'fin', 'timeout'])","'CLOSED'"],["tcp_state(['listen', 'syn', 'ack', 'fin'])","'CLOSE_WAIT'"],["tcp_state(['synack'])","'ERROR'"],["tcp_state([])","'CLOSED'"]],
h:[`A dict keyed by (state, event) → next state.`],
sol:R`def tcp_state(events):
    T = {("CLOSED", "listen"): "LISTEN", ("CLOSED", "connect"): "SYN_SENT",
         ("LISTEN", "syn"): "SYN_RCVD", ("SYN_SENT", "synack"): "ESTABLISHED",
         ("SYN_RCVD", "ack"): "ESTABLISHED", ("ESTABLISHED", "close"): "FIN_WAIT",
         ("ESTABLISHED", "fin"): "CLOSE_WAIT", ("FIN_WAIT", "fin"): "TIME_WAIT",
         ("TIME_WAIT", "timeout"): "CLOSED"}
    state = "CLOSED"
    for e in events:
        if (state, e) not in T:
            return "ERROR"
        state = T[(state, e)]
    return state`,
why:`The three-way handshake (SYN, SYN-ACK, ACK) costs one round trip before any data, which is why TLS 1.3 and QUIC work hard to cut handshake round trips. TIME_WAIT lingers so stray old packets can't confuse a new connection.`,
w:["Nested if/elif per state becomes unreadable fast.","A transition table.",["T[(state, event)] = next state","Unknown pair → ERROR","Otherwise move to the next state"],"Lots of sockets in CLOSE_WAIT on a server means your code never closes connections the other side closed."]});

// ---------- net.http ----------
P({id:"nw10",tp:"net",c:"net.http",t:"Parse a raw HTTP request",d:"M",pr:1,p:`HTTP/1.1 is plain text: a request line, header lines, an empty line, then the body, with lines ending in <code>\\r\\n</code>. Write <code>parse_request(raw)</code> returning a dict with <code>method</code>, <code>path</code>, <code>version</code>, <code>headers</code> (names lowercased, values stripped) and <code>body</code>.`,
sig:"parse_request(raw)",
setup:R`REQ = "POST /api/login HTTP/1.1\r\nHost: example.com\r\nContent-Type: application/json\r\nContent-Length: 15\r\n\r\n{\"user\": \"ann\"}"`,
T:[["parse_request(REQ)['method']","'POST'"],["parse_request(REQ)['headers']","{'host': 'example.com', 'content-type': 'application/json', 'content-length': '15'}"],["parse_request(REQ)['body']","'{\"user\": \"ann\"}'"],["parse_request('GET / HTTP/1.1\\r\\nHost: a\\r\\n\\r\\n')","{'method': 'GET', 'path': '/', 'version': 'HTTP/1.1', 'headers': {'host': 'a'}, 'body': ''}"]],
h:[`Split once at "\\r\\n\\r\\n" into head and body.`,`First head line splits into three parts; each other line splits at the first ":".`],
sol:R`def parse_request(raw):
    head, _, body = raw.partition("\r\n\r\n")
    lines = head.split("\r\n")
    method, path, version = lines[0].split(" ", 2)
    headers = {}
    for line in lines[1:]:
        name, _, value = line.partition(":")
        headers[name.strip().lower()] = value.strip()
    return {"method": method, "path": path, "version": version, "headers": headers, "body": body}`,
why:`Header names are case-insensitive, so normalise them. Real servers use Content-Length (or chunked encoding) to know where the body ends on a shared connection.`,
w:["Splitting the whole request on ':' breaks values that contain colons (URLs, times).","Separate head from body, then parse line by line.",["partition at the blank line","Request line → method, path, version","Each header: partition at the first ':', lowercase the name"],"HTTP/2 and HTTP/3 are binary, but carry the same methods, paths and headers."]});

// ---------- net.http2 ----------
P({id:"nw11",tp:"net",c:"net.http2",t:"Round trips: HTTP/1.1 vs HTTP/2",d:"E",pr:2,p:`A page needs <code>n</code> resources after the HTML. Over HTTP/1.1 without pipelining, each connection fetches one resource per round trip, and the browser opens up to <code>conns</code> connections (6 by default). HTTP/2 multiplexes everything over one connection. Write <code>fetch_rtts(n, conns=6)</code> returning <code>(http1_round_trips, http2_round_trips)</code>, ignoring bandwidth.`,
sig:"fetch_rtts(n, conns=6)",
T:[["fetch_rtts(30)","(5, 1)"],["fetch_rtts(6)","(1, 1)"],["fetch_rtts(7)","(2, 1)"],["fetch_rtts(0)","(0, 0)"],["fetch_rtts(10, 2)","(5, 1)"]],
h:[`HTTP/1.1: ceil(n / conns). HTTP/2: 1 if n &gt; 0.`],
sol:R`def fetch_rtts(n, conns=6):
    return (n + conns - 1) // conns, 1 if n else 0`,
why:`This is why HTTP/1.1-era sites bundled CSS/JS and used image sprites and domain sharding; with HTTP/2 those hacks are mostly unnecessary.`,
w:["Assuming one round trip per resource ignores parallel connections.","Batches of conns requests per round trip; HTTP/2 sends them all at once.",["HTTP/1.1: ceil(n / conns)","HTTP/2: 1 for any n > 0","0 resources → 0"],"HTTP/2 over TCP still suffers if a packet is lost: every stream waits. HTTP/3 fixes that."]});

// ---------- net.tls ----------
P({id:"nw12",tp:"net",c:"net.tls",t:"Verify a message with HMAC",d:"M",pr:1,p:`TLS protects each record's integrity with a keyed hash. Write <code>sign(key, msg)</code> returning the hex HMAC-SHA256 of the message, and <code>verify(key, msg, tag)</code> returning True only if the tag matches, comparing in constant time. Use the <code>hmac</code> and <code>hashlib</code> modules; key and msg are strings.`,
sig:"sign(key, msg)",st:R`import hmac, hashlib

def sign(key, msg):
    pass

def verify(key, msg, tag):
    pass`,
T:[["sign('k', 'hello')[:16]","'406e4b43f87095aa'"],["verify('k', 'hello', sign('k', 'hello'))","True"],["verify('k', 'hellp', sign('k', 'hello'))","False"],["verify('other', 'hello', sign('k', 'hello'))","False"]],
h:[`<code>hmac.new(key.encode(), msg.encode(), hashlib.sha256).hexdigest()</code>`,`<code>hmac.compare_digest(a, b)</code> takes the same time whether the first or last character differs.`],
sol:R`import hmac, hashlib

def sign(key, msg):
    return hmac.new(key.encode(), msg.encode(), hashlib.sha256).hexdigest()

def verify(key, msg, tag):
    return hmac.compare_digest(sign(key, msg), tag)`,
why:`Without the key an attacker can't produce a valid tag, so tampering is detected. == on strings stops at the first difference, leaking timing that lets an attacker guess a tag byte by byte.`,
w:["sha256(key + msg) is vulnerable to length-extension attacks.","Use HMAC, and compare in constant time.",["sign: hmac.new(key, msg, sha256).hexdigest()","verify: recompute and compare_digest","Any change in key or message → False"],"Webhooks (Stripe, GitHub) are verified exactly like this."]});

// ---------- net.sockets ----------
P({id:"nw13",tp:"net",c:"net.sockets",t:"Address already in use",d:"M",pr:2,p:`Servers bind a socket to (ip, port). Two binds conflict if they use the same port and the same ip, or if either ip is the wildcard <code>"0.0.0.0"</code> (all interfaces). Write <code>bind_all(requests)</code> returning, for each <code>(ip, port)</code> request in order, <code>"ok"</code> or <code>"EADDRINUSE"</code> (failed binds don't hold the port).`,
sig:"bind_all(requests)",
T:[["bind_all([('127.0.0.1', 8000), ('127.0.0.1', 8000)])","['ok', 'EADDRINUSE']"],["bind_all([('127.0.0.1', 8000), ('10.0.0.5', 8000)])","['ok', 'ok']"],["bind_all([('0.0.0.0', 80), ('127.0.0.1', 80), ('0.0.0.0', 81)])","['ok', 'EADDRINUSE', 'ok']"],["bind_all([('10.0.0.5', 5432), ('0.0.0.0', 5432)])","['ok', 'EADDRINUSE']"]],
h:[`Keep a list of successful binds; check each new request against them.`],
sol:R`def bind_all(requests):
    bound, out = [], []
    for ip, port in requests:
        clash = any(p == port and (i == ip or "0.0.0.0" in (i, ip)) for i, p in bound)
        if clash:
            out.append("EADDRINUSE")
        else:
            bound.append((ip, port))
            out.append("ok")
    return out`,
why:`Binding to 127.0.0.1 makes a service reachable only from the same machine; 0.0.0.0 exposes it on every interface. Many data leaks come from databases bound to 0.0.0.0 on public servers.`,
w:["Checking only the port forgets that different interfaces can share it.","Port equal AND (same ip OR a wildcard involved).",["For each request, compare with successful binds","Clash → EADDRINUSE","Otherwise record it → ok"],"After a server restarts, a port in TIME_WAIT can also refuse binds: SO_REUSEADDR fixes that."]});

// ---------- net.nat ----------
P({id:"nw14",tp:"net",c:"net.nat",t:"A home router's NAT table",d:"M",pr:1,p:`A NAT router shares one public IP among private devices. Outgoing: a new (private_ip, private_port) gets the next free public port starting at <code>start</code>; the same pair reuses its port. Incoming: a packet to a public port goes to the mapped private pair, or is dropped. Write <code>nat(events, start=40000)</code>: events are <code>("out", ip, port)</code> and <code>("in", public_port)</code>. Return a list of results: the public port for "out", and <code>(ip, port)</code> or <code>"drop"</code> for "in".`,
sig:"nat(events, start=40000)",
T:[["nat([('out', '192.168.1.5', 5000), ('out', '192.168.1.9', 5000), ('in', 40001), ('in', 40007)])","[40000, 40001, ('192.168.1.9', 5000), 'drop']"],["nat([('out', '10.0.0.2', 80), ('out', '10.0.0.2', 80)])","[40000, 40000]"],["nat([('in', 40000)])","['drop']"]],
h:[`Two dicts: private pair → public port, and public port → private pair.`],
sol:R`def nat(events, start=40000):
    out_map, in_map, nxt, res = {}, {}, start, []
    for e in events:
        if e[0] == "out":
            pair = (e[1], e[2])
            if pair not in out_map:
                out_map[pair] = nxt
                in_map[nxt] = pair
                nxt += 1
            res.append(out_map[pair])
        else:
            res.append(in_map.get(e[1], "drop"))
    return res`,
why:`Unsolicited incoming packets are dropped because nothing maps them, which is why hosting a server at home needs port forwarding, and why peer-to-peer apps need tricks like STUN and hole punching.`,
w:["One table can't answer both directions efficiently.","Two dicts, one per direction.",["out: allocate the next public port for a new pair, reuse for a known pair","in: look up the public port","Unknown → drop"],"Two devices can use the same private port: the public port keeps them apart."]});

// ---------- net.routing ----------
P({id:"nw15",tp:"net",c:"net.routing",t:"Longest prefix match",d:"M",pr:1,p:`A router's table maps CIDR prefixes to next hops. For a destination IP, the <b>most specific</b> matching prefix (the longest one) wins. Write <code>route(table, ip)</code>: <code>table</code> is a list of <code>(cidr, hop)</code>. Return the hop, or None if nothing matches.`,
sig:"route(table, ip)",
setup:R`TABLE = [("0.0.0.0/0", "isp"), ("10.0.0.0/8", "core"), ("10.1.0.0/16", "dc1"), ("10.1.2.0/24", "rack2")]`,
T:[["route(TABLE, '10.1.2.3')","'rack2'"],["route(TABLE, '10.1.9.9')","'dc1'"],["route(TABLE, '10.200.0.1')","'core'"],["route(TABLE, '8.8.8.8')","'isp'"],["route(TABLE[1:], '8.8.8.8')","None"]],
h:[`Check every prefix (as in the subnet problem) and keep the matching one with the largest prefix length.`],
sol:R`def route(table, ip):
    def to_int(a):
        v = 0
        for part in a.split("."):
            v = v * 256 + int(part)
        return v
    dst, best, best_len = to_int(ip), None, -1
    for cidr, hop in table:
        net, n = cidr.split("/")
        n = int(n)
        mask = (0xFFFFFFFF << (32 - n)) & 0xFFFFFFFF
        if dst & mask == to_int(net) & mask and n > best_len:
            best, best_len = hop, n
    return best`,
why:`The default route 0.0.0.0/0 matches everything but loses to any more specific route. Real routers do this lookup at line rate with tries or special memory (TCAM).`,
w:["Taking the first match depends on table order and goes wrong.","Most specific match wins.",["For each route: does the destination match the prefix?","Keep the match with the longest prefix","None if nothing matched"],"A binary trie over address bits makes lookup O(32) regardless of table size."]});

P({id:"nw16",tp:"net",c:"net.routing",t:"How traceroute works",d:"E",pr:2,p:`traceroute sends packets with TTL = 1, 2, 3, … Each router decrements the TTL and, when it hits 0, replies "time exceeded", revealing itself. Given the list of router names on the path to the destination (the last one is the destination itself) and a set of routers that don't reply to probes, return what traceroute prints for each TTL: the router name, or <code>"*"</code>.`,
sig:"traceroute(path, silent)",
T:[["traceroute(['home', 'isp1', 'isp2', 'server'], set())","['home', 'isp1', 'isp2', 'server']"],["traceroute(['home', 'isp1', 'server'], {'isp1'})","['home', '*', 'server']"],["traceroute([], set())","[]"]],
h:[`The probe with TTL t expires at the t-th hop.`],
sol:R`def traceroute(path, silent):
    return ["*" if hop in silent else hop for hop in path]`,
why:`TTL exists so packets caught in a routing loop eventually die instead of circulating forever. Stars usually mean a router that filters ICMP, not a broken path.`,
w:["Thinking traceroute asks each router for its name directly.","TTL expiry makes each hop reveal itself in turn.",["TTL 1 → first router replies","TTL t → t-th hop","Silent routers show as *"],"Packets can take different paths for different probes, so real traceroute output can mix routes."]});

// ---------- net.proxy ----------
P({id:"nw17",tp:"net",c:"net.proxy",t:"Find the real client IP",d:"M",pr:2,p:`Behind reverse proxies, the TCP peer is your proxy, and the client IP travels in the <code>X-Forwarded-For</code> header, which each proxy <b>appends</b> to: <code>"client, proxy1, proxy2"</code>. Clients can forge the leftmost entries, so trust only the entries added by your own <code>trusted</code> proxies (a count). Write <code>client_ip(xff, peer, trusted)</code>: build the chain as XFF entries plus the peer, then skip <code>trusted</code> entries from the right and return the next one (or the leftmost if you run out).`,
sig:"client_ip(xff, peer, trusted)",
T:[["client_ip('203.0.113.9', '10.0.0.2', 1)","'203.0.113.9'"],["client_ip('6.6.6.6, 203.0.113.9', '10.0.0.2', 1)","'203.0.113.9'"],["client_ip('203.0.113.9, 10.0.0.3', '10.0.0.2', 2)","'203.0.113.9'"],["client_ip('', '198.51.100.4', 0)","'198.51.100.4'"],["client_ip('1.1.1.1', '10.0.0.2', 5)","'1.1.1.1'"]],
h:[`chain = [x.strip() for x in xff.split(",") if x.strip()] + [peer]; index = len(chain) − 1 − trusted, clamped at 0.`],
sol:R`def client_ip(xff, peer, trusted):
    chain = [x.strip() for x in xff.split(",") if x.strip()] + [peer]
    return chain[max(0, len(chain) - 1 - trusted)]`,
why:`Taking the leftmost X-Forwarded-For value lets anyone spoof their IP and bypass rate limits or IP allow-lists (the second test's 6.6.6.6 is forged).`,
w:["Taking xff.split(',')[0] trusts whatever the client sent.","Count back from the right through proxies you control.",["chain = XFF entries + the TCP peer","Skip trusted entries from the right","Return the next one (clamped)"],"Each proxy appends the address it received the request from."]});

// ---------- net.httpcodes ----------
P({id:"nw18",tp:"net",c:"net.httpcodes",t:"Should the client retry?",d:"E",pr:1,p:`Write <code>should_retry(status, method)</code> for a cautious client. Retry on 429 (too many requests), 502, 503 and 504, but only for idempotent methods (GET, HEAD, PUT, DELETE, OPTIONS), because the server may have done part of the work. Don't retry anything else: other 4xx mean the request itself is wrong, and a 500 is more often a bug than a passing fault.`,
sig:"should_retry(status, method)",
T:[["should_retry(503, 'GET')","True"],["should_retry(503, 'POST')","False"],["should_retry(404, 'GET')","False"],["should_retry(429, 'PUT')","True"],["should_retry(500, 'GET')","False"],["should_retry(200, 'GET')","False"]],
h:[`Two sets and an and.`],
sol:R`def should_retry(status, method):
    return status in {429, 502, 503, 504} and method.upper() in {"GET", "HEAD", "PUT", "DELETE", "OPTIONS"}`,
why:`Retrying a POST can charge a card twice; POSTs need an idempotency key before they're safe to retry. 500 often means a bug, so retrying usually just repeats it (some clients do retry it once).`,
w:["Retrying every error amplifies outages and duplicates side effects.","Retry only transient errors on idempotent requests.",["Transient: 429, 502, 503, 504","Idempotent methods only","Everything else: don't retry"],"Always retry with exponential backoff and jitter, and respect Retry-After on 429/503."]});

// ---------- net.troubleshoot ----------
P({id:"nw19",tp:"net",c:"net.troubleshoot",t:"Which layer is broken?",d:"E",pr:2,p:`Debug bottom-up. Given a dict of check results (True = worked) for <code>link</code> (cable/Wi-Fi up), <code>gateway</code> (can ping the router), <code>internet</code> (can ping 8.8.8.8), <code>dns</code> (names resolve), <code>tcp</code> (can connect to the server's port) and <code>http</code> (got a 2xx), return the name of the <b>first</b> failing check in that order, or <code>"ok"</code>. Missing checks count as passed.`,
sig:"first_failure(checks)",
T:[["first_failure({'link': True, 'gateway': True, 'internet': True, 'dns': False, 'tcp': False})","'dns'"],["first_failure({'link': False, 'dns': False})","'link'"],["first_failure({'http': False})","'http'"],["first_failure({})","'ok'"]],
h:[`Loop over the ordered names; return the first with checks.get(name, True) False.`],
sol:R`def first_failure(checks):
    for name in ["link", "gateway", "internet", "dns", "tcp", "http"]:
        if not checks.get(name, True):
            return name
    return "ok"`,
why:`"Can ping 8.8.8.8 but not google.com" points straight at DNS. Checking layers in order stops you chasing an application bug when the cable is unplugged.`,
w:["Jumping straight to the app logs wastes time when the network is down.","Check from the bottom layer up.",["Ordered list of checks","First failure is the place to look","All passed → ok"],"Higher checks failing is often just a symptom of a lower failure."]});

// ---------- practice sets ----------
PRAC("net.url", {x:[["Narrate typing a URL", "Write the steps from typing https://shop.com/cart and pressing Enter to the page appearing, in 8–10 numbered steps, naming the protocol at each step.", "1) The browser parses the URL: scheme https, host shop.com, port 443, path /cart. 2) Cache checks: HSTS list, browser DNS cache, OS cache. 3) DNS: ask the resolver (UDP 53 or DoH), which queries root → .com → shop.com's name servers and returns an IP (maybe a CDN edge). 4) TCP three-way handshake with that IP on port 443 (or QUIC over UDP for HTTP/3). 5) TLS handshake: certificate checked against trusted CAs and the host name, keys agreed. 6) HTTP request: GET /cart with Host, cookies and other headers. 7) The CDN or load balancer forwards it to an app server, which reads the session cookie, queries databases and caches, and renders HTML or JSON. 8) HTTP response with status, headers (caching, cookies) and the body. 9) The browser parses HTML, builds the DOM and CSSOM, fetches CSS, JS and images (more requests on the same connection), runs JavaScript, lays out and paints. 10) The connection stays open (keep-alive) for further requests."]]});
PRAC("net.sockets", {x:[["Write a server's socket calls", "List, in order, the socket API calls a TCP echo server makes and those a client makes, with one line on what each does.", "<b>Server:</b> socket() creates an endpoint; bind((host, port)) attaches it to an address; listen() marks it as accepting connections with a backlog queue; accept() blocks until a client connects and returns a new socket for that client; recv()/send() exchange data on the client socket; close() ends that connection (the listening socket keeps accepting). <b>Client:</b> socket(); connect((host, port)) performs the TCP handshake; send()/recv(); close(). In Python: <code>with socket.create_server(('', 8000)) as s: conn, addr = s.accept()</code>."]]});
PRAC("net.troubleshoot", {x:[["Debug \"the website is down\"", "A user says your site doesn't load. List the commands you'd run, in order, and what each result would tell you.", "1) <code>ping 8.8.8.8</code>: basic internet connectivity (fails → their network). 2) <code>dig shop.com</code> or nslookup: DNS resolves to the expected IP? (wrong or no answer → DNS). 3) <code>ping</code> or <code>traceroute</code> the IP: reachable, and where does the path stop? (ICMP may be blocked, so don't over-trust it). 4) <code>nc -vz shop.com 443</code> or <code>telnet</code>: is the port open? (refused → nothing listening; timeout → firewall). 5) <code>curl -v https://shop.com</code>: TLS handshake and certificate valid? HTTP status? (cert errors, 5xx, redirects loops). 6) Check from another network or a monitoring service to tell \"down for everyone\" from \"down for this user\". 7) Server side: load balancer health checks, app logs, recent deploys, dashboards."]]});
