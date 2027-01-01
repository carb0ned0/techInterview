// ==== py.classes ====
HZ("xa28",
"Attributes live on the object, so they're set through <code>self.</code>. Python passes the object as the first argument of every method, which is why it must be in the parameter list. A subclass's own <code>__init__</code> replaces the parent's unless it calls <code>super().__init__(...)</code>.",
"Account's <code>__init__</code> assigns a local variable, so the object never gets a balance. deposit has no self, so the call receives two arguments for one parameter. Savings sets its rate but skips the parent's setup, so owner and balance are missing.",
"Store the balance on self; add self as deposit's first parameter; call the parent's initialiser with owner and balance at the start of Savings' <code>__init__</code>.");
HZ("py33",
"A class keeps state on self (here, a dict of counts set up in <code>__init__</code>). <code>max(d, key=d.get)</code> returns the key with the largest value, and the first one seen on ties, since dicts keep insertion order.",
"add increments a count with get; count reads one with a default of 0; most_common returns None for an empty tally and otherwise the key with the biggest count.",
"In __init__ create self.counts = {}. add: counts[item] = get + 1. count: return get(item, 0). most_common: None if empty, else max of counts by counts.get.");
HZ("py34",
"<code>@property</code> makes a method readable like an attribute (r.area). <code>__repr__</code> controls how the object prints. <code>raise ValueError</code> rejects bad input in <code>__init__</code>.",
"Validate the sides first, then store them. area is computed from the sides, so it's a property. scale returns a <b>new</b> Rectangle rather than changing this one. repr uses an f-string with the two sides.",
"__init__: raise ValueError if either side ≤ 0, else store w and h. area property: w × h. scale(k): return Rectangle(w × k, h × k). __repr__: return f\"Rectangle({w}, {h})\".");
HZ("bpy-classes-1",
"<code>__init__</code> stores values on self. A small helper method can hold a check that two methods share. <code>raise ValueError(\"...\")</code> rejects invalid input.",
"Both operations reject amounts of 0 or less with the same message, so put that check in one helper. withdraw also refuses to go below zero, and checks this <b>before</b> changing the balance.",
"Store owner and balance. Write _check(amount) that raises for amount ≤ 0. deposit: check, then add. withdraw: check, raise \"insufficient funds\" if amount > balance, then subtract.");
HZ("lp25",
"A Python list is a stack: <code>append</code> pushes, <code>pop()</code> removes the last item, <code>[-1]</code> peeks. <code>__len__</code> makes <code>len(obj)</code> work; <code>__repr__</code> controls printing.",
"Wrap a list in the class. pop must check for an empty stack and raise IndexError with the given message; peek returns None instead of failing. len and repr just report on the inner list.",
"Store self._items = []. push appends; pop raises IndexError(\"empty stack\") if empty else pops; peek returns the last item or None; __len__ returns the length; __repr__ returns f\"Stack({self._items})\".");
HZ("bpy-classes-2",
"Lists stored on self (created in <code>__init__</code>) belong to one object. <code>{value!r}</code> in an f-string uses repr, which adds the quotes around a string.",
"Record an entry only after an operation succeeds, so put the append after the checks and the balance change. The repr shows the owner with quotes and the balance.",
"Rewrite the class with self.history = [] in __init__; append (\"deposit\", amount) or (\"withdraw\", amount) at the end of each successful method; add __repr__ returning f\"Account({self.owner!r}, {self.balance})\".");
HZ("bpy-classes-3",
"If a method raises, the code after the call doesn't run, and the exception continues up to the caller.",
"Withdraw first: if it fails (bad amount or not enough money) it raises before anything changes, and the deposit never happens. If it succeeds, the deposit can't fail for a positive amount. No try is needed; the error should reach the caller.",
"transfer: call src.withdraw(amount), then dst.deposit(amount).");
HZ("lp26",
"Operators call special methods: v + w is <code>v.__add__(w)</code>, v * k is <code>__mul__</code>, and k * v falls back to <code>v.__rmul__(k)</code>. <code>abs(v)</code> calls <code>__abs__</code>; <code>math.hypot(x, y)</code> is the length.",
"Each arithmetic method returns a <b>new</b> Vec built from the two sets of coordinates. Scaling works the same from either side, so __rmul__ can reuse __mul__. __eq__ compares coordinates (and should return False for non-Vec values).",
"Store x and y. __add__ and __sub__ combine coordinates into a new Vec; __mul__ scales both; set __rmul__ = __mul__; __eq__ compares (x, y) tuples when the other is a Vec; __abs__ returns hypot; dot returns x·x' + y·y'; __repr__ returns f\"Vec({x}, {y})\".");
