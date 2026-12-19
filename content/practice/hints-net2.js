// Networking, part 2 (NAT, routing, proxies, status codes, troubleshooting): exercises, new ladder
// problems and 3-level hints for the older problems. Part 1 is hints-net.js.
{
// ---------- net.nat ----------
P({id:"xf28",tp:"net",c:"net.nat",t:"Fix the NAT: mappings, timeouts and filtering",d:"E",pr:1,kind:"bug",
p:`A home router's NAT. <code>out(t, ip, port, remote)</code> handles an outgoing packet from a private <code>(ip, port)</code> to <code>remote</code>: it reuses the pair's public port if the mapping exists and has seen traffic within <code>timeout</code> seconds, otherwise it allocates the next public port (40000, 40001…) and records the mapping both ways; either way it refreshes the mapping's last-seen time and remembers the remote. <code>inbound(t, pub, remote)</code> lets a reply through to the private pair only if the mapping is alive <b>and</b> the private side has sent to that remote before (an address-restricted NAT), refreshing it; otherwise <code>"drop"</code>. <code>run</code> in the tests replays operations. The code has three bugs. Find and fix them.`,
sig:"Nat(timeout) with out(t, ip, port, remote), inbound(t, pub, remote)",
st:R`class Nat:
    def __init__(self, timeout, start=40000):
        self.timeout = timeout
        self.next = start
        self.by_private = {}
        self.by_public = {}

    def out(self, t, ip, port, remote):
        key = (ip, port)
        pub = self.by_private.get(key)
        if pub is None or t - self.by_public[pub][1] >= self.timeout:
            pub = self.next
            self.next += 1
            self.by_public[pub] = [key, t, set()]
        entry = self.by_public[pub]
        entry[2].add(remote)
        return pub

    def inbound(self, t, pub, remote):
        entry = self.by_public.get(pub)
        if entry is None or t - entry[1] >= self.timeout:
            return "drop"
        entry[1] = t
        return entry[0]`,
setup:R`A = "192.168.1.5"

def run(timeout, ops):
    n = Nat(timeout)
    out = []
    for op in ops:
        if op[0] == "out":
            out.append(n.out(*op[1:]))
        else:
            out.append(n.inbound(*op[1:]))
    return out`,
T:[["run(60, [('out', 0, A, 5000, '8.8.8.8'), ('out', 1, A, 5000, '8.8.8.8'), ('out', 2, '192.168.1.9', 5000, '8.8.8.8')])","[40000, 40000, 40001]"],["run(60, [('out', 0, A, 5000, '8.8.8.8'), ('in', 5, 40000, '8.8.8.8')])","[40000, ('192.168.1.5', 5000)]"],["run(60, [('out', 0, A, 5000, '8.8.8.8'), ('in', 5, 40000, '6.6.6.6'), ('in', 6, 40001, '8.8.8.8')])","[40000, 'drop', 'drop']"],["run(60, [('out', 0, A, 5000, '8.8.8.8'), ('in', 60, 40000, '8.8.8.8')])","[40000, 'drop']"],["run(60, [('out', 0, A, 5000, '8.8.8.8'), ('out', 50, A, 5000, '8.8.8.8'), ('in', 100, 40000, '8.8.8.8')])","[40000, 40000, ('192.168.1.5', 5000)]"],["run(60, [('out', 0, A, 5000, '8.8.8.8'), ('out', 70, A, 5000, '1.1.1.1')])","[40000, 40001]"]],
h:["A new mapping must be findable from both sides.","Does outgoing traffic keep a mapping alive?","Who is allowed to send replies in?"],
hz:["NAT rewrites a private (address, port) to the router's public address and a public port, and keeps the mapping both ways so replies can be translated back. Mappings expire when idle, and most home NATs only accept packets from hosts the inside has contacted.","When a new mapping is made, both dicts need an entry. Every outgoing packet must refresh the mapping's last-seen time. The inbound check must also require that the remote is in the mapping's set of contacted hosts.","Add <code>self.by_private[key] = pub</code> when allocating, add <code>entry[1] = t</code> in <code>out</code>, and add <code>or remote not in entry[2]</code> to the inbound condition."],
sol:R`class Nat:
    def __init__(self, timeout, start=40000):
        self.timeout = timeout
        self.next = start
        self.by_private = {}
        self.by_public = {}

    def out(self, t, ip, port, remote):
        key = (ip, port)
        pub = self.by_private.get(key)
        if pub is None or t - self.by_public[pub][1] >= self.timeout:
            pub = self.next
            self.next += 1
            self.by_private[key] = pub
            self.by_public[pub] = [key, t, set()]
        entry = self.by_public[pub]
        entry[1] = t
        entry[2].add(remote)
        return pub

    def inbound(self, t, pub, remote):
        entry = self.by_public.get(pub)
        if entry is None or t - entry[1] >= self.timeout or remote not in entry[2]:
            return "drop"
        entry[1] = t
        return entry[0]`,
why:`The timeout test explains a common production puzzle: a long-idle TCP connection through a NAT or cloud NAT gateway silently dies because the mapping expired, and the next packet is dropped. TCP keepalives shorter than the NAT's idle timeout prevent it.`,
w:["Map ports one way only, and accept replies from anyone.","Two dicts kept in step, refreshed on traffic, and a per-mapping set of allowed remotes.",["new mapping: record in both dicts","refresh last-seen on every outgoing packet","inbound: alive and remote contacted before","expired mapping → new public port"],"Forgetting to refresh on outgoing traffic, so busy connections expire as if idle."]});

P({id:"nf41",tp:"net",c:"net.nat",t:"Hole punching: when can two peers behind NAT connect?",d:"H",pr:2,
p:`Model two NATs. A NAT kind is <code>"public"</code> (no NAT) or <code>(mapping, filtering)</code>: mapping <code>"eim"</code> gives a private address one public port whatever the destination, <code>"dependent"</code> (a symmetric NAT) gives a new port per destination; filtering <code>"none"</code> accepts anything on a mapped port, <code>"addr"</code> only sources whose IP was sent to from that port, <code>"port"</code> only the exact (IP, port) sent to. Ports are allocated upward from 40000 on NAT A (public IP 203.0.113.10) and 50000 on NAT B (192.0.2.20). Peer A is at ("192.168.1.5", 5000), peer B at ("10.0.0.7", 6000); a public peer uses its NAT's IP with that port. Write <code>traverse(a, b)</code>: both peers first send to the STUN server <code>("198.51.100.1", 3478)</code> to learn their public addresses. Then round 1: A sends to B's public address; round 2: B sends to A's; round 3: A sends to B's again. Return <code>("direct", round)</code> for the first packet the receiving NAT accepts, or <code>("relay", None)</code> if none is accepted (a TURN relay is needed).`,
sig:"traverse(a, b)",st:R`def traverse(a, b):
    pass`,
setup:R`FULL = ("eim", "none")
REST = ("eim", "addr")
PORT = ("eim", "port")
SYM = ("dependent", "port")`,
cons:["a and b are \"public\" or one of the (mapping, filtering) pairs above"],
T:[["traverse('public', 'public')","('direct', 1)"],["[traverse('public', PORT), traverse(PORT, 'public')]","[('direct', 2), ('direct', 1)]"],["traverse(PORT, PORT)","('direct', 2)"],["traverse(FULL, SYM)","('direct', 2)"],["[traverse(SYM, REST), traverse(REST, SYM)]","[('direct', 3), ('direct', 2)]"],["[traverse(SYM, PORT), traverse(PORT, SYM)]","[('relay', None), ('relay', None)]"],["traverse(SYM, SYM)","('relay', None)"]],
h:["Write a small NAT class with send(private, dest) → public address and accept(public_addr, source) → bool."],
hz:["Peers behind NAT can't be reached until their own NAT has a mapping and permission for the other side. Hole punching makes both send to each other's STUN-discovered address so each NAT opens a path. It fails when a symmetric NAT uses a different port for the peer than the one STUN saw, and the other NAT filters on exact ports.","Model each NAT with a dict of mappings (key: private address, plus the destination for dependent mapping) and, per public port, the set of destinations sent to. <code>send</code> returns the public source address; <code>accept</code> checks filtering against that set. Then replay STUN and the three rounds in order and test each delivery.","<code>send</code>: public kind returns the private address; else <code>key = (priv, None if mapping == \"eim\" else dest)</code>, allocate on first use, add <code>dest</code> to <code>sent[port]</code>. <code>accept</code>: public → True; port never used → False; \"none\" → True; \"addr\" → any sent IP equals the source IP; \"port\" → source in sent. Rounds: <code>src = sender.send(priv, target)</code>; if <code>receiver.accept(target, src)</code> return direct."],
sol:R`STUN = ("198.51.100.1", 3478)

class Box:
    def __init__(self, kind, public_ip, start):
        self.kind = kind
        self.ip = public_ip
        self.next = start
        self.maps = {}
        self.sent = {}

    def send(self, priv, dest):
        if self.kind == "public":
            return priv
        mapping = self.kind[0]
        key = (priv, None if mapping == "eim" else dest)
        if key not in self.maps:
            self.maps[key] = self.next
            self.next += 1
        port = self.maps[key]
        self.sent.setdefault(port, set()).add(dest)
        return (self.ip, port)

    def accept(self, addr, src):
        if self.kind == "public":
            return True
        port = addr[1]
        if port not in self.sent:
            return False
        filtering = self.kind[1]
        if filtering == "none":
            return True
        if filtering == "addr":
            return any(d[0] == src[0] for d in self.sent[port])
        return src in self.sent[port]

def traverse(a, b):
    na = Box(a, "203.0.113.10", 40000)
    nb = Box(b, "192.0.2.20", 50000)
    pa = ("203.0.113.10", 5000) if a == "public" else ("192.168.1.5", 5000)
    pb = ("192.0.2.20", 6000) if b == "public" else ("10.0.0.7", 6000)
    pub_a = na.send(pa, STUN)
    pub_b = nb.send(pb, STUN)
    plan = [(na, pa, nb, pub_b), (nb, pb, na, pub_a), (na, pa, nb, pub_b)]
    for rnd, (sender, priv, receiver, target) in enumerate(plan, 1):
        src = sender.send(priv, target)
        if receiver.accept(target, src):
            return "direct", rnd
    return "relay", None`,
why:`The results reproduce the classic NAT traversal table: cone NATs connect in round 2 (A's first packet opens A's NAT, so B's reply gets in), a symmetric NAT still works against an address-restricted one, and symmetric against port-restricted or symmetric needs a relay. WebRTC's ICE tries exactly this, then falls back to TURN; that's why video-call providers pay for relay servers.`,
w:["Assume any two NATs can connect if both send at once.","Simulate mappings and filters exactly; the STUN-observed port only helps if the NAT reuses it.",["STUN first: each learns its public address","eim: one port per private address; dependent: one per destination","filters: none / same IP / same IP and port","rounds A→B, B→A, A→B; first accepted wins"],"Giving a symmetric NAT the same port for the peer as for STUN, which makes every case look direct."]});

// ---------- net.routing ----------
P({id:"xf29",tp:"net",c:"net.routing",t:"Forward a packet hop by hop (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Each router has a table of <code>(cidr, next_hop)</code> routes; <code>"local"</code> means the network is directly attached, so the packet is delivered. <code>matches(cidr, ip)</code> tests a prefix, <code>lookup(table, ip)</code> returns the next hop of the <b>longest</b> matching prefix (or <code>None</code>), and <code>path(routers, start, dst, ttl=64)</code> follows the lookups from router to router and returns the routers visited, ending with <code>"unreachable"</code> if a router has no route, or <code>"ttl exceeded"</code> if the TTL (decremented on every forward) reaches 0, as in a routing loop. Fill the blanks.`,
sig:"matches(cidr, ip) / lookup(table, ip) / path(routers, start, dst, ttl=64)",
st:R`def to_int(ip):
    v = 0
    for part in ip.split("."):
        v = v * 256 + int(part)
    return v

def matches(cidr, ip):
    net, n = cidr.split("/")
    mask = (0xFFFFFFFF << (32 - int(n))) & 0xFFFFFFFF
    return to_int(ip) & mask == to_int(net) & ___

def lookup(table, ip):
    best = None
    for cidr, hop in table:
        n = int(cidr.split("/")[1])
        if matches(cidr, ip) and (best is None or n ___ best[0]):
            best = (n, hop)
    return best[1] if best else None

def path(routers, start, dst, ttl=64):
    hops, here = [start], start
    while True:
        hop = lookup(routers[here], dst)
        if hop is None:
            return hops + ["unreachable"]
        if hop == ___:
            return hops
        ttl -= 1
        if ttl == 0:
            return hops + ["ttl exceeded"]
        here = hop
        hops.append(___)`,
setup:R`NET = {"home": [("192.168.1.0/24", "local"), ("0.0.0.0/0", "isp")],
       "isp": [("192.168.1.0/24", "home"), ("10.0.0.0/8", "core"), ("0.0.0.0/0", "transit")],
       "core": [("10.1.0.0/16", "dc1"), ("10.0.0.0/8", "isp"), ("0.0.0.0/0", "isp")],
       "dc1": [("10.1.2.0/24", "local"), ("0.0.0.0/0", "core")],
       "transit": [("203.0.113.0/24", "local"), ("10.9.0.0/16", "isp")]}`,
T:[["lookup(NET['core'], '10.1.200.1')","'dc1'"],["path(NET, 'home', '10.1.2.3')","['home', 'isp', 'core', 'dc1']"],["path(NET, 'home', '192.168.1.7')","['home']"],["path(NET, 'dc1', '203.0.113.5')","['dc1', 'core', 'isp', 'transit']"],["path(NET, 'home', '10.9.9.9', ttl=5)","['home', 'isp', 'core', 'isp', 'core', 'ttl exceeded']"],["path(NET, 'transit', '8.8.8.8')","['transit', 'unreachable']"]],
h:["Mask both sides.","Longer prefix wins.","Which hop name means delivered?"],
hz:["Each router only decides the next hop, by longest-prefix match on the destination. Delivery happens at the router whose table says the network is attached. The TTL stops packets caught in a loop, like the isp ↔ core loop for 10.9.0.0/16 here.","<code>matches</code> compares the masked destination with the masked network. <code>lookup</code> replaces the best route only with a strictly longer prefix. <code>path</code> stops when the next hop is the attached marker, otherwise moves to the next router and records it.","Blanks: <code>mask</code>, <code>&gt;</code>, <code>\"local\"</code>, <code>here</code>."],
sol:R`def to_int(ip):
    v = 0
    for part in ip.split("."):
        v = v * 256 + int(part)
    return v

def matches(cidr, ip):
    net, n = cidr.split("/")
    mask = (0xFFFFFFFF << (32 - int(n))) & 0xFFFFFFFF
    return to_int(ip) & mask == to_int(net) & mask

def lookup(table, ip):
    best = None
    for cidr, hop in table:
        n = int(cidr.split("/")[1])
        if matches(cidr, ip) and (best is None or n > best[0]):
            best = (n, hop)
    return best[1] if best else None

def path(routers, start, dst, ttl=64):
    hops, here = [start], start
    while True:
        hop = lookup(routers[here], dst)
        if hop is None:
            return hops + ["unreachable"]
        if hop == "local":
            return hops
        ttl -= 1
        if ttl == 0:
            return hops + ["ttl exceeded"]
        here = hop
        hops.append(here)`,
why:`The 10.9.9.9 case is a real-world bug pattern: the ISP sends 10/8 to core, core's default route points back at the ISP, and the packet ping-pongs until its TTL runs out. traceroute shows it as the same two routers repeating. The transit router has no default route, so 8.8.8.8 is unreachable there (it would send ICMP "destination unreachable").`,
w:["Use the first matching route.","Longest prefix per router, hop by hop, with the TTL as the loop breaker.",["mask both addresses","replace best only with a longer prefix","\"local\" → delivered","decrement TTL on each forward; 0 → ttl exceeded"],"Taking the first match, so the default route 0.0.0.0/0 swallows everything."]});

P({id:"nf42",tp:"net",c:"net.routing",t:"Link-state routing: build a forwarding table with Dijkstra",d:"H",pr:2,
p:`In OSPF every router knows the whole topology and computes shortest paths itself. <code>links</code> is a list of <code>(a, b, cost)</code> undirected links with positive costs. Write <code>next_hops(links, src)</code> returning a dict, sorted by destination, mapping every other reachable router to <code>(cost, first_hop)</code>: the cheapest path cost and the neighbour of <code>src</code> the packet goes to first. When several cheapest paths exist, choose the one with the alphabetically smallest first hop.`,
sig:"next_hops(links, src)",st:R`def next_hops(links, src):
    pass`,
setup:R`L = [("A", "B", 1), ("B", "C", 1), ("A", "C", 5), ("C", "D", 1), ("A", "E", 2), ("E", "D", 1)]`,
cons:["0 ≤ len(links) ≤ 10⁴","1 ≤ cost ≤ 10⁶"],
T:[["next_hops(L, 'A')","{'B': (1, 'B'), 'C': (2, 'B'), 'D': (3, 'B'), 'E': (2, 'E')}"],["next_hops(L, 'D')","{'A': (3, 'C'), 'B': (2, 'C'), 'C': (1, 'C'), 'E': (1, 'E')}"],["next_hops([('A', 'B', 1), ('A', 'C', 1), ('B', 'D', 1), ('C', 'D', 1)], 'A')","{'B': (1, 'B'), 'C': (1, 'C'), 'D': (2, 'B')}"],["next_hops([('A', 'B', 1), ('C', 'D', 1)], 'A')","{'B': (1, 'B')}"],["next_hops([('A', 'B', 1)], 'Z')","{}"]],
h:["Run Dijkstra on (cost, first_hop) pairs instead of plain costs."],
hz:["A router's forwarding table doesn't store whole paths, only the first hop towards each destination. Dijkstra finds the cheapest paths; carrying the first hop along each path gives the table directly.","Build an adjacency list for both directions. Use a heap of <code>(cost, first_hop, node)</code>. When relaxing an edge out of <code>src</code>, the first hop is the neighbour itself; otherwise it's inherited. Compare candidates as tuples <code>(cost, first_hop)</code> so ties go to the smaller first hop.","<code>best = {src: (0, None)}</code>, <code>heap = [(0, \"\", src)]</code>; pop, skip finished nodes; for each neighbour <code>nd = d + c</code>, <code>nf = nb if node == src else first</code>; if better, store and push. Return <code>{n: v for n, v in sorted(best.items()) if n != src}</code>."],
sol:R`import heapq

def next_hops(links, src):
    graph = {}
    for a, b, c in links:
        graph.setdefault(a, []).append((b, c))
        graph.setdefault(b, []).append((a, c))
    best = {src: (0, None)}
    heap = [(0, "", src)]
    done = set()
    while heap:
        d, first, node = heapq.heappop(heap)
        if node in done:
            continue
        done.add(node)
        for nb, c in graph.get(node, []):
            nd = d + c
            nf = nb if node == src else first
            if nb not in best or (nd, nf) < best[nb]:
                best[nb] = (nd, nf)
                heapq.heappush(heap, (nd, nf, nb))
    return {n: v for n, v in sorted(best.items()) if n != src}`,
why:`From A, C is cheaper through B (cost 2) than over the direct link (5): routing follows cost, not hop count. D has two equal paths (via B or E); real routers would often use both (equal-cost multipath), here the tie rule keeps the answer deterministic. Unreachable routers simply don't appear.`,
w:["Use BFS hop counts, or store the last hop instead of the first.","Dijkstra over (cost, first hop) tuples.",["adjacency list both ways","heap of (cost, first_hop, node)","first hop = neighbour when leaving src, else inherited","compare (cost, first_hop) for ties"],"Recording the previous node instead of the first hop, which is what a routing table actually needs."]});

// ---------- net.proxy ----------
P({id:"xf30",tp:"net",c:"net.proxy",t:"Fix the reverse proxy",d:"E",pr:1,kind:"bug",
p:`A tiny reverse proxy. <code>pick()</code> chooses backends round-robin, skipping any in <code>down</code>, and returns <code>None</code> if all are down. <code>handle(client_ip, headers)</code> returns <code>(200, backend, forwarded_headers)</code>, or <code>(503, None, None)</code> with no healthy backend. The forwarded headers are a <b>copy</b> of the client's (the caller's dict must not change) with the client IP <b>appended</b> to <code>X-Forwarded-For</code> (<code>"a, b"</code>; just the IP if there was none) and <code>X-Forwarded-Proto: https</code>. The code has three bugs. Find and fix them.`,
sig:"Proxy(backends) with pick(), handle(client_ip, headers), down",
st:R`class Proxy:
    def __init__(self, backends):
        self.backends = list(backends)
        self.down = set()
        self.i = 0

    def pick(self):
        for _ in range(len(self.backends)):
            b = self.backends[self.i % len(self.backends)]
            if b not in self.down:
                self.i += 1
                return b
        return None

    def handle(self, client_ip, headers):
        backend = self.pick()
        if backend is None:
            return 503, None, None
        out = headers
        out["X-Forwarded-For"] = client_ip
        out["X-Forwarded-Proto"] = "https"
        return 200, backend, out`,
T:[["(lambda p: [p.handle('1.1.1.1', {})[1] for _ in range(4)])(Proxy(['a', 'b', 'c']))","['a', 'b', 'c', 'a']"],["(lambda p: (p.down.add('b'), [p.handle('1.1.1.1', {})[1] for _ in range(4)])[1])(Proxy(['a', 'b', 'c']))","['a', 'c', 'a', 'c']"],["(lambda p: (p.down.update({'a', 'b'}), p.handle('1.1.1.1', {}))[1])(Proxy(['a', 'b']))","(503, None, None)"],["Proxy(['a']).handle('203.0.113.9', {'Host': 'x.com'})","(200, 'a', {'Host': 'x.com', 'X-Forwarded-For': '203.0.113.9', 'X-Forwarded-Proto': 'https'})"],["Proxy(['a']).handle('10.0.0.2', {'X-Forwarded-For': '203.0.113.9'})[2]['X-Forwarded-For']","'203.0.113.9, 10.0.0.2'"],["(lambda h: (Proxy(['a']).handle('10.0.0.2', h), h)[1])({'X-Forwarded-For': '203.0.113.9'})","{'X-Forwarded-For': '203.0.113.9'}"]],
h:["What happens to the index when a backend is down?","Assignment doesn't copy a dict.","Earlier proxies' entries must survive."],
hz:["A reverse proxy spreads requests over healthy backends and tells them who the real client is: each proxy appends the address it received the request from to X-Forwarded-For. It must not modify the request object it was given.","In <code>pick</code> the index only moves on success, so a down backend is checked again and again. In <code>handle</code>, <code>out = headers</code> is the same dict as the caller's, and assigning the client IP throws away the existing chain.","Move <code>self.i += 1</code> before the <code>if</code>, use <code>out = dict(headers)</code>, and set <code>out[\"X-Forwarded-For\"] = prior + \", \" + client_ip if prior else client_ip</code> with <code>prior = out.get(\"X-Forwarded-For\")</code>."],
sol:R`class Proxy:
    def __init__(self, backends):
        self.backends = list(backends)
        self.down = set()
        self.i = 0

    def pick(self):
        for _ in range(len(self.backends)):
            b = self.backends[self.i % len(self.backends)]
            self.i += 1
            if b not in self.down:
                return b
        return None

    def handle(self, client_ip, headers):
        backend = self.pick()
        if backend is None:
            return 503, None, None
        out = dict(headers)
        prior = out.get("X-Forwarded-For")
        out["X-Forwarded-For"] = prior + ", " + client_ip if prior else client_ip
        out["X-Forwarded-Proto"] = "https"
        return 200, backend, out`,
why:`Appending (not overwriting) keeps the full chain for the backend, which then trusts only the entries its own proxies added (the client_ip problem in this lesson's practice). X-Forwarded-Proto tells the app the client used HTTPS even though the proxy talks plain HTTP to it, so it doesn't redirect in a loop.`,
w:["Overwrite X-Forwarded-For and edit the request in place.","Round-robin that always advances, a copied header dict, and an appended chain.",["advance the index every time","skip down backends; none healthy → 503","copy headers","append the client IP to any existing XFF"],"Advancing only on success, so one down backend makes pick() return None for everyone."]});

P({id:"nf43",tp:"net",c:"net.proxy",t:"Strip hop-by-hop headers",d:"E",pr:1,
p:`Some headers describe only the connection between two neighbours, not the end-to-end message, and a proxy must remove them before forwarding: <code>Connection</code>, <code>Keep-Alive</code>, <code>Proxy-Authorization</code>, <code>Proxy-Authenticate</code>, <code>TE</code>, <code>Trailer</code>, <code>Transfer-Encoding</code>, <code>Upgrade</code>, plus any header <b>named in</b> the Connection header (a comma-separated list). Write <code>strip_hop(headers)</code> returning a new dict without them, keeping the others with their original names and order. Header names are case-insensitive.`,
sig:"strip_hop(headers)",st:R`def strip_hop(headers):
    pass`,
cons:["0 ≤ len(headers) ≤ 100"],
T:[["strip_hop({'Host': 'a.com', 'Connection': 'keep-alive', 'Keep-Alive': 'timeout=5', 'Accept': '*/*'})","{'Host': 'a.com', 'Accept': '*/*'}"],["strip_hop({'connection': 'close, X-Debug', 'X-Debug': '1', 'x-trace': '7', 'Proxy-Authorization': 'Basic abc'})","{'x-trace': '7'}"],["strip_hop({'Transfer-Encoding': 'chunked', 'TE': 'trailers', 'Upgrade': 'websocket', 'Content-Type': 'text/html'})","{'Content-Type': 'text/html'}"],["strip_hop({})","{}"]],
h:["Collect the extra names from the Connection header first."],
hz:["A proxy is two separate HTTP connections joined together. Headers about one hop (how that connection is framed, kept alive or upgraded, credentials for the proxy itself) must not leak onto the next hop.","Make a lowercase set of the fixed hop-by-hop names. Find the Connection header (any case) and add each comma-separated token, stripped and lowercased. Then keep every header whose lowercased name is in neither set.","<code>named = {x.strip().lower() for x in v.split(\",\") if x.strip()}</code> for the Connection value; return <code>{k: v for k, v in headers.items() if k.lower() not in HOP and k.lower() not in named}</code>."],
sol:R`HOP = {"connection", "keep-alive", "proxy-authorization", "proxy-authenticate",
       "te", "trailer", "transfer-encoding", "upgrade"}

def strip_hop(headers):
    named = set()
    for k, v in headers.items():
        if k.lower() == "connection":
            named |= {x.strip().lower() for x in v.split(",") if x.strip()}
    return {k: v for k, v in headers.items() if k.lower() not in HOP and k.lower() not in named}`,
why:`Forwarding Transfer-Encoding or a stale Connection header is how proxies and backends end up disagreeing about where a request ends, the basis of request smuggling. Forwarding Proxy-Authorization would leak the user's proxy credentials to every website.`,
w:["Forward every header unchanged.","Remove the fixed hop-by-hop set plus whatever Connection lists, case-insensitively.",["lowercase set of fixed names","add tokens listed in Connection","filter, keeping original names and order"],"Comparing names case-sensitively, so \"connection\" or \"te\" slip through."]});

P({id:"nf44",tp:"net",c:"net.proxy",t:"Least-connections balancing with one retry",d:"H",pr:2,
p:`A load balancer sends each request to the backend with the fewest active requests (ties: lowest index). Requests are <code>(t, duration, method)</code> in time order; a request is active on its backend from t until t + duration (it no longer counts at time t + duration). Backends in <code>failing</code> answer instantly with 502 and never become active. If the chosen backend fails, an idempotent request (GET, HEAD, PUT, DELETE, OPTIONS) is retried once on the next backend in the same least-connections order; other methods get 502 straight away. Write <code>balance(requests, n_backends, failing)</code> returning <code>(results, peak)</code>: each request's backend index or 502, and each backend's peak number of active requests.`,
sig:"balance(requests, n_backends, failing)",st:R`def balance(requests, n_backends, failing):
    pass`,
setup:R`R = [(0, 10, "GET"), (1, 10, "GET"), (2, 10, "POST"), (3, 1, "GET"), (5, 10, "GET"), (12, 1, "POST")]`,
cons:["0 ≤ len(requests) ≤ 10⁴","1 ≤ n_backends ≤ 100"],
T:[["balance(R, 3, set())","([0, 1, 2, 0, 0, 1], [2, 1, 1])"],["balance(R, 3, {0})","([1, 2, 502, 1, 1, 502], [0, 2, 1])"],["balance(R, 2, {1})","([0, 0, 502, 0, 0, 502], [3, 0])"],["balance([], 2, set())","([], [0, 0])"],["balance([(0, 5, 'GET')], 1, {0})","([502], [0])"]],
h:["Keep a list of end times per backend and drop the finished ones before each request."],
hz:["Least-connections sends work where there is the least of it, which adapts to slow backends better than round-robin. Its known weakness: a backend that fails instantly never holds connections, so it always looks the least loaded and keeps attracting traffic, as test 2 shows.","For each request, first remove end times ≤ t from every backend. Sort backend indexes by (active count, index). Try the first one, and for idempotent methods the second too; a failing backend is skipped as a 502; a healthy one gets the end time added and its peak updated.","<code>active[b] = [e for e in active[b] if e &gt; t]</code>; <code>order = sorted(range(n), key=lambda b: (len(active[b]), b))</code>; <code>tries = order[:2] if method in IDEM else order[:1]</code>; first non-failing try gets <code>active[b].append(t + dur)</code> and <code>peak[b] = max(peak[b], len(active[b]))</code>; else 502."],
sol:R`IDEM = {"GET", "HEAD", "PUT", "DELETE", "OPTIONS"}

def balance(requests, n_backends, failing):
    active = [[] for _ in range(n_backends)]
    peak = [0] * n_backends
    out = []
    for t, dur, method in requests:
        for b in range(n_backends):
            active[b] = [e for e in active[b] if e > t]
        order = sorted(range(n_backends), key=lambda b: (len(active[b]), b))
        tries = order[:2] if method in IDEM else order[:1]
        result = 502
        for b in tries:
            if b in failing:
                continue
            active[b].append(t + dur)
            peak[b] = max(peak[b], len(active[b]))
            result = b
            break
        out.append(result)
    return out, peak`,
why:`Every POST in test 2 hits the broken backend 0 because it's always "least loaded", and POSTs can't be retried safely. That's why balancers also run health checks that eject failing backends, and why retries are limited to idempotent requests: otherwise a timeout after a successful POST would repeat it.`,
w:["Round-robin, or retry every method.","Least active connections, expire finished requests first, one retry only for idempotent methods.",["drop end times ≤ t","order by (active, index)","try 1 backend, or 2 if idempotent","failing → skip; healthy → record end time and peak"],"Counting a failed attempt as an active connection, which hides the black-hole effect."]});

// ---------- net.httpcodes ----------
P({id:"xf31",tp:"net",c:"net.httpcodes",t:"Pick the right status codes (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A small REST API for <code>/items</code>. Requests without a user aren't authenticated. <code>POST /items</code> needs a body with a <code>name</code> (a well-formed request with invalid content) and answers 201 with a <code>Location</code>. A method the resource doesn't support gets an answer listing the allowed ones. Only an item's owner may delete it (204 on success). <code>PUT</code> needs an <code>If-Match</code> header equal to the item's version, else 412 Precondition Failed. Fill the blanks with the right status codes.`,
sig:"Api().handle(method, path, body=None, headers=None, user=None)",
st:R`class Api:
    def __init__(self):
        self.items = {}
        self.next_id = 1

    def handle(self, method, path, body=None, headers=None, user=None):
        headers = headers or {}
        if user is None:
            return ___, {"WWW-Authenticate": "Bearer"}
        parts = path.strip("/").split("/")
        if parts[0] != "items" or len(parts) > 2:
            return 404, {}
        if len(parts) == 1:
            if method == "POST":
                if not body or "name" not in body:
                    return ___, {}
                iid = self.next_id
                self.next_id += 1
                self.items[iid] = {"name": body["name"], "owner": user, "v": 1}
                return 201, {"Location": "/items/%d" % iid}
            if method == "GET":
                return 200, {}
            return ___, {"Allow": "GET, POST"}
        item = self.items.get(int(parts[1]))
        if item is None:
            return 404, {}
        if method == "DELETE":
            if item["owner"] != user:
                return ___, {}
            del self.items[int(parts[1])]
            return 204, {}
        if method == "PUT":
            if headers.get("If-Match") != str(item["v"]):
                return 412, {}
            item["name"] = body["name"]
            item["v"] += 1
            return 200, {"ETag": str(item["v"])}
        return 405, {"Allow": "DELETE, PUT"}`,
T:[["Api().handle('GET', '/items')","(401, {'WWW-Authenticate': 'Bearer'})"],["(lambda a: [a.handle('POST', '/items', {'name': 'pen'}, user='ann'), a.handle('POST', '/items', {}, user='ann')])(Api())","[(201, {'Location': '/items/1'}), (422, {})]"],["(lambda a: (a.handle('POST', '/items', {'name': 'pen'}, user='ann'), [a.handle('DELETE', '/items/1', user='bob'), a.handle('DELETE', '/items/1', user='ann'), a.handle('DELETE', '/items/1', user='ann')])[1])(Api())","[(403, {}), (204, {}), (404, {})]"],["(lambda a: (a.handle('POST', '/items', {'name': 'pen'}, user='ann'), [a.handle('PUT', '/items/1', {'name': 'ink'}, {'If-Match': '1'}, 'ann'), a.handle('PUT', '/items/1', {'name': 'cap'}, {'If-Match': '1'}, 'ann')])[1])(Api())","[(200, {'ETag': '2'}), (412, {})]"],["[Api().handle('PATCH', '/items', user='ann'), Api().handle('GET', '/users', user='ann')]","[(405, {'Allow': 'GET, POST'}), (404, {})]"]],
h:["Not authenticated: who are you?","Well-formed but semantically invalid.","Authenticated, but not allowed."],
hz:["Status codes tell the client what to do next: 401 means send credentials, 403 means don't bother retrying, 405 means use another method (and Allow lists which), 422 means fix the data, 412 means your copy is out of date.","The first blank is the code that goes with WWW-Authenticate. The second is for a valid JSON body missing a required field. The third is the unsupported-method code (it appears again at the bottom). The fourth is for a logged-in user who isn't the owner.","Blanks: <code>401</code>, <code>422</code>, <code>405</code>, <code>403</code>."],
sol:R`class Api:
    def __init__(self):
        self.items = {}
        self.next_id = 1

    def handle(self, method, path, body=None, headers=None, user=None):
        headers = headers or {}
        if user is None:
            return 401, {"WWW-Authenticate": "Bearer"}
        parts = path.strip("/").split("/")
        if parts[0] != "items" or len(parts) > 2:
            return 404, {}
        if len(parts) == 1:
            if method == "POST":
                if not body or "name" not in body:
                    return 422, {}
                iid = self.next_id
                self.next_id += 1
                self.items[iid] = {"name": body["name"], "owner": user, "v": 1}
                return 201, {"Location": "/items/%d" % iid}
            if method == "GET":
                return 200, {}
            return 405, {"Allow": "GET, POST"}
        item = self.items.get(int(parts[1]))
        if item is None:
            return 404, {}
        if method == "DELETE":
            if item["owner"] != user:
                return 403, {}
            del self.items[int(parts[1])]
            return 204, {}
        if method == "PUT":
            if headers.get("If-Match") != str(item["v"]):
                return 412, {}
            item["name"] = body["name"]
            item["v"] += 1
            return 200, {"ETag": str(item["v"])}
        return 405, {"Allow": "DELETE, PUT"}`,
why:`The second PUT with a stale If-Match shows optimistic concurrency: two editors loaded version 1, the first saved, so the second gets 412 instead of silently overwriting. Deleting twice gives 204 then 404, yet DELETE is still idempotent: the server's state is the same after both.`,
w:["Return 400 or 500 for every problem.","One precise code per situation, with the headers that go with it.",["401 + WWW-Authenticate","422 for invalid content (400 for malformed syntax)","405 + Allow","403 for not allowed; 412 for a failed If-Match"],"Using 403 for missing credentials or 401 for a logged-in user without permission."]});

P({id:"nf45",tp:"net",c:"net.httpcodes",t:"A client that follows redirects and retries politely",d:"H",pr:2,
p:`Write <code>call(responses, method="GET", max_attempts=4, base=1, cap=8)</code>, a client that receives scripted responses <code>(status, headers)</code> one per request it sends, and returns <code>{"status", "requests", "waited", "method"}</code>. <b>Redirects</b> (301, 302, 303, 307, 308) are followed: 303 always switches to GET, 301 and 302 switch a POST to GET (as browsers do), 307 and 308 keep the method; more than 5 redirects returns status <code>"too many redirects"</code>. <b>Retries</b>: 429 and 503 are retried for any method; 502 and 504 only for idempotent methods (GET, HEAD, PUT, DELETE, OPTIONS); at most <code>max_attempts</code> attempts in total, counting only non-redirect responses. Before retry number k, wait <code>Retry-After</code> seconds if the response has it, else min(cap, base × 2^(k−1)). Anything else is final. <code>requests</code> counts every request sent, redirects included.`,
sig:"call(responses, method=\"GET\", max_attempts=4, base=1, cap=8)",st:R`def call(responses, method="GET", max_attempts=4, base=1, cap=8):
    pass`,
cons:["responses has enough entries for the call to finish","1 ≤ max_attempts ≤ 20"],
T:[["call([(200, {})])","{'status': 200, 'requests': 1, 'waited': 0, 'method': 'GET'}"],["call([(503, {}), (503, {}), (200, {})])","{'status': 200, 'requests': 3, 'waited': 3, 'method': 'GET'}"],["call([(429, {'Retry-After': '30'}), (200, {})], 'POST')","{'status': 200, 'requests': 2, 'waited': 30, 'method': 'POST'}"],["call([(502, {}), (200, {})], 'POST')","{'status': 502, 'requests': 1, 'waited': 0, 'method': 'POST'}"],["call([(504, {})] * 6)","{'status': 504, 'requests': 4, 'waited': 7, 'method': 'GET'}"],["call([(503, {})] * 9, max_attempts=6)","{'status': 503, 'requests': 6, 'waited': 23, 'method': 'GET'}"],["[call([(302, {}), (201, {})], 'POST')['method'], call([(303, {}), (200, {})], 'PUT')['method']]","['GET', 'GET']"],["call([(307, {}), (503, {}), (201, {})], 'POST')","{'status': 201, 'requests': 3, 'waited': 1, 'method': 'POST'}"],["call([(301, {})] * 7)","{'status': 'too many redirects', 'requests': 6, 'waited': 0, 'method': 'GET'}"]],
h:["Loop over the responses; keep separate counters for requests, retries and redirects."],
hz:["Good clients treat status codes as instructions: 3xx says where to go (and whether the method survives), 429 and 503 say \"later\", 502 and 504 say \"maybe later, if repeating is safe\". Exponential backoff with a cap (and Retry-After when given) keeps retries from piling onto a struggling server.","Iterate over the scripted responses, counting each as a request. A redirect bumps the redirect counter, maybe changes the method, and continues. Otherwise decide if it's retryable; if not, or if this was the last allowed attempt, return. Else count a retry and add the wait.","Retryable: <code>status in (429, 503) or (status in (502, 504) and method in IDEMPOTENT)</code>. Final if <code>not retryable or retries + 1 &gt;= max_attempts</code>. Then <code>retries += 1</code>; wait <code>int(ra)</code> if <code>Retry-After</code> is present, else <code>min(cap, base * 2 ** (retries - 1))</code>."],
sol:R`IDEMPOTENT = {"GET", "HEAD", "PUT", "DELETE", "OPTIONS"}

def call(responses, method="GET", max_attempts=4, base=1, cap=8):
    requests = retries = redirects = waited = 0
    for status, headers in responses:
        requests += 1
        if status in (301, 302, 303, 307, 308):
            redirects += 1
            if redirects > 5:
                return {"status": "too many redirects", "requests": requests, "waited": waited, "method": method}
            if status == 303 or (status in (301, 302) and method == "POST"):
                method = "GET"
            continue
        retryable = status in (429, 503) or (status in (502, 504) and method in IDEMPOTENT)
        if not retryable or retries + 1 >= max_attempts:
            return {"status": status, "requests": requests, "waited": waited, "method": method}
        retries += 1
        ra = headers.get("Retry-After")
        waited += int(ra) if ra is not None else min(cap, base * 2 ** (retries - 1))`,
why:`The 307 test is why 307 and 308 exist: a 302 historically turned a POST into a GET and lost the body, so the newer codes promise to keep the method. The capped backoff (1, 2, 4, 8, 8 = 23 s) bounds the wait; real clients add random jitter so thousands of clients don't retry in lockstep.`,
w:["Retry everything immediately and ignore redirects.","Follow redirects with the right method rules; retry only retryable codes with capped exponential backoff.",["redirects: count, change method for 303 (and 301/302 on POST), continue","429/503 always retryable; 502/504 only idempotent","stop at max_attempts","wait Retry-After or min(cap, base·2^(k-1))"],"Counting redirects as attempts, or doubling the wait from the request count instead of the retry count."]});

// ---------- net.troubleshoot ----------
P({id:"xf32",tp:"net",c:"net.troubleshoot",t:"Fix the network diagnosis helpers",d:"E",pr:1,kind:"bug",
p:`<code>diagnose(r)</code> reads the results of checks run bottom-up (<code>dns</code>: the resolved IP or None; <code>tcp</code>: "ok", "refused" or "timeout"; <code>tls</code>: "ok", an error text, or absent for plain HTTP; <code>http</code>: a status code) and reports the first problem. A refused connection means the host answered with RST (up, but nothing listening); a timeout means no answer at all. 502 and 504 come from a proxy that couldn't get a good answer from its backend and must be reported as such, not as a generic server error. <code>listening(ss_lines, port)</code> reads <code>ss -tln</code> style lines (state, queues, local address, peer address) and says whether something listens on the port, and whether only on loopback (127.0.0.1 or [::1]), which makes it unreachable from outside (a classic container problem). The code has three bugs. Find and fix them.`,
sig:"diagnose(r) / listening(ss_lines, port)",
st:R`def diagnose(r):
    if r.get("dns") is None:
        return "dns: name does not resolve"
    if r["tcp"] == "timeout":
        return "tcp: refused (host up, nothing listening on the port)"
    if r["tcp"] == "refused":
        return "tcp: no answer (firewall drop, wrong address or host down)"
    if r.get("tls") not in (None, "ok"):
        return "tls: " + r["tls"]
    status = r.get("http")
    if status is not None and status >= 500:
        return "http: server error"
    if status in (502, 504):
        return "http: the proxy cannot reach a healthy backend"
    if status is not None and status >= 400:
        return "http: client error"
    return "ok"

def listening(ss_lines, port):
    for line in ss_lines:
        state, recvq, sendq, local, peer = line.split()
        addr, p = local.split(":")
        if state == "LISTEN" and int(p) == port:
            return "loopback only" if addr in ("127.0.0.1", "[::1]") else "ok"
    return "not listening"`,
setup:R`SS = ["LISTEN 0 128 127.0.0.1:8080 0.0.0.0:*",
      "LISTEN 0 128 [::]:443 [::]:*",
      "ESTAB 0 0 10.0.0.5:5432 10.0.0.9:51000",
      "LISTEN 0 64 [::1]:9000 [::]:*"]`,
T:[["diagnose({'dns': None})","'dns: name does not resolve'"],["diagnose({'dns': '203.0.113.5', 'tcp': 'timeout'})","'tcp: no answer (firewall drop, wrong address or host down)'"],["diagnose({'dns': '203.0.113.5', 'tcp': 'refused'})","'tcp: refused (host up, nothing listening on the port)'"],["diagnose({'dns': '203.0.113.5', 'tcp': 'ok', 'tls': 'certificate expired'})","'tls: certificate expired'"],["[diagnose({'dns': '1.2.3.4', 'tcp': 'ok', 'http': s}) for s in (200, 404, 500, 502, 504)]","['ok', 'http: client error', 'http: server error', 'http: the proxy cannot reach a healthy backend', 'http: the proxy cannot reach a healthy backend']"],["[listening(SS, p) for p in (8080, 443, 9000, 5432, 22)]","['loopback only', 'ok', 'loopback only', 'not listening', 'not listening']"]],
h:["Which one involves an RST?","Specific checks must come before general ones.","IPv6 addresses contain colons too."],
hz:["Work bottom-up and read each symptom precisely: refused proves the packet reached a live host; a timeout means it was dropped or went nowhere. Specific 5xx codes from proxies point upstream. On the server, the bind address decides who can connect.","The two TCP messages are swapped. The 502/504 test can never run because the general <code>&gt;= 500</code> test catches those codes first. Splitting <code>[::]:443</code> on every colon gives too many parts; only the last colon separates the port.","Swap the two TCP messages back, move the <code>(502, 504)</code> check above the <code>&gt;= 500</code> one, and use <code>addr, _, p = local.rpartition(\":\")</code>."],
sol:R`def diagnose(r):
    if r.get("dns") is None:
        return "dns: name does not resolve"
    if r["tcp"] == "timeout":
        return "tcp: no answer (firewall drop, wrong address or host down)"
    if r["tcp"] == "refused":
        return "tcp: refused (host up, nothing listening on the port)"
    if r.get("tls") not in (None, "ok"):
        return "tls: " + r["tls"]
    status = r.get("http")
    if status in (502, 504):
        return "http: the proxy cannot reach a healthy backend"
    if status is not None and status >= 500:
        return "http: server error"
    if status is not None and status >= 400:
        return "http: client error"
    return "ok"

def listening(ss_lines, port):
    for line in ss_lines:
        state, recvq, sendq, local, peer = line.split()
        addr, _, p = local.rpartition(":")
        if state == "LISTEN" and int(p) == port:
            return "loopback only" if addr in ("127.0.0.1", "[::1]") else "ok"
    return "not listening"`,
why:`"Refused" versus "timeout" is the single most useful distinction in network debugging: refused sends you to the server process (is it running, on which port?), timeout sends you to firewalls, security groups and routing. A server bound to 127.0.0.1:8080 inside a container answers curl inside the container and refuses or ignores everyone else.`,
w:["Report the last failing check, or treat all 5xx the same.","First failure bottom-up, specific codes before general ones, and parse addresses from the right.",["dns → tcp → tls → http","refused = RST; timeout = silence","502/504 before the generic 5xx","rpartition(\":\") for IPv6-safe ports"],"Splitting addresses on every colon, which breaks as soon as an IPv6 address appears."]});

P({id:"nf46",tp:"net",c:"net.troubleshoot",t:"MTU black holes",d:"M",pr:2,
p:`Packets with the Don't Fragment bit set can't be bigger than the smallest MTU on the path. A router that receives a packet bigger than its next link's MTU drops it and normally sends back ICMP "fragmentation needed" with that MTU, so the sender can shrink (Path MTU Discovery). If a firewall blocks that ICMP, the packet just vanishes: a <b>black hole</b>. Write <code>pmtu(link_mtus, icmp_blocked, sizes)</code>: for each packet size return <code>"ok"</code>, <code>"frag needed: N"</code> (N = MTU of the <b>first</b> link along the path that is too small) or <code>"black hole"</code>. Also write <code>mss(link_mtus)</code>: the largest TCP payload that fits every link (MTU minus 20 bytes of IP and 20 of TCP header).`,
sig:"pmtu(link_mtus, icmp_blocked, sizes) / mss(link_mtus)",st:R`def pmtu(link_mtus, icmp_blocked, sizes):
    pass

def mss(link_mtus):
    pass`,
cons:["1 ≤ len(link_mtus) ≤ 64","68 ≤ each MTU ≤ 65535"],
T:[["pmtu([1500, 1500, 1500], False, [64, 1500])","['ok', 'ok']"],["pmtu([1500, 1420, 1500, 1400], False, [1400, 1450, 1500])","['ok', 'frag needed: 1420', 'frag needed: 1420']"],["pmtu([1500, 1420], True, [1200, 1500])","['ok', 'black hole']"],["[mss([1500, 1420, 1500]), mss([9000, 1500])]","[1380, 1460]"]],
h:["The first link with MTU < size is the one that reports."],
hz:["A VPN or tunnel adds headers, lowering the MTU on part of the path (1420 for WireGuard is typical). Small packets (pings, SSH keystrokes, small API responses) fit; full-size ones don't. With ICMP blocked, connections open fine but hang as soon as large data flows.","For each size, find the first link whose MTU is smaller than the size. None → ok; otherwise the outcome depends on whether ICMP gets back. The MSS uses the smallest MTU on the whole path.","<code>small = next((m for m in link_mtus if m &lt; size), None)</code>; return \"ok\", \"black hole\" or <code>\"frag needed: %d\" % small</code>. <code>mss</code> is <code>min(link_mtus) - 40</code>."],
sol:R`def pmtu(link_mtus, icmp_blocked, sizes):
    out = []
    for size in sizes:
        small = next((m for m in link_mtus if m < size), None)
        if small is None:
            out.append("ok")
        elif icmp_blocked:
            out.append("black hole")
        else:
            out.append("frag needed: %d" % small)
    return out

def mss(link_mtus):
    return min(link_mtus) - 40`,
why:`This is the classic answer to "small responses work but large downloads hang over the VPN". The 1450-byte packet hits the 1420 link first, so that's the MTU reported even though a 1400 link comes later: the sender will learn about the 1400 link on its next try. Fixes: allow ICMP type 3 code 4, or clamp the TCP MSS on the tunnel.`,
w:["Compare each size with the last link, or ignore ICMP.","First too-small link reports; blocked ICMP turns that into silence.",["first link with MTU < size","none → ok","blocked ICMP → black hole","MSS = min MTU − 40"],"Reporting the smallest MTU on the path instead of the first one the packet actually hits."]});

P({id:"nf47",tp:"net",c:"net.troubleshoot",t:"Where does the time go? Break down curl timings",d:"H",pr:2,
p:`<code>curl -w</code> reports <b>cumulative</b> times in seconds since the start: <code>dns</code> (name lookup done), <code>connect</code> (TCP connected), <code>tls</code> (TLS handshake done), <code>ttfb</code> (first response byte) and <code>total</code>. Each line looks like <code>"dns=0.020 connect=0.050 tls=0.110 ttfb=0.900 total=0.950"</code>. A step that didn't happen reports 0 (no TLS on plain HTTP; dns, connect and tls are all 0 on a reused connection). Turn each line into phase durations: dns, tcp, tls, server (waiting for the first byte) and transfer, where each phase is its mark minus the most recent <b>non-zero</b> earlier mark (0 at the start), and a phase whose mark is 0 lasts 0. Write <code>breakdown(lines)</code> returning <code>(medians, slowest)</code>: the median of each phase in whole milliseconds (rounded) and the phase with the largest median (ties: the earlier phase).`,
sig:"breakdown(lines)",st:R`def breakdown(lines):
    pass`,
setup:R`LINES = ["dns=0.020 connect=0.050 tls=0.110 ttfb=0.900 total=0.950",
         "dns=0.025 connect=0.060 tls=0.130 ttfb=1.100 total=1.180",
         "dns=0 connect=0 tls=0 ttfb=0.700 total=0.720"]`,
cons:["1 ≤ len(lines) ≤ 10⁴","times are non-decreasing among the non-zero marks"],
T:[["breakdown(LINES)","({'dns': 20, 'tcp': 30, 'tls': 60, 'server': 790, 'transfer': 50}, 'server')"],["breakdown(['dns=0.300 connect=0.320 tls=0 ttfb=0.400 total=0.410'])","({'dns': 300, 'tcp': 20, 'tls': 0, 'server': 80, 'transfer': 10}, 'dns')"],["breakdown(['dns=0.010 connect=0.200 tls=0.420 ttfb=0.450 total=0.460'])","({'dns': 10, 'tcp': 190, 'tls': 220, 'server': 30, 'transfer': 10}, 'tls')"]],
h:["Subtract from the last non-zero mark, not from the previous field."],
hz:["Splitting a slow request into DNS, TCP, TLS, server wait and transfer tells you whom to talk to: a slow DNS resolver, a long network path (TCP and TLS are each about one round trip), or a slow backend (server time). Medians over several runs avoid being fooled by one outlier.","Parse each line into a dict of floats. Walk the five marks in order with <code>prev = 0</code>: a zero mark gives a zero phase and leaves <code>prev</code> alone; otherwise the phase is <code>mark - prev</code> and <code>prev</code> moves. Collect per-phase lists, take <code>statistics.median</code>, multiply by 1000 and round.","Marks in order: dns, connect, tls, ttfb, total → phases dns, tcp, tls, server, transfer. <code>med = {p: round(statistics.median(xs) * 1000) for p, xs in per.items()}</code>; <code>slowest = max(PH, key=lambda p: (med[p], -PH.index(p)))</code>."],
sol:R`import statistics

PH = ["dns", "tcp", "tls", "server", "transfer"]
MARKS = ["dns", "connect", "tls", "ttfb", "total"]

def breakdown(lines):
    per = {p: [] for p in PH}
    for line in lines:
        v = {k: float(x) for k, x in (f.split("=") for f in line.split())}
        prev = 0.0
        for phase, mark in zip(PH, MARKS):
            t = v.get(mark, 0.0)
            if t == 0.0:
                per[phase].append(0.0)
                continue
            per[phase].append(t - prev)
            prev = t
    med = {p: round(statistics.median(xs) * 1000) for p, xs in per.items()}
    slowest = max(PH, key=lambda p: (med[p], -PH.index(p)))
    return med, slowest`,
why:`In the third test TCP and TLS each take about 200 ms: a long round trip (a faraway server), the case for a CDN or connection reuse. In the second, plain HTTP reports tls=0, and naively computing ttfb − tls would give 400 ms of "server time"; skipping zero marks gives the true 80 ms. The reused connection in LINES shows why: everything before ttfb is 0.`,
w:["Subtract consecutive fields directly.","Phases from cumulative marks, skipping zeros, then medians per phase.",["parse key=value floats","phase = mark − last non-zero mark","zero mark → zero phase","median × 1000, rounded; slowest with earlier phase winning ties"],"Subtracting a zero TLS mark, which turns the whole connection time into fake server time."]});

// ---------- hints for the older problems (lessons 12-16) ----------
PX("nw14",{cons:["0 ≤ len(events) ≤ 10⁴"],hz:[
"A NAT gives each new private (address, port) a public port and remembers the mapping both ways; replies to a public port are translated back, and packets to unmapped ports are dropped.",
"Keep two dicts: private pair → public port, and public port → private pair, plus the next free port. An outgoing event reuses or creates a mapping; an incoming event looks up the public port.",
"For \"out\": if the pair is new, map it to <code>nxt</code> in both dicts and increment; append the public port. For \"in\": append <code>in_map.get(port, \"drop\")</code>."]});
PX("zs20",{cons:["0 ≤ len(rules) ≤ 100","1 ≤ port ≤ 65535"],hz:[
"Port forwarding is a static NAT rule: traffic arriving on an external port (or range) is sent to a fixed internal machine and port. The first matching rule wins.",
"For each rule check the protocol (equal, or the rule says both) and that the port is in the external range; the internal port keeps the same offset from the start of the range.",
"<code>for p, lo, hi, ip, ilo in rules: if p in (proto, \"both\") and lo &lt;= port &lt;= hi: return ip, ilo + (port - lo)</code>; return None."]});
PX("nw15",{cons:["0 ≤ len(table) ≤ 10⁴"],hz:[
"Routers pick the most specific route: of all prefixes containing the destination, the longest one wins, with 0.0.0.0/0 as the catch-all default.",
"Convert addresses to 32-bit ints. For each route build its mask from the prefix length and check whether the destination matches; keep the match with the largest prefix length.",
"<code>mask = (0xFFFFFFFF &lt;&lt; (32 - n)) &amp; 0xFFFFFFFF</code>; if <code>dst &amp; mask == net &amp; mask and n &gt; best_len</code>, keep this hop. Start with <code>best_len = -1</code> so /0 can match."]});
PX("nw16",{cons:["0 ≤ len(path) ≤ 64"],hz:[
"traceroute sends probes with growing TTL; the router where the TTL hits zero reveals itself, except routers configured not to answer, which show as *.",
"The probe with TTL k is answered by the k-th hop, so the output is the path itself with silent routers replaced.",
"<code>return [\"*\" if hop in silent else hop for hop in path]</code>."]});
PX("nw17",{cons:["0 ≤ trusted","xff is a comma-separated list, possibly empty"],hz:[
"Every proxy appends the address it received the request from, so the rightmost entries were added by your own infrastructure and the leftmost by whoever sent the request (who can forge them).",
"Build the chain from the X-Forwarded-For entries plus the TCP peer. Skip <code>trusted</code> entries from the right; the next one is the client as far as you can trust. Clamp to the leftmost entry.",
"<code>chain = [x.strip() for x in xff.split(\",\") if x.strip()] + [peer]</code>; return <code>chain[max(0, len(chain) - 1 - trusted)]</code>."]});
PX("zs21",{cons:["0 ≤ len(routes) ≤ 1000"],hz:[
"A reverse proxy routes by host and path. Exact host rules beat the * wildcard, and among those the longest path prefix wins; a prefix only matches at a segment boundary.",
"Write <code>prefix_ok</code>: \"/\" matches everything; otherwise the path equals the prefix or starts with prefix + \"/\". Score each matching route as <code>(exact_host, len(prefix))</code> and keep the best.",
"For each <code>h, prefix, backend</code>: if <code>(h == host or h == \"*\") and prefix_ok(prefix, path)</code>, compute <code>key = (h == host, len(prefix))</code> and keep it if larger. Return the best backend or None."]});
PX("nw18",{cons:["100 ≤ status ≤ 599"],hz:[
"Only some failures are worth retrying: rate limiting and temporary unavailability or gateway errors. And only requests that are safe to repeat (idempotent methods) should be retried automatically.",
"Check membership of the status in the retryable set and of the uppercased method in the idempotent set; both must hold.",
"<code>return status in {429, 502, 503, 504} and method.upper() in {\"GET\", \"HEAD\", \"PUT\", \"DELETE\", \"OPTIONS\"}</code>."]});
PX("zs22",{cons:["now is a timezone-aware datetime"],hz:[
"Retry-After is either a number of seconds or an HTTP date. A client should wait that long, never a negative amount, and ignore values it can't parse.",
"Find the header case-insensitively. If the stripped value is all digits, that's the answer. Otherwise parse it with <code>email.utils.parsedate_to_datetime</code> (catching errors) and subtract <code>now</code>.",
"<code>v = next((val for k, val in headers.items() if k.lower() == \"retry-after\"), None)</code>; digits → <code>int(v)</code>; else <code>when = parsedate_to_datetime(v)</code> in a try; return <code>max(0, int((when - now).total_seconds()))</code>."]});
PX("nw19",{cons:["checks has only the six names below as keys"],hz:[
"Troubleshoot bottom-up: if the link is down, nothing above it can work, so the lowest failing layer is the one to fix first.",
"Walk the checks in order link, gateway, internet, dns, tcp, http; a missing check counts as passed. Return the first one that failed.",
"<code>for name in [\"link\", \"gateway\", \"internet\", \"dns\", \"tcp\", \"http\"]: if not checks.get(name, True): return name</code>; return \"ok\"."]});
PX("zs23",{cons:["output is the text of one Linux ping run"],hz:[
"ping prints one line per reply with its round-trip time, then a summary with packets transmitted and received. Loss and latency statistics come from those.",
"Use regular expressions: <code>time=([\\d.]+) ms</code> for every reply and <code>(\\d+) packets transmitted</code> for the count sent. Received is the number of reply times found.",
"<code>times = [float(t) for t in re.findall(r\"time=([\\d.]+) ms\", output)]</code>; loss = <code>round(100 * (sent - len(times)) / sent, 1)</code>; average and maximum rounded to 2, or None with no replies."]});
}
