// Operating systems, part 2 (Linux, boot, IPC, I/O models, containers): exercises, new ladder problems
// and 3-level hints for the older problems. Part 1 is hints-os.js.
{
// ---------- os.linux ----------
P({id:"xf12",tp:"sys",c:"os.linux",t:"Unix text tools in Python (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Rebuild four classic filters, each taking and returning a list of lines. <code>grep(lines, pat, invert=False)</code> keeps lines containing <code>pat</code> (or, with <code>invert</code>, lines that don't, like <code>grep -v</code>). <code>cut(lines, delim, field)</code> returns the 1-based <code>field</code> of each line split on <code>delim</code> (like <code>cut -d, -f2</code>). <code>uniq_c(lines)</code> collapses <b>adjacent</b> equal lines into <code>(count, line)</code> pairs, like <code>uniq -c</code>. <code>tail(lines, n)</code> returns the last n lines. Fill the blanks.`,
sig:"grep(lines, pat, invert) / cut(lines, delim, field) / uniq_c(lines) / tail(lines, n)",
st:R`def grep(lines, pat, invert=False):
    return [l for l in lines if (pat in l) ___ invert]

def cut(lines, delim, field):
    return [l.split(delim)[field ___ 1] for l in lines]

def uniq_c(lines):
    out = []
    for l in lines:
        if out and out[-1][1] == ___:
            out[-1] = (out[-1][0] + 1, l)
        else:
            out.append((1, l))
    return out

def tail(lines, n):
    return lines[___:] if n > 0 else []`,
T:[["grep(['a ERROR', 'b ok', 'c ERROR'], 'ERROR')","['a ERROR', 'c ERROR']"],["grep(['a ERROR', 'b ok'], 'ERROR', invert=True)","['b ok']"],["cut(['x,1,a', 'y,2,b'], ',', 2)","['1', '2']"],["uniq_c(['a', 'a', 'b', 'a'])","[(2, 'a'), (1, 'b'), (1, 'a')]"],["uniq_c(sorted(['b', 'a', 'b']))","[(1, 'a'), (2, 'b')]"],["tail(['1', '2', '3'], 2)","['2', '3']"],["tail(['1'], 0)","[]"]],
h:["XOR a boolean with invert flips it when invert is True.","Fields are numbered from 1.","Compare with the previous line."],
hz:["Each Unix filter does one simple thing to a stream of lines, which is why they compose in pipes. <code>uniq</code> only merges neighbours, so it is normally used after <code>sort</code>.","<code>grep</code> keeps a line when \"contains the pattern\" differs from the invert flag. <code>cut</code> converts the 1-based field number to a Python index. <code>uniq_c</code> merges a line into the last pair when that pair holds the same line. <code>tail</code> slices from n before the end.","Blanks: <code>!=</code>, <code>-</code>, <code>l</code>, <code>-n</code>."],
sol:R`def grep(lines, pat, invert=False):
    return [l for l in lines if (pat in l) != invert]

def cut(lines, delim, field):
    return [l.split(delim)[field - 1] for l in lines]

def uniq_c(lines):
    out = []
    for l in lines:
        if out and out[-1][1] == l:
            out[-1] = (out[-1][0] + 1, l)
        else:
            out.append((1, l))
    return out

def tail(lines, n):
    return lines[-n:] if n > 0 else []`,
why:`The fourth test shows why <code>sort | uniq -c</code> is the idiom: unsorted input gives a separate count for each run. And <code>lines[-0:]</code> would be the whole list, which is why tail needs the n > 0 guard.`,
w:["Write one big script for every question.","Small single-purpose filters you can chain.",["(pat in l) != invert","field - 1 for 0-based indexing","merge with the previous pair when equal","lines[-n:] when n > 0"],"Counting all equal lines in uniq_c (like a Counter), which isn't what uniq does without sort."]});

P({id:"nf17",tp:"sys",c:"os.linux",t:"Top client IPs from an access log",d:"M",pr:1,
p:`Each access-log line looks like <code>10.0.0.1 - - [15/Dec/2026:10:00:01] "GET /api HTTP/1.1" 500 128</code>: client IP first, then the request, the status code and the size. Write <code>top_ips(lines, k, status=None)</code>: count requests per IP (only lines whose status code equals <code>status</code>, if given) and return the top k as <code>(ip, count)</code>, most requests first, ties by IP string. Ignore blank lines. This is the Python version of <code>awk '$9 == 500 {print $1}' access.log | sort | uniq -c | sort -rn | head</code>.`,
sig:"top_ips(lines, k, status=None)",st:R`def top_ips(lines, k, status=None):
    pass`,
setup:R`LOG = ['10.0.0.1 - - [15/Dec/2026:10:00:01] "GET /a HTTP/1.1" 200 512',
       '10.0.0.2 - - [15/Dec/2026:10:00:02] "GET /b HTTP/1.1" 500 128',
       '10.0.0.1 - - [15/Dec/2026:10:00:03] "POST /login HTTP/1.1" 401 64',
       '',
       '10.0.0.3 - - [15/Dec/2026:10:00:04] "GET /b HTTP/1.1" 500 128',
       '10.0.0.2 - - [15/Dec/2026:10:00:05] "GET /b HTTP/1.1" 500 128',
       '10.0.0.1 - - [15/Dec/2026:10:00:06] "GET /a HTTP/1.1" 200 512']`,
cons:["0 ≤ len(lines) ≤ 10⁶","1 ≤ k"],
T:[["top_ips(LOG, 2)","[('10.0.0.1', 3), ('10.0.0.2', 2)]"],["top_ips(LOG, 5, status=500)","[('10.0.0.2', 2), ('10.0.0.3', 1)]"],["top_ips(LOG, 1, status=404)","[]"],["top_ips([], 3)","[]"]],
h:["The status code is the second-to-last field when you split on spaces."],
hz:["Log analysis is filter → extract a field → count → sort → take the top: exactly <code>grep/awk | sort | uniq -c | sort -rn | head</code>. A Counter does the counting.","Split each non-blank line on whitespace: the IP is the first field and the status the second-to-last (the request contains spaces, so count from the end). Skip lines whose status doesn't match when a filter is given. Sort the counts by (−count, ip).","For each line: <code>f = line.split()</code>; skip if empty; if status is not None and <code>int(f[-2]) != status</code>, skip; <code>c[f[0]] += 1</code>. Return <code>sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))[:k]</code>."],
sol:R`from collections import Counter

def top_ips(lines, k, status=None):
    c = Counter()
    for line in lines:
        f = line.split()
        if not f:
            continue
        if status is not None and int(f[-2]) != status:
            continue
        c[f[0]] += 1
    return sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))[:k]`,
why:`"Which client is sending us the most 500s?" is one of the first questions in any incident. Counting from the end of the line keeps the parser robust to spaces inside the quoted request.`,
w:["Read the whole log into a spreadsheet.","Filter, extract the IP, count, sort, take the top k.",["status = int(fields[-2])","Counter of fields[0]","sort by (-count, ip)","slice [:k]"],"Using fields[8] like awk's $9: it breaks when the request line has a different number of spaces."]});

P({id:"nf18",tp:"sys",c:"os.linux",t:"A tiny shell pipeline interpreter",d:"H",pr:2,
p:`Write <code>pipeline(text, cmd)</code> that runs a shell-style pipeline over <code>text</code> (split into lines) and returns the output lines. Commands are separated by <code>|</code> and supported forms are: <code>grep PAT</code>, <code>grep -v PAT</code>, <code>grep -c PAT</code> (outputs one line: the count of matching lines), <code>sort</code>, <code>sort -rn</code> (numeric on the first field, largest first; ties keep their order), <code>uniq</code>, <code>uniq -c</code> (adjacent duplicates; output lines like <code>"2 foo"</code>), <code>head N</code>, <code>tail N</code>, <code>wc -l</code> (one line: the number of lines), and <code>cut D F</code> (split on the single character D, keep 1-based field F). Raise <code>ValueError</code> for an unknown command.`,
sig:"pipeline(text, cmd)",st:R`def pipeline(text, cmd):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

TXT = "api ERROR\ndb ok\napi ERROR\nweb ERROR\ndb ERROR\napi ok"`,
cons:["len(text) ≤ 10⁵","Patterns and fields contain no spaces or |"],
T:[["pipeline(TXT, 'grep ERROR | cut   1 | sort | uniq -c | sort -rn | head 1')","['2 api']"],["pipeline(TXT, 'grep ERROR | wc -l')","['4']"],["pipeline(TXT, 'grep -v ERROR | tail 1')","['api ok']"],["pipeline(TXT, 'grep -c ok')","['2']"],["pipeline('b\\na\\nb', 'sort | uniq')","['a', 'b']"],["pipeline('x,1\\ny,2', 'cut , 2')","['1', '2']"],["err(lambda: pipeline('a', 'rm -rf'))","'ValueError'"]],
h:["Each stage maps a list of lines to a new list."],
hz:["A pipeline feeds each command's output lines into the next command. Every command is a function from a list of lines to a list of lines, so the whole pipeline is a fold over the stages.","Split the command on <code>|</code>, strip each stage and split it into words (careful: <code>cut</code>'s delimiter may be a space, so take the words after the name positionally). Dispatch on the command name and flags. <code>uniq -c</code> groups adjacent runs; <code>sort -rn</code> must be stable with a key on the first field as an integer.","Start with <code>text.split(\"\\n\")</code>. For each stage: parse name and args; apply grep (with -v / -c), sort (plain or -rn with <code>key=lambda l: -int(l.split()[0])</code>), uniq (with -c), head, tail, wc -l, or cut (<code>stage[4]</code> is the delimiter when written as <code>cut D F</code>); otherwise raise ValueError."],
sol:R`def pipeline(text, cmd):
    lines = text.split("\n")
    for stage in cmd.split("|"):
        stage = stage.strip()
        words = stage.split()
        name, args = words[0], words[1:]
        if name == "grep":
            if args[0] == "-v":
                lines = [l for l in lines if args[1] not in l]
            elif args[0] == "-c":
                lines = [str(sum(1 for l in lines if args[1] in l))]
            else:
                lines = [l for l in lines if args[0] in l]
        elif name == "sort":
            if args == ["-rn"]:
                lines = sorted(lines, key=lambda l: -int(l.split()[0]))
            else:
                lines = sorted(lines)
        elif name == "uniq":
            runs = []
            for l in lines:
                if runs and runs[-1][1] == l:
                    runs[-1][0] += 1
                else:
                    runs.append([1, l])
            lines = [f"{n} {l}" if args == ["-c"] else l for n, l in runs]
        elif name == "head":
            lines = lines[:int(args[0])]
        elif name == "tail":
            n = int(args[0])
            lines = lines[-n:] if n > 0 else []
        elif name == "wc" and args == ["-l"]:
            lines = [str(len(lines))]
        elif name == "cut":
            delim, field = stage[4], int(stage[5:].strip())
            lines = [l.split(delim)[field - 1] for l in lines]
        else:
            raise ValueError(stage)
    return lines`,
why:`Writing the interpreter shows why the Unix design works: each tool knows nothing about the others, only about lines in and lines out. It also shows the classic traps: uniq needs sorted input, and sort -rn must compare numbers, not strings.`,
w:["Hard-code each pipeline you need.","Every stage is a list-of-lines → list-of-lines function; fold over the stages.",["split on | and dispatch on the command","uniq groups adjacent runs","sort -rn: stable, numeric on field 1","cut reads its delimiter positionally"],"Sorting -rn as strings, so '10 x' comes after '9 y'."]});

// ---------- os.boot ----------
P({id:"xf13",tp:"sys",c:"os.boot",t:"Fix the secure boot chain and the service order",d:"E",pr:1,kind:"bug",
p:`<code>boot(stages, trusted)</code> simulates a verified boot: <code>stages</code> is the ordered list of <code>(name, image_hash)</code>; each stage runs only if its hash equals <code>trusted[name]</code>. Return the names that ran; stop at the first stage that fails verification (it does not run, and nothing after it does). <code>start_order(deps)</code> returns the services in an order where each comes after all its dependencies (Kahn's algorithm; when several are ready, start the alphabetically smallest first) and raises <code>ValueError</code> if there is a cycle. The code has three bugs. Find and fix them.`,
sig:"boot(stages, trusted) / start_order(deps)",
st:R`def boot(stages, trusted):
    ran = []
    for name, h in stages:
        if trusted.get(name) != h:
            continue
        ran.append(name)
    return ran

def start_order(deps):
    indeg = {u: 0 for u in deps}
    users = {u: [] for u in deps}
    for u, ds in deps.items():
        for d in ds:
            indeg[d] += 1
            users[d].append(u)
    order = []
    ready = sorted(u for u in deps if indeg[u] == 0)
    while ready:
        u = ready.pop(0)
        order.append(u)
        for v in users[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                ready.append(v)
                ready.sort()
    return order`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["boot([('fw', 'a1'), ('grub', 'b2'), ('kernel', 'c3')], {'fw': 'a1', 'grub': 'b2', 'kernel': 'c3'})","['fw', 'grub', 'kernel']"],["boot([('fw', 'a1'), ('grub', 'EVIL'), ('kernel', 'c3')], {'fw': 'a1', 'grub': 'b2', 'kernel': 'c3'})","['fw']"],["start_order({'udev': [], 'fs': ['udev'], 'net': ['udev'], 'db': ['fs', 'net']})","['udev', 'fs', 'net', 'db']"],["start_order({'b': [], 'a': []})","['a', 'b']"],["err(lambda: start_order({'x': ['y'], 'y': ['x']}))","'ValueError'"],["start_order({'app': ['db'], 'db': []})","['db', 'app']"]],
h:["A failed check must stop the chain.","The in-degree should count a service's own dependencies.","What if not every service got started?"],
hz:["A chain of trust is only as strong as its first broken link: once a stage fails verification, nothing after it may run. Kahn's algorithm starts services whose dependencies are all started; a service's in-degree is how many dependencies it still waits for; if some never reach zero, there's a cycle.","In <code>boot</code>, a failed check skips just that stage instead of stopping. In <code>start_order</code>, the counting loop increments the dependency's counter instead of the dependent service's own. And the function never checks whether every service made it into the order.","Use <code>break</code> instead of <code>continue</code>; in the loop write <code>indeg[u] += 1</code> (keep <code>users[d].append(u)</code>); before returning, raise ValueError if <code>len(order) != len(deps)</code>."],
sol:R`def boot(stages, trusted):
    ran = []
    for name, h in stages:
        if trusted.get(name) != h:
            break
        ran.append(name)
    return ran

def start_order(deps):
    indeg = {u: 0 for u in deps}
    users = {u: [] for u in deps}
    for u, ds in deps.items():
        for d in ds:
            indeg[u] += 1
            users[d].append(u)
    order = []
    ready = sorted(u for u in deps if indeg[u] == 0)
    while ready:
        u = ready.pop(0)
        order.append(u)
        for v in users[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                ready.append(v)
                ready.sort()
    if len(order) != len(deps):
        raise ValueError("dependency cycle")
    return order`,
why:`Secure Boot works only if a failed signature halts the boot; skipping a tampered bootloader but still loading the kernel it would have loaded defeats the point. systemd refuses ordering cycles for the same reason the topological sort raises.`,
w:["Run whatever passes, skip whatever doesn't.","Stop the chain at the first failure; topological sort with a cycle check.",["break on a failed hash","indeg[u] counts u's dependencies","len(order) != len(deps) → cycle"],"Counting in-degree on the dependency, which starts db before the things it depends on."]});

P({id:"nf19",tp:"sys",c:"os.boot",t:"How long does a parallel boot take?",d:"H",pr:2,
p:`systemd starts every unit as soon as all of its dependencies have <b>finished</b> starting, running as many in parallel as possible. <code>units</code> maps a unit name to <code>(duration, [dependencies])</code>. Return <code>(boot_time, critical_path)</code>: the time when the last unit finishes (starting at 0), and the chain of units that determines it, from first to last (at each step back, follow the dependency that finished last; break ties by the alphabetically smallest name; if several units finish last, start from the smallest name). Raise <code>ValueError</code> if the dependencies contain a cycle or name a unit that doesn't exist. An empty input gives <code>(0, [])</code>.`,
sig:"boot_time(units)",st:R`def boot_time(units):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

UNITS = {"udev": (2, []), "fs": (3, ["udev"]), "network": (5, ["udev"]),
         "db": (4, ["fs", "network"]), "ssh": (1, ["network"]), "app": (2, ["db"])}`,
cons:["0 ≤ number of units ≤ 1000","Durations are ≥ 0"],
T:[["boot_time(UNITS)","(13, ['udev', 'network', 'db', 'app'])"],["boot_time({'a': (3, []), 'b': (5, [])})","(5, ['b'])"],["boot_time({})","(0, [])"],["err(lambda: boot_time({'a': (1, ['b']), 'b': (1, ['a'])}))","'ValueError'"],["err(lambda: boot_time({'a': (1, ['ghost'])}))","'ValueError'"],["boot_time({'x': (1, []), 'y': (1, []), 'z': (2, ['x', 'y'])})","(3, ['x', 'z'])"]],
h:["finish(u) = duration(u) + max(finish of its dependencies)."],
hz:["Parallel start-up is a longest-path problem on a dependency DAG: a unit can't start before its slowest dependency finishes, so boot time is the length of the critical path. Cycles make the order impossible.","Compute each unit's finish time recursively with memoisation (or in topological order): its duration plus the largest finish time among its dependencies. Detect cycles with a \"visiting\" mark. Then rebuild the critical path backwards from the unit that finishes last, always stepping to the dependency with the largest finish time.","Write <code>finish(u)</code>: raise on unknown or currently-visiting units; return the memo; else mark visiting, compute <code>dur + max((finish(d) for d in deps), default=0)</code>, store it. Take <code>end = max</code> over units (ties: smallest name); walk back with <code>min(deps, key=lambda d: (-f[d], d))</code>; reverse the path."],
sol:R`def boot_time(units):
    f, visiting = {}, set()

    def finish(u):
        if u not in units:
            raise ValueError("unknown unit " + u)
        if u in f:
            return f[u]
        if u in visiting:
            raise ValueError("cycle at " + u)
        visiting.add(u)
        dur, deps = units[u]
        f[u] = dur + max((finish(d) for d in deps), default=0)
        visiting.discard(u)
        return f[u]

    for u in units:
        finish(u)
    if not units:
        return 0, []
    last = min(units, key=lambda u: (-f[u], u))
    path = [last]
    while units[path[-1]][1]:
        deps = units[path[-1]][1]
        path.append(min(deps, key=lambda d: (-f[d], d)))
    return f[last], path[::-1]`,
why:`<code>systemd-analyze critical-chain</code> prints exactly this: the chain of units that made boot slow. Speeding up anything off that chain (ssh, fs above) doesn't make the machine boot any faster.`,
w:["Add up every unit's duration.","Longest path in the dependency DAG, with cycle detection, then walk it back.",["finish = duration + max(dependency finishes)","visiting set catches cycles","walk back via the latest-finishing dependency"],"Summing all durations, which assumes a one-at-a-time boot."]});

// ---------- os.ipc ----------
P({id:"xf14",tp:"sys",c:"os.ipc",t:"Framing, a bounded pipe and signal delivery (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three IPC building blocks. <code>frame(msg)</code> prefixes a bytes message with its length as 4 big-endian bytes. <code>Pipe(cap)</code> is a one-way byte buffer holding at most <code>cap</code> bytes: <code>write(data)</code> stores as much as fits and returns how many bytes it took (a short write); <code>read(n)</code> removes and returns up to n bytes. <code>deliver(sig, handlers)</code> returns what happens to a process: <code>SIGKILL</code> and <code>SIGSTOP</code> always get their default action (<code>"terminate"</code>, <code>"stop"</code>), whatever handlers say; other signals use <code>handlers[sig]</code> if present, else the default from <code>DEFAULT</code>. Fill the blanks.`,
sig:"frame(msg) / Pipe(cap).write(data) / read(n) / deliver(sig, handlers)",
st:R`DEFAULT = {"SIGTERM": "terminate", "SIGINT": "terminate", "SIGKILL": "terminate",
           "SIGSTOP": "stop", "SIGCHLD": "ignore", "SIGHUP": "terminate"}

def frame(msg):
    return len(msg).to_bytes(___, "big") + msg

class Pipe:
    def __init__(self, cap):
        self.cap = cap
        self.buf = b""

    def write(self, data):
        room = self.cap - len(self.buf)
        took = data[:___]
        self.buf += took
        return len(took)

    def read(self, n):
        out, self.buf = self.buf[:n], self.buf[___:]
        return out

def deliver(sig, handlers):
    if sig in ("SIGKILL", ___):
        return DEFAULT[sig]
    return handlers.___(sig, DEFAULT[sig])`,
T:[["frame(b'hi')","b'\\x00\\x00\\x00\\x02hi'"],["len(frame(b''))","4"],["(lambda p: (p.write(b'hello'), p.write(b'world'), p.read(3), p.read(10)))(Pipe(8))","(5, 3, b'hel', b'lowor')"],["(lambda p: (p.read(4), p.write(b'ab')))(Pipe(2))","(b'', 2)"],["deliver('SIGTERM', {'SIGTERM': 'graceful shutdown'})","'graceful shutdown'"],["deliver('SIGKILL', {'SIGKILL': 'save state'})","'terminate'"],["[deliver('SIGCHLD', {}), deliver('SIGSTOP', {'SIGSTOP': 'x'})]","['ignore', 'stop']"]],
h:["The prefix is four bytes long.","Take only as much as there is room for.","SIGKILL has a partner that can't be caught either."],
hz:["Byte streams need framing to mark message boundaries. A pipe has a fixed-size kernel buffer, so writes can be short when it's nearly full. Two signals, SIGKILL and SIGSTOP, can never be caught or ignored.","<code>frame</code> needs the prefix width. <code>write</code> slices the data to the free room. <code>read</code> keeps everything after the first n bytes. <code>deliver</code> checks the two uncatchable signals, then looks the signal up in the handlers with the default as a fallback.","Blanks: <code>4</code>, <code>room</code>, <code>n</code>, <code>\"SIGSTOP\"</code>, <code>get</code>."],
sol:R`DEFAULT = {"SIGTERM": "terminate", "SIGINT": "terminate", "SIGKILL": "terminate",
           "SIGSTOP": "stop", "SIGCHLD": "ignore", "SIGHUP": "terminate"}

def frame(msg):
    return len(msg).to_bytes(4, "big") + msg

class Pipe:
    def __init__(self, cap):
        self.cap = cap
        self.buf = b""

    def write(self, data):
        room = self.cap - len(self.buf)
        took = data[:room]
        self.buf += took
        return len(took)

    def read(self, n):
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

def deliver(sig, handlers):
    if sig in ("SIGKILL", "SIGSTOP"):
        return DEFAULT[sig]
    return handlers.get(sig, DEFAULT[sig])`,
why:`A pipe is a bounded byte stream: writers can be cut short, readers get whatever's there, and message boundaries are your job. Signals are the opposite: no data, just a tiny asynchronous event, and two of them are reserved for the kernel's final say.`,
w:["Assume each write delivers exactly one message.","Length-prefix the messages, respect the pipe's capacity, and honour uncatchable signals.",["4-byte big-endian prefix","slice to the free room","keep buf[n:] after a read","SIGKILL and SIGSTOP ignore handlers"],"Returning len(data) from a short write, so the writer believes everything was sent."]});

P({id:"nf20",tp:"sys",c:"os.ipc",t:"What happens when the signals arrive?",d:"E",pr:1,
p:`A process receives a sequence of signals. <code>handled</code> is the set of signals it installed handlers for. Defaults: <code>SIGTERM</code>, <code>SIGINT</code> and <code>SIGHUP</code> terminate the process; <code>SIGCHLD</code> is ignored; <code>SIGKILL</code> always terminates (it can't be handled). A handled signal just runs its handler. Return a list with one entry per signal until the process dies: <code>"handled"</code>, <code>"ignored"</code> or <code>"terminated"</code>; signals after termination are not listed.`,
sig:"fate(signals, handled)",st:R`def fate(signals, handled):
    pass`,
cons:["0 ≤ len(signals) ≤ 1000"],
T:[["fate(['SIGCHLD', 'SIGTERM', 'SIGINT'], {'SIGTERM'})","['ignored', 'handled', 'terminated']"],["fate(['SIGKILL', 'SIGTERM'], {'SIGKILL', 'SIGTERM'})","['terminated']"],["fate([], set())","[]"],["fate(['SIGHUP'], {'SIGHUP'})","['handled']"],["fate(['SIGHUP'], set())","['terminated']"]],
h:["Check SIGKILL before looking at the handlers."],
hz:["Every signal has a default action (terminate, ignore, stop…), and a process may replace it with a handler, except for SIGKILL and SIGSTOP. Once the process is terminated, it receives nothing more.","Go through the signals in order. SIGKILL always terminates. Otherwise a signal in the handled set is handled, and anything else gets its default: ignored for SIGCHLD, terminated for the others. Stop after the first termination.","For each sig: if <code>sig == \"SIGKILL\"</code> → terminated; elif in handled → handled; elif SIGCHLD → ignored; else terminated. Append, and break after appending \"terminated\"."],
sol:R`def fate(signals, handled):
    out = []
    for sig in signals:
        if sig == "SIGKILL":
            res = "terminated"
        elif sig in handled:
            res = "handled"
        elif sig == "SIGCHLD":
            res = "ignored"
        else:
            res = "terminated"
        out.append(res)
        if res == "terminated":
            break
    return out`,
why:`This is why servers install SIGTERM handlers (Kubernetes, systemd and Docker all send SIGTERM first) and why "kill -9" is the last resort: a SIGKILLed process gets no chance to flush, close connections or remove lock files.`,
w:["Assume a handler can intercept every signal.","Defaults plus handlers, with SIGKILL always winning.",["SIGKILL → terminated","handled → handled","SIGCHLD default → ignored","stop after termination"],"Letting a SIGKILL handler run."]});

P({id:"nf21",tp:"sys",c:"os.ipc",t:"Will the pipe reader ever see EOF?",d:"H",pr:2,
p:`A reader only sees end-of-file on a pipe once <b>every</b> file descriptor referring to the pipe's write end is closed, in every process. Simulate descriptor tables. Ops: <code>("pipe", pid, rfd, wfd)</code> creates the next pipe (numbered 1, 2, …) and installs its read end at <code>rfd</code> and write end at <code>wfd</code> in process pid; <code>("fork", parent, child)</code> gives the child a copy of the parent's table; <code>("dup2", pid, old, new)</code> makes <code>new</code> refer to what <code>old</code> refers to (closing whatever <code>new</code> referred to first; nothing happens if old == new); <code>("close", pid, fd)</code>; <code>("exit", pid)</code> closes all of pid's descriptors. Return a dict pipe number → <code>(read_refs, write_refs)</code>: how many descriptors across all processes still refer to each end.`,
sig:"pipe_refs(ops)",st:R`def pipe_refs(ops):
    pass`,
cons:["0 ≤ len(ops) ≤ 10⁴","Ops only name processes and descriptors that exist (except close/dup2 targets, which may be unused)"],
T:[["pipe_refs([('pipe', 1, 3, 4), ('fork', 1, 2), ('close', 1, 4), ('close', 2, 3)])","{1: (1, 1)}"],["pipe_refs([('pipe', 1, 3, 4), ('fork', 1, 2), ('close', 2, 4), ('close', 1, 4), ('close', 2, 3)])","{1: (1, 0)}"],["pipe_refs([('pipe', 1, 3, 4), ('fork', 1, 2), ('dup2', 2, 4, 1), ('close', 2, 3), ('close', 2, 4), ('close', 1, 4), ('exit', 2)])","{1: (1, 0)}"],["pipe_refs([('pipe', 1, 3, 4), ('fork', 1, 2), ('fork', 1, 5), ('dup2', 2, 4, 1), ('dup2', 5, 3, 0), ('close', 1, 3), ('close', 1, 4), ('close', 2, 3), ('close', 2, 4), ('close', 5, 3), ('close', 5, 4)])","{1: (1, 1)}"],["pipe_refs([])","{}"],["pipe_refs([('pipe', 1, 3, 4), ('pipe', 1, 5, 6), ('dup2', 1, 6, 4)])","{1: (1, 0), 2: (1, 2)}"]],
h:["Each table maps fd → (pipe, end); count references at the end."],
hz:["File descriptors are per-process references to kernel objects; fork copies the references, so after fork both processes hold both ends of a pipe. The kernel signals EOF to readers only when the write end's reference count drops to zero, which is why shells close unused ends carefully.","Keep a table per process: fd → (pipe number, \"r\" or \"w\"). Implement each op as a table change: fork copies the dict, dup2 overwrites the target entry, close deletes, exit deletes the table. At the end, count references to each end of each created pipe (pipes with no references still appear, with zeros).","Store <code>tables = {pid: {}}</code> lazily (a process first appears in a pipe or fork op). pipe → <code>tables[pid][rfd] = (n, \"r\")</code>, <code>[wfd] = (n, \"w\")</code>. fork → <code>dict(...)</code>. dup2 → if old != new: <code>t[new] = t[old]</code>. close → <code>pop(fd, None)</code>. exit → pop the table. Then tally into <code>{n: [r, w]}</code> for n = 1..count."],
sol:R`def pipe_refs(ops):
    tables, count = {}, 0
    for op in ops:
        kind, pid = op[0], op[1]
        if kind == "pipe":
            count += 1
            t = tables.setdefault(pid, {})
            t[op[2]] = (count, "r")
            t[op[3]] = (count, "w")
        elif kind == "fork":
            tables[op[2]] = dict(tables.get(pid, {}))
        elif kind == "dup2":
            t = tables.setdefault(pid, {})
            old, new = op[2], op[3]
            if old != new and old in t:
                t[new] = t[old]
        elif kind == "close":
            tables.get(pid, {}).pop(op[2], None)
        else:
            tables.pop(pid, None)
    refs = {n: [0, 0] for n in range(1, count + 1)}
    for t in tables.values():
        for n, end in t.values():
            refs[n][0 if end == "r" else 1] += 1
    return {n: tuple(v) for n, v in refs.items()}`,
why:`Test 4 is a shell running <code>a | b</code>: child 2 writes on fd 1, child 5 reads on fd 0, and the parent closes both ends. Exactly one reference to each end remains, so when child 2 exits the reader gets EOF. Forget one close (test 1) and <code>b</code> hangs forever waiting for more input.`,
w:["Assume closing the write end in the writer is enough.","Per-process fd tables with copied references; EOF when the write end's count is zero.",["pipe installs both ends","fork copies the table","dup2 overwrites new with old's object","count references at the end"],"Treating fork as moving descriptors instead of copying them, which hides the reader's own copy of the write end."]});

// ---------- os.io ----------
P({id:"xf15",tp:"sys",c:"os.io",t:"Fix the readiness-based event loop",d:"E",pr:1,kind:"bug",
p:`<code>Loop</code> is a tiny readiness-based event loop like the ones built on epoll. <code>register(fd, callback)</code> watches a descriptor; <code>unregister(fd)</code> stops watching it. <code>poll(ready)</code> is given the set of descriptors the OS reports ready, calls the callback of each <b>registered</b> ready descriptor exactly once, in increasing fd order, and returns the list of fds it called. <code>NonBlockingSocket.recv(n)</code> returns up to n bytes, raises <code>BlockingIOError</code> (EAGAIN) when no data is waiting, and returns <code>b""</code> once the peer has closed and the data is drained. <code>drain(sock)</code> reads in 4-byte pieces until EAGAIN or end of stream, returning everything read (what an edge-triggered handler must do). The code has three bugs. Find and fix them.`,
sig:"Loop().register / unregister / poll(ready); NonBlockingSocket(data, closed).recv(n); drain(sock)",
st:R`class Loop:
    def __init__(self):
        self.callbacks = {}

    def register(self, fd, callback):
        self.callbacks[fd] = callback

    def unregister(self, fd):
        self.callbacks.pop(fd, None)

    def poll(self, ready):
        called = []
        for fd in ready:
            self.callbacks[fd](fd)
            called.append(fd)
        return called

class NonBlockingSocket:
    def __init__(self, data, closed=False):
        self.data, self.closed = data, closed

    def recv(self, n):
        if not self.data:
            return b""
        out, self.data = self.data[:n], self.data[n:]
        return out

def drain(sock):
    got = b""
    while True:
        try:
            chunk = sock.recv(4)
        except BlockingIOError:
            break
        if not chunk:
            break
        got = chunk
    return got`,
setup:R`LOG = []
def cb(fd):
    LOG.append(fd)`,
T:[["(lambda l: (l.register(5, cb), l.register(3, cb), l.poll({5, 3, 9})))(Loop())[2]","[3, 5]"],["(lambda l: (l.register(4, cb), l.unregister(4), l.poll({4})))(Loop())[2]","[]"],["drain(NonBlockingSocket(b'hello world'))","b'hello world'"],["drain(NonBlockingSocket(b'abc', closed=True))","b'abc'"],["drain(NonBlockingSocket(b''))","b''"],["(lambda s: (drain(s), s.data))(NonBlockingSocket(b'123456789'))","(b'123456789', b'')"]],
h:["The OS may report descriptors you aren't watching.","No data and not closed means 'try again later'.","drain must keep everything it reads."],
hz:["A readiness loop only dispatches descriptors it registered, in a predictable order. A non-blocking read has three outcomes: data, \"nothing yet\" (EAGAIN, as an exception in Python) and end of stream (empty bytes). An edge-triggered handler must read until one of the last two.","<code>poll</code> iterates the raw ready set: it doesn't skip unregistered fds and doesn't sort. <code>recv</code> returns <code>b\"\"</code> when there is simply no data yet, which should be EAGAIN unless the peer closed. <code>drain</code> keeps only the last piece it read.","In <code>poll</code>, loop over <code>sorted(ready)</code> and skip fds not in <code>self.callbacks</code>. In <code>recv</code>, when there's no data raise <code>BlockingIOError</code> unless <code>self.closed</code> (then return <code>b\"\"</code>). In <code>drain</code>, accumulate with <code>got += chunk</code>."],
sol:R`class Loop:
    def __init__(self):
        self.callbacks = {}

    def register(self, fd, callback):
        self.callbacks[fd] = callback

    def unregister(self, fd):
        self.callbacks.pop(fd, None)

    def poll(self, ready):
        called = []
        for fd in sorted(ready):
            if fd in self.callbacks:
                self.callbacks[fd](fd)
                called.append(fd)
        return called

class NonBlockingSocket:
    def __init__(self, data, closed=False):
        self.data, self.closed = data, closed

    def recv(self, n):
        if not self.data:
            if self.closed:
                return b""
            raise BlockingIOError("EAGAIN")
        out, self.data = self.data[:n], self.data[n:]
        return out

def drain(sock):
    got = b""
    while True:
        try:
            chunk = sock.recv(4)
        except BlockingIOError:
            break
        if not chunk:
            break
        got += chunk
    return got`,
why:`Confusing "no data yet" with "connection closed" is the classic non-blocking bug: the server either closes live connections or spins forever on dead ones. Draining to EAGAIN is mandatory with edge-triggered epoll.`,
w:["Treat an empty read as 'no data yet' and dispatch everything the OS reports.","Dispatch only registered fds in order; distinguish EAGAIN from EOF; drain until either.",["sorted(ready), skip unregistered","raise BlockingIOError when empty and open","got += chunk in drain"],"Returning b'' for EAGAIN, so the caller thinks every idle connection was closed."]});

P({id:"nf22",tp:"sys",c:"os.io",t:"Busy polling vs blocking",d:"E",pr:1,
p:`A program waits for data that arrives at time <code>arrive</code> (in ms). With <b>busy polling</b> it calls a non-blocking <code>read()</code> at times 0, <code>interval</code>, 2·<code>interval</code>, …; every call before the data has arrived returns EAGAIN. Write <code>polls(arrive, interval)</code> returning <code>(eagain_calls, seen_at)</code>: how many calls returned EAGAIN, and the time of the first call that got the data. Write <code>blocking(arrive)</code> returning <code>(0, arrive)</code>: a blocking read sleeps and wakes exactly when the data comes.`,
sig:"polls(arrive, interval) / blocking(arrive)",st:R`def polls(arrive, interval):
    pass

def blocking(arrive):
    pass`,
cons:["0 ≤ arrive ≤ 10⁹","1 ≤ interval ≤ 10⁶"],
T:[["polls(25, 10)","(3, 30)"],["polls(30, 10)","(3, 30)"],["polls(0, 5)","(0, 0)"],["polls(1, 100)","(1, 100)"],["blocking(25)","(0, 25)"]],
h:["The first successful poll is at the first multiple of interval that is ≥ arrive."],
hz:["Non-blocking I/O never sleeps: without a readiness notification you must keep asking, wasting calls (and CPU) before the data arrives and noticing it late. A blocking call, or epoll, sleeps and wakes exactly on arrival.","The calls happen at multiples of the interval. The first one that succeeds is the smallest multiple at or after the arrival time; all the calls before it returned EAGAIN, and their number is that multiple divided by the interval.","<code>k = ceil(arrive / interval)</code> using integer arithmetic <code>-(-arrive // interval)</code>; return <code>(k, k * interval)</code>. <code>blocking</code> returns <code>(0, arrive)</code>."],
sol:R`def polls(arrive, interval):
    k = -(-arrive // interval)
    return k, k * interval

def blocking(arrive):
    return 0, arrive`,
why:`Polling trades latency against wasted work: a shorter interval notices sooner but burns more calls. epoll removes the trade-off, which is why event loops combine non-blocking sockets with a readiness notification instead of polling.`,
w:["Spin on read() as fast as possible.","Count the polls before arrival; compare with a blocking wait.",["k = ceil(arrive / interval)","EAGAIN calls = k","seen at k * interval"],"Using arrive // interval, which is one short when the arrival isn't a multiple of the interval."]});

P({id:"nf23",tp:"sys",c:"os.io",t:"Level-triggered vs edge-triggered epoll",d:"H",pr:2,
p:`Simulate an epoll server. <code>rounds</code> is a list; each round is a list of <code>(sock, nbytes)</code> arrivals that land in that socket's receive buffer, followed by one call to <code>epoll_wait</code>. In <code>"level"</code> mode the wait reports every socket with unread data; in <code>"edge"</code> mode it reports only sockets that received new data in this round. For each reported socket, in sorted order, the handler reads up to <code>k</code> bytes. After the last round, return <code>(reads, leftover)</code>: the list of <code>(round_index, sock, bytes_read)</code> for each read, and a dict sock → unread bytes for sockets with data left (sorted by socket).`,
sig:"epoll_sim(rounds, k, mode)",st:R`def epoll_sim(rounds, k, mode):
    pass`,
cons:["0 ≤ len(rounds) ≤ 1000","1 ≤ k ≤ 10⁶","mode is \"level\" or \"edge\""],
T:[["epoll_sim([[('a', 10)], [], []], 4, 'level')","([(0, 'a', 4), (1, 'a', 4), (2, 'a', 2)], {})"],["epoll_sim([[('a', 10)], [], []], 4, 'edge')","([(0, 'a', 4)], {'a': 6})"],["epoll_sim([[('b', 3), ('a', 5)], [('b', 1)]], 4, 'edge')","([(0, 'a', 4), (0, 'b', 3), (1, 'b', 1)], {'a': 1})"],["epoll_sim([[('x', 2), ('x', 2)], []], 3, 'level')","([(0, 'x', 3), (1, 'x', 1)], {})"],["epoll_sim([], 5, 'edge')","([], {})"]],
h:["Keep a dict of buffered bytes per socket and a set of sockets with new data this round."],
hz:["epoll can notify in two ways. Level-triggered reports a socket as long as data is waiting, so partial reads are fine. Edge-triggered reports only the transition (new data arrived), so a handler that doesn't read everything will not hear about the remainder until more data comes.","Per round: add the arrivals to each socket's buffer and remember which sockets got data. Decide who is reported (non-empty buffer for level, new arrivals for edge), then read <code>min(k, buffered)</code> from each in sorted order and record it. At the end, collect the non-zero buffers.","<code>buf = {}</code>. For i, arrivals: <code>new = set()</code>; add each n to <code>buf[s]</code> and s to new; <code>reported = sorted(s for s in buf if buf[s] &gt; 0)</code> for level or <code>sorted(new)</code> for edge; for each, <code>n = min(k, buf[s])</code>, record <code>(i, s, n)</code> if n &gt; 0, subtract. Return reads and <code>{s: v for s, v in sorted(buf.items()) if v}</code>."],
sol:R`def epoll_sim(rounds, k, mode):
    buf, reads = {}, []
    for i, arrivals in enumerate(rounds):
        new = set()
        for s, n in arrivals:
            buf[s] = buf.get(s, 0) + n
            new.add(s)
        if mode == "level":
            reported = sorted(s for s in buf if buf[s] > 0)
        else:
            reported = sorted(new)
        for s in reported:
            n = min(k, buf[s])
            if n > 0:
                reads.append((i, s, n))
                buf[s] -= n
    return reads, {s: v for s, v in sorted(buf.items()) if v}`,
why:`Test 2 is the classic edge-triggered bug: 6 bytes sit in the buffer forever because no new edge arrives. Edge-triggered mode saves wake-ups, but only works if handlers drain each socket until EAGAIN.`,
w:["Read k bytes per arrival.","Track buffers; report by level (data waiting) or by edge (new data).",["add arrivals, remember new sockets","level: buf > 0; edge: new this round","read min(k, buf) in sorted order","report leftovers"],"Reporting edge-mode sockets that still have old data, which makes edge behave like level."]});

// ---------- os.containers ----------
P({id:"xf16",tp:"sys",c:"os.containers",t:"Namespaces, cgroup limits and layers (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three pieces of what a container runtime does. <code>ns_pids(host_pids)</code> numbers the processes started in a new PID namespace: the first gets 1, the next 2, and so on; return a dict host pid → namespace pid. <code>throttled(quota, usage)</code> returns how many cgroup periods the container wanted more CPU than its quota. <code>oom(limit, allocs)</code> processes memory allocations <code>(pid, mb)</code> in order inside one cgroup; when an allocation would push the group's total above <code>limit</code>, the OOM killer kills the process currently using the most memory (ties: lowest pid), frees its memory, and the allocation is retried (an allocation by a killed process is dropped); return the list of killed pids. <code>image_size(images, sizes)</code>, where <code>images</code> maps an image to its list of layers and <code>sizes</code> a layer to its size, returns the disk used when equal layers are stored once. Fill the blanks.`,
sig:"ns_pids(host_pids) / throttled(quota, usage) / oom(limit, allocs) / image_size(images, sizes)",
st:R`def ns_pids(host_pids):
    return {hp: i ___ 1 for i, hp in enumerate(host_pids)}

def throttled(quota, usage):
    return sum(1 for u in usage if u ___ quota)

def oom(limit, allocs):
    used, killed = {}, []
    for pid, mb in allocs:
        while pid not in killed and sum(used.values()) + mb > limit:
            victim = min(used, key=lambda p: (-used[p], p))
            killed.append(victim)
            del used[___]
        if pid not in killed:
            used[pid] = used.get(pid, 0) + mb
    return killed

def image_size(images, sizes):
    layers = ___(l for ls in images.values() for l in ls)
    return sum(sizes[l] for l in layers)`,
T:[["ns_pids([48213, 48230, 48231])","{48213: 1, 48230: 2, 48231: 3}"],["throttled(50, [30, 60, 50, 120])","2"],["oom(100, [(1, 60), (2, 30), (2, 30)])","[1]"],["oom(100, [(1, 30), (2, 50), (2, 30)])","[2]"],["oom(100, [(1, 40), (2, 40), (2, 30)])","[1]"],["oom(100, [(1, 50), (2, 20)])","[]"],["image_size({'api': ['base', 'py'], 'web': ['base', 'nginx']}, {'base': 80, 'py': 200, 'nginx': 50})","330"]],
h:["Namespace pids start at 1.","Only usage above the quota is throttled.","Count each shared layer once."],
hz:["A PID namespace numbers its processes from 1. A cgroup CPU quota throttles any period that wanted more than the quota. A memory limit triggers the OOM killer inside the group, which picks the biggest user. Shared image layers are stored once.","<code>ns_pids</code> turns the 0-based position into a 1-based pid. <code>throttled</code> counts usage strictly greater than the quota. <code>oom</code> removes the victim's memory entry. <code>image_size</code> needs a collection that keeps each layer once.","Blanks: <code>+</code>, <code>&gt;</code>, <code>victim</code>, <code>set</code>."],
sol:R`def ns_pids(host_pids):
    return {hp: i + 1 for i, hp in enumerate(host_pids)}

def throttled(quota, usage):
    return sum(1 for u in usage if u > quota)

def oom(limit, allocs):
    used, killed = {}, []
    for pid, mb in allocs:
        while pid not in killed and sum(used.values()) + mb > limit:
            victim = min(used, key=lambda p: (-used[p], p))
            killed.append(victim)
            del used[victim]
        if pid not in killed:
            used[pid] = used.get(pid, 0) + mb
    return killed

def image_size(images, sizes):
    layers = set(l for ls in images.values() for l in ls)
    return sum(sizes[l] for l in layers)`,
why:`In the fourth test the process asking for memory is itself the biggest user, so it is the one killed: the OOM killer chooses by usage, not by who asked last. Namespaces change what a process sees; cgroups change what it can use; layers change what it costs on disk.`,
w:["Treat a container as a small VM with its own resources.","Namespace numbering, cgroup accounting, and shared layers.",["i + 1 for namespace pids","usage > quota","delete the victim's usage","set() of layers"],"Killing the process that made the allocation instead of the largest user."]});

P({id:"nf24",tp:"sys",c:"os.containers",t:"Which containers fit on the node?",d:"M",pr:1,
p:`A scheduler places containers on one node with <code>cpu</code> millicores and <code>mem</code> MB of allocatable capacity. Each request is <code>(name, cpu_request, mem_request)</code>; requests are reserved, not shared. Go through the requests in order and admit each one that still fits in <b>both</b> the remaining CPU and memory; skip those that don't (later, smaller ones may still fit). Return <code>(admitted_names, free_cpu, free_mem)</code>.`,
sig:"admit(cpu, mem, requests)",st:R`def admit(cpu, mem, requests):
    pass`,
cons:["0 ≤ cpu, mem ≤ 10⁹","0 ≤ len(requests) ≤ 10⁴"],
T:[["admit(2000, 4096, [('api', 500, 1024), ('db', 1000, 2048), ('ml', 1000, 512), ('cache', 250, 512)])","(['api', 'db', 'cache'], 250, 512)"],["admit(1000, 1000, [('a', 1000, 1000), ('b', 1, 1)])","(['a'], 0, 0)"],["admit(500, 100, [('big', 400, 200), ('small', 100, 50)])","(['small'], 400, 50)"],["admit(100, 100, [])","([], 100, 100)"]],
h:["Both resources must fit at the same time."],
hz:["Container schedulers (Kubernetes) reserve each container's requested CPU and memory on a node. A container fits only if every requested resource is still available; otherwise it waits or goes elsewhere.","Keep the remaining CPU and memory. For each request check both against what's left; admit and subtract if both fit, otherwise skip it and carry on, since a later smaller request may still fit.","Loop: if <code>c &lt;= cpu and m &lt;= mem</code>: append the name, subtract both. Return <code>(names, cpu, mem)</code>."],
sol:R`def admit(cpu, mem, requests):
    names = []
    for name, c, m in requests:
        if c <= cpu and m <= mem:
            names.append(name)
            cpu -= c
            mem -= m
    return names, cpu, mem`,
why:`Requests are what the scheduler reserves; limits (enforced by cgroups) are what the container may actually use. Packing by requests is why a node can be "full" while its real CPU usage is low.`,
w:["Check CPU only.","Admit a request only if CPU and memory both fit; keep going after a miss.",["both c <= cpu and m <= mem","subtract on admit","don't stop at the first miss"],"Stopping at the first request that doesn't fit."]});

P({id:"nf25",tp:"sys",c:"os.containers",t:"Merge overlay file-system layers",d:"H",pr:2,
p:`A container's root file system is a stack of layers, bottom (base image) to top (the container's writable layer). Each layer is a dict path → contents, where a value of <code>None</code> is a <b>whiteout</b>: it hides that path <i>and everything under it</i> (any path starting with <code>path + "/"</code>) from the layers below. A file in a higher layer replaces the same path below. Write <code>merged(layers)</code> returning the visible files as a sorted list of <code>(path, contents)</code>. Then write <code>copy_up(layers, path, new)</code>: the container modifies a visible file; return the new top layer (a new dict) with the modified copy, leaving the lower layers unchanged; raise <code>FileNotFoundError</code> if the path isn't visible.`,
sig:"merged(layers) / copy_up(layers, path, new)",st:R`def merged(layers):
    pass

def copy_up(layers, path, new):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

BASE = {"/etc/os": "debian", "/usr/bin/sh": "sh", "/var/cache/a": "1", "/var/cache/b": "2"}
APP = {"/app/main.py": "v1", "/var/cache": None}
TOP = {"/app/main.py": "v2", "/etc/os": None}`,
cons:["1 ≤ len(layers) ≤ 50","Up to 10⁴ paths in total"],
T:[["merged([BASE])","[('/etc/os', 'debian'), ('/usr/bin/sh', 'sh'), ('/var/cache/a', '1'), ('/var/cache/b', '2')]"],["merged([BASE, APP])","[('/app/main.py', 'v1'), ('/etc/os', 'debian'), ('/usr/bin/sh', 'sh')]"],["merged([BASE, APP, TOP])","[('/app/main.py', 'v2'), ('/usr/bin/sh', 'sh')]"],["merged([BASE, {'/var/cache/c': '3', '/var/cache': None}])","[('/etc/os', 'debian'), ('/usr/bin/sh', 'sh'), ('/var/cache/c', '3')]"],["(copy_up([BASE, APP, {}], '/usr/bin/sh', 'patched'), BASE['/usr/bin/sh'])","({'/usr/bin/sh': 'patched'}, 'sh')"],["err(lambda: copy_up([BASE, APP, {}], '/var/cache/a', 'x'))","'FileNotFoundError'"]],
h:["Apply layers from the bottom up; a whiteout deletes a path and its subtree from the view so far."],
hz:["An overlay file system shows a union of read-only lower layers and a writable upper layer. Higher layers win; a whiteout entry hides a path (and, for a directory, its whole subtree) from below. Writing to a lower file first copies it up into the top layer, so lower layers stay shared and untouched.","Build the view bottom-up in a dict. For each layer, first apply its whiteouts (remove the path and every path under it from the view so far), then add its files. A file and a whiteout of its parent in the same layer: the whiteout hides only lower layers, so apply whiteouts before the layer's own files. <code>copy_up</code> checks visibility in the merged view, then returns a copy of the top layer with the new contents.","<code>view = {}</code>; for each layer: for each whiteout path p, delete keys equal to p or starting with <code>p + \"/\"</code>; then set every non-None entry. Return <code>sorted(view.items())</code>. <code>copy_up</code>: if path not in <code>dict(merged(layers))</code> raise; <code>top = dict(layers[-1])</code>; <code>top[path] = new</code>; return top."],
sol:R`def merged(layers):
    view = {}
    for layer in layers:
        for p, v in layer.items():
            if v is None:
                for q in [q for q in view if q == p or q.startswith(p + "/")]:
                    del view[q]
        for p, v in layer.items():
            if v is not None:
                view[p] = v
    return sorted(view.items())

def copy_up(layers, path, new):
    if path not in dict(merged(layers)):
        raise FileNotFoundError(path)
    top = dict(layers[-1])
    top[path] = new
    return top`,
why:`This is how Docker's overlay2 driver works: deleting a file from a lower layer can't change that layer (other containers share it), so the upper layer records a whiteout; editing a file copies it up first. It's also why deleting files in a later Dockerfile step doesn't shrink the image.`,
w:["Copy every layer into one directory.","Apply layers bottom-up: whiteouts hide subtrees from below, files override.",["whiteouts first, then the layer's files","a whiteout removes p and p/...","copy-up writes only into a copy of the top layer"],"Applying a layer's files before its whiteouts, so a directory whiteout also deletes files the same layer adds."]});

// ---------- hints for the existing problems ----------
PX("sy20",{cons:["perms is exactly 9 characters of r, w, x or -"],hz:[
"Unix permissions are three groups of rwx (owner, group, others), and each group is one octal digit: read = 4, write = 2, execute = 1.",
"Take the string three characters at a time; each present letter adds its value to that digit. Join the three digits.",
"For i in 0, 3, 6: <code>r, w, x = perms[i:i + 3]</code>; digit = <code>(r == \"r\") * 4 + (w == \"w\") * 2 + (x == \"x\")</code>; append <code>str(digit)</code>. Return the string."]});
PX("sy21",{cons:["len(text) ≤ 10⁶"],hz:[
"<code>wc</code> counts lines as newline characters (so a last line without a newline isn't counted), words as runs of non-whitespace, and characters as the length.",
"Python already has each piece: counting a substring, splitting on any whitespace (which drops empty pieces), and len.",
"Return <code>(text.count(\"\\n\"), len(text.split()), len(text))</code>."]});
PX("zs6",{cons:["mbr is exactly 512 bytes"],hz:[
"The Master Boot Record is the disk's first 512-byte sector: boot code, then four 16-byte partition entries starting at byte 446, then the signature 0x55 0xAA at bytes 510–511. Multi-byte numbers are little-endian.",
"Check the signature first. For each of the four entries, compute its offset; a type byte of 0 means the slot is empty. The boot flag, type and two 32-bit little-endian numbers (start sector and count) give the tuple.",
"Raise ValueError unless <code>mbr[510:512] == b\"\\x55\\xaa\"</code>. For i in 0..3: <code>off = 446 + 16 * i</code>, <code>typ = mbr[off + 4]</code>; if typ: <code>start, n = struct.unpack_from(\"&lt;II\", mbr, off + 8)</code>; append <code>(mbr[off] == 0x80, typ, start, n)</code>."]});
PX("zs7",{cons:["len(s) ≤ 4096"],hz:[
"The kernel command line is a list of space-separated tokens: <code>key=value</code> pairs and bare flags. Quoted values may contain spaces, and a key can appear more than once (like <code>console=</code>).",
"Tokenise with shell rules (<code>shlex.split</code> handles the quotes). Split each token at the first <code>=</code>; no <code>=</code> means a flag with value True. When a key repeats, turn its value into a list and append.",
"For each token: <code>k, eq, v = tok.partition(\"=\")</code>; <code>val = v if eq else True</code>; if k already present, make it a list (wrapping a single value) and append val; else store val."]});
PX("sy22",{cons:["Up to 10⁴ chunks","Each message is shorter than 2³² bytes"],hz:[
"Pipes and TCP deliver a byte stream with no message boundaries, so a 4-byte big-endian length prefix tells the receiver how many bytes belong to each message.",
"Append each chunk to a buffer. Then, as long as the buffer holds a full prefix and the whole message it announces, cut that message out and keep the rest. Stop when the next message is incomplete.",
"<code>buf += c</code>; <code>while len(buf) &gt;= 4</code>: <code>n = int.from_bytes(buf[:4], \"big\")</code>; break if <code>len(buf) &lt; 4 + n</code>; append <code>buf[4:4 + n]</code>; <code>buf = buf[4 + n:]</code>."]});
PX("zs8",{cons:["2 ≤ cap ≤ 10⁶"],hz:[
"A ring buffer reuses a fixed array with two indexes moving forward modulo the capacity: head (next to read) and tail (next to write). Keeping one slot empty distinguishes full from empty.",
"Empty means head == tail. Full means advancing tail by one would land on head. push writes at tail and advances it; pop reads at head and advances it; size is the distance from head to tail modulo cap.",
"push: if <code>(tail + 1) % cap == head</code> return False; store, advance tail, return True. pop: if <code>head == tail</code> return None; read, advance head. size: <code>(tail - head) % cap</code>."]});
PX("sy23",{cons:["Up to 1000 tasks"],hz:[
"An event loop runs many tasks on one thread by switching at pause points. With generators, each <code>yield</code> is a pause and <code>next()</code> resumes the task until its next pause.",
"Keep a FIFO of tasks. Take the first, advance it once and record what it yielded, then put it at the back. A task that raises StopIteration has finished and is dropped.",
"<code>q = deque(tasks)</code>; while q: <code>g = q.popleft()</code>; try <code>out.append(next(g))</code> except StopIteration: continue; <code>q.append(g)</code>. Return out."]});
PX("zs9",{cons:["Up to 10⁴ chunks of up to 64 KB each","The data is valid UTF-8 overall"],hz:[
"read() returns whatever bytes are available, so a line (or even a multi-byte UTF-8 character) can be split across chunks. Work in bytes and decode only complete lines.",
"Keep a bytes buffer. After adding each chunk, split off every complete line (up to a newline) and yield it decoded. Whatever remains is an incomplete line; at the end, yield it if it isn't empty.",
"<code>buf += c</code>; <code>while b\"\\n\" in buf</code>: <code>line, buf = buf.split(b\"\\n\", 1)</code>; <code>yield line.decode()</code>. After the loop, <code>if buf: yield buf.decode()</code>."]});
PX("sy24",{cons:["quota, period ≥ 1","0 ≤ len(usage) ≤ 10⁵"],hz:[
"A cgroup CPU limit allows <code>quota</code> microseconds of CPU in every <code>period</code>; a container that wants more in a period is throttled (paused) until the next one.",
"Each entry of usage is one period's demand, so a period is throttled exactly when the demand exceeds the quota. The period length doesn't change the count.",
"Return <code>sum(1 for u in usage if u &gt; quota)</code>."]});
PX("zs10",{cons:["Up to 1000 images and 10⁴ distinct layers"],hz:[
"Image layers are content-addressed: identical layers have the same digest and are stored once on disk, even when many images use them.",
"Real usage counts each distinct digest once (a set); the naive total counts every image's every layer. For sharing, build digest → set of images and keep the digests used by at least two.",
"<code>unique = sum(sizes[d] for d in set_of_all_digests)</code>, <code>naive = sum(sizes[d] for ls in images.values() for d in ls)</code>. For shared_by, add each image to <code>users[d]</code> and return <code>{d: sorted(u) for d, u in users.items() if len(u) &gt; 1}</code>."]});
}
