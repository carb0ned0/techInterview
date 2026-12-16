// Practice for the security lessons: injection, XSS, CSRF, access control, password
// storage, HMAC webhooks, toy RSA and Diffie-Hellman, rate limiting, firewall rules,
// zero-trust policy, supply-chain checks, SSRF and path traversal, and secret scanning
// as small runnable Python problems, plus open-ended questions and exercises.

// ---------- sec.sqli ----------
P({id:"sc1",tp:"eng",c:"sec.sqli",t:"Exploit and fix a SQL injection",d:"M",pr:1,p:`The setup creates an in-memory sqlite3 database with a users table. <code>login_unsafe(db, name, pw)</code> builds SQL with string formatting (given). (1) Write <code>PAYLOAD</code>: a username that logs in as admin without knowing the password. (2) Write <code>login_safe(db, name, pw)</code> using parameter placeholders (?), returning the username or None.`,
sig:"login_safe(db, name, pw)",st:R`PAYLOAD = ""

def login_safe(db, name, pw):
    pass`,
setup:R`import sqlite3
DB = sqlite3.connect(":memory:")
DB.execute("CREATE TABLE users (name TEXT, pw TEXT)")
DB.executemany("INSERT INTO users VALUES (?, ?)", [("admin", "s3cret!"), ("ann", "hunter2")])
def login_unsafe(db, name, pw):
    q = "SELECT name FROM users WHERE name = '" + name + "' AND pw = '" + pw + "'"
    row = db.execute(q).fetchone()
    return row[0] if row else None`,
T:[["login_unsafe(DB, PAYLOAD, 'anything')","'admin'"],["login_safe(DB, PAYLOAD, 'anything')","None"],["login_safe(DB, 'ann', 'hunter2')","'ann'"],["login_safe(DB, 'ann', \"' OR '1'='1\")","None"]],
h:[`Close the string and comment out the rest: admin'--`],
sol:R`PAYLOAD = "admin'--"

def login_safe(db, name, pw):
    row = db.execute("SELECT name FROM users WHERE name = ? AND pw = ?", (name, pw)).fetchone()
    return row[0] if row else None`,
why:`With string building, the payload turns the query into <code>WHERE name = 'admin'--' AND pw = ...</code>: everything after -- is a comment. Parameterised queries send data separately from the SQL, so input can never change the query's structure. (Real apps also hash passwords: see the password lessons.)`,
w:["Escaping quotes by hand or blocklisting words like OR.","Never build SQL from strings: use placeholders.",["See how input becomes SQL syntax","Craft a payload that comments out the password check","Use ? placeholders with a parameter tuple"],"Table and column names can't be parameters: allowlist them."]});

// ---------- sec.xss ----------
P({id:"sc2",tp:"eng",c:"sec.xss",t:"Sanitise user HTML with an allowlist",d:"H",pr:1,p:`Comments may contain a little formatting. Write <code>sanitize(html)</code> using html.parser: keep only tags b, i, em, strong, p, a and br; drop every other tag but keep its text — except the contents of script and style, which are dropped entirely. Keep only the href attribute on a, and only if it starts with http://, https:// or mailto: (otherwise drop the attribute). Escape all text and attribute values (&amp;, &lt;, &gt;, "). Output tags in lowercase with attributes in double quotes.`,
sig:"sanitize(html)",
T:[["sanitize('<p>Hello <b>world</b><script>alert(1)</script></p>')","'<p>Hello <b>world</b></p>'"],["sanitize('<a href=\"javascript:alert(1)\" onclick=\"x()\">click</a>')","'<a>click</a>'"],["sanitize('<a href=\"https://ok.com/?a=1&b=2\">ok</a><img src=x onerror=alert(1)>')","'<a href=\"https://ok.com/?a=1&amp;b=2\">ok</a>'"],["sanitize('<div>5 &lt; 6</div><br>')","'5 &lt; 6<br>'"]],
h:[`Track depth inside script/style to skip their data. HTMLParser unescapes entities in text and attributes (convert_charrefs=True), so re-escape on output.`],
sol:R`from html.parser import HTMLParser
ALLOWED = {"b", "i", "em", "strong", "p", "a", "br"}
def _esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

def sanitize(html):
    out, skip = [], [0]
    class S(HTMLParser):
        def handle_starttag(self, tag, attrs):
            if tag in ("script", "style"):
                skip[0] += 1
            elif tag in ALLOWED and not skip[0]:
                a = ""
                if tag == "a":
                    href = dict(attrs).get("href") or ""
                    if href.lower().startswith(("http://", "https://", "mailto:")):
                        a = ' href="' + _esc(href) + '"'
                out.append("<" + tag + a + ">")
        def handle_endtag(self, tag):
            if tag in ("script", "style"):
                skip[0] = max(0, skip[0] - 1)
            elif tag in ALLOWED and tag != "br" and not skip[0]:
                out.append("</" + tag + ">")
        def handle_data(self, data):
            if not skip[0]:
                out.append(_esc(data))
    p = S()
    p.feed(html)
    p.close()
    return "".join(out)`,
why:`When users may submit formatting, escaping everything isn't enough, and blocklists ("remove &lt;script&gt;") always miss something: event handler attributes, javascript: URLs, SVG tricks. An allowlist of tags, attributes and URL schemes is the only safe approach. In production use a maintained sanitizer (DOMPurify, bleach/nh3) plus a Content Security Policy.`,
w:["Removing '<script>' with a regex; attackers use onerror, javascript: URLs and odd encodings.","Parse, keep only allowlisted tags and attributes, escape everything else.",["Parse with a real HTML parser","Allowlist tags; drop script/style contents","Allowlist href schemes; escape text and attributes"],"Event handler attributes like onclick must never survive."]});

P({id:"sc3",tp:"eng",c:"sec.xss",t:"Build a Content Security Policy",d:"M",pr:1,p:`Write <code>allowed(csp, kind, source, page_origin)</code> deciding whether a CSP header permits loading a resource. <code>csp</code> is a header string like <code>"default-src 'self'; script-src 'self' https://cdn.example; img-src *"</code>. <code>kind</code> is "script", "img", "style" or "connect"; use the <code>kind-src</code> directive if present, else <code>default-src</code>, else allow. <code>source</code> is a URL origin like "https://cdn.example", or "inline" for inline code. Sources: <code>'self'</code> matches page_origin, <code>*</code> matches any URL (not inline), <code>'unsafe-inline'</code> allows inline, an origin matches exactly, and <code>'none'</code> matches nothing.`,
sig:"allowed(csp, kind, source, page_origin)",
setup:R`CSP = "default-src 'self'; script-src 'self' https://cdn.example; img-src *; style-src 'self' 'unsafe-inline'; object-src 'none'"
ME = "https://app.example"`,
T:[["allowed(CSP, 'script', 'https://cdn.example', ME)","True"],["allowed(CSP, 'script', 'inline', ME)","False"],["allowed(CSP, 'script', 'https://evil.example', ME)","False"],["allowed(CSP, 'img', 'https://anything.io', ME)","True"],["allowed(CSP, 'style', 'inline', ME)","True"],["allowed(CSP, 'connect', 'https://app.example', ME)","True"],["allowed('', 'script', 'inline', ME)","True"]],
h:[`Split on ";", then each directive on whitespace: name, then sources.`],
sol:R`def allowed(csp, kind, source, page_origin):
    directives = {}
    for part in csp.split(";"):
        words = part.split()
        if words:
            directives[words[0]] = words[1:]
    sources = directives.get(kind + "-src", directives.get("default-src"))
    if sources is None:
        return True
    for s in sources:
        if s == "'none'":
            continue
        if source == "inline":
            if s == "'unsafe-inline'":
                return True
        elif s == "*" or s == source or (s == "'self'" and source == page_origin):
            return True
    return False`,
why:`A CSP is defence in depth against XSS: even if an attacker injects a script tag, the browser refuses to run inline code or scripts from unlisted origins. Strict policies use nonces or hashes instead of 'unsafe-inline'. Deploy with Content-Security-Policy-Report-Only first to find breakage.`,
w:["Relying only on escaping, so one missed spot means full XSS.","Tell the browser which sources may run code and load content.",["Parse directives","Pick the specific directive or default-src","Match 'self', *, origins, 'unsafe-inline'"],"Allowing 'unsafe-inline' for scripts removes most of the protection."]});

// ---------- sec.csrf ----------
P({id:"sc4",tp:"eng",c:"sec.csrf",t:"Will the cookie be sent? (SameSite and CSRF tokens)",d:"M",pr:1,p:`Write <code>cookie_sent(samesite, site_of_page, site_of_target, top_level_get)</code>: "Strict" sends only for same-site requests; "Lax" also for cross-site top-level GET navigations; "None" always. Then <code>csrf_ok(session, form_token)</code> checking a synchronizer token with hmac.compare_digest (False if either is missing), and <code>request_allowed(...)</code> combining them: <code>request_allowed(samesite, page_site, target_site, method, top_level, session, form_token)</code> returns True only if the cookie is sent (top_level_get = top_level and method == "GET") and, for state-changing methods (not GET/HEAD), the token is valid.`,
sig:"request_allowed(samesite, page_site, target_site, method, top_level, session, form_token)",st:R`import hmac

def cookie_sent(samesite, site_of_page, site_of_target, top_level_get):
    pass

def csrf_ok(session, form_token):
    pass

def request_allowed(samesite, page_site, target_site, method, top_level, session, form_token):
    pass`,
setup:R`SESSION = {"user": "ann", "csrf": "t0k3n"}`,
T:[["cookie_sent('Lax', 'evil.com', 'bank.com', True)","True"],["cookie_sent('Lax', 'evil.com', 'bank.com', False)","False"],["cookie_sent('Strict', 'evil.com', 'bank.com', True)","False"],["request_allowed('None', 'evil.com', 'bank.com', 'POST', False, SESSION, None)","False"],["request_allowed('Lax', 'bank.com', 'bank.com', 'POST', False, SESSION, 't0k3n')","True"],["request_allowed('Lax', 'evil.com', 'bank.com', 'POST', True, SESSION, 't0k3n')","False"]],
h:[`csrf_ok: session.get("csrf") and form_token must both be truthy.`],
sol:R`import hmac

def cookie_sent(samesite, site_of_page, site_of_target, top_level_get):
    if samesite == "None" or site_of_page == site_of_target:
        return True
    return samesite == "Lax" and top_level_get

def csrf_ok(session, form_token):
    expected = session.get("csrf")
    return bool(expected and form_token) and hmac.compare_digest(expected, form_token)

def request_allowed(samesite, page_site, target_site, method, top_level, session, form_token):
    if not cookie_sent(samesite, page_site, target_site, top_level and method == "GET"):
        return False
    if method in ("GET", "HEAD"):
        return True
    return csrf_ok(session, form_token)`,
why:`CSRF tricks a logged-in user's browser into sending a request (a hidden form POST to bank.com/transfer) with their cookies. SameSite=Lax (now the browser default) blocks most cross-site POSTs; CSRF tokens prove the request came from your own page. GET requests must never change state, since Lax still sends cookies on top-level GET links.`,
w:["Assuming that because the user is logged in, every request is intentional.","Don't send cookies cross-site (SameSite) and require a token the attacker can't read.",["SameSite rules","Constant-time token check","Require the token for state-changing methods"],"Never change state on GET."]});

// ---------- sec.authz ----------
P({id:"sc5",tp:"eng",c:"sec.authz",t:"Role and ownership checks (fix the IDOR)",d:"M",pr:1,p:`Roles grant permissions: <code>ROLES = {"viewer": {"read"}, "editor": {"read", "write"}, "admin": {"read", "write", "delete", "manage"}}</code>. Write <code>can(user, action, doc)</code>: users are dicts with <code>id</code>, <code>role</code> and <code>org</code>; docs have <code>owner</code>, <code>org</code> and <code>shared_with</code> (list of user ids). Rules: users never access documents of another org; admins may do anything allowed by their role within their org; others may read a doc if they own it or it's shared with them, and write only if they own it and their role allows write; "delete" and "manage" need the permission. Default deny.`,
sig:"can(user, action, doc)",
setup:R`ROLES = {"viewer": {"read"}, "editor": {"read", "write"}, "admin": {"read", "write", "delete", "manage"}}
ANN = {"id": 1, "role": "editor", "org": "acme"}
BO = {"id": 2, "role": "viewer", "org": "acme"}
CY = {"id": 3, "role": "admin", "org": "acme"}
EVE = {"id": 4, "role": "admin", "org": "other"}
DOC = {"owner": 1, "org": "acme", "shared_with": [2]}`,
T:[["[can(ANN, a, DOC) for a in ['read', 'write', 'delete']]","[True, True, False]"],["[can(BO, a, DOC) for a in ['read', 'write']]","[True, False]"],["[can(CY, a, DOC) for a in ['read', 'delete', 'manage']]","[True, True, True]"],["can(EVE, 'read', DOC)","False"],["can({'id': 5, 'role': 'editor', 'org': 'acme'}, 'read', DOC)","False"],["can({'id': 6, 'role': 'intern', 'org': 'acme'}, 'read', DOC)","False"]],
h:[`Check org first, then role permissions (unknown roles get none), then ownership or sharing.`],
sol:R`def can(user, action, doc):
    if user["org"] != doc["org"]:
        return False
    perms = ROLES.get(user["role"], set())
    if action not in perms:
        return False
    if user["role"] == "admin":
        return True
    owner = doc["owner"] == user["id"]
    if action == "read":
        return owner or user["id"] in doc["shared_with"]
    if action == "write":
        return owner
    return False`,
why:`Broken access control is #1 in the OWASP Top 10. The classic bug is an IDOR: GET /docs/1234 checks that you're logged in but not that doc 1234 is yours, so changing the number leaks others' data. Every request needs both a role check and an object-level check, with deny by default and tenant isolation first.`,
w:["Checking only that the user is logged in, or hiding buttons in the UI.","Centralise authorisation: tenant, role permission, then object ownership; default deny.",["Same org or deny","Role must grant the action","Owner/shared rules for non-admins"],"Unknown roles must get no permissions."]});

// ---------- sec.passwords ----------
P({id:"sc6",tp:"eng",c:"sec.passwords",t:"Hash and verify passwords properly",d:"M",pr:1,p:`First write <code>pbkdf2(pw_bytes, salt, iterations)</code> yourself with <code>hmac</code> (the browser's Python has no hashlib.pbkdf2_hmac): for a 32-byte key, U₁ = HMAC-SHA256(pw, salt + (1).to_bytes(4, "big")), each next Uᵢ = HMAC-SHA256(pw, Uᵢ₋₁), and the key is U₁ XOR U₂ XOR … XOR U_iterations. Then <code>hash_password(pw, salt, iterations=100000)</code> returning a string <code>"pbkdf2_sha256$iterations$salt_hex$hash_hex"</code>. Write <code>verify(pw, stored)</code> that parses the stored string, recomputes and compares with hmac.compare_digest. Write <code>needs_rehash(stored, min_iterations)</code>, True if the stored hash used fewer iterations (so it can be upgraded at next login).`,
sig:"hash_password(pw, salt, iterations=100000)",st:R`import hashlib, hmac

def pbkdf2(pw, salt, iterations):
    pass

def hash_password(pw, salt, iterations=100000):
    pass

def verify(pw, stored):
    pass

def needs_rehash(stored, min_iterations):
    pass`,
T:[["pbkdf2(b'hunter2', b'salt1234', 1000).hex()[:16]","'694c0063e3ec1812'"],["hash_password('hunter2', b'salt1234', 1000)[:36]","'pbkdf2_sha256$1000$73616c7431323334$'"],["verify('hunter2', hash_password('hunter2', b'abc', 1000))","True"],["verify('Hunter2', hash_password('hunter2', b'abc', 1000))","False"],["hash_password('pw', b'a', 1000) != hash_password('pw', b'b', 1000)","True"],["needs_rehash(hash_password('pw', b'a', 1000), 600000)","True"]],
h:[`XOR two byte strings with bytes(a ^ b for a, b in zip(x, y)). salt.hex() and bytes.fromhex(...) convert salts. Split the stored string on "$".`],
sol:R`import hashlib, hmac

def pbkdf2(pw, salt, iterations):
    u = hmac.new(pw, salt + (1).to_bytes(4, "big"), hashlib.sha256).digest()
    key = u
    for _ in range(iterations - 1):
        u = hmac.new(pw, u, hashlib.sha256).digest()
        key = bytes(a ^ b for a, b in zip(key, u))
    return key

def hash_password(pw, salt, iterations=100000):
    dk = pbkdf2(pw.encode(), salt, iterations)
    return "pbkdf2_sha256$" + str(iterations) + "$" + salt.hex() + "$" + dk.hex()

def verify(pw, stored):
    _, it, salt_hex, _h = stored.split("$")
    candidate = hash_password(pw, bytes.fromhex(salt_hex), int(it))
    return hmac.compare_digest(candidate, stored)

def needs_rehash(stored, min_iterations):
    return int(stored.split("$")[1]) < min_iterations`,
why:`Fast hashes (MD5, SHA-256) let attackers test billions of guesses per second on a leaked database. Slow, salted key-derivation functions (Argon2id, bcrypt, scrypt, or PBKDF2 with ~600,000 iterations) make each guess expensive, and unique salts defeat precomputed rainbow tables. Storing the parameters lets you upgrade hashes over time. In real code call hashlib.pbkdf2_hmac (same result as this one, verified) or a library like argon2-cffi: never ship your own crypto.`,
w:["Storing plain SHA-256 of passwords (or worse, plain text).","Use a slow salted KDF and store algorithm, cost and salt with the hash.",["PBKDF2-HMAC-SHA256 with a per-user salt","Store all parameters in one string","Constant-time compare; rehash when cost increases"],"Generate salts with os.urandom(16) or secrets.token_bytes; fixed salts here are only for testing."]});

P({id:"sc7",tp:"eng",c:"sec.passwords",t:"Password policy the modern way",d:"E",pr:1,p:`Implement a NIST-style check. Write <code>check_password(pw, username, breached)</code> returning a list of problems (empty if fine): "too short" (fewer than 12 characters), "too long" (over 128), "contains username" (case-insensitive), "found in breach list" (the lowercase password is in the <code>breached</code> set), "repetitive" (one character makes up more than half). Don't require special characters or digits.`,
sig:"check_password(pw, username, breached)",
setup:R`BREACHED = {"password123456", "qwertyuiop12", "iloveyou1234"}`,
T:[["check_password('correct horse battery staple', 'ann', BREACHED)","[]"],["check_password('Ann2024!', 'ann', BREACHED)","['too short', 'contains username']"],["check_password('QWERTYUIOP12', 'bob', BREACHED)","['found in breach list']"],["check_password('aaaaaaaaaaaab', 'zed', BREACHED)","['repetitive']"]],
h:[`collections.Counter(pw).most_common(1) gives the most frequent character.`],
sol:R`from collections import Counter
def check_password(pw, username, breached):
    problems = []
    if len(pw) < 12:
        problems.append("too short")
    if len(pw) > 128:
        problems.append("too long")
    if username and username.lower() in pw.lower():
        problems.append("contains username")
    if pw.lower() in breached:
        problems.append("found in breach list")
    if pw and Counter(pw).most_common(1)[0][1] > len(pw) / 2:
        problems.append("repetitive")
    return problems`,
why:`Composition rules ("one uppercase, one symbol") produce predictable passwords like Password1!, and forced rotation makes people increment numbers. NIST guidance now favours length, checking against breached-password lists (like Have I Been Pwned's k-anonymity API), allowing password managers to paste, and MFA.`,
w:["Requiring symbols and monthly changes, which leads to Summer2024!.","Favour length and block known-breached and obvious passwords.",["Minimum length 12+","Block breached and username-based passwords","No arbitrary composition rules"],"Check breach lists with k-anonymity: send only a hash prefix."]});

// ---------- sec.hashing ----------
P({id:"sc8",tp:"eng",c:"sec.hashing",t:"Verify webhook signatures",d:"M",pr:1,p:`A payment provider signs webhooks: header <code>"t=TIMESTAMP,v1=HEX"</code> where HEX = HMAC-SHA256(secret, f"{timestamp}.{body}"). Write <code>sign(secret, body, ts)</code> returning the header, and <code>verify_webhook(secret, body, header, now, tolerance=300)</code> returning "ok", "bad signature", or "too old" (|now − t| > tolerance, checked after the signature). Use hmac.compare_digest.`,
sig:"verify_webhook(secret, body, header, now, tolerance=300)",st:R`import hashlib, hmac

def sign(secret, body, ts):
    pass

def verify_webhook(secret, body, header, now, tolerance=300):
    pass`,
setup:R`BODY = '{"id":"evt_1","amount":500}'`,
T:[["sign('whsec', BODY, 1000)[:7]","'t=1000,'"],["verify_webhook('whsec', BODY, sign('whsec', BODY, 1000), 1100)","'ok'"],["verify_webhook('whsec', BODY.replace('500', '5000'), sign('whsec', BODY, 1000), 1100)","'bad signature'"],["verify_webhook('whsec', BODY, sign('whsec', BODY, 1000), 5000)","'too old'"],["verify_webhook('whsec', BODY, sign('wrong', BODY, 1000), 1000)","'bad signature'"]],
h:[`Parse the header with dict(part.split("=", 1) for part in header.split(",")).`],
sol:R`import hashlib, hmac

def _mac(secret, body, ts):
    return hmac.new(secret.encode(), (str(ts) + "." + body).encode(), hashlib.sha256).hexdigest()

def sign(secret, body, ts):
    return "t=" + str(ts) + ",v1=" + _mac(secret, body, ts)

def verify_webhook(secret, body, header, now, tolerance=300):
    parts = dict(p.split("=", 1) for p in header.split(","))
    ts = int(parts["t"])
    if not hmac.compare_digest(_mac(secret, body, ts), parts.get("v1", "")):
        return "bad signature"
    if abs(now - ts) > tolerance:
        return "too old"
    return "ok"`,
why:`Anyone can POST to your webhook URL; an HMAC with a shared secret proves the provider sent this exact body. Including the timestamp in the signed data stops replaying old events. Verify against the raw body bytes (re-serialised JSON may differ), and compare in constant time so attackers can't guess the signature byte by byte.`,
w:["Trusting webhook requests because the URL is secret.","Recompute an HMAC over timestamp and raw body; check freshness.",["HMAC-SHA256 of 'ts.body'","Constant-time compare","Reject stale timestamps"],"Hashing alone (SHA-256 of the body) proves nothing: anyone can compute it."]});

// ---------- sec.publickey ----------
P({id:"sc9",tp:"eng",c:"sec.publickey",t:"Toy RSA: keys, encryption and signatures",d:"H",pr:1,p:`With small primes, write <code>keygen(p, q, e=65537)</code> returning <code>((n, e), (n, d))</code> where n = p·q, φ = (p−1)(q−1), d = e⁻¹ mod φ (use <code>pow(e, -1, phi)</code>). Then <code>encrypt(pub, m)</code> = mᵉ mod n, <code>decrypt(priv, c)</code> = cᵈ mod n, <code>sign(priv, m)</code> = mᵈ mod n, and <code>verify(pub, m, s)</code> checking sᵉ mod n == m. (Toy only: real RSA uses 2048+ bit keys, padding like OAEP/PSS, and hashes messages before signing.)`,
sig:"keygen(p, q, e=65537)",st:R`def keygen(p, q, e=65537):
    pass

def encrypt(pub, m):
    pass

def decrypt(priv, c):
    pass

def sign(priv, m):
    pass

def verify(pub, m, s):
    pass`,
T:[["keygen(61, 53, 17)","((3233, 17), (3233, 2753))"],["encrypt((3233, 17), 65)","2790"],["decrypt((3233, 2753), 2790)","65"],["(lambda k: verify(k[0], 123, sign(k[1], 123)))(keygen(1009, 1013))","True"],["(lambda k: verify(k[0], 124, sign(k[1], 123)))(keygen(1009, 1013))","False"]],
h:[`Python's three-argument pow does fast modular exponentiation.`],
sol:R`def keygen(p, q, e=65537):
    n, phi = p * q, (p - 1) * (q - 1)
    d = pow(e, -1, phi)
    return (n, e), (n, d)

def encrypt(pub, m):
    n, e = pub
    return pow(m, e, n)

def decrypt(priv, c):
    n, d = priv
    return pow(c, d, n)

def sign(priv, m):
    n, d = priv
    return pow(m, d, n)

def verify(pub, m, s):
    n, e = pub
    return pow(s, e, n) == m`,
why:`Public-key cryptography solves key distribution: anyone can encrypt to you or verify your signatures with your public key, and only your private key decrypts or signs. Security rests on factoring n being infeasible for huge n. In practice, RSA or elliptic curves are used to authenticate and agree keys (TLS), and fast symmetric ciphers (AES-GCM, ChaCha20) encrypt the data.`,
w:["Sharing one secret key with every party.","A key pair: public to encrypt/verify, private to decrypt/sign.",["n = pq, d = e⁻¹ mod φ","Encrypt with e, decrypt with d","Sign with d, verify with e"],"Textbook RSA without padding is insecure (deterministic, malleable)."]});

P({id:"sc10",tp:"eng",c:"sec.publickey",t:"Diffie–Hellman key exchange",d:"M",pr:1,p:`Write <code>dh_public(g, p, secret)</code> = gˢᵉᶜʳᵉᵗ mod p and <code>dh_shared(their_public, p, secret)</code> = their_publicˢᵉᶜʳᵉᵗ mod p. Then <code>mitm(g, p, a, b, m)</code>: an attacker with secret m replaces both public values with their own; return <code>(alice_key, bob_key, attacker_keys)</code> where attacker_keys is a tuple of the two keys the attacker shares with Alice and with Bob.`,
sig:"dh_public(g, p, secret)",st:R`def dh_public(g, p, secret):
    pass

def dh_shared(their_public, p, secret):
    pass

def mitm(g, p, a, b, m):
    pass`,
T:[["dh_public(5, 23, 6)","8"],["(dh_shared(dh_public(5, 23, 15), 23, 6), dh_shared(dh_public(5, 23, 6), 23, 15))","(2, 2)"],["mitm(5, 23, 6, 15, 13)","(18, 7, (18, 7))"],["(lambda r: r[0] == r[2][0] and r[1] == r[2][1])(mitm(5, 23, 6, 15, 13))","True"]],
h:[`Alice computes with the attacker's public value; so does Bob. The attacker computes with each of theirs.`],
sol:R`def dh_public(g, p, secret):
    return pow(g, secret, p)

def dh_shared(their_public, p, secret):
    return pow(their_public, secret, p)

def mitm(g, p, a, b, m):
    M = dh_public(g, p, m)
    alice_key = dh_shared(M, p, a)
    bob_key = dh_shared(M, p, b)
    attacker = (dh_shared(dh_public(g, p, a), p, m), dh_shared(dh_public(g, p, b), p, m))
    return alice_key, bob_key, attacker`,
why:`Two parties agree on a shared secret over a public channel: an eavesdropper sees g^a and g^b but can't compute g^ab. But an active attacker can sit in the middle and agree a key with each side. That's why TLS signs the key exchange with the server's certificate: authentication is what stops man-in-the-middle attacks. Fresh (ephemeral) keys per session give forward secrecy.`,
w:["Sending a symmetric key over the network.","Each side combines its secret with the other's public value to get the same key.",["Public = g^secret mod p","Shared = their_public^secret mod p","Without authentication, a MITM can swap public values"],"Real systems use elliptic-curve DH (X25519) with signatures."]});

// ---------- sec.ddos ----------
P({id:"sc11",tp:"eng",c:"sec.ddos",t:"Block brute-force logins",d:"M",pr:1,p:`Write <code>Guard(max_failures, window, ban)</code> with <code>attempt(ip, t, success)</code> returning "allowed" or "blocked". An IP with <code>max_failures</code> failed attempts within the last <code>window</code> seconds (failures at times &gt; t − window) is banned for <code>ban</code> seconds starting at the attempt that reached the limit (that attempt itself is still "allowed" and processed). While banned, attempts are "blocked" and not counted. A success clears that IP's failures.`,
sig:"Guard(max_failures, window, ban)",st:R`class Guard:
    def __init__(self, max_failures, window, ban):
        pass

    def attempt(self, ip, t, success):
        pass`,
T:[["(lambda g: [g.attempt('1.1.1.1', t, False) for t in [0, 1, 2, 3, 4]])(Guard(3, 60, 100))","['allowed', 'allowed', 'allowed', 'blocked', 'blocked']"],["(lambda g: (g.attempt('ip', 0, False), g.attempt('ip', 1, False), g.attempt('ip', 2, False), g.attempt('ip', 103, False)))(Guard(3, 60, 100))","('allowed', 'allowed', 'allowed', 'allowed')"],["(lambda g: [g.attempt('ip', t, s) for t, s in [(0, False), (1, False), (2, True), (3, False), (4, False)]])(Guard(3, 60, 100))","['allowed', 'allowed', 'allowed', 'allowed', 'allowed']"],["(lambda g: [g.attempt('ip', t, False) for t in [0, 50, 100, 120]])(Guard(3, 60, 100))","['allowed', 'allowed', 'allowed', 'allowed']"]],
h:[`Keep a list of failure times per IP and a banned_until dict.`],
sol:R`class Guard:
    def __init__(self, max_failures, window, ban):
        self.max, self.window, self.ban = max_failures, window, ban
        self.fails, self.until = {}, {}

    def attempt(self, ip, t, success):
        if t < self.until.get(ip, -1):
            return "blocked"
        if success:
            self.fails.pop(ip, None)
            return "allowed"
        f = [x for x in self.fails.get(ip, []) if x > t - self.window] + [t]
        self.fails[ip] = f
        if len(f) >= self.max:
            self.until[ip] = t + self.ban
            self.fails[ip] = []
        return "allowed"`,
why:`Credential stuffing and password guessing are constant background noise for any login page. Rate limiting by IP (and by account, since attackers rotate IPs), progressive delays, CAPTCHAs after failures, and MFA make them impractical. Lock-outs by account must be careful not to let attackers lock out real users on purpose.`,
w:["Unlimited login attempts.","Count recent failures per IP; ban temporarily after a threshold.",["Ignore attempts during a ban","Keep failures within the window","Ban when the limit is reached; success clears"],"Also limit per username, since botnets use many IPs."]});

// ---------- sec.firewall ----------
P({id:"sc12",tp:"eng",c:"sec.firewall",t:"Evaluate firewall rules with CIDR ranges",d:"M",pr:1,p:`Rules are <code>(action, source_cidr, port)</code> where port may be "*" ; evaluate in order, first match wins, default deny. Write <code>decide(rules, ip, port)</code> returning "allow" or "deny", using the <code>ipaddress</code> module. Then <code>shadowed(rules)</code> returning indexes of rules that can never match because an earlier rule covers the same or a wider range and port (earlier network is a supernet of, or equal to, the later one and earlier port is "*" or equal).`,
sig:"decide(rules, ip, port)",st:R`import ipaddress

def decide(rules, ip, port):
    pass

def shadowed(rules):
    pass`,
setup:R`RULES = [("deny", "203.0.113.0/24", "*"), ("allow", "10.0.0.0/8", 22), ("allow", "0.0.0.0/0", 443),
         ("allow", "10.1.0.0/16", 22), ("deny", "203.0.113.7/32", 443)]`,
T:[["decide(RULES, '10.2.3.4', 22)","'allow'"],["decide(RULES, '8.8.8.8', 22)","'deny'"],["decide(RULES, '8.8.8.8', 443)","'allow'"],["decide(RULES, '203.0.113.7', 443)","'deny'"],["shadowed(RULES)","[3, 4]"]],
h:[`ipaddress.ip_address(ip) in ipaddress.ip_network(cidr); net_a.supernet_of(net_b) or net_a == net_b.`],
sol:R`import ipaddress

def decide(rules, ip, port):
    addr = ipaddress.ip_address(ip)
    for action, cidr, p in rules:
        if addr in ipaddress.ip_network(cidr) and (p == "*" or p == port):
            return action
    return "deny"

def shadowed(rules):
    out = []
    for j, (_, cj, pj) in enumerate(rules):
        nj = ipaddress.ip_network(cj)
        for _, ci, pi in rules[:j]:
            ni = ipaddress.ip_network(ci)
            if (ni == nj or ni.supernet_of(nj)) and (pi == "*" or pi == pj):
                out.append(j)
                break
    return out`,
why:`Firewalls, cloud security groups and network ACLs all reduce to ordered rule lists over IP ranges and ports. Default deny plus least privilege (open only the ports needed, to the sources that need them) is the baseline. Shadowed rules are a real audit finding: here the narrower 10.1.0.0/16 rule never fires because 10.0.0.0/8 already allows port 22, and the /32 deny is redundant because the /24 deny above it already blocks that address.`,
w:["Opening ports to 0.0.0.0/0 because it's easier.","Ordered rules, first match wins, default deny; audit for shadowed rules.",["Match IP in CIDR and port","First match decides; otherwise deny","Shadowed: an earlier rule covers it entirely"],"Order matters: put specific denies before broad allows."]});

// ---------- sec.zerotrust ----------
P({id:"sc13",tp:"eng",c:"sec.zerotrust",t:"A zero-trust access decision",d:"M",pr:1,p:`Write <code>decide(request, policy)</code> for an access proxy. <code>request</code> has <code>user</code> (with <code>groups</code>, <code>mfa_age_min</code>), <code>device</code> (with <code>managed</code>, <code>os_patched</code>, <code>disk_encrypted</code>), <code>app</code>, and <code>risk</code> ("low", "medium", "high"). <code>policy</code> maps app → {"groups": [...], "sensitivity": "low" | "high"}. Return <code>(decision, reasons)</code>: "deny" if the app is unknown, the user isn't in an allowed group, or risk is high; for high-sensitivity apps the device must be managed, patched and encrypted (deny otherwise); "step_up" if MFA is older than 60 minutes for high-sensitivity apps or risk is medium; else "allow". Reasons list every failed check in this order: "unknown app", "not in group", "high risk", "unmanaged device", "unpatched", "unencrypted", "stale mfa", "medium risk".`,
sig:"decide(request, policy)",
setup:R`POLICY = {"payroll": {"groups": ["hr"], "sensitivity": "high"}, "wiki": {"groups": ["staff", "hr"], "sensitivity": "low"}}
GOOD_DEV = {"managed": True, "os_patched": True, "disk_encrypted": True}
def req(app, groups=("hr",), mfa=10, dev=None, risk="low"):
    return {"user": {"groups": list(groups), "mfa_age_min": mfa}, "device": dev or GOOD_DEV, "app": app, "risk": risk}`,
T:[["decide(req('payroll'), POLICY)","('allow', [])"],["decide(req('payroll', mfa=300), POLICY)","('step_up', ['stale mfa'])"],["decide(req('payroll', groups=['staff'], dev={'managed': False, 'os_patched': True, 'disk_encrypted': False}), POLICY)","('deny', ['not in group', 'unmanaged device', 'unencrypted'])"],["decide(req('wiki', groups=['staff'], mfa=999, dev={'managed': False, 'os_patched': False, 'disk_encrypted': False}), POLICY)","('allow', [])"],["decide(req('wiki', risk='medium'), POLICY)","('step_up', ['medium risk'])"],["decide(req('crm'), POLICY)","('deny', ['unknown app'])"]],
h:[`Collect deny reasons and step-up reasons separately; deny wins.`],
sol:R`def decide(request, policy):
    app = policy.get(request["app"])
    if app is None:
        return "deny", ["unknown app"]
    deny, step = [], []
    if not set(request["user"]["groups"]) & set(app["groups"]):
        deny.append("not in group")
    if request["risk"] == "high":
        deny.append("high risk")
    high = app["sensitivity"] == "high"
    if high:
        d = request["device"]
        for key, reason in (("managed", "unmanaged device"), ("os_patched", "unpatched"), ("disk_encrypted", "unencrypted")):
            if not d[key]:
                deny.append(reason)
        if request["user"]["mfa_age_min"] > 60:
            step.append("stale mfa")
    if request["risk"] == "medium":
        step.append("medium risk")
    if deny:
        return "deny", deny + step
    if step:
        return "step_up", step
    return "allow", []`,
why:`Zero trust drops the idea that being on the corporate network means trusted. Every request is checked against identity, device health, context and the resource's sensitivity, by a policy engine in front of each app (BeyondCorp, identity-aware proxies). Low-risk apps can be lenient; sensitive ones demand healthy devices and fresh MFA.`,
w:["VPN in, then access everything on the network.","Decide per request using user, device, risk and app sensitivity.",["Unknown app or wrong group → deny","Sensitive app → device posture","Stale MFA or medium risk → step up"],"Deny reasons come first in the list, then step-up reasons."]});

// ---------- sec.supply ----------
P({id:"sc14",tp:"eng",c:"sec.supply",t:"Audit dependencies against advisories",d:"M",pr:1,p:`Write <code>parse_version(v)</code> ("1.2.10" → (1, 2, 10)) and <code>audit(lock, advisories, artifacts)</code>. <code>lock</code> maps package → (version, sha256_hex) as pinned in a lockfile; <code>advisories</code> is a list of <code>(package, introduced, fixed, id)</code> meaning versions introduced ≤ v &lt; fixed are vulnerable; <code>artifacts</code> maps package → downloaded bytes. Return a sorted list of findings: <code>(package, "vulnerable", id)</code> and <code>(package, "hash mismatch", None)</code> when sha256(artifact) differs from the lockfile.`,
sig:"audit(lock, advisories, artifacts)",st:R`import hashlib

def parse_version(v):
    pass

def audit(lock, advisories, artifacts):
    pass`,
setup:R`import hashlib
def sha(b):
    return hashlib.sha256(b).hexdigest()
ART = {"requests": b"requests-2.31.0", "urllib3": b"urllib3-1.26.4", "leftpad": b"leftpad-1.3.0-TAMPERED"}
LOCK = {"requests": ("2.31.0", sha(b"requests-2.31.0")), "urllib3": ("1.26.4", sha(b"urllib3-1.26.4")),
        "leftpad": ("1.3.0", sha(b"leftpad-1.3.0"))}
ADV = [("urllib3", "1.26.0", "1.26.5", "CVE-2021-33503"), ("requests", "2.3.0", "2.31.0", "CVE-2023-32681"),
       ("urllib3", "2.0.0", "2.0.7", "CVE-2023-45803")]`,
T:[["parse_version('1.2.10') > parse_version('1.2.9')","True"],["audit(LOCK, ADV, ART)","[('leftpad', 'hash mismatch', None), ('urllib3', 'vulnerable', 'CVE-2021-33503')]"],["audit({}, ADV, {})","[]"]],
h:[`Compare versions as tuples, never as strings ("1.10" < "1.9" as strings). Sort with a key that handles None, e.g. key=str.`],
sol:R`import hashlib

def parse_version(v):
    return tuple(int(x) for x in v.split("."))

def audit(lock, advisories, artifacts):
    out = []
    for pkg, (ver, digest) in lock.items():
        v = parse_version(ver)
        for p, intro, fixed, adv_id in advisories:
            if p == pkg and parse_version(intro) <= v < parse_version(fixed):
                out.append((pkg, "vulnerable", adv_id))
        if pkg in artifacts and hashlib.sha256(artifacts[pkg]).hexdigest() != digest:
            out.append((pkg, "hash mismatch", None))
    return sorted(out, key=str)`,
why:`Most code in an app is dependencies. Lockfiles with hashes (pip --require-hashes, uv, npm lockfiles) guarantee you install exactly what was reviewed, so a tampered package or compromised mirror fails loudly. Scanners like pip-audit, Dependabot and OSV match versions against advisories; SBOMs list what's inside, and signing (Sigstore) proves who built it.`,
w:["pip install without pinning, trusting whatever is newest.","Pin versions with hashes, verify downloads, scan against advisories.",["Parse versions as tuples","Check each advisory's [introduced, fixed) range","Compare artifact hashes with the lockfile"],"String comparison of versions is a classic bug."]});

// ---------- sec.owasp ----------
P({id:"sc15",tp:"eng",c:"sec.owasp",t:"Stop SSRF and path traversal",d:"M",pr:1,p:`Write <code>safe_fetch_target(url, resolve)</code> for a "fetch this URL" feature: allow only http/https; resolve the host with <code>resolve(host)</code> (a function returning an IP string, given) and reject private, loopback, link-local or reserved addresses (ipaddress properties); return "ok" or a reason: "bad scheme", "blocked address". Then <code>safe_join(base, user_path)</code> returning the normalised path inside base, or None if it escapes (use posixpath.normpath; reject absolute user paths).`,
sig:"safe_fetch_target(url, resolve)",st:R`import ipaddress, posixpath

def safe_fetch_target(url, resolve):
    pass

def safe_join(base, user_path):
    pass`,
setup:R`DNS = {"example.com": "93.184.216.34", "metadata": "169.254.169.254", "intranet.local": "10.0.0.5",
       "evil.example": "127.0.0.1"}
resolve = DNS.get`,
T:[["safe_fetch_target('https://example.com/a.png', resolve)","'ok'"],["safe_fetch_target('http://metadata/latest/meta-data/', resolve)","'blocked address'"],["safe_fetch_target('http://evil.example/', resolve)","'blocked address'"],["safe_fetch_target('file:///etc/passwd', resolve)","'bad scheme'"],["safe_join('/srv/files', 'reports/q1.pdf')","'/srv/files/reports/q1.pdf'"],["safe_join('/srv/files', '../../etc/passwd')","None"],["safe_join('/srv/files', '/etc/passwd')","None"],["safe_join('/srv/files', 'a/../../files2/x')","None"]],
h:[`Host = the part between :// and the next / or :. For safe_join, check result == base or result starts with base + "/".`],
sol:R`import ipaddress, posixpath

def safe_fetch_target(url, resolve):
    scheme, _, rest = url.partition("://")
    if scheme not in ("http", "https"):
        return "bad scheme"
    host = rest.split("/")[0].split(":")[0]
    ip = ipaddress.ip_address(resolve(host))
    if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
        return "blocked address"
    return "ok"

def safe_join(base, user_path):
    if user_path.startswith("/"):
        return None
    result = posixpath.normpath(posixpath.join(base, user_path))
    if result == base or result.startswith(base + "/"):
        return result
    return None`,
why:`Server-side request forgery turns your server into the attacker's proxy: fetching http://169.254.169.254 can leak cloud credentials (the 2019 Capital One breach). Validate the resolved IP, not just the hostname (DNS can point anywhere), and connect to the IP you checked to avoid DNS rebinding. Path traversal (../) similarly escapes the intended directory; normalise, then check the prefix.`,
w:["Blocklisting the string 'localhost' or '../'.","Validate what the input resolves to: the final IP, the normalised path.",["Allowlist schemes","Resolve and reject internal IP ranges","Normalise paths and require the base prefix"],"Check the base prefix with a trailing slash, or /srv/files2 would pass."]});

// ---------- sec.secrets ----------
P({id:"sc16",tp:"eng",c:"sec.secrets",t:"Scan code for leaked secrets",d:"M",pr:1,p:`Write <code>entropy(s)</code> (Shannon entropy in bits per character, rounded to 2 decimals) and <code>scan(text)</code> returning a list of <code>(line_number, kind)</code> (1-based, in order, one finding per line, first rule that matches): "aws_key" for <code>AKIA</code> followed by 16 uppercase letters or digits; "private_key" for "-----BEGIN" … "PRIVATE KEY-----"; "github_token" for <code>ghp_</code> followed by 36 letters or digits; "high_entropy" for a quoted string of 20+ characters from [A-Za-z0-9+/=_-] with entropy ≥ 4.0 assigned to a variable whose name contains key, secret, token or password (case-insensitive).`,
sig:"scan(text)",st:R`import math, re

def entropy(s):
    pass

def scan(text):
    pass`,
setup:R`CODE = """import os
AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE"
db_password = "hunter2"
api_secret = "q8Zr2LmX9vT4kP1sW7yB3nC6"
greeting = "q8Zr2LmX9vT4kP1sW7yB3nC6"
-----BEGIN RSA PRIVATE KEY-----
token = os.environ["GH_TOKEN"]
"""`,
T:[["entropy('aaaa')","0.0"],["entropy('abcd')","2.0"],["scan(CODE)","[(2, 'aws_key'), (4, 'high_entropy'), (6, 'private_key')]"],["scan('t = \"ghp_' + 'a1' * 18 + '\"')","[(1, 'github_token')]"]],
h:[`Entropy: −Σ p log₂ p over character frequencies. For the variable rule use re.search(r"(\\w+)\\s*=\\s*[\"']([A-Za-z0-9+/=_-]{20,})[\"']", line).`],
sol:R`import math, re
from collections import Counter

def entropy(s):
    n = len(s)
    return round(-sum(c / n * math.log2(c / n) for c in Counter(s).values()), 2) + 0.0

RULES = [("aws_key", re.compile(r"AKIA[A-Z0-9]{16}")),
         ("private_key", re.compile(r"-----BEGIN[A-Z ]*PRIVATE KEY-----")),
         ("github_token", re.compile(r"ghp_[A-Za-z0-9]{36}"))]
ASSIGN = re.compile(r"(\w+)\s*=\s*[\"']([A-Za-z0-9+/=_-]{20,})[\"']")

def scan(text):
    out = []
    for i, line in enumerate(text.splitlines(), 1):
        kind = next((k for k, rx in RULES if rx.search(line)), None)
        if kind is None:
            m = ASSIGN.search(line)
            if m and re.search("key|secret|token|password", m.group(1), re.I) and entropy(m.group(2)) >= 4.0:
                kind = "high_entropy"
        if kind:
            out.append((i, kind))
    return out`,
why:`Secrets committed to git live forever in history, and bots scan public repos within minutes. Pre-commit hooks and CI scanners (gitleaks, trufflehog, GitHub secret scanning) combine known patterns with entropy checks. If one leaks, rotate it immediately; deleting the commit isn't enough. Better: keep secrets in a manager (Vault, cloud secret managers) and inject at runtime.`,
w:["Hard-coding keys 'temporarily' and committing them.","Scan for known key formats and random-looking strings assigned to secret-named variables.",["Pattern rules for known formats","Entropy for random strings","Only flag secret-like variable names to cut noise"],"A leaked key must be rotated, not just removed from the code."]});

// ---------- sec.threatmodel ----------
P({id:"sc17",tp:"eng",c:"sec.threatmodel",t:"STRIDE per data-flow element",d:"M",pr:1,p:`In STRIDE-per-element, each kind of element in a data-flow diagram is exposed to certain threats: external entity → S, R; process → S, T, R, I, D, E; data store → T, R, I, D; data flow → T, I, D. Write <code>threats(elements)</code> where elements are <code>(name, kind)</code>; return a dict threat letter → sorted list of element names exposed. Then <code>risk_rank(items)</code>: items are <code>(threat, likelihood 1–5, impact 1–5)</code>; return them sorted by likelihood × impact descending (ties by name) as <code>(threat, score)</code>.`,
sig:"threats(elements)",st:R`def threats(elements):
    pass

def risk_rank(items):
    pass`,
setup:R`DFD = [("user", "entity"), ("web app", "process"), ("orders db", "store"), ("browser->app", "flow")]`,
T:[["threats(DFD)","{'D': ['browser->app', 'orders db', 'web app'], 'E': ['web app'], 'I': ['browser->app', 'orders db', 'web app'], 'R': ['orders db', 'user', 'web app'], 'S': ['user', 'web app'], 'T': ['browser->app', 'orders db', 'web app']}"],["risk_rank([('sql injection', 3, 5), ('ddos', 4, 3), ('stolen laptop', 2, 4), ('phishing', 5, 3)])","[('phishing', 15), ('sql injection', 15), ('ddos', 12), ('stolen laptop', 8)]"],["threats([])","{}"]],
h:[`A mapping kind → string of letters; iterate the letters.`],
sol:R`EXPOSED = {"entity": "SR", "process": "STRIDE", "store": "TRID", "flow": "TID"}
def threats(elements):
    out = {}
    for name, kind in elements:
        for letter in EXPOSED[kind]:
            out.setdefault(letter, []).append(name)
    return {k: sorted(v) for k, v in sorted(out.items())}

def risk_rank(items):
    scored = [(t, l * i) for t, l, i in items]
    return sorted(scored, key=lambda x: (-x[1], x[0]))`,
why:`Threat modelling asks "what can go wrong?" before code ships, when fixes are cheap. STRIDE (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege) walks each element of a data-flow diagram systematically, and a likelihood × impact score decides what to fix first.`,
w:["Thinking about security only after a pen test or incident.","Draw the data flow; apply STRIDE to each element; rank by risk.",["Map element kinds to threat categories","Group elements by threat","Score likelihood × impact and sort"],"Trust boundaries (internet → app, app → DB) are where most threats concentrate."]});

// ---------- sec.intro ----------
P({id:"sc18",tp:"eng",c:"sec.intro",t:"Classify incidents by the CIA triad",d:"E",pr:1,p:`Write <code>cia(incident)</code> returning which properties an incident violates, as a sorted list from "availability", "confidentiality", "integrity", based on keywords in its description (lowercase): confidentiality ← leak, exposed, stolen, read, eavesdrop; integrity ← modified, tampered, altered, forged, injected; availability ← outage, down, ddos, ransomware, deleted. Ransomware also counts as confidentiality if the word "exfiltrated" appears. Then <code>defense_in_depth(layers)</code>: given the probability each independent layer stops an attack, return the probability an attack gets through all of them, rounded to 4 decimals.`,
sig:"cia(incident)",st:R`def cia(incident):
    pass

def defense_in_depth(layers):
    pass`,
T:[["cia('Customer emails exposed in a public S3 bucket')","['confidentiality']"],["cia('Ransomware encrypted servers and exfiltrated payroll')","['availability', 'confidentiality']"],["cia('Prices tampered in transit; site down after DDoS')","['availability', 'integrity']"],["defense_in_depth([0.9, 0.8, 0.5])","0.01"],["defense_in_depth([])","1.0"]],
h:[`Probability of passing all layers = product of (1 − p).`],
sol:R`WORDS = {"confidentiality": ["leak", "exposed", "stolen", "read", "eavesdrop", "exfiltrated"],
         "integrity": ["modified", "tampered", "altered", "forged", "injected"],
         "availability": ["outage", "down", "ddos", "ransomware", "deleted"]}
def cia(incident):
    text = incident.lower()
    return sorted(k for k, words in WORDS.items() if any(w in text for w in words))

def defense_in_depth(layers):
    p = 1.0
    for s in layers:
        p *= 1 - s
    return round(p, 4)`,
why:`Confidentiality, integrity and availability are the three properties security protects, and classifying incidents by them clarifies which controls failed (encryption and access control, signatures and checksums, redundancy and backups). Defence in depth means no single control has to be perfect: three imperfect layers stop 99% here, assuming they fail independently.`,
w:["Relying on one perfect control.","Name which property is at risk; stack independent layers.",["Keyword match per property","Sort the categories","Multiply pass-through probabilities"],"Layers aren't truly independent in practice (one misconfiguration can disable several)."]});

// ---------- practice sets ----------
PRAC("sec.intro", {q:[
["What is the CIA triad?", "Confidentiality (only authorised people can read data), integrity (data isn't altered without detection) and availability (systems and data are accessible when needed)."],
["What is defence in depth?", "Layering multiple independent controls (network, application, data, identity, monitoring) so a failure of one layer doesn't lead to a breach."],
["What is the principle of least privilege?", "Every user, service and process gets only the permissions it needs, for only as long as it needs them, limiting the damage from mistakes or compromise."],
["Authentication vs authorisation vs accounting?", "Authentication verifies who you are; authorisation decides what you may do; accounting (auditing) records what you did."],
["What is a vulnerability, a threat, and a risk?", "A vulnerability is a weakness; a threat is something that could exploit it; risk is the likelihood and impact of that happening. Security work prioritises by risk."],
]});
PRAC("sec.owasp", {x:[["Secure code review", "Review this Flask-style endpoint for security issues and fix them: it takes a URL query parameter and fetches it to make a preview; reads a file name from the request and returns open('uploads/' + name).read(); runs subprocess.run('convert ' + name + ' out.png', shell=True); and logs the full request including the Authorization header.", "1. <b>SSRF:</b> fetching arbitrary URLs lets attackers reach internal services and cloud metadata. Allowlist schemes, resolve the host and block private/link-local ranges, connect to the checked IP, limit redirects, size and time. 2. <b>Path traversal:</b> name='../../etc/passwd'. Use a safe join and check the normalised path stays in uploads, or store files by generated id. 3. <b>Command injection:</b> name='x; rm -rf ~'. Never use shell=True with input; pass a list of arguments, validate the file name, or use a library. 4. <b>Sensitive data in logs:</b> redact Authorization headers, cookies and tokens. Also add authentication and authorisation checks, rate limiting, and error handling that doesn't leak stack traces."]], q:[
["What is the OWASP Top 10?", "A regularly updated list of the most critical web application security risks, such as broken access control, cryptographic failures, injection, insecure design, misconfiguration, vulnerable components, authentication failures, integrity failures, logging failures and SSRF."],
["What is broken access control, and why is it so common?", "Users acting outside their permissions: viewing others' data by changing an id (IDOR), accessing admin functions, or bypassing checks. It's common because every endpoint and object needs correct checks, and missing one is easy."],
["What is SSRF?", "Server-side request forgery: tricking a server into making requests to unintended locations, such as internal services or the cloud metadata endpoint, often leaking credentials."],
["How do you prevent command injection?", "Avoid shell commands with user input; use library functions or pass arguments as a list without a shell; validate input against an allowlist."],
["What is security misconfiguration?", "Insecure defaults, open cloud storage buckets, verbose error messages, unnecessary features enabled, missing security headers, or default credentials. Prevent with hardened templates, automation and regular scanning."],
]});
PRAC("sec.sqli", {q:[
["What is SQL injection?", "When user input is concatenated into a SQL query and changes its structure, letting attackers read, modify or delete data, or bypass logins."],
["How do you prevent SQL injection?", "Use parameterised queries (prepared statements) or a safe ORM API, allowlist identifiers like table and column names, apply least-privilege database accounts, and validate input."],
["Why isn't escaping input enough?", "Escaping is easy to get wrong across encodings, contexts and databases (numbers need no quotes, identifiers need different escaping). Parameters keep data and code separate by design."],
["Can ORMs be vulnerable to injection?", "Yes, when raw SQL fragments or string formatting are used (raw(), text(), extra()), or when user input chooses column names or ordering without an allowlist."],
["What is blind SQL injection?", "Injection where results aren't shown, so attackers infer data from true/false behaviour or timing (e.g. SLEEP(5) when a condition holds)."],
]});
PRAC("sec.xss", {q:[
["What is cross-site scripting?", "Injecting malicious scripts into pages viewed by other users, which run with the site's privileges: stealing data, acting as the user, or defacing the page."],
["Stored vs reflected vs DOM-based XSS?", "Stored: the payload is saved (a comment) and served to others. Reflected: it comes from the request (a search parameter) and is echoed back. DOM-based: client-side JavaScript writes untrusted data into the page (innerHTML)."],
["How do you prevent XSS?", "Contextual output encoding (frameworks escape by default), avoid innerHTML and dangerouslySetInnerHTML with untrusted data, sanitise any allowed HTML with a maintained library, use a Content Security Policy, and HttpOnly cookies."],
["What is a Content Security Policy?", "A response header telling browsers which sources may load scripts, styles and other resources, blocking inline scripts and unknown origins, so injected scripts don't run."],
["Why are HttpOnly cookies relevant to XSS?", "They can't be read by JavaScript, so an XSS payload can't steal the session cookie directly (though it can still make requests as the user)."],
]});
PRAC("sec.csrf", {q:[
["What is CSRF?", "Cross-site request forgery: a malicious site makes a victim's browser send a request to another site where they're logged in, and the browser attaches their cookies, so the action is performed as them."],
["How do you prevent CSRF?", "SameSite cookies (Lax or Strict), anti-CSRF tokens in forms, checking the Origin or Referer header, and requiring re-authentication for sensitive actions. Never change state with GET."],
["Why does token-based auth in headers avoid CSRF?", "Browsers attach cookies automatically, but not custom Authorization headers. A cross-site page can't read the token to add it, so forged requests lack credentials."],
["What does SameSite=Lax do?", "Cookies are sent for same-site requests and top-level navigations with safe methods (clicking a link), but not for cross-site POSTs, iframes or fetches. It's the default in modern browsers."],
["CSRF vs XSS?", "CSRF exploits the site's trust in the user's browser to send requests; the attacker can't read responses. XSS runs attacker code inside the site, which can do anything the user can, including bypassing CSRF tokens."],
]});
PRAC("sec.authz", {x:[["Design authorisation for a SaaS app", "A B2B project-management SaaS has organisations, projects, tasks, and roles (owner, admin, member, guest). Guests see only projects they're invited to. Design the authorisation model and where checks live.", "<b>Model:</b> every row carries org_id (tenant isolation); membership table (user, org, role); project_members (user, project, role) for invitations. Roles map to permissions (project:create, task:edit, billing:manage), RBAC at org level plus per-project grants (a simple ReBAC). <b>Checks:</b> a central policy function can(user, action, resource) used by every endpoint; data access layer always filters by org_id (or row-level security in PostgreSQL) so a missed check can't leak another tenant. Object-level checks for every id in a request (IDOR). <b>Defaults:</b> deny by default, guests have no org-wide listing. <b>Ops:</b> audit log of permission changes, tests that try cross-tenant access, consider a policy engine (OPA, Cedar, OpenFGA) as rules grow."]], q:[
["Authentication vs authorisation?", "Authentication proves identity (who you are); authorisation decides permissions (what you may do). A logged-in user still needs authorisation checks on every action."],
["RBAC vs ABAC vs ReBAC?", "Role-based access control grants permissions through roles. Attribute-based uses attributes of user, resource and context (department, time, sensitivity). Relationship-based derives access from relationships (owner of, member of), like Google Zanzibar."],
["What is an IDOR?", "Insecure direct object reference: an endpoint uses an id from the request without checking the user may access that object, so changing the id exposes others' data."],
["Where should authorisation checks happen?", "On the server for every request, as close to the data as practical, in a central reusable place. Hiding buttons in the UI is not authorisation."],
["How do you enforce tenant isolation in a multi-tenant app?", "Include the tenant id in every query (ideally enforced automatically, e.g. row-level security or a scoped repository layer), use separate schemas or databases for high isolation, and test cross-tenant access explicitly."],
]});
PRAC("sec.passwords", {q:[
["How should passwords be stored?", "Hashed with a slow, salted, memory-hard function like Argon2id (or bcrypt, scrypt, PBKDF2 with high iterations), with a unique random salt per password. Never plain text or fast hashes."],
["What is a salt, and what is a pepper?", "A salt is a random value stored with each hash so identical passwords hash differently and rainbow tables are useless. A pepper is a secret added to all hashes, stored separately (e.g. in an HSM), so a database leak alone isn't enough."],
["Why are MD5 and SHA-256 bad for passwords?", "They're designed to be fast: GPUs compute billions per second, making brute force cheap. Password hashes must be deliberately slow and memory-hungry."],
["What makes a good password policy today?", "Minimum length (12+), allowing long passphrases and password managers, blocking breached and common passwords, no forced periodic changes without cause, and offering MFA or passkeys."],
["How do you handle 'forgot password' securely?", "Send a single-use, random, short-lived reset token by email (stored hashed), don't reveal whether an account exists, invalidate sessions after reset, and rate-limit requests."],
]});
PRAC("sec.hashing", {q:[
["Hashing vs encryption vs encoding?", "Hashing is one-way (fingerprints, password storage). Encryption is reversible with a key (confidentiality). Encoding (base64) is reversible without a key and provides no security."],
["What properties should a cryptographic hash have?", "Deterministic, fast to compute, preimage resistance (can't find input from hash), second-preimage resistance, collision resistance, and an avalanche effect (small change, completely different hash)."],
["What is an HMAC?", "A keyed hash (hash-based message authentication code) proving a message came from someone with the secret key and wasn't modified. Used for webhooks, API signing and JWTs (HS256)."],
["Symmetric vs asymmetric encryption?", "Symmetric uses one shared key (AES): fast, but the key must be shared securely. Asymmetric uses a public/private key pair (RSA, elliptic curves): solves key distribution, but slower. TLS uses asymmetric crypto to agree a symmetric key."],
["What is authenticated encryption?", "Encryption that also guarantees integrity, like AES-GCM or ChaCha20-Poly1305: tampering is detected on decryption. Use these instead of plain modes like CBC without a MAC."],
]});
PRAC("sec.publickey", {x:[["Explain the TLS handshake", "Explain what happens in a TLS 1.3 handshake when a browser connects to https://bank.example, and how it defeats an attacker on the café Wi-Fi.", "1. <b>ClientHello:</b> supported cipher suites, a random value and an ephemeral key share (ECDHE, e.g. X25519), plus the server name (SNI). 2. <b>ServerHello:</b> the server picks a suite and sends its key share; both derive the same session keys via Diffie–Hellman. 3. <b>Certificate and CertificateVerify:</b> encrypted from here on; the server sends its certificate chain and signs the handshake transcript with its private key. 4. The browser validates the chain up to a trusted root CA, checks the name matches bank.example, validity dates and revocation, and verifies the signature: only the real key holder could sign. 5. <b>Finished</b> messages confirm both sides saw the same handshake. Then application data flows encrypted with AES-GCM or ChaCha20-Poly1305. A café attacker can't read traffic (no session keys), can't impersonate the bank (no private key for a trusted certificate), and ephemeral keys give forward secrecy. One round trip, or zero with resumption."]], q:[
["How does public-key cryptography work?", "Each party has a key pair: what one key encrypts only the other decrypts. Anyone can encrypt to you with your public key, or verify signatures made with your private key."],
["What is a digital signature?", "A value computed from a message's hash with a private key, verifiable by anyone with the public key, proving who signed it and that it wasn't modified."],
["What is a certificate, and what does a CA do?", "A certificate binds a public key to an identity (a domain), signed by a certificate authority. Browsers trust a set of root CAs and verify the chain, so they know the key really belongs to the site."],
["What is forward secrecy?", "Using ephemeral key exchange so session keys can't be recovered later even if the server's long-term private key is stolen."],
["Why are post-quantum algorithms being deployed?", "Large quantum computers could break RSA and elliptic-curve cryptography. Attackers may record traffic now to decrypt later, so browsers and servers are adopting hybrid key exchange with post-quantum algorithms like ML-KEM."],
]});
PRAC("sec.ddos", {q:[
["What is a DDoS attack, and what types are there?", "Overwhelming a service with traffic from many sources. Volumetric attacks flood bandwidth (UDP amplification), protocol attacks exhaust connection state (SYN floods), and application-layer attacks send expensive requests (HTTP floods)."],
["How do you defend against DDoS?", "Absorb traffic with CDNs and anycast scrubbing services, rate-limit and filter at the edge, use WAF rules and bot detection, autoscale, cache aggressively, and design graceful degradation."],
["What is an amplification attack?", "Attackers send small requests with a spoofed source IP to services that send large responses (DNS, NTP, memcached), so the victim is flooded with amplified traffic."],
["How do you protect against credential stuffing?", "Rate limit by IP, account and device, detect bots, check passwords against breach lists, require MFA, and alert users of suspicious logins."],
["What is a WAF?", "A web application firewall filters HTTP traffic by rules (blocking known attack patterns like SQL injection, bad bots, abusive rates). Useful as a layer, but no substitute for fixing vulnerabilities."],
]});
PRAC("sec.firewall", {q:[
["What does a firewall do?", "Filters network traffic according to rules on IPs, ports, protocols and connection state, allowing what's needed and denying the rest."],
["Stateless vs stateful firewall?", "Stateless filters judge each packet alone, so return traffic needs explicit rules. Stateful firewalls track connections and allow replies automatically. Cloud security groups are stateful; network ACLs are typically stateless."],
["What is a VPN?", "An encrypted tunnel between a device and a network (or between networks), protecting traffic on untrusted networks and giving access to private resources."],
["What is network segmentation?", "Dividing a network into zones (VPCs, subnets, VLANs) with controlled traffic between them, so a compromise in one area can't spread freely (limiting lateral movement)."],
["What is a bastion host, and what replaces it today?", "A hardened server used as the single entry point for administrative access to private machines. Today, identity-aware proxies or tools like AWS Systems Manager Session Manager give audited access without open SSH ports."],
]});
PRAC("sec.zerotrust", {q:[
["What is zero trust?", "A security model with no implicit trust based on network location: every request is authenticated, authorised and encrypted, using identity, device health and context, with least privilege."],
["How does zero trust differ from perimeter security?", "Perimeter security trusts everything inside the network (castle and moat), so one breach gives wide access. Zero trust treats the internal network as hostile and checks every access to every resource."],
["What are the building blocks of zero trust?", "Strong identity with MFA, device inventory and posture checks, a policy engine with access proxies per app, micro-segmentation, encryption everywhere, continuous monitoring, and least-privilege access."],
["What is mutual TLS, and where is it used?", "Both sides of a TLS connection present certificates, so the server authenticates the client too. Used for service-to-service authentication in zero-trust networks and service meshes."],
["How would you move a company from a VPN to zero trust?", "Inventory apps and users, deploy an identity provider with MFA, put apps behind an identity-aware proxy one at a time, add device posture checks, segment networks, monitor, and finally retire broad VPN access."],
]});
PRAC("sec.supply", {q:[
["What is a software supply chain attack?", "Compromising software through its dependencies, build systems or distribution, like malicious packages (typosquatting), hijacked maintainer accounts, or compromised build servers (SolarWinds, xz-utils)."],
["How do you protect against malicious dependencies?", "Pin versions with lockfiles and hashes, review new dependencies, use trusted registries or mirrors, scan for known vulnerabilities, limit install scripts, and keep the dependency count reasonable."],
["What is an SBOM?", "A software bill of materials: a machine-readable list of all components and versions in a piece of software (SPDX, CycloneDX), so you can quickly find whether you're affected by a new vulnerability."],
["What are SLSA and Sigstore?", "SLSA is a framework of levels for build integrity (provenance, isolated builds). Sigstore provides keyless signing and transparency logs so you can verify who built an artifact and from what source."],
["What is typosquatting?", "Publishing malicious packages with names close to popular ones (reqeusts instead of requests) so developers install them by mistake."],
]});
PRAC("sec.threatmodel", {x:[["Threat-model a feature", "Threat-model a new 'upload your profile picture and share a public profile link' feature using STRIDE. List at least one threat and mitigation per letter.", "<b>Spoofing:</b> someone uploads to another user's profile → require authentication, check ownership on the upload endpoint. <b>Tampering:</b> malicious file disguised as an image (polyglot, SVG with script) → validate type by content, re-encode images server-side, store on a separate domain/bucket, strip metadata. <b>Repudiation:</b> user denies uploading offensive content → audit log of uploads with user and time. <b>Information disclosure:</b> EXIF GPS location leaks home address; guessable profile URLs → strip EXIF, use unguessable ids, let users make profiles private. <b>Denial of service:</b> huge files or decompression bombs → size limits, pixel limits, rate limits, async processing. <b>Elevation of privilege:</b> image library vulnerability gives code execution → patch libraries, process in sandboxed workers with least privilege. Rank by likelihood × impact and fix the top ones before launch."]], q:[
["What is threat modelling?", "A structured way to identify what could go wrong with a system's security, typically by asking: what are we building, what can go wrong, what will we do about it, and did we do a good job?"],
["What does STRIDE stand for?", "Spoofing (identity), Tampering (data), Repudiation (denying actions), Information disclosure, Denial of service, and Elevation of privilege."],
["What is a trust boundary?", "A point where data or control passes between parts with different levels of trust (internet to web server, app to database, user to admin). Threats concentrate at these boundaries."],
["When should threat modelling happen?", "During design, before code is written, and again when significant changes are made. It's cheaper to fix design flaws early."],
["What is an attack surface?", "All the points where an attacker can try to enter or extract data: endpoints, inputs, open ports, dependencies, admin interfaces. Reducing it reduces risk."],
]});
PRAC("sec.secrets", {x:[["Respond to a leaked key", "A developer accidentally pushed a production database password and a cloud access key to a public GitHub repository an hour ago. What do you do, in order, and how do you prevent it from happening again?", "<b>Immediately:</b> revoke/rotate both credentials (new DB password, deactivate the access key) — assume they're already compromised, since bots scan GitHub within minutes. <b>Investigate:</b> check cloud audit logs (CloudTrail) and database logs for use of the leaked credentials since the push; look for new users, instances or data exports. <b>Clean up:</b> remove the secrets from the repo and history (git filter-repo) and invalidate caches, but treat this as hygiene, not the fix. <b>Communicate:</b> follow the incident process, notify security and, if data was accessed, legal/customers. <b>Prevent:</b> secrets in a secrets manager injected at runtime; pre-commit secret scanning (gitleaks) and GitHub push protection; short-lived credentials (OIDC for CI, IAM roles) instead of long-lived keys; least-privilege credentials; blameless post-mortem."]], q:[
["Why shouldn't secrets be stored in code or environment files in git?", "Anyone with repository access (or the public, if leaked) gets them; they persist in git history; and rotating them requires code changes. Bots scan public repositories for keys within minutes."],
["What is a secrets manager?", "A service (HashiCorp Vault, AWS Secrets Manager, GCP Secret Manager) that stores secrets encrypted, controls and audits access, supports rotation, and delivers secrets to applications at runtime."],
["What are short-lived credentials, and why are they better?", "Credentials that expire quickly (minutes to hours), issued on demand via roles or workload identity (IAM roles, OIDC federation). If leaked, they're useful only briefly, and there's no long-lived key to manage."],
["What should you do if a secret is leaked?", "Rotate or revoke it immediately, check logs for misuse, then remove it from history and fix the process. Deleting the commit alone doesn't help."],
["How should a CI pipeline get cloud credentials?", "Through OIDC federation: the CI provider issues a signed identity token and the cloud exchanges it for short-lived, scoped credentials, so no static keys are stored in CI settings."],
]});
