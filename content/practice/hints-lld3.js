// Low-level design, continued: lesson exercises and 3-level hints for the last low-level design lessons
// (LRU cache, template method, composite, proxy, chess, hotel).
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
hz:["A hash map finds a node in O(1); a doubly linked list keeps usage order and lets you unlink any node in O(1) because it knows both neighbours. Sentinel head and tail nodes mean you never special-case an empty list or the ends.","<code>_unlink</code> makes the previous node point forward to the next one, and the next node point back to the previous one. <code>_push_front</code> finishes by making <code>head.next</code> the new node. Eviction takes <code>tail.prev</code> and removes its key from the map.","Blanks in order: <code>prev</code>, <code>node</code>, <code>prev</code>, <code>key</code>."],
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
hz:["Template Method: the base class owns the order of the steps; subclasses fill in steps and override hooks, never the template method itself. A hook's default should match the common case.","The <code>show_header</code> default hides every header, so SalesReport loses its header. The footer is appended before the rows. And StockReport overrides <code>render</code>, which drops its title and bypasses the skeleton.","Make <code>show_header</code> return True; move the footer line after the loop; delete <code>StockReport.render</code> and add <code>def show_header(self): return False</code> to StockReport."],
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
hz:["Composite: leaves and containers share one interface, and container methods recurse into children. A generator with <code>yield from</code> passes on every item of a child's generator, lazily.","<code>File.walk</code> yields its path with the file itself. <code>Folder.size</code> sums each child's <code>size()</code>. <code>Folder.walk</code> delegates to each child's generator with <code>yield from</code>. <code>find</code> keeps only nodes that are <code>File</code> instances.","Blanks in order: <code>self</code>, <code>size</code>, <code>from</code>, <code>File</code>."],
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
hz:["A caching proxy needs the age of each entry (now − stored time) and must invalidate a key whenever the data behind it changes. A flyweight factory hands out one shared object per key, creating it only the first time.","<code>at - now</code> is never positive, so entries never expire. <code>put</code> updates the service but leaves the old value in the cache, so the next <code>get</code> returns stale data. And <code>plant</code> creates a new TreeType on every call, so nothing is shared.","Use <code>now - at &lt; self.ttl</code>; add <code>self.cache.pop(key, None)</code> in <code>put</code>; only create the TreeType <code>if key not in self.types</code>."],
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
hz:["Polymorphism through data: the shared algorithm lives in the base class, and subclasses only provide class attributes (directions and whether they slide). Sliding pieces repeat a direction until something stops them.","Loop over the piece's own <code>dirs</code>. A square holding a piece of the same <code>color</code> blocks the direction. After adding a square, stop if it held an enemy or if the piece doesn't <code>slides</code>. A king uses the queen's eight directions without sliding.","Blanks in order: <code>dirs</code>, <code>color</code>, <code>slides</code>, <code>Queen.dirs</code>."],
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
hz:["Stays are half-open: <code>range(check_in, check_out)</code> is exactly the nights used. Validate input before doing any work, and make cancellation idempotent by removing the booking record.","Booking (and cancelling) uses <code>check_out + 1</code>, so the departure day is treated as a night and back-to-back stays clash. A stay with <code>check_out &lt;= check_in</code> isn't refused, and <code>min()</code> over an empty range raises. <code>cancel</code> reads the booking but leaves it in place, so a second cancel releases the nights again.","Use <code>range(check_in, check_out)</code> everywhere (and pass <code>check_out</code> to <code>free</code>); start <code>book</code> with <code>if check_out &lt;= check_in: return None</code>; use <code>self.bookings.pop(bid)</code> and <code>range(a, b)</code> in cancel."],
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

// lld.lru
PX("ld29",{hz:[
"LFU evicts the key used least often, breaking ties by least recent use. For O(1), group keys by frequency: frequency → an OrderedDict of keys in recency order, and track the minimum frequency present.",
"Every get or put of an existing key \"touches\" it: move it from its frequency group to the next one, bumping the minimum frequency if its old group emptied and was the minimum. A new key goes into group 1 (the minimum becomes 1), after evicting the oldest key of the minimum group if the cache is full.",
"State: <code>vals</code>, <code>freq</code>, <code>groups = defaultdict(OrderedDict)</code>, <code>minf</code>. Evict with <code>self.groups[self.minf].popitem(last=False)</code>, then delete it from vals and freq. Handle <code>capacity == 0</code> by doing nothing."]});
PX("lo18",{hz:[
"<code>OrderedDict</code> remembers insertion order and can move a key to the end in O(1) (<code>move_to_end</code>) and remove the oldest (<code>popitem(last=False)</code>). The end is the most recent.",
"For a get: if present, move it to the end and record its value, otherwise record −1. For a put: set the value, move it to the end, and if the size is over capacity remove the oldest.",
"Loop over ops; <code>if op[0] == \"get\"</code>: hit → <code>d.move_to_end(k)</code>, append <code>d[k]</code>; miss → append -1. Else <code>d[k] = v</code>, <code>d.move_to_end(k)</code>, <code>if len(d) &gt; capacity: d.popitem(last=False)</code>."]});
PX("blld-lru-1",{hz:[
"Replay the trace through an OrderedDict used as an LRU cache. A key already in the cache is a hit (refresh it); a new key is a miss (insert it, evicting the oldest if over capacity).",
"Count hits as you go; misses are the rest of the trace.",
"<code>if k in d: hits += 1; d.move_to_end(k)</code>; else <code>d[k] = True</code> and <code>if len(d) &gt; capacity: d.popitem(last=False)</code>. Return <code>hits, len(trace) - hits</code>."]});
PX("blld-lru-2",{hz:[
"FIFO evicts by insertion order and ignores hits, so a deque for order plus a set for membership is enough. Comparing policies is running both on the same trace.",
"In fifo_stats, a hit only counts; a miss appends the key and, when over capacity, removes the oldest from both the deque and the set. better compares the hit counts from both functions.",
"<code>order.append(k)</code>; <code>inside.add(k)</code>; <code>if len(order) &gt; capacity: inside.discard(order.popleft())</code>. better: <code>\"lru\" if l &gt; f else (\"fifo\" if f &gt; l else \"tie\")</code>."]});
PX("blld-lru-3",{hz:[
"Combine LRU order with expiry: store each key's insertion time as its value in the OrderedDict. Expiry is checked first on every lookup and doesn't depend on recency.",
"On each lookup, delete every entry with <code>t - inserted &gt;= ttl</code> (collect them first, then delete). Then a present key is a hit (refresh recency, keep its insertion time); a missing key is inserted with time t, evicting the LRU entry if needed.",
"<code>for old in [x for x, at in d.items() if t - at &gt;= ttl]: del d[old]</code>; hit → <code>d.move_to_end(k)</code>, \"hit\"; miss → <code>d[k] = t</code>, evict with <code>popitem(last=False)</code> if over capacity, \"miss\"."]});
PX("x2",{hz:[
"An LRU cache needs O(1) lookup by key and O(1) updates to usage order. In Python, <code>OrderedDict</code> gives both: <code>move_to_end</code> marks a key as most recent and <code>popitem(last=False)</code> removes the least recent.",
"get: a missing key returns −1; otherwise move it to the end and return its value. put: if the key exists, move it to the end; set the value; if the size passes capacity, remove the oldest entry.",
"<code>self.data = OrderedDict()</code>. get: <code>self.data.move_to_end(key)</code>, return the value. put: <code>self.data[key] = value</code> (after moving an existing key); <code>if len(self.data) &gt; self.cap: self.data.popitem(last=False)</code>."]});
// lld.template
PX("ld30",{hz:[
"Template Method: the base class's <code>export</code> fixes the order (header, rows, footer) and calls steps that subclasses provide. A default <code>footer</code> returning \"\" is a hook; empty parts are skipped when joining.",
"export takes the keys from the first row, builds the header, one row line per dict (values as strings, in key order) and the footer, then joins the non-empty parts with newlines. Each subclass implements header and row.",
"Base: <code>parts = [self.header(keys)] + [self.row([str(r[k]) for k in keys]) for r in rows] + [self.footer()]</code>; <code>return \"\\n\".join(p for p in parts if p)</code>. Markdown header: <code>\"| \" + \" | \".join(keys) + \" |\\n\" + \"|\" + \"---|\" * len(keys)</code>."]});
PX("zl24",{hz:[
"The template method <code>run</code> fixes the steps: parse, validate each row, clean it, count rejects. <code>parse</code> is abstract (raise NotImplementedError); <code>valid</code> and <code>clean</code> are hooks with defaults.",
"run loops over the parsed rows, keeping cleaned valid rows and counting the rest. The default valid checks for a non-empty email; clean returns a copy with the email stripped and lower-cased. Each importer only implements parse.",
"<code>valid</code>: <code>bool((row.get(\"email\") or \"\").strip())</code>; <code>clean</code>: <code>dict(row, email=row[\"email\"].strip().lower())</code>. CSV: zip the header with each line's fields. JSON lines: <code>json.loads(line)</code> for non-blank lines."]});
PX("lo47",{hz:[
"A test runner is a template method: for each test, setUp → test → tearDown, with tearDown in a <code>finally</code> so it always runs. <code>dir(self)</code> lists method names; <code>getattr(self, name)</code> fetches one.",
"Find test method names in sorted order. For each: run setUp in its own try (an error there marks the test \"error\" and skips the rest); then run the test, catching AssertionError as \"fail\" and other exceptions as \"error\", with tearDown in finally.",
"<code>names = sorted(n for n in dir(self) if n.startswith(\"test\") and callable(getattr(self, n)))</code>. <code>assert_equal</code> raises <code>AssertionError(repr(a) + \" != \" + repr(b))</code>. Two try blocks per test; return the results dict."]});
PX("blld-template-1",{hz:[
"The base class's <code>play</code> is the template method: setup once, then for each turn call the subclass's <code>take_turn</code> and check <code>winner</code>. Players rotate with <code>t % len(players)</code>.",
"play returns (winner, turns played) as soon as winner() returns someone, or (None, max_turns). CountTo keeps a running total and the index into the shared moves list, set up in setup; its winner is the last player to move once the total reaches the target.",
"Game: <code>for t in range(max_turns)</code>: <code>self.take_turn(self.players[t % len(self.players)])</code>; <code>w = self.winner()</code>; <code>if w is not None: return (w, t + 1)</code>. CountTo.setup: <code>self.total, self.i, self.last = 0, 0, None</code>."]});
PX("blld-template-2",{hz:[
"A second game reuses the inherited skeleton unchanged; only the steps (setup, take_turn, winner) are new. Positions per player live in a dict created in setup.",
"setup puts every player at 0 and resets the roll index. take_turn moves the current player by the next roll. winner returns the first player (in player order) at or past the finish.",
"<code>self.pos = {p: 0 for p in self.players}</code>; <code>self.pos[player] += self.rolls[self.i]</code>; <code>self.i += 1</code>; winner loops over players and returns the first with <code>pos &gt;= length</code>."]});
PX("blld-template-3",{hz:[
"A hook is an optional step with a do-nothing default. Adding one to the skeleton (called after every turn) lets subclasses react without overriding <code>play</code>; existing subclasses are unaffected because they inherit the empty default.",
"Add <code>after_turn(self, player)</code> to Game with <code>pass</code>, and call it in play right after take_turn. LoggedRace extends Game: its setup puts everyone at 0 and creates an empty log; take_turn moves the player; its after_turn appends \"player: position\".",
"In play: <code>p = self.players[t % len(self.players)]</code>; <code>self.take_turn(p)</code>; <code>self.after_turn(p)</code>. LoggedRace.setup: <code>self.pos = {p: 0 for p in self.players}</code>; <code>self.log = []</code>. after_turn: <code>self.log.append(player + \": \" + str(self.pos[player]))</code>."]});
// lld.composite
PX("ld31",{hz:[
"Composite: File and Folder share the methods <code>size()</code> and <code>paths()</code>. A folder answers by asking its children and combining their answers; the recursion handles any depth.",
"A file's size is its own; a folder's is the sum of its children's. A file's paths are just its prefixed name; a folder passes the prefix plus \"name/\" down to each child and concatenates their lists in order.",
"Folder.size: <code>sum(c.size() for c in self.children)</code>. Folder.paths: <code>for c in self.children: out.extend(c.paths(prefix + self.name + \"/\"))</code>. File.paths: <code>[prefix + self.name]</code>."]});
PX("zl25",{hz:[
"An org chart is a composite: Person is the leaf, Team the container, and both implement cost, headcount, depth and find. <code>max(..., default=0)</code> handles empty teams.",
"Team methods recurse: cost and headcount sum the members' answers; depth is 1 plus the deepest member (1 for an empty team); find checks the team's own name, then asks each member and returns the first hit.",
"Person: cost = salary, headcount = 1, depth = 1, find returns self on a name match. Team.depth: <code>1 + max((m.depth() for m in self.members), default=0)</code>. Team.find: own name → self; loop members, return the first non-None result."]});
PX("lo19",{hz:[
"A tree written as nested tuples: an item is (name, price) and a group is (name, [children]). <code>isinstance(rest, list)</code> tells which one you have, and recursion sums a group.",
"Unpack the node. If its second part is a list, return the sum of total() over the children; otherwise it's a price, so return it.",
"<code>name, rest = node</code>; <code>if isinstance(rest, list): return sum(total(child) for child in rest)</code>; <code>return rest</code>."]});
PX("lo48",{hz:[
"An expression tree is a composite: Num and Var are leaves, Add and Mul are containers, and all share eval, show and simplify. Simplification is bottom-up: simplify the children, then apply rules to the result.",
"eval recurses with the environment; show wraps Add and Mul in parentheses. In simplify, after simplifying both children: two numbers fold into one Num; for Add drop a 0 side; for Mul return Num(0) if either side is 0 and drop a 1 side; otherwise build a new node from the simplified children.",
"A helper <code>is_num(n, v=None)</code>: <code>isinstance(n, Num) and (v is None or n.v == v)</code>. Add.simplify: fold, then <code>if is_num(a, 0): return b</code>, <code>if is_num(b, 0): return a</code>, else <code>Add(a, b)</code>. Mul.simplify: fold, zero check, then the two one checks."]});
PX("blld-composite-1",{hz:[
"Product and Bundle share <code>price()</code>. A bundle asks each item for its price (product or bundle alike), sums them and applies its own discount; nesting works automatically.",
"Product returns its stored price. Bundle sums its items' prices, multiplies by (100 − discount) / 100 and rounds to 2 decimals.",
"<code>return round(sum(i.price() for i in self.items) * (100 - self.discount) / 100, 2)</code>."]});
PX("blld-composite-2",{hz:[
"A new operation over the tree without touching the classes: a recursive function that checks the node type and merges the children's results. Merging count dicts means adding counts key by key.",
"For a product, return {name: 1}. For a bundle, call contents on each child and add each name's count into one result dict.",
"<code>if isinstance(item, Product): return {item.name: 1}</code>; for each child and each <code>name, n</code> in <code>contents(child).items()</code>: <code>out[name] = out.get(name, 0) + n</code>."]});
PX("blld-composite-3",{hz:[
"Printing a tree is a pre-order walk: the node's own line first, then its children one level deeper. <code>getattr(item, \"items\", [])</code> treats a product as having no children.",
"Build the line from two spaces per depth level, the name and the price. Then extend the list with the lines of each child at depth + 1.",
"<code>lines = [\"  \" * depth + item.name + \": \" + str(item.price())]</code>; <code>for child in getattr(item, \"items\", []): lines += tree(child, depth + 1)</code>; return lines."]});
// lld.proxy
PX("ld32",{hz:[
"A caching proxy exposes the same method as the service and stores (value, time fetched) per key. An entry is fresh while <code>now - fetched &lt; ttl</code>.",
"If the key is cached and fresh, count a hit and return it. Otherwise count a miss, call the real service, store the value with the current time, and return it.",
"<code>if key in self.cache and now - self.cache[key][1] &lt; self.ttl</code>: <code>self.hits += 1</code>, return the cached value. Else <code>self.misses += 1</code>; <code>value = self.service.fetch(key)</code>; <code>self.cache[key] = (value, now)</code>."]});
PX("zl26",{hz:[
"A protection proxy checks permissions before forwarding, with the same methods as the real object plus the user. A table action → allowed roles keeps the rules in one place; <code>getattr(obj, action)</code> forwards to the right method.",
"A shared <code>_call(user, action, doc_id)</code> looks up the user's role, records the attempt in the audit log (allowed or not), raises PermissionError if not allowed, and otherwise calls the real method.",
"<code>NEEDS = {\"read\": {\"viewer\", \"editor\", \"admin\"}, \"delete\": {\"admin\"}}</code>; <code>ok = self.roles.get(user) in self.NEEDS[action]</code>; append to audit; raise if not ok; <code>return getattr(self.docs, action)(doc_id)</code>."]});
PX("lo49",{hz:[
"Caching proxy with an injected clock (so tests control time), per-key (value, time) entries, expiry by age, invalidation, and counters. If the service raises, the exception simply propagates before anything is stored.",
"get: fresh cached entry → hit; otherwise miss, call the service (an error stops here, uncached), store with the current time. invalidate pops the key if present. stats reports the counters and cache size.",
"<code>now = self.clock()</code>; fresh if <code>now - self.cache[key][1] &lt; self.ttl</code>. invalidate: <code>self.cache.pop(key, None)</code>. stats: <code>{\"hits\": self.hits, \"misses\": self.misses, \"size\": len(self.cache)}</code>."]});
PX("blld-proxy-1",{hz:[
"A virtual (lazy) proxy creates the expensive thing on first use. A <code>@property</code> lets callers write <code>.data</code> while your code decides when to load.",
"Store the path and loader, with no data yet. <code>data</code> loads on the first access and caches the result; <code>loaded</code> reports whether that has happened.",
"<code>self._data = None</code>. <code>loaded</code>: <code>return self._data is not None</code>. <code>data</code>: <code>if self._data is None: self._data = self.loader(self.path)</code>; return it."]});
PX("blld-proxy-2",{hz:[
"<code>__getattr__</code> is called only for attributes the proxy doesn't have itself, which makes it a natural forwarding point. Wrap callables in a function that counts and then calls through.",
"Store the wrapped object and a calls dict normally. In <code>__getattr__</code>, fetch the attribute from the wrapped object; return plain values as they are, and for methods return a wrapper that increments the count for that name and calls the real method.",
"<code>attr = getattr(self._obj, name)</code>; <code>if not callable(attr): return attr</code>; <code>def wrapper(*args, **kwargs): self.calls[name] = self.calls.get(name, 0) + 1; return attr(*args, **kwargs)</code>; return wrapper."]});
PX("blld-proxy-3",{hz:[
"To block attribute writes, override <code>__setattr__</code> to raise, and set the proxy's own fields with <code>object.__setattr__</code>. <code>str.startswith</code> accepts a tuple of prefixes.",
"In <code>__init__</code>, store the object and the write prefixes with <code>object.__setattr__</code>. In <code>__getattr__</code>, refuse names starting with any write prefix, otherwise forward. <code>__setattr__</code> always raises PermissionError.",
"<code>object.__setattr__(self, \"_writes\", tuple(writes))</code>; <code>if name.startswith(self._writes): raise PermissionError(name + \" is not allowed\")</code>; <code>return getattr(self._obj, name)</code>."]});
// lld.chess
PX("ld33",{hz:[
"Convert squares to coordinates (file = letter − \"a\", rank = digit − 1). Knights jump by fixed offsets; rooks, bishops and queens slide along direction vectors until the edge or a piece.",
"Knight: try the 8 jumps and keep on-board squares not occupied by your own pieces. Sliders: for each direction, step until off the board; stop before your own piece; add an enemy square and then stop; otherwise add and continue.",
"Rook directions <code>[(1, 0), (-1, 0), (0, 1), (0, -1)]</code>, bishop the four diagonals, queen both. Inner loop: <code>if sq in own: break</code>; <code>out.append(sq)</code>; <code>if sq in enemy: break</code>. Return sorted."]});
PX("zl27",{hz:[
"Reverse the question: instead of generating every enemy move, check each enemy piece against the king's square with its attack pattern. Sliding attacks also need the squares between to be empty.",
"Find the king. For each opposing piece compute (dx, dy) to the king: a knight attacks if {|dx|, |dy|} = {1, 2}; a pawn if |dx| = 1 and dy is its forward direction; a king if both are at most 1; rooks/queens along a line and bishops/queens along a diagonal if the path is clear.",
"Step for sliders: <code>((dx &gt; 0) - (dx &lt; 0), (dy &gt; 0) - (dy &lt; 0))</code>. <code>clear</code> walks from the attacker towards the king, returning False on any occupied square before reaching it. White pawns attack with <code>dy == 1</code>, black with <code>dy == -1</code>."]});
PX("lo20",{hz:[
"A knight has 8 possible jumps (±1, ±2 and ±2, ±1). Convert the square to numbers, try each jump and keep those that stay on the board.",
"Compute file and rank indexes, add each offset, check both are within 0..7, and convert back to a square name.",
"<code>f, r = ord(square[0]) - ord(\"a\"), int(square[1]) - 1</code>; for each <code>(df, dr)</code>: if on the board, append <code>chr(ord(\"a\") + nf) + str(nr + 1)</code>. Return sorted."]});
PX("blld-chess-1",{hz:[
"A FEN row mixes piece letters with digits that stand for runs of empty squares. <code>str.isdigit</code> tells them apart.",
"Go through the characters: a digit adds that many \".\" entries; a letter adds itself.",
"<code>for ch in row: if ch.isdigit(): out += [\".\"] * int(ch) else: out.append(ch)</code>."]});
PX("blld-chess-2",{hz:[
"The first FEN field lists rows from rank 8 down to rank 1, separated by \"/\". Reuse the given expand for each row and name squares by file letter and rank number.",
"Split off the first field, split it into rows, and for row i (rank 8 − i) go through the expanded squares, recording each non-empty one.",
"<code>for i, row in enumerate(fen.split()[0].split(\"/\"))</code>: <code>rank = 8 - i</code>; <code>for f, piece in enumerate(expand(row))</code>: if not \".\", <code>out[\"abcdefgh\"[f] + str(rank)] = piece</code>."]});
PX("blld-chess-3",{hz:[
"Material: a value table by lower-case letter; uppercase pieces count positive, lowercase negative. Pawn attacks: diagonally forward one rank, where forward depends on colour.",
"material sums value × sign over all pieces. pawn_attacks finds that colour's pawns, and for each adds the two diagonal squares one rank ahead that are on the board; return them sorted.",
"<code>VAL = {\"p\": 1, \"n\": 3, \"b\": 3, \"r\": 5, \"q\": 9, \"k\": 0}</code>. Pawn and step: <code>(\"P\", 1)</code> for white, <code>(\"p\", -1)</code> for black; for <code>df in (-1, 1)</code> check <code>0 &lt;= nf &lt; 8 and 1 &lt;= nr &lt;= 8</code>."]});
// lld.hotel
PX("ld34",{hz:[
"Bookings are half-open intervals [check_in, check_out); two overlap if <code>a_in &lt; b_out and b_in &lt; a_out</code>. Keep a list of bookings per room and try rooms of the right type in number order.",
"book walks the rooms sorted by number, skips other types, and takes the first whose bookings all don't overlap the new stay. cancel finds the booking with that check-in day in that room and removes it.",
"<code>if all(not (check_in &lt; o and i &lt; check_out) for i, o in self.bookings[r])</code>: append and return r. cancel: loop <code>self.bookings.get(room, [])</code>; on <code>b[0] == check_in</code> remove it and return True."]});
PX("zl28",{hz:[
"Price night by night, applying multipliers in the stated order (weekend first, then high occupancy), then apply any whole-stay discount and round at the end.",
"Walk the nights and occupancies together with zip. Each night starts at base, gets ×1.25 on Fri/Sat and ×1.2 when occupancy ≥ 80. Sum them; stays of 7+ nights get ×0.9.",
"<code>for day, occ in zip(nights, occupancy)</code>: <code>p = base</code>; <code>if day in (\"Fri\", \"Sat\"): p *= 1.25</code>; <code>if occ &gt;= 80: p *= 1.2</code>; <code>total += p</code>. Then the long-stay discount and <code>round(total, 2)</code>."]});
PX("lo21",{hz:[
"<code>date.fromisoformat</code> parses \"YYYY-MM-DD\"; adding <code>timedelta(days=1)</code> moves to the next day and handles month ends. A stay is half-open: up to, not including, check-out.",
"Start at the check-in date and keep adding one day while the date is before check-out, recording each one in ISO form.",
"<code>d, end = date.fromisoformat(check_in), date.fromisoformat(check_out)</code>; <code>while d &lt; end: out.append(d.isoformat()); d += timedelta(days=1)</code>."]});
PX("lo50",{hz:[
"Hotels sell nights of a room type: keep a counter of rooms used per (type, date). A booking is all or nothing: check every night first, then reserve them all. Friday and Saturday are <code>weekday()</code> 4 and 5.",
"available is the minimum free count over the stay's nights. book checks that no night is full, increments every night, prices each night (weekend or weekday rate), stores the booking under the next id and returns (id, total). cancel decrements its nights.",
"A <code>nights</code> generator over dates. book: <code>if any(self.used.get((kind, d), 0) &gt;= self.rooms[kind] for d in ns): return None</code>; total <code>sum(weekend if d.weekday() in (4, 5) else weekday for d in ns)</code>. cancel: <code>pop</code> the booking and decrement each night."]});
PX("blld-hotel-1",{hz:[
"A filter with three statuses: checkout rooms always need cleaning, stay rooms only when enough days have passed, vacant rooms never.",
"Keep the room numbers whose status is \"checkout\", or \"stay\" with <code>today - last &gt;= every</code>, and sort them.",
"<code>return sorted(n for n, (status, last) in rooms.items() if status == \"checkout\" or (status == \"stay\" and today - last &gt;= every))</code>."]});
PX("blld-hotel-2",{hz:[
"Priority then preference: serve guests who need accessible rooms first, then the rest, each in their original order. For each guest, filter rooms that satisfy the hard requirement, prefer those on the wanted floor, and take the lowest number.",
"Keep the free rooms sorted. For each guest (accessible-needing ones first), list rooms that are accessible if needed, narrow to the wanted floor if any match, and take the first; record it (or None) and remove it from the free list.",
"Order: <code>[g for g in guests if g[2]] + [g for g in guests if not g[2]]</code>. <code>ok = [r for r in free if r[2] or not need]</code>; <code>pref = [r for r in ok if r[1] == floor]</code>; <code>pick = (pref or ok or [None])[0]</code>."]});
PX("blld-hotel-3",{hz:[
"Ranking with a tuple key: higher tier first (negate it), then earlier booking. Everyone after the first <code>capacity</code> in that order is walked.",
"Sort the arrivals by (−tier, booked_day), slice off the first capacity guests, and return the remaining names sorted.",
"<code>ranked = sorted(arrivals, key=lambda a: (-a[1], a[2]))</code>; <code>return sorted(a[0] for a in ranked[capacity:])</code>."]});
}
