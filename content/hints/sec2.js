// ==== sec.firewall ====
HZ("xh42",
"A first-match firewall walks the rules in order and the first rule that matches both the address range and the port decides. If nothing matches, default deny. Rules allowing 0.0.0.0/0 are the ones to review first.",
"Test <code>addr in network</code>. A rule matches any port when its port is <code>\"*\"</code>. Return <code>\"deny\"</code> after the loop. In <code>open_to_world</code>, compare the CIDR with the string for the whole internet.",
"Blanks: <code>in</code>, <code>\"*\"</code>, <code>\"deny\"</code>, <code>\"0.0.0.0/0\"</code>.");
HZ("nh69",
"Cloud security reviews start by listing what's reachable from the internet. Databases, caches and remote-admin ports open to everyone are critical; anything else besides the web ports deserves a second look.",
"Loop over rules, keep only those with an internet source, skip 80 and 443, and classify the rest by whether the port is sensitive. For services, map critical ports through the dict.",
"<code>WORLD = {\"0.0.0.0/0\", \"::/0\"}</code>; <code>level = \"critical\" if r[\"port\"] in sensitive else \"review\"</code>; services: <code>sorted({sensitive[p] for _, p, lv in audit(rules, sensitive) if lv == \"critical\"})</code>.");
HZ("ze28",
"A stateful firewall records outbound connections and lets in only packets that are replies to them, which is why you rarely need inbound rules on clients. Closing a connection removes its entry.",
"Keep a set of (src, sport, dst, dport) for allowed outbound packets. An inbound packet is a reply if swapping its source and destination gives a tracked connection.",
"Outbound: <code>if dport in self.ports: self.conns.add((src, sport, dst, dport)); return \"allow\"</code>; inbound: <code>return \"allow\" if (dst, dport, src, sport) in self.conns else \"drop\"</code>; close: <code>self.conns.discard(...)</code>.");
HZ("sc12",
"First-match evaluation returns the action of the first rule matching both address range and port, with default deny. A rule is shadowed when an earlier rule matches everything it would (an equal or wider network and the same or any port), so it can never take effect.",
"For <code>decide</code>, parse the address once and test membership in each rule's network plus the port. For <code>shadowed</code>, for each rule j compare with every earlier rule i: shadowed if i's network equals or is a supernet of j's and i's port is \"*\" or equal to j's.",
"<code>if addr in ipaddress.ip_network(cidr) and (p == \"*\" or p == port): return action</code>; shadow test: <code>(ni == nj or ni.supernet_of(nj)) and (pi == \"*\" or pi == pj)</code>, append j and break.");
HZ("nh70",
"Firewall rules form a graph: an edge from source group to destination group. Breadth-first search from the internet gives the shortest compromise chain to each host, which is how attack-path tools (and red teams) reason about lateral movement. A choke point is a rule on every path; removing it disconnects the target.",
"Work at group level: start with distance 0 for \"internet\"; repeatedly, for each rule (g, port, src) where src is reached at distance d and g isn't reached yet, set g's distance to d + 1 (use a queue for BFS order). Then map hosts to their group's distance, ignoring unreached groups (and only groups that actually have hosts count as stepping stones). For choke points, try removing each rule and rerun the search.",
"<code>dist = {\"internet\": 0}; q = deque([\"internet\"])</code>; <code>while q: s = q.popleft(); for g, _, src in rules: if src == s and g not in dist and g in groups_with_hosts: dist[g] = dist[s] + 1; q.append(g)</code>; result <code>{h: dist[g] for h, g in hosts.items() if g in dist}</code>; choke points: <code>[r for r in rules if target not in attack_paths(hosts, [x for x in rules if x != r])]</code> when the target is currently reachable, else [].");
// ==== sec.csrf ====
HZ("xh36",
"SameSite=Lax withholds cookies from cross-site subrequests and POSTs but allows top-level GET navigations. Tokens must be compared in constant time and must both be present. The Origin header of a state-changing request must be your own site. Safe methods don't change state, so they skip the checks.",
"Compare the mode with the Lax value. Use hmac's constant-time digest comparison function. The Origin check is an equality. The safe-method test uses the tuple defined at the top.",
"Blanks: <code>\"Lax\"</code>, <code>compare_digest</code>, <code>==</code>, <code>SAFE</code>.");
HZ("nh60",
"Same-site is looser than same-origin: subdomains of one registrable domain are the same site. The public suffix list stops this from going too far: alice.github.io and bob.github.io are different sites because github.io is a public suffix where anyone can register a name. Modern browsers also compare the scheme.",
"Parse the host and scheme with <code>urlsplit</code>. If the host is an IP address, the site is the host. Otherwise find the longest suffix that matches whole labels at the end of the host. The registrable domain is that suffix plus the label just before it; if there is no label before it, use the host.",
"<code>labels = host.split(\".\")</code>; for <code>i in range(len(labels))</code>: <code>cand = \".\".join(labels[i:])</code>; the first i where <code>cand in suffixes</code> gives the longest suffix; registrable = <code>\".\".join(labels[i - 1:])</code> if i &gt; 0 else host.");
HZ("ze24",
"Server-side CSRF checks for unsafe methods: verify where the request came from (Origin, or Referer as a fallback; reject if both are missing) and require a double-submit token that matches in constant time. Safe methods pass.",
"Return True for GET, HEAD and OPTIONS. If Origin is present it must equal the site; else if Referer is present it must start with site + \"/\" (so lookalike hosts fail); else reject. Then require a non-empty cookie token equal to the header token.",
"<code>if req[\"origin\"] is not None: if req[\"origin\"] != site: return False</code>; <code>elif req[\"referer\"] is not None: if not req[\"referer\"].startswith(site + \"/\"): return False</code>; <code>else: return False</code>; <code>c, h = req[\"cookie_token\"] or \"\", req[\"header_token\"] or \"\"</code>; <code>return bool(c) and hmac.compare_digest(c, h)</code>.");
HZ("sc4",
"Whether a forged request carries the session depends on the cookie's SameSite mode: Strict only same-site, Lax also cross-site top-level GET navigations, None always. A state-changing request additionally needs a valid synchroniser token, compared in constant time.",
"<code>cookie_sent</code>: None or same-site → True; otherwise Lax with a top-level GET. <code>csrf_ok</code>: both tokens present and equal by <code>hmac.compare_digest</code>. <code>request_allowed</code>: the cookie must be sent (top-level GET = top_level and method GET); safe methods then pass; others need the token.",
"<code>if samesite == \"None\" or site_of_page == site_of_target: return True</code>; <code>return samesite == \"Lax\" and top_level_get</code>. <code>expected = session.get(\"csrf\")</code>; <code>return bool(expected and form_token) and hmac.compare_digest(expected, form_token)</code>.");
HZ("nh61",
"Fetch Metadata headers tell the server whether a request came from its own pages, a sibling subdomain, the user directly, or another site, and what kind of request it is. Rejecting unexpected cross-site requests on the server blocks CSRF, cross-site script inclusion and many side-channel leaks in one place, while still allowing people to follow links to your site.",
"Fetch <code>site</code>, <code>mode</code> and <code>dest</code> from the headers. Check the rules in order and return as soon as one decides: missing site → True; same-origin or none → True; same-site → not strict; navigate + GET + dest not object/embed → True; path allow-listed → True; else False. <code>audit</code> counts results and collects blocked paths in a set.",
"<code>h = req[\"headers\"]; site = h.get(\"sec-fetch-site\")</code>; <code>if site is None or site in (\"same-origin\", \"none\"): return True</code>; <code>if site == \"same-site\": return not strict</code>; <code>if h.get(\"sec-fetch-mode\") == \"navigate\" and req[\"method\"] == \"GET\" and h.get(\"sec-fetch-dest\") not in (\"object\", \"embed\"): return True</code>; <code>return req[\"path\"] in cross_origin_paths</code>.");
// ==== sec.publickey ====
HZ("xh40",
"Diffie–Hellman: each side publishes g to its secret power and raises the other's public value to its own secret, reaching the same number. RSA: the private exponent is the modular inverse of the public one, and a signature verifies when raising it to the public exponent gives back the message.",
"Use p as the modulus in <code>dh_public</code>. In <code>dh_shared</code> the base is the other side's public value. <code>pow(e, -1, phi)</code> computes the inverse. Verification is an equality.",
"Blanks: <code>p</code>, <code>other</code>, <code>-1</code>, <code>==</code>.");
HZ("nh66",
"A browser accepts a certificate only if it's within its validity period, chains to a trusted root, and one of its names covers the host. Wildcards are deliberately narrow: one whole leftmost label, never partial labels or deeper subdomains.",
"Lowercase both. If they're equal, match. If the pattern starts with <code>*.</code>, split both on dots: same number of labels and identical labels after the first. Any other <code>*</code> means no match. For <code>cert_ok</code>, check dates, then whether any name matches.",
"<code>p, h = pattern.lower(), host.lower()</code>; <code>if p == h: return True</code>; <code>if not p.startswith(\"*.\") or \"*\" in p[1:]: return False</code>; <code>pl, hl = p.split(\".\"), h.split(\".\")</code>; <code>return len(pl) == len(hl) and pl[1:] == hl[1:]</code>.");
HZ("sc10",
"In Diffie–Hellman both sides compute g^(ab) mod p from the other's public value. An active attacker who swaps in their own public value ends up sharing one key with each side, which is why key exchange must be authenticated.",
"<code>dh_public</code> and <code>dh_shared</code> are single <code>pow</code> calls. For <code>mitm</code>, compute the attacker's public value M; Alice's key is M^a, Bob's is M^b; the attacker computes A^m and B^m from the real public values.",
"<code>M = dh_public(g, p, m)</code>; <code>alice_key = dh_shared(M, p, a)</code>; <code>bob_key = dh_shared(M, p, b)</code>; <code>attacker = (dh_shared(dh_public(g, p, a), p, m), dh_shared(dh_public(g, p, b), p, m))</code>.");
HZ("sc9",
"RSA: n = p·q, φ = (p−1)(q−1), the public exponent e and private exponent d satisfy e·d ≡ 1 (mod φ). Encrypting and verifying use e; decrypting and signing use d. All operations are modular exponentiation.",
"Compute n and φ, get d with <code>pow(e, -1, phi)</code>, and return ((n, e), (n, d)). Each other function unpacks its key and calls three-argument <code>pow</code>. Verification compares sᵉ mod n with the message.",
"<code>encrypt: pow(m, e, n)</code>; <code>decrypt: pow(c, d, n)</code>; <code>sign: pow(m, d, n)</code>; <code>verify: pow(s, e, n) == m</code>.");
// ==== sec.ddos ====
HZ("xh41",
"A token bucket refills continuously at <code>rate</code> per second up to <code>capacity</code>; each request spends one token. That allows bursts up to the capacity and a steady rate afterwards. Each client key gets its own bucket.",
"Clamp the refilled amount with <code>min</code>. Allow the request when at least one token is available, and subtract one. Return 429 when the bucket says no.",
"Blanks: <code>min</code>, <code>1</code>, <code>-=</code>, <code>429</code>.");
HZ("nh67",
"A fixed-window limiter is the simplest per-client limit: count requests per key per interval, reject above the limit, and tell clients when to retry (HTTP 429 with Retry-After) so well-behaved ones back off instead of hammering.",
"Keep a dict from (key, window index) to a count and another of rejections per key. In <code>hit</code>, increment the count; if it exceeds the limit, record a rejection and return 429 with <code>(w + 1) * window - t</code>.",
"<code>w = t // self.window</code>; <code>c = self.counts[(key, w)] = self.counts.get((key, w), 0) + 1</code>; <code>if c &lt;= self.limit: return (200, 0)</code>; <code>self.rej[key] = self.rej.get(key, 0) + 1</code>; <code>return (429, (w + 1) * self.window - t)</code>; <code>stats</code>: <code>dict(sorted(self.rej.items()))</code>.");
HZ("ze27",
"A SYN flood leaves many handshakes half-open (SYN received, no final ACK). Tracking per-source half-open handshakes that are still recent shows which sources are flooding.",
"Replay events up to <code>now</code>, keeping a list of open SYN times per source: append on SYN, remove the oldest on ACK. At the end count, per source, the open SYNs with <code>now - t &lt;= timeout</code> and report sources whose count exceeds the limit.",
"<code>for t, src, kind in events: if t &gt; now: break; q = open_.setdefault(src, []); q.append(t) if kind == \"SYN\" else (q.pop(0) if q else None)</code>; <code>sorted(s for s, q in open_.items() if sum(1 for t in q if now - t &lt;= timeout) &gt; limit)</code>.");
HZ("sc11",
"Brute-force protection counts failed logins per IP in a sliding window and bans the IP for a while once the limit is reached. Blocked attempts aren't counted, and a successful login clears the failures.",
"Keep a dict of failure times and a dict of ban-until times per IP. If t is before the ban end, return blocked. On success, clear failures. On failure, keep failures newer than t − window, add t, and if the count reaches the limit, set the ban end to t + ban and clear the list. The attempt that hits the limit is still allowed.",
"<code>if t &lt; self.until.get(ip, -1): return \"blocked\"</code>; <code>f = [x for x in self.fails.get(ip, []) if x &gt; t - self.window] + [t]</code>; <code>if len(f) &gt;= self.max: self.until[ip] = t + self.ban; f = []</code>; <code>self.fails[ip] = f</code>.");
HZ("nh68",
"A sliding-window counter approximates 'requests in the last N seconds' with two numbers per key: it assumes the previous window's requests were spread evenly and counts only the part still inside the sliding window. Botnets often come from many addresses in the same networks, so aggregating by subnet (or ASN) reveals floods that per-IP limits miss.",
"For each key keep (w, cur, prev). On a request at t with index nw = t // window: if nw == w + 1, set prev = cur, cur = 0; if nw &gt; w + 1, set both to 0; update w. Compute the estimate and allow if estimate + 1 ≤ limit, incrementing cur. For subnets, map each IP to its first three octets, keep a deque of timestamps per subnet, pop those ≤ t − window, and flag when the length exceeds the threshold.",
"<code>est = prev * (1 - (t % window) / window) + cur</code>; <code>if est + 1 &lt;= limit: cur += 1</code>. Subnet: <code>net = \".\".join(ip.split(\".\")[:3]) + \".0/24\"</code>; <code>q = qs.setdefault(net, deque()); q.append(t); while q[0] &lt;= t - window: q.popleft()</code>; <code>if len(q) &gt; threshold: flagged.add(net)</code>.");
// ==== sec.zerotrust ====
HZ("xh43",
"Zero trust: the decision depends only on identity, device and freshness of authentication, never on where the request comes from; unknown resources are denied; and stale authentication triggers step-up.",
"The first check allows anything from 10.x addresses. <code>policy.get(app, req[\"groups\"])</code> makes an unknown app allow the user's own groups. The MFA comparison is reversed, asking fresh sessions to step up and letting stale ones through.",
"Delete the IP check; return \"deny\" when <code>req[\"app\"] not in policy</code> (or default to an empty list); use <code>req[\"mfa_age_min\"] &gt; 60</code>.");
HZ("ze29",
"Device posture decides how much access a device gets: fully compliant devices get everything, encrypted but unmanaged devices on a current OS get web-only access, and everything else is blocked.",
"Compare dotted versions as integer tuples padded to the same length. Unknown OS is blocked. Check the full-access conditions first, then the limited ones.",
"<code>ver = lambda s: tuple(int(x) for x in s.split(\".\"))</code>; pad with zeros before comparing; <code>if managed and encrypted and edr_running and os_ok and days_since_patch &lt;= 14: return \"full\"</code>; <code>if encrypted and os_ok: return \"limited\"</code>.");
HZ("sc13",
"An access proxy combines several signals: entitlement (group membership), risk, device posture for sensitive apps, and authentication freshness. Hard failures deny; softer ones ask for step-up; every failed check is reported as a reason.",
"Deny with \"unknown app\" if the app isn't in the policy. Collect deny reasons (no shared group, high risk, and for high-sensitivity apps each failed device check) and step-up reasons (stale MFA for sensitive apps, medium risk). Deny if any deny reasons (listing all reasons), else step up if any, else allow.",
"<code>if not set(user[\"groups\"]) &amp; set(app[\"groups\"]): deny.append(\"not in group\")</code>; device loop over <code>((\"managed\", \"unmanaged device\"), (\"os_patched\", \"unpatched\"), (\"disk_encrypted\", \"unencrypted\"))</code>; <code>if deny: return \"deny\", deny + step</code>.");
HZ("nh71",
"Zero trust re-evaluates access on every request using current signals, instead of trusting a session for a day. Just-in-time grants expire on their own, revocation takes effect immediately, device health can change mid-session, and unusual context (a new country) or stale MFA asks for more proof.",
"Use dicts keyed by user: <code>healthy</code>, <code>mfa_at</code>, <code>grants</code> (user → {app: end}), <code>country</code>. Dispatch on the event type. For a request, check health and that <code>t &lt; grants[user][app]</code>; then step up if there's no MFA time or <code>t - mfa_at &gt; 3600</code>, or the last country exists and differs; else allow and record the country.",
"<code>end = grants.get(user, {}).get(app)</code>; <code>if not healthy.get(user, False) or end is None or t &gt;= end: out.append(\"deny\")</code>; <code>elif user not in mfa_at or t - mfa_at[user] &gt; 3600 or (user in country and country[user] != c): out.append(\"step_up\")</code>; <code>else: out.append(\"allow\"); country[user] = c</code>.");
// ==== sec.supply ====
HZ("xh44",
"Dependency checks compare versions numerically against advisory ranges (introduced inclusive, fixed exclusive) and verify each downloaded file against the hash recorded in the lockfile.",
"Convert each part with <code>int</code>. The lower bound uses less-than-or-equal. Use <code>hashlib.sha256</code>. Add a mismatch finding when <code>hash_ok</code> is false.",
"Blanks: <code>int</code>, <code>&lt;=</code>, <code>sha256</code>, <code>not</code>.");
HZ("nh72",
"Reproducible, tamper-resistant installs need every dependency pinned to an exact version and its file hash recorded, and no arbitrary URLs that bypass the registry and its checks.",
"Split into lines with numbers; skip comments and blanks. Extract the name with a regex up to the first special character. Check pinning with a regex requiring <code>==</code> followed by a version character (so <code>===</code> fails), check the hash with <code>--hash=sha256:[0-9a-fA-F]{64}</code>, and check for <code>://</code>.",
"<code>name = re.match(r\"[^=&lt;&gt;!~@ ;\\[]+\", line).group(0).strip().lower()</code>; <code>pinned = re.match(r\"^[^=&lt;&gt;!~@ ;\\[]+ *(\\[[^\\]]*\\])? *== *[^=\\s]\", line)</code> (extras such as <code>[socks]</code> and spaces are allowed); <code>hashed = re.search(r\"--hash=sha256:[0-9a-fA-F]{64}\\b\", line)</code>.");
HZ("ze30",
"Typosquats sit one keystroke away from popular names (a swapped, missing or extra letter) or differ only in case and separators. Levenshtein distance 1 and normalised-name equality catch both.",
"Write the dynamic-programming edit distance with one rolling row. Normalise names by lowercasing and collapsing runs of <code>-</code>, <code>_</code> and <code>.</code> to one dash. For each dependency not itself popular, compare with each popular name.",
"<code>cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))</code>; <code>norm = re.sub(r\"[-_.]+\", \"-\", n.lower())</code>; <code>if lev(d, p) == 1 or (norm(d) == norm(p) and d != p): out.add((d, p))</code>.");
HZ("sc14",
"A dependency audit does two things: match each locked version against advisory ranges (introduced inclusive, fixed exclusive, compared numerically) and verify each downloaded artefact's SHA-256 against the lockfile.",
"Parse versions into int tuples. For each locked package, add a vulnerable finding for every matching advisory, and a hash-mismatch finding when the artefact exists and its hash differs. Sort the findings (with None present, sort by <code>str</code>).",
"<code>if p == pkg and parse_version(intro) &lt;= v &lt; parse_version(fixed): out.append((pkg, \"vulnerable\", adv_id))</code>; <code>if pkg in artifacts and hashlib.sha256(artifacts[pkg]).hexdigest() != digest: out.append((pkg, \"hash mismatch\", None))</code>; <code>sorted(out, key=str)</code>.");
HZ("nh73",
"Most vulnerabilities arrive through transitive dependencies you never chose directly. Showing the shortest chain from your app tells you which direct dependency to upgrade. Dependency confusion is a resolution problem: if a public package shares an internal name with a higher version, a resolver that picks the highest version installs the public one.",
"BFS from the root with a parent map (skip already-visited nodes to handle cycles and keep the first, shortest path). For every visited node, split name and version and check each advisory. Rebuild the path by following parents back to the root. For confusion, compare the internal version with the maximum public version as tuples.",
"<code>parent = {root: None}; q = deque([root])</code>; <code>for d in graph.get(n, []): if d not in parent: parent[d] = n; q.append(d)</code>; path: <code>p = []; x = node; while x is not None: p.append(x); x = parent[x]; p.reverse()</code>. Confusion: <code>max(v(x) for x in public[name]) &gt; v(internal[name])</code>.");
// ==== sec.secrets ====
HZ("xh46",
"Log redaction must catch every occurrence, in any letter case, and every authentication scheme; a redactor that misses one variant leaks exactly the secrets that matter.",
"<code>count=1</code> stops after the first sensitive pair. The pattern is case-sensitive, so PASSWORD or Secret pass through. The Authorization pattern only matches Basic, so Bearer tokens leak.",
"Compile <code>PAIR</code> with <code>re.IGNORECASE</code>, drop <code>count=1</code>, and use <code>(Authorization: ).*</code>.");
HZ("ze32",
"Random secrets have high Shannon entropy (many distinct characters, evenly used), while words and repeated characters don't. Scanning for long tokens above an entropy threshold finds keys of unknown formats.",
"Compute entropy from character counts and round to two decimals (return 0.0 for empty strings). Find tokens with a regex for the allowed characters and the minimum length, deduplicate with a set, filter by entropy and sort.",
"<code>round(-sum(c / n * math.log2(c / n) for c in Counter(s).values()), 2) + 0.0</code>; <code>toks = set(re.findall(r\"[A-Za-z0-9+/=_-]{%d,}\" % min_len, text))</code>; <code>sorted(t for t in toks if entropy(t) &gt;= threshold)</code>.");
HZ("nh76",
"Structured logging makes redaction reliable: instead of guessing with regexes over text, walk the data and blank any field whose name marks it as sensitive, at any depth, before it's serialised. Note the rule is about keys, not values.",
"Write a recursive function. For dicts, build a new dict: if any word appears in the lowercased key, the value becomes the marker; otherwise recurse into the value. For lists, recurse into each item. Return other values unchanged. For <code>leaks</code>, use the same walk but collect paths, passing the path prefix down.",
"<code>if isinstance(obj, dict): return {k: (\"[REDACTED]\" if any(w in k.lower() for w in keys) else redact(v, keys)) for k, v in obj.items()}</code>; lists: <code>[redact(x, keys) for x in obj]</code>. <code>leaks</code>: a helper <code>walk(o, path)</code> appending <code>path + [str(k)]</code> joined by dots.");
HZ("sc16",
"Secret scanners combine known-format rules (cloud keys, private key headers, tokens with fixed prefixes) with entropy checks on long random-looking strings assigned to suspicious variable names.",
"Shannon entropy is −Σ p·log₂ p over character frequencies. For each line, try the format regexes in order; if none matches, look for an assignment of a long quoted token to a variable whose name contains key, secret, token or password, and check its entropy.",
"<code>kind = next((k for k, rx in RULES if rx.search(line)), None)</code>; <code>m = ASSIGN.search(line)</code>; <code>if m and re.search(\"key|secret|token|password\", m.group(1), re.I) and entropy(m.group(2)) &gt;= 4.0: kind = \"high_entropy\"</code>.");
HZ("nh77",
"Git keeps every version of every file. A secret removed in a later commit is still in history, in every clone and fork, so scanners must check history and the only real fix is revoking the secret. Knowing whether it's still in HEAD tells you how urgent the code change is, but not whether rotation is needed: it always is.",
"Keep <code>tree = {}</code>. For each commit, apply changes (delete on None) and scan each new content for tokens with a regex, keeping those with length ≥ 20 and entropy ≥ 4.0. Record the first (commit, path) per secret. After replaying, collect the secrets present in the final tree's files to decide the status.",
"<code>for tok in re.findall(r\"[A-Za-z0-9+/=_-]{20,}\", content): if entropy(tok) &gt;= 4.0 and tok not in first: first[tok] = (cid, path)</code>; <code>head = {t for c in tree.values() for t in tokens(c)}</code>; <code>must_rotate</code>: <code>sorted(s for s, *_ in history_secrets(commits) if s not in revoked)</code>.");
