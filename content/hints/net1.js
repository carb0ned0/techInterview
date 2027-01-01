// ==== net.internet ====
HZ("xf17",
"A message travels as numbered packets that may arrive shuffled or twice; the receiver files them by sequence number. Every IP packet also carries a TTL that each router lowers by one, so a packet caught in a routing loop dies instead of circling forever.",
"<code>packetize</code> slices <code>size</code> characters at a time and numbers the chunks with the built-in that pairs an index with each item. <code>reassemble</code> stores chunks in a dict keyed by seq, so a duplicate overwrites itself; the message is complete only when the dict holds exactly <code>total</code> keys. <code>hop</code> drops the packet as soon as the TTL hits zero.",
"Blanks: <code>size</code>, <code>enumerate</code>, <code>!=</code>, <code>==</code>.");
HZ("nw1",
"Packets can arrive in any order or twice; the sequence number says where each chunk belongs and the total says how many there should be.",
"Put the chunks in a dict keyed by seq so duplicates collapse. The message is complete only if every seq from 0 to total − 1 is present.",
"Return None for an empty list. <code>total = packets[0][1]</code>; <code>got = {seq: chunk for seq, _, chunk in packets}</code>; if any <code>i</code> in <code>range(total)</code> is missing return None; else join <code>got[i]</code> in order.");
HZ("zs11",
"Ones' complement addition adds 16-bit words and wraps any carry out of bit 15 back into bit 0. The checksum is the complement of that sum, so a packet that includes its own correct checksum sums to all ones.",
"Pad odd-length data with a zero byte. Combine each pair of bytes into a big-endian word, add it, and fold: <code>s = (s &amp; 0xFFFF) + (s &gt;&gt; 16)</code>. Flip the bits and keep 16 of them.",
"<code>_sum</code>: loop <code>i</code> in steps of 2, <code>s += (data[i] &lt;&lt; 8) | data[i + 1]</code>, then fold. <code>checksum = ~_sum(data) &amp; 0xFFFF</code>. <code>valid(data)</code> is <code>checksum(data) == 0</code>.");
HZ("nf26",
"With one big message every router waits for all of it before passing it on, so the transmission time is paid once per link. Small packets <b>pipeline</b>: while router 2 forwards packet 1, router 1 is already receiving packet 2. The slowest link then sets the pace.",
"Simulate packet by packet. For each packet, walk the links in order, keeping <code>ready</code> = when the packet is fully at the start of this link. It begins when both it is ready and the link is free; the link is busy for the transmission time; it arrives at the next hop after transmission plus propagation.",
"<code>free = [0.0] * len(links)</code>. For each packet (size <code>packet_bytes</code>, or the remainder for the last): <code>ready = 0.0</code>; per link <code>start = max(ready, free[j])</code>, <code>tx = sz * 8 / (mbps * 1000)</code>, <code>free[j] = start + tx</code>, <code>ready = start + tx + prop</code>. Return <code>round(ready, 3)</code> of the last packet.");
// ==== net.url ====
HZ("xf18",
"Relative links are resolved against the base URL, the way <code>cd</code> resolves paths against the current directory. <code>..</code> goes up one level but the root is as high as you can go.",
"Look at the <code>//</code> case: the ref already brings its two slashes, so only a colon belongs between scheme and ref. The relative case must drop the file name from the base path before appending. And <code>normalize</code> crashes on more <code>..</code> than there are segments.",
"Fix to <code>scheme + \":\" + ref</code>, <code>directory = path[:path.rfind(\"/\") + 1]</code>, and guard the pop with <code>if out:</code>.");
HZ("zs12",
"URLs may only contain a small set of characters. Everything else is encoded as UTF-8 bytes, each written <code>%XX</code>. A non-ASCII letter like é becomes two escapes.",
"Encode: turn the text into bytes and map each byte to itself if it is unreserved, else to <code>%</code> plus two uppercase hex digits. Decode: walk the string, turning <code>%XX</code> into one byte and <code>+</code> into a space, collect bytes, and decode UTF-8 at the end.",
"<code>\"\".join(chr(b) if b in SAFE else f\"%{b:02X}\" for b in s.encode())</code>. For decode, use a <code>bytearray</code> and an index <code>i</code>: on <code>%</code> append <code>int(s[i + 1:i + 3], 16)</code> and skip 3, else append the character's bytes and skip 1; return <code>out.decode()</code>.");
HZ("nw2",
"A URL is scheme, host, optional port, path and query, separated by <code>://</code>, <code>:</code>, <code>/</code> and <code>?</code>. Missing pieces get defaults: port 80 or 443, path <code>/</code>.",
"Peel it from the outside: split off the scheme at <code>://</code>, the query at <code>?</code>, the path at the first <code>/</code>, then the port at <code>:</code>. <code>str.partition</code> is ideal because it always returns three parts.",
"<code>scheme, rest = url.split(\"://\", 1)</code>; <code>rest, _, qs = rest.partition(\"?\")</code>; <code>hostport, slash, path = rest.partition(\"/\")</code>; <code>host, _, port = hostport.partition(\":\")</code>. Build the query dict with <code>pair.partition(\"=\")</code> for each <code>&amp;</code>-separated pair, and fill in the defaults.");
HZ("nf27",
"Typing a URL starts a chain: HSTS may upgrade http to https without touching the network, DNS turns the host into an IP (cached), the browser opens a TCP (and TLS) connection to IP and port, or reuses one, sends the request, and follows redirects until it gets a real answer. Redirect loops are cut off by a limit.",
"Keep a DNS cache dict, a set of open <code>(host, port)</code> pairs and a redirect counter outside a <code>while True</code> loop. Each pass handles one request. A relative Location keeps the current scheme and host.",
"Each pass: split <code>scheme://hostport/path</code>; if http and host in hsts switch to https and drop the port; default the port; resolve once (count it, or raise <code>LookupError</code>); add the connection if new (count it); count the request; look up <code>pages.get(url, (404, \"not found\"))</code>. Not a redirect → return. Else <code>redirects += 1</code>, raise <code>RuntimeError</code> past the limit, and set <code>url</code> from the Location.");
// ==== net.osi ====
HZ("xf19",
"Encapsulation: each layer wraps the one above in its own header. Those headers are pure overhead, which is why tiny packets are inefficient and why the Maximum Transmission Unit (1500 bytes on Ethernet) leaves 1460 bytes for TCP data.",
"Pair neighbours by zipping the list with itself shifted by one. Efficiency divides by the wire size you already compute. The MTU counts the IP packet, so only the Ethernet header is left out of the subtraction.",
"Blanks: <code>&gt;</code>, <code>1</code>, <code>wire_bytes</code>, <code>!=</code>.");
HZ("nw3",
"Encapsulation: going down the stack, each layer wraps what it received in its own header; going up, each layer strips its own wrapper.",
"Encapsulating is a loop that wraps the current string in <code>name[…]</code>, top layer first so the bottom layer ends up outermost. Decapsulating peels the outermost name off until no wrapper is left, then reverses the list to get top-to-bottom order.",
"<code>for layer in layers: data = layer + \"[\" + data + \"]\"</code>. For decapsulate: while the frame ends with <code>]</code> and contains <code>[</code>, <code>name, frame = frame.split(\"[\", 1)</code>, drop the last character, record the name. Return <code>(names[::-1], frame)</code>.");
HZ("zs13",
"The IPv4 header is a fixed 20-byte layout: version and header length share the first byte, then total length, flags, TTL, protocol, checksum and two 4-byte addresses. Header length is counted in 4-byte words.",
"<code>struct.unpack(\"!BBHHHBBH4s4s\", b[:20])</code> reads all fields big-endian in one go. Split the first byte with <code>&gt;&gt; 4</code> and <code>&amp; 0x0F</code>, multiply the length by 4, and test the DF bit with <code>&amp; 0x4000</code>.",
"Unpack, then build the dict: version <code>vihl &gt;&gt; 4</code>, ihl <code>(vihl &amp; 15) * 4</code>, protocol via <code>{1: \"ICMP\", 6: \"TCP\", 17: \"UDP\"}.get(p, p)</code>, addresses with <code>\".\".join(str(x) for x in src)</code>, and <code>bool(flags &amp; 0x4000)</code>.");
HZ("nf28",
"Each layer's header says how to find the next one: EtherType names the network protocol, the IP protocol field names the transport, and length fields say where each header ends. A dissector peels them off in order, which is decapsulation done on real bytes.",
"Work on slices: <code>ip = frame[14:]</code>, then <code>seg = ip[ihl:total]</code>. Cutting at the IP total length throws away the Ethernet padding; using the header-length fields (not a fixed 20) skips options. <code>struct.unpack(\"!H\", …)</code> reads big-endian 16-bit numbers.",
"Ethernet line; branch on EtherType. IPv4: <code>ihl = (ip[0] &amp; 15) * 4</code>, <code>total = struct.unpack(\"!H\", ip[2:4])[0]</code>, line with <code>ip[8]</code>. TCP: <code>sport, dport, seq = struct.unpack(\"!HHI\", seg[:8])</code>, <code>off = (seg[12] &gt;&gt; 4) * 4</code>, flags from <code>seg[13]</code>, <code>data = seg[off:]</code>. UDP: <code>data = seg[8:length]</code>. Add the payload line if <code>data</code>.");
// ==== net.ip ====
HZ("xf20",
"An IPv4 address is 32 bits written as four bytes, most significant first. A /n prefix means the top n bits are the network part; the mask has those bits set. The all-zeros host (network address) and all-ones host (broadcast) aren't assignable.",
"<code>int_to_ip</code> must emit the highest byte first, so the shift amounts must go from big to small. The mask needs <code>32 - prefix</code> zero bits at the bottom, not <code>prefix</code>. The last usable host is one below the broadcast address.",
"Fix to <code>(24, 16, 8, 0)</code>, <code>0xFFFFFFFF &lt;&lt; (32 - prefix)</code>, and <code>int_to_ip(bcast - 1)</code>.");
HZ("nf29",
"Some address blocks are reserved: private ranges (RFC 1918) are reused inside every home and office behind NAT, loopback never leaves the machine, link-local is what a host gives itself when DHCP fails, and multicast addresses a group.",
"Split into four ints and test the first one or two octets. For prefixes that aren't multiples of 8, convert to a range: /12 on 172.16 covers second octets 16–31; /10 on 100.64 covers 64–127; /4 on 224 covers first octets 224–239.",
"<code>a, b, c, d = map(int, ip.split(\".\"))</code>; test loopback (<code>a == 127</code>), private (<code>a == 10</code>, <code>a == 172 and 16 &lt;= b &lt;= 31</code>, <code>a == 192 and b == 168</code>), link-local, shared (<code>a == 100 and 64 &lt;= b &lt;= 127</code>), multicast (<code>224 &lt;= a &lt;= 239</code>), else public.");
HZ("nw4",
"An address is in a subnet when its first <code>prefix</code> bits equal the network's. A mask with those bits set, ANDed with each address, keeps exactly the network part.",
"Turn each dotted address into a 32-bit int (multiply by 256 and add each octet). Build the mask by shifting all-ones left by <code>32 - prefix</code> and keeping 32 bits. Compare the two ANDed values.",
"<code>mask = (0xFFFFFFFF &lt;&lt; (32 - bits)) &amp; 0xFFFFFFFF</code>; return <code>to_int(ip) &amp; mask == to_int(net) &amp; mask</code>. /0 gives mask 0, so everything matches.");
HZ("nw5",
"The network address has all host bits 0, the broadcast address all host bits 1, and the hosts are everything in between. /31 links and /32 single hosts are special-cased.",
"Convert to an int, AND with the mask for the network, OR with the inverted mask for the broadcast, and convert both back. The block has 2^(32 − prefix) addresses.",
"<code>net = v &amp; mask</code>; <code>bcast = net | (~mask &amp; 0xFFFFFFFF)</code>; <code>size = 2 ** (32 - n)</code>; hosts = <code>size - 2</code> if <code>n &lt; 31</code> else <code>size</code>. Format with shifts 24, 16, 8, 0.");
HZ("nf30",
"Variable-length subnet masking gives each subnet only the space it needs. A subnet must start at a multiple of its own size; handing out the biggest blocks first, back to back, keeps every block aligned automatically.",
"Convert the base to an integer start and end. Sort by (−hosts, name). For each, grow host bits from 2 until 2^bits − 2 ≥ hosts; the prefix is 32 − bits. If <code>cur + size</code> passes the end, raise; else record and move <code>cur</code> on.",
"<code>start = ip_to_int(ip) &amp; mask(p)</code>, <code>end = start + 2 ** (32 - p)</code>. For each sorted need: <code>bits = 2</code>; <code>while 2 ** bits - 2 &lt; hosts: bits += 1</code>; <code>size = 2 ** bits</code>; check <code>cur + size &gt; end</code>; append <code>(name, int_to_ip(cur) + \"/\" + str(32 - bits))</code>; <code>cur += size</code>.");
// ==== net.dns ====
HZ("xf21",
"Every DNS answer carries a TTL: how many seconds a resolver may reuse it. A CNAME says \"this name is an alias, go and look up that one\", and each link of the chain is cached on its own TTL.",
"Freshness compares <code>now</code> with the stored expiry and must fail at the expiry moment itself. The stored expiry is the current time plus the TTL. The loop stops at an A record and otherwise moves on to the alias target.",
"Blanks: <code>&lt;</code>, <code>+</code>, <code>\"A\"</code>, <code>value</code>.");
HZ("nf31",
"A zone file is the source of truth an authoritative DNS server loads. A name can have several records of one type (two A records spread load), and each type means something different: A is IPv4, AAAA IPv6, CNAME an alias, MX a mail server, TXT free text such as SPF rules.",
"Strip the comment first, skip empty lines, then split into name, TTL, class, type and the rest. Compare names after lower-casing and removing a trailing dot, and types after upper-casing.",
"For each line: <code>line = line.split(\";\", 1)[0].strip()</code>; skip if empty; <code>n, ttl, cls, t, value = line.split(None, 4)</code>; if <code>n.lower().rstrip(\".\") == name.lower().rstrip(\".\")</code> and <code>t.upper() == rtype.upper()</code>, append <code>value</code>.");
HZ("nw6",
"A CNAME says a name is an alias for another name; resolving means following aliases until an A record gives an IP. A broken chain or a cycle has no answer.",
"Loop while the name is in the records, remembering the names you have visited. An A record returns its IP; a CNAME moves to its target; revisiting a name means a loop.",
"<code>seen = set()</code>; <code>while name in records and name not in seen:</code> add it, unpack <code>kind, value</code>, return value for A, else <code>name = value</code>. After the loop return None.");
HZ("nw7",
"A DNS cache keeps each answer only for its TTL. Storing the absolute expiry time (now + ttl) makes the freshness check a single comparison.",
"<code>put</code> stores <code>(ip, now + ttl)</code> under the name. <code>get</code> returns the IP only if the entry exists and <code>now</code> is strictly before its expiry.",
"<code>self.d[name] = (ip, now + ttl)</code>; in get, <code>ip, exp = self.d.get(name, (None, 0))</code> and return <code>ip if now &lt; exp else None</code>. TTL 0 is expired at once.");
HZ("nf32",
"Your laptop asks a recursive resolver, and that resolver does the real work iteratively: root says \"ask the .com servers\", .com says \"ask shop.com's name servers\", and they give the answer. Caching the referrals means the next .com name skips the root entirely, which is why the root servers see so little traffic.",
"Keep two caches: answers by name and known zones (seeded with the empty zone → root). To resolve, pick the server of the longest known zone containing the name and loop: count a query; if the server has the record, cache and stop; else find its longest matching delegation, cache it and move there, or return None. Then an A record is the answer and a CNAME recurses with depth + 1.",
"<code>_closest(name)</code>: longest <code>z</code> in <code>self.zones</code> with <code>z == \"\"</code>, <code>name == z</code> or <code>name.endswith(\".\" + z)</code>. In <code>resolve(name, depth=0)</code>: raise if <code>depth &gt; 8</code>; use the cached answer or run the referral loop; then <code>return value</code> for A, else <code>return self.resolve(value, depth + 1)</code>.");
// ==== net.tcpudp ====
HZ("xf22",
"Go-Back-N keeps a window of unacknowledged segments in flight. The receiver ACKs cumulatively, so one loss forces the sender to resend that segment and everything after it. UDP has no such machinery: lost is lost.",
"The window must be clipped at n. All segments transmitted this round have used up their single loss, not only the first. The next round restarts at the earliest loss, because nothing after it was accepted.",
"Fix to <code>end = min(base + window, n)</code>, <code>lost -= set(hit)</code>, <code>base = hit[0] if hit else end</code>.");
HZ("zs14",
"TCP can have only one window of unacknowledged data in flight per round trip, so throughput ≤ window / RTT. The bandwidth-delay product is how much data must be in flight to keep a link busy.",
"Convert units carefully: bytes to bits (× 8), milliseconds to seconds (÷ 1000), bits per second to megabits (÷ 10⁶). For the window, go the other way and round up.",
"<code>round(window_bytes * 8 / (rtt_ms / 1000) / 1e6, 1)</code>; <code>math.ceil(mbps * 1e6 / 8 * rtt_ms / 1000)</code>.");
HZ("nw8",
"A TCP receiver hands bytes to the application strictly in order. Segments ahead of a gap wait in a buffer; the ACK number is the next byte it still needs.",
"Keep <code>nxt</code> (the next expected offset) and a dict of buffered segments by seq. After storing each new segment, drain the buffer while it holds a segment starting at <code>nxt</code>.",
"For each <code>seq, data</code>: if <code>seq &gt;= nxt</code> store <code>buf[seq] = data</code>; then <code>while nxt in buf: chunk = buf.pop(nxt); out += chunk; nxt += len(chunk)</code>. Return <code>(out, nxt)</code>.");
HZ("nf33",
"TCP probes for bandwidth: exponential growth until the slow-start threshold, then additive increase, and multiplicative decrease when loss signals congestion. Duplicate ACKs mean data is still flowing, so Reno halves; a timeout means the pipe may be empty, so it restarts from 1. The sawtooth that results is TCP's famous shape.",
"Write <code>grow(cwnd, ssthresh)</code>: <code>min(cwnd * 2, ssthresh)</code> below the threshold, else <code>cwnd + 1</code>. The trace applies one rule per event and records cwnd. For the round count, loop: send cwnd segments, count a round, grow, until the sent total reaches the target.",
"<code>cwnd_trace</code>: for each event, ack → grow; dup3 → <code>ssthresh = max(cwnd // 2, 2); cwnd = ssthresh</code>; timeout → same ssthresh, <code>cwnd = 1</code>; append. <code>rounds_to_send</code>: <code>sent = rounds = 0; cwnd = 1</code>; <code>while sent &lt; total: sent += cwnd; rounds += 1; cwnd = grow(cwnd, ssthresh)</code>.");
// ==== net.http ====
HZ("xf24",
"HTTP/1.1 framing is the CRLF line ending and the empty line that ends the headers; Content-Length then says how many body bytes follow. Header names are case-insensitive.",
"For the length, turn the body into bytes first. After joining the lines you still need the final line's CRLF plus the empty line. Splitting the status line on at most two spaces keeps \"Not Found\" together. Lowercase header names so lookups don't depend on how the server capitalised them.",
"Blanks: <code>encode</code>, <code>\"\\r\\n\\r\\n\"</code>, <code>2</code>, <code>lower</code>.");
HZ("nf36",
"The first digit of a status code says who is responsible: 4xx means fix the request, 5xx means the server or something behind it failed. Whether a retry is safe depends on whether the first attempt may already have taken effect and on whether repeating the method is harmless.",
"<code>family</code> is a lookup on <code>status // 100</code>. <code>should_retry</code> checks the always-safe codes first, then the maybe-processed codes combined with an idempotent method.",
"<code>{1: \"informational\", ...}.get(status // 100, \"invalid\")</code>. Retry: <code>status in (429, 503)</code> or (<code>status in (408, 500, 502, 504)</code> and <code>method.upper() in IDEMPOTENT</code>).");
HZ("nw10",
"An HTTP/1.1 request is the request line, header lines, an empty line, then the body, with CRLF line endings. Header names are case-insensitive.",
"Split once at the first empty line (<code>\\r\\n\\r\\n</code>) to separate head and body. Split the head into lines: the first gives method, path and version; each other line is a name and value around the first colon.",
"<code>head, _, body = raw.partition(\"\\r\\n\\r\\n\")</code>; <code>method, path, version = lines[0].split(\" \", 2)</code>; for each header <code>name, _, value = line.partition(\":\")</code> and store <code>name.strip().lower()</code> → <code>value.strip()</code>.");
HZ("zs16",
"Chunked encoding lets a server stream a body of unknown length: each chunk is its size in hex, CRLF, the bytes, CRLF, and a zero-size chunk ends it. Extensions after a semicolon on the size line are ignored.",
"Decode with an index: find the CRLF that ends the size line, parse the hex before any <code>;</code>, stop at 0, otherwise take that many bytes and skip them plus their CRLF. Encode by slicing the body and writing each piece's hex size, CRLF, piece, CRLF, then the final <code>0\\r\\n\\r\\n</code>.",
"<code>j = raw.index(b\"\\r\\n\", i)</code>; <code>n = int(raw[i:j].split(b\";\")[0], 16)</code>; <code>body += raw[j + 2:j + 2 + n]</code>; <code>i = j + 2 + n + 2</code>. For encoding use <code>b\"%x\\r\\n\" % len(part) + part + b\"\\r\\n\"</code>.");
HZ("nf37",
"HTTP caching has two parts. <b>Freshness</b>: within max-age a cache answers without asking anyone. <b>Validation</b>: after that it asks \"has it changed since version X?\" with If-None-Match, and a 304 costs a round trip but no body. no-cache means always validate; no-store means don't keep it at all.",
"Keep a dict url → {body, etag, expires}. In <code>get</code>: fresh entry → HIT. Else fetch with the entry's etag (or None). Parse Cache-Control into a TTL (None for no-store). 304 → update <code>expires</code>, REVALIDATED. 200 → store (or drop if no-store), MISS.",
"Policy: <code>None</code> for <code>\"no-store\"</code>, <code>int(cc[8:])</code> for <code>max-age=</code>, else 0. On 304: <code>entry[\"expires\"] = now + ttl</code>. On 200: <code>self.store[url] = {\"body\": body, \"etag\": headers[\"ETag\"], \"expires\": now + ttl}</code> unless ttl is None, in which case <code>self.store.pop(url, None)</code>.");
// ==== net.httpcodes ====
HZ("xf31",
"Status codes tell the client what to do next: 401 means send credentials, 403 means don't bother retrying, 405 means use another method (and Allow lists which), 422 means fix the data, 412 means your copy is out of date.",
"The first blank is the code that goes with WWW-Authenticate. The second is for a valid JSON body missing a required field. The third is the unsupported-method code (it appears again at the bottom). The fourth is for a logged-in user who isn't the owner.",
"Blanks: <code>401</code>, <code>422</code>, <code>405</code>, <code>403</code>.");
HZ("nw18",
"Only some failures are worth retrying: rate limiting and temporary unavailability or gateway errors. And only requests that are safe to repeat (idempotent methods) should be retried automatically.",
"Check membership of the status in the retryable set and of the uppercased method in the idempotent set; both must hold.",
"<code>return status in {429, 502, 503, 504} and method.upper() in {\"GET\", \"HEAD\", \"PUT\", \"DELETE\", \"OPTIONS\"}</code>.");
HZ("zs22",
"Retry-After is either a number of seconds or an HTTP date. A client should wait that long, never a negative amount, and ignore values it can't parse.",
"Find the header case-insensitively. If the stripped value is all digits, that's the answer. Otherwise parse it with <code>email.utils.parsedate_to_datetime</code> (catching errors) and subtract <code>now</code>.",
"<code>v = next((val for k, val in headers.items() if k.lower() == \"retry-after\"), None)</code>; digits → <code>int(v)</code>; else <code>when = parsedate_to_datetime(v)</code> in a try; return <code>max(0, int((when - now).total_seconds()))</code>.");
HZ("nf45",
"Good clients treat status codes as instructions: 3xx says where to go (and whether the method survives), 429 and 503 say \"later\", 502 and 504 say \"maybe later, if repeating is safe\". Exponential backoff with a cap (and Retry-After when given) keeps retries from piling onto a struggling server.",
"Iterate over the scripted responses, counting each as a request. A redirect bumps the redirect counter, maybe changes the method, and continues. Otherwise decide if it's retryable; if not, or if this was the last allowed attempt, return. Else count a retry and add the wait.",
"Retryable: <code>status in (429, 503) or (status in (502, 504) and method in IDEMPOTENT)</code>. Final if <code>not retryable or retries + 1 &gt;= max_attempts</code>. Then <code>retries += 1</code>; wait <code>int(ra)</code> if <code>Retry-After</code> is present, else <code>min(cap, base * 2 ** (retries - 1))</code>.");
