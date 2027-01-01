// Low-level design, continued: exercises for the last low-level design lessons (LRU cache, template method, composite,
// proxy, chess, hotel). The hints are in content/hints/.
{
P({id:"xc27",tp:"lld",c:"lld.lru",t:"LRU cache with a linked list (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Build the classic O(1) LRU cache: a dict from key to node, plus a doubly linked list between two sentinel nodes, with the most recently used node right after <code>head</code> and the least recently used right before <code>tail</code>. <code>get</code> moves a node to the front; <code>put</code> inserts or replaces at the front and evicts the node before <code>tail</code> when over capacity. <code>keys()</code> lists keys from most to least recent. Fill the four blanks.`,
sig:"LRUCache(capacity)",
st:R`class Node:
    def __init__(self, key=None, val=None):
        self.key, self.val, self.prev, self.next = key, val, None, None

class LRUCache:
    def __init__(self, capacity):
        self.cap, self.map = capacity, {}
        self.head, self.tail = Node(), Node()      # sentinels
        self.head.next, self.tail.prev = self.tail, self.head

    def _unlink(self, node):
        node.prev.next, node.next.prev = node.next, node.___

    def _push_front(self, node):
        node.prev, node.next = self.head, self.head.next
        self.head.next.prev = node
        self.head.next = ___

    def get(self, key):
        node = self.map.get(key)
        if node is None:
            return -1
        self._unlink(node)
        self._push_front(node)
        return node.val

    def put(self, key, val):
        if key in self.map:
            self._unlink(self.map[key])
        node = Node(key, val)
        self.map[key] = node
        self._push_front(node)
        if len(self.map) > self.cap:
            lru = self.tail.___
            self._unlink(lru)
            del self.map[lru.___]

    def keys(self):
        out, n = [], self.head.next
        while n is not self.tail:
            out.append(n.key)
            n = n.next
        return out`,
T:[["(lambda c: (c.put('a', 1), c.put('b', 2), c.get('a'), c.put('c', 3), c.get('b'), c.keys())[2:])(LRUCache(2))","(1, None, -1, ['c', 'a'])"],["(lambda c: (c.put('a', 1), c.put('b', 2), c.put('a', 10), c.keys(), c.get('a'), len(c.map))[3:])(LRUCache(2))","(['a', 'b'], 10, 2)"],["(lambda c: (c.put('a', 1), c.put('b', 2), c.get('a'), c.get('b'))[2:])(LRUCache(1))","(-1, 2)"],["LRUCache(2).get('x')","-1"],["(lambda c: (c.put('a', 1), c.put('b', 2), c.put('c', 3), c.get('a'), c.keys())[4])(LRUCache(3))","['a', 'c', 'b']"]],
h:["Unlinking joins the node's two neighbours to each other.","After pushing to the front, the head points at the new node.","The least recently used node sits just before the tail; the dict entry to delete is under its key."],
sol:R`class Node:
    def __init__(self, key=None, val=None):
        self.key, self.val, self.prev, self.next = key, val, None, None

class LRUCache:
    def __init__(self, capacity):
        self.cap, self.map = capacity, {}
        self.head, self.tail = Node(), Node()      # sentinels
        self.head.next, self.tail.prev = self.tail, self.head

    def _unlink(self, node):
        node.prev.next, node.next.prev = node.next, node.prev

    def _push_front(self, node):
        node.prev, node.next = self.head, self.head.next
        self.head.next.prev = node
        self.head.next = node

    def get(self, key):
        node = self.map.get(key)
        if node is None:
            return -1
        self._unlink(node)
        self._push_front(node)
        return node.val

    def put(self, key, val):
        if key in self.map:
            self._unlink(self.map[key])
        node = Node(key, val)
        self.map[key] = node
        self._push_front(node)
        if len(self.map) > self.cap:
            lru = self.tail.prev
            self._unlink(lru)
            del self.map[lru.key]

    def keys(self):
        out, n = [], self.head.next
        while n is not self.tail:
            out.append(n.key)
            n = n.next
        return out`,
why:`Every operation touches a constant number of pointers and one dict entry, so get and put are O(1). The node stores its key so eviction can also remove the dict entry. OrderedDict does exactly this internally.`,
w:["A list of keys, scanned and reordered on every access (O(n)).","Dict to nodes plus a doubly linked list with sentinels.",["unlink: neighbours point at each other","push_front: link between head and head.next","evict tail.prev","delete its key from the map"],"Storing only values in the nodes: when you evict the last node you no longer know which dict key to delete."]});

P({id:"xc28",tp:"lld",c:"lld.template",t:"Fix the report template",d:"E",pr:1,kind:"bug",
p:`<code>Report.render(rows)</code> is a template method: the title, then the header (only if the <code>show_header()</code> hook says so; by default it does), one line per row, then the footer, joined by newlines with empty parts left out. Subclasses fill in <code>title</code> and <code>line</code>, and may override <code>header</code>, <code>footer</code> and <code>show_header</code>, but never <code>render</code>. <code>StockReport</code> has no header. The code has <b>three bugs</b>. Find and fix them.`,
sig:"SalesReport(), StockReport()",
st:R`class Report:
    def render(self, rows):
        parts = [self.title()]
        if self.show_header():
            parts.append(self.header())
        parts.append(self.footer(rows))
        for r in rows:
            parts.append(self.line(r))
        return "\n".join(p for p in parts if p)

    def show_header(self):
        return False

    def header(self):
        return ""

    def footer(self, rows):
        return ""

    def title(self):
        raise NotImplementedError

    def line(self, row):
        raise NotImplementedError

class SalesReport(Report):
    def title(self):
        return "SALES"

    def header(self):
        return "item,amount"

    def line(self, row):
        return row[0] + "," + str(row[1])

    def footer(self, rows):
        return "total," + str(sum(r[1] for r in rows))

class StockReport(Report):
    def title(self):
        return "STOCK"

    def line(self, row):
        return row[0] + ": " + str(row[1])

    def render(self, rows):
        return "\n".join(self.line(r) for r in rows)`,
setup:R`class Plain(Report):
    def title(self):
        return "P"

    def line(self, row):
        return str(row)`,
T:[["SalesReport().render([('tea', 3), ('cake', 5)])","'SALES\\nitem,amount\\ntea,3\\ncake,5\\ntotal,8'"],["StockReport().render([('tea', 12)])","'STOCK\\ntea: 12'"],["SalesReport().render([])","'SALES\\nitem,amount\\ntotal,0'"],["Plain().render([1, 2])","'P\\n1\\n2'"],["'render' in StockReport.__dict__","False"]],
h:["The header should appear unless a subclass says otherwise.","The footer belongs after the rows.","StockReport shouldn't replace the skeleton; it should use the hook."],
sol:R`class Report:
    def render(self, rows):
        parts = [self.title()]
        if self.show_header():
            parts.append(self.header())
        for r in rows:
            parts.append(self.line(r))
        parts.append(self.footer(rows))
        return "\n".join(p for p in parts if p)

    def show_header(self):
        return True

    def header(self):
        return ""

    def footer(self, rows):
        return ""

    def title(self):
        raise NotImplementedError

    def line(self, row):
        raise NotImplementedError

class SalesReport(Report):
    def title(self):
        return "SALES"

    def header(self):
        return "item,amount"

    def line(self, row):
        return row[0] + "," + str(row[1])

    def footer(self, rows):
        return "total," + str(sum(r[1] for r in rows))

class StockReport(Report):
    def title(self):
        return "STOCK"

    def line(self, row):
        return row[0] + ": " + str(row[1])

    def show_header(self):
        return False`,
why:`With the skeleton in one place, every report gets the same structure and any fix to it, and a new report (like <code>Plain</code>) only writes the two steps that differ. Turning the header off is a hook, not a rewrite.`,
w:["Each report writes its own render.","One skeleton; steps and hooks in subclasses.",["hook default: show_header returns True","footer after the rows","StockReport: remove render, override show_header"],"Overriding the template method in a subclass, which silently drops steps (here, the title)."]});

P({id:"xc29",tp:"lld",c:"lld.composite",t:"A file tree with lazy walking (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>File</code> and <code>Folder</code> share an interface: <code>size()</code> and <code>walk(prefix)</code>, a generator of <code>(path, node)</code> pairs in pre-order (a folder yields itself as <code>"name/"</code> first, then everything inside). <code>find(root, ext)</code> returns the paths of files ending in <code>ext</code>. Fill the four blanks.`,
sig:"File(name, size), Folder(name, children=()), find(root, ext)",
st:R`class File:
    def __init__(self, name, size):
        self.name, self._size = name, size

    def size(self):
        return self._size

    def walk(self, prefix=""):
        yield prefix + self.name, ___

class Folder:
    def __init__(self, name, children=()):
        self.name, self.children = name, list(children)

    def add(self, node):
        self.children.append(node)
        return self

    def size(self):
        return sum(c.___() for c in self.children)

    def walk(self, prefix=""):
        path = prefix + self.name + "/"
        yield path, self
        for c in self.children:
            yield ___ c.walk(path)

def find(root, ext):
    return [p for p, node in root.walk() if isinstance(node, ___) and p.endswith(ext)]`,
setup:R`def make():
    return Folder("root", [File("a.py", 2), Folder("docs", [File("b.md", 4), File("c.py", 7)])])`,
T:[["make().size()","13"],["[p for p, _ in make().walk()]","['root/', 'root/a.py', 'root/docs/', 'root/docs/b.md', 'root/docs/c.py']"],["find(make(), '.py')","['root/a.py', 'root/docs/c.py']"],["Folder('empty').size()","0"],["(Folder('x').add(File('y', 1)).size(), next(make().walk())[0])","(1, 'root/')"]],
h:["Each pair is a path and the node it belongs to.","A folder asks each child the same question.","Pass along everything the child's generator yields; only files count in find."],
sol:R`class File:
    def __init__(self, name, size):
        self.name, self._size = name, size

    def size(self):
        return self._size

    def walk(self, prefix=""):
        yield prefix + self.name, self

class Folder:
    def __init__(self, name, children=()):
        self.name, self.children = name, list(children)

    def add(self, node):
        self.children.append(node)
        return self

    def size(self):
        return sum(c.size() for c in self.children)

    def walk(self, prefix=""):
        path = prefix + self.name + "/"
        yield path, self
        for c in self.children:
            yield from c.walk(path)

def find(root, ext):
    return [p for p, node in root.walk() if isinstance(node, File) and p.endswith(ext)]`,
why:`<code>size()</code> works on any node without checking its type, and <code>walk()</code> gives one lazy traversal that <code>find</code> (and anything else, such as <code>ls -R</code>) can reuse. Taking just the first item doesn't walk the rest of the tree.`,
w:["isinstance checks everywhere, and lists built at each level.","Shared interface, recursion, a generator walk.",["File.walk yields (path, self)","Folder.size sums child.size()","yield from child.walk(path)","find keeps File nodes with the extension"],"Writing yield c.walk(path) without from: it yields generator objects instead of the paths."]});

P({id:"xc30",tp:"lld",c:"lld.proxy",t:"Fix the caching proxy and the flyweight",d:"E",pr:1,kind:"bug",
p:`<code>CachingProxy(service, ttl, clock)</code> has the same <code>get</code>/<code>put</code> interface as the service: <code>get</code> answers from the cache while the entry is younger than <code>ttl</code>, otherwise asks the service; <code>put</code> writes through to the service and drops the cached entry so nobody reads stale data. <code>Forest.plant</code> uses the Flyweight pattern: trees with the same (species, texture) share <b>one</b> <code>TreeType</code>, and each tree stores only its position. The code has <b>three bugs</b>. Find and fix them.`,
sig:"CachingProxy(service, ttl, clock), Forest()",
st:R`class CachingProxy:
    def __init__(self, service, ttl, clock):
        self.service, self.ttl, self.clock = service, ttl, clock
        self.cache = {}

    def get(self, key):
        now = self.clock()
        if key in self.cache:
            value, at = self.cache[key]
            if at - now < self.ttl:
                return value
        value = self.service.get(key)
        self.cache[key] = (value, now)
        return value

    def put(self, key, value):
        self.service.put(key, value)

class TreeType:
    def __init__(self, species, texture):
        self.species, self.texture = species, texture

class Forest:
    def __init__(self):
        self.types, self.trees = {}, []

    def plant(self, x, y, species, texture):
        key = (species, texture)
        self.types[key] = TreeType(species, texture)
        self.trees.append((x, y, self.types[key]))`,
setup:R`class Slow:
    def __init__(self):
        self.data, self.calls = {"a": 1}, 0

    def get(self, key):
        self.calls += 1
        return self.data.get(key)

    def put(self, key, value):
        self.data[key] = value

class Clock:
    def __init__(self):
        self.t = 0

    def __call__(self):
        return self.t

def scenario(ttl, script):
    s, c = Slow(), Clock()
    p = CachingProxy(s, ttl, c)
    out = []
    for t, op, *args in script:
        c.t = t
        out.append(getattr(p, op)(*args))
    return out, s.calls`,
T:[["scenario(10, [(0, 'get', 'a'), (5, 'get', 'a')])","([1, 1], 1)"],["scenario(10, [(0, 'get', 'a'), (10, 'get', 'a'), (12, 'get', 'a')])","([1, 1, 1], 2)"],["scenario(10, [(0, 'get', 'a'), (1, 'put', 'a', 5), (2, 'get', 'a')])","([1, None, 5], 2)"],["(lambda f: (f.plant(0, 0, 'oak', 'green'), f.plant(5, 1, 'oak', 'green'), f.plant(2, 2, 'pine', 'dark'), len(f.types), f.trees[0][2] is f.trees[1][2], f.trees[1][:2])[3:])(Forest())","(2, True, (5, 1))"]],
h:["An entry's age is now minus the time it was stored.","After a write, the cached copy of that key is out of date.","A flyweight factory reuses an existing object when it already has one for that key."],
sol:R`class CachingProxy:
    def __init__(self, service, ttl, clock):
        self.service, self.ttl, self.clock = service, ttl, clock
        self.cache = {}

    def get(self, key):
        now = self.clock()
        if key in self.cache:
            value, at = self.cache[key]
            if now - at < self.ttl:
                return value
        value = self.service.get(key)
        self.cache[key] = (value, now)
        return value

    def put(self, key, value):
        self.service.put(key, value)
        self.cache.pop(key, None)

class TreeType:
    def __init__(self, species, texture):
        self.species, self.texture = species, texture

class Forest:
    def __init__(self):
        self.types, self.trees = {}, []

    def plant(self, x, y, species, texture):
        key = (species, texture)
        if key not in self.types:
            self.types[key] = TreeType(species, texture)
        self.trees.append((x, y, self.types[key]))`,
why:`The proxy now serves repeats from memory, goes back to the service after the TTL, and never hides a write. The forest stores one TreeType per kind, however many trees are planted, which is where a flyweight saves memory.`,
w:["Cache forever, and copy shared data into every object.","Age-based expiry plus invalidation; one shared object per key.",["age = now - at, compare with ttl","put: write through, then drop the cached key","plant: create the TreeType only if missing"],"Forgetting to invalidate on writes: the proxy keeps returning the old value until the TTL runs out."]});

P({id:"xc31",tp:"lld",c:"lld.chess",t:"Pieces that know their moves (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Every piece type is a subclass that only declares its direction vectors and whether it <b>slides</b> (keeps going) or steps once. One shared <code>moves(at, board)</code> walks each direction: it stops before a piece of its own colour, can capture an enemy piece (then stops), and stops after one step for non-sliding pieces. <code>board</code> maps squares like <code>"e4"</code> to pieces. Check isn't considered here. Fill the four blanks.`,
sig:"Rook(color).moves(at, board), Bishop, Queen, Knight, King",
st:R`FILES = "abcdefgh"

def sq(name):
    return FILES.index(name[0]), int(name[1]) - 1

def name(x, y):
    return FILES[x] + str(y + 1)

class Piece:
    dirs, slides = (), False

    def __init__(self, color):
        self.color = color

    def moves(self, at, board):
        x0, y0 = sq(at)
        out = []
        for dx, dy in self.___:
            x, y = x0 + dx, y0 + dy
            while 0 <= x < 8 and 0 <= y < 8:
                other = board.get(name(x, y))
                if other and other.color == self.___:
                    break
                out.append(name(x, y))
                if other or not self.___:
                    break
                x, y = x + dx, y + dy
        return sorted(out)

class Rook(Piece):
    dirs, slides = ((1, 0), (-1, 0), (0, 1), (0, -1)), True

class Bishop(Piece):
    dirs, slides = ((1, 1), (1, -1), (-1, 1), (-1, -1)), True

class Queen(Piece):
    dirs, slides = Rook.dirs + Bishop.dirs, True

class Knight(Piece):
    dirs = ((1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2))

class King(Piece):
    dirs = ___`,
T:[["len(Rook('w').moves('a1', {}))","14"],["Knight('w').moves('a1', {})","['b3', 'c2']"],["King('w').moves('e1', {})","['d1', 'd2', 'e2', 'f1', 'f2']"],["Rook('w').moves('a1', {'a4': Piece('w'), 'd1': Piece('b')})","['a2', 'a3', 'b1', 'c1', 'd1']"],["(len(Queen('w').moves('d4', {})), Bishop('w').moves('c1', {'d2': Piece('w')}))","(27, ['a3', 'b2'])"]],
h:["Each subclass declares the directions it moves in.","Only your own pieces block you outright.","Stop after one step for pieces that don't slide; a king moves one step in every direction a queen can."],
sol:R`FILES = "abcdefgh"

def sq(name):
    return FILES.index(name[0]), int(name[1]) - 1

def name(x, y):
    return FILES[x] + str(y + 1)

class Piece:
    dirs, slides = (), False

    def __init__(self, color):
        self.color = color

    def moves(self, at, board):
        x0, y0 = sq(at)
        out = []
        for dx, dy in self.dirs:
            x, y = x0 + dx, y0 + dy
            while 0 <= x < 8 and 0 <= y < 8:
                other = board.get(name(x, y))
                if other and other.color == self.color:
                    break
                out.append(name(x, y))
                if other or not self.slides:
                    break
                x, y = x + dx, y + dy
        return sorted(out)

class Rook(Piece):
    dirs, slides = ((1, 0), (-1, 0), (0, 1), (0, -1)), True

class Bishop(Piece):
    dirs, slides = ((1, 1), (1, -1), (-1, 1), (-1, -1)), True

class Queen(Piece):
    dirs, slides = Rook.dirs + Bishop.dirs, True

class Knight(Piece):
    dirs = ((1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2))

class King(Piece):
    dirs = Queen.dirs`,
why:`Five piece types share one 15-line algorithm; each subclass is one or two lines of data. A new piece (say a fairy-chess \"camel\") would be a new subclass, with no change to the move loop.`,
w:["A long if/elif on the piece type inside one move function.","Shared move loop in the base class; directions and sliding as class attributes.",["loop over self.dirs","own piece blocks: other.color == self.color","stop after a capture or if not self.slides","King.dirs = Queen.dirs (no sliding)"],"Forgetting to stop after a capture, so a rook jumps over the enemy piece it just took."]});

P({id:"xc32",tp:"lld",c:"lld.hotel",t:"Fix the hotel's nightly inventory",d:"E",pr:1,kind:"bug",
p:`<code>Hotel(rooms)</code> sells nights of each room type. A stay <code>[check_in, check_out)</code> uses each night from <code>check_in</code> up to <code>check_out − 1</code>, so a guest can arrive the day another leaves. <code>book(kind, check_in, check_out)</code> refuses an empty or backwards range, reserves every night or none, and returns a booking id <code>"R1"</code>, <code>"R2"</code>, … or <code>None</code>. <code>free</code> gives the fewest rooms left over the stay. <code>cancel(bid)</code> releases the nights once and returns True, or False for an unknown or already cancelled booking. The code has <b>three bugs</b>. Find and fix them.`,
sig:"Hotel(rooms)",
st:R`class Hotel:
    def __init__(self, rooms):
        self.rooms = rooms               # room type -> number of rooms
        self.used = {}                   # (type, night) -> rooms booked
        self.bookings, self.n = {}, 0

    def free(self, kind, check_in, check_out):
        return min(self.rooms[kind] - self.used.get((kind, d), 0) for d in range(check_in, check_out))

    def book(self, kind, check_in, check_out):
        if self.free(kind, check_in, check_out + 1) < 1:
            return None
        for d in range(check_in, check_out + 1):
            self.used[(kind, d)] = self.used.get((kind, d), 0) + 1
        self.n += 1
        bid = "R" + str(self.n)
        self.bookings[bid] = (kind, check_in, check_out)
        return bid

    def cancel(self, bid):
        if bid not in self.bookings:
            return False
        kind, a, b = self.bookings[bid]
        for d in range(a, b + 1):
            self.used[(kind, d)] -= 1
        return True`,
T:[["(lambda h: (h.book('double', 3, 6), h.book('double', 6, 9)))(Hotel({'double': 1}))","('R1', 'R2')"],["(lambda h: (h.book('double', 3, 6), h.book('double', 5, 7)))(Hotel({'double': 1}))","('R1', None)"],["(lambda h: (h.book('double', 3, 6), h.free('double', 2, 8)))(Hotel({'double': 2}))[1]","1"],["(lambda h: (h.book('double', 5, 5), h.book('double', 5, 4)))(Hotel({'double': 1}))","(None, None)"],["(lambda h: (h.book('double', 3, 6), h.cancel('R1'), h.cancel('R1'), h.book('double', 3, 6), h.free('double', 3, 6)))(Hotel({'double': 1}))","('R1', True, False, 'R2', 0)"]],
h:["Check-out day isn't a night of the stay.","What does min() do over no nights at all?","Cancelling must forget the booking."],
sol:R`class Hotel:
    def __init__(self, rooms):
        self.rooms = rooms               # room type -> number of rooms
        self.used = {}                   # (type, night) -> rooms booked
        self.bookings, self.n = {}, 0

    def free(self, kind, check_in, check_out):
        return min(self.rooms[kind] - self.used.get((kind, d), 0) for d in range(check_in, check_out))

    def book(self, kind, check_in, check_out):
        if check_out <= check_in or self.free(kind, check_in, check_out) < 1:
            return None
        for d in range(check_in, check_out):
            self.used[(kind, d)] = self.used.get((kind, d), 0) + 1
        self.n += 1
        bid = "R" + str(self.n)
        self.bookings[bid] = (kind, check_in, check_out)
        return bid

    def cancel(self, bid):
        if bid not in self.bookings:
            return False
        kind, a, b = self.bookings.pop(bid)
        for d in range(a, b):
            self.used[(kind, d)] -= 1
        return True`,
why:`Inventory per (room type, night) makes availability a few dict lookups. Half-open ranges let rooms turn over on the same day, and popping the booking makes a repeated cancel harmless instead of creating phantom free rooms.`,
w:["Store bookings as a list and compare dates by hand everywhere.","Half-open nights; check every night before reserving any; pop on cancel.",["nights = range(check_in, check_out)","refuse check_out <= check_in","cancel: pop the booking, release range(a, b)"],"Counting the check-out day as a night, which turns every back-to-back booking into a clash."]});
}
