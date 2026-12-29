// Practice for Python from zero, part 2: modules, sorting, collections, recursion, files, venv, classes.

// ---------- py.modules ----------
P({id:"py22",tp:"pyl",c:"py.modules",t:"Days between dates",d:"E",pr:2,p:`Use the standard library's <code>datetime</code> module to return the number of days between two ISO dates like "2024-01-31". The result is never negative, whichever date comes first.`,
sig:"days_between(a, b)",T:[["days_between('2024-01-01', '2024-01-31')","30"],["days_between('2024-03-01', '2024-02-01')","29"],["days_between('2023-12-31', '2024-01-01')","1"]],
h:[`<code>from datetime import date</code>; <code>date.fromisoformat(s)</code>.`,`Subtracting dates gives a timedelta with <code>.days</code>; take abs().`],
sol:R`from datetime import date

def days_between(a, b):
    return abs((date.fromisoformat(b) - date.fromisoformat(a)).days)`,why:`Don't hand-roll date maths (leap years!). The standard library already solved it.`,
w:["Count days by hand with month lengths and leap years: error-prone.","Parse both strings into date objects; subtracting them gives a timedelta.",["from datetime import date.","d = date.fromisoformat(b) − date.fromisoformat(a).","return abs(d.days)."],"2024 is a leap year: February has 29 days."]});
P({id:"py23",tp:"pyl",c:"py.modules",t:"Most common with Counter",d:"E",pr:2,p:`Import <code>Counter</code> from <code>collections</code> and return the n most common words (lower-cased) as a list of (word, count), ties in first-seen order.`,
sig:"top_words(text, n)",T:[["top_words('a b a c b a', 2)","[('a', 3), ('b', 2)]"],["top_words('', 3)","[]"],["top_words('X x y', 1)","[('x', 2)]"]],
h:[`<code>Counter(words).most_common(n)</code>.`],
sol:R`from collections import Counter

def top_words(text, n):
    return Counter(text.lower().split()).most_common(n)`,why:`Knowing the standard library (collections, itertools, datetime, json, re) saves time in interviews and at work.`,
w:["","Counter counts for you, and most_common(n) sorts by count.",["from collections import Counter.","return Counter(text.lower().split()).most_common(n)."],""]});

// ---------- py.sorting ----------
P({id:"py24",tp:"pyl",c:"py.sorting",t:"Sort by score, then name",d:"E",pr:1,p:`Given (name, score) pairs, return the names sorted by score <b>high to low</b>, ties alphabetical.`,
sig:"ranking(pairs)",T:[["ranking([('bo', 3), ('al', 5), ('cy', 3)])","['al', 'bo', 'cy']"],["ranking([])","[]"],["ranking([('z', 1), ('a', 1)])","['a', 'z']"]],
h:[`A tuple key sorts by several fields: <code>key=lambda p: (-p[1], p[0])</code>.`],
sol:R`def ranking(pairs):
    return [name for name, score in sorted(pairs, key=lambda p: (-p[1], p[0]))]`,why:`Negating a number in the key flips just that field to descending.`,
w:["","Sort with a tuple key: negative score (descending), then name (ascending).",["sorted(pairs, key=lambda p: (−p[1], p[0])).","Take the names."],"reverse=True would also reverse the names."]});
P({id:"py25",tp:"pyl",c:"py.sorting",t:"Sort versions",d:"M",pr:2,p:`Sort version strings like "1.10.0" numerically, not alphabetically ("1.2" comes before "1.10").`,
sig:"sort_versions(vs)",T:[["sort_versions(['1.10', '1.2', '1.9'])","['1.2', '1.9', '1.10']"],["sort_versions(['2.0.1', '2.0', '1.99'])","['1.99', '2.0', '2.0.1']"],["sort_versions([])","[]"]],
h:[`Key: a tuple of ints, <code>tuple(int(x) for x in v.split("."))</code>.`,`Tuples compare item by item; a shorter tuple that matches so far comes first.`],
sol:R`def sort_versions(vs):
    return sorted(vs, key=lambda v: tuple(int(x) for x in v.split(".")))`,why:`String sorting compares character by character, so "10" < "9". Convert to numbers in the key.`,
w:["","Turn each version into a tuple of integers and let tuple comparison do the work.",["key = tuple(int(x) for x in v.split('.')).","sorted(vs, key=...)."],"Sorting the strings directly puts 1.10 before 1.2."]});

// ---------- py.collections ----------
P({id:"py26",tp:"pyl",c:"py.collections",t:"Sliding window maximum with deque",d:"H",pr:2,lc:"sliding-window-maximum",p:`Return the maximum of every window of size k. Use a <code>deque</code> of indexes whose values are decreasing.`,
sig:"window_max(nums, k)",T:[["window_max([1, 3, -1, -3, 5, 3, 6, 7], 3)","[3, 3, 5, 5, 6, 7]"],["window_max([4], 1)","[4]"],["window_max([9, 8, 7], 2)","[9, 8]"]],
h:[`Pop from the right while the new value is bigger (those can never be a maximum again).`,`Pop from the left when the index falls out of the window. The front is the maximum.`],
sol:R`from collections import deque

def window_max(nums, k):
    q, out = deque(), []
    for i, x in enumerate(nums):
        while q and nums[q[-1]] <= x:
            q.pop()
        q.append(i)
        if q[0] <= i - k:
            q.popleft()
        if i >= k - 1:
            out.append(nums[q[0]])
    return out`,why:`A deque gives O(1) at both ends; each index is pushed and popped once, so O(n) total.`,
w:["max() of every window: O(n·k).","Keep a deque of indexes with decreasing values. Smaller values behind a bigger, newer one can never be a window's maximum, so drop them.",["For each i: pop from the right while nums[q[-1]] ≤ nums[i]; append i.","If q[0] is outside the window (≤ i − k), popleft.","Once i ≥ k − 1, record nums[q[0]]."],"Store indexes, not values, so you know when the front leaves the window."]});
P({id:"py27",tp:"pyl",c:"py.collections",t:"Insert into a sorted list",d:"E",pr:2,p:`Return where x should be inserted to keep the sorted list sorted (after any equal values), and the new list. Use <code>bisect</code>.`,
sig:"insert_sorted(nums, x)",T:[["insert_sorted([1, 3, 5], 4)","(2, [1, 3, 4, 5])"],["insert_sorted([], 7)","(0, [7])"],["insert_sorted([2, 2, 2], 2)","(3, [2, 2, 2, 2])"]],
h:[`<code>bisect.bisect_right(nums, x)</code> gives the index; <code>bisect.insort</code> inserts.`],
sol:R`import bisect

def insert_sorted(nums, x):
    out = list(nums)
    i = bisect.bisect_right(out, x)
    out.insert(i, x)
    return i, out`,why:`bisect finds the position in O(log n); inserting into a list is still O(n).`,
w:["","bisect does binary search on a sorted list for you.",["i = bisect.bisect_right(nums, x).","Copy, insert at i, return (i, copy)."],"bisect_left would put x before equal values."]});

// ---------- py.recursion ----------
P({id:"py28",tp:"pyl",c:"py.recursion",t:"Sum of nested lists",d:"E",pr:2,p:`Return the sum of all numbers in a list that can contain numbers and other lists, nested to any depth.`,
sig:"deep_sum(items)",T:[["deep_sum([1, [2, [3, 4]], 5])","15"],["deep_sum([])","0"],["deep_sum([[[]]])","0"],["deep_sum([[1], [[2]], 3])","6"]],
h:[`Base case: a number is itself. Recursive case: a list is the sum of deep_sum of its items.`],
sol:R`def deep_sum(items):
    total = 0
    for x in items:
        total += deep_sum(x) if isinstance(x, list) else x
    return total`,why:`When data is nested to unknown depth, recursion mirrors its shape.`,
w:["","A list's total is the sum of its items' totals; a number's total is itself.",["Loop over items.","If an item is a list, add deep_sum(item); else add the item.","Return total."],"An empty list returns 0, which handles [[[]]]."]});
P({id:"py29",tp:"pyl",c:"py.recursion",t:"All binary strings",d:"E",pr:2,p:`Return all binary strings of length n in increasing order.`,
sig:"binary_strings(n)",T:[["binary_strings(2)","['00', '01', '10', '11']"],["binary_strings(0)","['']"],["len(binary_strings(5))","32"]],
h:[`Strings of length n = "0" + each string of length n − 1, then "1" + each.`,`Base case: n == 0 → [""].`],
sol:R`def binary_strings(n):
    if n == 0:
        return [""]
    shorter = binary_strings(n - 1)
    return ["0" + s for s in shorter] + ["1" + s for s in shorter]`,why:`Trust the recursive call to solve the smaller problem, then build on its answer.`,
w:["","Every string of length n is '0' or '1' followed by a string of length n − 1.",["Base: n == 0 → [''].","shorter = binary_strings(n − 1).","Return ['0' + s ...] + ['1' + s ...]."],"The base case returns [''], not []: one empty string."]});

// ---------- py.files ----------
P({id:"py30",tp:"pyl",c:"py.files",t:"Round-trip JSON",d:"E",pr:1,p:`Write the dict to the file at <code>path</code> as JSON, read it back and return the loaded value. (Python in your browser has a small private file system, so this really writes a file.)`,
sig:"roundtrip(data, path)",T:[["roundtrip({'a': 1, 'b': [1, 2]}, 'x.json')","{'a': 1, 'b': [1, 2]}"],["roundtrip({}, 'e.json')","{}"],["roundtrip({'t': (1, 2)}, 't.json')","{'t': [1, 2]}","tuples come back as lists"]],
h:[`<code>with open(path, "w") as f: json.dump(data, f)</code>.`,`<code>with open(path) as f: return json.load(f)</code>.`],
sol:R`import json

def roundtrip(data, path):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f)
    with open(path, encoding="utf-8") as f:
        return json.load(f)`,why:`with closes the file even if an error happens. JSON has no tuples, so they come back as lists.`,
w:["","Use with-blocks so files close automatically: json.dump to write, json.load to read.",["Open for writing ('w'), json.dump(data, f).","Open for reading, return json.load(f)."],"Tuples become lists in JSON."]});
P({id:"py31",tp:"pyl",c:"py.files",t:"CSV totals by category",d:"M",pr:2,p:`Given CSV text with a header <code>category,amount</code>, return a dict of total amount per category (as floats). Use the <code>csv</code> module.`,
sig:"totals(text)",T:[["totals('category,amount\\nfood,10\\nrent,500\\nfood,2.5')","{'food': 12.5, 'rent': 500.0}"],["totals('category,amount')","{}"],["totals('category,amount\\n\"a, b\",1')","{'a, b': 1.0}","quoted commas"]],
h:[`<code>csv.DictReader(io.StringIO(text))</code> gives one dict per row.`,`The csv module handles quoted values with commas inside.`],
sol:R`import csv, io

def totals(text):
    out = {}
    for row in csv.DictReader(io.StringIO(text)):
        out[row["category"]] = out.get(row["category"], 0.0) + float(row["amount"])
    return out`,why:`Splitting on "," breaks on quoted values; the csv module handles the real format.`,
w:["text.split(',') per line: breaks as soon as a value contains a quoted comma.","csv.DictReader parses rows properly and gives dicts keyed by the header.",["reader = csv.DictReader(io.StringIO(text)).","For each row: out[cat] = out.get(cat, 0.0) + float(amount).","Return out."],"Convert amounts to float before adding."]});

// ---------- py.venv ----------
P({id:"py32",tp:"pyl",c:"py.venv",t:"Parse a requirements line",d:"M",pr:3,p:`Parse a line from requirements.txt into (name, operator, version). Lines can be "requests==2.31.0", "flask>=3.0", "numpy" (no version: operator and version are ""). The operator is one of ==, >=, <=, ~=, !=, > or <. Names are lower-cased; ignore spaces and comments after "#".`,
sig:"parse_req(line)",T:[["parse_req('requests==2.31.0')","('requests', '==', '2.31.0')"],["parse_req('Flask >= 3.0  # web')","('flask', '>=', '3.0')"],["parse_req('numpy')","('numpy', '', '')"],["parse_req('django~=4.2')","('django', '~=', '4.2')"]],
h:[`Strip the comment: <code>line.split("#")[0]</code>, then remove spaces.`,`Try the two-character operators (==, >=, <=, ~=, !=) before the one-character ones (>, <).`],
sol:R`def parse_req(line):
    s = line.split("#")[0].replace(" ", "")
    for op in ("==", ">=", "<=", "~=", "!=", ">", "<"):
        if op in s:
            name, ver = s.split(op, 1)
            return name.lower(), op, ver
    return s.lower(), "", ""`,why:`Pinning exact versions (==) makes installs reproducible; that's what lock files automate.`,
w:["","Clean the line, then look for an operator, checking the two-character ones first.",["s = line.split('#')[0].replace(' ', '').","For op in ('==', '>=', '<=', '~=', '!=', '>', '<'): if op in s, split once and return.","No operator: return (s.lower(), '', '')."],"Checking '>' before '>=' would split 'flask>=3.0' wrongly."]});

// ---------- py.classes ----------
P({id:"py33",sig:"class Tally",tp:"pyl",c:"py.classes",t:"A Counter class",d:"E",pr:1,p:`Write <code>class Tally</code> with <code>add(item)</code>, <code>count(item)</code> (0 if never added) and <code>most_common()</code> (the item with the highest count; earliest added wins ties; None if empty).`,
st:R`class Tally:
    def __init__(self):
        pass

    def add(self, item):
        pass

    def count(self, item):
        pass

    def most_common(self):
        pass`,
setup:R`def run(ops):
    t = Tally(); out = []
    for op in ops:
        if op[0] == "add": t.add(op[1])
        elif op[0] == "count": out.append(t.count(op[1]))
        else: out.append(t.most_common())
    return out`,
T:[["run([('add', 'a'), ('add', 'b'), ('add', 'a'), ('count', 'a'), ('count', 'z'), ('top',)])","[2, 0, 'a']"],["run([('top',)])","[None]"],["run([('add', 'x'), ('add', 'y'), ('top',)])","['x']"]],
h:[`Keep a dict in <code>self.counts</code>, created in <code>__init__</code>.`,`Dicts remember insertion order, so max() over them breaks ties by first-added.`],
sol:R`class Tally:
    def __init__(self):
        self.counts = {}

    def add(self, item):
        self.counts[item] = self.counts.get(item, 0) + 1

    def count(self, item):
        return self.counts.get(item, 0)

    def most_common(self):
        if not self.counts:
            return None
        return max(self.counts, key=self.counts.get)`,why:`A class bundles state (the counts) with the operations on it.`,
w:["","Store the counts in an instance dict created in __init__; each method reads or updates it.",["__init__: self.counts = {}.","add: increment with get(item, 0) + 1.","count: self.counts.get(item, 0).","most_common: None if empty, else max(self.counts, key=self.counts.get)."],"Forgetting self. creates a local variable that disappears after the method."]});
P({id:"py34",sig:"class Rectangle",tp:"pyl",c:"py.classes",t:"Rectangle with properties",d:"E",pr:2,p:`<code>Rectangle(w, h)</code> with an <code>area</code> property, a <code>scale(k)</code> method that returns a <b>new</b> rectangle, and <code>__repr__</code> returning "Rectangle(2, 3)". Width and height must be positive, otherwise raise ValueError.`,
st:R`class Rectangle:
    def __init__(self, w, h):
        pass`,
setup:R`def bad(w, h):
    try:
        Rectangle(w, h); return False
    except ValueError:
        return True`,
T:[["Rectangle(2, 3).area","6"],["repr(Rectangle(2, 3).scale(2))","'Rectangle(4, 6)'"],["bad(0, 1)","True"],["bad(1, -2)","True"],["Rectangle(5, 5).area","25"]],
h:[`<code>@property</code> lets you write <code>r.area</code> without parentheses.`,`Validate in <code>__init__</code> and raise ValueError.`],
sol:R`class Rectangle:
    def __init__(self, w, h):
        if w <= 0 or h <= 0:
            raise ValueError("sides must be positive")
        self.w, self.h = w, h

    @property
    def area(self):
        return self.w * self.h

    def scale(self, k):
        return Rectangle(self.w * k, self.h * k)

    def __repr__(self):
        return f"Rectangle({self.w}, {self.h})"`,why:`Validate in the constructor so an invalid object can never exist.`,
w:["","Validate in __init__, compute area on demand with @property, and return new objects from scale.",["__init__: raise ValueError if w ≤ 0 or h ≤ 0; store w and h.","@property area: return w * h.","scale(k): return Rectangle(w * k, h * k).","__repr__: f'Rectangle({w}, {h})'."],"area is a property: tests read r.area, not r.area()."]});
