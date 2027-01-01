// More runnable practice for operating systems (os.*), networking (net.*) and hardware (hw.*).

// ---------- os ----------
P({id:"zs1",tp:"sys",c:"os.intro",t:"Why multiprogramming keeps the CPU busy",d:"E",pr:2,p:`If each process waits for I/O a fraction <code>p</code> of the time, and n processes are in memory, the CPU is idle only when all n wait at once: utilisation ≈ <code>1 - p ** n</code>. Write <code>utilisation(p, n)</code> rounded to 3 decimals and <code>procs_for(p, target)</code>, the smallest n with utilisation ≥ target.`,
sig:"utilisation(p, n)",st:R`def utilisation(p, n):
    pass

def procs_for(p, target):
    pass`,
T:[["[utilisation(0.8, n) for n in (1, 2, 4, 10)]","[0.2, 0.36, 0.59, 0.893]"],["procs_for(0.8, 0.9)","11"],["procs_for(0.5, 0.99)","7"]],
h:["Increase n until 1 - p ** n reaches the target."],
sol:R`def utilisation(p, n):
    return round(1 - p ** n, 3)

def procs_for(p, target):
    n = 1
    while 1 - p ** n < target:
        n += 1
    return n`,
why:`This is the reason operating systems run many processes at once: while one waits for disk or network, another uses the CPU. I/O-heavy workloads need many processes (or threads, or async tasks) to stay busy.`,
w:["Running one program at a time.","The CPU idles only when every process is waiting.",["Probability all wait: p^n","Utilisation = 1 - p^n","Search n for a target"],"p is the fraction of time waiting, not working."]});

P({id:"zs2",tp:"sys",c:"os.process",t:"Process states: check transitions and time spent",d:"M",pr:2,p:`A process moves through <code>new → ready → running → (waiting → ready | ready | terminated)</code>. Allowed transitions: new→ready, ready→running, running→ready (preempted), running→waiting (I/O), waiting→ready, running→terminated. Write <code>trace(events)</code> for <code>(time, state)</code> events starting with <code>(t0, "new")</code>: raise <code>ValueError</code> on an illegal transition, otherwise return a dict state → total time spent (the final state gets no time).`,
sig:"trace(events)",
setup:R`EV = [(0, "new"), (1, "ready"), (3, "running"), (7, "waiting"), (12, "ready"), (13, "running"), (15, "terminated")]
def illegal():
    try:
        trace([(0, "new"), (1, "running")])
    except ValueError:
        return "illegal"`,
T:[["trace(EV)","{'new': 1, 'ready': 3, 'running': 6, 'waiting': 5}"],["illegal()","'illegal'"],["trace([(5, 'new')])","{}"]],
h:["Check each consecutive pair against a set of allowed (from, to) pairs."],
sol:R`ALLOWED = {("new", "ready"), ("ready", "running"), ("running", "ready"), ("running", "waiting"),
           ("waiting", "ready"), ("running", "terminated")}

def trace(events):
    spent = {}
    for (t1, s1), (t2, s2) in zip(events, events[1:]):
        if (s1, s2) not in ALLOWED:
            raise ValueError(f"{s1} -> {s2}")
        spent[s1] = spent.get(s1, 0) + (t2 - t1)
    return spent`,
why:`A process can't jump from new straight to running: the scheduler only picks from the ready queue. Time in "ready" is time a process wanted the CPU but didn't get it.`,
w:["Tracking a single 'busy' flag.","A small state machine with allowed transitions and timing.",["Walk consecutive pairs","Validate each transition","Add time to the earlier state"],"waiting → running is illegal: it must go back to ready first."]});

P({id:"zs3",tp:"sys",c:"os.concurrency",t:"Every result two racing threads can produce",d:"H",pr:2,p:`<code>x += 1</code> is really three steps: load x into a register, add 1, store. Write <code>outcomes(threads)</code> where <code>threads</code> is a list of how many increments each thread does; starting from x = 0, explore every interleaving of all threads' load/add/store steps (each thread's steps stay in order) and return the sorted list of distinct final values of x.`,
sig:"outcomes(threads)",
T:[["outcomes([1, 1])","[1, 2]"],["outcomes([2, 1])","[1, 2, 3]"],["outcomes([1, 1, 1])","[1, 2, 3]"],["outcomes([3])","[3]"]],
h:["DFS over states (x, per-thread step index, per-thread register); memoise to keep it fast."],
sol:R`def outcomes(threads):
    results, seen = set(), set()
    n = len(threads)

    def go(x, pcs, regs):
        key = (x, pcs, regs)
        if key in seen:
            return
        seen.add(key)
        done = True
        for i in range(n):
            if pcs[i] < 3 * threads[i]:
                done = False
                step = pcs[i] % 3
                r = list(regs)
                nx = x
                if step == 0:
                    r[i] = x
                elif step == 1:
                    r[i] += 1
                else:
                    nx = r[i]
                p = list(pcs)
                p[i] += 1
                go(nx, tuple(p), tuple(r))
        if done:
            results.add(x)

    go(0, tuple([0] * n), tuple([0] * n))
    return sorted(results)`,
why:`Two threads doing one increment each can end with x = 1: an update is lost. Seeing every possible result makes it obvious why shared counters need a lock or an atomic operation.`,
w:["Assuming x ends at the number of increments.","Model each increment as load, add, store and explore all interleavings.",["State: x, step per thread, register per thread","Try advancing each thread","Record x when all are done"],"With 2 threads doing 2 and 1 increments, x can even end at 1."]});

P({id:"zs4",tp:"sys",c:"os.semaphore",t:"A barrier: wait until k threads arrive",d:"M",pr:2,p:`A barrier of size k makes threads wait until k have arrived, then releases them together and resets. Write <code>release_times(arrivals, k)</code> where arrivals are <code>(time, thread)</code> sorted by time; return a dict thread → release time. Threads still waiting at the end (an incomplete group) get <code>None</code>.`,
sig:"release_times(arrivals, k)",
T:[["release_times([(1, 'a'), (4, 'b'), (5, 'c'), (6, 'd'), (9, 'e')], 2)","{'a': 4, 'b': 4, 'c': 6, 'd': 6, 'e': None}"],["release_times([(0, 'a'), (3, 'b'), (7, 'c')], 3)","{'a': 7, 'b': 7, 'c': 7}"],["release_times([], 2)","{}"]],
h:["Collect the current group; when it has k threads, they're all released at the last arrival time."],
sol:R`def release_times(arrivals, k):
    out, group = {}, []
    for t, th in arrivals:
        group.append(th)
        if len(group) == k:
            for g in group:
                out[g] = t
            group = []
    for g in group:
        out[g] = None
    return out`,
why:`Barriers synchronise phases of parallel work (every worker finishes step 1 before anyone starts step 2). They're built from a counter, a mutex and a condition variable or semaphore.`,
w:["Busy-waiting on a shared counter.","Group arrivals in k's; each group leaves at its last arrival.",["Append arrivals","Release a full group","Leave stragglers waiting"],"The barrier resets after each release."]});

P({id:"zs5",tp:"sys",c:"os.syscalls",t:"How many write() system calls does buffering save?",d:"E",pr:2,p:`Unbuffered output makes one <code>write</code> syscall per call. A buffer of size B collects data and calls <code>write</code> when the buffer would overflow (flush what's there first); a single chunk larger than B is written directly. At the end, flush once if anything is left. Write <code>syscalls(sizes, B)</code>; B = 0 means unbuffered.`,
sig:"syscalls(sizes, B)",
T:[["syscalls([10] * 100, 0)","100"],["syscalls([10] * 100, 4096)","1"],["[syscalls([100] * 50, 1000), syscalls([5000, 10, 10], 4096), syscalls([], 4096)]","[5, 2, 0]"]],
h:["Track the buffered amount; flush (count 1) before adding a chunk that wouldn't fit."],
sol:R`def syscalls(sizes, B):
    if B == 0:
        return len(sizes)
    calls, buf = 0, 0
    for n in sizes:
        if buf + n > B and buf:
            calls += 1
            buf = 0
        if n > B:
            calls += 1
        else:
            buf += n
    return calls + (1 if buf else 0)`,
why:`Each system call switches into the kernel, costing far more than a function call. That's why print() and file writes are buffered, and why forgetting to flush loses output on a crash.`,
w:["Writing every small piece immediately.","Collect writes in user space and make one syscall per full buffer.",["Track buffered bytes","Flush before overflowing","Write huge chunks directly","Final flush"],"Don't forget the last partial buffer."]});

P({id:"zs6",tp:"sys",c:"os.boot",t:"Read an MBR partition table",d:"M",pr:1,p:`The Master Boot Record is the first 512 bytes of a disk. Its partition table starts at byte 446: four 16-byte entries. In each entry byte 0 is the boot flag (0x80 = active), byte 4 the partition type, bytes 8–11 the starting sector and bytes 12–15 the number of sectors (both little-endian). The record ends with bytes 0x55 0xAA. Write <code>partitions(mbr)</code> returning a list of <code>(active, type, start, sectors)</code> for non-empty entries (type ≠ 0); raise <code>ValueError</code> if the signature is wrong.`,
sig:"partitions(mbr)",
setup:R`import struct
def make_mbr(entries, sig=b"\x55\xaa"):
    m = bytearray(512)
    for i, (flag, typ, start, n) in enumerate(entries):
        off = 446 + 16 * i
        m[off] = flag
        m[off + 4] = typ
        m[off + 8:off + 16] = struct.pack("<II", start, n)
    m[510:512] = sig
    return bytes(m)
def bad():
    try:
        partitions(make_mbr([], b"\x00\x00"))
    except ValueError:
        return "bad"`,
T:[["partitions(make_mbr([(0x80, 0x83, 2048, 1048576), (0, 0x82, 1050624, 4096)]))","[(True, 131, 2048, 1048576), (False, 130, 1050624, 4096)]"],["partitions(make_mbr([]))","[]"],["bad()","'bad'"]],
h:["<code>struct.unpack_from('&lt;II', mbr, off + 8)</code> reads two little-endian 32-bit ints."],
sol:R`import struct

def partitions(mbr):
    if mbr[510:512] != b"\x55\xaa":
        raise ValueError("no boot signature")
    out = []
    for i in range(4):
        off = 446 + 16 * i
        typ = mbr[off + 4]
        if typ:
            start, n = struct.unpack_from("<II", mbr, off + 8)
            out.append((mbr[off] == 0x80, typ, start, n))
    return out`,
why:`BIOS boot loads this sector and jumps to its code, which uses the table to find the active partition. UEFI with GPT replaced it, but the layout is a classic example of a binary format: fixed offsets and little-endian integers.`,
w:["Guessing at text formats.","Fixed offsets plus struct for little-endian fields.",["Check the 0x55AA signature","Loop over four 16-byte entries","Skip type 0","Unpack start and size"],"x86 is little-endian: bytes 00 08 00 00 mean 2048."]});

P({id:"zs7",tp:"sys",c:"os.boot",t:"Parse the kernel command line",d:"E",pr:2,p:`The bootloader passes the kernel a line like <code>root=/dev/sda1 ro quiet console=ttyS0,115200 console=tty0 init=/bin/sh</code>. Write <code>cmdline(s)</code> returning a dict: <code>key=value</code> items map key → value (if a key repeats, the value becomes a list in order); bare words map to <code>True</code>. Double-quoted values may contain spaces (<code>opt="a b"</code> → "a b").`,
sig:"cmdline(s)",
T:[["cmdline('root=/dev/sda1 ro quiet console=ttyS0,115200 console=tty0 init=/bin/sh')","{'root': '/dev/sda1', 'ro': True, 'quiet': True, 'console': ['ttyS0,115200', 'tty0'], 'init': '/bin/sh'}"],["cmdline('dyndbg=\"file x.c +p\" nosplash')","{'dyndbg': 'file x.c +p', 'nosplash': True}"],["cmdline('')","{}"]],
h:["shlex.split handles the quoted values."],
sol:R`import shlex

def cmdline(s):
    out = {}
    for tok in shlex.split(s):
        k, eq, v = tok.partition("=")
        val = v if eq else True
        if k in out:
            prev = out[k]
            out[k] = (prev if isinstance(prev, list) else [prev]) + [val]
        else:
            out[k] = val
    return out`,
why:`The command line is how you tell the kernel where the root filesystem is and what to run as PID 1. init=/bin/sh is the classic recovery trick when a system won't boot.`,
w:["Splitting on spaces, which breaks quoted values.","Tokenise like a shell, then split each token on the first '='.",["shlex.split","Partition on '='","Flags become True","Repeated keys become lists"],"console= appears twice and both matter (both consoles get output)."]});

P({id:"zs8",tp:"sys",c:"os.ipc",t:"A single-producer, single-consumer ring buffer",d:"M",pr:2,p:`Shared-memory IPC often uses a ring buffer with a head (next read) and tail (next write) index. Write <code>Ring(cap)</code> using a list of <code>cap</code> slots where one slot stays empty to tell full from empty: <code>push(x)</code> returns False when full, <code>pop()</code> returns None when empty, <code>size()</code>.`,
sig:"Ring",st:R`class Ring:
    pass`,
setup:R`def demo():
    r = Ring(4)
    out = [r.push(i) for i in range(5)]
    out += [r.pop(), r.pop(), r.push(7), r.push(8), r.push(9), r.size()]
    out += [r.pop() for _ in range(5)]
    return out`,
T:[["demo()","[True, True, True, False, False, 0, 1, True, True, False, 3, 2, 7, 8, None, None]"],["Ring(2).pop()","None"],["(lambda r: (r.push(1), r.push(2), r.size()))(Ring(2))","(True, False, 1)"]],
h:["full when (tail + 1) % cap == head; empty when head == tail."],
sol:R`class Ring:
    def __init__(self, cap):
        self.buf, self.cap, self.head, self.tail = [None] * cap, cap, 0, 0
    def push(self, x):
        if (self.tail + 1) % self.cap == self.head:
            return False
        self.buf[self.tail] = x
        self.tail = (self.tail + 1) % self.cap
        return True
    def pop(self):
        if self.head == self.tail:
            return None
        x = self.buf[self.head]
        self.head = (self.head + 1) % self.cap
        return x
    def size(self):
        return (self.tail - self.head) % self.cap`,
why:`With one producer and one consumer, each index is written by only one side, so a ring buffer needs no lock. It's used in audio drivers, network cards (DMA rings) and io_uring.`,
w:["A growing list with pop(0).","Fixed slots with wrapping head and tail indexes.",["Wrap indexes with % cap","Full: tail + 1 == head","Empty: head == tail"],"Without the empty slot, full and empty look the same."]});

P({id:"zs9",tp:"sys",c:"os.io",t:"Read lines from data that arrives in chunks",d:"M",pr:2,p:`<code>read()</code> on a socket or pipe returns whatever bytes are ready, so a line can be split across chunks. Write <code>lines(chunks)</code>, a generator yielding complete lines (without "\\n", decoded as UTF-8) as soon as they're complete, and yielding the final partial line (if non-empty) at the end. Handle multi-byte characters split between chunks.`,
sig:"lines(chunks)",
T:[["list(lines([b'hel', b'lo\\nwor', b'ld\\n\\nlast']))","['hello', 'world', '', 'last']"],["list(lines([b'caf', b'\\xc3', b'\\xa9\\n']))","['café']"],["list(lines([]))","[]"],["list(lines([b'a\\nb\\n']))","['a', 'b']"]],
h:["Keep a bytes buffer; split on b'\\n' and decode only complete lines."],
sol:R`def lines(chunks):
    buf = b""
    for c in chunks:
        buf += c
        while b"\n" in buf:
            line, buf = buf.split(b"\n", 1)
            yield line.decode()
    if buf:
        yield buf.decode()`,
why:`Every network protocol parser has this loop: buffer bytes, extract complete messages, keep the rest. Decoding each chunk separately breaks on UTF-8 characters split across reads.`,
w:["Decoding each chunk as it arrives.","Buffer bytes and only decode complete lines.",["Append the chunk","Split off complete lines","Keep the remainder","Yield the leftover at the end"],"Empty lines between two newlines are real lines."]});

P({id:"zs10",tp:"sys",c:"os.containers",t:"Disk used by images that share layers",d:"E",pr:2,p:`Container images are stacks of layers identified by digest; identical layers are stored once. Write <code>disk_usage(images, sizes)</code> where images maps image → list of layer digests and sizes maps digest → MB. Return <code>(unique_mb, naive_mb)</code>: the real disk used and the total if nothing were shared. Write <code>shared_by(images)</code> returning digest → sorted list of images using it, only for layers used by 2+ images.`,
sig:"disk_usage(images, sizes)",st:R`def disk_usage(images, sizes):
    pass

def shared_by(images):
    pass`,
setup:R`IMAGES = {"api": ["base", "python", "api-code"], "worker": ["base", "python", "worker-code"], "web": ["base", "node", "web-code"]}
SIZES = {"base": 80, "python": 120, "node": 150, "api-code": 5, "worker-code": 3, "web-code": 20}`,
T:[["disk_usage(IMAGES, SIZES)","(378, 658)"],["shared_by(IMAGES)","{'base': ['api', 'web', 'worker'], 'python': ['api', 'worker']}"],["disk_usage({}, {})","(0, 0)"]],
h:["Unique = sum over the set of all digests."],
sol:R`def disk_usage(images, sizes):
    all_layers = {d for ls in images.values() for d in ls}
    naive = sum(sizes[d] for ls in images.values() for d in ls)
    return sum(sizes[d] for d in all_layers), naive

def shared_by(images):
    users = {}
    for img, ls in images.items():
        for d in ls:
            users.setdefault(d, set()).add(img)
    return {d: sorted(u) for d, u in users.items() if len(u) > 1}`,
why:`Layer sharing is why a common base image saves disk and download time, and why putting rarely changing steps (installing dependencies) before your code in a Dockerfile speeds up builds.`,
w:["Assuming each image costs its full size.","Count each layer digest once.",["Collect all digests","Sum unique sizes","Sum per-image sizes for comparison","Find layers with many users"],"Layer order inside an image doesn't affect disk usage."]});

// ---------- net ----------
P({id:"zs11",tp:"net",c:"net.internet",t:"The Internet checksum (RFC 1071)",d:"M",pr:2,p:`IP, TCP and UDP headers carry a 16-bit checksum: add the data as big-endian 16-bit words (pad an odd byte with 0) using ones' complement addition (fold any carry back into the low 16 bits), then flip all bits. Write <code>checksum(data)</code> returning the int, and <code>valid(data_with_checksum)</code>: summing data that includes a correct checksum and flipping gives 0.`,
sig:"checksum(data)",st:R`def checksum(data):
    pass

def valid(data):
    pass`,
setup:R`HDR = bytes.fromhex("450000730000400040110000c0a80001c0a800c7")`,
T:[["hex(checksum(HDR))","'0xb861'"],["valid(HDR[:10] + checksum(HDR).to_bytes(2, 'big') + HDR[12:])","True"],["[checksum(b''), checksum(b'\\x01')]","[65535, 65279]"],["valid(HDR)","False"]],
h:["s = (s & 0xFFFF) + (s >> 16) until s fits in 16 bits; result = ~s & 0xFFFF."],
sol:R`def _sum(data):
    if len(data) % 2:
        data += b"\x00"
    s = 0
    for i in range(0, len(data), 2):
        s += (data[i] << 8) | data[i + 1]
        s = (s & 0xFFFF) + (s >> 16)
    return s

def checksum(data):
    return ~_sum(data) & 0xFFFF

def valid(data):
    return checksum(data) == 0`,
why:`Every router checks (and, for IP, recomputes) this checksum. It's cheap and catches most transmission errors, but not deliberate tampering: that needs a MAC or TLS.`,
w:["A normal sum modulo 65536.","Ones' complement sum: fold carries back in, then invert.",["Pad to even length","Add 16-bit words","Fold carries","Invert"],"The checksum field itself must be zero when computing it."]});

P({id:"zs12",tp:"net",c:"net.url",t:"Percent-encoding by hand",d:"E",pr:2,p:`Write <code>encode(s)</code>: encode the text as UTF-8 and keep unreserved bytes (A–Z a–z 0–9 and <code>- _ . ~</code>) as they are; every other byte becomes <code>%XX</code> with uppercase hex. Write <code>decode(s)</code> reversing it (also turning "+" into a space, as in form data).`,
sig:"encode(s)",st:R`def encode(s):
    pass

def decode(s):
    pass`,
T:[["encode('a b&c=d/é')","'a%20b%26c%3Dd%2F%C3%A9'"],["decode('caf%C3%A9+au+lait%21')","'café au lait!'"],["all(decode(encode(x)) == x for x in ('', '100%', 'ü/ß?', 'a~b'))","True"]],
h:["Work on bytes: s.encode() for encoding; collect bytes and .decode() at the end for decoding."],
sol:R`SAFE = set(b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.~")

def encode(s):
    return "".join(chr(b) if b in SAFE else f"%{b:02X}" for b in s.encode())

def decode(s):
    out, i = bytearray(), 0
    while i < len(s):
        c = s[i]
        if c == "%":
            out.append(int(s[i + 1:i + 3], 16))
            i += 3
        else:
            out += b" " if c == "+" else c.encode()
            i += 1
    return out.decode()`,
why:`URLs can only contain a few ASCII characters, so everything else (spaces, &, non-English letters) is encoded as bytes. Double-encoding or forgetting to encode user input breaks links and causes injection bugs.`,
w:["Encoding characters instead of UTF-8 bytes.","Work byte by byte: safe bytes stay, others become %XX.",["UTF-8 encode","Map each byte","Decode by collecting bytes"],"é is two bytes, so it becomes %C3%A9."]});

P({id:"zs13",tp:"net",c:"net.osi",t:"Parse an IPv4 header",d:"M",pr:2,p:`Write <code>parse_ipv4(b)</code> returning a dict with <code>version</code>, <code>ihl</code> (header length in bytes), <code>total_length</code>, <code>ttl</code>, <code>protocol</code> (name: 1 "ICMP", 6 "TCP", 17 "UDP", else the number), <code>src</code> and <code>dst</code> (dotted strings) and <code>dont_fragment</code> (bool, the DF flag is bit 0x4000 of bytes 6–7).`,
sig:"parse_ipv4(b)",
setup:R`PKT = bytes.fromhex("4500003c1c4640004006b1e6ac100a63ac100a0c")`,
T:[["parse_ipv4(PKT)","{'version': 4, 'ihl': 20, 'total_length': 60, 'ttl': 64, 'protocol': 'TCP', 'src': '172.16.10.99', 'dst': '172.16.10.12', 'dont_fragment': True}"],["parse_ipv4(bytes.fromhex('45000054000000004001f64cc0a80001c0a80002'))['protocol']","'ICMP'"],["parse_ipv4(bytes.fromhex('46000054000000003f11f64c0a0000010a000002'))['ihl']","24"]],
h:["struct.unpack('!BBHHHBBH4s4s', b[:20]) gives the fixed fields in network byte order."],
sol:R`import struct
import ipaddress

PROTO = {1: "ICMP", 6: "TCP", 17: "UDP"}

def parse_ipv4(b):
    vihl, tos, total, ident, flags, ttl, proto, csum, src, dst = struct.unpack("!BBHHHBBH4s4s", b[:20])
    return {
        "version": vihl >> 4,
        "ihl": (vihl & 0x0F) * 4,
        "total_length": total,
        "ttl": ttl,
        "protocol": PROTO.get(proto, proto),
        "src": str(ipaddress.IPv4Address(src)),
        "dst": str(ipaddress.IPv4Address(dst)),
        "dont_fragment": bool(flags & 0x4000),
    }`,
why:`Each layer wraps the one above in its own header. Reading one header by hand (what Wireshark does for you) makes the layers concrete: here the network layer says "TCP inside, from 172.16.10.99".`,
w:["Treating the packet as text.","Unpack the fixed 20-byte header with struct in network (big-endian) order.",["Unpack fields","Split version and IHL nibbles","Map the protocol number","Format addresses"],"IHL counts 32-bit words, so multiply by 4."]});

P({id:"zs14",tp:"net",c:"net.tcpudp",t:"Bandwidth-delay product: is the window big enough?",d:"E",pr:2,p:`TCP can have at most one window of unacknowledged data in flight per round trip. Write <code>max_mbps(window_bytes, rtt_ms)</code> (rounded to 1 decimal) and <code>window_for(mbps, rtt_ms)</code> returning the bytes in flight needed to fill the link (the bandwidth-delay product, rounded up to a whole byte).`,
sig:"max_mbps(window_bytes, rtt_ms)",st:R`def max_mbps(window_bytes, rtt_ms):
    pass

def window_for(mbps, rtt_ms):
    pass`,
T:[["[max_mbps(65535, 10), max_mbps(65535, 100)]","[52.4, 5.2]"],["window_for(1000, 80)","10000000"],["window_for(100, 0.5)","6250"]],
h:["bits per second = window * 8 / (rtt / 1000)."],
sol:R`import math

def max_mbps(window_bytes, rtt_ms):
    return round(window_bytes * 8 / (rtt_ms / 1000) / 1e6, 1)

def window_for(mbps, rtt_ms):
    return math.ceil(mbps * 1e6 / 8 * rtt_ms / 1000)`,
why:`A 64 KB window across an ocean (100 ms) caps a connection at about 5 Mbit/s no matter how fast the link is. That's why TCP has window scaling and why long fat networks need tuning.`,
w:["Blaming bandwidth for slow transfers over long distances.","Throughput ≤ window / RTT.",["Convert bytes to bits","Divide by RTT in seconds","Invert for the needed window"],"ms vs seconds is the usual mistake."]});

P({id:"zs15",tp:"net",c:"net.handshake",t:"Track TCP sequence and acknowledgement numbers",d:"M",pr:2,p:`Write <code>conversation(isn_c, isn_s, sends)</code>. The handshake is SYN (client seq = isn_c), SYN-ACK (server seq = isn_s, ack = isn_c + 1), ACK (seq = isn_c + 1, ack = isn_s + 1). Then <code>sends</code> is a list of <code>(side, nbytes)</code>; each segment has seq = that side's next sequence number and ack = the next byte it expects from the other side. Return a list of <code>(side, flags, seq, ack)</code> for every segment, flags "SYN", "SYN-ACK", "ACK" for the handshake and "DATA" after.`,
sig:"conversation(isn_c, isn_s, sends)",
T:[["conversation(1000, 5000, [('c', 100), ('s', 300), ('c', 50)])","[('c', 'SYN', 1000, 0), ('s', 'SYN-ACK', 5000, 1001), ('c', 'ACK', 1001, 5001), ('c', 'DATA', 1001, 5001), ('s', 'DATA', 5001, 1101), ('c', 'DATA', 1101, 5301)]"],["conversation(0, 0, [])","[('c', 'SYN', 0, 0), ('s', 'SYN-ACK', 0, 1), ('c', 'ACK', 1, 1)]"],["conversation(7, 9, [('s', 1)])[-1]","('s', 'DATA', 10, 8)"]],
h:["SYN consumes one sequence number. Keep next_seq for each side."],
sol:R`def conversation(isn_c, isn_s, sends):
    out = [("c", "SYN", isn_c, 0), ("s", "SYN-ACK", isn_s, isn_c + 1), ("c", "ACK", isn_c + 1, isn_s + 1)]
    nxt = {"c": isn_c + 1, "s": isn_s + 1}
    other = {"c": "s", "s": "c"}
    for side, n in sends:
        out.append((side, "DATA", nxt[side], nxt[other[side]]))
        nxt[side] += n
    return out`,
why:`Sequence numbers count bytes, and the SYN counts as one. Reading seq/ack pairs in a packet capture tells you exactly what was received and what's missing.`,
w:["Numbering packets instead of bytes.","Each side's sequence number advances by the bytes it sends; ack is the next byte expected.",["Handshake: SYN uses one number","Track next seq per side","Ack = other side's next seq"],"The ACK of the handshake carries no data, so it doesn't advance seq."]});

P({id:"zs16",tp:"net",c:"net.http",t:"Decode a chunked HTTP body",d:"M",pr:2,p:`With <code>Transfer-Encoding: chunked</code>, the body is a series of chunks: a hex size line (optionally followed by <code>;extensions</code>), CRLF, that many bytes, CRLF; a size of 0 ends the body (trailer lines may follow, ending with an empty line). Write <code>dechunk(raw)</code> returning the body bytes, and <code>chunk(body, size)</code> producing chunked bytes with chunks of at most <code>size</code> bytes.`,
sig:"dechunk(raw)",st:R`def dechunk(raw):
    pass

def chunk(body, size):
    pass`,
T:[["dechunk(b'4\\r\\nWiki\\r\\n6;x=1\\r\\npedia \\r\\nE\\r\\nin \\r\\n\\r\\nchunks.\\r\\n0\\r\\n\\r\\n')","b'Wikipedia in \\r\\n\\r\\nchunks.'"],["chunk(b'hello world', 4)","b'4\\r\\nhell\\r\\n4\\r\\no wo\\r\\n3\\r\\nrld\\r\\n0\\r\\n\\r\\n'"],["dechunk(chunk(b'x' * 1000, 300)) == b'x' * 1000","True"]],
h:["Find the CRLF after the size line, parse int(size.split(b';')[0], 16), slice the data, skip its CRLF."],
sol:R`def dechunk(raw):
    body, i = b"", 0
    while True:
        j = raw.index(b"\r\n", i)
        n = int(raw[i:j].split(b";")[0], 16)
        if n == 0:
            return body
        body += raw[j + 2:j + 2 + n]
        i = j + 2 + n + 2

def chunk(body, size):
    out = b""
    for k in range(0, len(body), size):
        part = body[k:k + size]
        out += b"%x\r\n" % len(part) + part + b"\r\n"
    return out + b"0\r\n\r\n"`,
why:`Chunked encoding lets a server stream a response before it knows the total length (server-sent events, large generated pages). HTTP/2 and 3 replace it with framing.`,
w:["Reading until the connection closes.","Each chunk says its own length in hex.",["Read the size line","Parse hex, ignore extensions","Take that many bytes","Stop at size 0"],"Chunk data can contain CRLF; trust the size, not the line breaks."]});

P({id:"zs17",tp:"net",c:"net.http2",t:"Multiplex streams into HTTP/2 frames",d:"M",pr:2,p:`HTTP/2 sends many responses over one connection by splitting them into frames. Write <code>frames(streams, max_frame)</code> where streams maps stream id → body length. Send frames round-robin by ascending stream id, each up to <code>max_frame</code> bytes, skipping finished streams. Return a list of <code>(stream_id, nbytes, end_stream)</code>.`,
sig:"frames(streams, max_frame)",
T:[["frames({1: 10, 3: 25, 5: 4}, 10)","[(1, 10, True), (3, 10, False), (5, 4, True), (3, 10, False), (3, 5, True)]"],["frames({7: 0}, 16)","[(7, 0, True)]"],["len(frames({1: 16384 * 3}, 16384))","3"]],
h:["Keep remaining bytes per stream; loop rounds until all are done. An empty body still needs one frame with end_stream."],
sol:R`def frames(streams, max_frame):
    left = dict(streams)
    out = []
    while left:
        for sid in sorted(left):
            n = min(max_frame, left[sid])
            left[sid] -= n
            done = left[sid] == 0
            out.append((sid, n, done))
            if done:
                del left[sid]
    return out`,
why:`Interleaving frames removes HTTP/1.1's head-of-line blocking at the application layer: a big image no longer delays a small CSS file on the same connection. TCP-level head-of-line blocking remains, which HTTP/3 (QUIC) fixes.`,
w:["Sending each response completely before the next.","Round-robin frames across streams.",["Track remaining bytes","One frame per stream per round","Mark the last frame end_stream"],"A zero-length body still needs a frame that ends the stream."]});

P({id:"zs18",tp:"net",c:"net.tls",t:"Validate a certificate chain",d:"H",pr:2,p:`Certificates are dicts: <code>subject, issuer, not_before, not_after</code> (ISO dates), <code>names</code> (hostnames, maybe with a leading <code>*.</code> wildcard; only for the leaf) and <code>ca</code> (bool). Write <code>validate(chain, roots, host, today)</code>: chain[0] is the leaf. Return "ok" or the first problem: "expired" (any cert outside its dates), "name mismatch" (host doesn't match the leaf; a wildcard matches exactly one label), then link by link from the leaf on "broken chain" (the cert's issuer isn't the subject of the next cert) or "not a CA" (that next cert may not issue any), and at last "untrusted" (the last cert's issuer is not a subject in roots).`,
sig:"validate(chain, roots, host, today)",
setup:R`LEAF = {"subject": "shop.example.com", "issuer": "Example CA 1", "not_before": "2024-01-01", "not_after": "2025-01-01", "names": ["shop.example.com", "*.shop.example.com"], "ca": False}
INTER = {"subject": "Example CA 1", "issuer": "Root X", "not_before": "2020-01-01", "not_after": "2030-01-01", "ca": True}
ROOTS = [{"subject": "Root X", "ca": True}]`,
T:[["validate([LEAF], ROOTS, 'shop.example.com', '2024-06-01')","'untrusted'"],["[validate([LEAF, INTER], ROOTS, h, '2024-06-01') for h in ('shop.example.com', 'api.shop.example.com', 'a.b.shop.example.com', 'example.com')]","['ok', 'ok', 'name mismatch', 'name mismatch']"],["[validate([LEAF, INTER], ROOTS, 'shop.example.com', '2025-02-01'), validate([LEAF, dict(INTER, ca=False)], ROOTS, 'shop.example.com', '2024-06-01'), validate([LEAF, dict(INTER, subject='Other')], ROOTS, 'shop.example.com', '2024-06-01'), validate([LEAF, INTER], [], 'shop.example.com', '2024-06-01')]","['expired', 'not a CA', 'broken chain', 'untrusted']"]],
h:["Wildcard: '*.x.y' matches host if host has one more label and host.split('.', 1)[1] == 'x.y'."],
sol:R`def matches(host, name):
    if name.startswith("*."):
        parts = host.split(".", 1)
        return len(parts) == 2 and parts[1] == name[2:]
    return host == name

def validate(chain, roots, host, today):
    if any(not (c["not_before"] <= today <= c["not_after"]) for c in chain):
        return "expired"
    if not any(matches(host, n) for n in chain[0].get("names", [])):
        return "name mismatch"
    for child, parent in zip(chain, chain[1:]):
        if child["issuer"] != parent["subject"]:
            return "broken chain"
        if not parent.get("ca"):
            return "not a CA"
    if chain[-1]["issuer"] not in {r["subject"] for r in roots}:
        return "untrusted"
    return "ok"`,
why:`TLS is only secure because clients check the whole chain: dates, hostname, CA flags and a trusted root. Skipping any check (verify=False) makes the encryption worthless against an attacker in the middle.`,
w:["Checking only that a certificate exists.","Walk the chain from the leaf to a trusted root, checking each rule.",["Dates","Hostname with wildcard rules","Issuer/subject links","CA flags","Trusted root"],"A wildcard covers one label: *.shop.example.com doesn't match a.b.shop.example.com."]});

P({id:"zs19",tp:"net",c:"net.sockets",t:"How fast can you open connections before ports run out?",d:"E",pr:2,p:`Each outgoing connection to the same destination (IP and port) needs a distinct local ephemeral port, and a closed connection keeps its port in TIME_WAIT for <code>time_wait</code> seconds. Write <code>max_rate(lo, hi, time_wait)</code>: connections per second sustainable with ports lo..hi inclusive (rounded to 1 decimal). Write <code>ports_needed(rate, time_wait)</code> (rounded up).`,
sig:"max_rate(lo, hi, time_wait)",st:R`def max_rate(lo, hi, time_wait):
    pass

def ports_needed(rate, time_wait):
    pass`,
T:[["max_rate(32768, 60999, 60)","470.5"],["ports_needed(1000, 60)","60000"],["ports_needed(1500, 60) > 60999 - 32768 + 1","True"]],
h:["Each port is busy for time_wait seconds after use."],
sol:R`import math

def max_rate(lo, hi, time_wait):
    return round((hi - lo + 1) / time_wait, 1)

def ports_needed(rate, time_wait):
    return math.ceil(rate * time_wait)`,
why:`A service opening a new connection per request to one backend can run out of ephemeral ports at a few hundred requests per second. Connection pooling and keep-alive fix it.`,
w:["Assuming ports are unlimited.","Ports in use ≈ rate × TIME_WAIT duration.",["Count available ports","Divide by TIME_WAIT","Invert for the needed ports"],"The limit is per destination (IP, port): more backends means more room."]});

P({id:"zs20",tp:"net",c:"net.nat",t:"Port forwarding rules on a router",d:"E",pr:2,p:`Rules are <code>(proto, ext_lo, ext_hi, internal_ip, int_lo)</code>: external ports ext_lo..ext_hi map to internal_ip starting at int_lo (same offset). Write <code>forward(rules, proto, port)</code> returning <code>(internal_ip, internal_port)</code> for the first matching rule, or None (the router drops it). proto is "tcp" or "udp"; a rule with proto "both" matches either.`,
sig:"forward(rules, proto, port)",
setup:R`RULES = [("tcp", 443, 443, "192.168.1.10", 8443), ("both", 27015, 27030, "192.168.1.20", 27015), ("udp", 51820, 51820, "192.168.1.30", 51820)]`,
T:[["[forward(RULES, 'tcp', 443), forward(RULES, 'udp', 27020), forward(RULES, 'tcp', 27031), forward(RULES, 'tcp', 51820)]","[('192.168.1.10', 8443), ('192.168.1.20', 27020), None, None]"],["forward(RULES, 'udp', 51820)","('192.168.1.30', 51820)"],["forward([], 'tcp', 80)","None"]],
h:["Internal port = int_lo + (port - ext_lo)."],
sol:R`def forward(rules, proto, port):
    for p, lo, hi, ip, ilo in rules:
        if p in (proto, "both") and lo <= port <= hi:
            return ip, ilo + (port - lo)
    return None`,
why:`NAT hides home devices behind one public IP, so unsolicited inbound traffic is dropped unless a forwarding rule says where it goes. That's also why peer-to-peer apps need hole punching.`,
w:["Expecting inbound connections to reach a laptop automatically.","Match protocol and port range, then map to the internal address with the same offset.",["Check protocol","Check range","Compute the internal port"],"No rule means the packet is dropped."]});

P({id:"zs21",tp:"net",c:"net.proxy",t:"A reverse proxy's routing table",d:"M",pr:2,p:`Write <code>route(routes, host, path)</code>. Routes are <code>(host_pattern, path_prefix, backend)</code>; host_pattern is an exact host or <code>"*"</code>. Choose the route whose host matches (exact beats <code>*</code>) and whose prefix matches at a segment boundary (<code>/api</code> matches <code>/api</code> and <code>/api/x</code> but not <code>/apix</code>; <code>/</code> matches everything), preferring exact host first, then the longest prefix. Return the backend or None.`,
sig:"route(routes, host, path)",
setup:R`ROUTES = [("*", "/", "web"), ("*", "/api", "api"), ("*", "/api/admin", "admin"), ("docs.example.com", "/", "docs"), ("*", "/static", "cdn")]`,
T:[["[route(ROUTES, 'example.com', p) for p in ('/', '/api', '/api/users', '/apix', '/api/admin/x', '/static/a.css')]","['web', 'api', 'api', 'web', 'admin', 'cdn']"],["route(ROUTES, 'docs.example.com', '/api')","'docs'"],["route([('a.com', '/', 'x')], 'b.com', '/')","None"]],
h:["Sort candidates by (host is exact, len(prefix)) and take the max."],
sol:R`def prefix_ok(prefix, path):
    if prefix == "/":
        return True
    return path == prefix or path.startswith(prefix + "/")

def route(routes, host, path):
    best = None
    for h, prefix, backend in routes:
        if (h == host or h == "*") and prefix_ok(prefix, path):
            key = (h == host, len(prefix))
            if best is None or key > best[0]:
                best = (key, backend)
    return best[1] if best else None`,
why:`Nginx, Envoy and cloud load balancers all route by host, then longest matching path. Matching on a segment boundary avoids sending /apix to the API by accident.`,
w:["First match in list order.","Exact host beats wildcard; longer prefix beats shorter.",["Filter matching routes","Rank by (exact host, prefix length)","Return the best backend"],"startswith('/api') alone would match '/apix'."]});

P({id:"zs22",tp:"net",c:"net.httpcodes",t:"How long to wait: parse Retry-After",d:"M",pr:2,p:`A 429 or 503 response may carry <code>Retry-After</code> as seconds (<code>"120"</code>) or an HTTP date (<code>"Wed, 21 Oct 2015 07:28:00 GMT"</code>). Write <code>wait_seconds(headers, now)</code> where <code>now</code> is a timezone-aware datetime: return the seconds to wait (int, never negative), or None if the header is missing or unparseable. Header names are case-insensitive.`,
sig:"wait_seconds(headers, now)",
setup:R`from datetime import datetime, timezone
NOW = datetime(2015, 10, 21, 7, 20, 0, tzinfo=timezone.utc)`,
T:[["wait_seconds({'RETRY-AFTER': ' 0 '}, NOW)","0"],["wait_seconds({'Retry-After': '120'}, NOW)","120"],["[wait_seconds({'retry-after': 'Wed, 21 Oct 2015 07:28:00 GMT'}, NOW), wait_seconds({'Retry-After': 'Wed, 21 Oct 2015 07:00:00 GMT'}, NOW), wait_seconds({}, NOW), wait_seconds({'Retry-After': 'soon'}, NOW)]","[480, 0, None, None]"]],
h:["email.utils.parsedate_to_datetime parses HTTP dates."],
sol:R`from email.utils import parsedate_to_datetime

def wait_seconds(headers, now):
    v = next((val for k, val in headers.items() if k.lower() == "retry-after"), None)
    if v is None:
        return None
    v = v.strip()
    if v.isdigit():
        return int(v)
    try:
        when = parsedate_to_datetime(v)
    except (TypeError, ValueError):
        return None
    if when is None:
        return None
    return max(0, int((when - now).total_seconds()))`,
why:`Clients that ignore 429/503 and retry immediately turn a brief overload into an outage. Honouring Retry-After (with backoff when it's missing) is part of being a good API client.`,
w:["Retrying in a tight loop.","Read Retry-After in either format and wait that long.",["Find the header case-insensitively","Integer seconds","Or parse an HTTP date","Clamp at zero"],"A date in the past means retry now, not a negative sleep."]});

P({id:"zs23",tp:"net",c:"net.troubleshoot",t:"Summarise ping output",d:"E",pr:2,p:`Write <code>ping_summary(output)</code> for Linux ping output: count reply lines (<code>... time=12.3 ms</code>) and the transmitted count from the line <code>N packets transmitted, M received</code>. Return <code>{"sent", "received", "loss_pct", "avg_ms", "max_ms"}</code> with loss rounded to 1 decimal and times rounded to 2 (None when there are no replies).`,
sig:"ping_summary(output)",
setup:R`OUT = """PING example.com (93.184.216.34) 56(84) bytes of data.
64 bytes from 93.184.216.34: icmp_seq=1 ttl=56 time=11.8 ms
64 bytes from 93.184.216.34: icmp_seq=2 ttl=56 time=12.4 ms
64 bytes from 93.184.216.34: icmp_seq=4 ttl=56 time=48.0 ms

--- example.com ping statistics ---
4 packets transmitted, 3 received, 25% packet loss, time 3004ms"""
DEAD = "PING 10.0.0.9\n\n--- 10.0.0.9 ping statistics ---\n3 packets transmitted, 0 received, 100% packet loss, time 2030ms"`,
T:[["ping_summary(OUT)","{'sent': 4, 'received': 3, 'loss_pct': 25.0, 'avg_ms': 24.07, 'max_ms': 48.0}"],["ping_summary(DEAD)","{'sent': 3, 'received': 0, 'loss_pct': 100.0, 'avg_ms': None, 'max_ms': None}"],["ping_summary(OUT)['received']","3"]],
h:["re.findall(r'time=([\\d.]+) ms', output)."],
sol:R`import re

def ping_summary(output):
    times = [float(t) for t in re.findall(r"time=([\d.]+) ms", output)]
    sent = int(re.search(r"(\d+) packets transmitted", output).group(1))
    return {
        "sent": sent,
        "received": len(times),
        "loss_pct": round(100 * (sent - len(times)) / sent, 1) if sent else 0.0,
        "avg_ms": round(sum(times) / len(times), 2) if times else None,
        "max_ms": round(max(times), 2) if times else None,
    }`,
why:`Loss and latency spikes narrow a problem down fast: 100% loss suggests routing or a firewall; occasional loss and high max latency suggest congestion or Wi-Fi.`,
w:["Eyeballing long outputs.","Extract the numbers with regexes and compute the summary.",["Find reply times","Find packets transmitted","Compute loss, average and max"],"No replies means no average: return None, not a crash."]});

// ---------- hw ----------
P({id:"zs24",tp:"sys",c:"hw.transistor",t:"Dynamic power: why clock speeds stopped rising",d:"E",pr:2,p:`A chip's switching power is roughly <code>P = a · C · V² · f</code> (activity factor, capacitance, voltage, frequency). Write <code>power(a, C, V, f)</code> in watts rounded to 2 decimals, and <code>scale(V_factor, f_factor)</code>: the factor by which power changes when voltage and frequency are scaled (rounded to 3).`,
sig:"power(a, C, V, f)",st:R`def power(a, C, V, f):
    pass

def scale(V_factor, f_factor):
    pass`,
T:[["power(0.1, 1e-9, 1.0, 3e9)","0.3"],["[scale(1, 2), scale(1.2, 2), scale(0.8, 0.8)]","[2, 2.88, 0.512]"],["power(0.2, 2e-9, 0.9, 2e9)","0.65"]],
h:["Power scales with V squared and f linearly."],
sol:R`def power(a, C, V, f):
    return round(a * C * V * V * f, 2)

def scale(V_factor, f_factor):
    return round(V_factor ** 2 * f_factor, 3)`,
why:`Higher clocks need higher voltage, so power grows much faster than speed. Around 2005 chips hit the heat limit, and the industry switched to more cores at lower clocks.`,
w:["Assuming doubling the clock doubles performance for free.","Power ∝ V²f, and higher f needs higher V.",["Plug into the formula","Scale V squared and f"],"A 20% voltage bump with 2× clock almost triples power."]});

P({id:"zs25",tp:"sys",c:"hw.chips",t:"How many dies fit on a wafer?",d:"M",pr:2,p:`A common estimate for dies per wafer is <code>π·(d/2)² / A − π·d / √(2·A)</code> for wafer diameter d (mm) and die area A (mm²), rounded down. Write <code>dies_per_wafer(d, A)</code> and <code>cost_per_good_die(wafer_cost, d, A, yield_pct)</code> rounded to 2 decimals.`,
sig:"dies_per_wafer(d, A)",st:R`def dies_per_wafer(d, A):
    pass

def cost_per_good_die(wafer_cost, d, A, yield_pct):
    pass`,
T:[["[dies_per_wafer(300, 100), dies_per_wafer(300, 600)]","[640, 90]"],["cost_per_good_die(10000, 300, 100, 90)","17.36"],["cost_per_good_die(10000, 300, 600, 40)","277.78"]],
h:["math.floor(math.pi * (d / 2) ** 2 / A - math.pi * d / math.sqrt(2 * A))."],
sol:R`import math

def dies_per_wafer(d, A):
    return math.floor(math.pi * (d / 2) ** 2 / A - math.pi * d / math.sqrt(2 * A))

def cost_per_good_die(wafer_cost, d, A, yield_pct):
    good = dies_per_wafer(d, A) * yield_pct / 100
    return round(wafer_cost / good, 2)`,
why:`Big dies lose twice: fewer fit on a wafer (more waste at the edges) and each is more likely to contain a defect. That's the economics behind chiplets.`,
w:["Assuming cost scales with area.","Fewer dies per wafer and lower yield multiply.",["Area term","Edge-loss term","Floor","Divide cost by good dies"],"Yield is a percentage: divide by 100."]});

P({id:"zs26",tp:"sys",c:"hw.cpu",t:"CPI, clock rate and execution time",d:"E",pr:2,p:`Write <code>cpi(mix)</code> where mix maps instruction class → <code>(fraction, cycles)</code>, returning the average cycles per instruction (rounded to 3). Write <code>exec_ms(instructions, mix, ghz)</code>: instructions × CPI / clock, in milliseconds rounded to 3.`,
sig:"cpi(mix)",st:R`def cpi(mix):
    pass

def exec_ms(instructions, mix, ghz):
    pass`,
setup:R`MIX = {"alu": (0.5, 1), "load": (0.25, 4), "store": (0.1, 3), "branch": (0.15, 2)}
FAST_MEM = dict(MIX, load=(0.25, 2))`,
T:[["cpi(MIX)","2.1"],["exec_ms(10**9, MIX, 3.0)","700.0"],["exec_ms(10**9, FAST_MEM, 3.0) < exec_ms(10**9, MIX, 3.0)","True"]],
h:["CPI = Σ fraction × cycles; seconds = instructions × CPI / (ghz × 1e9)."],
sol:R`def cpi(mix):
    return round(sum(f * c for f, c in mix.values()), 3)

def exec_ms(instructions, mix, ghz):
    return round(instructions * sum(f * c for f, c in mix.values()) / (ghz * 1e9) * 1000, 3)`,
why:`Time = instructions × CPI × clock period. A faster clock doesn't help if loads take more cycles: memory stalls usually dominate CPI in real programs.`,
w:["Comparing CPUs by GHz alone.","Weight each instruction class's cycles by how often it occurs.",["Weighted CPI","Total cycles","Divide by frequency"],"GHz means 10⁹ cycles per second."]});

P({id:"zs27",tp:"sys",c:"hw.memory",t:"Little-endian vs big-endian, by hand",d:"E",pr:2,p:`Write <code>to_bytes(n, size, order)</code> returning a list of byte values for an unsigned integer (order "little" or "big") without using <code>int.to_bytes</code>, and <code>from_bytes(bs, order)</code> doing the reverse without <code>int.from_bytes</code>. Then <code>swap32(n)</code> reversing the byte order of a 32-bit value.`,
sig:"to_bytes(n, size, order)",st:R`def to_bytes(n, size, order):
    pass

def from_bytes(bs, order):
    pass

def swap32(n):
    pass`,
T:[["[to_bytes(0x12345678, 4, 'little'), to_bytes(0x12345678, 4, 'big')]","[[120, 86, 52, 18], [18, 52, 86, 120]]"],["from_bytes([0x78, 0x56, 0x34, 0x12], 'little') == 0x12345678","True"],["hex(swap32(0xdeadbeef))","'0xefbeadde'"],["to_bytes(1, 2, 'big')","[0, 1]"]],
h:["Little-endian: byte i is (n >> 8*i) & 0xFF."],
sol:R`def to_bytes(n, size, order):
    bs = [(n >> (8 * i)) & 0xFF for i in range(size)]
    return bs if order == "little" else bs[::-1]

def from_bytes(bs, order):
    if order == "big":
        bs = bs[::-1]
    return sum(b << (8 * i) for i, b in enumerate(bs))

def swap32(n):
    return from_bytes(to_bytes(n, 4, "little"), "big")`,
why:`x86 and ARM store integers little-endian; network protocols use big-endian ("network byte order"). Mixing them up is a classic bug when parsing files and packets.`,
w:["Assuming bytes are stored in the order you write the number.","Extract bytes with shifts and masks, then order them.",["Shift and mask each byte","Reverse for big-endian","Rebuild with shifts"],"0x12345678 little-endian starts with 0x78."]});

P({id:"zs28",tp:"sys",c:"hw.storage",t:"Random reads: HDD vs SSD",d:"E",pr:2,p:`Write <code>read_time_ms(n, kind, block_kb=4)</code> for n random block reads. HDD: each read costs average seek 9 ms + half a rotation at 7200 rpm + transfer at 150 MB/s. SSD: each read costs 0.1 ms + transfer at 2000 MB/s. Return milliseconds rounded to 1 decimal. (1 MB = 1000 KB here.)`,
sig:"read_time_ms(n, kind, block_kb=4)",
T:[["[read_time_ms(1000, 'hdd'), read_time_ms(1000, 'ssd')]","[13193.3, 102.0]"],["read_time_ms(1, 'hdd', 1000)","19.8"],["read_time_ms(0, 'ssd')","0.0"]],
h:["Half a rotation at 7200 rpm = 0.5 × 60000 / 7200 ms."],
sol:R`def read_time_ms(n, kind, block_kb=4):
    if kind == "hdd":
        per = 9 + 0.5 * 60000 / 7200 + block_kb / 1000 / 150 * 1000
    else:
        per = 0.1 + block_kb / 1000 / 2000 * 1000
    return round(n * per, 1)`,
why:`For small random reads an HDD spends almost all its time moving the head: about 100 reads per second versus tens of thousands on an SSD. Databases on HDDs were designed around sequential access for this reason.`,
w:["Comparing only MB/s.","Per-read cost = positioning time + transfer time.",["Seek + rotational latency","Transfer time","Multiply by n"],"For 4 KB reads, transfer time is tiny; latency dominates."]});

P({id:"zs29",tp:"sys",c:"hw.gpu",t:"GPU occupancy: how many blocks fit on an SM?",d:"M",pr:2,p:`An SM (streaming multiprocessor) has limits: 2048 threads, 32 blocks, 65536 registers, 100 KB shared memory. Write <code>blocks_per_sm(threads_per_block, regs_per_thread, smem_per_block_kb)</code>: the number of blocks resident at once, the minimum over each limit. Write <code>occupancy(...)</code> with the same arguments: resident threads / 2048, rounded to 2 decimals.`,
sig:"blocks_per_sm(threads_per_block, regs_per_thread, smem_per_block_kb)",st:R`def blocks_per_sm(threads_per_block, regs_per_thread, smem_per_block_kb):
    pass

def occupancy(threads_per_block, regs_per_thread, smem_per_block_kb):
    pass`,
T:[["[blocks_per_sm(256, 32, 0), blocks_per_sm(256, 64, 0), blocks_per_sm(256, 32, 48)]","[8, 4, 2]"],["[occupancy(256, 32, 0), occupancy(256, 128, 0), occupancy(64, 16, 0)]","[1.0, 0.25, 1.0]"],["blocks_per_sm(1024, 16, 0)","2"]],
h:["Each limit gives floor(limit / per-block usage); shared memory 0 means no limit."],
sol:R`def blocks_per_sm(threads_per_block, regs_per_thread, smem_per_block_kb):
    limits = [2048 // threads_per_block, 32, 65536 // (regs_per_thread * threads_per_block)]
    if smem_per_block_kb:
        limits.append(int(100 // smem_per_block_kb))
    return min(limits)

def occupancy(threads_per_block, regs_per_thread, smem_per_block_kb):
    b = blocks_per_sm(threads_per_block, regs_per_thread, smem_per_block_kb)
    return round(b * threads_per_block / 2048, 2)`,
why:`GPUs hide memory latency by switching between many warps. A kernel that uses too many registers or too much shared memory fits fewer blocks, leaving the SM idle while it waits on memory.`,
w:["Maximising threads per block blindly.","Every resource gives a cap; the smallest wins.",["Threads cap","Block count cap","Register cap","Shared memory cap"],"64 registers × 256 threads halves the resident blocks."]});

P({id:"zs30",tp:"sys",c:"hw.ai",t:"How much GPU memory does a model need?",d:"E",pr:2,p:`Write <code>inference_gb(params_b, dtype)</code>: weights only, bytes per parameter fp32 4, fp16/bf16 2, int8 1, int4 0.5; params in billions; return GB (1e9 bytes) rounded to 1. Write <code>training_gb(params_b)</code> for mixed-precision training with Adam: about 16 bytes per parameter (weights, gradients, a full-precision fp32 copy and two optimizer moments), not counting activations.`,
sig:"inference_gb(params_b, dtype)",st:R`def inference_gb(params_b, dtype):
    pass

def training_gb(params_b):
    pass`,
T:[["[inference_gb(7, d) for d in ('fp32', 'bf16', 'int8', 'int4')]","[28.0, 14.0, 7.0, 3.5]"],["[inference_gb(70, 'fp16'), training_gb(7), training_gb(70)]","[140, 112, 1120]"],["training_gb(0.125)","2.0"]],
h:["GB = params_b × bytes per parameter."],
sol:R`BYTES = {"fp32": 4, "fp16": 2, "bf16": 2, "int8": 1, "int4": 0.5}

def inference_gb(params_b, dtype):
    return round(params_b * BYTES[dtype], 1)

def training_gb(params_b):
    return round(params_b * 16, 1)`,
why:`A 70B model needs 140 GB just to hold fp16 weights, more than one 80 GB GPU. Training needs about 8× the inference memory, which is why it's sharded across many GPUs (ZeRO, FSDP).`,
w:["Counting only parameters.","Memory = parameters × bytes each, and training keeps several copies.",["Pick bytes per dtype","Multiply","Use 16 bytes/param for Adam training"],"Activations and KV cache come on top of this."]});

P({id:"zs31",tp:"sys",c:"hw.isa",t:"Encode a RISC-V ADDI instruction",d:"M",pr:2,p:`ADDI (I-type) is laid out as <code>imm[11:0] | rs1 | funct3=000 | rd | opcode=0010011</code> with fields of 12, 5, 3, 5 and 7 bits (high to low). Write <code>encode_addi(rd, rs1, imm)</code> returning the 32-bit word (imm is a signed 12-bit value, -2048..2047, stored in two's complement; raise <code>ValueError</code> if out of range), and <code>asm(word)</code> giving back <code>"addi x{rd}, x{rs1}, {imm}"</code>.`,
sig:"encode_addi(rd, rs1, imm)",st:R`def encode_addi(rd, rs1, imm):
    pass

def asm(word):
    pass`,
T:[["hex(encode_addi(1, 0, 5))","'0x500093'"],["[asm(encode_addi(2, 2, -16)), asm(encode_addi(10, 11, 2047))]","['addi x2, x2, -16', 'addi x10, x11, 2047']"],["hex(encode_addi(5, 6, -1))","'0xfff30293'"]],
h:["(imm & 0xFFF) << 20 | rs1 << 15 | rd << 7 | 0x13."],
sol:R`def encode_addi(rd, rs1, imm):
    if not -2048 <= imm <= 2047:
        raise ValueError("immediate out of range")
    return (imm & 0xFFF) << 20 | rs1 << 15 | 0 << 12 | rd << 7 | 0b0010011

def asm(word):
    imm = word >> 20
    if imm >= 2048:
        imm -= 4096
    rs1 = (word >> 15) & 0x1F
    rd = (word >> 7) & 0x1F
    return f"addi x{rd}, x{rs1}, {imm}"`,
why:`An instruction is just bits in fixed fields. Fixed-width, regular encodings are what make RISC-V easy to decode in hardware; addi x1, x0, 5 is how you load a small constant.`,
w:["Thinking of assembly as text the CPU reads.","Shift each field into place and OR them together.",["Range-check the immediate","Mask to 12 bits","Shift fields","Decode with shifts and masks, sign-extending"],"Negative immediates must be masked to 12 bits before shifting."]});

P({id:"zs32",tp:"sys",c:"hw.embedded",t:"Configure a timer for a PWM frequency",d:"M",pr:2,p:`A 16-bit timer counts from 0 to TOP and restarts, so the PWM frequency is <code>clock / (prescaler × (TOP + 1))</code>. Prescalers available: 1, 8, 64, 256, 1024. Write <code>timer_config(clock_hz, target_hz)</code> returning <code>(prescaler, top)</code> using the smallest prescaler for which TOP = round(clock / (prescaler × target)) − 1 fits in 0..65535 (smaller prescaler = finer duty-cycle resolution), or None. Write <code>compare(top, duty_pct)</code> returning the compare value round((TOP + 1) × duty / 100).`,
sig:"timer_config(clock_hz, target_hz)",st:R`def timer_config(clock_hz, target_hz):
    pass

def compare(top, duty_pct):
    pass`,
T:[["timer_config(16_000_000, 50)","(8, 39999)"],["timer_config(16_000_000, 20_000)","(1, 799)"],["[compare(799, 25), timer_config(16_000_000, 0.1)]","[200, None]"]],
h:["Try prescalers in increasing order and return the first TOP that fits."],
sol:R`PRESCALERS = [1, 8, 64, 256, 1024]

def timer_config(clock_hz, target_hz):
    for p in PRESCALERS:
        top = round(clock_hz / (p * target_hz)) - 1
        if 0 <= top <= 65535:
            return p, top
    return None

def compare(top, duty_pct):
    return round((top + 1) * duty_pct / 100)`,
why:`PWM drives motors, LEDs and servos (50 Hz). Picking prescaler and TOP is the everyday arithmetic of embedded work: a register only holds 16 bits.`,
w:["Guessing register values until the scope looks right.","Solve for TOP with each prescaler and take the first that fits.",["Loop prescalers","Compute TOP","Check the 16-bit range","Compare value from duty"],"A frequency too low for the largest prescaler is impossible."]});

P({id:"zs33",tp:"sys",c:"hw.8bit",t:"An 8-bit CPU with carry and zero flags",d:"M",pr:2,p:`Write <code>run8(program)</code> for an accumulator machine: <code>("LDA", n)</code> loads n; <code>("ADD", n)</code> and <code>("SUB", n)</code> work modulo 256 and set flags: C (carry) is set when ADD overflows past 255, or when SUB does NOT borrow (A ≥ n, as on 6502-style CPUs); Z is set when the result is 0. <code>("JNZ", i)</code> jumps to instruction i if Z is clear; <code>("HLT",)</code> stops. Return <code>(A, C, Z, steps)</code>; stop after 1000 steps. A program without HLT stops after its last instruction.`,
sig:"run8(program)",
setup:R`COUNTDOWN = [("LDA", 5), ("SUB", 1), ("JNZ", 1), ("HLT",)]`,
T:[["run8([('LDA', 200), ('ADD', 100), ('HLT',)])","(44, 1, 0, 3)"],["run8([('LDA', 3), ('SUB', 5), ('HLT',)])","(254, 0, 0, 3)"],["run8(COUNTDOWN)","(0, 1, 1, 12)"],["run8([('LDA', 1), ('JNZ', 0)])[3]","1000"]],
h:["Keep A, C, Z and a program counter; count every executed instruction."],
sol:R`def run8(program):
    A = C = Z = 0
    pc = steps = 0
    while pc < len(program) and steps < 1000:
        ins = program[pc]
        steps += 1
        op = ins[0]
        pc += 1
        if op == "LDA":
            A = ins[1] & 0xFF
        elif op == "ADD":
            r = A + ins[1]
            C, A = int(r > 255), r & 0xFF
            Z = int(A == 0)
        elif op == "SUB":
            C = int(A >= ins[1])
            A = (A - ins[1]) & 0xFF
            Z = int(A == 0)
        elif op == "JNZ":
            if not Z:
                pc = ins[1]
        elif op == "HLT":
            break
    return A, C, Z, steps`,
why:`Flags are how a CPU remembers facts about the last result for the next instruction: loops end when Z is set, multi-byte arithmetic chains the carry. Every if and while compiles down to this.`,
w:["Python ints that never wrap.","Wrap at 8 bits and record carry and zero after arithmetic.",["Fetch, advance pc","Execute with 8-bit wrap","Set flags","Jump on Z"],"3 − 5 wraps to 254 with a borrow, so C is 0."]});

P({id:"zs34",tp:"sys",c:"hw.quantum",t:"Two qubits: make a Bell state",d:"H",pr:2,p:`A 2-qubit state is 4 complex amplitudes for |00⟩, |01⟩, |10⟩, |11⟩ (the first bit is qubit 0). Write <code>apply(state, gate, q)</code> for single-qubit gates "H" (Hadamard), "X" on qubit q, <code>cnot(state)</code> with qubit 0 as control and qubit 1 as target, and <code>probs(state)</code> returning the 4 measurement probabilities rounded to 3. Starting from |00⟩, H on qubit 0 then CNOT gives the Bell state: only 00 and 11, each 50%.`,
sig:"probs(state)",st:R`def apply(state, gate, q):
    pass

def cnot(state):
    pass

def probs(state):
    pass`,
setup:R`ZERO = [1, 0, 0, 0]`,
T:[["probs(cnot(apply(ZERO, 'H', 0)))","[0.5, 0.0, 0.0, 0.5]"],["probs(apply(apply(ZERO, 'X', 1), 'H', 0))","[0.0, 0.5, 0.0, 0.5]"],["probs(apply(apply(ZERO, 'H', 0), 'H', 0))","[1.0, 0.0, 0.0, 0.0]"],["probs(cnot(apply(ZERO, 'X', 0)))","[0.0, 0.0, 0.0, 1.0]"]],
h:["Index = 2*b0 + b1. For a gate on qubit q, pair up basis states that differ only in bit q."],
sol:R`import math

GATES = {"H": [[1 / math.sqrt(2), 1 / math.sqrt(2)], [1 / math.sqrt(2), -1 / math.sqrt(2)]], "X": [[0, 1], [1, 0]]}

def apply(state, gate, q):
    g = GATES[gate]
    out = [0j] * 4
    shift = 1 - q
    for i in range(4):
        bit = (i >> shift) & 1
        for nb in (0, 1):
            j = (i & ~(1 << shift)) | (nb << shift)
            out[j] += g[nb][bit] * state[i]
    return out

def cnot(state):
    s = list(state)
    s[2], s[3] = state[3], state[2]
    return s

def probs(state):
    return [round(abs(a) ** 2, 3) for a in state]`,
why:`After H and CNOT the qubits are entangled: measuring one tells you the other, and the four amplitudes can't be split into two separate qubits. Simulating n qubits needs 2ⁿ amplitudes, which is why classical simulation stops scaling.`,
w:["Tracking each qubit separately.","Keep the full vector of 2ⁿ amplitudes and apply gates to pairs of entries.",["Index basis states by bits","Single-qubit gate mixes pairs differing in that bit","CNOT swaps |10⟩ and |11⟩","Probabilities are |amplitude|²"],"H twice is the identity: interference cancels |10⟩."]});
