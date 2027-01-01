// ==== net.handshake ====
HZ("xf23",
"A pool saves a TCP and TLS handshake every time it hands out an existing connection. Idle connections go stale (servers and NATs close them), so the pool only reuses ones idle for less than a timeout.",
"Check the freshness test's direction, whether the id counter moves on after a handshake, and whether <code>release</code> adds to the host's idle list or replaces it.",
"Fix to <code>now - last &lt; self.idle_timeout</code>, add <code>self.next_id += 1</code>, and use <code>self.idle.setdefault(host, []).append((cid, now))</code>.");
HZ("nf34",
"Every handshake is a round trip spent before any useful data. TCP needs one; TLS 1.2 needs two more, TLS 1.3 one, and a resumed TLS 1.3 session can send data right away. A kept-alive connection pays none of it.",
"Add up the handshake round trips (zero if reused), add one for the request itself, multiply by the RTT. A small dict maps the TLS version to its extra round trips.",
"<code>hs = 0 if reused else 1 + {None: 0, \"1.2\": 2, \"1.3\": 1, \"1.3-resumed\": 0}[tls]</code>; return <code>(hs + 1) * rtt</code>.");
HZ("zs15",
"A SYN consumes one sequence number even though it carries no data, so after the handshake each side's next byte is its ISN + 1. Each data segment's seq is that side's next byte, and its ack is the next byte it expects from the other side.",
"Write the three handshake segments by hand. Then keep a dict of each side's next sequence number; for each send, emit (side, \"DATA\", nxt[side], nxt[other]) and advance nxt[side] by the bytes sent.",
"<code>out = [(\"c\", \"SYN\", isn_c, 0), (\"s\", \"SYN-ACK\", isn_s, isn_c + 1), (\"c\", \"ACK\", isn_c + 1, isn_s + 1)]</code>; <code>nxt = {\"c\": isn_c + 1, \"s\": isn_s + 1}</code>; for each send append and <code>nxt[side] += n</code>.");
HZ("nw9",
"TCP is a state machine: each side moves through states like LISTEN, SYN_SENT, ESTABLISHED and TIME_WAIT as it sends and receives SYN, ACK and FIN. An event that isn't allowed in the current state is a protocol error.",
"Put the allowed transitions in a dict keyed by <code>(state, event)</code>. Start in CLOSED and look up each event; a missing key means ERROR.",
"<code>T = {(\"CLOSED\", \"listen\"): \"LISTEN\", ...}</code> with the nine transitions; loop: <code>if (state, e) not in T: return \"ERROR\"</code>; <code>state = T[(state, e)]</code>; return the state.");
HZ("nf35",
"A SYN flood sends SYNs (x1, x2 here) and never ACKs, filling the half-open backlog so real clients are dropped. A short timeout frees slots sooner but cuts off slow clients. SYN cookies remove the state altogether: the server's initial sequence number encodes what it needs, so the backlog can't fill.",
"Keep a dict client → SYN time for the half-open backlog. At each event first delete entries with <code>t0 + timeout &lt;= t</code>. Then handle syn (ignore repeats, store if room, else drop) or ack (establish if present). In cookie mode use a set of clients that have sent a SYN instead, with no limit.",
"<code>for c in [c for c, t0 in half.items() if t0 + timeout &lt;= t]: del half[c]</code>. syn: cookies → <code>issued.add(client)</code>; elif already in half → skip; elif <code>len(half) &lt; backlog</code> → store; else <code>dropped += 1</code>. ack: cookie mode and in issued → discard and count; normal mode and in half → delete and count.");
// ==== net.tls ====
HZ("xf26",
"In Diffie-Hellman each side raises the other's public value to its own secret, mod p. TLS records carry an implicit sequence number inside the MAC, so a replayed, dropped or reordered record fails verification; both sides count records in step.",
"<code>shared</code> has base and exponent swapped. <code>seal</code> must advance <code>send_seq</code> after tagging. <code>open</code> must check against the current <code>recv_seq</code> and advance it only after the tag verifies.",
"Fix to <code>pow(other_public, secret, p)</code>, add <code>self.send_seq += 1</code> in <code>seal</code>, and move <code>self.recv_seq += 1</code> after the check in <code>open</code>.");
HZ("nf39",
"Negotiation picks the best option both sides support. Servers drop old versions (TLS 1.0 and 1.1 are deprecated) and weak ciphers, so an old client fails the handshake with an alert instead of connecting insecurely.",
"Intersect the version lists and take the highest, comparing version numbers as tuples of ints. Then walk the client's ciphers in order and return the first one the server has.",
"<code>common = set(client_versions) &amp; set(server_versions)</code>; if empty return the alert; <code>max(common, key=lambda v: tuple(int(x) for x in v.split(\".\")))</code>; loop over <code>client_ciphers</code>; fall through to <code>\"handshake_failure\"</code>.");
HZ("nw12",
"An HMAC is a keyed hash: only someone with the key can produce the tag, and any change to the message changes it. Comparing tags must take the same time whether they differ early or late, or an attacker can learn the tag byte by byte.",
"Encode key and message to bytes, compute HMAC-SHA256 and return the hex digest. Verify by recomputing and comparing with <code>hmac.compare_digest</code>.",
"<code>hmac.new(key.encode(), msg.encode(), hashlib.sha256).hexdigest()</code>; <code>return hmac.compare_digest(sign(key, msg), tag)</code>.");
HZ("zs18",
"Validating a certificate chain means checking every certificate's dates, that the leaf names the host, that each certificate was issued by the next one, that every issuer is a CA, and that the chain ends at a root you trust.",
"ISO dates compare correctly as strings. A wildcard name <code>*.example.com</code> matches exactly one extra label: split the host once at the first dot and compare the rest. Walk adjacent pairs with <code>zip(chain, chain[1:])</code> for the issuer and CA checks, in the order the problem gives.",
"Check expiry over all certificates; then names on <code>chain[0]</code>; then for each child/parent pair: issuer ≠ parent subject → \"broken chain\", parent not CA → \"not a CA\"; finally <code>chain[-1][\"issuer\"]</code> must be a root subject; else \"ok\".");
// ==== net.proxy ====
HZ("xf30",
"A reverse proxy spreads requests over healthy backends and tells them who the real client is: each proxy appends the address it received the request from to X-Forwarded-For. It must not modify the request object it was given.",
"In <code>pick</code> the index only moves on success, so a down backend is checked again and again. In <code>handle</code>, <code>out = headers</code> is the same dict as the caller's, and assigning the client IP throws away the existing chain.",
"Move <code>self.i += 1</code> before the <code>if</code>, use <code>out = dict(headers)</code>, and set <code>out[\"X-Forwarded-For\"] = prior + \", \" + client_ip if prior else client_ip</code> with <code>prior = out.get(\"X-Forwarded-For\")</code>.");
HZ("nf43",
"A proxy is two separate HTTP connections joined together. Headers about one hop (how that connection is framed, kept alive or upgraded, credentials for the proxy itself) must not leak onto the next hop.",
"Make a lowercase set of the fixed hop-by-hop names. Find the Connection header (any case) and add each comma-separated token, stripped and lowercased. Then keep every header whose lowercased name is in neither set.",
"<code>named = {x.strip().lower() for x in v.split(\",\") if x.strip()}</code> for the Connection value; return <code>{k: v for k, v in headers.items() if k.lower() not in HOP and k.lower() not in named}</code>.");
HZ("nw17",
"Every proxy appends the address it received the request from, so the rightmost entries were added by your own infrastructure and the leftmost by whoever sent the request (who can forge them).",
"Build the chain from the X-Forwarded-For entries plus the TCP peer. Skip <code>trusted</code> entries from the right; the next one is the client as far as you can trust. Clamp to the leftmost entry.",
"<code>chain = [x.strip() for x in xff.split(\",\") if x.strip()] + [peer]</code>; return <code>chain[max(0, len(chain) - 1 - trusted)]</code>.");
HZ("zs21",
"A reverse proxy routes by host and path. Exact host rules beat the * wildcard, and among those the longest path prefix wins; a prefix only matches at a segment boundary.",
"Write <code>prefix_ok</code>: \"/\" matches everything; otherwise the path equals the prefix or starts with prefix + \"/\". Score each matching route as <code>(exact_host, len(prefix))</code> and keep the best.",
"For each <code>h, prefix, backend</code>: if <code>(h == host or h == \"*\") and prefix_ok(prefix, path)</code>, compute <code>key = (h == host, len(prefix))</code> and keep it if larger. Return the best backend or None.");
HZ("nf44",
"Least-connections sends work where there is the least of it, which adapts to slow backends better than round-robin. Its known weakness: a backend that fails instantly never holds connections, so it always looks the least loaded and keeps attracting traffic, as test 2 shows.",
"For each request, first remove end times ≤ t from every backend. Sort backend indexes by (active count, index). Try the first one, and for idempotent methods the second too; a failing backend is skipped as a 502; a healthy one gets the end time added and its peak updated.",
"<code>active[b] = [e for e in active[b] if e &gt; t]</code>; <code>order = sorted(range(n), key=lambda b: (len(active[b]), b))</code>; <code>tries = order[:2] if method in IDEM else order[:1]</code>; first non-failing try gets <code>active[b].append(t + dur)</code> and <code>peak[b] = max(peak[b], len(active[b]))</code>; else 502.");
// ==== net.troubleshoot ====
HZ("xf32",
"Work bottom-up and read each symptom precisely: refused proves the packet reached a live host; a timeout means it was dropped or went nowhere. Specific 5xx codes from proxies point upstream. On the server, the bind address decides who can connect.",
"The two TCP messages are swapped. The 502/504 test can never run because the general <code>&gt;= 500</code> test catches those codes first. Splitting <code>[::]:443</code> on every colon gives too many parts; only the last colon separates the port.",
"Swap the two TCP messages back, move the <code>(502, 504)</code> check above the <code>&gt;= 500</code> one, and use <code>addr, _, p = local.rpartition(\":\")</code>.");
HZ("nw19",
"Troubleshoot bottom-up: if the link is down, nothing above it can work, so the lowest failing layer is the one to fix first.",
"Walk the checks in order link, gateway, internet, dns, tcp, http; a missing check counts as passed. Return the first one that failed.",
"<code>for name in [\"link\", \"gateway\", \"internet\", \"dns\", \"tcp\", \"http\"]: if not checks.get(name, True): return name</code>; return \"ok\".");
HZ("zs23",
"ping prints one line per reply with its round-trip time, then a summary with packets transmitted and received. Loss and latency statistics come from those.",
"Use regular expressions: <code>time=([\\d.]+) ms</code> for every reply and <code>(\\d+) packets transmitted</code> for the count sent. Received is the number of reply times found.",
"<code>times = [float(t) for t in re.findall(r\"time=([\\d.]+) ms\", output)]</code>; loss = <code>round(100 * (sent - len(times)) / sent, 1)</code>; average and maximum rounded to 2, or None with no replies.");
HZ("nf46",
"A VPN or tunnel adds headers, lowering the MTU on part of the path (1420 for WireGuard is typical). Small packets (pings, SSH keystrokes, small API responses) fit; full-size ones don't. With ICMP blocked, connections open fine but hang as soon as large data flows.",
"For each size, find the first link whose MTU is smaller than the size. None → ok; otherwise the outcome depends on whether ICMP gets back. The MSS uses the smallest MTU on the whole path.",
"<code>small = next((m for m in link_mtus if m &lt; size), None)</code>; return \"ok\", \"black hole\" or <code>\"frag needed: %d\" % small</code>. <code>mss</code> is <code>min(link_mtus) - 40</code>.");
HZ("nf47",
"Splitting a slow request into DNS, TCP, TLS, server wait and transfer tells you whom to talk to: a slow DNS resolver, a long network path (TCP and TLS are each about one round trip), or a slow backend (server time). Medians over several runs avoid being fooled by one outlier.",
"Parse each line into a dict of floats. Walk the five marks in order with <code>prev = 0</code>: a zero mark gives a zero phase and leaves <code>prev</code> alone; otherwise the phase is <code>mark - prev</code> and <code>prev</code> moves. Collect per-phase lists, take <code>statistics.median</code>, multiply by 1000 and round.",
"Marks in order: dns, connect, tls, ttfb, total → phases dns, tcp, tls, server, transfer. <code>med = {p: round(statistics.median(xs) * 1000) for p, xs in per.items()}</code>; <code>slowest = max(PH, key=lambda p: (med[p], -PH.index(p)))</code>.");
// ==== net.http2 ====
HZ("xf25",
"Requests on one connection repeat most headers (cookies, user agent, accept). HTTP/2 keeps a table of recently sent headers on both sides, so a repeat costs an index instead of the full text. Both sides must update their tables identically, which is why they're tied to one connection.",
"<code>encode</code> looks up the pair's position or appends it. <code>decode</code> tells indexes from literal pairs by type. A saved pair saves its full length minus the one byte the index costs.",
"Blanks: <code>index</code>, <code>append</code>, <code>int</code>, <code>1</code>.");
HZ("nw11",
"HTTP/1.1 without pipelining fetches one resource per connection per round trip; HTTP/2 sends every request at once over a single connection.",
"With conns parallel connections, n requests take ceil(n / conns) rounds. HTTP/2 needs one round if there is anything to fetch.",
"Return <code>((n + conns - 1) // conns, 1 if n else 0)</code>.");
HZ("zs17",
"HTTP/2 splits every response into frames tagged with a stream ID and interleaves them, so no single response monopolises the connection. The last frame of a stream carries END_STREAM.",
"Keep a dict of bytes left per stream. Repeat rounds over the stream ids in ascending order: send min(max_frame, left) bytes, mark the frame as ending if nothing is left, and remove finished streams. A zero-length body still gets one (empty) ending frame.",
"<code>left = dict(streams)</code>; <code>while left: for sid in sorted(left): n = min(max_frame, left[sid]); left[sid] -= n; done = left[sid] == 0; out.append((sid, n, done)); if done: del left[sid]</code>. Iterating over <code>sorted(left)</code> makes a copy, so deleting inside the loop is safe.");
HZ("nf38",
"HTTP/2 multiplexes streams, but over TCP they share one ordered byte stream, so a lost packet holds back every stream behind it. QUIC orders each stream separately, so the loss only delays the stream it belonged to.",
"First compute each frame's arrival time. Walk the frames in order keeping two running maxima: the latest arrival of all frames so far (TCP) and the latest arrival per stream (QUIC). A frame is delivered at the running maximum that applies to it; the stream's last frame sets the stream's time.",
"<code>arrive = [i + (rto if i in lost else 1) for i in range(len(packets))]</code>. Then for each <code>i, s</code>: <code>latest = max(latest, arrive[i])</code>; <code>tcp[s] = latest</code>; <code>per[s] = max(per.get(s, 0), arrive[i])</code>; <code>quic[s] = per[s]</code>.");
// ==== net.sockets ====
HZ("xf27",
"A TCP socket is a byte stream: <code>send</code> may take only part of your data, <code>recv</code> may return any amount up to what you asked, and an empty result means the other side closed. Code that ignores this works on localhost and breaks on real networks.",
"The reader appends to its buffer, then splits; the last piece is the unfinished tail. <code>sendall</code> slices from the number of bytes already sent and adds what each call took. <code>recv_exact</code> treats an empty bytes object as end of stream.",
"Blanks: <code>+=</code>, <code>total</code>, <code>+=</code>, <code>b\"\"</code>.");
HZ("zs19",
"Every outgoing connection to the same destination needs its own local port, and a closed connection holds its port in TIME_WAIT. So the port range divided by the TIME_WAIT time is the sustainable connection rate.",
"The range lo..hi inclusive has hi − lo + 1 ports. Rate = ports / time_wait; ports needed = rate × time_wait, rounded up.",
"<code>round((hi - lo + 1) / time_wait, 1)</code> and <code>math.ceil(rate * time_wait)</code>.");
HZ("nw13",
"A port can be bound once per address. Binding to 0.0.0.0 means every interface, so it clashes with any specific address on the same port, and vice versa.",
"Keep a list of successful binds. For each request, it clashes if some bound entry has the same port and either the same IP or a wildcard on either side. Failed binds aren't recorded.",
"<code>clash = any(p == port and (i == ip or \"0.0.0.0\" in (i, ip)) for i, p in bound)</code>; append \"EADDRINUSE\" or record the bind and append \"ok\".");
HZ("nf40",
"An event-loop server never blocks on one client. It keeps per-connection state (here, a buffer of unfinished input) and reacts to whichever socket is ready, so a slow client sending \"hel\" doesn't stop another client's \"hi\" from being answered. A connection limit protects memory and file descriptors.",
"Keep <code>bufs</code> (client → partial line). connect: refuse with BUSY at the limit, else reset the buffer and update the peak. data: if registered, append, split on newlines, reply to every complete line, keep the tail. close: pop the client.",
"connect: <code>if len(bufs) &gt;= max_clients</code> → BUSY; else <code>bufs[client] = \"\"</code>, <code>peak = max(peak, len(bufs))</code>. data: <code>bufs[client] += data</code>; <code>*lines, bufs[client] = bufs[client].split(\"\\n\")</code>; append <code>(t, client, line.upper())</code> for each. close: <code>bufs.pop(client, None)</code>.");
// ==== net.nat ====
HZ("xf28",
"NAT rewrites a private (address, port) to the router's public address and a public port, and keeps the mapping both ways so replies can be translated back. Mappings expire when idle, and most home NATs only accept packets from hosts the inside has contacted.",
"When a new mapping is made, both dicts need an entry. Every outgoing packet must refresh the mapping's last-seen time. The inbound check must also require that the remote is in the mapping's set of contacted hosts.",
"Add <code>self.by_private[key] = pub</code> when allocating, add <code>entry[1] = t</code> in <code>out</code>, and add <code>or remote not in entry[2]</code> to the inbound condition.");
HZ("zs20",
"Port forwarding is a static NAT rule: traffic arriving on an external port (or range) is sent to a fixed internal machine and port. The first matching rule wins.",
"For each rule check the protocol (equal, or the rule says both) and that the port is in the external range; the internal port keeps the same offset from the start of the range.",
"<code>for p, lo, hi, ip, ilo in rules: if p in (proto, \"both\") and lo &lt;= port &lt;= hi: return ip, ilo + (port - lo)</code>; return None.");
HZ("nw14",
"A NAT gives each new private (address, port) a public port and remembers the mapping both ways; replies to a public port are translated back, and packets to unmapped ports are dropped.",
"Keep two dicts: private pair → public port, and public port → private pair, plus the next free port. An outgoing event reuses or creates a mapping; an incoming event looks up the public port.",
"For \"out\": if the pair is new, map it to <code>nxt</code> in both dicts and increment; append the public port. For \"in\": append <code>in_map.get(port, \"drop\")</code>.");
HZ("nf41",
"Peers behind NAT can't be reached until their own NAT has a mapping and permission for the other side. Hole punching makes both send to each other's STUN-discovered address so each NAT opens a path. It fails when a symmetric NAT uses a different port for the peer than the one STUN saw, and the other NAT filters on exact ports.",
"Model each NAT with a dict of mappings (key: private address, plus the destination for dependent mapping) and, per public port, the set of destinations sent to. <code>send</code> returns the public source address; <code>accept</code> checks filtering against that set. Then replay STUN and the three rounds in order and test each delivery.",
"<code>send</code>: public kind returns the private address; else <code>key = (priv, None if mapping == \"eim\" else dest)</code>, allocate on first use, add <code>dest</code> to <code>sent[port]</code>. <code>accept</code>: public → True; port never used → False; \"none\" → True; \"addr\" → any sent IP equals the source IP; \"port\" → source in sent. Rounds: <code>src = sender.send(priv, target)</code>; if <code>receiver.accept(target, src)</code> return direct.");
// ==== net.routing ====
HZ("xf29",
"Each router only decides the next hop, by longest-prefix match on the destination. Delivery happens at the router whose table says the network is attached. The TTL stops packets caught in a loop, like the isp ↔ core loop for 10.9.0.0/16 here.",
"<code>matches</code> compares the masked destination with the masked network. <code>lookup</code> replaces the best route only with a strictly longer prefix. <code>path</code> stops when the next hop is the attached marker, otherwise moves to the next router and records it.",
"Blanks: <code>mask</code>, <code>&gt;</code>, <code>\"local\"</code>, <code>here</code>.");
HZ("nw16",
"traceroute sends probes with growing TTL; the router where the TTL hits zero reveals itself, except routers configured not to answer, which show as *.",
"The probe with TTL k is answered by the k-th hop, so the output is the path itself with silent routers replaced.",
"<code>return [\"*\" if hop in silent else hop for hop in path]</code>.");
HZ("nw15",
"Routers pick the most specific route: of all prefixes containing the destination, the longest one wins, with 0.0.0.0/0 as the catch-all default.",
"Convert addresses to 32-bit ints. For each route build its mask from the prefix length and check whether the destination matches; keep the match with the largest prefix length.",
"<code>mask = (0xFFFFFFFF &lt;&lt; (32 - n)) &amp; 0xFFFFFFFF</code>; if <code>dst &amp; mask == net &amp; mask and n &gt; best_len</code>, keep this hop. Start with <code>best_len = -1</code> so /0 can match.");
HZ("nf42",
"A router's forwarding table doesn't store whole paths, only the first hop towards each destination. Dijkstra finds the cheapest paths; carrying the first hop along each path gives the table directly.",
"Build an adjacency list for both directions. Use a heap of <code>(cost, first_hop, node)</code>. When relaxing an edge out of <code>src</code>, the first hop is the neighbour itself; otherwise it's inherited. Compare candidates as tuples <code>(cost, first_hop)</code> so ties go to the smaller first hop.",
"<code>best = {src: (0, None)}</code>, <code>heap = [(0, \"\", src)]</code>; pop, skip finished nodes; for each neighbour <code>nd = d + c</code>, <code>nf = nb if node == src else first</code>; if better, store and push. Return <code>{n: v for n, v in sorted(best.items()) if n != src}</code>.");
