// Networking, in the lesson layout: the opening problem (hook), objectives, level names, common mistakes,
// Test yourself (multiple choice, output and code questions), the Learn exercise, summary, glossary,
// extra interview questions, and the best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Practical Networking": { w: "Ed Harmoush's channel and site, from a long-time network engineer and instructor: clear, practical lessons on subnetting, packet flow, NAT and TLS.",
    l: [["practicalnetworking.net", "https://www.practicalnetworking.net/", "free articles behind the videos"], ["Packet Traveling series", "https://www.practicalnetworking.net/series/packet-traveling/packet-traveling/", "how a packet crosses switches and routers, step by step"]] },
  "Hussein Nasser": { w: "a backend engineer and author whose long-form videos and courses dissect protocols (HTTP, TCP, TLS, QUIC) and proxies from first principles.",
    l: [["Hussein Nasser on YouTube", "https://www.youtube.com/@hnasr", "the Backend Engineering Show and protocol deep dives"]] },
  "Ben Eater": { w: "an electronics educator known for building computers and network links from scratch on breadboards; his videos explain each layer down to the electrical signal.",
    l: [["eater.net", "https://eater.net", "kits, schematics and notes for his projects"], ["Ben Eater on YouTube", "https://www.youtube.com/@BenEater", "the 8-bit computer, 6502 and networking series"]] },
  "Professor Messer": { w: "James Messer's free, full-length CompTIA A+, Network+ and Security+ training courses, used by millions preparing for IT certifications.",
    l: [["professormesser.com", "https://www.professormesser.com/", "complete free courses with notes"]] }
});
{
MORE({id:"net.internet",
hook:{s:`<p>You send a photo from your phone in London to a friend in Sydney. In about a quarter of a second it has crossed your home Wi-Fi, your provider's network, an undersea cable and several other companies' networks, none of which you pay directly or ever see. Nobody runs "the internet", yet the photo arrives intact.</p>`,
 q:`How does data find its way across thousands of independent networks with no one in charge?`,
 a:`the internet is a network of networks that moves data as small, independently routed packets. You'll learn packets and packet switching, IP addresses, switches vs routers, ISPs and exchange points, and how the protocol layers (IP, TCP/UDP, DNS, HTTP) divide the work.`},
obj:["Explain packet switching and why data is split into packets","Distinguish hosts, links, switches and routers, and how ISPs interconnect","Describe the job of each main protocol (IP, TCP/UDP, DNS, HTTP) when you load a page"],
lvn:["Packets and addresses","Switches and routers","Layers working together"],
pit:["Saying the internet and the web are the same: the web (HTTP and browsers) is one application running on the internet, alongside email, games and video calls.","Thinking packets follow a fixed path: each is routed independently and may take different routes and arrive out of order.","Confusing switches and routers: switches forward frames inside one local network by MAC address; routers forward packets between networks by IP address.","Imagining a central control point: routing is decentralised; networks exchange routes with BGP."],
mcq:[["Why is data sent as many small packets instead of one long stream over a reserved line?",["It is more secure","Links are shared fairly and efficiently: many conversations interleave, and a lost packet only needs that piece resent","Packets are smaller on disk"],1,"Packet switching lets millions of users share the same links, routes around failures, and makes recovery cheap. The old telephone network reserved a whole circuit per call, wasting it during silence."],
 ["Which device forwards traffic <b>between</b> different networks using IP addresses?",["A switch","A router","A hub"],1,"Routers read the destination IP address and pick the next hop from a routing table. Switches work inside one network (layer 2), using MAC addresses."],
 ["Which protocol turns <code>example.com</code> into an IP address?",["HTTP","TCP","DNS"],2,"DNS is the internet's directory. TCP then carries bytes reliably between the two programs, and HTTP is the conversation the browser and server have over that connection."],
 {k:"out",q:"What does this print?",code:R`msg = "Hello, internet!"
packets = [(i, msg[i:i + 5]) for i in range(0, len(msg), 5)]
arrived = [packets[2], packets[0], packets[3], packets[1]]   # different routes
print(len(packets), "".join(chunk for _, chunk in sorted(arrived)))`,a:"4 Hello, internet!",why:"The 16-character message becomes 4 packets of up to 5 characters, each tagged with its offset. They arrive out of order, and sorting by offset puts the message back together, which is the job TCP's sequence numbers do."},
 {k:"out",q:"Each router decrements a packet's TTL and drops it at 0. What does this print?",code:R`path = ["home", "isp1", "ix", "isp2", "cdn", "server"]
ttl, reached = 4, []
for hop in path[1:]:
    ttl -= 1
    if ttl == 0:
        reached.append("dropped at " + hop)
        break
    reached.append(hop)
print(reached)`,a:"['isp1', 'ix', 'isp2', 'dropped at cdn']",why:"The TTL (time to live) caps how many routers a packet can cross so a routing loop can't keep it alive forever. With TTL 4 it dies at the fourth router. traceroute deliberately sends packets with TTL 1, 2, 3, … to discover each hop."},
 {k:"val",q:"A 1,500-byte packet crosses 3 links, each 10 Mbit/s with 5 ms propagation delay, and each router must receive the whole packet before forwarding it. What is the total delay in ms (value of <code>total</code>)?",code:R`size_bits = 1500 * 8
links = [(10_000_000, 5), (10_000_000, 5), (10_000_000, 5)]   # (bits/s, ms)
total = 0
for bw, prop in links:
    total += size_bits / bw * 1000 + prop   # transmission + propagation
total = round(total, 1)`,a:"18.6",ev:"total",why:"Pushing 12,000 bits onto a 10 Mbit/s link takes 1.2 ms (transmission delay); the signal then travels for 5 ms (propagation delay). Store-and-forward pays both on every link: 3 × 6.2 = 18.6 ms."},
 {k:"pick",q:"Which line describes the job of the <b>transport</b> layer when this page loads?",code:R`1  DNS: look up the IP address of shop.example
2  TCP: deliver the bytes reliably, in order, to port 443 on that host
3  IP: route each packet hop by hop to 203.0.113.7
4  Wi-Fi: carry frames from the laptop to the home router`,o:["line 1","line 2","line 3","line 4"],a:1,why:"TCP (transport) moves data between two programs, identified by ports, adding reliability and ordering. IP (network layer) gets packets between machines; Wi-Fi (link layer) moves frames across one hop; DNS is an application-layer service."}],
sum:`<p>The internet is a <b>network of networks</b>: home and office networks, ISPs and cloud providers, connected at internet exchange points and by transit agreements, with no central controller. Data travels as <b>packets</b>, each carrying source and destination <b>IP addresses</b> and routed independently, hop by hop, by <b>routers</b>; inside a local network, <b>switches</b> deliver frames by MAC address.</p><p>Protocols split the work into layers: the link layer (Ethernet, Wi-Fi) crosses one hop, <b>IP</b> gets packets between machines, <b>TCP</b> or <b>UDP</b> delivers data between programs (TCP adds reliability and ordering), and applications such as <b>DNS</b> (names to addresses) and <b>HTTP</b> (the web) run on top. Each packet pays transmission, propagation, queuing and processing delays on every link.</p>`,
gl:[["packet","A small unit of data with headers (addresses, lengths) that is routed independently."],["packet switching","Sending data as packets over shared links instead of reserving a circuit."],["IP address","A number identifying a network interface so packets can be routed to it."],["router","A device that forwards packets between networks using IP addresses."],["switch","A device that forwards frames within a local network using MAC addresses."],["ISP","Internet service provider: a network that connects customers to the rest of the internet."],["TTL","Time to live: a hop counter that stops packets circling forever."],["propagation delay","The time a signal takes to travel along a link (distance / signal speed)."]],
q:[{q:"What is the difference between bandwidth and latency?",a:`<p><b>Bandwidth</b> is how much data a link can carry per second (a pipe's width); <b>latency</b> is how long one bit takes to get from end to end (the pipe's length plus queues). A 1 Gbit/s link to another continent still has ~150 ms round trips. Small requests (API calls, page loads with many round trips) are dominated by latency; large transfers by bandwidth. CDNs reduce latency by moving content closer; compression and bigger pipes address bandwidth.</p>`},
 {q:"What is BGP and why does it matter?",a:`<p>The Border Gateway Protocol is how the tens of thousands of independently run networks (autonomous systems) tell each other which IP prefixes they can reach and through which path. Each network chooses routes by policy (cost, business relationships), not just distance. Because it relies on trust between networks, misconfigurations or hijacks can make large parts of the internet unreachable, as in well-known outages.</p>`}],
exr:"xf17",
vbest:{y:"AEaKrq3SpW8",t:"The Internet: Crash Course Computer Science #29",c:"CrashCourse",m:"11:58"},
vmore:[["Computer Networks: Crash Course Computer Science #28 (video)","https://www.youtube.com/watch?v=3QhU9jd03a0","local networks, MAC addresses and packets, the episode before"],["The World Wide Web: Crash Course Computer Science #30 (video)","https://www.youtube.com/watch?v=guvsH5OFizE","the application that runs on top, the episode after"]]});

MORE({id:"net.url",
hook:{s:`<p>An interviewer leans back and asks the most famous open question in tech interviews: "What happens when you type <code>https://shop.example.com/cart</code> into your browser and press Enter?" There is no single right answer, only how deep you can go and how well you organise it.</p>`,
 q:`What really happens between pressing Enter and seeing the page, and how do you explain it layer by layer?`,
 a:`a page load is a chain: parse the URL, check caches, DNS, TCP, TLS, HTTP, the server side, and rendering. You'll learn each step, what it costs in round trips, where caching short-circuits it, and how to structure the answer for an interview.`},
obj:["List the steps of a page load in order: URL parsing, caches, DNS, TCP, TLS, HTTP, server work, rendering","Estimate the round trips each step costs and how caching, connection reuse and CDNs remove them","Parse URLs into scheme, host, port, path, query and fragment"],
lvn:["The big picture","Round trips and caches","Go one level deeper"],
pit:["Starting with DNS and forgetting the browser's own caches (HSTS, DNS, HTTP cache, open connections), which often skip several steps.","Saying the fragment (<code>#reviews</code>) is sent to the server: it never leaves the browser.","Forgetting that TLS adds a round trip (1 in TLS 1.3, 2 in TLS 1.2) before the first byte of HTTP.","Stopping at \"the server sends HTML\": the browser then fetches CSS, JavaScript and images, often dozens of further requests."],
mcq:[["Which part of <code>https://shop.example.com:8443/search?q=lamp#reviews</code> is <b>not</b> sent to the server?",["the path /search","the query q=lamp","the fragment #reviews"],2,"The fragment identifies a place inside the page and is handled by the browser. Host and port select the server; the path and query go in the HTTP request line."],
 ["What is the correct order on a fresh connection?",["TCP handshake → DNS → TLS → HTTP","DNS → TCP handshake → TLS handshake → HTTP request","TLS → DNS → TCP → HTTP"],1,"You need the IP address (DNS) before you can open a TCP connection to it; TLS runs over that connection; only then can the encrypted HTTP request be sent."],
 ["Your browser has a fresh cached copy of the page (Cache-Control: max-age has not expired). What happens when you press Enter?",["The full DNS, TCP, TLS and HTTP sequence runs anyway","The browser can show the cached copy without any network round trip","The server is asked whether it changed"],1,"A fresh cache entry is used directly. When it's stale, the browser revalidates (If-None-Match / If-Modified-Since) and may get a tiny 304 Not Modified instead of the whole body."],
 {k:"out",q:"What does this print?",code:R`from urllib.parse import urlsplit, parse_qs

u = urlsplit("https://shop.example.com/search?q=desk+lamp&page=2#reviews")
port = u.port or {"http": 80, "https": 443}[u.scheme]
print(u.hostname, port, u.path, parse_qs(u.query)["q"], u.fragment)`,a:"shop.example.com 443 /search ['desk lamp'] reviews",why:"No port is written, so https's default 443 applies. In query strings <code>+</code> means a space. The fragment is parsed but, again, never sent in the request."},
 {k:"out",q:"Round trips on a fresh connection, 50 ms each. What does this print?",code:R`rtt = 50
steps = {"dns": 1, "tcp": 1, "tls13": 1, "http": 1}
fresh = sum(steps.values()) * rtt
reused = steps["http"] * rtt           # connection already open, DNS cached
print(fresh, reused, fresh // reused)`,a:"200 50 4",why:"A cold request costs four round trips before the first byte of HTML (DNS, TCP, TLS 1.3, HTTP); on a reused connection with DNS cached it costs one. That's why keep-alive, connection pooling, HTTP/2 and CDNs (shorter RTTs) matter so much."},
 {k:"val",q:"The page's HTML references 12 resources. Over HTTP/1.1 the browser opens 6 connections per host and each resource takes one round trip on its connection. How many round trips (<code>waves</code>) does fetching the resources take?",code:R`resources, conns = 12, 6
waves = -(-resources // conns)    # ceiling division`,a:"2",ev:"waves",why:"Six requests go out in parallel, then the next six: two waves. HTTP/2 multiplexes all 12 over a single connection, so they can go out in one wave, without opening (and TLS-handshaking) six connections."},
 {k:"pick",q:"Which step does the browser perform <b>last</b>?",code:R`A  build the DOM from the HTML
B  resolve shop.example.com to an IP address
C  verify the server's certificate
D  layout and paint the page`,o:["A","B","C","D"],a:3,why:"B (DNS) comes first, then the TCP and TLS handshakes (C, certificate check), then the HTTP response arrives and is parsed into the DOM (A). Layout and paint (D) happen once DOM and CSS are ready."}],
sum:`<p>Pressing Enter starts a chain. The browser parses the URL and checks its caches (HSTS list, HTTP cache, DNS cache, open connections). If it must go to the network: <b>DNS</b> resolves the host (browser → OS → recursive resolver → root → TLD → authoritative), a <b>TCP</b> handshake opens a connection (1 RTT; QUIC for HTTP/3), a <b>TLS</b> handshake verifies the certificate and agrees keys (1 RTT in TLS 1.3), and the <b>HTTP</b> request goes out. On the server side a CDN or load balancer, then application servers, caches and databases produce the response.</p><p>The browser then parses HTML into the DOM, CSS into the CSSOM, runs JavaScript, fetches further resources (in parallel; multiplexed on HTTP/2), and performs layout, paint and compositing. In interviews, give the full chain first, put numbers on round trips, then zoom into whichever step the interviewer picks.</p>`,
gl:[["URL","A web address: scheme, host, optional port, path, query and fragment."],["DNS resolution","Turning a host name into an IP address, via caches and resolvers."],["TCP handshake","SYN, SYN-ACK, ACK: the round trip that opens a TCP connection."],["TLS handshake","Agreeing keys and verifying the server's certificate before encrypted HTTP."],["round trip time (RTT)","The time for a message to reach the other side and a reply to come back."],["HSTS","A policy telling the browser to always use HTTPS for a site."],["DOM","The browser's tree of the page's elements, built from the HTML."],["CDN","Content delivery network: servers near users that cache and serve content."]],
q:[{q:"How would you make a page load faster for users far away from your servers?",a:`<p>Cut round trips and distance: put static assets and cacheable pages on a CDN; terminate TLS at the edge; use TLS 1.3 and HTTP/2 or HTTP/3 (fewer handshakes, multiplexing); keep connections alive; preconnect or dns-prefetch to third-party origins; set long cache lifetimes with content-hashed file names; compress (Brotli) and shrink payloads; inline critical CSS and defer non-critical JavaScript; and for dynamic data, run read replicas or edge compute in nearby regions.</p>`},
 {q:"Where can caching happen during a page load?",a:`<p>In the browser (HTTP cache, DNS cache, HSTS preload list, service workers), in the OS (DNS cache), at the recursive resolver (DNS answers by TTL), at CDN edges and reverse proxies (HTTP responses by Cache-Control), and in the application tier (Redis/Memcached, query caches, database buffer pools). Each layer can turn a full round trip, or a database query, into a local lookup.</p>`}],
exr:"xf18",
vbest:{y:"AlkDbnbv7dk",t:"What happens when you type a URL into your browser?",c:"ByteByteGo",m:"5:20"},
vmore:[["What happens when you type google.com into your browser and press enter? (Hussein Nasser, video)","https://www.youtube.com/watch?v=dh406O2v_1c","a 45-minute version that goes deep on every step"]]});

MORE({id:"net.osi",
hook:{s:`<p>An outage report says: "L7 load balancer returned 502s because the L4 health checks passed while the app was down." A colleague asks whether the new firewall rule is "layer 3 or layer 4", and the network team says the problem is "a layer 2 loop". Everyone talks in layer numbers, and you need to follow along.</p>`,
 q:`What are these layers, and why does the whole industry describe networks with them?`,
 a:`networking is split into layers, each solving one problem and wrapping the data from the layer above. You'll learn the 7-layer OSI model and the 4-layer TCP/IP model, what lives at each layer (protocols, devices, units of data), encapsulation, and what "L4 vs L7" means in practice.`},
obj:["Name the OSI and TCP/IP layers and map common protocols and devices to them","Explain encapsulation and the unit of data at each layer (frame, packet, segment)","Use layer vocabulary for real decisions: L2 vs L3 devices, L4 vs L7 load balancers and firewalls"],
lvn:["Name the layers","Wrap and unwrap","Layers at work"],
pit:["Memorising the seven names without knowing what each does; interviewers ask which layer a problem or device belongs to.","Thinking the real internet implements all seven OSI layers separately: TCP/IP merges 5–7 into one application layer.","Calling a load balancer \"layer 7\" just because it balances web traffic: an L4 balancer forwards TCP connections without reading HTTP.","Forgetting that every layer adds a header, so small payloads carry large relative overhead."],
mcq:[["At which layer do routers operate, and what unit of data do they forward?",["Layer 2, frames","Layer 3, packets","Layer 4, segments"],1,"Routers read the IP header (network layer) to choose the next hop. Switches work at layer 2 with frames and MAC addresses; TCP segments are layer 4."],
 ["An L7 load balancer can do something an L4 one can't. What?",["Balance TCP connections","Route by URL path, host header or cookie","Use IP addresses"],1,"An L4 balancer sees only IPs and ports, so it forwards whole connections. An L7 balancer terminates HTTP and reads the request, so it can route /api to one pool and /static to another, add headers, retry or cache."],
 ["In the TCP/IP model, where does TLS usually sit?",["Link layer","Between the transport layer (TCP) and the application (HTTP)","Network layer"],1,"TLS runs on top of TCP and below HTTP (OSI would call it presentation/session). That's why HTTPS is \"HTTP over TLS over TCP over IP\"."],
 {k:"out",q:"What does this print?",code:R`def encapsulate(data, layers):
    for name in layers:            # from the top layer down
        data = name + "[" + data + "]"
    return data

frame = encapsulate("GET /", ["HTTP", "TCP", "IP", "Ethernet"])
print(frame)
print(frame.count("["))`,a:"Ethernet[IP[TCP[HTTP[GET /]]]]\n4",why:"Each layer wraps what it was given in its own header, so the outermost wrapper is the lowest layer, the one that actually goes on the wire. The receiver unwraps in reverse order: Ethernet, IP, TCP, then HTTP."},
 {k:"out",q:"Headers cost bytes. What does this print?",code:R`headers = {"Ethernet": 18, "IPv4": 20, "TCP": 20}
for payload in (1460, 10):
    total = payload + sum(headers.values())
    print(payload, total, round(payload / total * 100, 1))`,a:"1460 1518 96.2\n10 68 14.7",why:"A full-size segment is 96% useful data, but a 10-byte payload (a keystroke, a tiny message) is only about 15% data and 85% headers. That's why protocols batch small writes (Nagle's algorithm) and why header compression exists in HTTP/2 and HTTP/3."},
 {k:"val",q:"Which OSI layer number handles this job?",code:R`LAYERS = {1: "bits on the wire", 2: "frames between neighbours (MAC)",
          3: "packets across networks (IP)", 4: "segments between programs (ports)",
          7: "application protocols (HTTP, DNS)"}
job = "choose which program on the host gets the data, using port 5432"
layer = 4`,a:"4",ev:"layer",why:"Ports, and therefore picking the destination program (PostgreSQL's 5432 here), belong to the transport layer, together with TCP's reliability and UDP's datagrams."},
 {k:"pick",q:"A firewall rule says <code>allow tcp from 10.0.0.0/8 to any port 443</code>. What is the highest layer it looks at?",code:R`rule = {"proto": "tcp", "src": "10.0.0.0/8", "dst_port": 443, "action": "allow"}`,o:["layer 2","layer 3","layer 4","layer 7"],a:2,why:"It matches IP addresses (layer 3) and a TCP port (layer 4), but never reads the HTTP request. A web application firewall that inspects URLs and headers would be layer 7."}],
sum:`<p>Networks are built in <b>layers</b>, each solving one problem and relying on the one below. The <b>OSI</b> model has seven: 1 physical (bits), 2 data link (frames, MAC addresses, switches), 3 network (packets, IP, routers), 4 transport (segments/datagrams, TCP, UDP, ports), 5 session, 6 presentation, 7 application. The <b>TCP/IP</b> model used in practice has four: link, internet, transport and application (OSI 5–7 merged).</p><p>Sending data is <b>encapsulation</b>: each layer adds its header around the payload from above; receiving is the reverse. The numbers are everyday vocabulary: L2 vs L3 switching, L3/L4 firewalls vs L7 web application firewalls, L4 load balancers (forward TCP/UDP by address and port) vs L7 (read HTTP and route by path, host or cookie).</p>`,
gl:[["OSI model","A 7-layer reference model: physical, data link, network, transport, session, presentation, application."],["TCP/IP model","The 4-layer model the internet uses: link, internet, transport, application."],["encapsulation","Wrapping data from the layer above with this layer's header (and trailer)."],["frame","The layer-2 unit of data, addressed by MAC address (Ethernet, Wi-Fi)."],["segment / datagram","The layer-4 unit of data for TCP / UDP."],["MAC address","A link-layer hardware address used within one local network."],["L4 load balancer","Forwards connections by IP address and port without reading the application protocol."],["L7 load balancer","Understands HTTP and routes requests by path, headers or cookies."]],
q:[{q:"Why do we layer network protocols at all?",a:`<p>Separation of concerns: each layer solves one problem (moving bits, crossing one hop, routing across networks, delivering to a program, the application conversation) behind a stable interface, so each can change independently. Wi-Fi replaced Ethernet cables without changing TCP; HTTP/3 replaced TCP with QUIC without changing HTTP semantics. The cost is header overhead and sometimes inefficiency where layers duplicate work (e.g. retransmissions at two layers).</p>`},
 {q:"Walk an HTTP request down and up the stack.",a:`<p>Sending: the browser builds the HTTP request (application), TLS encrypts it, TCP splits it into segments with ports and sequence numbers (transport), IP adds source and destination addresses (network), and Ethernet or Wi-Fi wraps each packet in a frame with the next hop's MAC address (link) before it's sent as signals (physical). Each router strips the frame, reads the IP header, and re-frames it for the next link. The server unwraps in reverse and hands the bytes to the web server process listening on port 443.</p>`}],
exr:"xf19",
vbest:{y:"LkolbURrtTs",t:"OSI Model: A Practical Perspective - Networking Fundamentals - Lesson 2a",c:"Practical Networking",m:"13:25"},
vmore:[["OSI Model: A Practical Perspective - Part 2 (video)","https://www.youtube.com/watch?v=0aGqGKrRE0g","the second half of the lesson"],["OSI Model Layer 5, 6, and 7 (video)","https://www.youtube.com/watch?v=2iFFRqzX3yE","why the top three layers are usually merged"]]});

MORE({id:"net.ip",
hook:{s:`<p>You're setting up a cloud network. The console asks for a CIDR block for the VPC and then for each subnet. You type <code>10.0.0.0/16</code>, then <code>10.0.1.0/24</code> and <code>10.0.2.0/24</code>. A week later a teammate asks for "a /27 for the database tier", and someone else complains their laptop at <code>192.168.1.40</code> can't reach a container at <code>192.168.1.140</code> because the mask is <code>/25</code>.</p>`,
 q:`What do those slashes mean, and how do you tell whether two addresses are on the same network?`,
 a:`an IPv4 address is a 32-bit number split into a network part and a host part by the prefix length. You'll learn binary and dotted notation, CIDR and subnet masks, network and broadcast addresses, private and special ranges, IPv6 basics, and ports and the 5-tuple.`},
obj:["Convert IPv4 addresses between dotted and 32-bit integer form and apply a subnet mask","Compute a subnet's network address, broadcast address and usable hosts from CIDR notation","Recognise private, loopback and link-local ranges, common ports and the 5-tuple, and explain IPv6 basics"],
lvn:["Addresses and masks","Subnet maths","Plan a network"],
pit:["Forgetting that a subnet's first address (network) and last (broadcast) aren't usable for hosts: a /24 has 254 usable addresses, not 256.","Thinking a larger prefix number means a larger network: /16 holds 65,536 addresses, /24 only 256.","Expecting private addresses (10.x, 172.16–31.x, 192.168.x) to be reachable from the internet: they need NAT or a VPN.","Confusing IP addresses (which machine) with ports (which program on it)."],
mcq:[["How many usable host addresses does a /26 subnet have?",["64","62","26"],1,"A /26 leaves 32 − 26 = 6 host bits: 2⁶ = 64 addresses. Minus the network and broadcast addresses, 62 are usable."],
 ["Which of these is a private (RFC 1918) address?",["8.8.8.8","172.20.4.1","172.32.0.1"],1,"The private ranges are 10.0.0.0/8, 172.16.0.0/12 (172.16.0.0 to 172.31.255.255) and 192.168.0.0/16. 172.32.0.1 is just outside the /12; 8.8.8.8 is Google's public DNS."],
 ["What identifies one TCP connection on a busy server?",["The server's IP address","The 5-tuple: protocol, source IP, source port, destination IP, destination port","The destination port"],1,"Thousands of clients connect to the same IP and port 443; what tells their connections apart is each client's own IP and (ephemeral) source port."],
 {k:"out",q:"What does this print?",code:R`def to_int(ip):
    a, b, c, d = map(int, ip.split("."))
    return (a << 24) | (b << 16) | (c << 8) | d

mask = (0xFFFFFFFF << (32 - 25)) & 0xFFFFFFFF
x, y = to_int("192.168.1.40"), to_int("192.168.1.140")
print(hex(mask), x & mask == y & mask)`,a:"0xffffff80 False",why:"A /25 mask is 255.255.255.128. 192.168.1.40 is in 192.168.1.0/25 (hosts .0–.127) but .140 is in 192.168.1.128/25, so they're on different subnets and need a router between them: the complaint in the opening story."},
 {k:"out",q:"What does this print?",code:R`import ipaddress

net = ipaddress.ip_network("10.20.0.64/27")
hosts = list(net.hosts())
print(net.netmask, net.broadcast_address, len(hosts), hosts[0])`,a:"255.255.255.224 10.20.0.95 30 10.20.0.65",why:"A /27 has 32 addresses: .64 is the network address, .95 the broadcast, and .65 to .94 are the 30 usable hosts. The mask's last octet, 224, is 11100000 in binary: 27 one bits in total."},
 {k:"val",q:"How many /24 subnets fit in a /16 (value of <code>n</code>)?",code:R`big, small = 16, 24
n = 2 ** (small - big)`,a:"256",ev:"n",why:"Each extra prefix bit halves the block, so going from /16 to /24 (8 more bits) splits it into 2⁸ = 256 subnets of 256 addresses each, e.g. 10.0.0.0/24 to 10.0.255.0/24."},
 {k:"pick",q:"Which of these servers would you expect to be listening on the port shown?",code:R`A  ssh       on 443
B  https     on 22
C  postgres  on 5432
D  dns       on 80`,o:["A","B","C","D"],a:2,why:"Well-known ports: SSH 22, DNS 53, HTTP 80, HTTPS 443, PostgreSQL 5432, MySQL 3306, Redis 6379. Only C is the conventional pairing."}],
sum:`<p>An IPv4 address is a <b>32-bit</b> number written as four bytes (192.168.1.40). <b>CIDR</b> notation like <code>10.0.0.0/16</code> says how many leading bits are the network part; the rest identify hosts. A <b>subnet mask</b> (255.255.0.0) is the same thing in dotted form, and <code>address &amp; mask</code> gives the network address. A /n block has 2^(32 − n) addresses; the first (network) and last (broadcast) aren't usable, so a /24 has 254 hosts. Two hosts can talk directly only if they share a subnet; otherwise traffic goes via a router.</p><p>Special ranges: private 10/8, 172.16/12 and 192.168/16 (need NAT to reach the internet), loopback 127/8, link-local 169.254/16. <b>IPv6</b> uses 128-bit hexadecimal addresses (2001:db8::1), with /64 subnets and no need for NAT. <b>Ports</b> (0–65535) pick the program, and a connection is identified by its <b>5-tuple</b>.</p>`,
gl:[["IPv4 address","A 32-bit address written as four decimal bytes, e.g. 192.168.1.40."],["CIDR","Classless notation address/prefix-length, e.g. 10.0.0.0/16."],["subnet mask","Bits marking the network part of an address, e.g. 255.255.255.0 for /24."],["network address","The first address of a subnet (all host bits 0)."],["broadcast address","The last address of a subnet (all host bits 1)."],["private address","Addresses reserved for internal networks (RFC 1918) and not routed on the internet."],["port","A 16-bit number identifying a program endpoint on a host."],["5-tuple","Protocol, source IP, source port, destination IP and destination port: identifies a connection."]],
q:[{q:"Is 10.0.1.200 in 10.0.0.0/23? Show the working.",a:`<p>A /23 leaves 9 host bits, so blocks are 512 addresses long and the third octet goes in steps of 2: 10.0.0.0/23 covers 10.0.0.0 to 10.0.1.255. So yes, 10.0.1.200 is inside. Mechanically: the mask is 255.255.254.0; 1 &amp; 254 = 0 in the third octet, so 10.0.1.200 &amp; mask = 10.0.0.0, which equals the network address.</p>`},
 {q:"What changes with IPv6, and why hasn't it replaced IPv4 yet?",a:`<p>IPv6 has 128-bit addresses (written in hex, like <code>2001:db8::1</code>), so every device can have a globally unique address and NAT becomes unnecessary; subnets are normally /64, hosts can configure themselves (SLAAC), the header is simpler with no in-network fragmentation, and ARP is replaced by Neighbor Discovery. Adoption is slow because IPv4 with NAT still works, both must run side by side (dual stack) for years, and every device, firewall rule and application along the path must support it.</p>`}],
exr:"xf20",
vbest:{y:"5WfiTHiU4x8",t:"what is an IP Address? // You SUCK at Subnetting // EP 1",c:"NetworkChuck",m:"18:45"},
vmore:[["What is a Subnet Mask??? (you NEED to know it!!) (video)","https://www.youtube.com/watch?v=oZGZRtaGyG8","the next step: masks and CIDR"],["How to solve ANY Subnetting Problems in 60 seconds or less (Practical Networking, video)","https://www.youtube.com/watch?v=5-wlfAdcmFQ","a fast mental method for exam-style questions"]]});

MORE({id:"net.dns",
hook:{s:`<p>You move your website to a new server on Friday evening and update its DNS A record. Half your users reach the new server within minutes; the other half keep hitting the old one until Saturday. Meanwhile your mail stops arriving because someone added a CNAME at the bare domain, and the cloud provider says that isn't allowed.</p>`,
 q:`How does a name become an address, and why do changes reach some users hours later than others?`,
 a:`DNS is a distributed, cached directory. You'll learn how a recursive resolver walks root → TLD → authoritative servers, the main record types, how TTLs control caching (and migrations), and DNS's role in load balancing and failover.`},
obj:["Trace a DNS lookup from the stub resolver through the recursive resolver to root, TLD and authoritative servers","Know the main record types (A, AAAA, CNAME, MX, TXT, NS, SOA) and their rules","Explain TTLs and caching, and use DNS for migrations, load balancing and failover"],
lvn:["Names to numbers","Records and resolvers","TTLs and failover"],
pit:["Expecting DNS changes to apply instantly: resolvers keep the old answer until its TTL expires; lower the TTL a day before a migration.","Putting a CNAME at the zone apex (example.com): it can't coexist with the SOA and NS records there; use ALIAS/ANAME/flattening or A records.","Assuming DNS always uses UDP: large responses and zone transfers use TCP, and DoH/DoT run over HTTPS/TLS.","Relying on DNS round-robin as health-checked load balancing: clients cache and retry poorly; use health-checked DNS or a real load balancer."],
mcq:[["Who does the iterative work of asking root, TLD and authoritative servers?",["Your browser","The recursive resolver (your ISP's, 1.1.1.1, 8.8.8.8…)","The root server"],1,"Your device's stub resolver sends one query to a recursive resolver, which follows the referrals (root → .com → example.com's name servers), caches what it learns and returns the final answer."],
 ["You want <code>www.example.com</code> to point wherever <code>example.netlify.app</code> points. Which record?",["MX","CNAME","TXT"],1,"A CNAME says \"this name is an alias for that name\"; resolvers then look up the target. MX lists mail servers; TXT holds arbitrary text (SPF, domain verification)."],
 ["A record has TTL 86400 and you change it. What's the worst-case wait before every resolver sees the new value?",["None","About a day: resolvers that cached it just before the change keep it for 86,400 seconds","One TTL per hop"],1,"Every cache holds an answer for up to its TTL. That's why you lower TTLs (to 60–300 s) well before a planned change, then raise them again afterwards."],
 {k:"out",q:"What does this print?",code:R`records = {"www.shop.com": ("CNAME", "shop.cdn.net"),
           "shop.cdn.net": ("CNAME", "edge7.cdn.net"),
           "edge7.cdn.net": ("A", "203.0.113.7")}

def resolve(name, hops=0):
    kind, value = records[name]
    return (value, hops) if kind == "A" else resolve(value, hops + 1)

print(resolve("www.shop.com"))`,a:"('203.0.113.7', 2)",why:"The name is an alias of an alias: two CNAME hops before the A record gives an address. CDNs commonly chain CNAMEs like this so they can steer each user to a nearby edge."},
 {k:"out",q:"A resolver caches by TTL. What does this print?",code:R`cache = {}

def lookup(name, now, upstream):
    if name in cache and now < cache[name][1]:
        return cache[name][0], "cached"
    ip, ttl = upstream[name]
    cache[name] = (ip, now + ttl)
    return ip, "asked"

old = {"api.io": ("1.1.1.1", 300)}
new = {"api.io": ("2.2.2.2", 300)}
print(lookup("api.io", 0, old), lookup("api.io", 299, new), lookup("api.io", 300, new))`,a:"('1.1.1.1', 'asked') ('1.1.1.1', 'cached') ('2.2.2.2', 'asked')",why:"The record changed upstream, but at time 299 the cached answer is still valid, so users of this resolver keep getting the old IP. Only at 300 s does the entry expire and the new address appear."},
 {k:"val",q:"An MX lookup returns these records. Which host does a mail server try first (value of <code>first</code>)?",code:R`mx = [(20, "backup.mail.example"), (10, "mx1.mail.example"), (10, "mx2.mail.example")]
first = sorted(mx)[0][1]`,a:["mx1.mail.example","'mx1.mail.example'"],ev:"first",why:"Lower MX preference numbers are tried first; backup at 20 is only used if both 10s fail. (Real senders pick randomly among equal preferences; the sort here just breaks the tie by name.)"},
 {k:"pick",q:"Which of these zone records is invalid?",code:R`example.com.      3600  IN  NS     ns1.dnshost.net.
example.com.      3600  IN  CNAME  example.herokudns.com.
www.example.com.  300   IN  CNAME  example.com.
example.com.      3600  IN  MX     10 mail.example.com.`,o:["line 1","line 2","line 3","line 4"],a:1,why:"A CNAME can't share a name with any other record, and the apex always has NS and SOA records, so a CNAME at <code>example.com.</code> is invalid (and would break the MX). Use the provider's ALIAS/flattening feature or A records; a CNAME on <code>www</code> is fine."}],
sum:`<p><b>DNS</b> maps names to records. Your device's stub resolver asks a <b>recursive resolver</b>, which (if it hasn't cached the answer) asks a <b>root</b> server, is referred to the <b>TLD</b> servers (.com), then to the domain's <b>authoritative</b> servers, and returns the answer. Main records: <b>A</b>/<b>AAAA</b> (IPv4/IPv6), <b>CNAME</b> (alias; not at the apex), <b>MX</b> (mail, with preferences), <b>TXT</b> (SPF, verification), <b>NS</b> and <b>SOA</b> (delegation and zone data).</p><p>Every answer carries a <b>TTL</b> that controls how long it may be cached, which is why changes propagate gradually: lower TTLs before migrations. DNS usually runs on UDP port 53 (TCP for large answers; DoH/DoT encrypt it; DNSSEC signs it), and is also a traffic tool: multiple A records, geo- and latency-based answers and health-checked failover.</p>`,
gl:[["recursive resolver","A DNS server that finds answers on clients' behalf, following referrals and caching results."],["authoritative server","The DNS server that holds the official records for a zone."],["root / TLD servers","The top of the hierarchy (.) and the servers for top-level domains like .com."],["A / AAAA record","Maps a name to an IPv4 / IPv6 address."],["CNAME","An alias from one name to another name."],["MX record","Lists a domain's mail servers with preference numbers."],["TTL","How many seconds a DNS answer may be cached."],["zone apex","The bare domain itself (example.com), which must hold SOA and NS records."]],
q:[{q:"How would you migrate a website to new servers with minimal downtime using DNS?",a:`<p>A day or more ahead (at least one old TTL), lower the record's TTL to something like 60 seconds. Bring the new servers up and test them directly. Switch the A/AAAA (or CNAME) record; most resolvers pick it up within the short TTL. Keep the old servers running (or proxying to the new ones) until traffic drains, since some clients ignore TTLs. Then raise the TTL again to cut query load.</p>`}],
exr:"xf21",
vbest:{y:"uOfonONtIuk",t:"How DNS Works - Computerphile",c:"Computerphile",m:"8:04"},
vmore:[["Everything You Need to Know About DNS: Crash Course System Design #4 (ByteByteGo, video)","https://www.youtube.com/watch?v=27r4Bzuj5NQ","the resolution chain as a diagram"],["DNS Records Explained (PowerCert Animated Videos, video)","https://www.youtube.com/watch?v=HnUDtycXSNE","each record type with examples"]]});

MORE({id:"net.tcpudp",
hook:{s:`<p>On a video call over shaky Wi-Fi, the picture glitches for a moment and then carries on in real time. Downloading a file over the same Wi-Fi never corrupts a byte, but it stalls now and then and speeds up again. The call uses UDP; the download uses TCP. Both choices are correct.</p>`,
 q:`What does TCP guarantee that UDP doesn't, what does that cost, and when is "unreliable" the better choice?`,
 a:`TCP gives a reliable, ordered byte stream with flow and congestion control; UDP gives bare datagrams with almost no overhead. You'll learn how TCP achieves reliability (sequence numbers, ACKs, retransmission, windows), congestion control, head-of-line blocking, and why QUIC rebuilds TCP's features on UDP.`},
obj:["Compare TCP and UDP: connections, reliability, ordering, overhead and typical uses","Explain sequence numbers, acknowledgements, retransmission, flow control and the bandwidth-delay product","Describe congestion control (slow start, AIMD), head-of-line blocking and why QUIC runs over UDP"],
lvn:["Letter or postcard","How TCP stays reliable","Windows and congestion"],
pit:["Calling UDP \"faster\" in general: it avoids handshakes and retransmission delays, but raw throughput is similar; the win is latency and control.","Assuming TCP delivers messages: it's a byte stream, so applications must frame their own messages.","Thinking reliability is free: a lost segment stalls everything behind it (head-of-line blocking).","Forgetting that a too-small window caps throughput on long links, however fast the link (bandwidth-delay product)."],
mcq:[["Why do video calls and games usually prefer UDP?",["UDP is encrypted","A late packet is useless; they'd rather skip it than wait for TCP to retransmit it and stall everything behind it","UDP has bigger packets"],1,"For real-time media, freshness beats completeness. The application can conceal a lost frame or interpolate a game state, which TCP's in-order delivery wouldn't allow."],
 ["How does a TCP receiver tell the sender which data has arrived?",["It doesn't","It sends acknowledgements carrying the next byte number it expects (cumulative ACK)","It resends the data back"],1,"ACK 5000 means \"I have every byte before 5000\". A missing segment keeps the ACK number stuck, which (with timeouts or three duplicate ACKs) triggers retransmission."],
 ["What does TCP congestion control protect?",["The receiver's memory","The network: senders slow down when loss or delay shows the path is congested","The server's CPU"],1,"Flow control (the receive window) protects the receiver. Congestion control (slow start, AIMD, CUBIC, BBR) protects shared links so that many TCP flows share bandwidth instead of collapsing it."],
 {k:"out",q:"A TCP receiver gets segments out of order. What does this print?",code:R`segments = [(0, "He"), (5, " wor"), (2, "llo"), (9, "ld")]
buf, delivered, nxt, acks = {}, "", 0, []
for seq, data in segments:
    buf[seq] = data
    while nxt in buf:
        chunk = buf.pop(nxt)
        delivered += chunk
        nxt += len(chunk)
    acks.append(nxt)
print(acks, delivered)`,a:"[2, 2, 9, 11] Hello world",why:"When the segment at byte 5 arrives early, the receiver buffers it but can only ACK 2 again (a duplicate ACK): bytes 2–4 are missing. Once they arrive, both chunks are delivered and the ACK jumps to 9. The application only ever sees bytes in order."},
 {k:"out",q:"Slow start and congestion avoidance, round trip by round trip. What does this print?",code:R`cwnd, ssthresh, trace = 1, 16, []
for rtt in range(1, 10):
    if rtt == 7:                       # packet loss detected
        ssthresh = cwnd // 2
        cwnd = ssthresh
    elif cwnd < ssthresh:
        cwnd = min(cwnd * 2, ssthresh)  # slow start: double
    else:
        cwnd += 1                      # avoidance: +1 per RTT
    trace.append(cwnd)
print(trace)`,a:"[2, 4, 8, 16, 17, 18, 9, 10, 11]",why:"The window doubles each round trip up to ssthresh (16), then grows by one segment per round trip. On loss it's halved (multiplicative decrease) and grows linearly again (additive increase): the sawtooth of AIMD."},
 {k:"val",q:"A 100 Mbit/s path has a 100 ms round trip. How many bytes must be in flight to keep it full (value of <code>bdp</code>)?",code:R`mbps, rtt_ms = 100, 100
bdp = int(mbps * 1_000_000 / 8 * rtt_ms / 1000)`,a:"1250000",ev:"bdp",why:"The bandwidth-delay product is 12.5 MB/s × 0.1 s = 1.25 MB. With the classic 64 KB window, TCP could only send 64 KB per round trip: about 5 Mbit/s on this 100 Mbit/s link. Window scaling exists for exactly this reason."},
 {k:"pick",q:"This client sends messages over TCP, but the server sometimes receives two messages glued together or half a message. Which line is the real problem?",code:R`sock.sendall(b"BUY 10 AAPL")
sock.sendall(b"SELL 5 MSFT")
data = server_conn.recv(1024)
handle_message(data)`,o:["line 1","line 2","line 3","line 4"],a:3,why:"TCP is a byte stream: one recv can return both messages, or part of one. Treating each recv as exactly one message (line 4) is the bug. Add framing: a length prefix or a delimiter such as a newline, and buffer until a whole message has arrived."}],
sum:`<p><b>TCP</b> provides a connection-oriented, reliable, ordered <b>byte stream</b>: sequence numbers and acknowledgements detect loss, retransmission repairs it, the receive window provides <b>flow control</b>, and <b>congestion control</b> (slow start, then additive increase/multiplicative decrease; CUBIC and BBR today) shares the network fairly. The price is a handshake before data, and <b>head-of-line blocking</b>: one lost segment holds back everything after it.</p><p><b>UDP</b> adds only ports and a checksum to IP: no connection, no ordering, no retransmission, minimal overhead. It suits DNS queries, real-time voice and video, games and anything that wants its own rules. <b>QUIC</b> (the basis of HTTP/3) builds reliable, encrypted, independently ordered streams on top of UDP so it can evolve in user space and avoid TCP's head-of-line blocking.</p>`,
gl:[["TCP","Transmission Control Protocol: reliable, ordered, connection-oriented byte stream."],["UDP","User Datagram Protocol: connectionless, unordered datagrams with no delivery guarantee."],["sequence number","The byte offset of a segment's data in the stream, used for ordering and loss detection."],["acknowledgement (ACK)","A receiver's report of the next byte it expects."],["flow control","The receiver's advertised window, so a fast sender can't overwhelm it."],["congestion control","The sender slowing down when the network shows congestion (loss, delay)."],["head-of-line blocking","Later data waiting behind a lost earlier piece."],["bandwidth-delay product","Bandwidth × RTT: the data that must be in flight to keep a path full."]],
q:[{q:"Why is QUIC built on UDP instead of being a new transport protocol next to TCP and UDP?",a:`<p>Middleboxes (firewalls, NATs) across the internet only reliably pass TCP and UDP, so a new IP protocol number would be blocked, and TCP itself is implemented in operating-system kernels and hardware that change slowly. Building on UDP lets QUIC ship in user space with each browser and server, encrypt nearly all its headers (so middleboxes can't ossify it), combine the transport and TLS handshakes, and give each stream its own ordering so one lost packet doesn't stall the others.</p>`},
 {q:"Would you use TCP or UDP for a multiplayer game, a file transfer and DNS? Why?",a:`<p><b>Game state</b>: UDP, with the game sending frequent state updates, maybe reliability only for important events, since stale positions are worthless. <b>File transfer</b>: TCP (or QUIC), since every byte must arrive and throughput matters more than latency. <b>DNS</b>: UDP for the usual small query/response (one round trip, no handshake), falling back to TCP for large responses, and TLS/HTTPS variants for privacy.</p>`}],
exr:"xf22",
vbest:{y:"jE_FcgpQ7Co",t:"TCP vs UDP - Explaining Facts and Debunking Myths - TCP Masterclass",c:"Practical Networking",m:"20:24"},
vmore:[["Slow Start vs Congestion Avoidance in TCP (Hussein Nasser, video)","https://www.youtube.com/watch?v=r9kbjAN2788","the two phases of congestion control explained"],["TCP Congestion Control // Hands-On Deep Dive with Wireshark (Chris Greer, video)","https://www.youtube.com/watch?v=IRXP1vJ6-vM","watching the window grow in a real capture"]]});
}
{
MORE({id:"net.handshake",
hook:{s:`<p>A service in Frankfurt calls an API in Virginia, 90 ms away. Each call opens a fresh HTTPS connection, sends a tiny request and closes. The API answers in 5 ms, yet every call takes almost 300 ms. After a traffic spike the service starts failing with <code>cannot assign requested address</code>, although CPU and memory are fine.</p>`,
 q:`Where do the 300 ms go, and what runs out during the spike?`,
 a:`Round trips for the TCP and TLS handshakes before any data, and local ports stuck in TIME_WAIT after each close. You'll learn the three-way handshake, the connection states, teardown and TIME_WAIT, RST, and why connection reuse (keep-alive, pools) fixes both problems.`},
obj:["Walk through the three-way handshake and explain what the sequence numbers and flags in each segment do","Describe teardown, TIME_WAIT and RST, and connect them to errors such as connection refused, timeouts and port exhaustion","Explain why connection setup costs round trips and how keep-alive, pooling, TLS resumption and TCP Fast Open reduce it"],
lvn:["Hello, hello, go ahead","States and teardown","Costs at scale"],
pit:["Forgetting that the handshake costs a full round trip before the first byte of data, plus more for TLS: on a long path that dominates small requests.","Thinking TIME_WAIT is a bug to disable: it protects new connections from delayed packets of an old one; reuse connections instead of fighting it.","Confusing \"connection refused\" (an RST: the host is up but nothing listens on the port) with a timeout (no answer at all: host down, firewall dropping, or routing).","Assuming an idle connection stays open forever: NATs and firewalls silently drop idle mappings, so long-lived connections need keepalives."],
mcq:[["What does the client's final ACK in the three-way handshake acknowledge?",["The client's own SYN","The server's SYN, by acknowledging the server's initial sequence number + 1","The first data segment"],1,"Each side picks an initial sequence number (ISN) and the other side acknowledges it with ISN + 1. SYN-ACK acknowledges the client's SYN; the final ACK acknowledges the server's. After that, both directions are established."],
 ["A client connects to a host that is up, but no program listens on the port. What happens?",["The SYN is silently ignored and the client times out","The host replies with RST, and the client reports \"connection refused\" immediately","The host accepts and closes"],1,"The kernel answers a SYN to a closed port with RST. A firewall that drops packets produces a timeout instead, which is how you can tell the two cases apart."],
 ["Which side of a TCP connection ends up in TIME_WAIT?",["The side that closed first (sent the first FIN)","Always the server","The side that received the first FIN"],0,"The active closer waits 2 × MSL (about 60 s on Linux) so the final ACK can be resent and stray old segments die out. A client that opens and closes many connections collects TIME_WAIT sockets, each holding a local port."],
 {k:"out",q:"A connection's life on the client side. What does this print?",code:R`moves = {("CLOSED", "connect"): "SYN_SENT", ("SYN_SENT", "synack"): "ESTABLISHED",
         ("ESTABLISHED", "close"): "FIN_WAIT_1", ("FIN_WAIT_1", "ack"): "FIN_WAIT_2",
         ("FIN_WAIT_2", "fin"): "TIME_WAIT", ("TIME_WAIT", "timeout"): "CLOSED"}
state, seen = "CLOSED", []
for ev in ["connect", "synack", "close", "ack", "fin"]:
    state = moves.get((state, ev), "ERROR")
    seen.append(state)
print(seen[-1], len(seen))`,a:"TIME_WAIT 5",why:"After sending its FIN the client waits for the ACK (FIN_WAIT_2), then for the server's FIN; acknowledging it puts the client in TIME_WAIT, where it stays until the timer expires. The socket isn't CLOSED yet even though both sides have finished."},
 {k:"out",q:"A client opens 100 short connections per second to one server, each closed by the client. How many sockets sit in TIME_WAIT at steady state, and how long do 28232 ephemeral ports last?",code:R`rate, time_wait, ports = 100, 60, 28232
in_time_wait = rate * time_wait
print(in_time_wait, ports // rate)`,a:"6000 282",why:"Each closed connection holds its local port for 60 s, so 100/s keeps 6000 ports busy. That's fine here, but at 471 connections per second the 28232 default ports (32768–60999) are all in TIME_WAIT and new connects fail with EADDRNOTAVAIL. The second number is how many seconds the pool would last with no recycling at all."},
 {k:"val",q:"A client is 80 ms (one way 40 ms) from a server. With a new TCP connection and a full TLS 1.3 handshake, how many ms pass before the response arrives (value of <code>first_byte</code>), ignoring server time?",code:R`rtt = 80
tcp_handshake = 1 * rtt
tls13_handshake = 1 * rtt
request_response = 1 * rtt
first_byte = tcp_handshake + tls13_handshake + request_response`,a:"240",ev:"first_byte",why:"Three round trips: SYN/SYN-ACK, the TLS 1.3 hello exchange, then the HTTP request and response. A reused connection needs only the last one (80 ms); TLS 1.2 would add another round trip. That's the case for keep-alive and connection pools."},
 {k:"pick",q:"This service is slow and eventually fails with \"cannot assign requested address\". Which line causes both problems?",code:R`def fetch_all(urls):
    results = []
    for url in urls:
        conn = open_connection(host_of(url))
        results.append(conn.get(path_of(url)))
        conn.close()
    return results`,o:["line 1","line 4","line 5","line 6"],a:1,why:"Opening a new connection per request (line 4) pays the TCP and TLS handshakes every time, and each close leaves a port in TIME_WAIT. Keep one connection (or a pool) per host and reuse it."}],
sum:`<p>A TCP connection starts with the <b>three-way handshake</b>: <b>SYN</b> (client's initial sequence number), <b>SYN-ACK</b> (server's ISN, acknowledging the client's), <b>ACK</b>. That costs one round trip before data, and TLS adds one more (TLS 1.3) or two (TLS 1.2). Closing takes a FIN and an ACK in each direction; the side that closes first waits in <b>TIME_WAIT</b> for about a minute so delayed packets can't corrupt a later connection with the same addresses and ports. <b>RST</b> aborts a connection, and is what \"connection refused\" means.</p><p>The practical consequences: reuse connections (HTTP keep-alive, database and HTTP <b>connection pools</b>), resume TLS sessions, and watch for <b>ephemeral port exhaustion</b> when a client opens many short connections to one destination. SYN floods attack the half-open state and are countered with SYN cookies; idle connections need keepalives to survive NATs and firewalls.</p>`,
gl:[["three-way handshake","SYN, SYN-ACK, ACK: how TCP opens a connection and agrees on sequence numbers."],["ISN","Initial sequence number, chosen randomly by each side at connection start."],["FIN","The flag a side sends when it has no more data to send."],["RST","Reset: abort a connection immediately (or refuse one to a closed port)."],["TIME_WAIT","The state the active closer stays in for 2 × MSL before the connection is fully gone."],["ephemeral port","The temporary local port the OS gives an outgoing connection."],["connection pool","A set of open connections reused across requests to avoid handshakes."],["SYN cookie","A way to answer SYNs without storing half-open state, defeating SYN floods."]],
q:[{q:"What happens, packet by packet, when you curl an HTTPS URL for the first time?",a:`<p>DNS lookup for the host (often cached). Then the TCP handshake: SYN, SYN-ACK, ACK (one round trip). Then TLS 1.3: ClientHello with a key share and the hostname (SNI), ServerHello with its key share, certificate, signature and Finished; the client checks the certificate chain and sends Finished (one more round trip). Then the HTTP request goes out encrypted and the response comes back (a third round trip). Finally the connection is closed with FINs, or kept alive for more requests; the side that closed first enters TIME_WAIT.</p>`}],
exr:"xf23",
vbest:{y:"F27PLin3TV0",t:"TCP connection walkthrough | Networking tutorial (13 of 13)",c:"Ben Eater",m:"9:31"},
vmore:[["What is the TCP 3-Way Handshake and Why Backend Engineers should understand it (Hussein Nasser, video)","https://www.youtube.com/watch?v=bW_BILl7n0Y","the handshake from a backend engineer's point of view: latency, SYN queues, accept"],["TCP - 12 simple ideas to explain the Transmission Control Protocol (Practical Networking, video)","https://www.youtube.com/watch?v=JFch3ctY6nE","sequence numbers, ACKs, windows and teardown, idea by idea"]]});

MORE({id:"net.http",
hook:{s:`<p>A mobile app's "Place order" button sends a POST. On a flaky train connection the response never arrives, so the app retries, and the customer is charged twice. Meanwhile the product images are downloaded again on every screen, although they haven't changed in months.</p>`,
 q:`Which HTTP ideas would have prevented both problems?`,
 a:`Idempotency (making retries safe, for example with an idempotency key) and caching with validators (Cache-Control, ETag and 304 Not Modified). You'll learn how HTTP messages are built, what each method promises, the status code families, the important headers, and how statelessness, cookies and caching fit together.`},
obj:["Read and write a raw HTTP/1.1 request and response: request line, headers, blank line, body","Choose methods by their guarantees (safe, idempotent, cacheable) and status codes by family","Use headers for content negotiation, authentication, caching with ETags and state with cookies"],
lvn:["Ask and answer","Methods and meanings","Caching and state"],
pit:["Using GET for actions that change data: crawlers, prefetchers and retries will trigger them.","Retrying a POST blindly after a timeout: the first attempt may have succeeded; use an idempotency key.","Returning 200 with an error message in the body: clients, caches and monitoring rely on the status code.","Confusing 401 (not authenticated: who are you?) with 403 (authenticated but not allowed)."],
mcq:[["Which methods are idempotent, so repeating the same request has the same effect as sending it once?",["GET, PUT and DELETE","POST and PATCH","Only GET"],0,"GET is also safe (no side effects). PUT replaces a resource with the same content each time, and deleting twice leaves it deleted. POST creates or acts each time, which is why retrying it needs care."],
 ["A browser sends <code>If-None-Match: \"v7\"</code> and the resource's ETag is still \"v7\". What should the server answer?",["200 with the full body","304 Not Modified with no body","204 No Content"],1,"The ETag is a version tag. If it still matches, 304 tells the client to reuse its cached copy, saving the body's bandwidth. A different ETag means 200 with the new body and new ETag."],
 ["HTTP is stateless. How does a site remember you're logged in?",["The TCP connection remembers","The server sets a cookie (or issues a token) and the client sends it with every request","The IP address identifies you"],1,"Each request stands alone, so state travels with it: a session cookie pointing at server-side data, or a signed token. Connections are reused and shared, and IP addresses change and are shared behind NAT."],
 {k:"out",q:"Parse a raw HTTP response. What does this print?",code:R`raw = "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nContent-Length: 9\r\n\r\nno such x"
head, body = raw.split("\r\n\r\n", 1)
status_line, *header_lines = head.split("\r\n")
version, code, reason = status_line.split(" ", 2)
headers = dict(line.split(": ", 1) for line in header_lines)
print(int(code) // 100, reason, len(body) == int(headers["Content-Length"]))`,a:"4 Not Found True",why:"The first line holds version, code and reason phrase; headers follow until the blank line; then the body, whose length Content-Length announces. 404 // 100 = 4: a client error. Splitting the status line at most twice keeps a reason phrase with spaces intact."},
 {k:"out",q:"A server handles conditional GETs. What does this print?",code:R`etag = '"v7"'
def handle(headers):
    if headers.get("If-None-Match") == etag:
        return 304, ""
    return 200, "<big page>"
first = handle({})
second = handle({"If-None-Match": '"v7"'})
third = handle({"If-None-Match": '"v6"'})
print(first[0], second, third[0])`,a:"200 (304, '') 200",why:"The first request has no validator, so it gets the full page (and in reality the ETag header). The second sends back the current ETag and gets an empty 304. The third holds an old version, so it gets the new page."},
 {k:"val",q:"An order endpoint stores results by idempotency key. The client times out and retries the same request twice. How many orders exist (value of <code>len(orders)</code>)?",code:R`orders, seen = [], {}
def place(key, item):
    if key in seen:
        return seen[key]
    orders.append(item)
    seen[key] = ("201 Created", len(orders))
    return seen[key]
for attempt in range(3):
    place("7f3a", "pen")`,a:"1",ev:"len(orders)",why:"The server remembers the result for each key and replays it for retries, so three attempts make one order. This is how payment APIs make POST safe to retry over unreliable networks."},
 {k:"pick",q:"A link in an admin page deletes users. A search engine crawler followed the links and wiped the user table. Which line is the design mistake?",code:R`@app.route("/users")
def list_users(): ...

@app.route("/users/<id>/delete", methods=["GET"])
def delete_user(id): ...`,o:["line 1","line 2","line 4","line 5"],a:2,why:"Line 4 lets a GET change data. GET must be safe: crawlers, link prefetchers and caches send GETs freely. Destructive actions belong behind DELETE (or POST) with authentication and CSRF protection."}],
sum:`<p>HTTP is a request/response protocol. A request has a <b>method</b>, a path, headers and an optional body; a response has a <b>status code</b>, headers and a body. In HTTP/1.1 it's plain text: a start line, header lines, a blank line, then the body.</p><p>Methods carry promises: GET is <b>safe</b> and cacheable; GET, PUT and DELETE are <b>idempotent</b>; POST isn't, so retried POSTs need idempotency keys. Status families: 2xx success, 3xx redirection, 4xx client error, 5xx server error. Headers do the rest: Content-Type and Accept for formats, Authorization for credentials, Cache-Control, ETag and If-None-Match for caching (304 Not Modified), Set-Cookie and Cookie for state, since HTTP itself is <b>stateless</b>.</p>`,
gl:[["method","The verb of a request: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS."],["safe method","A method that doesn't change server state (GET, HEAD, OPTIONS)."],["idempotent","Repeating the request has the same effect as doing it once."],["status code","Three-digit result of a request; the first digit gives the family."],["header","A name: value line carrying metadata about a request or response."],["ETag","A version identifier for a resource, used for conditional requests."],["cookie","A small piece of data the server asks the browser to store and send back."],["stateless","Each request carries everything needed to handle it; the server keeps no conversation state."]],
q:[{q:"What happens when an HTTP request reaches a typical backend?",a:`<p>DNS and the TCP and TLS handshakes bring the request to a load balancer or reverse proxy, which terminates TLS, picks a healthy backend and forwards the request (adding headers such as X-Forwarded-For). The application server parses the request line and headers, routes by method and path, runs middleware (authentication, rate limits, logging), calls the handler, which may read caches or databases, then serialises the response with a status code and headers such as Content-Type and Cache-Control. The response travels back through the proxy, which may compress or cache it.</p>`},
 {q:"How would you design a REST API so that clients can safely retry?",a:`<p>Make reads GETs, which are safe. Use PUT (replace) and DELETE for updates that are naturally idempotent. For creation and other POSTs, accept an <code>Idempotency-Key</code> header: store the key with the result, and replay the stored result for a repeated key instead of acting again. Return meaningful codes (409 for conflicts, 429 with Retry-After for rate limits, 503 when overloaded) so clients know whether retrying makes sense, and have clients retry with exponential backoff and jitter.</p>`}],
exr:"xf24",
vbest:{y:"0OrmKCB0UrQ",t:"Hyper Text Transfer Protocol Crash Course - HTTP 1.0, 1.1, HTTP/2, HTTP/3",c:"Hussein Nasser",m:"45:35"},
vmore:[["The Journey of an HTTP request to the Backend (Hussein Nasser, video)","https://www.youtube.com/watch?v=K2qV6VpfR7I","everything between the client's send and the handler running"],["HTTP Crash Course & Exploration (Traversy Media, video)","https://www.youtube.com/watch?v=iYM2zFP3Zn0","methods, headers and status codes explored live in the browser's dev tools"]]});

MORE({id:"net.http2",
hook:{s:`<p>A product page loads 60 small files: scripts, styles, icons. Over HTTP/1.1 it takes 2.5 seconds on a mobile network, and the team has spent years bundling files and spreading them across extra domains. Switching on HTTP/2 makes it much faster. Then on a lossy train connection HTTP/2 sometimes does worse than before, and HTTP/3 fixes that.</p>`,
 q:`What did HTTP/2 change, why can one lost packet hurt it, and how does HTTP/3 avoid that?`,
 a:`HTTP/2 multiplexes many streams over one TCP connection, but TCP delivers bytes in order, so one lost packet stalls every stream. HTTP/3 runs over QUIC on UDP, which recovers loss per stream. You'll compare the three versions: framing, multiplexing, header compression, handshakes and connection migration.`},
obj:["Explain HTTP/1.1's one-request-at-a-time limit and the workarounds it forced (many connections, bundling, sharding)","Describe HTTP/2's binary frames, multiplexed streams and header compression, and its TCP head-of-line blocking","Explain what QUIC and HTTP/3 change: per-stream loss recovery, a combined transport and TLS handshake, connection migration"],
lvn:["One lane or many","Streams and frames","QUIC and HTTP/3"],
pit:["Thinking HTTP/2 removes head-of-line blocking entirely: it removes it at the HTTP level, but TCP still stalls every stream behind one lost packet.","Keeping HTTP/1.1 hacks (domain sharding, giant bundles) on HTTP/2: sharding defeats the single connection and huge bundles hurt caching.","Assuming HTTP/3 is always available: some networks block UDP, so clients fall back to HTTP/2 over TCP.","Believing the HTTP semantics changed: methods, status codes and headers are the same; only the way they're carried differs."],
mcq:[["Why did browsers open about six connections per host over HTTP/1.1?",["To use more CPU cores","Each connection can only have one request in flight at a time, so parallel downloads need parallel connections","Servers require it"],1,"Pipelining existed but was broken in practice, so one connection carried one request at a time. Six parallel connections (and sharding across domains) was the workaround, each paying its own handshakes."],
 ["What does multiplexing mean in HTTP/2?",["Compressing the body","Many requests and responses share one connection as interleaved frames tagged with stream IDs","Sending the same request to several servers"],1,"Every message is split into frames carrying a stream ID, so a big response no longer blocks small ones at the HTTP level and one connection is enough per origin."],
 ["Why is HTTP/3 built on QUIC over UDP?",["UDP is encrypted","QUIC implements reliable streams itself, recovering each stream's losses independently, and can evolve outside OS kernels","UDP packets are bigger"],1,"With QUIC a lost packet only stalls the stream whose data it carried. It also merges the transport and TLS 1.3 handshakes into one round trip and identifies connections by ID, so they survive a switch from Wi-Fi to mobile data."],
 {k:"out",q:"HTTP/2 frames of three responses, interleaved on one connection. One packet carrying frame 2 is lost. Over TCP, which frames can the application read before the retransmission arrives?",code:R`frames = [(1, "a1"), (3, "b1"), (5, "c1"), (1, "a2"), (3, "b2")]
lost_index = 1
tcp_ready = frames[:lost_index]
quic_ready = [f for i, f in enumerate(frames) if f[0] != frames[lost_index][0]]
print(tcp_ready, len(quic_ready))`,a:"[(1, 'a1')] 3",why:"TCP hands bytes to the application strictly in order, so everything after the lost packet waits, even frames of streams 1 and 5 that arrived fine. QUIC only holds back stream 3; the three frames of streams 1 and 5 are usable immediately."},
 {k:"out",q:"A simple model of loading 12 small files with a 100 ms round trip. What does this print?",code:R`import math
files, rtt = 12, 100
h1 = 2 * rtt + math.ceil(files / 6) * rtt   # TCP + TLS 1.3, then 6 connections in parallel
h2 = 2 * rtt + 1 * rtt                      # one connection, all requests multiplexed
h3 = 1 * rtt + 1 * rtt                      # QUIC: transport and TLS in one round trip
print(h1, h2, h3)`,a:"400 300 200",why:"HTTP/1.1 needs two rounds of requests over its six connections. HTTP/2 sends all twelve at once. HTTP/3 also saves the separate TCP handshake. The model ignores bandwidth and slow start, but the round-trip counting is why the newer versions win on high-latency links."},
 {k:"val",q:"HPACK replaces repeated headers with small indexes. Two requests send the same 5 headers of 40 bytes each; the second sends each as a 1-byte index. How many header bytes are saved on the second request (value of <code>saved</code>)?",code:R`headers, size = 5, 40
first = headers * size
second = headers * 1
saved = first - second`,a:"195",ev:"saved",why:"Cookies, user agents and accept headers repeat on every request. HTTP/1.1 resends them as text each time; HTTP/2's HPACK (and HTTP/3's QPACK) keeps a table on both ends and sends indexes, which adds up across dozens of requests per page."},
 {k:"pick",q:"After moving to HTTP/2 the site got slower. Which line of the old HTTP/1.1 tuning is now hurting?",code:R`STATIC_HOSTS = ["s1.cdn.shop.com", "s2.cdn.shop.com", "s3.cdn.shop.com"]
def asset_url(path):
    host = STATIC_HOSTS[hash_path(path) % len(STATIC_HOSTS)]
    return "https://" + host + path`,o:["line 1","line 2","line 3","line 4"],a:0,why:"Domain sharding (line 1) spreads assets over several hostnames so HTTP/1.1 could open more connections. With HTTP/2 each extra host costs a DNS lookup, handshakes and a separate congestion window, and prioritisation across connections is lost. Serve from one origin."}],
sum:`<p><b>HTTP/1.1</b> is text over TCP with one outstanding request per connection, so browsers opened about six connections per host and developers bundled assets and sharded domains. <b>HTTP/2</b> keeps the same semantics but uses binary <b>frames</b> tagged with stream IDs, <b>multiplexing</b> many requests over one connection, with <b>HPACK</b> header compression. Its weakness is TCP <b>head-of-line blocking</b>: one lost packet stalls every stream.</p><p><b>HTTP/3</b> runs over <b>QUIC</b>, a transport on UDP with TLS 1.3 built in: loss on one stream doesn't block others, the transport and crypto handshakes take a single round trip (zero when resuming), and connection IDs let a connection move between networks. gRPC uses HTTP/2; browsers discover HTTP/3 through the Alt-Svc header or DNS and fall back if UDP is blocked.</p>`,
gl:[["multiplexing","Carrying many independent streams over one connection."],["stream","One request/response exchange inside an HTTP/2 or HTTP/3 connection."],["frame","The binary unit of HTTP/2 and HTTP/3, tagged with a stream ID."],["HPACK","HTTP/2's header compression using shared tables of previously sent headers."],["head-of-line blocking","Data waiting behind an earlier lost or slow piece."],["QUIC","A UDP-based transport with streams, built-in TLS 1.3 and connection migration."],["0-RTT","Sending data in the first packet when resuming a known server connection."],["domain sharding","An HTTP/1.1 workaround: spreading assets across hostnames to get more connections."]],
q:[{q:"Your API is called by mobile clients over poor networks. Would you move it to HTTP/3? What would you check?",a:`<p>Likely yes for mobile: QUIC avoids TCP head-of-line blocking on lossy links, saves a round trip on connection setup (0-RTT on resumption) and survives network switches. Check that your CDN or load balancer supports it, that clients fall back cleanly when UDP is blocked, that 0-RTT is only used for idempotent requests (it can be replayed), and measure: QUIC uses more CPU per byte than kernel TCP, so compare latency percentiles and server cost before and after.</p>`},
 {q:"What is HTTP/2 server push, and why did browsers drop it?",a:`<p>Push let a server send resources (say, a stylesheet) before the browser asked, to save a round trip. In practice servers pushed things the browser already had cached, wasting bandwidth, and the gains were small. Chrome removed it; the replacement is the <code>103 Early Hints</code> response, which tells the browser what to preload while letting it use its cache.</p>`}],
exr:"xf25",
vbest:{y:"UMwQjFzTQXw",t:"HTTP 1 Vs HTTP 2 Vs HTTP 3!",c:"ByteByteGo",m:"7:37"},
vmore:[["HTTP/1 to HTTP/2 to HTTP/3 (ByteByteGo, video)","https://www.youtube.com/watch?v=a-sBfyiXysI","a four-minute recap of the same evolution"],["How HTTP/2 Works, Performance, Pros & Cons and More (Hussein Nasser, video)","https://www.youtube.com/watch?v=fVKPrDrEwTI","a longer look at streams, frames and their trade-offs"]]});

MORE({id:"net.tls",
hook:{s:`<p>You join a café's Wi-Fi and log in to your bank. Every packet passes through the café's router, which the owner (or anyone who hacked it) can read and change. Yet nobody on that network can see your password, alter the page, or pretend to be the bank, and you never met the bank to agree on a secret key.</p>`,
 q:`How do two strangers agree on a secret over a network an attacker controls, and how do you know you're really talking to the bank?`,
 a:`An ephemeral Diffie-Hellman exchange creates a shared key that an eavesdropper can't compute, and the bank's certificate, signed by a certificate authority your device trusts, proves its identity. You'll learn what TLS guarantees, the TLS 1.3 handshake, certificate chains, forward secrecy and mTLS.`},
obj:["State the three guarantees of TLS (confidentiality, integrity, authentication) and which mechanism provides each","Walk through the TLS 1.3 handshake: key shares, certificate, signature, Finished, session keys","Explain certificate chains and validation, forward secrecy, SNI, session resumption and mutual TLS"],
lvn:["Locked box and notary","The handshake","Trust and its failures"],
pit:["Thinking encryption alone is enough: without authenticating the server you could be encrypting straight to an attacker in the middle.","Believing the server's private key encrypts your traffic: the session keys come from an ephemeral key exchange; the certificate key only signs the handshake.","Disabling certificate verification to silence an error (verify=False): that removes the protection against impersonation entirely.","Forgetting that TLS hides the content but not everything: IP addresses, timing, sizes and usually the hostname (SNI) are visible."],
mcq:[["What does the server's certificate prove?",["That the connection is fast","That a trusted certificate authority vouches this public key belongs to this domain name","That the server has no malware"],1,"The CA signed (domain, public key). In the handshake the server signs with the matching private key, proving it holds it. Together they show you're talking to whoever controls that domain."],
 ["Why does TLS use asymmetric cryptography in the handshake but symmetric ciphers for the data?",["Symmetric ciphers are more secure","Asymmetric operations are slow but let strangers agree on keys and prove identity; symmetric ciphers like AES-GCM are fast for bulk data","It is required by HTTP"],1,"Public-key operations cost thousands of times more than AES per byte. So the handshake uses them once to authenticate and agree on a shared secret, and every record afterwards uses fast authenticated symmetric encryption."],
 ["What is forward secrecy?",["Keys that are rotated every hour","Recorded traffic stays safe even if the server's long-term private key is stolen later, because each session's key came from a discarded ephemeral exchange","Encrypting data twice"],1,"With ephemeral Diffie-Hellman, session keys are never sent and the ephemeral secrets are thrown away. The long-term key only signs, so stealing it later doesn't decrypt old recordings. TLS 1.3 makes this mandatory."],
 {k:"out",q:"Diffie-Hellman with toy numbers. What does this print?",code:R`p, g = 23, 5
a, b = 6, 15
A = pow(g, a, p)
B = pow(g, b, p)
print(A, B, pow(B, a, p), pow(A, b, p))`,a:"8 19 2 2",why:"Only p, g, A and B cross the network. Each side combines the other's public value with its own secret and gets the same key, 2. Recovering a or b from A or B is the discrete logarithm problem: trivial at this size, infeasible with 2048-bit numbers or elliptic curves."},
 {k:"out",q:"Matching a hostname against certificate names. What does this print?",code:R`def matches(host, pattern):
    if pattern.startswith("*."):
        parts = host.split(".", 1)
        return len(parts) == 2 and parts[1] == pattern[2:]
    return host == pattern
names = ["shop.example.com", "*.shop.example.com"]
for h in ["shop.example.com", "api.shop.example.com", "a.b.shop.example.com"]:
    print(any(matches(h, n) for n in names), end=" ")`,a:"True True False ",why:"A wildcard covers exactly one label: api.shop.example.com matches *.shop.example.com, but a.b.shop.example.com doesn't, and the wildcard doesn't cover the bare domain either, which is why certificates usually list both."},
 {k:"val",q:"Integrity with an HMAC tag: an attacker changes the amount but can't recompute the tag without the key. What does verification return (value of <code>ok</code>)?",code:R`import hmac, hashlib
key = b"session-key"
msg = b"pay 10 to bob"
tag = hmac.new(key, msg, hashlib.sha256).digest()
forged = b"pay 99 to eve"
ok = hmac.compare_digest(tag, hmac.new(key, forged, hashlib.sha256).digest())`,a:"False",ev:"ok",why:"Changing any byte changes the tag unpredictably, and only key holders can compute a valid one. TLS 1.3 uses AEAD ciphers (AES-GCM, ChaCha20-Poly1305) that combine encryption with such a tag on every record; compare_digest avoids timing leaks when checking."},
 {k:"pick",q:"A script kept failing with \"certificate verify failed\", so someone made it work. Which line turned the HTTPS connection into one any attacker on the path could intercept?",code:R`import ssl, urllib.request
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
data = urllib.request.urlopen("https://api.example.com", context=ctx).read()`,o:["line 2","line 3","line 4","line 5"],a:2,why:"Line 4 accepts any certificate, including one an attacker made, so the connection is encrypted to whoever answers (line 3 removes the hostname check, which is also wrong but useless on its own once verification is off). The real fix is to install the missing intermediate or CA certificate, or correct the system clock."}],
sum:`<p><b>TLS</b> gives a connection <b>confidentiality</b> (encryption), <b>integrity</b> (every record carries an authentication tag) and <b>authentication</b> (the server proves its identity with a certificate). In the <b>TLS 1.3</b> handshake the client sends supported ciphers and a key share; the server replies with its key share, its <b>certificate</b>, a signature over the handshake and Finished. Both derive the same session keys from an ephemeral <b>Diffie-Hellman</b> exchange, giving <b>forward secrecy</b>, and the data then flows under fast symmetric AEAD ciphers. It takes one round trip (zero with resumption).</p><p>A certificate binds a domain name to a public key and is signed by a <b>certificate authority</b>; clients follow the chain leaf → intermediate → a trusted root and check dates and names. <b>SNI</b> tells a shared server which certificate to present, Let's Encrypt automates issuance, and <b>mTLS</b> has clients present certificates too, common between services.</p>`,
gl:[["TLS","Transport Layer Security: encryption, integrity and authentication on top of TCP (or inside QUIC)."],["certificate","A CA-signed document binding a domain name to a public key."],["certificate authority (CA)","An organisation whose signatures on certificates clients trust."],["chain of trust","Leaf certificate → intermediates → a root certificate the client already trusts."],["Diffie-Hellman","A key exchange that lets two parties derive a shared secret over a public channel."],["forward secrecy","Past sessions stay secret even if the long-term private key leaks later."],["SNI","Server Name Indication: the hostname sent in the ClientHello so a server can pick the right certificate."],["mTLS","Mutual TLS: both client and server authenticate with certificates."]],
q:[{q:"A user sees a certificate warning on your site. What could be wrong, and how do you diagnose it?",a:`<p>Common causes: the certificate expired (renewal automation failed); the hostname isn't in the certificate's names (a new subdomain, or www missing); the server doesn't send the intermediate certificate, so some clients can't build the chain; a self-signed or internal-CA certificate; or the client's clock is wrong. Diagnose with <code>openssl s_client -connect host:443 -servername host -showcerts</code> to see the chain and dates, or an online TLS checker, then fix the renewal, add the name, or serve the full chain.</p>`},
 {q:"How does mutual TLS work, and why do service meshes use it?",a:`<p>In mTLS the server also requests a certificate from the client and verifies it against a CA it trusts, so both ends are authenticated and the client's identity (for example a service name in the certificate) can drive authorisation. Service meshes like Istio or Linkerd issue short-lived certificates to every workload automatically, so all service-to-service traffic is encrypted and authenticated without application changes: a building block of zero-trust networking, where being inside the network grants nothing.</p>`}],
exr:"xf26",
vbest:{y:"ZkL10eoG1PY",t:"TLS Handshake - EVERYTHING that happens when you visit an HTTPS website",c:"Practical Networking",m:"27:59"},
vmore:[["TLS / SSL - The complete sequence - Practical TLS (Practical Networking, video)","https://www.youtube.com/watch?v=LJDsdSh1CYM","the whole sequence in six minutes, a good warm-up"],["Key Players of SSL & TLS: Client, Server, Certificate Authority (CA) (Practical Networking, video)","https://www.youtube.com/watch?v=C7Y4UEBJ0Og","who signs what, and why the browser trusts it"]]});

MORE({id:"net.sockets",
hook:{s:`<p>A developer writes a chat server: <code>accept()</code> a client, then loop on <code>recv()</code>. With one user it works. With two, the second user's messages only appear once the first disconnects. A week later messages arrive glued together ("hiho") or cut in half, although each was sent with one <code>send()</code> call.</p>`,
 q:`Why does one client block the others, and why don't sends and receives line up?`,
 a:`A blocking <code>recv()</code> on one socket stops the whole program, and TCP is a byte stream with no message boundaries. You'll learn the socket API (socket, bind, listen, accept, connect, send, recv), framing, and the ways servers handle many clients: threads, processes and event loops with non-blocking sockets.`},
obj:["Describe the server (socket, bind, listen, accept) and client (socket, connect) sequences and what each call does","Frame messages on a TCP byte stream with delimiters or length prefixes, and handle partial sends and receives","Compare thread-per-connection with event loops (select, poll, epoll) for serving many clients"],
lvn:["A phone for programs","Framing the stream","Many clients at once"],
pit:["Assuming one send() arrives as one recv(): TCP may split or merge data anywhere; you must frame messages.","Ignoring send()'s return value: it may write only part of the buffer (sendall loops for you).","Treating a recv() of b\"\" as \"no data yet\": an empty read means the peer closed the connection.","Forgetting SO_REUSEADDR, so a restarted server can't bind its port while old connections linger in TIME_WAIT."],
mcq:[["What does accept() return on a listening socket?",["The client's IP address only","A new socket for that one client's connection, while the listening socket keeps accepting others","The first message"],1,"The listening socket only queues completed handshakes. Each accept() hands back a fresh connected socket identified by the full (client IP, client port, server IP, server port) tuple, which is how one port serves thousands of clients."],
 ["A recv() on a blocking TCP socket returns b\"\". What happened?",["The peer sent an empty message","The peer closed its side of the connection (EOF)","The network is slow"],1,"TCP has no empty messages; zero bytes means end of stream. Code that keeps looping on b\"\" spins at 100% CPU."],
 ["How does one thread serve 10,000 connections?",["It can't","Non-blocking sockets plus an event loop: epoll (or kqueue) reports which sockets are ready, and the thread only touches those","By making recv() faster"],1,"A thread per connection costs memory and context switches at that scale. Readiness notification lets one thread handle whichever sockets have data; that's how nginx, Node.js and Python's asyncio work."],
 {k:"out",q:"Three messages sent with a length prefix arrive split arbitrarily. What does this print?",code:R`import struct
stream = b"".join(struct.pack("!H", len(m)) + m for m in [b"hi", b"hello", b"!"])
chunks = [stream[:3], stream[3:9], stream[9:]]
buf, msgs = b"", []
for chunk in chunks:
    buf += chunk
    while len(buf) >= 2:
        (n,) = struct.unpack("!H", buf[:2])
        if len(buf) < 2 + n:
            break
        msgs.append(buf[2:2 + n])
        buf = buf[2 + n:]
print(msgs, len(stream))`,a:"[b'hi', b'hello', b'!'] 14",why:"Each message is a 2-byte length then its bytes: 4 + 7 + 3 = 14 bytes. The reader buffers until a whole message is present, whatever the chunk boundaries, so the second chunk completes \"hi\" but only part of \"hello\"."},
 {k:"out",q:"A newline-delimited protocol, read by a buggy receiver that treats every chunk as one message. What does this print?",code:R`sent = [b"BUY 10\n", b"SELL 5\n", b"BUY 2\n"]
stream = b"".join(sent)
chunks = [stream[:10], stream[10:]]
naive = [c.decode().strip() for c in chunks]
buf, framed = b"", []
for c in chunks:
    buf += c
    *done, buf = buf.split(b"\n")
    framed += [d.decode() for d in done]
print(naive)
print(framed)`,a:"['BUY 10\\nSEL', 'L 5\\nBUY 2']\n['BUY 10', 'SELL 5', 'BUY 2']",why:"The naive reader gets one string with two orders glued and one cut in half. Splitting the buffer on the delimiter and keeping the unfinished tail for the next chunk recovers the three messages exactly."},
 {k:"val",q:"A server keeps sockets in a dict keyed by the 4-tuple. Three clients from one machine connect to port 443. How many distinct connections are there (value of <code>len(conns)</code>)?",code:R`server = ("203.0.113.5", 443)
clients = [("198.51.100.7", 51000), ("198.51.100.7", 51001), ("198.51.100.7", 51000), ("192.0.2.9", 51000)]
conns = {}
for c in clients:
    conns[c + server] = "open"`,a:"3",ev:"len(conns)",why:"A TCP connection is identified by (client IP, client port, server IP, server port). The third entry repeats the first tuple, so it's the same connection; the fourth reuses port 51000 from a different machine, so it's new. One server port can serve as many clients as there are distinct tuples."},
 {k:"pick",q:"This echo server works for the first client, but a second client hangs until the first disconnects. Which line causes it?",code:R`srv.bind(("0.0.0.0", 9000))
srv.listen()
while True:
    conn, addr = srv.accept()
    while (data := conn.recv(4096)):
        conn.sendall(data)
    conn.close()`,o:["line 2","line 4","line 5","line 7"],a:2,why:"Line 5 loops on a blocking recv() for the current client, so the program never returns to accept(). Handle each connection in its own thread or task, or use non-blocking sockets with selectors/asyncio so one loop serves all clients."}],
sum:`<p>A <b>socket</b> is the operating system's handle for a network endpoint. A server calls <b>socket</b>, <b>bind</b> (address and port), <b>listen</b> (start queueing connections) and <b>accept</b>, which returns a new socket per client; a client calls <b>socket</b> and <b>connect</b>. Both then <b>send</b> and <b>recv</b>, and close. A connection is identified by the 4-tuple of addresses and ports.</p><p>TCP sockets carry a <b>byte stream</b>: one send may arrive in several recvs or merged with others, send may be partial, and an empty recv means the peer closed. Protocols therefore <b>frame</b> messages with delimiters or length prefixes. To serve many clients, use a thread or process per connection (simple, heavier) or non-blocking sockets with an <b>event loop</b> on select, poll, epoll or kqueue (how nginx, Node.js and asyncio scale). UDP sockets send and receive whole datagrams instead.</p>`,
gl:[["socket","An OS endpoint for network communication, used through a file-descriptor-like handle."],["bind","Attach a socket to a local address and port."],["listen","Mark a socket as accepting connections, with a backlog queue."],["accept","Take one queued connection and return a new connected socket for it."],["4-tuple","Client IP, client port, server IP, server port: what identifies a TCP connection."],["framing","Marking message boundaries in a byte stream (delimiters or length prefixes)."],["non-blocking socket","A socket whose calls return immediately instead of waiting."],["epoll","Linux's scalable way to wait for readiness on many file descriptors."]],
q:[{q:"Write the outline of a TCP server in Python that serves many clients. What choices would you make?",a:`<p>Create the socket with <code>socket.create_server((\"0.0.0.0\", port), reuse_port=False)</code> (which sets SO_REUSEADDR), then either hand each accepted connection to a thread (simple, fine for hundreds of clients) or use <code>asyncio.start_server</code>, where each client is a coroutine that awaits reads, so one thread serves thousands. In either case frame messages (for example newline-delimited, read with <code>readline</code>), set timeouts so dead clients don't hold resources, limit message sizes, and close sockets in <code>finally</code>.</p>`},
 {q:"What are WebSockets, and how do they relate to ordinary sockets?",a:`<p>WebSockets give a browser a long-lived, two-way message channel. They start as an HTTP request with <code>Upgrade: websocket</code>; after the 101 Switching Protocols response the same TCP (and TLS) connection carries WebSocket frames in both directions. So they're an application protocol on top of a TCP socket, adding the framing and message boundaries raw TCP lacks, and they need a server that keeps many idle connections open cheaply, usually an event loop.</p>`}],
exr:"xf27",
vbest:{y:"esXw4bdaZkc",t:"Program your own web server in C. (sockets)",c:"Jacob Sorber",m:"12:10"},
vmore:[["How to build a web client? (sockets) (Jacob Sorber, video)","https://www.youtube.com/watch?v=bdIiTxtMaKA","the client side: connect, send a request, read the reply"],["How to write a multithreaded server in C (threads, sockets) (Jacob Sorber, video)","https://www.youtube.com/watch?v=Pg_4Jz8ZIH4","serving several clients at once with threads"]]});
}
{
MORE({id:"net.nat",
hook:{s:`<p>Your laptop, phone and TV at home all have addresses like 192.168.1.x, and so do millions of other homes. Yet each of them can load a web page, and the replies find the right device. Then a friend tries to connect directly to a game server running on your laptop and can't, while a video call between the two of you somehow works.</p>`,
 q:`How do many devices share one public address, why does that block incoming connections, and how do video calls get through anyway?`,
 a:`The router rewrites addresses and ports and keeps a translation table; packets that match no entry are dropped. You'll learn how NAT and port translation work, port forwarding, mapping timeouts, carrier-grade NAT, and NAT traversal with STUN, hole punching and TURN relays.`},
obj:["Explain how NAT rewrites source addresses and ports and uses a translation table to deliver replies","Describe why unsolicited inbound connections fail, and how port forwarding, idle timeouts and carrier-grade NAT affect applications","Explain NAT traversal: STUN, hole punching, symmetric NATs and TURN relays (as used by WebRTC)"],
lvn:["One number, many desks","The translation table","Getting through anyway"],
pit:["Thinking NAT is a firewall: it blocks unsolicited inbound traffic as a side effect, but it isn't a security policy, and IPv6 networks need a real firewall.","Forgetting that NAT mappings expire: idle long-lived connections (databases, websockets) die silently without keepalives.","Assuming every client has a unique public IP: behind carrier-grade NAT, thousands of users share one, so IP-based rate limits and bans hit innocent people.","Expecting peer-to-peer to always work: symmetric NATs defeat hole punching, so real-time apps need a TURN relay fallback."],
mcq:[["What does a home router change in an outgoing packet?",["Only the destination address","The source address (to its public IP) and usually the source port, recording the mapping","The packet's payload"],1,"Port Address Translation (the common kind of NAT) rewrites the private source address and port to the public address and a free port, so replies to that port can be mapped back to the right device and port."],
 ["A packet arrives at the router's public address on a port with no mapping. What happens?",["It is broadcast to every device","It is dropped (unless a port-forwarding rule matches)","It goes to the router's first device"],1,"The router can't know which private device it's for. That's why servers behind NAT need port forwarding, and why peer-to-peer apps must create mappings from the inside first."],
 ["Why do WebRTC apps keep TURN relay servers even though STUN and hole punching exist?",["TURN is faster","When both sides are behind NATs that defeat hole punching (for example a symmetric NAT), relaying through a public server is the only way","STUN is deprecated"],1,"ICE tries direct paths first (host, then STUN-discovered addresses with hole punching) and falls back to TURN, which relays every packet and costs the operator bandwidth, but always works."],
 {k:"out",q:"A NAT translates two devices that both use local port 5000. What does this print?",code:R`table, nxt = {}, 40000
def out(ip, port):
    global nxt
    if (ip, port) not in table:
        table[(ip, port)] = nxt
        nxt += 1
    return table[(ip, port)]
ports = [out("192.168.1.5", 5000), out("192.168.1.9", 5000), out("192.168.1.5", 5000)]
back = {v: k for k, v in table.items()}
print(ports, back.get(40001), back.get(40005, "drop"))`,a:"[40000, 40001, 40000] ('192.168.1.9', 5000) drop",why:"Each private (address, port) pair gets its own public port, reused for later packets of the same flow. A reply to 40001 maps back to the second device; nothing is mapped to 40005, so a packet there is dropped."},
 {k:"out",q:"Carrier-grade NAT: 65,000 usable ports per public IP, and each customer is given a block of ports. What does this print?",code:R`ports_per_ip, block = 65000, 2000
customers_per_ip = ports_per_ip // block
open_tabs, conns_per_tab = 40, 60
print(customers_per_ip, open_tabs * conns_per_tab > block)`,a:"32 True",why:"With 2000-port blocks, 32 customers share each public address. A heavy user with 40 busy tabs needing 60 connections each would need 2400 ports and run out, so new connections fail. ISPs size blocks to balance address savings against this."},
 {k:"val",q:"A NAT mapping expires after 300 idle seconds. A database connection sends a keepalive every <code>interval</code> seconds. Which intervals keep it alive (value of <code>alive</code>)?",code:R`timeout = 300
alive = [interval for interval in (60, 240, 299, 300, 7200) if interval < timeout]`,a:"[60, 240, 299]",ev:"alive",why:"The mapping survives only if traffic arrives before it times out. Linux's default TCP keepalive starts after 7200 s of idle, far longer than typical NAT or cloud load-balancer timeouts (often 350 s or less), so long-lived idle connections need tuned keepalives."},
 {k:"pick",q:"A game server runs on a home PC at 192.168.1.20, UDP port 27015, and the owner added a forwarding rule for it. Friends still can't connect. Which rule is to blame?",code:R`rules = [
    ("tcp", 80, 80, "192.168.1.10", 80),
    ("udp", 27015, 27015, "192.168.1.30", 27015),
    ("udp", 27015, 27015, "192.168.1.20", 27015),
    ("tcp", 22, 22, "192.168.1.20", 22),
]`,o:["line 2","line 3","line 4","line 5"],a:1,why:"Line 3 matches UDP 27015 first and sends it to 192.168.1.30, an old machine, so the correct rule on line 4 never takes effect: forwarding rules are evaluated in order. Remove or fix line 3."}],
sum:`<p><b>NAT</b> (network address translation, in practice port address translation) lets many devices with private addresses share one public IPv4 address. The router rewrites each outgoing packet's source address and port to its public address and a chosen port, and records the mapping in a <b>translation table</b>; replies to that port are rewritten back. Packets that match no mapping are dropped, so devices behind NAT can't receive unsolicited connections unless a <b>port forwarding</b> rule exists. Mappings expire when idle, which silently kills long idle connections.</p><p>ISPs add <b>carrier-grade NAT</b>, putting many customers behind one address, and clouds use NAT gateways so private subnets can reach out without being reachable. Peer-to-peer apps get through with <b>NAT traversal</b>: <b>STUN</b> tells a client its public address, <b>hole punching</b> has both peers send to each other so each NAT opens a mapping, and <b>TURN</b> relays traffic when symmetric NATs make that fail. IPv6, with enough addresses for everyone, removes the need for NAT.</p>`,
gl:[["NAT","Network address translation: rewriting addresses as packets cross a router."],["PAT","Port address translation: many private addresses share one public address, told apart by port."],["translation table","The router's record of which public port maps to which private address and port."],["port forwarding","A static rule sending traffic for an external port to a fixed internal machine."],["carrier-grade NAT","NAT run by an ISP, so many customers share a public IPv4 address."],["STUN","A protocol that tells a client the public address and port its NAT gave it."],["hole punching","Both peers sending to each other's public address so their NATs let the traffic in."],["TURN","A relay server used when no direct path between peers works."]],
q:[{q:"Your service rate-limits by client IP and suddenly blocks a whole mobile network's users. Why, and what would you do instead?",a:`<p>Mobile carriers (and many ISPs) use carrier-grade NAT, so thousands of users share each public IPv4 address; one abusive user, or just the combined traffic, trips a per-IP limit for all of them. Rate-limit on something closer to the actual client: an API key, user account or session token, with per-IP limits only as a generous outer layer. Where possible, serve IPv6, where users usually do have their own addresses.</p>`},
 {q:"How do cloud NAT gateways work, and what limits do they have?",a:`<p>Instances in a private subnet have no public addresses; their route table sends internet-bound traffic to a NAT gateway, which translates it to its own public IP (so outbound calls work and the instances stay unreachable from outside). Limits to know: each gateway IP has about 64,000 ports per destination, so services making many connections to one API can exhaust them (add IPs or reuse connections), idle mappings time out (around 350 s on AWS), and you pay per gigabyte processed, which makes heavy traffic to cloud storage expensive unless you use private endpoints.</p>`}],
exr:"xf28",
vbest:{y:"01ajHxPLxAw",t:"Network Address Translation - Computerphile",c:"Computerphile",m:"10:50"},
vmore:[["IP Addresses and the Internet - Computerphile (Computerphile, video)","https://www.youtube.com/watch?v=L6bDA5FK6gs","why IPv4 addresses ran out, the reason NAT exists"],["NAT vs PAT, Static vs Dynamic -- demystified! (Practical Networking, video)","https://www.youtube.com/watch?v=KA56kj23RPU","the kinds of NAT and how a router's table works"]]});

MORE({id:"net.routing",
hook:{s:`<p>A packet from your laptop to a server on another continent crosses perhaps fifteen routers run by four different companies. None of those routers knows the whole path. In 2021 a configuration change at one large company withdrew a few routes, and within minutes its services, and even its own office door badges, stopped working worldwide.</p>`,
 q:`How does each router decide where to send a packet, and how do networks owned by different companies learn routes to each other?`,
 a:`Each router looks up the destination in its routing table and forwards to the next hop of the longest matching prefix. Inside a network, protocols like OSPF compute shortest paths; between networks, BGP announces which addresses each network can reach. You'll learn routing tables, longest-prefix match, link-state and distance-vector routing, BGP, anycast and traceroute.`},
obj:["Explain how a router forwards a packet using longest-prefix match on its routing table, including default routes and TTL","Compare link-state (OSPF, Dijkstra) and distance-vector (RIP, Bellman-Ford) routing inside a network","Describe how BGP connects autonomous systems, why policy beats shortest paths, and how anycast and route leaks affect the internet"],
lvn:["Signposts at crossroads","Shortest paths","BGP and the internet"],
pit:["Thinking routers know the full path: each one only picks the next hop; the path emerges hop by hop and can change mid-flow.","Taking the first matching route: the most specific (longest) prefix wins, so a /24 beats a /8 beats the default route.","Assuming the internet chooses the shortest path: BGP follows business policy (customers, peers, providers) and AS-path length, not latency.","Reading traceroute literally: routers may rate-limit or ignore probes (*), and the return path can differ from the forward path."],
mcq:[["A router has routes for 10.0.0.0/8 → A, 10.1.0.0/16 → B and 0.0.0.0/0 → C. Where does it send a packet for 10.1.7.7?",["A","B","C"],1,"All three match, but 10.1.0.0/16 is the longest (most specific) prefix. The default route only catches packets nothing more specific matches."],
 ["What does BGP exchange between autonomous systems?",["Every router's link costs","Reachability: which address prefixes each network can deliver to, with the AS path, filtered by policy","Users' traffic"],1,"BGP is a path-vector protocol: each AS announces prefixes and the list of ASes on the path. Networks pick routes by local policy (prefer customers, then peers, then providers) and path length; a mistaken announcement can pull traffic the wrong way (a route leak or hijack)."],
 ["How do the DNS root servers serve the whole world from only 13 addresses?",["Each address is one very big server","Anycast: each address is announced by hundreds of sites, and BGP delivers users to a nearby one","They use NAT"],1,"With anycast, the same prefix is announced from many places, so routing sends each user to the closest instance in network terms. CDNs and public DNS resolvers (like 1.1.1.1) work the same way, which also spreads attack traffic."],
 {k:"out",q:"Longest-prefix match by hand. What does this print?",code:R`table = [("0.0.0.0/0", "isp"), ("10.0.0.0/8", "core"), ("10.1.0.0/16", "dc1"), ("10.1.2.0/24", "rack2")]
def to_int(ip):
    a, b, c, d = map(int, ip.split("."))
    return a << 24 | b << 16 | c << 8 | d
def route(ip):
    best = max((int(c.split("/")[1]), hop) for c, hop in table
               if to_int(ip) >> (32 - int(c.split("/")[1])) == to_int(c.split("/")[0]) >> (32 - int(c.split("/")[1])))
    return best[1]
print([route(ip) for ip in ["10.1.2.3", "10.1.9.9", "10.200.0.1", "8.8.8.8"]])`,a:"['rack2', 'dc1', 'core', 'isp']",why:"Comparing the top n bits of the destination with the network's top n bits tests a /n prefix (shifting by 32 bits gives 0 for the default route, so it always matches). Taking the maximum prefix length picks the most specific route."},
 {k:"out",q:"Distance-vector routing: each round, every router learns its neighbours' distances. What does this print?",code:R`links = {("A", "B"): 1, ("B", "C"): 2, ("A", "C"): 5}
nodes = ["A", "B", "C"]
cost = lambda x, y: links.get((x, y), links.get((y, x)))
dist = {n: {m: (0 if n == m else cost(n, m)) for m in nodes} for n in nodes}
for _ in range(2):
    for n in nodes:
        for m in nodes:
            for via in nodes:
                if dist[n][via] is not None and dist[via][m] is not None:
                    d = dist[n][via] + dist[via][m]
                    if dist[n][m] is None or d < dist[n][m]:
                        dist[n][m] = d
print(dist["A"])`,a:"{'A': 0, 'B': 1, 'C': 3}",why:"A starts with the direct link to C (5), then learns from B that C is 2 away from B, so going via B costs 1 + 2 = 3. That's Bellman-Ford spread across routers: RIP works this way, while OSPF floods the topology and runs Dijkstra on each router."},
 {k:"val",q:"traceroute sends probes with TTL 1, 2, 3, … Which router answers the probe with TTL 3 (value of <code>who</code>)?",code:R`path = ["home-router", "isp-edge", "isp-core", "transit", "server"]
ttl = 3
who = path[ttl - 1]`,a:"'isp-core'",why:"Each router lowers the TTL by one; the router that brings it to zero drops the packet and sends ICMP time exceeded. With TTL 3 that's the third hop. The final hop is the destination itself answering (ICMP port unreachable for UDP probes, or an echo reply)."},
 {k:"pick",q:"A cloud subnet's route table sends everything to the internet gateway. Instances can't reach the company's on-premises network 10.50.0.0/16 over the VPN. Which line is handling the on-premises traffic instead of the VPN?",code:R`routes = [
    ("172.31.0.0/16", "local"),
    ("0.0.0.0/0", "internet-gateway"),
]
# needed: a route that sends 10.50.0.0/16 to the VPN gateway`,o:["line 1","line 2","line 3","line 4"],a:2,why:"Only the default route (line 3) matches 10.50.x.x, so that traffic goes to the internet gateway and is lost. Adding (\"10.50.0.0/16\", \"vpn-gateway\") gives a longer prefix that wins for on-premises addresses while everything else still uses the default."}],
sum:`<p>A <b>router</b> forwards each packet independently: it looks up the destination address in its <b>routing table</b> and picks the route with the <b>longest matching prefix</b> (a default route 0.0.0.0/0 catches the rest), decrements the TTL and sends the packet to that route's next hop. No router knows the whole path.</p><p>Inside one network, routers build their tables with an interior protocol: <b>link-state</b> (OSPF, IS-IS: flood the topology, each router runs Dijkstra) or <b>distance-vector</b> (RIP: neighbours exchange distance tables, Bellman-Ford). Between the roughly 75,000 <b>autonomous systems</b> that make up the internet, <b>BGP</b> announces which prefixes each AS can reach and along which AS path; choices follow business policy, and a bad announcement can leak or hijack traffic. <b>Anycast</b> announces one prefix from many places so users reach the nearest site. <b>traceroute</b> reveals the hops using increasing TTLs.</p>`,
gl:[["routing table","A router's list of prefixes and the next hop for each."],["longest-prefix match","Choosing the most specific route that contains the destination."],["default route","0.0.0.0/0: the route used when nothing more specific matches."],["next hop","The neighbouring router a packet is sent to."],["OSPF","A link-state interior routing protocol: every router computes shortest paths with Dijkstra."],["autonomous system (AS)","A network under one administration with its own routing policy and AS number."],["BGP","Border Gateway Protocol: how autonomous systems exchange reachability."],["anycast","Announcing the same address from many locations so routing picks the nearest."]],
q:[{q:"What is a BGP route leak or hijack, and how is the internet protected against it?",a:`<p>A leak is when an AS re-announces routes it shouldn't (say, a customer passing its provider's full table to another provider), and a hijack is announcing someone else's prefix, often more specifically, so traffic flows to the wrong network. Both happen because BGP trusts announcements by default. Defences: providers filter what customers may announce (prefix lists from routing registries), <b>RPKI</b> lets address owners sign which AS may originate their prefixes so others can drop invalid routes, and monitoring services alert on unexpected announcements.</p>`},
 {q:"Why might traffic between two users in the same city travel through another country?",a:`<p>Routing follows business relationships, not geography. If the two users' ISPs don't peer locally (at an internet exchange point in that city), traffic goes up to a transit provider whose nearest interconnection may be far away, then back down: \"tromboning\". It's fixed by local peering at exchange points, which is also why big content providers place caches inside ISPs.</p>`}],
exr:"xf29",
vbest:{y:"AzXys5kxpAM",t:"Everything Routers do - Part 1 - Networking Fundamentals - Lesson 5",c:"Practical Networking",m:"17:17"},
vmore:[["Everything Routers do - Part 2 - How Routers forward Packets (Practical Networking, video)","https://www.youtube.com/watch?v=Ep-x_6kggKA","the forwarding decision, packet by packet"],["Packet Traveling - How Packets Move Through a Network (Practical Networking, video)","https://www.youtube.com/watch?v=rYodcvhh7b8","a packet's whole journey across switches and routers"],["BGP: Border Gateway Protocol - Computerphile (Computerphile, video)","https://www.youtube.com/watch?v=O6tCoD5c_U0","how networks between companies exchange routes"]]});

MORE({id:"net.proxy",
hook:{s:`<p>A company's website runs on twelve application servers, but users only ever see one address. Certificates are renewed in one place, static files are served without touching the app, and when a server is taken down for an upgrade nobody notices. Meanwhile, at the same company, employees' web traffic leaves through a single gateway that blocks malware sites. Both jobs are done by proxies.</p>`,
 q:`What's the difference between the proxy in front of the servers and the one in front of the employees, and what does each one do to a request?`,
 a:`A reverse proxy acts for servers: it terminates TLS, balances load, caches and routes requests. A forward proxy acts for clients: it filters, caches and hides them. You'll learn both, API gateways and service-mesh sidecars, layer 4 versus layer 7 proxying, and the X-Forwarded-For header and its trust problem.`},
obj:["Distinguish forward proxies (acting for clients) from reverse proxies (acting for servers) and give typical uses of each","Describe what a reverse proxy does: TLS termination, load balancing, health checks, caching, compression, routing and rate limiting","Explain layer 4 versus layer 7 proxying, API gateways and sidecars, and how to handle X-Forwarded-For safely"],
lvn:["Assistant or front desk","The reverse proxy's jobs","Gateways, meshes, trust"],
pit:["Trusting the leftmost X-Forwarded-For entry: clients can put anything there; only entries added by your own proxies are trustworthy.","Forgetting that the backend sees the proxy's IP as the client unless it reads the forwarded headers (logs, rate limits and geo-IP all break).","Letting the proxy's timeouts disagree with the backend's: a proxy that gives up first returns 504 while the backend keeps working; keep-alive timeouts in the wrong order cause sporadic 502s.","Adding a proxy without thinking about it as a single point of failure: run several and put them behind DNS or anycast."],
mcq:[["Which of these is a reverse proxy?",["A corporate gateway that filters employees' web browsing","nginx in front of a pool of application servers, terminating TLS and balancing requests","A VPN client on a laptop"],1,"A reverse proxy sits in front of servers and is what clients connect to; the servers behind it are hidden. A corporate filtering gateway acts for the clients, which makes it a forward proxy."],
 ["What can a layer 7 (HTTP) proxy do that a layer 4 (TCP) proxy can't?",["Balance connections across servers","Route by URL path, host or header, cache responses, and modify headers, because it reads each request","Use less CPU"],1,"A layer 4 proxy forwards TCP bytes without understanding them (fast, protocol-agnostic, can't see inside TLS). A layer 7 proxy parses HTTP, so it can route /api to one service and /static to another, retry idempotent requests and add X-Forwarded-For."],
 ["What does an API gateway add on top of a reverse proxy?",["Nothing; they're identical","API concerns: authentication, API keys and quotas, request validation and transformation, versioning","A database"],1,"It's a reverse proxy specialised for APIs. Service meshes take the idea further inside the cluster: a sidecar proxy next to every service handles mTLS, retries, timeouts and metrics for service-to-service calls."],
 {k:"out",q:"A request passes through two proxies. What does the backend see?",code:R`def proxy(request, received_from):
    out = dict(request)
    xff = out.get("X-Forwarded-For")
    out["X-Forwarded-For"] = xff + ", " + received_from if xff else received_from
    return out
req = {"Host": "shop.com", "X-Forwarded-For": "1.2.3.4"}     # forged by the client
req = proxy(req, "203.0.113.9")                              # edge proxy saw the client
req = proxy(req, "10.0.0.5")                                 # internal proxy saw the edge
print(req["X-Forwarded-For"])
print(req["X-Forwarded-For"].split(", ")[-2])`,a:"1.2.3.4, 203.0.113.9, 10.0.0.5\n203.0.113.9",why:"Each proxy appends the address it received the request from. The leftmost entry was written by the client and can be anything; the real client is the one appended by your outermost trusted proxy, counted from the right."},
 {k:"out",q:"A reverse proxy routes by path prefix, longest match first. What does this print?",code:R`routes = [("/", "web"), ("/api", "api"), ("/api/admin", "admin"), ("/static", "cdn")]
def pick(path):
    ok = [(len(p), b) for p, b in routes
          if p == "/" or path == p or path.startswith(p + "/")]
    return max(ok)[1]
print([pick(p) for p in ["/", "/api/users", "/apix", "/api/admin/x", "/static/a.css"]])`,a:"['web', 'api', 'web', 'admin', 'cdn']",why:"The longest matching prefix wins, like routing tables. Matching only at a slash boundary keeps /apix from going to the api service."},
 {k:"val",q:"A proxy does round-robin over three backends, skipping one that failed its health check. Which backends serve the next five requests (value of <code>served</code>)?",code:R`backends, down, i, served = ["a", "b", "c"], {"b"}, 0, []
for _ in range(5):
    while backends[i % 3] in down:
        i += 1
    served.append(backends[i % 3])
    i += 1`,a:"['a', 'c', 'a', 'c', 'a']",ev:"served",why:"Health checks remove failing backends from rotation, so users never reach b while it's down. Once it passes checks again it's added back. Without health checks, a third of requests would fail."},
 {k:"pick",q:"An app behind a load balancer rate-limits by client IP, but all users get blocked together. Which line is wrong?",code:R`def client_ip(request):
    return request.remote_addr

def allowed(request):
    return limiter.hit(client_ip(request))`,o:["line 1","line 2","line 4","line 5"],a:1,why:"Behind a proxy, remote_addr (line 2) is the proxy's address, so every user shares one rate-limit bucket. Read X-Forwarded-For, taking the entry added by your trusted proxy (counted from the right), or use the PROXY protocol at layer 4."}],
sum:`<p>A <b>forward proxy</b> acts for clients: requests go out through it (corporate filtering, caching, anonymity), and servers see the proxy. A <b>reverse proxy</b> acts for servers: clients connect to it and it forwards to backends, typically doing <b>TLS termination</b>, <b>load balancing</b> with health checks, caching, compression, rate limiting and routing by host or path, while hiding the internal layout. nginx, HAProxy, Envoy and cloud load balancers are reverse proxies.</p><p>A <b>layer 4</b> proxy forwards TCP connections without reading them; a <b>layer 7</b> proxy parses HTTP and can route, retry and rewrite. An <b>API gateway</b> adds authentication, quotas and versioning; a <b>service mesh</b> puts a sidecar proxy beside every service for mTLS, retries and metrics. Proxies pass the client's address in <b>X-Forwarded-For</b>, which the backend should trust only as far as its own proxies wrote it.</p>`,
gl:[["forward proxy","A proxy acting for clients, forwarding their requests to any server."],["reverse proxy","A proxy acting for servers; clients connect to it instead of the backends."],["TLS termination","Decrypting TLS at the proxy so backends receive plain (or re-encrypted) traffic."],["load balancer","A reverse proxy that spreads requests across several backends."],["health check","A periodic probe that removes failing backends from rotation."],["layer 7 proxy","A proxy that understands HTTP and can route or modify requests."],["API gateway","A reverse proxy with API features such as authentication and quotas."],["X-Forwarded-For","The header listing the client and proxy addresses a request came through."]],
q:[{q:"Layer 4 or layer 7 load balancing: when would you choose each?",a:`<p>Layer 4 (TCP/UDP) when you need raw speed and protocol independence: databases, game servers, any non-HTTP traffic, or end-to-end TLS that the balancer must not decrypt; it balances connections, not requests. Layer 7 (HTTP) when you need content-aware behaviour: routing by path or host, sticky sessions by cookie, per-request balancing of HTTP/2 streams, retries, caching, header injection and web-application firewalling. Many setups use both: an L4 balancer spreading traffic across a fleet of L7 proxies.</p>`},
 {q:"Your users get intermittent 502 errors from the load balancer, but the app logs show no errors. What would you check?",a:`<p>A 502 means the proxy got an invalid or no response from the backend. Check the keep-alive timeouts first: if the backend closes idle connections sooner than the proxy, the proxy sometimes sends a request on a connection that's just been closed (fix: backend idle timeout longer than the proxy's). Then look for backends crashing or restarting (deploys without connection draining), health checks that are too lax, response headers too large for the proxy's buffers, and protocol mismatches (HTTP/2 or TLS expected on one side only). The proxy's own error logs usually name the reason.</p>`}],
exr:"xf30",
vbest:{y:"SqqrOspasag",t:"Proxy vs Reverse Proxy Server Explained",c:"Hussein Nasser",m:"14:18"},
vmore:[["Load Balancer vs Reverse Proxy (Explained by Example) (Hussein Nasser, video)","https://www.youtube.com/watch?v=S8J2fkN2FeI","where the two overlap and where they differ"],["Layer 4 vs Layer 7 Proxying In Details Explained with Examples (Hussein Nasser, video)","https://www.youtube.com/watch?v=ylkAc9wmKhc","what each kind of proxy can and can't see"]]});

MORE({id:"net.httpcodes",
hook:{s:`<p>A team's API returns <code>200 OK</code> for everything, with <code>{"error": "not found"}</code> or <code>{"error": "try later"}</code> in the body when something goes wrong. Their mobile app retries forever on bad input, a CDN caches error pages as if they were real content, and the monitoring dashboard shows a 100% success rate during an outage.</p>`,
 q:`What should the status codes have been, and why do clients, caches and monitoring care so much?`,
 a:`Codes like 404, 422, 429 and 503 tell every party what happened and what to do next: fix the request, wait and retry, or look elsewhere. You'll learn the codes you must know in each family, how they drive retries, caching and redirects, and the headers that go with them.`},
obj:["Name the common status codes in each family (2xx, 3xx, 4xx, 5xx) and when to use each","Choose codes that tell clients what to do: retry with backoff (429, 503), fix the request (400, 422), authenticate (401), stop (403)","Use the headers that go with codes: Location (201, 3xx), Retry-After (429, 503), Allow (405), ETag and If-Match (304, 412)"],
lvn:["One number answers","The codes you must know","Codes in practice"],
pit:["Returning 200 with an error in the body: clients, caches, proxies and monitoring all trust the status code.","Mixing up 401 and 403: 401 means unauthenticated (send credentials), 403 means authenticated but forbidden (don't retry).","Using 302 for a permanent move: browsers and search engines only cache and transfer ranking for 301/308.","Treating every 5xx the same: 502/504 point at a proxy's upstream, 503 is deliberate overload or maintenance, 500 is a bug."],
mcq:[["A client creates an order with POST and it succeeds. What's the best response?",["200 OK with no body","201 Created with a Location header pointing to the new order","204 No Content"],1,"201 says something new exists and Location tells the client where. 202 Accepted would be right if the order is only queued for processing; 204 suits successful requests that return nothing, such as many DELETEs."],
 ["A user is logged in but tries to open another user's invoice. Which code?",["401 Unauthorized","403 Forbidden (or 404 to hide that it exists)","400 Bad Request"],1,"The server knows who they are, so 401 (\"authenticate first\") is wrong. 403 says no; many APIs return 404 instead so as not to reveal that the invoice exists."],
 ["Which response tells a well-behaved client to slow down and when to come back?",["500 with an error message","429 Too Many Requests with a Retry-After header","400 Bad Request"],1,"429 means the request was fine but the client is over its rate limit; Retry-After says how many seconds (or until what date) to wait. 503 with Retry-After plays the same role for overload or maintenance."],
 {k:"out",q:"Map codes to the client's next move. What does this print?",code:R`def action(code):
    if code in (429, 503):
        return "wait"
    if code in (301, 302, 303, 307, 308):
        return "follow"
    if code == 304:
        return "use cache"
    if 200 <= code < 300:
        return "done"
    if 400 <= code < 500:
        return "fix request"
    return "report"
print([action(c) for c in (201, 304, 308, 422, 429, 500)])`,a:"['done', 'use cache', 'follow', 'fix request', 'wait', 'report']",why:"304 is technically a 3xx but means \"your cached copy is still good\", not a redirect. 429 is a 4xx yet retryable after waiting, which is why it's checked before the generic 4xx rule."},
 {k:"out",q:"Redirects and methods. What does this print?",code:R`def after_redirect(code, method):
    if code == 303:
        return "GET"
    if code in (301, 302) and method == "POST":
        return "GET"        # what browsers actually do
    return method           # 307 and 308 keep the method and body
print([after_redirect(c, "POST") for c in (301, 302, 303, 307, 308)])`,a:"['GET', 'GET', 'GET', 'POST', 'POST']",why:"Historically browsers turned a redirected POST into a GET, dropping the body. 303 makes that explicit (\"go GET the result\", the post-redirect-get pattern), and 307/308 were added so APIs can redirect a POST without losing it."},
 {k:"val",q:"Optimistic concurrency: two editors loaded version 3 of a document. Editor A saves first. What does editor B's save return (value of <code>result</code>)?",code:R`doc = {"version": 3, "text": "draft"}
def save(text, if_match):
    if if_match != doc["version"]:
        return 412
    doc["text"], doc["version"] = text, doc["version"] + 1
    return 200
a = save("A's edit", 3)
result = save("B's edit", 3)`,a:"412",ev:"result",why:"412 Precondition Failed says the If-Match version is no longer current, so B must reload and merge instead of silently overwriting A's edit (the lost update problem). ETags carry the version in real APIs."},
 {k:"pick",q:"During an outage the dashboard shows 100% success. Which line causes that?",code:R`try:
    data = load_orders(user)
    return jsonify(data), 200
except DatabaseDown:
    return jsonify({"error": "try later"}), 200`,o:["line 2","line 3","line 4","line 5"],a:3,why:"Line 5 reports a failure with 200, so monitoring, retries and caches all see success (a CDN may even cache the error). Return 503 with Retry-After: clients back off, alerts fire, caches don't store it."}],
sum:`<p>The status code is the server's one-number answer, and every party acts on it. <b>2xx</b> success: 200 OK, 201 Created (with Location), 202 Accepted (queued), 204 No Content. <b>3xx</b> redirection: 301/308 permanent and 302/307 temporary (307/308 keep the method), 303 See Other (go GET this), 304 Not Modified (use your cache). <b>4xx</b> client errors: 400 malformed, 401 unauthenticated, 403 forbidden, 404 not found, 405 method not allowed (with Allow), 409 conflict, 412 precondition failed, 422 invalid content, 429 too many requests (with Retry-After).</p><p><b>5xx</b> server errors: 500 a bug, 502 bad gateway and 504 gateway timeout (a proxy's upstream failed or was slow), 503 unavailable (overload or maintenance, with Retry-After). Good codes make clients behave: retry 429/503 (and idempotent 502/504) with backoff, fix 4xx requests instead of retrying, follow redirects with the right method. They also keep caches from storing errors and make monitoring tell the truth.</p>`,
gl:[["201 Created","A new resource was created; Location gives its URL."],["304 Not Modified","The client's cached copy (by ETag or date) is still valid."],["308 Permanent Redirect","Moved permanently, keeping the method and body."],["401 Unauthorized","Authentication is missing or invalid."],["403 Forbidden","Authenticated, but not allowed to do this."],["429 Too Many Requests","Rate limited; Retry-After says when to try again."],["502 Bad Gateway","A proxy got an invalid response (or none) from its upstream."],["503 Service Unavailable","The server is overloaded or in maintenance; try later."]],
q:[{q:"When should an API return 404 instead of 403?",a:`<p>Return 404 when merely confirming that a resource exists would leak information: another tenant's invoice, a private repository, an admin endpoint. The client is told nothing beyond \"not here for you\", and attackers can't enumerate valid IDs. Return 403 when the resource's existence isn't secret and the user benefits from knowing it's a permission problem (for example a document shared with read-only access when they try to edit).</p>`}],
exr:"xf31",
vbest:{y:"qmpUfWN7hh4",t:"HTTP Status Codes Explained In 5 Minutes",c:"ByteByteGo",m:"5:07"},
vmore:[["What Is REST API? Examples And How To Use It (ByteByteGo, video)","https://www.youtube.com/watch?v=-mN3VyJuCjM","where status codes fit in REST design"],["Good APIs Vs Bad APIs: 7 Tips for API Design (ByteByteGo, video)","https://www.youtube.com/watch?v=_gQaygjm_hg","idempotency, versioning and errors done right"]]});

MORE({id:"net.troubleshoot",
hook:{s:`<p>A message arrives: "the site is down". From your laptop it loads fine. A colleague in another office gets a timeout, a customer sees a certificate warning, and the monitoring shows 502 errors from the load balancer. Four symptoms, maybe one cause, maybe four.</p>`,
 q:`Where do you start, and how do you find which layer is actually broken instead of guessing?`,
 a:`Work bottom-up and test one layer at a time: name resolution, reachability, the port, TLS, HTTP, then the server itself. You'll learn the method and the tools for each layer (dig, ping, traceroute and mtr, nc, openssl s_client, curl -v, ss, tcpdump), and how to read the classic symptoms.`},
obj:["Apply a bottom-up method: DNS, route, port, TLS, HTTP, application, changing one thing at a time","Use the right tool for each layer and interpret its output (dig, ping, mtr, nc, openssl s_client, curl -v and -w, ss, tcpdump)","Recognise classic symptoms: refused versus timeout, bound to localhost, MTU black holes, expired certificates, 502/504 from proxies"],
lvn:["Is it plugged in?","Layer by layer","Reading the symptoms"],
pit:["Concluding a host is down because ping fails: many networks block ICMP; test the actual port with nc or curl.","Changing several things at once: you won't know which fixed it (or which broke something else).","Testing from the wrong place: a problem seen by some users may depend on their DNS resolver, region, network or IPv6 versus IPv4.","Forgetting caches: DNS TTLs, browser caches and CDN caches can make a fix look like it didn't work, or a breakage look fixed."],
mcq:[["<code>nc -vz api.example.com 443</code> says \"Connection refused\". What does that tell you?",["The firewall silently dropped the packet","The host is reachable and answered with RST: nothing is listening on that port (or a firewall actively rejected it)","DNS failed"],1,"A refusal is an answer, so routing and the host are fine. Check that the service is running and listening on that port and address (ss -tlnp). A timeout instead would point at a firewall drop, a wrong address or a routing problem."],
 ["An app in a container works with curl inside the container, but not from the host. <code>ss -tlnp</code> inside shows <code>127.0.0.1:8000</code>. Why?",["The container has no network","The app is bound to the container's loopback interface, which outside traffic never reaches; bind to 0.0.0.0","Port 8000 is reserved"],1,"Each container has its own network namespace and loopback. Traffic arriving through the published port comes in on the container's external interface, where nothing listens. Many dev servers default to 127.0.0.1."],
 ["Small API responses work over the VPN, but large downloads hang forever. What's the likely cause?",["The server is slow","An MTU problem: full-size packets don't fit the tunnel and the ICMP \"fragmentation needed\" messages are blocked (a black hole)","DNS caching"],1,"Small packets fit under the tunnel's lower MTU, large ones are dropped silently. Fixes: allow ICMP type 3 code 4, lower the MTU, or clamp TCP MSS on the tunnel. <code>ping -M do -s 1472</code> finds the largest size that passes."],
 {k:"out",q:"Bottom-up checks. What does this print?",code:R`checks = [("dns", True), ("route", True), ("port", False), ("tls", False), ("http", False)]
first_bad = next((name for name, ok in checks if not ok), "ok")
print(first_bad, [n for n, ok in checks if not ok])`,a:"port ['port', 'tls', 'http']",why:"Three checks failed, but TLS and HTTP can't work if the TCP port can't be reached, so they're consequences, not causes. Fix the lowest failing layer first, then re-test the ones above it."},
 {k:"out",q:"Turning curl's cumulative timings into phases. What does this print?",code:R`t = {"dns": 0.004, "connect": 0.152, "tls": 0.301, "ttfb": 0.420, "total": 0.431}
marks = ["dns", "connect", "tls", "ttfb", "total"]
phases, prev = {}, 0.0
for m in marks:
    phases[m] = round((t[m] - prev) * 1000)
    prev = t[m]
print(phases)`,a:"{'dns': 4, 'connect': 148, 'tls': 149, 'ttfb': 119, 'total': 11}",why:"TCP connect and the TLS handshake each take about 150 ms, one round trip each, so the server is far away (or the path is slow); the server itself only needs about 120 ms. The fix is geography (a CDN, a closer region) or connection reuse, not faster code."},
 {k:"val",q:"<code>ss -tln</code> on a server prints these lines. Which ports are reachable from other machines (value of <code>public</code>)?",code:R`lines = ["LISTEN 0 128 127.0.0.1:5432 0.0.0.0:*",
         "LISTEN 0 511 0.0.0.0:443 0.0.0.0:*",
         "LISTEN 0 128 [::]:22 [::]:*",
         "LISTEN 0 64 [::1]:6379 [::]:*"]
public = []
for line in lines:
    addr, _, port = line.split()[3].rpartition(":")
    if addr not in ("127.0.0.1", "[::1]"):
        public.append(int(port))`,a:"[443, 22]",ev:"public",why:"0.0.0.0 and [::] mean every interface; 127.0.0.1 and [::1] are loopback only, here PostgreSQL and Redis, which is the safe default for them. rpartition splits at the last colon, so IPv6 addresses don't confuse the parsing. Firewalls can still block the public ones."},
 {k:"pick",q:"An engineer \"fixes\" a slow site by changing four things at once. It's fast now, but nobody knows why, and the next week login breaks. Which step broke the method?",code:R`increase_server_memory()
switch_dns_provider()
disable_tls_session_tickets()
enable_cdn_caching_for_all_paths()`,o:["line 1","line 2","line 3","line 4"],a:3,why:"Caching all paths at the CDN (line 4) probably sped things up and also cached personalised responses such as login pages, breaking login. Changing one thing at a time and measuring after each would have shown which change helped and which hurt."}],
sum:`<p>Troubleshoot <b>bottom-up</b>, one layer at a time, from where the problem is seen. <b>DNS</b>: <code>dig name</code> (right address? NXDOMAIN? stale TTL?). <b>Reachability</b>: <code>ping</code> (ICMP may be blocked) and <code>traceroute</code>/<code>mtr</code> (where do packets stop or latency jump?). <b>Port</b>: <code>nc -vz host port</code>: <b>refused</b> means the host answered and nothing listens; a <b>timeout</b> means packets are dropped (firewall, security group, wrong address, routing). <b>TLS</b>: <code>openssl s_client -connect host:443 -servername host</code> (expired, wrong name, missing intermediate). <b>HTTP</b>: <code>curl -v</code> for status and headers, <code>curl -w</code> for timing per phase.</p><p>On the server: <code>ss -tlnp</code> (listening, and on 0.0.0.0 or only 127.0.0.1?), firewall rules, logs, resource limits; <code>tcpdump</code> or Wireshark when nothing else explains it. Classic culprits: services bound to localhost in containers, security groups, expired certificates, MTU black holes on VPNs, DNS caching, and 502/504 errors that point at a proxy's upstream. Change one thing at a time and re-test.</p>`,
gl:[["dig","A DNS lookup tool showing the records and which server answered."],["traceroute / mtr","Tools that reveal the routers on a path using increasing TTLs; mtr adds live loss and latency."],["nc (netcat)","A tool to open raw TCP/UDP connections, e.g. to test if a port is reachable."],["openssl s_client","A TLS client for inspecting certificates and handshakes."],["curl -v","Shows the full HTTP exchange, including TLS and headers."],["ss","Linux tool listing sockets: listening ports, connections and owning processes."],["tcpdump","A packet capture tool for seeing exactly what's on the wire."],["MTU black hole","Large packets silently dropped because ICMP \"fragmentation needed\" is blocked."]],
q:[{q:"A service can't connect to its database since this morning. Walk through how you'd find out why.",a:`<p>Read the exact error first: \"name not known\" (DNS), \"connection refused\" (reached the host, nothing listening), \"timeout\" (dropped on the way), or an authentication/TLS error (reached the database). From the service's own host or container: <code>dig db-host</code> to check the address (did a failover change it? is a stale record cached?), <code>nc -vz db-host 5432</code> to test the port, then the database side: is it running, listening on the right interface (<code>ss -tlnp</code>), are connection limits exhausted, did a security group or firewall change? Check what changed this morning: deploys, credential rotation, certificate expiry, infrastructure changes.</p>`}],
exr:"xf32",
vbest:{y:"dovuPm3dGhc",t:"Network Troubleshooting Methodology - CompTIA Network+ N10-009 - 5.1",c:"Professor Messer",m:"8:04"},
vmore:[["Command Line Tools - CompTIA Network+ N10-009 - 5.5 (Professor Messer, video)","https://www.youtube.com/watch?v=iYojIK1173k","ping, traceroute, dig, nslookup, netstat and friends"],["Troubleshooting Networks - CompTIA A+ 220-1201 - 5.5 (Professor Messer, video)","https://www.youtube.com/watch?v=VBDS_kOHhVk","common symptoms and what usually causes them"]]});
}
