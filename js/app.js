"use strict";
// ============ extra snippets (patterns, JS/React/Node) ============
Object.assign(C, {
"pat-state": R`class State:
    def next(self, light):
        raise NotImplementedError

class Red(State):
    def next(self, light):
        print("RED -> GREEN")
        light.state = Green()

class Green(State):
    def next(self, light):
        print("GREEN -> YELLOW")
        light.state = Yellow()

class Yellow(State):
    def next(self, light):
        print("YELLOW -> RED")
        light.state = Red()

class TrafficLight:
    def __init__(self):
        self.state = Red()
    def change(self):
        self.state.next(self)      # behaviour depends on the current state object

light = TrafficLight()
for _ in range(4):
    light.change()`,
"pat-deco": R`class Coffee:
    def cost(self): return 50
    def desc(self): return "Coffee"

class AddOn(Coffee):                 # a decorator IS-A Coffee and HAS-A Coffee
    def __init__(self, inner):
        self.inner = inner

class Milk(AddOn):
    def cost(self): return self.inner.cost() + 10
    def desc(self): return self.inner.desc() + " + milk"

class Sugar(AddOn):
    def cost(self): return self.inner.cost() + 5
    def desc(self): return self.inner.desc() + " + sugar"

order = Sugar(Milk(Milk(Coffee())))
print(order.desc(), "=", order.cost())`,
"pat-builder": R`class Pizza:
    def __init__(self, size, toppings, crust):
        self.size, self.toppings, self.crust = size, toppings, crust
    def __repr__(self):
        return f"{self.size} {self.crust} pizza with {', '.join(self.toppings) or 'no toppings'}"

class PizzaBuilder:
    def __init__(self):
        self.size, self.toppings, self.crust = "medium", [], "thin"
    def with_size(self, size):
        self.size = size
        return self                  # returning self allows chaining
    def add(self, topping):
        self.toppings.append(topping)
        return self
    def with_crust(self, crust):
        self.crust = crust
        return self
    def build(self):
        if self.size not in ("small", "medium", "large"):
            raise ValueError("bad size")
        return Pizza(self.size, self.toppings, self.crust)

print(PizzaBuilder().with_size("large").add("olives").add("paneer").with_crust("cheese burst").build())
print(PizzaBuilder().build())`,
"pat-adapter": R`class OldPaymentLib:                   # can't change this (third-party)
    def make_payment(self, cents):
        return f"OldLib charged {cents} cents"

class PaymentGateway:                  # what OUR code expects
    def pay(self, amount):
        raise NotImplementedError

class OldLibAdapter(PaymentGateway):
    def __init__(self, lib):
        self.lib = lib
    def pay(self, amount):
        return self.lib.make_payment(int(amount * 100))   # translate the call

def checkout(gateway, amount):        # only knows PaymentGateway
    print(gateway.pay(amount))

checkout(OldLibAdapter(OldPaymentLib()), 12.5)`,
"pat-command": R`class AppendCommand:
    def __init__(self, doc, text):
        self.doc, self.text = doc, text
    def do(self):
        self.doc.append(self.text)
    def undo(self):
        self.doc.pop()

class Editor:
    def __init__(self):
        self.doc, self.history, self.redo_stack = [], [], []
    def run(self, cmd):
        cmd.do()
        self.history.append(cmd)
        self.redo_stack.clear()
    def undo(self):
        if self.history:
            cmd = self.history.pop()
            cmd.undo()
            self.redo_stack.append(cmd)
    def redo(self):
        if self.redo_stack:
            cmd = self.redo_stack.pop()
            cmd.do()
            self.history.append(cmd)

e = Editor()
e.run(AppendCommand(e.doc, "Hello"))
e.run(AppendCommand(e.doc, "world"))
print(e.doc)
e.undo(); print("after undo:", e.doc)
e.redo(); print("after redo:", e.doc)`,
"js-basics": `// variables
const name = "Asha";          // can't be reassigned
let count = 0;                // can change
count += 1;

// arrays (Python lists)
const nums = [3, 1, 2];
nums.push(4);                 // append
nums.length;                  // len(nums)
const sorted = [...nums].sort((a, b) => a - b);   // copy + numeric sort!
const evens = nums.filter(x => x % 2 === 0);
const doubled = nums.map(x => x * 2);
const total = nums.reduce((sum, x) => sum + x, 0);

// objects and Map (Python dicts)
const user = { name: "Asha", age: 27 };
user.age;  user["name"];
const counts = new Map();
counts.set("a", (counts.get("a") ?? 0) + 1);
counts.has("a");

// Set
const seen = new Set([1, 2]);
seen.add(3); seen.has(2);

// loops
for (let i = 0; i < nums.length; i++) { }
for (const x of nums) { }                 // values
for (const [k, v] of counts) { }          // Map entries
for (const key in user) { }               // object keys

// functions
function add(a, b) { return a + b; }
const add2 = (a, b) => a + b;

// destructuring and spread
const { age } = user;
const [first, ...rest] = nums;
const merged = { ...user, city: "Pune" };

// classes
class Account {
  constructor(owner) { this.owner = owner; this.balance = 0; }
  deposit(x) {
    if (x <= 0) throw new Error("Amount must be positive");
    this.balance += x;
  }
}`,
"js-closure": `function makeCounter() {
  let count = 0;                 // private
  return () => ++count;          // remembers count
}
const c = makeCounter();
c(); c();   // 2`,
"js-loop": `console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
// prints 1, 4, 3, 2`,
"js-async": `// a promise-returning function
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// async/await reads top to bottom like normal code
async function loadUser(id) {
  try {
    const res = await fetch(\`/api/users/\${id}\`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } catch (err) {
    console.error("failed", err);
    return null;
  }
}

// run things in parallel
const [a, b] = await Promise.all([loadUser(1), loadUser(2)]);`,
"js-debounce": `function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
const onType = debounce(q => search(q), 300);`,
"js-throttle": `function throttle(fn, ms) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      fn.apply(this, args);
    }
  };
}`,
"js-pall": `function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let done = 0;
    if (promises.length === 0) return resolve([]);
    promises.forEach((p, i) => {
      Promise.resolve(p).then(value => {
        results[i] = value;            // keep the original order
        done++;
        if (done === promises.length) resolve(results);
      }, reject);                       // first failure rejects all
    });
  });
}`,
"r-counter": `import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>+1</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}`,
"r-todo": `import { useState } from "react";

export default function Todos() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");

  function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setItems([...items, { id: Date.now(), text, done: false }]);
    setText("");
  }
  function toggle(id) {
    setItems(items.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }

  return (
    <form onSubmit={add}>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button>Add</button>
      <ul>
        {items.map(t => (
          <li key={t.id} onClick={() => toggle(t.id)}
              style={{ textDecoration: t.done ? "line-through" : "none" }}>
            {t.text}
          </li>
        ))}
      </ul>
    </form>
  );
}`,
"r-fetch": `import { useEffect, useState } from "react";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/users")
      .then(r => r.json())
      .then(data => { if (!cancelled) setUsers(data); })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };     // cleanup
  }, []);                                     // [] = run once

  if (loading) return <p>Loading…</p>;
  if (error) return <p>Error: {error}</p>;
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}`,
"r-hook": `import { useEffect, useState } from "react";

export function useDebounce(value, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

// usage: const q = useDebounce(searchText); useEffect(() => search(q), [q]);`,
"n-express": `const express = require("express");
const app = express();
app.use(express.json());                       // middleware: parse JSON bodies

app.use((req, res, next) => {                  // middleware: logging
  console.log(req.method, req.url);
  next();
});

const books = new Map();
let nextId = 1;

app.get("/books", (req, res) => res.json([...books.values()]));

app.get("/books/:id", (req, res) => {
  const book = books.get(Number(req.params.id));
  if (!book) return res.status(404).json({ error: "Not found" });
  res.json(book);
});

app.post("/books", (req, res) => {
  const { title, author } = req.body;
  if (!title) return res.status(400).json({ error: "title required" });
  const book = { id: nextId++, title, author };
  books.set(book.id, book);
  res.status(201).json(book);
});

app.delete("/books/:id", (req, res) => {
  books.delete(Number(req.params.id));
  res.status(204).end();
});

app.use((err, req, res, next) => {             // error handler (4 args)
  res.status(500).json({ error: "Server error" });
});

app.listen(3000, () => console.log("listening on 3000"));`,
"js-play": `// Try anything here, then press Run
const words = ["eat", "tea", "tan", "ate", "nat", "bat"];
const groups = new Map();
for (const w of words) {
  const key = [...w].sort().join("");
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(w);
}
console.log([...groups.values()]);`
});

// ============ helpers ============
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
let done=store.get("done",{}), solved=store.get("solved",{});
const FS={s:[12.5,19],m:[13.5,21],l:[15,23],xl:[16.5,25]};
// Every setting and its default. Settings → "Reset settings" goes back to these.
const DEFSET={theme:"light",accent:"indigo",ts:"m",font:"hanken",density:"comfy",width:"normal",anim:"auto",
  haptic:true,sb:true,edge:false,sub:true,hdr_solved:true,hdr_cd:true,hdr_mock:true,hdr_sync:true,hero:true,prio:true,diff:true,
  fs:"m",edTheme:"dark",ln:true,wrap:false,close:true,indent:0,activeLine:true,xkeys:"auto",
  timer:true,tmode:null,hints:"closed",guard:false,confirmReset:true,celebrate:true,hideSolved:false,afterAC:"next",
  lesson:"full",ask:"tap",eli5:true,vfirst:false,date:"",vsrc:"auto",vinst:"yewtu.be"};
const SET=Object.assign({},DEFSET,store.get("settings",{}));
if(SET.tmode==null)SET.tmode=+store.get("tmode",0)||0;
const PRN={1:"P1 Must do",2:"P2 Likely",3:"P3 Good to know",4:"P4 Rare",5:"Beyond DSA"};
const DFN={E:"Easy",M:"Medium",H:"Hard"};
const pill=pr=>`<span class="pp p${pr}">${PRN[pr]}</span>`;
const TP=Object.fromEntries(TOPICS.map(t=>[t.id,t]));
const PBI=Object.fromEntries(PB.map(p=>[p.id,p]));
const TORD=Object.fromEntries(TOPICS.map((t,i)=>[t.id,i]));
const sortedPB=[...PB].sort((a,b)=>a.pr-b.pr||TORD[a.tp]-TORD[b.tp]||PB.indexOf(a)-PB.indexOf(b));
const isJS=p=>p.lang==="js";
const starter=p=>p.st?p.st+(p.st.endsWith("\n")?"":"\n"):`def ${p.sig}:\n    pass\n`;

// ============ syntax highlighter ============
const PYK=new Set("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const PYC=new Set("True False None self cls".split(" "));
const PYB=new Set("print len range enumerate sorted reversed sum min max abs int str float bool list dict set tuple zip map filter any all isinstance type super round ord chr iter next divmod pow hash repr format object Exception ValueError KeyError IndexError TypeError RuntimeError NotImplementedError ZeroDivisionError property staticmethod classmethod open input".split(" "));
const JSK=new Set("const let var function return if else for while do break continue new class extends of in typeof instanceof try catch finally throw async await yield switch case default import export from static get set delete void".split(" "));
const JSC=new Set("this super null undefined true false NaN Infinity".split(" "));
const JSB=new Set("console Math Map Set Array Object JSON Promise String Number Boolean Date Error setTimeout clearTimeout fetch require".split(" "));
const RE_PY=/(#[^\n]*)|((?:\b[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)|([^\w\s"'#]+|\s+)/g;
const RE_JS=/(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(`(?:\\[\s\S]|[^\\`])*`?|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([^\w\s$"'`\/]+|\/|\s+)/g;
function hl(code,lang){
  const js=lang==="js",re=js?RE_JS:RE_PY,K=js?JSK:PYK,KC=js?JSC:PYC,B=js?JSB:PYB;
  re.lastIndex=0;let out="",m,prev="",last=0;
  while((m=re.exec(code))){
    if(m.index>last)out+=esc(code.slice(last,m.index));
    last=re.lastIndex;
    const t=m[0];
    if(m[1])out+=`<span class="c">${esc(t)}</span>`;
    else if(m[2])out+=`<span class="s">${esc(t)}</span>`;
    else if(m[3])out+=`<span class="n">${t}</span>`;
    else if(m[4]){
      let c="";
      if(prev==="def"||prev==="function")c="dc";
      else if(prev==="class"||prev==="new"||prev==="extends")c="cl";
      else if(K.has(t))c="k";
      else if(KC.has(t))c="kc";
      else if(B.has(t))c="b";
      else if(code[re.lastIndex]==="(")c="f";
      out+=c?`<span class="${c}">${t}</span>`:t;
      prev=t;continue;
    } else out+=esc(t);
    if(!/^\s+$/.test(t))prev=t;
    if(t===""){re.lastIndex++}
  }
  if(last<code.length)out+=esc(code.slice(last));
  return out;
}

// ============ editor (textarea over highlighted pre) ============
const EDS=new Set();
const edPrefs=()=>({dark:SET.edTheme!=="light",lineNumbers:SET.ln,wrap:SET.wrap,closeBrackets:SET.close,activeLine:SET.activeLine,indent:SET.indent||0});
// [label, action, spoken name]
const XKEYS=[["⇥",{cmd:"tab"},"Tab"],["⇤",{cmd:"outdent"},"Outdent"],["()",{ins:"()",pair:1}],["[]",{ins:"[]",pair:1}],["{}",{ins:"{}",pair:1}],
  [":",{ins:":"}],["=",{ins:"="}],["\"\"",{ins:'""',pair:1},"Quotes"],["'",{ins:"'"}],["_",{ins:"_"}],["#",{ins:"# "}],["<",{ins:"<"}],[">",{ins:">"}],
  ["←",{cmd:"left"},"Left"],["→",{cmd:"right"},"Right"],["↶",{cmd:"undo"},"Undo"]];
const edFont=()=>(FS[SET.fs]||FS.m)[0];
// CodeMirror 6 editor (vendor/codemirror.js) with VS Code-style shortcuts
function mkEditor(host,{code,lang="py",key,onRun,onSubmit,fixedHeight}){
  host.innerHTML=`<div class="xkeys" role="toolbar" aria-label="Extra keys">${XKEYS.map((k,i)=>`<button type="button" data-k="${i}" aria-label="${k[2]||k[0]}">${esc(k[0])}</button>`).join("")}</div><div class="cmw ${fixedHeight?"fixed":""}"></div>`;
  const w=host.querySelector(".cmw"),kb=host.querySelector(".xkeys");if(fixedHeight)host.style.flexDirection="column";
  const ed=CM.createEditor(w,{doc:code,lang,dark:SET.edTheme!=="light",prefs:edPrefs(),fontSize:edFont(),onRun,onSubmit,onChange:v=>{if(key)store.set("code:"+key,v)}});
  const api={view:ed.view,ta:ed.view.dom,get:ed.get,set(v){ed.set(v);if(key)store.set("code:"+key,v)},focus:ed.focus,relayout(pf){ed.configure(Object.assign({fontSize:edFont()},pf||{}))}};
  // On-screen keys for phones: pointerdown + preventDefault keeps the keyboard open.
  kb.addEventListener("pointerdown",e=>{const b=e.target.closest("button[data-k]");if(!b)return;e.preventDefault();
    const k=XKEYS[+b.dataset.k];if(k[1].cmd)ed.command(k[1].cmd);else ed.insert(k[1].ins,!!k[1].pair)});
  kb.addEventListener("click",e=>e.preventDefault());
    EDS.add(api);host._ed=api;return api;
}

// ============ static code blocks ============
function addCopy(p){const w=document.createElement("div");w.className="cpw";p.parentNode.insertBefore(w,p);w.appendChild(p);const b=document.createElement("button");b.className="cp";b.type="button";b.textContent="Copy";b.addEventListener("click",()=>{navigator.clipboard.writeText(p.textContent).then(()=>{b.textContent="Copied";setTimeout(()=>b.textContent="Copy",1500)},()=>{b.textContent="Select & copy"})});w.appendChild(b)}
const PLAIN=new Set(["msg","b-intro"]);
function codeBlock(p,txt,lang){
  if(PLAIN.has(p.dataset.c)){p.classList.add("plain");p.textContent=txt}
  else p.innerHTML=`<code>${hl(txt,lang)}</code>`;
  addCopy(p);
}

// ============ PYTHON RUNNER (Pyodide in a worker, step-limited) ============
const PYURL="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
const STEP_LIMIT=2000000, PY_HARD_MS=15000, JS_MS=5000;
const H=R`
import sys, io, json, traceback
class _TLE(BaseException):
    pass
class _Cap(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > 20000:
            io.StringIO.write(self, s[:max(0, 20000 - self.tell())])
            raise RuntimeError("Output limit reached: more than 20,000 characters printed (a print inside an endless loop?)")
        return io.StringIO.write(self, s)
_n = [0]
def _line(f, ev, a):
    if ev == "line":
        _n[0] += 1
        if _n[0] > _LIM:
            raise _TLE(f.f_lineno)
    return _line
def _call(f, ev, a):
    if f.f_code.co_filename == "solution.py":
        return _line
    return None
def _eq(a, b):
    if isinstance(a, float) or isinstance(b, float):
        try:
            return abs(a - b) < 1e-6
        except Exception:
            return False
    return a == b
def _einfo(e):
    ln = None
    for fr in traceback.extract_tb(e.__traceback__):
        if fr.filename == "solution.py":
            ln = fr.lineno
    if isinstance(e, SyntaxError) and e.filename == "solution.py":
        ln = e.lineno
    if isinstance(e, _TLE):
        return {"type": "TLE", "msg": "Time Limit Exceeded: your code ran more than %s steps, which is probably an endless loop. Line %s was running when it was stopped." % (format(_LIM, ","), e.args[0]), "line": e.args[0]}
    t = type(e).__name__
    msg = "%s: %s" % (t, e)
    if isinstance(e, RecursionError):
        msg = "RecursionError: the function kept calling itself forever. Check your base case (the 'stop' condition)."
    return {"type": t, "msg": msg + ("  (line %s)" % ln if ln else ""), "line": ln}
def _traced(fn):
    _n[0] = 0
    sys.settrace(_call)
    try:
        return fn()
    finally:
        sys.settrace(None)
def _run(job_json):
    job = json.loads(job_json)
    global _LIM
    _LIM = job.get("limit", 2000000)
    out = _Cap()
    res = {"tests": [], "err": None, "out": ""}
    g = {"__name__": "__main__"}
    old = sys.stdout
    sys.stdout = out
    try:
        try:
            if job.get("pre"):
                exec(compile(job["pre"], "<helpers>", "exec"), g)
            code = compile(job["src"], "solution.py", "exec")
            _traced(lambda: exec(code, g))
        except BaseException as e:
            res["err"] = _einfo(e)
            return json.dumps(res)
        res["out"] = out.getvalue()
        if job.get("setup"):
            exec(compile(job["setup"], "<tests>", "exec"), g)
        nf = eval(job["norm"], g) if job.get("norm") else None
        for t in job.get("tests", []):
            pos = out.tell()
            r = {"call": t[0], "label": t[2] if len(t) > 2 else None}
            try:
                exp = eval(t[1], g)
                r["exp"] = repr(exp)
                got = _traced(lambda: eval(compile(t[0], "<tests>", "eval"), g))
                r["got"] = repr(got)
                try:
                    r["ok"] = bool(_eq(nf(got), nf(exp)) if nf else _eq(got, exp))
                except Exception:
                    r["ok"] = False
            except BaseException as e:
                r["ok"] = False
                r["err"] = _einfo(e)
            r["out"] = out.getvalue()[pos:]
            res["tests"].append(r)
            if r.get("err") and (r["err"]["type"] == "TLE" or "Output limit" in r["err"]["msg"]):
                break
    finally:
        sys.stdout = old
        sys.settrace(None)
    return json.dumps(res)
`;
const PRE={ll:R`class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
    def __repr__(self):
        return f"ListNode({self.val})"
def build(vals):
    dummy = ListNode()
    cur = dummy
    for v in vals:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next
def to_list(node, limit=10000):
    out = []
    while node is not None and len(out) < limit:
        out.append(node.val)
        node = node.next
    return out
def build_cycle(vals, pos):
    head = build(vals)
    if pos < 0 or head is None:
        return head
    node, i, target, tail = head, 0, None, None
    while node is not None:
        if i == pos:
            target = node
        tail = node
        node = node.next
        i += 1
    tail.next = target
    return head
`,tree:R`from collections import deque as _dq
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
    def __repr__(self):
        return f"TreeNode({self.val})"
def build_tree(vals):
    if not vals or vals[0] is None:
        return None
    root = TreeNode(vals[0])
    q = _dq([root])
    i = 1
    while q and i < len(vals):
        node = q.popleft()
        if i < len(vals) and vals[i] is not None:
            node.left = TreeNode(vals[i])
            q.append(node.left)
        i += 1
        if i < len(vals) and vals[i] is not None:
            node.right = TreeNode(vals[i])
            q.append(node.right)
        i += 1
    return root
def tree_to_list(root):
    if root is None:
        return []
    out, q = [], _dq([root])
    while q:
        node = q.popleft()
        if node is None:
            out.append(None)
        else:
            out.append(node.val)
            q.append(node.left)
            q.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out
def find(root, val):
    if root is None:
        return None
    if root.val == val:
        return root
    return find(root.left, val) or find(root.right, val)
`};
function pyWorkerMain(URL_,H_,LOCAL_){
  importScripts(URL_+"pyodide.js");
  // Bundled copy: the standard library is stored as stdlib.json ({path: source}) because
  // artifacts don't serve archives. Rebuild python_stdlib.zip in memory (stored, no compression).
  const stdlibZip=async()=>{
    const files=Object.entries(await (await fetch(URL_+"stdlib.json")).json());
    const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}
    const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
    const en=new TextEncoder(),body=[],dir=[];let off=0;
    for(const[name,text]of files){
      const nb=en.encode(name),data=en.encode(text),c=crc(data),h=new DataView(new ArrayBuffer(30)),e=new DataView(new ArrayBuffer(46));
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nb.length,true);
      e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(14,0x21,true);e.setUint32(16,c,true);e.setUint32(20,data.length,true);e.setUint32(24,data.length,true);e.setUint16(28,nb.length,true);e.setUint32(42,off,true);
      body.push(new Uint8Array(h.buffer),nb,data);dir.push(new Uint8Array(e.buffer),nb);off+=30+nb.length+data.length;
    }
    const size=dir.reduce((a,b)=>a+b.length,0),end=new DataView(new ArrayBuffer(22));
    end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,size,true);end.setUint32(16,off,true);
    return URL.createObjectURL(new Blob([...body,...dir,new Uint8Array(end.buffer)],{type:"application/zip"}));
  };
  let py=null;
  (LOCAL_?stdlibZip().then(z=>loadPyodide({indexURL:URL_,stdLibURL:z})):loadPyodide({indexURL:URL_}))
    .then(p=>{py=p;py.runPython(H_);postMessage({ready:true})},e=>postMessage({loadFail:String(e)}));
  let sq=false;
  onmessage=async e=>{const d=e.data;try{if(!sq&&/\bsqlite3\b/.test(d.job)){if(LOCAL_){const so=new Uint8Array(await(await fetch(URL_+"_sqlite3.wasm")).arrayBuffer());py.FS.writeFile(py.runPython("import sysconfig; sysconfig.get_paths()['purelib']")+"/_sqlite3.so",so)}else await py.loadPackage("sqlite3");sq=true}py.globals.set("_job",d.job);postMessage({id:d.id,r:py.runPython("_run(_job)")})}catch(err){postMessage({id:d.id,fail:String(err)})}};
}
let W=null,Wready=null,pyIsReady=false,seq=0;
// Inside the Claude artifact, a page may only fetch its own files, so Python's runtime is
// published with it under vendor/pyodide/ (python3 tools/fetch_pyodide.py). Everywhere else it
// comes from the CDN, which the service worker caches for offline use.
let PYBASE=null;
async function pyBase(){
  if(PYBASE)return PYBASE;
  if(window.claude&&typeof window.claude.use==="function")try{const local=new URL("vendor/pyodide/",location.href).href;const r=await fetch(local+"pyodide.js",{method:"HEAD",cache:"no-store"});if(r.ok)return PYBASE=local}catch(e){}
  return PYBASE=PYURL;
}
function bootPy(){
  if(Wready)return Wready;
  Wready=pyBase().then(startPy);
  Wready.catch(()=>{W=null;Wready=null;pyIsReady=false});
  return Wready;
}
function startPy(base){
  const src="("+pyWorkerMain.toString()+")("+JSON.stringify(base)+","+JSON.stringify(H)+","+(base!==PYURL)+")";
  const w=new Worker(URL.createObjectURL(new Blob([src],{type:"text/javascript"})));
  W=w;
  const ready=new Promise((res,rej)=>{
    w._rej=rej;
    w.onmessage=e=>{const d=e.data;if(d.ready){pyIsReady=true;res(w)}else if(d.loadFail)rej(new Error("Python failed to load: "+d.loadFail));else if(w._cb)w._cb(d)};
    w.onerror=e=>{e.preventDefault&&e.preventDefault();const er=new Error(e.message||"Python worker crashed");rej(er);if(w._cbErr)w._cbErr(er)};
  });
  ready.catch(()=>{if(W===w){try{w.terminate()}catch(e){}W=null;Wready=null;pyIsReady=false}});
  return ready;
}
function killPy(){if(W){try{W._rej&&W._rej(new Error("stopped"))}catch(e){}try{W.terminate()}catch(e){}}W=null;Wready=null;pyIsReady=false}
class Stopped extends Error{}
class HardTimeout extends Error{}
let ACTIVE=null; // {stop()}
function runPy(job,onStatus){
  return new Promise((resolve,reject)=>{
    let finished=false,timer=null;
    const fin=(f,v)=>{if(finished)return;finished=true;clearTimeout(timer);ACTIVE=null;f(v)};
    ACTIVE={stop(){if(pyIsReady&&W&&W._cb)killPy();fin(reject,new Stopped("Stopped"))}};
    if(!pyIsReady&&onStatus)onStatus("Loading Python in your browser (first run only, about 5–15 s)…");
    bootPy().then(w=>{
      if(finished)return;
      if(onStatus)onStatus("Running…");
      const id=++seq;
      w._cb=d=>{if(d.id!==id)return;w._cb=null;w._cbErr=null;if(d.fail){killPy();fin(reject,new Error(d.fail))}else fin(resolve,JSON.parse(d.r))};
      w._cbErr=er=>{w._cb=null;killPy();fin(reject,er)};
      timer=setTimeout(()=>{killPy();fin(reject,new HardTimeout("hard"))},PY_HARD_MS);
      w.postMessage({id,job:JSON.stringify(Object.assign({limit:STEP_LIMIT},job))});
    },err=>fin(reject,err));
  });
}
// ============ JS RUNNER (fresh worker per run, time-limited) ============
function jsWorkerMain(){
  const canon=v=>{if(Array.isArray(v))return v.map(canon);if(v&&typeof v==="object"&&!(v instanceof Date)){if(v instanceof Map)return{__map:[...v.entries()].map(canon)};if(v instanceof Set)return{__set:[...v].map(canon)};const o={};for(const k of Object.keys(v).sort())o[k]=canon(v[k]);return o}return v};
  const fmt=v=>{if(v===undefined)return"undefined";if(typeof v==="function")return"[Function "+(v.name||"anonymous")+"]";if(typeof v==="number"&&!isFinite(v))return String(v);if(v instanceof Map)return"Map "+JSON.stringify([...v.entries()]);if(v instanceof Set)return"Set "+JSON.stringify([...v]);try{const s=JSON.stringify(v);return s===undefined?String(v):s}catch(e){return String(v)}};
  const einfo=err=>{const st=String(err&&err.stack||"");const m=st.match(/<anonymous>:(\d+):(\d+)/);const ln=m?+m[1]-2:null;const name=err&&err.name||"Error";return{type:name,msg:name+": "+(err&&err.message||String(err))+(ln&&ln>0?"  (line "+ln+")":""),line:ln}};
  onmessage=e=>{
    const d=e.data,res={tests:[],err:null,out:""};let buf="";
    const log=(...a)=>{buf+=a.map(x=>typeof x==="string"?x:fmt(x)).join(" ")+"\n";if(buf.length>20000){buf=buf.slice(0,20000);throw new Error("Output limit reached: more than 20,000 characters logged (console.log inside an endless loop?)")}};
    const con={log,error:log,warn:log,info:log};
    let ev;
    try{ev=new Function("console",d.src+"\n;"+(d.setup||"")+"\n;return (__c)=>eval(__c)")(con)}
    catch(err){res.err=einfo(err);res.out=buf;postMessage(res);return}
    res.out=buf;
    const nf=d.norm?ev("("+d.norm+")"):null;
    for(const t of d.tests){const pos=buf.length,r={call:t[0],label:t[2]||null};
      try{const exp=ev("("+t[1]+")");r.exp=fmt(exp);const got=ev(t[0]);r.got=fmt(got);
        const a=nf?nf(got):got,b=nf?nf(exp):exp;r.ok=JSON.stringify(canon(a))===JSON.stringify(canon(b))&&fmt(a)!=="undefined"===(fmt(b)!=="undefined")}
      catch(err){r.ok=false;r.err=einfo(err)}
      r.out=buf.slice(pos);res.tests.push(r)}
    postMessage(res);
  };
}
const JSWURL=URL.createObjectURL(new Blob(["("+jsWorkerMain.toString()+")()"],{type:"text/javascript"}));
function runJS(job){
  return new Promise((resolve,reject)=>{
    const w=new Worker(JSWURL);let finished=false;
    const fin=(f,v)=>{if(finished)return;finished=true;clearTimeout(t);ACTIVE=null;try{w.terminate()}catch(e){}f(v)};
    const t=setTimeout(()=>fin(reject,new HardTimeout("js")),JS_MS);
    ACTIVE={stop(){fin(reject,new Stopped("Stopped"))}};
    w.onmessage=e=>fin(resolve,e.data);
    w.onerror=e=>{e.preventDefault();fin(resolve,{tests:[],err:{type:"SyntaxError",msg:String(e.message||"Syntax error")},out:""})};
    w.postMessage(job);
  });
}
function stopActive(){if(ACTIVE)ACTIVE.stop()}

// ============ friendly error hints ============
function friendly(msg){
  if(/^TLE|Time Limit/.test(msg))return"Look for a <code>while</code> loop whose condition never becomes false (did you forget <code>i += 1</code> or <code>l += 1</code>?), or a binary search that sets <code>lo = mid</code> instead of <code>mid + 1</code>.";
  if(/Output limit/.test(msg))return"You're printing inside a loop that never ends. Remove the print or fix the loop condition.";
  if(/RecursionError|Maximum call stack/.test(msg))return"Every recursive function needs a base case that returns without calling itself, and each call must move towards it.";
  if(/IndentationError|TabError/.test(msg))return"Indentation problem: every line inside a <code>def</code>/<code>if</code>/<code>for</code> needs the same 4-space indent.";
  if(/SyntaxError/.test(msg))return"Syntax error: look for a missing colon (<code>:</code>) after def/if/for/while, an unclosed bracket or quote, or <code>=</code> where you meant <code>==</code>.";
  if(/NameError|ReferenceError/.test(msg))return"A name is used before it's defined, or it's misspelled. Names are case-sensitive, and the function name must match the one in the starter code.";
  if(/IndexError/.test(msg))return"You read past the end of a list (off by one?) or popped an empty stack. Check <code>if stack:</code> before popping.";
  if(/KeyError/.test(msg))return"That key isn't in the dictionary. Use <code>d.get(k, 0)</code>, or check <code>k in d</code> first.";
  if(/AttributeError: 'NoneType'/.test(msg))return"You did <code>something.attr</code> where <code>something</code> is <code>None</code>, for example <code>node.next</code> when node is None. Check for None first.";
  if(/AttributeError/.test(msg))return"That object doesn't have that method or attribute. Check the spelling, and whether it's a list, dict or str.";
  if(/TypeError: 'NoneType'/.test(msg))return"Something is <code>None</code> where a value was expected. Did a function forget to <code>return</code>?";
  if(/TypeError/.test(msg))return"Wrong kind of value: for example adding a str to an int, calling with the wrong number of arguments, or forgetting <code>self</code> in a method.";
  if(/ZeroDivisionError/.test(msg))return"Division by zero. Handle the empty or zero case first.";
  if(/ValueError/.test(msg))return"A function got a value it can't use, such as <code>int('abc')</code>, or a <code>ValueError</code> your own code raised.";
  if(/UnboundLocalError/.test(msg))return"You assign to this variable inside the function, so Python treats it as local. Set it before you use it.";
  return"Read the last line of the error first. It says what went wrong and where.";
}
function errHTML(err){const tle=err.type==="TLE"||/Output limit/.test(err.msg);return`<div class="errbox ${tle?"tle":""}">${esc(err.msg)}</div><div class="fhint">${Ic("idea")} ${friendly(err.type==="TLE"?"TLE":err.msg)}</div>`}
function spinner(t){return`<div class="stline"><span class="spin"></span>${esc(t)}</div>`}

// ============ scratch editors (run without tests) ============
function scratch(d){
  const k=d.dataset.scratch,seed=d.dataset.seed,lang=d.dataset.lang||"py";
  const init=seed?C[seed]:(lang==="js"?"// write JavaScript here, then press Run\nconsole.log(\"hello\");\n":"# write Python here, then press Run\nprint(\"hello\")\n");
  d.innerHTML=`<div class="edh"></div><div class="acts"><button class="go" data-a="run">${Ic("play")} Run</button><button class="stop" data-a="stop" hidden>${Ic("stop")} Stop</button><button data-a="reset">${seed?"Restore original":"Clear"}</button><span class="small">Ctrl+' runs · <a href="#" data-keys>shortcuts</a></span></div><div class="out"></div>`;
  const out=$(".out",d),bRun=$('[data-a="run"]',d),bStop=$('[data-a="stop"]',d);
  const go=async()=>{
    if(ACTIVE)return;
    bRun.disabled=true;bStop.hidden=false;out.innerHTML=`<div class="con">${spinner("Running…")}</div>`;
    const st=t=>{out.innerHTML=`<div class="con">${spinner(t)}</div>`};
    const t0=performance.now();
    try{
      const r=lang==="js"?await runJS({src:ed.get(),tests:[]}):await runPy({src:ed.get(),tests:[]},st);
      const ms=Math.round(performance.now()-t0);
      out.innerHTML=`<div class="con"><div class="small">${r.err?"Stopped with an error":"Finished"} · ${ms} ms</div>${r.out?`<pre>${esc(r.out)}</pre>`:r.err?"":`<div class="small">(no output: use ${lang==="js"?"console.log":"print"}() to see values)</div>`}${r.err?errHTML(r.err):""}</div>`;
    }catch(e){out.innerHTML=`<div class="con">${runFail(e)}</div>`}
    finally{bRun.disabled=false;bStop.hidden=true}
  };
  const ed=mkEditor($(".edh",d),{code:store.get("code:"+k,init),lang,key:k,onRun:go});
  bRun.addEventListener("click",go);
  bStop.addEventListener("click",stopActive);
  $('[data-a="reset"]',d).addEventListener("click",()=>{ed.set(seed?C[seed]:"");out.innerHTML=""});
}
// A lesson's exercise (fill the blanks / fix the bug), checked by its tests right inside the lesson.
function mountExercise(box,p,onDone){
  if(!box)return;const lang=isJS(p)?"js":"py";
  box.innerHTML=`${p.kind?`<div class="kindtip k-${p.kind}">${KTIP[p.kind]||""}</div>`:""}<div class="exq"><b>${esc(p.t)}</b>${p.p}</div>${exampleHTML(p)}${helpersHTML(p)}<div class="edh"></div><div class="acts"><button class="go" data-a="chk">${Ic("check")} Check</button><button class="stop" data-a="stop" hidden>${Ic("stop")} Stop</button><button data-a="reset">${Ic("reset")} Start over</button><span class="small exst">${solved[p.id]?Ic("done")+" Done":`${p.T.length} tests`} · <a href="#solve-${p.id}">open full screen</a></span></div><div class="out"></div>`;
  const out=$(".out",box),b=$('[data-a="chk"]',box),bStop=$('[data-a="stop"]',box);
  const go=async()=>{
    if(ACTIVE)return;b.disabled=true;bStop.hidden=false;out.innerHTML=spinner("Checking…");const t0=performance.now();
    try{const r=lang==="js"?await runJS({src:ed.get(),tests:p.T,setup:p.setup||"",norm:p.norm||""}):await runPy({src:ed.get(),tests:p.T,norm:p.norm||"",setup:p.setup||"",pre:p.pre?PRE[p.pre]:""},t=>{out.innerHTML=spinner(t)});
      out.innerHTML=resultHTML(r,true,Math.round(performance.now()-t0),p.T.length);wireCases(out);
      if(!r.err&&r.tests.length===p.T.length&&r.tests.every(t=>t.ok)){if(!solved[p.id]){solved[p.id]=true;store.set("solved",solved);logActivity("s");drawHeader()}
        $(".exst",box).innerHTML=Ic("done")+" Done";if(p.why)out.insertAdjacentHTML("beforeend",`<div class="call tip"><b>Why it works:</b> ${p.why}</div>`);
        out.insertAdjacentHTML("beforeend",`<details class="exsol"><summary>${Ic("done")} Show the reference solution</summary><pre class="solcode"></pre></details>`);codeBlock($(".exsol .solcode",out),p.sol||"",lang);if(onDone)onDone()}}
    catch(e){out.innerHTML=runFail(e)}finally{b.disabled=false;bStop.hidden=true}};
  const ed=mkEditor($(".edh",box),{code:store.get("code:"+p.id,starter(p)),lang,key:p.id,onRun:go,onSubmit:go});
  b.addEventListener("click",go);bStop.addEventListener("click",stopActive);
  $('[data-a="reset"]',box).addEventListener("click",()=>{if(!SET.confirmReset||ed.get()===starter(p)||confirm("Start over? Your code here will be replaced."))ed.set(starter(p))});
}
function runFail(e){
  if(e instanceof Stopped)return`<div class="verdict mute">${Ic("stop")} Stopped</div><p class="small">You stopped the run. The next run starts fresh.</p>`;
  if(e instanceof HardTimeout)return`<div class="verdict warn">Time Limit Exceeded</div>${errHTML({type:"TLE",msg:"Your code ran for more than "+(e.message==="js"?JS_MS:PY_HARD_MS)/1000+" seconds and was stopped. This is usually an endless loop, or one huge calculation."})}`;
  return`<div class="verdict bad">Could not run</div><div class="errbox">${esc(e.message||e)}</div><p class="small">If Python didn't load, check your internet connection and press Run again. As a backup, use the online Python linked on the Resources page.</p>`;
}

// ============ quizzes ============
const qs=store.get("quiz",{});
function mountQuiz(d){const id=d.dataset.quiz,Q=QZ[id];if(!Q)return;
  d.innerHTML=Q.map((q,i)=>`<div class="q" data-q="${id}-${i}"><p>${i+1}. ${q.html?q.q:esc(q.q)}</p>${q.c?`<pre class="qcode"><code>${hl(q.c,q.lang||"py")}</code></pre>`:""}<div class="opts">${q.o.map((o,j)=>`<button data-opt="${j}">${esc(o)}</button>`).join("")}</div><div class="why" hidden></div></div>`).join("")+`<div class="sc" id="sc-${id}"></div>`;
  Q.forEach((q,i)=>{const prev=qs[id+"-"+i];if(prev!=null)qmark(d,id,i,prev)});qscore(id);
  d.addEventListener("click",e=>{if(e.target.closest("[data-qreset]")){Q.forEach((q,i)=>delete qs[id+"-"+i]);store.set("quiz",qs);mountQuiz(d);return}const b=e.target.closest("button[data-opt]");if(!b)return;const qd=b.closest(".q"),i=+qd.dataset.q.split("-").pop();if(qs[id+"-"+i]!=null)return;qs[id+"-"+i]=+b.dataset.opt;store.set("quiz",qs);qmark(d,id,i,+b.dataset.opt);qscore(id)});
}
function qmark(d,id,i,j){const q=QZ[id][i],qd=$(`[data-q="${id}-${i}"]`,d);$$("button",qd).forEach((b,k)=>{b.classList.toggle("right",k===q.a);b.classList.toggle("wrong",k===j&&j!==q.a);b.disabled=true});const w=$(".why",qd);w.hidden=false;w.innerHTML=(j===q.a?Ic("done")+" Correct. ":Ic("wrong")+" Not quite. ")+esc(q.w)}
function qscore(id){const Q=QZ[id],a=Q.filter((q,i)=>qs[id+"-"+i]!=null),c=Q.filter((q,i)=>qs[id+"-"+i]===q.a).length;$("#sc-"+id).innerHTML=a.length?`Score: ${c} / ${Q.length}${a.length===Q.length&&c<Q.length-1?". Re-read the explanations for the ones you missed.":""} <button type="button" class="small" data-qreset>${Ic("reset")} Reset answers</button>`:""}

// ============ progress ============
function topicStats(tp){const ps=PB.filter(p=>p.tp===tp);return{n:ps.length,s:ps.filter(p=>solved[p.id]).length}}
function prStats(pr){const ps=PB.filter(p=>p.pr===pr);return{n:ps.length,s:ps.filter(p=>solved[p.id]).length}}
function pbar(s,n){return`<div class="pbar" title="${s}/${n}"><span style="width:${n?Math.round(s/n*100):0}%"></span></div>`}
function drawHeader(){const n=PB.filter(p=>solved[p.id]).length;$("#hc-solved").innerHTML=`${Ic("done")} ${n} / ${PB.length} solved`;if(curView)drawNav(curView)}

// ============ navigation & routing ============
const VIEWS=[["course","The course"],["home","Today's plan"],["atlas","Tech map"],["drill","Question drill"],["tracker","Tracker"],["coach","AI coach"],["trends","Tech & AI trends"],["roadmap","DSA roadmap"],["python","Python basics"],["method","Solve method"],["topics","DSA topics"],["arena","Practice arena"],["oop","OOP"],["patterns","Design patterns"],["lld","LLD recipe"],["designs","LLD designs"],["behav","Behavioural"],["mock","Mock interview"],["cheat","Cheat sheet"],["res","Resources"]];
const ALIAS={plan:"home",hash:"t-arrays",two:"t-two",stack:"t-stack",run:"t-window",parking:"d-parking",library:"d-library",practice:"designs"};
const ORDER=["python","method","t-warm","t-arrays","t-strings","t-two","t-stack","t-practical","t-oopcode","oop","patterns","lld","designs","t-window","t-sort","t-ll","t-tree","t-bsearch","t-heap","t-graph","t-dp","t-back","t-greedy","t-matrix","t-math","t-advanced","behav","mock","cheat","res"];
function viewName(id){const v=VIEWS.find(v=>v[0]===id);if(v)return v[1];if(id.startsWith("dom-")&&DI[id.slice(4)])return DI[id.slice(4)].n;if(id.startsWith("c-")&&CI[id.slice(2).split("/")[0]])return CI[id.slice(2).split("/")[0]].n;if(id.startsWith("ch-")){const ch=courseChapters().find(x=>x.no===+id.slice(3));if(ch)return ch.ch.n}if(id.startsWith("t-")&&TP[id.slice(2)])return TP[id.slice(2)].n;const d=DES.find(d=>"d-"+d.id===id);return d?d.t:id}
const NAVPR={};
function navOf(id){if(id.startsWith("c-")){const L=lessonInfo(id.slice(2).split("/")[0]);if(L)return"ch-"+L.ch.no}if(id.startsWith("c-")&&CI[id.slice(2).split("/")[0]])return"dom-"+CI[id.slice(2).split("/")[0]].d;if(id.startsWith("t-"))return"topics";if(id.startsWith("d-"))return"designs";if(id.startsWith("solve-"))return"arena";return id}
const SIDE=[["Learn",["course","@parts"]],["Practise",["arena","drill","mock","coach"]],["Progress",["tracker","home"]],["More",["@more"]]];
// Extra pages, kept for reference: everything in them is also taught in the course.
const MOREPAGES=["atlas","trends","cheat","res","roadmap","python","method","topics","oop","patterns","lld","designs","behav"];
// one set of line icons for the menu (24 × 24, drawn with the text colour)
const nic=k=>Ic(ICONS[k]?k:"cheat","nic");
// The menu is a big list. On phones it's usually closed, so it's redrawn when the phone has a free moment
// (or just before it opens), never in the middle of a page change.
let navWait=0;
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:900}):f=>setTimeout(f,300);
function navSoon(){
  if(!DRAWER.narrow()||DRAWER.which()==="side"){drawNavNow();return}
  if(navWait)return;const me=navWait=Math.random();idle(()=>{if(navWait===me)drawNavNow()});
}
function drawNavNow(){navWait=0;drawNav(curView);const a=$("#nav a.sl.on")||$("#nav a.on");if(a)a.scrollIntoView({block:"nearest"})}
function drawNav(cur){
  const act=cur&&cur.startsWith("solve-")?"arena":navOf(cur||""),curL=cur&&cur.startsWith("c-")?cur.slice(2).split("/")[0]:null;
  const tot=PB.length,sv=PB.filter(p=>solved[p.id]).length;
  const all=courseLessons(),M=progMap(all.map(l=>l.c)),ld=all.filter(l=>M.get(l.c.id).s>=2).length,cf=avgF(all.map(l=>l.c),M);
  const nx=all.find(l=>M.get(l.c.id).s<2),due=dueQs().length,stk=streak();
  const si=(id,label,extra,cls="")=>`<a class="si ${cls} ${id===act?"on":""}" href="#${id}"${id===act?' aria-current="page"':""}>${extra||""}${label}</a>`;
  const pip=(z,f)=>`<span class="pip s${z}" style="--f:${f.toFixed(2)}" aria-hidden="true"></span>`,row=(ic,t,ct)=>`${ic}<span class="nm">${t}</span>${ct?`<span class="ct">${ct}</span>`:""}`;
  // where you are in the course and what's next
  let h=`<div class="sbcard"><a class="sbtop" href="#course">${ringSVG(cf,20,"Course "+Math.round(cf*100)+"% done")}<b>Your progress</b><span class="ct">${Math.round(cf*100)}%</span></a>
  <div class="sbst">${ld} of ${all.length} lessons · ${sv} solved${stk?` · ${Ic("fire")} ${stk}-day streak`:""}${due?` · <a href="#drill">${due} to review</a>`:""}</div>
  ${nx?`<a class="sbgo" href="#c-${nx.c.id}" title="${nx.num} ${esc(nx.c.n)}">${nic("play")}<span><span class="small">${ld||cf>0?"Continue":"Start here"}</span><b>${nx.num} ${esc(nx.c.n)}</b></span></a>`:`<span class="sbgo done">${Ic("party")} Course complete</span>`}</div>`;
  for(const [g,ids] of SIDE){
    const vis=ids.filter(id=>id[0]==="@"||SET["nav_"+id]!==false);if(!vis.length)continue;
    h+=`<div class="sgrp">${g}</div>`;
    for(const id of vis){
      if(id==="@parts"){
        for(const x of courseTree()){const open=x.ch.some(ch=>act==="ch-"+ch.no),pcs=x.ch.flatMap(ch=>ch.ls),pf=avgF(pcs,M);
          h+=`<details class="spart" ${open?"open":""}><summary title="${esc(x.p.n)}">${row(nic("chev"),esc(x.p.n),pf>=1?Ic("check"):pf>0?Math.round(pf*100)+"%":"")}</summary>`+x.ch.map(ch=>{
            const d=ch.ls.filter(c=>M.get(c.id).s>=2).length,f=avgF(ch.ls,M),here=act==="ch-"+ch.no,on=here&&!curL;
            let o=`<a class="si sub ${on?"on":here?"in":""}" href="#ch-${ch.no}" title="${esc(ch.ch.n)}"${on?' aria-current="page"':""}>${row(pip(d===ch.ls.length?2:f>0?1:0,f),`<span class="nno">${ch.no}</span>${esc(ch.ch.n)}`,d?d+"/"+ch.ls.length:"")}</a>`;
            if(here&&curL)o+=`<div class="slessons">`+ch.ls.map((c,i)=>{const z=M.get(c.id);return`<a class="sl ${c.id===curL?"on":""}" href="#c-${c.id}" title="${esc(c.n)}"${c.id===curL?' aria-current="page"':""}>${row(pip(z.s>=2?z.s:z.S.f>0?1:0,z.S.f),`<span class="nno">${ch.no}.${i+1}</span>${esc(c.n)}`)}</a>`}).join("")+`</div>`;
            return o}).join("")+`</details>`}
        continue}
      if(id==="@more"){const open=MOREPAGES.includes(act)||(act||"").startsWith("dom-");
        h+=`<details ${open?"open":""}><summary>${row(nic("chev"),"Reference pages")}</summary>`+MOREPAGES.filter(m=>SET["nav_"+m]!==false).map(m=>si(m,row(nic(m),esc(viewName(m))),"","sub")).join("")+`</details>`;continue}
      if(id==="@domains"){const open=SET.sub||(act||"").startsWith("dom-");
        h+=`<details ${open?"open":""}><summary>${DOMS.length} domains</summary>`+DOMS.map(d=>si("dom-"+d.id,`${Ic("d-"+d.id,"nic")}<span>${esc(d.n)}</span><span class="ct">${Math.round(domScore(d)*100)}%</span>`,"","sub")).join("")+`</details>`;continue}
      let ct="";
      if(id==="arena")ct=`<span class="ct">${sv}/${tot}</span>`;
      else if(id==="drill"&&due)ct=`<span class="ct badge">${due}</span>`;
      else if(id==="course")ct=`<span class="ct">${Math.round(cf*100)}%</span>`;
      else if(done[id])ct=`<span class="ct">${Ic("check")}</span>`;
      h+=si(id,row(nic(id),esc(viewName(id)))+ct,NAVPR[id]?`<i style="background:var(--p${NAVPR[id]})"></i>`:"");
      if(id==="topics"){const open=SET.sub||TOPICS.some(t=>"t-"+t.id===act);
        h+=`<details ${open?"open":""}><summary>${TOPICS.length} topics</summary>`+TOPICS.map(t=>{const s=topicStats(t.id);return si("t-"+t.id,esc(t.n)+`<span class="ct">${s.s}/${s.n}</span>`,`<i style="background:var(--p${t.pr})"></i>`,"sub")}).join("")+`</details>`}
      if(id==="designs"){const open=SET.sub||DES.some(d=>"d-"+d.id===act);
        h+=`<details ${open?"open":""}><summary>${DES.length} designs</summary>`+DES.map(d=>si("d-"+d.id,esc(d.t)+(done["d-"+d.id]?`<span class="ct">${Ic("check")}</span>`:""),`<i style="background:var(--p${d.pr})"></i>`,"sub")).join("")+`</details>`}
    }
  }
  h+=`<div class="sfoot"><button type="button" class="si" data-open-settings>${row(nic("set"),"Settings")}</button></div>`;
  const side=$("#side"),top=side.scrollTop;$("#nav").innerHTML=h;side.scrollTop=top;
}
// Code editors and problem tables are built when their page is first shown, not at launch.
function mountShown(sec){
  $$("[data-plist]",sec).forEach(d=>{if(d._draw&&!d.firstChild)d._draw()});
  if(sec.id!=="concept")$$("[data-scratch]:not([data-lazy])",sec).forEach(d=>{if(!d.firstChild)scratch(d)});
}
let curView=null;
const XROUTES=[];
function route(){
  let id=decodeURIComponent(location.hash.slice(1));if(ALIAS[id])id=ALIAS[id];
  if(id==="arena")PCTX="arena";else if(/^(c-|ch-|course$|home$|dom-)/.test(id))PCTX="lesson";
  const xr=XROUTES.find(r=>id.startsWith(r.pre)&&r.ok(id.slice(r.pre.length)));
  if(xr){xr.open(id.slice(xr.pre.length))}
  else if(id.startsWith("solve-")&&PBI[id.slice(6)]){openSolve(id.slice(6))}
  else if(!document.getElementById(id)||!document.getElementById(id).classList.contains("view")||id==="domain"||id==="concept"||id==="solve")id="course";
  const secId=xr?xr.sec:id.startsWith("solve-")?"solve":id;
  $$(".view").forEach(v=>v.classList.toggle("on",v.id===secId));
  const sec=document.getElementById(secId);if(sec&&sec._onShow)sec._onShow();
  curView=id;DRAWER.close();navSoon();document.body.classList.toggle("on-solve",id.startsWith("solve-"));if(sec)mountShown(sec);setTimeout(drawToc,60);
  if(!(xr&&id.includes("/")))window.scrollTo(0,0);
  histNote(id);
}
// Tapping a link inside an open panel: let the panel finish closing, then build the page. Doing both at once
// makes the panel stutter, as building a lesson keeps the phone busy.
let routeT=0;
addEventListener("hashchange",()=>{clearTimeout(routeT);
  if(DRAWER.which()&&smooth()){DRAWER.close();routeT=setTimeout(route,210)}else route()});
// ============ drawers: the menu on the left, the page's contents on the right ============
// Phones and the Android app: swipe right (or ☰) for the menu, swipe left (or the contents button) for
// the page's contents. Both open below the top bar, which stays usable. Back closes them.
// Wide screens keep the menu as a column.
const DRAWER={
  narrow:()=>matchMedia("(max-width:1000px)").matches,
  peek:false,   // opened by the mouse at the screen's edge: no dimming, no focus change, closes when the mouse leaves
  open(w,swiped,peek){if(w==="side"&&!this.narrow()&&!(peek&&!SET.sb))return;
    this.peek=!!peek;document.body.classList.toggle("edge-peek",!!peek);const was=this.which();if(w==="side"&&navWait)drawNavNow();
    document.body.classList.toggle("sb-open",w==="side");document.body.classList.toggle("toc-open",w==="toc");this.sync();
    if(w==="toc"){const t=$("#toc");tocSpy();const on=$("#toc .tocl.on");if(on)t.scrollTop=Math.max(0,on.offsetTop+on.offsetParent.offsetTop-t.clientHeight/2);t.classList.remove("tocin");if(!swiped){void t.offsetWidth;t.classList.add("tocin")}setTimeout(tocSpy,30)}   // after a swipe the entries are already on screen: don't fade them in again
    if(peek)return;
    if(was!==w)haptic("press");
    const f=w==="toc"?$("#toc .tocl.on")||$("#toc-x"):null;if(f)setTimeout(()=>f.focus({preventScroll:true}),60)},
  close(){const was=this.which();this.peek=false;document.body.classList.remove("sb-open","toc-open","edge-peek");this.sync();return was},
  which(){return document.body.classList.contains("sb-open")?"side":document.body.classList.contains("toc-open")?"toc":null},
  sync(){const w=this.which();$("#sb-toggle").setAttribute("aria-expanded",w==="side");$("#toc-btn").setAttribute("aria-expanded",w==="toc")}
};
// ---------- haptics: a light buzz for ticks, finishing and scrubbing (phones only, Settings can turn it off) ----------
// In the Android app the phone's own touch feedback is used (it follows the phone's settings);
// on the website, Android browsers vibrate briefly; elsewhere nothing happens.
const HAP={tick:[5],press:[10],success:[14,50,22],celebrate:[18,60,18,60,36],warn:[26,40,26]};
function haptic(k){
  if(typeof SET!=="undefined"&&SET.haptic===false)return;
  try{
    if(INAPP&&window.TICApp&&TICApp.haptic){TICApp.haptic(k);return}
    if(navigator.vibrate&&matchMedia("(pointer: coarse)").matches)navigator.vibrate(HAP[k]||8);
  }catch(e){}
}
// Contents of the page: its headings (on a lesson, grouped under the 4 steps, with ✓ on finished ones)
const smooth=()=>document.documentElement.dataset.anim!=="off"&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
// how much of the top of the window is covered by sticky bars (top bar, lesson bar)
function stickyOffset(){const bar=document.querySelector(".view.on .lbar");return $("header.top").offsetHeight+(bar?bar.offsetHeight:0)+12}
function jumpTo(t){
  if(!t)return;if(typeof mountLater==="function")mountLater();const y=t.getBoundingClientRect().top+scrollY-stickyOffset();
  // far away: snap to one screen short of it, then glide the rest (a long smooth scroll feels slow)
  const far=innerHeight*1.5;if(smooth()&&Math.abs(y-scrollY)>far)window.scrollTo({top:Math.max(0,y+(y>scrollY?-1:1)*innerHeight*.8),behavior:"auto"});
  window.scrollTo({top:Math.max(0,y),behavior:smooth()?"smooth":"auto"});
  t.classList.remove("tocflash");void t.offsetWidth;t.classList.add("tocflash");setTimeout(()=>t.classList.remove("tocflash"),1300);
}
// ---------- the contents as a column ----------
// From 1100 px the contents can be pinned: they become a column at the right and the page makes room for it.
// Wide screens start pinned, as there is empty space beside the text anyway. Remembered on this device only
// (never synced: a laptop and a big monitor want different things).
const PIN={
  can:()=>innerWidth>=1100,
  pref(){try{const v=localStorage.getItem("tic-device:pin");return v==null?null:v==="1"}catch(e){return null}},
  want(){if(!this.can())return false;const p=this.pref();return p==null?innerWidth>=1360:p},
  on:()=>document.body.classList.contains("toc-pinned"),
  draw(){const on=this.want()&&!$("#toc-btn").hidden,was=this.on();document.body.classList.toggle("toc-pinned",on);if(on&&DRAWER.which()==="toc")DRAWER.close();
    const b=$("#toc .tocpin");if(b){b.innerHTML=Ic(on?"unpin":"pin");b.title=on?"Unpin: hide the contents":"Pin: keep the contents open beside the page";b.setAttribute("aria-label",b.title);b.setAttribute("aria-pressed",on)}
    $("#toc-btn").setAttribute("aria-expanded",on||DRAWER.which()==="toc");if(on!==was)RAILON=null},
  set(on){
    try{localStorage.setItem("tic-device:pin",on?"1":"0")}catch(e){}
    const t=$("#toc");
    if(on)glide(t,"marginRight",true,()=>{this.draw();tocSpy()});
    else glide(t,"marginRight",false,()=>this.draw());
  }
};
// A side column opens or closes and the page follows, re-wrapping as it goes (a long lesson takes about 2 ms a frame),
// while the line you were reading stays where it is.
let GLIDE=null;
function glide(el,side,open,apply){   // apply: shows the column (run first) or hides it (run at the end)
  if(GLIDE)GLIDE.end();
  const html=document.documentElement,a=readingSpot(stickyOffset()),y=a?a.getBoundingClientRect().top:0;
  html.classList.add("gliding");
  if(open)apply();
  const W=el.offsetWidth,done=open?null:apply,MS=smooth()&&W?340:0;let raf=0;
  const put=k=>{el.style[side]=(-W*(1-k)).toFixed(1)+"px";if(a){const d=a.getBoundingClientRect().top-y;if(Math.abs(d)>.5)window.scrollBy({top:d,behavior:"instant"})}};
  const ease=t=>1-Math.pow(1-t,3.2);
  const G=GLIDE={end(){cancelAnimationFrame(raf);GLIDE=null;if(done)done();el.style[side]="";if(a){const d=a.getBoundingClientRect().top-y;if(Math.abs(d)>.5)window.scrollBy({top:d,behavior:"instant"})}html.classList.remove("gliding");movePill($("#toc .tocl.on"))}};
  if(!MS){G.end();return}
  put(open?0:1);const T0=performance.now();
  const step=now=>{if(GLIDE!==G)return;const t=Math.min(1,Math.max(0,(now-T0)/MS)),k=ease(t);put(open?k:1-k);if(t<1)raf=requestAnimationFrame(step);else G.end()};
  raf=requestAnimationFrame(step);
}
// what you're reading: the first block that starts below the bars, or the one that fills the screen
function readingSpot(off){
  if(scrollY<60)return null;const v=$(".view.on");if(!v)return null;let best=null;
  for(const x of v.querySelectorAll("p,li,h1,h2,h3,pre,tr,.mcq,.lrow,.pi,.call,.cm-line")){const t=x.getBoundingClientRect();if(!t.height)continue;if(t.top>=off&&t.top<innerHeight)return x;if(t.top<off&&t.bottom>off)best=x}
  return best;
}
let pinW=innerWidth;addEventListener("resize",()=>{if(innerWidth===pinW)return;pinW=innerWidth;if(!GLIDE)PIN.draw()});
let TOC=[];
function drawToc(){
  const v=$(".view.on"),list=$("#toc-list"),btn=$("#toc-btn");TOC=[];
  const none=()=>{btn.hidden=true;$("#toc-rail").hidden=true;list.innerHTML="";if(DRAWER.which()==="toc")DRAWER.close();PIN.draw();tocEdges()};
  if(!v||v.id==="solve")return none();
  const cid=v.id==="concept"&&curView&&curView.startsWith("c-")?curView.slice(2).split("/")[0]:null,c=cid&&CI[cid],S=c?lessonSteps(c):null,L=c&&lessonInfo(cid);
  let n=0;
  const hs=[...v.querySelectorAll("h1, h2, h3")].filter(x=>x.offsetParent!==null&&!x.closest("details:not([open]),.updcard,.donecard,dialog"));
  for(const x of hs){
    if(!x.id)x.id="toc-"+(++n)+"-"+(x.textContent||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,30);
    TOC.push({el:x,lv:x.tagName==="H1"?1:x.tagName==="H2"?2:3,sec:x.closest(".lsec")});
  }
  // a chapter's outline is its lessons
  const chap=v.id==="chapter"&&/^ch-/.test(curView||"")?courseChapters().find(x=>x.no===+curView.slice(3)):null,rows=chap?[...v.querySelectorAll(".lrow")]:[];
  if(chap){const h=TOC.filter(t=>t.lv===1);TOC=h.concat(rows.map((el,k)=>{el.id=el.id||"les-"+(k+1);return{el,lv:2,sec:null,c:chap.ls[k]}}))}
  if(TOC.length<(c||chap||v.id==="course"?3:6))return none();   // a short page has nothing to navigate: no panel, the page keeps the room
  const h1=TOC[0].lv===1?TOC.shift():null;
  const M=chap?progMap(chap.ls):v.id==="course"?progMap(courseLessons().map(l=>l.c)):null,all=M?[...M.values()]:[],F=all.length?all.reduce((a,x)=>a+x.S.f,0)/all.length:0,D=all.filter(x=>x.s>=2).length;
  const title=c?esc(c.n):chap?esc(chap.ch.n):h1?esc(h1.el.textContent.trim()):esc(viewName(curView||""));
  const done=S?S.st.filter(x=>x.ok).length:0;
  let h=`<div class="tochead">${S?ringSVG(S.f,20,"This lesson: "+Math.round(S.f*100)+"% done"):M?ringSVG(F,20,Math.round(F*100)+"% done"):""}<div><b>${title}</b>${S?`<span class="tocsub">${L?`Lesson ${L.num} · `:""}${done} of ${S.st.length} steps done</span>`:M?`<span class="tocsub">${chap?`Chapter ${chap.no} · `:""}${D} of ${all.length} lessons done</span>`:""}</div><button type="button" class="tocpin"></button></div><div class="tocbody"><span class="tocind" aria-hidden="true"></span>`;
  let i=0,open=false,last,st=null,up=0;   // up: the step took its first heading's place, so what follows moves out one level
  const txt=t=>t.c?t.c.n:t.el.textContent.trim().replace(/\s+/g," ").slice(0,90),A=(tgt,k,label,extra="",cls="")=>`<a class="tocl k${k} ${cls}" href="#${encodeURIComponent(curView||"")}" data-tgt="${tgt}" style="--i:${i++}"><span>${label}</span>${extra}</a>`;
  for(const t of TOC){
    t.k=S?t.lv-1:t.lv-2;   // depth: 0 is the outermost
    if(S&&t.sec!==last){
      last=t.sec;up=0;if(open)h+=`</div>`;open=true;
      st=t.sec&&S.st.find(y=>y.k===t.sec.id);h+=`<div class="tocgrp${st&&st.ok?" ok":""}" style="--i:${i}">`;
      if(st){   // the step's own line; a heading with the same name ("Practice") isn't listed twice
        const same=txt(t).toLowerCase()===st.n.toLowerCase(),chip=st.ok?`<span class="tocchip" aria-label="Done">${Ic("check")}</span>`:st.f>0?`<span class="tocchip">${Math.round(st.f*100)}%</span>`:"";
        h+=A(same?t.el.id:t.sec.id,0,esc(st.n),chip,"tocstep");if(same){t.k=0;up=1;continue}
      }
    }
    if(up)t.k=Math.max(1,t.k-1);
    if(S&&!st)t.k=Math.max(0,t.lv-2);   // outside the four steps: no step to sit under
    const pm=t.c?M.get(t.c.id):null,pt=!pm&&M&&t.el.closest(".cpart"),pf=pt?(x=>x?x.textContent:"")(pt.querySelector(".partprog b")):"";
    h+=A(t.el.id,Math.max(0,t.k),(t.c?`<i class="tno">${chap.no}.${chap.ls.indexOf(t.c)+1}</i>`:"")+esc(txt(t)),pm?pm.s>=2?`<span class="tocchip ok" aria-label="Done">${Ic("check")}</span>`:pm.S.f>0?`<span class="tocchip">${Math.round(pm.S.f*100)}%</span>`:"":pf&&pf!=="0%"?`<span class="tocchip">${pf}</span>`:"");
  }
  if(open)h+=`</div>`;
  // what comes after this page
  const ls=courseLessons(),me=c?ls.findIndex(l=>l.c.id===c.id):-1,nx=me>=0?ls[me+1]:chap?ls.find(l=>l.ch.no===chap.no&&M.get(l.c.id).s<2):v.id==="course"?ls.find(l=>M.get(l.c.id).s<2):null;
  h+=`</div>`+(nx?`<a class="tocnext" href="#c-${nx.c.id}"><span class="small">${c?"Next lesson":"Up next"}</span><b>${nx.num} ${esc(nx.c.n)}</b>${Ic("fwd")}</a>`:"");
  list.innerHTML=h;btn.hidden=false;
  // the rail: one dash per section at the page's right edge
  let rl=TOC;for(const k of[1,0])if(rl.length>34)rl=rl.filter(t=>t.k<=k);
  const rail=$("#toc-rail");rail.innerHTML=rl.map(t=>`<i class="k${Math.max(0,t.k)}" data-tgt="${t.el.id}"></i>`).join("");rail.hidden=false;RAILON=null;
  PIN.draw();tocSpy();tocEdges();
}
function tocEdges(){try{if(INAPP&&window.TICApp&&TICApp.setEdges)TICApp.setEdges(DRAWER.narrow(),!$("#toc-btn").hidden)}catch(e){}}
// the current heading: highlighted in the list, with one pill that slides to it
let RAILON=null,tocPin=null;   // tocPin: the section just jumped to stays marked until the reader scrolls
function tocSpy(){
  if(!TOC.length||!$("#toc-list").firstChild)return;
  const off=stickyOffset()+innerHeight*.12;let cur=TOC[0];for(const t of TOC){if(t.el.getBoundingClientRect().top<off)cur=t;else break}
  if(scrollY>40&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=TOC[TOC.length-1];
  if(tocPin)cur=TOC.find(t=>t.el.id===tocPin)||cur;
  if(RAILON!==cur){RAILON=cur;let on=null;for(const x of $("#toc-rail").children){x.classList.remove("on");const t=TOC.find(t=>t.el.id===x.dataset.tgt);if(t&&TOC.indexOf(t)<=TOC.indexOf(cur))on=x}if(on)on.classList.add("on")}
  if(SCRUB.on||(DRAWER.which()!=="toc"&&!PIN.on()))return;
  // above the first heading of a lesson you're in its first step
  const s0=$("#toc-list .tocstep"),top=s0&&cur===TOC[0]&&cur.el.getBoundingClientRect().top>=off&&tocPin!==cur.el.id,id=top?s0.dataset.tgt:cur.el.id;
  let on=null;
  $$("#toc-list .tocl").forEach(a=>{const y=a.dataset.tgt===id;a.classList.toggle("on",y);if(y){a.setAttribute("aria-current","location");on=a}else a.removeAttribute("aria-current")});
  movePill(on);
  if(on&&PIN.on()){const t=$("#toc"),a=on.getBoundingClientRect(),b=t.getBoundingClientRect();if(a.top<b.top+60||a.bottom>b.bottom-40)t.scrollTop+=a.top-b.top-b.height/2}
}
for(const ev of["wheel","touchmove","keydown"])addEventListener(ev,()=>{tocPin=null},{passive:true});
function movePill(a){
  const p=$("#toc .tocind");if(!p)return;if(!a){p.style.opacity=0;return}
  const body=$("#toc .tocbody"),r=a.getBoundingClientRect(),b=body.getBoundingClientRect();
  p.style.opacity=1;p.style.transform=`translate3d(0,${r.top-b.top+body.scrollTop}px,0)`;p.style.height=r.height+"px";
}
let tocRaf=0,railT=0;addEventListener("scroll",()=>{if(tocRaf||!TOC.length)return;tocRaf=requestAnimationFrame(()=>{tocRaf=0;tocSpy();
  // phones have no room for a permanent rail: it shows where you are while you scroll, then fades
  const r=$("#toc-rail");r.classList.add("live");clearTimeout(railT);railT=setTimeout(()=>r.classList.remove("live"),900)})},{passive:true});
$("#toc-rail").addEventListener("click",()=>{drawToc();DRAWER.open("toc")});
$("#toc-list").addEventListener("click",e=>{
  if(e.target.closest(".tocpin")){PIN.set(!PIN.on());return}
  const a=e.target.closest(".tocl");if(!a)return;e.preventDefault();
  if(SCRUB.done){SCRUB.done=false;return}
  const t=document.getElementById(a.dataset.tgt);movePill(a);haptic("tick");tocPin=a.dataset.tgt;
  if(DRAWER.peek||PIN.on()){jumpTo(t);tocSpy();return}   // opened by the mouse: it stays, to jump again
  setTimeout(()=>{DRAWER.close();setTimeout(()=>jumpTo(t),smooth()?140:0)},smooth()?90:0);
});
// ---------- scrub: press and hold in the contents, slide up or down, let go to jump ----------
// Each entry you pass gives a light tick; a bubble shows where you'll land; near the ends the list scrolls.
const SCRUB={on:false,done:false,t:0,a:null,x:0,y:0,raf:0};
(function scrub(){
  const toc=$("#toc"),bubble=document.createElement("div");bubble.className="scrubtip";bubble.setAttribute("aria-hidden","true");bubble.hidden=true;document.body.appendChild(bubble);
  const at=(x,y)=>{const el=document.elementFromPoint(Math.min(x,toc.getBoundingClientRect().right-20),y);return el&&el.closest("#toc .tocl")};
  const pick=a=>{if(!a||a===SCRUB.a)return;SCRUB.a=a;$$("#toc-list .tocl.scr").forEach(x=>x.classList.remove("scr"));a.classList.add("scr");movePill(a);haptic("tick");
    bubble.textContent=a.textContent;const r=a.getBoundingClientRect(),t=toc.getBoundingClientRect();bubble.style.left=Math.round(t.left+12)+"px";bubble.style.maxWidth=Math.round(t.width-24)+"px";bubble.style.transform=`translate3d(0,${Math.round(Math.max(t.top+8,r.top-56))}px,0)`};
  const autoScroll=()=>{if(!SCRUB.on)return;const r=toc.getBoundingClientRect(),edge=56;let d=0;
    if(SCRUB.y<r.top+edge)d=-Math.ceil((r.top+edge-SCRUB.y)/4);else if(SCRUB.y>r.bottom-edge)d=Math.ceil((SCRUB.y-(r.bottom-edge))/4);
    if(d){toc.scrollTop+=d;pick(at(SCRUB.x,SCRUB.y))}SCRUB.raf=requestAnimationFrame(autoScroll)};
  const stop=()=>{clearTimeout(SCRUB.t);if(!SCRUB.on)return;SCRUB.on=false;cancelAnimationFrame(SCRUB.raf);toc.classList.remove("scrubbing");bubble.hidden=true;$$("#toc-list .tocl.scr").forEach(x=>x.classList.remove("scr"))};
  toc.addEventListener("touchstart",e=>{
    const a=e.target.closest(".tocl");if(!a||e.touches.length!==1)return;const t=e.touches[0];
    SCRUB.x=t.clientX;SCRUB.y=t.clientY;SCRUB.a=null;SCRUB.done=false;
    SCRUB.t=setTimeout(()=>{SCRUB.on=true;toc.classList.add("scrubbing");bubble.hidden=false;haptic("press");pick(a);SCRUB.raf=requestAnimationFrame(autoScroll)},280);
  },{passive:true});
  toc.addEventListener("touchmove",e=>{
    const t=e.touches[0];
    if(!SCRUB.on){if(Math.hypot(t.clientX-SCRUB.x,t.clientY-SCRUB.y)>8)clearTimeout(SCRUB.t);return}
    e.preventDefault();SCRUB.x=t.clientX;SCRUB.y=t.clientY;
    if(t.clientX<toc.getBoundingClientRect().left-24){stop();return}
    pick(at(t.clientX,t.clientY));
  },{passive:false});
  const end=()=>{const was=SCRUB.on,a=SCRUB.a;stop();if(!was||!a)return;SCRUB.done=true;setTimeout(()=>{SCRUB.done=false},400);
    const t=document.getElementById(a.dataset.tgt);haptic("success");tocPin=a.dataset.tgt;setTimeout(()=>{DRAWER.close();setTimeout(()=>jumpTo(t),smooth()?140:0)},smooth()?60:0)};
  toc.addEventListener("touchend",end,{passive:true});toc.addEventListener("touchcancel",stop,{passive:true});
  toc.addEventListener("contextmenu",e=>{if(e.target.closest(".tocl"))e.preventDefault()});
})();
// Swipes. A mostly sideways swipe opens or closes a drawer; the drawer follows the finger and,
// when you let go, finishes at the speed you were moving.
(function swipes(){
  const SKIP="pre,code,textarea,input,select,.cm-editor,table,.tblwrap,.seg,.lsegs,iframe,.vframe,canvas,[data-noswipe],dialog,.updmodal,.wsgrid";
  const scrollsX=el=>{for(;el&&el!==document.body;el=el.parentElement){if(el.scrollWidth>el.clientWidth+2){const o=getComputedStyle(el).overflowX;if(o==="auto"||o==="scroll")return true}}return false};
  let S0=null,raf=0;
  const el=w=>w==="side"?$("#side"):$("#toc"),scrim=$("#scrim");
  const paint=()=>{raf=0;if(!S0||S0.p==null)return;const side=S0.w==="side",W=S0.W;
    S0.d.style.transform=`translate3d(${side?-(1-S0.p)*W:(1-S0.p)*W}px,0,0)`;scrim.style.opacity=S0.p};
  addEventListener("touchstart",e=>{
    if(e.touches.length!==1||SCRUB.on){S0=null;return}const t=e.touches[0];
    if(e.target.closest(SKIP)||scrollsX(e.target)||e.target.closest("header.top")){S0=null;return}
    S0={x:t.clientX,y:t.clientY,t:Date.now(),mode:null,open:DRAWER.which(),hist:[[Date.now(),t.clientX]]};
  },{passive:true});
  addEventListener("touchmove",e=>{
    if(!S0||SCRUB.on)return;const t=e.touches[0],dx=t.clientX-S0.x,dy=t.clientY-S0.y;
    if(!S0.mode){
      if(Math.abs(dx)<14&&Math.abs(dy)<14)return;
      if(Math.abs(dx)<Math.abs(dy)*1.4){S0=null;return}
      const o=S0.open;
      S0.mode=o==="side"?(dx<0?"close-side":null):o==="toc"?(dx>0?"close-toc":null):dx>0?(DRAWER.narrow()?"open-side":null):(!$("#toc-btn").hidden&&!PIN.on()?"open-toc":null);
      if(!S0.mode){S0=null;return}
      S0.x0=S0.x+Math.sign(dx)*Math.min(14,Math.abs(dx));   // leave out the few px it took to tell a swipe from a scroll, so the panel doesn't jump
      if(S0.mode==="open-side"&&navWait)drawNavNow();
      S0.w=S0.mode.endsWith("side")?"side":"toc";S0.d=el(S0.w);S0.W=S0.d.getBoundingClientRect().width||300;
      document.body.classList.add("drawer-drag");if(S0.mode.startsWith("open"))document.body.classList.add(S0.w==="side"?"sb-peek":"toc-peek");
    }
    const mx=t.clientX-S0.x0;
    let p=S0.mode.startsWith("open")?Math.min(1,Math.abs(mx)/S0.W):1-Math.min(1,Math.abs(mx)/S0.W);   // how open, 0..1
    if((S0.mode==="open-side"&&mx<0)||(S0.mode==="open-toc"&&mx>0))p=0;
    if((S0.mode==="close-side"&&mx>0)||(S0.mode==="close-toc"&&mx<0))p=1;
    S0.p=p;S0.dx=dx;S0.hist.push([Date.now(),t.clientX]);if(S0.hist.length>6)S0.hist.shift();
    if(!raf)raf=requestAnimationFrame(paint);
  },{passive:true});
  const end=()=>{
    if(!S0||!S0.mode){S0=null;return}
    cancelAnimationFrame(raf);raf=0;
    const h=S0.hist,held=Date.now()-h[h.length-1][0]>120;   // the finger stopped before letting go: where the panel is decides, not speed
    const v=!held&&h.length>1?(h[h.length-1][1]-h[0][1])/Math.max(1,h[h.length-1][0]-h[0][0]):0;   // px per ms, + is rightwards
    const opening=S0.mode.startsWith("open"),toward=(S0.w==="side")===(v>0);   // moving in the opening direction?
    const go=Math.abs(v)>.35?(opening?toward:!toward):(opening?S0.p>.4:S0.p<.6);
    const target=(opening&&go)||(!opening&&!go)?1:0,dist=Math.abs(target-S0.p)*S0.W;
    const ms=Math.round(Math.max(140,Math.min(380,Math.abs(v)>.2?dist/Math.abs(v)*1.6:dist*1.4)));
    const d=S0.d;d.style.transitionDuration=ms+"ms";scrim.style.transitionDuration=ms+"ms";
    d.style.transform="";scrim.style.opacity="";
    document.body.classList.remove("drawer-drag","sb-peek","toc-peek");
    if(opening&&go)DRAWER.open(S0.w,true);else if(!opening&&go)DRAWER.close();
    setTimeout(()=>{d.style.transitionDuration="";scrim.style.transitionDuration=""},ms+40);
    S0=null;
  };
  addEventListener("touchend",end,{passive:true});addEventListener("touchcancel",end,{passive:true});
})();
// Panels that open by pointing. The rail of dashes always opens the contents; with Settings → Layout →
// "Open panels at the screen edge", so does the whole right edge, and the left edge opens the menu.
// They slide away shortly after the mouse leaves.
(function edgeHover(){
  const ZONE=20,OPEN_MS=90,BAR_MS=350,CLOSE_MS=280,NEAR=24;
  let openT=0,closeT=0,want=null,armed=true,last=null;   // armed: the mouse has been away from this edge since the last opening or click
  const el=w=>w==="side"?$("#side"):$("#toc");
  const cancelOpen=()=>{clearTimeout(openT);openT=0;want=null};
  const stay=()=>{clearTimeout(closeT);closeT=0};
  const leave=()=>{if(!closeT&&DRAWER.peek)closeT=setTimeout(()=>{closeT=0;if(DRAWER.peek)DRAWER.close()},CLOSE_MS)};
  // the strip along the edge itself: outside a floating panel, but on the way to it
  const strip=(w,x)=>w==="toc"?x>=document.documentElement.clientWidth-ZONE-8:x<=ZONE;
  const can=w=>!document.querySelector("dialog[open],.updmodal:not([hidden])")&&(w==="toc"?!$("#toc-btn").hidden&&!PIN.on():DRAWER.narrow()||!SET.sb);
  addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse")return;
    const x=e.clientX,W=document.documentElement.clientWidth,below=e.clientY>$("header.top").offsetHeight;   // W leaves out the scrollbar
    const rail=!!(e.target.closest&&e.target.closest("#toc-rail"));
    if(DRAWER.peek){const toc=DRAWER.which()==="toc",r=el(DRAWER.which()).getBoundingClientRect(),y=e.clientY;
      // the panel may still be sliding, so measure from the edge it belongs to; and the way from the edge to the panel counts too
      const near=y>=r.top-60&&y<=r.bottom+60&&(toc?x>=W-r.width-12-NEAR:x<=r.width+12+NEAR);
      if(below&&(strip(DRAWER.which(),x)||near))stay();else leave()}
    const w=!below?null:rail?"toc":!SET.edge?null:x<=ZONE?"side":x>=W-ZONE?"toc":null;
    if(w!==last)armed=true;last=w;
    if(!w){cancelOpen();return}
    if(e.buttons){armed=false;cancelOpen();return}   // dragging the scrollbar or selecting text
    if(!armed||w===want||DRAWER.which()===w||(DRAWER.which()&&!DRAWER.peek)||!can(w))return;
    cancelOpen();want=w;
    openT=setTimeout(()=>{want=null;openT=0;if(!can(w)||(DRAWER.which()&&!DRAWER.peek))return;stay();if(w==="toc")drawToc();if(can(w)){armed=false;DRAWER.open(w,true,true)}},x>=W?BAR_MS:OPEN_MS);
  },{passive:true});
  // a click at the edge (often the scrollbar) isn't a request for the panel; nor is a click that just closed it
  addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"){cancelOpen();armed=false}},{passive:true,capture:true});
  // over an embedded video or outside the window there are no more moves to go by
  for(const w of["side","toc"])el(w).addEventListener("pointerleave",e=>{if(DRAWER.peek&&!strip(w,e.clientX))leave()});
  document.documentElement.addEventListener("pointerleave",()=>{cancelOpen();leave()});
})();
// keep keyboard focus inside an open drawer on phones
document.addEventListener("keydown",e=>{
  if(e.key!=="Tab")return;const w=DRAWER.which();if(!w||DRAWER.peek||document.querySelector("dialog[open]"))return;
  const box=w==="side"?$("#side"):$("#toc"),f=[...box.querySelectorAll("a[href],button:not([disabled]),summary,[tabindex]:not([tabindex='-1'])")].filter(x=>x.offsetParent!==null);if(!f.length)return;
  const i=f.indexOf(document.activeElement);
  if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===-1||i===f.length-1)){e.preventDefault();f[0].focus()}
});
// press feedback: a soft ripple where you touch list rows, cards and buttons
document.addEventListener("pointerdown",e=>{
  if(document.documentElement.dataset.anim==="off")return;
  const t=e.target.closest(".si,.sl,.sbgo,.lrow,.chcard,.crow,.tocl,.btn,.pi a,.tdo .btn");if(!t||t.disabled)return;
  const r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement("span");
  s.className="rip";s.style.width=s.style.height=d+"px";s.style.left=(e.clientX-r.left-d/2)+"px";s.style.top=(e.clientY-r.top-d/2)+"px";
  if(getComputedStyle(t).position==="static")t.style.position="relative";
  t.appendChild(s);setTimeout(()=>s.remove(),600);
},{passive:true});

// ============ back / forward with scroll positions ============
// The Claude artifact has no browser buttons, so the header has its own ← →. Every page visited
// remembers how far down it was scrolled; going back or forward returns to that exact spot.
// The browser's own back / forward buttons get the same restore.
const HIST={s:[],i:-1,move:0,lock:0,n:0};
// Each browser history entry remembers which HIST entry it is (history.state.tic), so the
// browser's Back/Forward is told apart from a new visit to a page you were just on.
function histNote(id){
  const cur=HIST.s[HIST.i],tag=history.state&&history.state.tic;
  if(cur&&cur.h===id&&!HIST.move&&(tag==null||tag===cur.k)){histTag();drawArrows();return}
  let j=-1;
  if(HIST.move){j=HIST.i;HIST.move=0}
  else if(tag!=null)j=HIST.s.findIndex(e=>e.k===tag&&e.h===id);       // browser back / forward
  if(j>=0){
    HIST.i=j;const y=HIST.s[j].y||0;HIST.lock=1;if(typeof mountLater==="function")mountLater();   // full height first, so the spot is the same
    const go=()=>window.scrollTo(0,y);setTimeout(go,30);setTimeout(()=>{go();HIST.lock=0},250);
  }else{HIST.s.splice(HIST.i+1);HIST.s.push({h:id,y:0,k:++HIST.n});if(HIST.s.length>300)HIST.s.shift();HIST.i=HIST.s.length-1}
  histTag();drawArrows();
}
function histTag(){const e=HIST.s[HIST.i];if(!e)return;try{if(!history.state||history.state.tic!==e.k)history.replaceState({tic:e.k},"")}catch(err){}}
function histGo(d){
  const j=HIST.i+d;if(j<0||j>=HIST.s.length)return;
  HIST.i=j;HIST.move=1;HIST.lock=1;const h=HIST.s[j].h;
  if(decodeURIComponent(location.hash.slice(1))===h)route();else location.hash=h;
}
function drawArrows(){const b=$("#nav-back"),f=$("#nav-fwd");if(b)b.disabled=HIST.i<=0;if(f)f.disabled=HIST.i>=HIST.s.length-1}
addEventListener("scroll",()=>{if(HIST.lock)return;const e=HIST.s[HIST.i];if(e)e.y=window.scrollY},{passive:true});
$("#nav-back").addEventListener("click",()=>histGo(-1));
// The Android app's Back button: close what's open first, then step back through the course.
// Returns false at the start, so the app can close.
window.TICBack=()=>{
  const dl=[...document.querySelectorAll("dialog[open]")].pop();if(dl){dl.close();return true}
  if(DRAWER.which()){DRAWER.close();return true}
  const sd=document.querySelector("#ws-side.open");if(sd){sd.classList.remove("open");const sc=document.querySelector("#ws-scrim");if(sc)sc.classList.remove("open");return true}
  if(HIST.i>0){histGo(-1);return true}
  return false;
};
$("#nav-fwd").addEventListener("click",()=>histGo(1));
addEventListener("keydown",e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==="ArrowLeft"||e.key==="ArrowRight")&&!e.target.closest("input,textarea,.cm-editor")){e.preventDefault();histGo(e.key==="ArrowLeft"?-1:1)}});

// ============ done boxes ============
function mountDone(d){const id=d.dataset.done,i=ORDER.indexOf(id),nx=i>=0?ORDER[i+1]:null;
  d.innerHTML=`<label><input type="checkbox" ${done[id]?"checked":""}> I finished this module</label>${nx?`<a class="next" href="#${nx}">Next: ${esc(viewName(nx))} →</a>`:""}`;
  $("input",d).addEventListener("change",e=>{done[id]=e.target.checked;store.set("done",done);drawNav(curView)})}

// ============ problem lists ============
function prow(p){return`<tr class="pr" data-open="${p.id}"><td class="st">${solved[p.id]?'<span class="solvedmark" title="Solved">'+Ic("check")+'</span>':""}</td><td><a class="pt" href="#solve-${p.id}">${esc(p.t)}</a> ${kindBadge(p)}</td><td class="hide-s"><a href="#t-${p.tp}" class="small">${esc(TP[p.tp].n)}</a></td><td><span class="df ${p.d}">${DFN[p.d]}</span></td><td>${pill(p.pr)}</td></tr>`}
const PHEAD=`<tr><th></th><th>Problem</th><th class="hide-s">Topic</th><th>Difficulty</th><th>Priority</th></tr>`;
document.addEventListener("click",e=>{const tr=e.target.closest("tr[data-open]");if(tr&&!e.target.closest("a"))location.hash="solve-"+tr.dataset.open});
function mountPlist(d){const tp=d.dataset.plist;const draw=()=>{const ps=sortedPB.filter(p=>p.tp===tp&&(!SET.hideSolved||!solved[p.id]));d.innerHTML=`<div class="scroll"><table class="plist"></table></div>`;lazyRows($("table",d),d.firstChild,ps,prow,"plist-"+tp,"",PHEAD)};d._draw=draw}   // drawn when its page is first shown

// ============ arena ============
const AF={q:"",tp:"",pr:0,d:"",st:"",lv:0,k:""};
function seg(el,opts,key){el.innerHTML=opts.map(([v,l])=>`<button data-v="${v}" class="${String(AF[key])===String(v)?"on":""}">${l}</button>`).join("");
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;AF[key]=key==="pr"||key==="lv"?+b.dataset.v:b.dataset.v;$$("button",el).forEach(x=>x.classList.toggle("on",x===b));drawArena()})}
function arenaList(){const q=AF.q.trim().toLowerCase();return sortedPB.filter(p=>(!SET.hideSolved||AF.st||!solved[p.id])&&(!AF.lv||p.lv===AF.lv)&&(!AF.k||(p.kind||"code")===AF.k)&&(!q||p.t.toLowerCase().includes(q)||(p.lc||"").includes(q))&&(!AF.tp||p.tp===AF.tp)&&(!AF.pr||p.pr===AF.pr)&&(!AF.d||p.d===AF.d)&&(!AF.st||(AF.st==="s"?solved[p.id]:!solved[p.id])))}
function drawArena(){const ps=arenaList();$("#af-count").textContent=`${ps.length} problems · ${ps.filter(p=>solved[p.id]).length} solved`;const t=$("#af-table");lazyRows(t,t.parentNode,ps,prow,"arena",JSON.stringify(AF),PHEAD)}
function setupArena(){
  $("#af-tp").innerHTML=`<option value="">All topics</option>`+TOPICS.map(t=>`<option value="${t.id}">${esc(t.n)} (${topicStats(t.id).n})</option>`).join("");
  $("#af-tp").addEventListener("change",e=>{AF.tp=e.target.value;drawArena()});
  $("#af-q").addEventListener("input",e=>{AF.q=e.target.value;drawArena()});
  seg($("#af-pr"),[[0,"All"],[1,"P1"],[2,"P2"],[3,"P3"],[4,"P4"]],"pr");
  seg($("#af-d"),[["","All"],["E","Easy"],["M","Medium"],["H","Hard"]],"d");
  seg($("#af-st"),[["","All"],["u","Unsolved"],["s","Solved"]],"st");
  seg($("#af-lv"),[[0,"All levels"],[1,"Warm-up"],[2,"Core"],[3,"Challenge"]],"lv");
  $("#af-k").addEventListener("change",e=>{AF.k=e.target.value;drawArena()});
  $("#af-rand").addEventListener("click",()=>{let ps=arenaList().filter(p=>!solved[p.id]);if(!ps.length)ps=arenaList();if(ps.length)location.hash="solve-"+ps[Math.floor(Math.random()*ps.length)].id});
  $("#arena")._onShow=drawArena;
}

// ============ workspace ============
let WS=null; // {id, ed, timer}
function fmtT(s){s=Math.floor(s);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
// "[f(a), f(b)]" → ["f(a)", "f(b)"] at the top level only (brackets and quotes respected)
function splitTop(s){s=String(s).trim();if(s[0]!=="["||s[s.length-1]!=="]")return null;const out=[];let d=0,q=null,cur="";
  for(let i=1;i<s.length-1;i++){const c=s[i];if(q){cur+=c;if(c==="\\"){cur+=s[++i];continue}if(c===q)q=null;continue}
    if(c==='"'||c==="'"){q=c;cur+=c}else if("([{".includes(c)){d++;cur+=c}else if(")]}".includes(c)){d--;cur+=c}else if(c===","&&d===0){out.push(cur.trim());cur=""}else cur+=c}
  if(cur.trim())out.push(cur.trim());return out}
// a test that checks several calls at once, shown one call per line
function callRows(t){const a=splitTop(t[0]),b=splitTop(t[1]);if(!a||!b||a.length<2||a.length!==b.length||!a.every(x=>/\w\(/.test(x)))return null;return a.map((x,i)=>[x,b[i]])}
function exampleHTML(p){return p.T.slice(0,Math.min(3,p.T.length)).map((t,i)=>{const rows=callRows(t);return rows?`<div class="exm"><b>Example ${i+1}${t[2]?": "+esc(t[2]):""}</b> <span class="small">(${rows.length} calls)</span>${rows.map(([x,y])=>`\n${esc(x)}  <span class="arrow">→</span> ${esc(y)}`).join("")}</div>`:`<div class="exm"><b>Example ${i+1}${t[2]?": "+esc(t[2]):""}</b>\n<b>Input:</b>  ${esc(t[0])}\n<b>Output:</b> ${esc(t[1])}</div>`}).join("")}
// the lesson a problem belongs to (same mapping as the lesson pages)
let P2L=null;
function lessonOfProb(pid){if(!P2L){P2L={};const cp=typeof coursePractice==="function"?coursePractice():{};for(const cid in cp)for(const q of cp[cid])P2L[q.id]=cid}const cid=P2L[pid];return cid&&typeof lessonInfo==="function"?lessonInfo(cid):null}
// Hints in three levels, never the solution: 1 what you need to know, 2 how it fits together, 3 the plan.
// p.hz = [concepts, connect, plan]; until a problem has those, they come from its lesson, hints and walkthrough.
const HINTT=[Ic("brain")+" What you need to know",Ic("link")+" How it fits together",Ic("plan")+" The plan"];
function hintsOf(p){
  if((p.hz||[]).length===3)return p.hz.map((h,i)=>[HINTT[i],h]);
  const w=p.w||(typeof WALK!=="undefined"&&WALK[p.id])||null,h=p.h||[],L0=lessonOfProb(p.id),c=L0&&L0.c,tp=TP[p.tp];
  const need=c?`This problem uses <b>${esc(c.n)}</b>${(c.keys||[])[0]?`. Remember: ${c.keys[0]}`:"."}`:tp?`This is a <b>${esc(tp.n)}</b> problem.${(tp.ideas||[])[0]?` ${tp.ideas[0]}`:""}`:"";
  const idea=w&&w[1]?w[1]:h[0]||"",link=[w&&w[0]?`Start simple: ${w[0]}`:"",idea].filter(Boolean).join(" ");
  const plan=w&&(w[2]||[]).length?`<ol class="hsteps">${w[2].map(x=>`<li>${x}</li>`).join("")}</ol>`:h.slice(w&&w[1]?0:1).join(" ");
  return[need,link,plan].map((x,i)=>[HINTT[i],x]).filter(x=>x[1]);
}
function trapOf(p){const w=p.w||(typeof WALK!=="undefined"&&WALK[p.id]);return w&&w[3]?w[3]:""}
function helpersHTML(p){if(!p.setup||!p.setup.trim())return"";const n=p.setup.trim().split("\n").length;
  return`<details class="helpers"${n<=14?" open":""}><summary>${Ic("tool")} Helpers and data the tests use <span class="small">(${n} line${n>1?"s":""}, already defined for you)</span></summary><pre><code>${hl(p.setup.trim(),"py")}</code></pre><p class="small">You don't write these. The tests call them, so read them to see exactly what is being checked.</p></details>`}
// build-up series: part k starts from your code for part k-1 (never from a reference solution)
const seriesParts=p=>p.ser?PB.filter(x=>x.ser===p.ser).sort((a,b)=>a.pt-b.pt):[];
function seriesPrev(p){if(!p.ser||p.pt<=1)return null;return seriesParts(p).find(x=>x.pt===p.pt-1)||null}
function carryBase(prev){const mine=store.get("code:"+prev.id,null);if(mine)return mine;const pp=seriesPrev(prev);return pp?carryStart(prev,pp):starter(prev)}
function carryStart(p,prev){const base=carryBase(prev);
  const names=[...(p.st||`def ${p.sig}:`).matchAll(/^(?:def|class)\s+(\w+)/gm)].map(m=>m[1]);const missing=names.filter(n=>!new RegExp("^(?:def|class)\\s+"+n+"\\b","m").test(base));
  const chunks=starter(p).split(/\n(?=def |class )/),bl=base.split("\n"),pre=/^(?:def|class)\s/.test(chunks[0])||chunks[0].split("\n").every(l=>!l.trim()||bl.includes(l))?[]:[chunks[0].replace(/\s+$/,"")];
  const add=missing.length?"\n\n# Part "+p.pt+": add this\n"+pre.map(c=>c+"\n\n").join("")+chunks.filter(ch=>missing.some(n=>new RegExp("^(?:def|class)\\s+"+n+"\\b").test(ch))).join("\n"):"";
  return base.replace(/\s+$/,"")+"\n"+add}
function partBar(p){if(!p.ser)return"";const ps=seriesParts(p),sp=seriesPrev(p),nx=ps.find(x=>x.pt===p.pt+1),nm=(ps.find(x=>x.sn)||ps[0]).sn||ps[0].t;
  return`<div class="partbar">${Ic("blocks")} <b>Part ${p.pt} of ${ps.length}</b> · ${esc(nm)}<span class="sp" style="flex:1"></span>${sp?`<a class="btn" href="#solve-${sp.id}">‹ Part ${sp.pt}</a>`:""}${nx?`<a class="btn" href="#solve-${nx.id}">Part ${nx.pt} ›</a>`:""}</div>${sp?`<p class="small">${store.get("code:"+sp.id,null)?`Your code from part ${sp.pt} is already in the editor${solved[sp.id]?"":` (part ${sp.pt} doesn't pass yet: <a href="#solve-${sp.id}">finish it first</a>)`}.`:`This part builds on your code from <a href="#solve-${sp.id}">part ${sp.pt}</a>: do that first.`} Add what this part asks for; the earlier tests still run.</p>`:""}`}
// Re-solve review: a solved problem comes back after 3, 10 and 30 days, to be solved again from a blank editor.
const RS_GAPS=[3,10,30];
let resolve=store.get("resolve",{}),solvedAt=store.get("solvedAt",{});
const resolveDue=()=>Object.entries(resolve).filter(([id,r])=>r.due<=Date.now()&&PBI[id]).sort((a,b)=>a[1].due-b[1].due).map(([id])=>PBI[id]);
function resolveAfterAC(p){const now=Date.now(),r=resolve[p.id];solvedAt[p.id]=now;store.set("solvedAt",solvedAt);
  if(p.ser)return"";
  if(!r){resolve[p.id]={n:0,due:now+RS_GAPS[0]*DAY};store.set("resolve",resolve);return""}
  if(r.due>now)return"";
  r.n++;if(r.n>=RS_GAPS.length){delete resolve[p.id];store.set("resolve",resolve);return Ic("repeat")+" <b>Review complete.</b> You've now solved this from scratch on three separate days: it's yours."}
  r.due=now+RS_GAPS[r.n]*DAY;store.set("resolve",resolve);return`${Ic("repeat")} <b>Review done.</b> This one comes back in ${RS_GAPS[r.n]} days.`}
const KTIP={fill:Ic("fill")+" <b>Fill the blanks.</b> The code is almost done. Replace every <code>___</code> so all tests pass.",bug:Ic("bug")+" <b>Fix the bug.</b> This code runs but gives wrong answers for some tests. Find the mistake and fix it. Run first to see which case fails.",trace:Ic("read")+" <b>Predict.</b> Read the code in the description, work it out by hand, then return the answer.",build:Ic("blocks")+" <b>Build it.</b> Follow the steps in order."};
const consHTML=p=>(p.cons||[]).length?`<div class="cons"><b>Constraints</b><ul>${p.cons.map(x=>`<li>${x}</li>`).join("")}</ul></div>`:"";
function openSolve(id){
  const p=PBI[id];if(WS&&WS.id===id)return;
  if(WS&&WS.tick)clearInterval(WS.tick);
  // ‹ › follow the lesson and its chapter when you came from the course; the arena's order when you came from the arena.
  const L0=lessonOfProb(id),CH=PCTX==="lesson"&&L0?chapterProblems(L0.ch):null,inCH=!!(CH&&CH.some(x=>x.p.id===id));
  let nav;if(inCH)nav=CH.map(x=>x.p);else{const list=arenaList().length?arenaList():sortedPB;nav=list.some(x=>x.id===id)?list:sortedPB}
  const idx=nav.findIndex(x=>x.id===id),prev=nav[idx-1],next=nav[idx+1],lang=isJS(p)?"js":"py",HS=hintsOf(p);
  const chDone=inCH?CH.filter(x=>solved[x.p.id]).length:0;
  const s=$("#solve");
  s.innerHTML=`<div class="wsbar">${L0?`<a class="btn" href="#c-${L0.c.id}" title="Back to the lesson: ${esc(L0.c.n)}">${Ic("lesson")} Lesson ${L0.num}</a>`:`<a class="btn" href="#course" title="Back to where you were in the course">${Ic("lesson")} Course</a>`}${inCH?`<button type="button" id="ws-sidebtn" aria-controls="ws-side" title="Problems in this chapter">${Ic("list")} Chapter ${L0.ch.no} · ${chDone}/${CH.length}</button>`:`<a class="btn" href="#arena">${Ic("menu")} Problems</a>`}<a class="btn" id="ws-prev" ${prev?`href="#solve-${prev.id}"`:"aria-disabled=true"} title="${prev?esc("Previous: "+prev.t):"Previous"}">‹</a><a class="btn" id="ws-next" ${next?`href="#solve-${next.id}"`:"aria-disabled=true"} title="${next?esc("Next: "+next.t):"Next"}">›</a><button id="ws-rand" title="Random unsolved">${Ic("dice")}</button><span class="sp"></span><span class="timer" id="ws-timer" title="Time on this problem">${Ic("clock")} 00:00</span><button id="ws-tpause" title="Pause timer">${Ic("pause")} Pause</button><button id="ws-treset" title="Reset timer">${Ic("reset")}</button><select id="ws-tmode" class="tsel" aria-label="Timer mode"><option value="0">Stopwatch</option><option value="15">15 min</option><option value="25">25 min</option><option value="45">45 min</option></select></div>
  <div class="wsgrid${inCH?" has-side":""}${inCH&&SET.sideList===false?" side-off":""}">${inCH?`<aside class="pside" id="ws-side" aria-label="Problems in chapter ${L0.ch.no}">${sideListHTML(L0,id)}</aside><div class="pscrim" id="ws-scrim"></div>`:""}<div class="wsmain">
  <div class="seg wsmob" id="ws-mob"><button class="on" data-v="desc">${Ic("cheat")} Problem</button><button data-v="code">${Ic("code")} Code &amp; tests</button></div>
  <div class="ws">
   <div class="panel"><div class="ptabs" id="ws-ltabs"><button class="on" data-t="desc">${Ic("cheat")} Description</button><button data-t="hints">${Ic("idea")} Hints (${HS.length})</button><button data-t="sol" data-ic="${solved[id]?"done":"lock"}">${solved[id]?Ic("done"):Ic("lock")} Solution</button></div>
    <div class="pbody" id="ws-left"></div></div>
   <div class="rcol">
    <div class="panel edpanel"><div class="ptabs"><span>${lang==="js"?"JavaScript":"Python 3"}</span><span class="sp"></span><button data-keys title="Keyboard shortcuts">${Ic("keys")} Shortcuts</button><button id="ws-reset" title="Reset to starter code">${Ic("reset")} Reset code</button></div><div class="edw-host" style="flex:1;display:flex;min-height:0"></div></div>
    <div class="panel"><div class="ptabs" id="ws-ctabs"><button class="on" data-t="cases">Testcases</button><button data-t="result">Result</button></div>
     <div class="pbody" id="ws-con"></div>
     <div class="wsact"><span class="small">Ctrl+' Run · Ctrl+Shift+' Submit · <a href="#" data-keys>all shortcuts</a></span><span class="sp"></span><button class="stop" id="ws-stop" hidden>${Ic("stop")} Stop</button><button class="run" id="ws-run">${Ic("play")} Run</button><button class="go" id="ws-sub">Submit</button></div></div>
   </div></div></div></div>`;
  const host=$(".edw-host",s);
  if(inCH)wireSideList(s);
  const sp=seriesPrev(p),start0=sp?carryStart(p,sp):starter(p);
  const ed=mkEditor(host,{code:store.get("code:"+id,start0),lang,key:id,fixedHeight:true,onRun:()=>doRun(false),onSubmit:()=>doRun(true)});
    WS={id,ed,code0:ed.get(),t0:Date.now(),acc:0,paused:false,last:null,limit:(+SET.tmode||0)*60,subs:0,nav};
  const tm=$("#ws-timer"),tp=$("#ws-tpause"),tsel=$("#ws-tmode");tsel.value=String(WS.limit/60);
  const el=()=>WS.acc+(WS.paused?0:Date.now()-WS.t0);
  const drawT=()=>{const e=el()/1000;if(WS.limit){const left=WS.limit-e;tm.innerHTML=(left<0?Ic("alarm")+" -":Ic("clock")+" ")+fmtT(Math.abs(left));tm.classList.toggle("over",left<0)}else{tm.innerHTML=Ic("clock")+" "+fmtT(e);tm.classList.remove("over")}tm.classList.toggle("paused",WS.paused);tp.innerHTML=WS.paused?Ic("play")+" Resume":Ic("pause")+" Pause";tp.title=WS.paused?"Resume timer":"Pause timer"};
  WS.tick=setInterval(drawT,500);drawT();
  tp.addEventListener("click",()=>{if(WS.paused){WS.t0=Date.now();WS.paused=false}else{WS.acc+=Date.now()-WS.t0;WS.paused=true}drawT()});
  $("#ws-treset").addEventListener("click",()=>{WS.acc=0;WS.t0=Date.now();drawT()});
  tsel.addEventListener("change",()=>{WS.limit=+tsel.value*60;SET.tmode=+tsel.value;store.set("settings",SET);WS.acc=0;WS.t0=Date.now();drawT()});
  $("#ws-rand").addEventListener("click",()=>{const u=sortedPB.filter(x=>!solved[x.id]&&x.pr<=2&&!x.ser);const pool=u.length?u:sortedPB;location.hash="solve-"+pool[Math.floor(Math.random()*pool.length)].id});
  // left panel
  let hintN=SET.hints==="open"?HS.length:0;
  const wsEl=$(".ws",s);$("#ws-mob").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("#ws-mob button").forEach(x=>x.classList.toggle("on",x===b));wsEl.classList.toggle("show-code",b.dataset.v==="code");if(b.dataset.v==="code")ed.focus&&ed.focus()});
  const left=$("#ws-left");
  const drawLeft=t=>{
    $$("#ws-ltabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
    if(t==="desc")left.innerHTML=`${partBar(p)}${resolve[id]&&resolve[id].due<=Date.now()?`<div class="call say">${Ic("repeat")} <b>Review:</b> you solved this before. Solve it again from a blank editor, without the solution, to make it stick. <button type="button" id="ws-blank">Start from blank</button></div>`:""}<div class="ptitle">${esc(p.t)}</div><div class="pmeta"><span class="df ${p.d}">${DFN[p.d]}</span>${pill(p.pr)}${L0?`<a href="#c-${L0.c.id}">${Ic("lesson")} Lesson ${L0.num}: ${esc(L0.c.n)}</a>`:`<a href="#t-${p.tp}">${esc(TP[p.tp].n)}</a>`}${p.lc?`<a href="https://leetcode.com/problems/${p.lc}/" target="_blank" rel="noopener">LeetCode${Ic("ext")}</a>`:""}${solved[id]?'<span class="solvedmark">'+Ic("check")+' Solved</span>':""}</div>${p.kind?`<div class="kindtip k-${p.kind}">${KTIP[p.kind]||""}</div>`:""}<div>${p.p}</div>${exampleHTML(p)}${consHTML(p)}${helpersHTML(p)}${probVid(p)}<p class="small">${p.T.length} tests in total. <b>Run</b> checks the first 2, and <b>Submit</b> checks all of them. <code>${lang==="js"?"console.log":"print"}()</code> output appears under Stdout.${p.pre==="ll"?" Helpers <code>ListNode</code>, <code>build</code> and <code>to_list</code> are already defined.":p.pre==="tree"?" Helpers <code>TreeNode</code>, <code>build_tree</code> and <code>tree_to_list</code> are already defined.":""}</p><div class="call say"><b>Say it out loud:</b> repeat the problem, ask about edge cases, give the brute force and its Big-O, then the better idea.</div>`;
    else if(t==="sol")drawSol(left,p);
    else{const hs=HS;left.innerHTML=hs.length?hs.slice(0,hintN).map(([ht,h],i)=>`<div class="hintc"><b>Hint ${i+1} · ${ht}</b><div>${h}</div></div>`).join("")+(hintN<hs.length?`<button id="ws-hint">Show hint ${hintN+1} of ${hs.length}: ${hs[hintN][0]}</button><p class="small">Each hint gives you an idea, not the answer. Take one, then try again before the next.</p>`:`<p class="small">That's every hint. Follow the plan, run your code, and read the first failing case: it tells you exactly where your thinking and the code differ. The solution unlocks once your code passes all the tests.</p>`):`<p>No hints for this one.</p>`;const b=$("#ws-hint");if(b)b.addEventListener("click",()=>{hintN++;drawLeft("hints")})}
  };
  $("#ws-ltabs").addEventListener("click",e=>{const b=e.target.closest("button");if(b)drawLeft(b.dataset.t)});
  $("#ws-con").addEventListener("click",e=>{if(e.target.closest(".ws-showsol")){drawLeft("sol");const m=$('#ws-mob button[data-v="desc"]');if(m&&wsEl.classList.contains("show-code"))m.click()}});
  left.addEventListener("click",e=>{if(e.target.id==="ws-blank"){ed.set(starter(p));e.target.disabled=true;e.target.textContent="Editor cleared"}});
  drawLeft("desc");
  // console
  const con=$("#ws-con");
  const drawCases=()=>{$$("#ws-ctabs button").forEach(b=>b.classList.toggle("on",b.dataset.t==="cases"));con.innerHTML=p.T.map((t,i)=>{const rows=callRows(t);return`<div class="kv"><div>Case ${i+1}${i<2?" (sample)":""}${t[2]?" · "+esc(t[2]):""}</div><pre>${rows?rows.map(([x,y])=>`${esc(x)}\n  → ${esc(y)}`).join("\n"):`${esc(t[0])}\n→ ${esc(t[1])}`}</pre></div>`}).join("")};
  const drawResult=()=>{$$("#ws-ctabs button").forEach(b=>b.classList.toggle("on",b.dataset.t==="result"));con.innerHTML=WS.last||`<p class="small">Run your code to see results here.</p>`};
  $("#ws-ctabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;b.dataset.t==="cases"?drawCases():drawResult()});
  drawCases();
  const bRun=$("#ws-run"),bSub=$("#ws-sub"),bStop=$("#ws-stop");
  async function doRun(all){
    if(ACTIVE)return;
    const code=ed.get(),tests=all?p.T:p.T.slice(0,2);
    bRun.disabled=bSub.disabled=true;bStop.hidden=false;
    $$("#ws-ctabs button").forEach(b=>b.classList.toggle("on",b.dataset.t==="result"));
    con.innerHTML=spinner(all?"Submitting…":"Running sample cases…");
    const st=t=>{con.innerHTML=spinner(t)};const t0=performance.now();
    let html,accepted=false;
    try{
      const r=lang==="js"?await runJS({src:code,tests,setup:p.setup||"",norm:p.norm||""}):await runPy({src:code,tests,norm:p.norm||"",setup:p.setup||"",pre:p.pre?PRE[p.pre]:""},st);
      html=resultHTML(r,all,Math.round(performance.now()-t0),tests.length);
      if(all)WS.subs++;
      if(all&&!r.err&&r.tests.length===p.T.length&&r.tests.every(t=>t.ok)){if(!solved[id]){solved[id]=true;store.set("solved",solved);logActivity("s");drawHeader()}
        const rs=resolveAfterAC(p);if(rs)html+=`<div class="call tip">${rs}</div>`;
        accepted=true;if(p.why)html+=`<div class="call tip"><b>Why it works:</b> ${p.why}</div>`;html+=`<p><button type="button" class="ws-showsol">${Ic("done")} Compare with the reference solution</button></p>`;const tr=trapOf(p);if(tr)html+=`<div class="call tip"><b>Watch out next time:</b> ${tr}</div>`;
        if(L0)html+=`<p class="small"><a href="#c-${L0.c.id}">↩ Back to lesson ${L0.num}: ${esc(L0.c.n)}</a></p>`;if(SET.afterAC==="next"){const nx=nextUnsolved(id);if(nx)html+=`<div class="nextup"><span>Nice! Ready for the next one?</span><a class="btn go" href="#solve-${nx.id}">Next: ${esc(nx.t)} →</a></div>`}}
    }catch(e){html=runFail(e)}
    finally{bRun.disabled=bSub.disabled=false;bStop.hidden=true}
    if(!WS||WS.id!==id)return;
    WS.last=html;con.innerHTML=html;wireCases(con);
    if(accepted){const sb=$('#ws-ltabs button[data-t="sol"]');if(sb){sb.dataset.ic="done";sb.innerHTML=Ic("done")+" Solution"};const sd=$("#ws-side");if(sd&&L0){sd.innerHTML=sideListHTML(L0,id);const n=chapterProblems(L0.ch),b=$("#ws-sidebtn");if(b)b.innerHTML=`${Ic("list")} Chapter ${L0.ch.no} · ${n.filter(x=>solved[x.p.id]).length}/${n.length}`}}
    if(accepted){const v=$(".verdict",con);if(v)v.classList.add("pop");if(SET.celebrate)burst(v||bSub)}
  }
  bRun.addEventListener("click",()=>doRun(false));bSub.addEventListener("click",()=>doRun(true));bStop.addEventListener("click",stopActive);
  $("#ws-reset").addEventListener("click",()=>{if(ed.get()===start0||!SET.confirmReset||confirm("Reset to the starter code? Your code here will be replaced."))ed.set(start0)});
  s._cleanup=()=>{};
}
function nextUnsolved(id){const L=WS&&WS.id===id&&WS.nav?WS.nav:arenaList().length?arenaList():sortedPB;const i=L.findIndex(x=>x.id===id);return L.slice(i+1).find(x=>!solved[x.id])||L.find(x=>!solved[x.id]&&x.id!==id)||sortedPB.find(x=>!solved[x.id]&&x.id!==id)}
// The problem page's side list: every lesson in the chapter, the current one open; build-up parts stay together.
let PCTX="lesson";
function sideListHTML(L0,id){
  const ch=L0.ch,all=chapterProblems(ch),done=all.filter(x=>solved[x.p.id]).length,groups=[];
  for(const x of all){let g=groups[groups.length-1];if(!g||g.L.c.id!==x.L.c.id)groups.push(g={L:x.L,xs:[]});g.xs.push(x)}
  const row=x=>{const ok=solved[x.p.id],cur=x.p.id===id;return`<a class="prow2${cur?" cur":""}${ok?" ok":""}" href="#solve-${x.p.id}"${cur?' aria-current="page"':""}><span class="pm" aria-label="${ok?"solved":cur?"open now":"not solved yet"}">${ok?Ic("check"):cur?"●":"○"}</span><span class="pt">${esc(x.g?x.p.t.replace(/^Part \d+:\s*(.)/,(m,c)=>c.toUpperCase()):x.p.t)}</span><span class="plab">${esc(x.lab)}</span></a>`};
  const body=xs=>{let h="",i=0;while(i<xs.length){const x=xs[i];if(!x.g){h+=row(x);i++;continue}let j=i;while(j<xs.length&&xs[j].g===x.g)j++;const part=xs.slice(i,j);
    h+=`<div class="pgrp"><div class="pgh">${Ic("blocks")} ${esc(x.gl)} <span class="small">· builds up over ${part.length} parts</span></div>${part.map(row).join("")}</div>`;i=j}return h};
  return`<div class="psh"><div><b>Chapter ${ch.no}</b> · ${esc(ch.ch.n)}</div><div class="small">${done} of ${all.length} solved</div><button type="button" class="pshx" id="ws-side-x" title="Hide this list">⟨ Hide</button></div>`+
    groups.map(g=>{const d=g.xs.filter(x=>solved[x.p.id]).length,cur=g.L.c.id===L0.c.id;return`<details class="plesson${cur?" cur":""}"${cur?" open":""}><summary><span class="pnum">${g.L.num}</span><span class="pln">${esc(g.L.c.n)}</span><span class="small">${d}/${g.xs.length}</span></summary>${body(g.xs)}<a class="pback" href="#c-${g.L.c.id}">${Ic("lesson")} Open the lesson</a></details>`}).join("");
}
function wireSideList(s){
  const side=$("#ws-side",s),grid=$(".wsgrid",s),scrim=$("#ws-scrim",s),wide=()=>matchMedia("(min-width:1300px)").matches;
  const close=()=>{side.classList.remove("open");scrim.classList.remove("open")};
  $("#ws-sidebtn",s).addEventListener("click",()=>{if(wide()){SET.sideList=grid.classList.contains("side-off");grid.classList.toggle("side-off",!SET.sideList);store.set("settings",SET)}else{const o=!side.classList.contains("open");side.classList.toggle("open",o);scrim.classList.toggle("open",o)}});
  side.addEventListener("click",e=>{if(e.target.closest("#ws-side-x")){if(wide()){SET.sideList=false;grid.classList.add("side-off");store.set("settings",SET)}else close()}else if(e.target.closest("a"))close()});
  scrim.addEventListener("click",close);
  addEventListener("keydown",function k(e){if(!document.body.contains(side)){removeEventListener("keydown",k);return}if(e.key==="Escape"&&side.classList.contains("open"))close()});
  const cur=$(".prow2.cur",side);if(cur)setTimeout(()=>cur.scrollIntoView({block:"nearest"}),0);
}
// A small burst of dots from an element (Settings → Practice → Celebrate).
function burst(from){if(!from||document.documentElement.dataset.anim==="off")return;const r=from.getBoundingClientRect(),cs=["var(--ac)","var(--p1)","var(--p3)","var(--ok)","var(--p2)"];
  for(let i=0;i<14;i++){const d=document.createElement("i");d.className="dot-burst";const a=Math.PI*2*i/14,dist=50+Math.random()*40;
    d.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${cs[i%cs.length]};--dx:${Math.cos(a)*dist}px;--dy:${Math.sin(a)*dist}px`;document.body.appendChild(d);setTimeout(()=>d.remove(),900)}}
function resultHTML(r,all,ms,n){
  if(r.err)return`<div class="verdict ${r.err.type==="TLE"?"warn":"bad"}">${r.err.type==="TLE"?"Time Limit Exceeded":/SyntaxError|IndentationError|TabError/.test(r.err.type)?"Compile Error":"Runtime Error"}</div>${errHTML(r.err)}${r.out?`<div class="kv"><div>Stdout</div><pre>${esc(r.out)}</pre></div>`:""}`;
  const ts=r.tests,pass=ts.filter(t=>t.ok).length,tle=ts.find(t=>t.err&&t.err.type==="TLE"),rerr=ts.find(t=>t.err&&t.err.type!=="TLE");
  let v,cls;
  if(tle){v="Time Limit Exceeded";cls="warn"}else if(rerr){v="Runtime Error";cls="bad"}else if(pass===n){v=all?"Accepted "+Ic("party"):"Sample cases passed "+Ic("check");cls="ok"}else{v="Wrong Answer";cls="bad"}
  const first=Math.max(0,ts.findIndex(t=>!t.ok));
  let h=`<div class="verdict ${cls}">${v}</div><div class="small">${pass} / ${n} test cases passed · ${ms} ms${all&&pass===n?" · marked as solved":!all&&pass===n?" · now press Submit to run all tests":""}${ts.length<n?` · stopped after case ${ts.length}`:""}</div>`;
  h+=`<div class="cases">${ts.map((t,i)=>`<button data-case="${i}" class="${t.ok?"ok":"bad"} ${i===first?"on":""}">Case ${i+1}</button>`).join("")}</div>`;
  h+=ts.map((t,i)=>`<div class="casebox" data-cbox="${i}" ${i===first?"":"hidden"}>${caseHTML(t)}</div>`).join("");
  if(r.out)h+=`<div class="kv"><div>Stdout (top level)</div><pre>${esc(r.out)}</pre></div>`;
  return h;
}
function caseHTML(t){
  let h=`<div class="kv"><div>Input${t.label?" · "+esc(t.label):""}</div><pre>${esc(t.call)}</pre>`;
  if(t.err)h+=`</div>${errHTML(t.err)}`;
  else{h+=`<div>Output</div><pre class="${t.ok?"okv":"badv"}">${esc(t.got)}</pre><div>Expected</div><pre>${esc(t.exp)}</pre></div>`;
    if(!t.ok&&(t.got==="None"||t.got==="undefined"))h+=`<div class="fhint">${Ic("idea")} Your function returned <code>${t.got}</code>. Did you forget <code>return</code>, or <code>print</code> instead of returning?</div>`}
  if(t.out)h+=`<div class="kv"><div>Stdout</div><pre>${esc(t.out)}</pre></div>`;
  return h;
}
function wireCases(con){$$(".cases button",con).forEach(b=>b.addEventListener("click",()=>{$$(".cases button",con).forEach(x=>x.classList.toggle("on",x===b));$$(".casebox",con).forEach(x=>x.hidden=x.dataset.cbox!==b.dataset.case)}))}

// ============ topic pages ============
function buildTopics(){
  Lx.tagLevels();
  const tiers=[1,2,3,4,5];
  $("#tp-index").innerHTML=tiers.map(pr=>{const ts=TOPICS.filter(t=>t.pr===pr);if(!ts.length)return"";return`<div class="tier">${pill(pr)}<h2>${["","Most likely asked","Likely","Good to know","Rare","Practice for every other part of the course"][pr]}</h2></div><div class="cards c3">${ts.map(tcard).join("")}</div>`}).join("");
  $("#tp-index").parentNode._onShow=()=>{$("#tp-index").innerHTML=tiers.map(pr=>{const ts=TOPICS.filter(t=>t.pr===pr);return`<div class="tier">${pill(pr)}<h2>${["","Most likely asked","Likely","Good to know","Rare","Practice for every other part of the course"][pr]}</h2></div><div class="cards c3">${ts.map(tcard).join("")}</div>`}).join("")};
  const holder=$("#topicpages");
  for(const t of TOPICS){
    const sec=document.createElement("section");sec.className="view";sec.id="t-"+t.id;
    const L=LESSONS[t.id];
    if(L){
      sec.innerHTML=`<p class="small"><a href="#topics">← All topics</a></p><h1>${esc(t.n)}</h1><div class="pmeta">${pill(t.pr)}<span class="small">about ${L.hrs||t.hrs} h · ${topicStats(t.id).n} problems · guided lesson</span><span class="lmode small">${SET.lesson==="quick"?Ic("quick")+" Quick review":Ic("course")+" Full guided"} · <a href="#" data-open-settings>change</a></span></div>${L.intro?`<p class="lede">${L.intro}</p>`:""}${lessonHTML(t,L)}<div class="done" data-done="t-${t.id}"></div>`;
      C["tpl-"+t.id]=t.tpl;addVids(sec,TPV[t.id]||[],Ic("film")+" Watch first","The best explanations of this pattern. Watch one, then do the lesson.",TALT);holder.appendChild(sec);mountLesson(sec,t,L);
      sec._onShow=()=>{sec._onLessonShow();const m=$(".lmode",sec);if(m)m.innerHTML=(SET.lesson==="quick"?Ic("quick")+" Quick review":Ic("course")+" Full guided")+` · <a href="#" data-open-settings>change</a>`};
      continue;
    }
    sec.innerHTML=`<p class="small"><a href="#topics">← All topics</a></p><h1>${esc(t.n)}</h1><div class="pmeta">${pill(t.pr)}<span class="small">about ${t.hrs} h · ${topicStats(t.id).n} problems</span></div>
    <div class="trig"><b>${Ic("target")} When you see:</b> ${t.trig}</div>
    <div class="cbody basic">${t.eli5}</div>
    <h2>Key ideas</h2><ul>${t.ideas.map(i=>`<li>${i}</li>`).join("")}</ul>
    <h2>Template to memorise</h2><pre data-c="tpl-${t.id}" data-lang="${t.id==="js"?"js":"py"}"></pre>
    ${t.old?`<h2>Full lesson</h2><div class="oldlesson"></div>`:""}
    <h2>Practice problems</h2><p class="meta">Sorted by priority. Click one to open the workspace.</p><div data-plist="${t.id}"></div>
    <div class="done" data-done="t-${t.id}"></div>`;
    C["tpl-"+t.id]=t.tpl;
    addVids(sec,TPV[t.id]||[],Ic("film")+" Watch first","The best explanations of this pattern. Watch one, then do the lesson.",TALT);
    holder.appendChild(sec);
    if(t.old){$(".oldlesson",sec).appendChild($("#L-"+t.old))}
    sec._onShow=()=>{const pl=$("[data-plist]",sec);if(pl._draw)pl._draw()};
  }
}
function tcard(t){const s=topicStats(t.id);return`<a class="tcard p${t.pr}" href="#t-${t.id}"><div class="row"><b>${esc(t.n)}</b>${pill(t.pr)}</div><p>${t.trig.replace(/<[^>]+>/g,"").slice(0,110)}${t.trig.length>110?"…":""}</p><div class="row small"><span>${s.s} / ${s.n} solved</span><span>~${t.hrs} h</span></div>${pbar(s.s,s.n)}</a>`}

// ============ reference videos on topic, design and problem pages ============
// Each DSA topic and LLD design points at the Atlas concepts (and their verified videos) that teach it.
const TPV={warm:["method.bigo","method.framework"],arrays:["dsa.arrays","dsa.hashing"],strings:["dsa.strings"],two:["dsa.two"],window:["dsa.window","dsa.prefix"],stack:["dsa.stack","dsa.monostack"],practical:["dsa.queue","dsa.hashing"],oopcode:["lld.oop","lld.lru"],sort:["dsa.sort","dsa.intervals"],ll:["dsa.ll"],tree:["dsa.tree","dsa.bst"],bsearch:["dsa.bsearch"],heap:["dsa.heap"],graph:["dsa.graph","dsa.topo","dsa.dijkstra"],dp:["dsa.dp","dsa.dp2"],back:["dsa.back","dsa.recursion"],greedy:["dsa.greedy"],matrix:["dsa.matrix"],math:["dsa.math","dsa.bits"],advanced:["dsa.trie","dsa.unionfind"]};
const TALT=vidSummary("No video? Learn it in writing",`<p>The guided lesson on this page teaches the same pattern step by step, with the idea in plain words, a worked example, code you can run and exercises. You don't need the video to finish it.</p>`,true);
function vidBlock(keys,title,note,alt,lk){
  const v=keys.filter(k=>VID[k]);if(!v.length)return"";
  const cons=keys.filter(k=>typeof CI!=="undefined"&&CI[k]);
  return`<div class="vblock"><h2>${title}</h2>${note?`<p class="small">${note}</p>`:""}${vnote()}<div class="vids">${v.map(k=>vidCard(VID[k])).join("")}</div>${novidHTML(lk||keys,false,3)}${alt||""}${cons.length?`<p class="small">Concept pages with questions and follow-ups: ${cons.map(k=>`<a href="#c-${k}">${esc(CI[k].n)}</a>`).join(" · ")}</p>`:""}</div>`;
}
function addVids(sec,keys,title,note,alt){const h=vidBlock(keys,title,note,alt);if(!h)return;const m=$(".pmeta",sec);(m||$("h1",sec)).insertAdjacentHTML("afterend",h)}
// Reference solution: locked until the learner's own code has passed every test.
function solHTML(p){
  if(!solved[p.id])return`<div class="sollock"><div class="lk">${Ic("lock")}</div><b>The solution unlocks when your code passes every test.</b><p class="small">Stuck? Take the next hint first: each one moves you closer without giving the answer away. Submit a passing solution and this tab opens with a reference answer and a walkthrough to compare with yours.</p></div>`;
  const w=p.w||(typeof WALK!=="undefined"&&WALK[p.id]);
  return`<p class="small">${Ic("done")} You solved it, so here is a reference solution to compare with yours. Yours doesn't have to match: different and correct is fine.</p>${w?`<div class="walk"><p><b>Start simple:</b> ${w[0]}</p><p><b>The key idea:</b> ${w[1]}</p><ol>${w[2].map(x=>`<li>${x}</li>`).join("")}</ol>${w[3]?`<p><b>Watch out:</b> ${w[3]}</p>`:""}</div>`:""}<pre class="solcode"></pre>${p.why?`<div class="call tip"><b>Why it works:</b> ${p.why}</div>`:""}`;
}
function drawSol(el,p){el.innerHTML=solHTML(p);const pre=$(".solcode",el);if(pre)codeBlock(pre,p.sol||"",isJS(p)?"js":"py")}
function probVid(p){
  const lk=(p.c?[p.c]:[]).concat(TPV[p.tp]||[]),keys=(p.c&&VID[p.c]?[p.c]:(TPV[p.tp]||[]).filter(k=>VID[k])).slice(0,2),nv=novidHTML(lk,false,3);
  const nm=p.c&&typeof CI!=="undefined"&&CI[p.c]?CI[p.c].n:TP[p.tp]?TP[p.tp].n:"this idea";
  let h=keys.length||nv?`<details class="pvid"><summary>${Ic("film")} Concept video: ${esc(nm)}</summary>${vnote()}${keys.length?`<div class="vids">${keys.map(k=>vidCard(VID[k])).join("")}</div>`:""}${nv}</details>`:"";
  if(VID["p:"+p.id]&&solved[p.id])h+=`<details class="pvid"><summary>${Ic("film")} Video walkthrough of this exact problem <span class="small">(opens because you've solved it: compare approaches)</span></summary><div class="vids">${vidCard(VID["p:"+p.id])}</div></details>`;
  return h;
}
// ============ design pages ============
function buildDesigns(){
  const tiers=[1,2];
  const idx=()=>tiers.map(pr=>`<div class="tier">${pill(pr)}<h2>${pr===1?"Learn these deeply":"Likely follow-ups and alternates"}</h2></div><div class="cards c3">${DES.filter(d=>d.pr===pr).map(d=>`<a class="tcard p${d.pr}" href="#d-${d.id}"><div class="row"><b>${esc(d.t)}</b>${pill(d.pr)}</div><p>${esc(d.blurb)}</p><div class="small">${done["d-"+d.id]?Ic("done")+" done":"Runnable code · follow-ups"}</div></a>`).join("")}</div>`).join("")+
   `<div class="tier">${pill(1)}<h2>Coding-style design questions</h2></div><p>LRU cache, tic-tac-toe, bank account, parking system, browser history, shopping cart and more are in the arena with automatic tests: <a href="#t-oopcode">OOP coding problems →</a></p>`;
  $("#ds-index").innerHTML=idx();$("#designs")._onShow=()=>{$("#ds-index").innerHTML=idx()};
  $("#talks").innerHTML=TALK.map(t=>`<div class="card"><h4>${esc(t.t)}</h4><details><summary>Questions to ask</summary><p>${esc(t.q)}</p></details><details><summary>Reference entities and methods</summary><p>${esc(t.e)}</p></details><details><summary>What to mention for extra credit</summary><p>${esc(t.x)}</p></details></div>`).join("");
  const holder=$("#designpages");
  for(const d of DES){
    const sec=document.createElement("section");sec.className="view";sec.id="d-"+d.id;
    C["des-"+d.id]=d.code;C["req-"+d.id]=d.req;
    sec.innerHTML=`<p class="small"><a href="#designs">← All designs</a></p><h1>Design: ${esc(d.t)}</h1><div class="pmeta">${pill(d.pr)}<span class="small">${esc(d.blurb)}</span></div>
    <div class="cbody basic">${d.eli5}</div>
    <h2>Step 1: requirements (type these first)</h2><pre data-c="req-${d.id}"></pre>
    <h2>Steps 2–3: entities and class outline</h2><pre class="plain">${esc(d.out)}</pre>
    <h2>Step 4: the code. Press Run.</h2><div class="dslot" data-k="d-${d.id}" data-seed="des-${d.id}"></div>
    <h2>Step 5: follow-ups they'll ask</h2>${d.follow.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
    <div class="call say"><b>Wrap-up line:</b> "To summarise: [manager class] coordinates, [resource] classes hold state, [record] tracks each transaction, and the strategy makes [rule] swappable. For concurrency I'd lock around the critical section."</div>
    <h2>Now retype it from memory</h2><p class="meta">Close the code above and type the core classes and the main flow here.</p><div class="dslot" data-k="d-${d.id}-mine"></div>
    <div class="done" data-done="d-${d.id}"></div>`;
    addVids(sec,["lld."+d.id].concat(d.id==="parking"?["lld.parking2"]:[],["lld.approach"]),Ic("film")+" Watch a walkthrough","Watch how an experienced engineer runs this interview, then follow the five steps below yourself.",vidSummary("No video? The same interview in writing",`<p>Steps 1–5 below are exactly what the video walks through: the requirements to ask for, the entities and classes, runnable code, the follow-up questions with answers, and a wrap-up line to say at the end. Read them in order.</p>`,true));
    holder.appendChild(sec);
    sec._onShow=()=>{$$(".dslot",sec).forEach(s=>{if(!s.dataset.mounted){s.dataset.mounted=1;s.dataset.scratch=s.dataset.k;scratch(s)}})};
  }
}

// ============ roadmap ============
const TOP=["h1","s1","ll1","in1","g1","a1","x2","r1","r4","h6","tr1","tr5","w6","dp1","a2","g4","hp2","dp7","st13","st14","x1","pc1","h2","h4","t1","r2","s4","hp1","oc1","pc2"];
const ROAD=[
 [1,[["page","python","Python basics","Variables, lists, dicts, sets, loops, functions, Big-O. Everything else builds on this."],["page","method","Solve method","The 6-step routine that stops you freezing. Comment-first coding."],["topic","warm"],["topic","arrays"],["topic","strings"],["topic","two"],["topic","stack"],["topic","practical"],["topic","oopcode"],["page","oop","OOP from zero","Classes, objects, the four pillars. LLD is impossible without this."],["page","patterns","Design patterns","SOLID plus Strategy, Factory, Singleton, Observer, State, Decorator, Builder, Adapter, Command."],["page","lld","LLD recipe","Five steps in 25 minutes. What they score."],["design","parking"],["design","library"],["design","vending"],["design","locker"],["design","ratelimiter"],["page","behav","Behavioural","Your 60-second intro and three STAR stories."],["page","mock","Mock interview","A full 60 minutes against the clock, with a scorecard."],["page","cheat","Cheat sheet","Read it on the morning of the interview."]]],
 [2,[["topic","window"],["topic","sort"],["topic","ll"],["topic","tree"],["topic","bsearch"],["topic","heap"],["topic","graph"],["design","elevator"],["design","snake"],["design","splitwise"],["design","movie"],["design","logger"],["design","atm"],["design","notify"]]],
 [3,[["topic","dp"],["topic","back"],["topic","greedy"],["topic","matrix"]]],
 [4,[["topic","math"],["topic","advanced"],["page","res","Resources","The best external links for after the interview."]]]
];
function roadCard(pr,it){
  if(it[0]==="topic"){return tcard(TP[it[1]]).replace(/class="tcard p\d"/,`class="tcard p${pr}"`)}
  if(it[0]==="design"){const d=DES.find(x=>x.id===it[1]);return`<a class="tcard p${pr}" href="#d-${d.id}"><div class="row"><b>LLD: ${esc(d.t)}</b>${pill(pr)}</div><p>${esc(d.blurb)}</p><div class="small">${done["d-"+d.id]?Ic("done")+" done":"Design · runnable"}</div></a>`}
  return`<a class="tcard p${pr}" href="#${it[1]}"><div class="row"><b>${esc(it[2])}</b>${pill(pr)}</div><p>${esc(it[3])}</p><div class="small">${done[it[1]]?Ic("done")+" done":"Lesson"}</div></a>`;
}
function drawRoadmap(){
  const tot=PB.length,sv=PB.filter(p=>solved[p.id]).length;
  $("#rm-stats").innerHTML=`<div class="stat"><b>${sv} / ${tot}</b>problems solved${pbar(sv,tot)}</div>`+[1,2,3,4].map(pr=>{const s=prStats(pr);return`<div class="stat p${pr}"><b>${s.s} / ${s.n}</b>${PRN[pr]}${pbar(s.s,s.n)}</div>`}).join("");
  const nxt=TOP.map(i=>PBI[i]).find(p=>!solved[p.id])||sortedPB.find(p=>!solved[p.id]);
  $("#rm-next").innerHTML=(nxt?`<a class="btn pri" href="#solve-${nxt.id}">${Ic("play")} Next problem: ${esc(nxt.t)}</a>`:"")+`<a class="btn" href="#python">Start from zero: Python basics</a><a class="btn" href="#arena">Open the practice arena</a>`;
  $("#rm-top").innerHTML=TOP.map((id,i)=>{const p=PBI[id];return`<a class="${solved[id]?"sv":""}" href="#solve-${id}"><span>${solved[id]?Ic("done"):i+1+"."}</span><span class="tt">${esc(p.t)}</span><span class="df ${p.d}">${p.d}</span></a>`}).join("");
  $("#rm-tiers").innerHTML=ROAD.map(([pr,items])=>`<div class="tier">${pill(pr)}<h2>${["","Must do: most likely asked","Likely: do after P1","Good to know: if time allows","Rare: stretch"][pr]}</h2></div><div class="cards c3">${items.map(it=>roadCard(pr,it)).join("")}</div>`).join("");
}

// ============ countdown & mock ============
function drawCountdown(){const el=$("#hc-cd");if(!SET.date){el.hidden=true;return}el.hidden=false;const T0=new Date(SET.date+"T09:00:00"),ms=T0-new Date();if(ms<=0&&ms>-864e5){el.innerHTML=Ic("alarm")+" Interview day: good luck!";return}if(ms<=0){el.hidden=true;return}const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);el.innerHTML=`${Ic("alarm")} Interview in ${d?d+"d ":""}${h}h`}
function tickCd(){drawCountdown()}
let mk=store.get("mock",{start:null,acc:0});
function mkElapsed(){return mk.start==null?mk.acc:mk.acc+(Date.now()-mk.start)}
function drawMock(){const el=Math.min(mkElapsed()/1000,3600),left=3600-el;
  const clock=`${String(Math.floor(left/60)).padStart(2,"0")}:${String(Math.floor(left%60)).padStart(2,"0")}`;
  $("#mk-clock").textContent=clock;
  const hc=$("#hc-mock");hc.hidden=mk.start==null;hc.innerHTML=Ic("mock")+" Mock "+clock;
  let acc=0,cur=-1;$("#mk-phases").innerHTML=PH.map(([n,m],i)=>{const s=acc*60,e=(acc+m)*60;acc+=m;const p=Math.max(0,Math.min(1,(el-s)/(e-s)));if(el>=s&&el<e)cur=i;return`<div class="ph ${el>=s&&el<e?"cur":""}"><span>${esc(n)}</span><span>${m} min</span><div class="t"><span style="width:${p*100}%"></span></div></div>`}).join("");
  $("#mk-phase").textContent=el>=3600?"Time's up. Score yourself below.":(mk.start==null&&el===0?"Ready when you are":(cur>=0?"Now: "+PH[cur][0]:""));
  $("#mk-go").textContent=mk.start==null?(el>0?"Resume":"Start"):"Pause";
}
const LLDMAP={"Parking lot":"parking","Library management":"library","Vending machine":"vending","Elevator system":"elevator","Movie ticket booking":"movie","Splitwise":"splitwise","Snake and ladder":"snake","ATM":"atm"};
function setupMock(){
  $("#mk-go").addEventListener("click",()=>{if(mk.start==null)mk.start=Date.now();else{mk.acc+=Date.now()-mk.start;mk.start=null}store.set("mock",mk);drawMock()});
  $("#mk-reset").addEventListener("click",()=>{mk={start:null,acc:0};store.set("mock",mk);drawMock()});
  setInterval(()=>{if(mk.start!=null)drawMock()},1000);
  $("#mk-code").addEventListener("click",()=>{if(mk.start==null){mk.start=Date.now();store.set("mock",mk)}const pool0=PB.filter(p=>p.pr<=2&&!isJS(p)&&!p.ser),u=pool0.filter(p=>!solved[p.id]),pool=u.length?u:pool0;location.hash="solve-"+pool[Math.floor(Math.random()*pool.length)].id});
  const LL=LLDP.concat([["Amazon Locker","Assign packages to the smallest fitting locker, pickup code, expiry after 3 days."],["Rate limiter","allow(client) with per-client limits; token bucket or sliding window."],["Logging framework","Singleton logger with levels and pluggable outputs."],["Notification service","Users subscribe to events and get them by email / SMS / push."]]);
  $("#mk-lld").addEventListener("click",()=>{const p=LL[Math.floor(Math.random()*LL.length)];const did=LLDMAP[p[0]]||{"Amazon Locker":"locker","Rate limiter":"ratelimiter","Logging framework":"logger","Notification service":"notify"}[p[0]];$("#mk-lldp").innerHTML=`<h4>Design: ${esc(p[0])}</h4><p>${esc(p[1])}</p><p class="small">Start with: "Before I design, let me clarify a few requirements…"${did?` · Afterwards compare with the <a href="#d-${did}">reference design</a>.`:""}</p>`});
  let scs=store.get("score",{});
  $("#score").innerHTML=SC.map((s,i)=>`<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--plane)"><input type="checkbox" data-sc="${i}" ${scs[i]?"checked":""}> <span>${esc(s)}</span></label>`).join("")+`<p class="next" id="sctot"></p>`;
  const scTot=()=>{const n=SC.filter((s,i)=>scs[i]).length;$("#sctot").textContent=`${n} / ${SC.length}. `+(n>=8?"Interview-ready behaviour.":n>=5?"Good base. Redo the unchecked habits in your next practice.":"Focus on the habits, not more problems. They're what get scored.")};
  $("#score").addEventListener("change",e=>{const c=e.target;if(c.dataset.sc!=null){scs[c.dataset.sc]=c.checked;store.set("score",scs);scTot()}});scTot();
  drawMock();
}

// ============ bars ============
function bars(el,data,max,unit){if(!el)return;el.innerHTML=data.map(([n,v,l])=>{const w=Math.max(3,v/max*100);return`<div class="b"><span>${esc(n)}</span><div class="t"><span style="width:${w}%"></span><em class="${w<35?"out":""}" style="${w<35?`left:calc(${w}% + 8px)`:""}">${esc(l||(v+" "+unit))}</em></div></div>`}).join("")}

// ============ boot ============
buildTopics();buildDesigns();setupArena();setupMock();
$$("pre[data-c]").forEach(p=>codeBlock(p,C[p.dataset.c]||"",p.dataset.lang||"py"));
$$("[data-quiz]").forEach(mountQuiz);
$$("[data-plist]").forEach(mountPlist);
$$("[data-done]").forEach(mountDone);
bars($("#hourbars"),[["Intro, small talk",5],["Coding problem",25],["Low-level design",25],["Your questions",5]],25,"min");
bars($("#lldbars"),[["Requirements",4],["Entities",4],["Class outline",4],["Code the core",10],["Walk-through",3]],10,"min");
bars($("#bigo"),[["O(1) dict lookup",Math.log10(1)+.15,"1 step"],["O(log n) binary search",Math.log10(10),"about 10"],["O(n) one loop",Math.log10(1000),"1,000"],["O(n log n) sorting",Math.log10(10000),"about 10,000"],["O(n²) nested loops",Math.log10(1e6),"1,000,000"]],6,"");
if($("#stories")){$("#stories").innerHTML=ST.map(([k,l])=>`<label for="st-${k}"><h3>${esc(l)}</h3></label><textarea class="story" id="st-${k}" data-story="${k}" placeholder="S: …&#10;T: …&#10;A: I … then I … then I …&#10;R: (a number)">${esc(store.get("story:"+k,""))}</textarea>`).join("");
  document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.story)store.set("story:"+t.dataset.story,t.value)})}
$("#roadmap")._onShow=drawRoadmap;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ACTIVE)stopActive()});
// ============ settings & theme ============
// ============ settings ============
// One list drives the whole Settings panel: [key, title, help, type, options]. Types: seg (pick one), on (on/off), date, html.
const ONOFF=[[true,"On"],[false,"Off"]];
const NAVOPT=[["python",Ic("python")+" Python basics"],["method",Ic("plan")+" Solve method"],["oop",Ic("blocks")+" OOP"],["patterns",Ic("blocks")+" Design patterns"],["lld",Ic("lld")+" LLD recipe"],["designs",Ic("designs")+" LLD designs"],["mock",Ic("clock")+" Mock interview"],["behav",Ic("behav")+" Behavioural"],["cheat",Ic("copy")+" Cheat sheet"],["res",Ic("link")+" Resources"]];
const SETTABS=[
 ["look",Ic("look"),"Appearance",[
  ["theme","Theme","Pick the look you like. System follows your phone or computer. AMOLED black saves battery on phone screens.","themes",[["light","Light","#ffffff","#16161a"],["dark","Dark","#111114","#e8e8ec"],["system","System","linear-gradient(135deg,#fff 50%,#111114 50%)","#888"],["amoled","AMOLED","#000000","#e8e8ec"],["nord","Nord","#2e3440","#eceff4"],["sepia","Sepia","#f6efe1","#3b2f22"],["forest","Forest","#f3f8f2","#14261a"]]],
  ["accent","Accent colour","Used for main buttons, highlights and the active item.","swatch",[["indigo","#4f46e5"],["blue","#1a66cc"],["teal","#0f766e"],["violet","#7c3aed"],["pink","#be185d"],["orange","#c2410c"]]],
  ["ts","Text size","Size of the reading text.","seg",[["s","S"],["m","M"],["l","L"],["xl","XL"]]],
  ["font","Reading font","Atkinson Hyperlegible is designed to be easy to read.","seg",[["hanken","Hanken"],["system","System"],["atkinson","Atkinson"]]],
  ["density","Spacing","Compact fits more on the screen.","seg",[["comfy","Comfortable"],["compact","Compact"]]],
  ["width","Reading width","How wide paragraphs and pages can get.","seg",[["narrow","Narrow"],["normal","Normal"],["wide","Wide"]]],
  ["anim","Animations","Small motion when pages change and when you solve something. Auto turns it off if your device asks for less motion.","seg",[["auto","Auto"],["full","Full"],["reduced","Gentle"],["off","Off"]]],
  ["haptic","Vibration feedback","A light buzz when you tick a step, finish a lesson, open a panel or scrub through a lesson's contents. Phones only.","on",ONOFF]]],
 ["layout",Ic("layout"),"Layout",[
  ["sb","Sidebar","Hide it for a wider workspace. The "+Ic("menu")+" button toggles it too.","on",[[true,"Show"],[false,"Hide"]]],
  ["edge","Open panels at the screen edge","Move the mouse to the left edge and the menu slides out; move it anywhere along the right edge for this page's contents (the small dashes there always open it). They slide away when the mouse leaves. The menu stops being always visible: press "+Ic("menu")+" to keep it open. Needs a mouse or trackpad.","on",ONOFF],
  ["sub","Topic lists in sidebar","Show every topic and design under its section.","on",[[true,"Expanded"],[false,"Collapsed"]]],
  ["nav","Sidebar sections","Untick the reference pages you don't need. The course and the practice tools always stay.","checks",NAVOPT.map(([id,l])=>["nav_"+id,l])],
  ["hdr","Top bar","Choose what sits in the top bar.","checks",[["hdr_solved",Ic("done")+" Solved counter"],["hdr_cd",Ic("alarm")+" Interview countdown"],["hdr_mock",Ic("dot")+" Running mock timer"],["hdr_sync",Ic("sync")+" Sync button"]]],
  ["hero","Roadmap welcome card","The big card at the top of the Roadmap with “Next problem”.","on",[[true,"Show"],[false,"Hide"]]],
  ["prio","Priority colours","Red / orange / blue / grey tags and dots.","on",[[true,"Show"],[false,"Hide"]]],
  ["diff","Difficulty labels","Easy / Medium / Hard.","on",[[true,"Show"],[false,"Hide"]]]]],
 ["editor",Ic("keys"),"Editor",[
  ["fs","Code font size","Editor and code blocks.","seg",[["s","S"],["m","M"],["l","L"],["xl","XL"]]],
  ["edTheme","Editor colours","","seg",[["dark",Ic("moon")+" Dark"],["light",Ic("sun")+" Light"]]],
  ["ln","Line numbers","","on",ONOFF],
  ["wrap","Wrap long lines","Long lines continue on the next row instead of scrolling sideways.","on",ONOFF],
  ["close","Auto-close brackets","Typing ( adds ) for you.","on",ONOFF],
  ["indent","Indent size","Auto uses 4 spaces for Python and 2 for JavaScript.","seg",[[0,"Auto"],[2,"2"],[4,"4"]]],
  ["activeLine","Highlight the current line","","on",ONOFF],
  ["xkeys","Extra keys bar","Tab, brackets and arrows above the editor. Auto shows it on touch screens.","seg",[["auto","Auto"],["always","Always"],["off","Off"]]]]],
 ["practice",Ic("practice"),"Practice",[
  ["timer","Problem timer","The clock in the workspace bar.","on",[[true,"Show"],[false,"Hide"]]],
  ["tmode","Timer starts as","","seg",[[0,"Stopwatch"],[15,"15 min"],[25,"25 min"],[45,"45 min"]]],
  ["hints","Hints","","seg",[["closed","Hidden until I ask"],["open","Always open"]]],
  ["confirmReset","Ask before “Reset code”","","on",ONOFF],
  ["celebrate","Celebrate when accepted","A small burst of colour on Accepted.","on",ONOFF],
  ["afterAC","After Accepted","","seg",[["next","Offer the next problem"],["stay","Just show the result"]]],
  ["hideSolved","Hide solved problems in lists","Topic lists and the arena show only what's left.","on",[[false,"Show them"],[true,"Hide them"]]]]],
 ["learn",Ic("lecture"),"Learning",[
  ["lesson","Lesson style","Full guided walks you from “like you're 5” to expert with practice at each step. Quick review shows only the summary card.","seg",[["full",Ic("course")+" Full guided"],["quick",Ic("quick")+" Quick review"]]],
  ["ask","“Ask yourself” pauses","Lessons stop and ask you a question before showing the answer.","seg",[["tap","Tap to reveal"],["open","Always open"]]],
  ["vsrc","Videos","Can't open YouTube? Pick <b>University lectures</b>: lessons then lead with full lectures from Harvard CS50 and MIT OpenCourseWare that play on the page from cdn.cs50.net and archive.org, with the written summaries open. <b>Mirror</b> sends YouTube links through a volunteer Invidious server (these are often down). <b>Text only</b> hides all videos. <b>Automatic</b> checks whether YouTube works here and switches to university lectures if it doesn't.","seg",[["auto","Automatic"],["yt","YouTube"],["lec","University lectures"],["inv","Mirror"],["text","Text only"]]],
  ["vinst","Mirror server","Mirrors are run by volunteers. If one is slow or down, pick another, or find more at <a href=\"https://docs.invidious.io/instances/\" target=\"_blank\" rel=\"noopener\">docs.invidious.io/instances</a>. (Some show a short \u201cyou're not a bot\u201d check first.)","seg",INV_HOSTS.map(h=>[h,h])],
  ["date","My interview date","Optional. Shows a countdown in the top bar.","date"]]],
 ["data",Ic("data"),"Data & app",[
  ["install",Ic("phone")+" Install as an app",`<span id="set-install-hint">Adds the course to your home screen. It opens full screen and works offline.</span>`,"html",`<button type="button" id="set-install" hidden>Install app</button> <button type="button" id="set-update" hidden>Check for updates</button><span id="set-version" class="small"></span>`],
  ["daily",Ic("alarm")+" Daily reminder","One notification a day with your next lesson, reviews due and your streak. It's skipped on days you've already studied. Only in the Android app.","html",`<div id="set-daily"><div class="seg" role="group" aria-label="Daily reminder"><button type="button" data-dv="1">On</button><button type="button" data-dv="0">Off</button></div> <label class="small">at <input type="time" id="set-dtime" value="19:00"></label><p class="small" id="set-dmsg"></p></div>`,"app-only"],
  ["appver",Ic("phone")+" App version","The Android app checks for a newer version once a day and offers it. Lessons and fixes arrive by themselves; a new app version adds phone features.","html",`<div id="set-appver"><span class="small" id="set-appv"></span> <button type="button" id="set-appchk">Check for a new app version</button></div>`,"app-only"],
  ["sync",Ic("sync")+" Sync across devices","Keep the same progress on your phone and computer with one secret code. No account or sign-in. Your progress and code are encrypted on this device before upload, so the server can't read them.","html",`<div id="set-sync"></div>`],
  ["backup","Backup & move progress","Progress is saved on this device. Export a file to back it up or move it to another device.","html",`<div class="acts" style="margin:0"><button type="button" id="set-export">${Ic("download")} Export</button><button type="button" id="set-import">${Ic("upload")} Import</button><input type="file" id="set-file" accept="application/json,.json" hidden></div>`],
  ["resetset","Reset settings","Puts every setting back to its default. Your progress stays.","html",`<button type="button" id="set-defaults">Reset settings</button>`],
  ["resetall","Reset progress","Clears solved marks, saved code, quiz answers, stories and the mock timer on this device.","html",`<button type="button" class="danger" id="set-reset">Reset everything…</button>`,"danger"]]]];
let SETTAB="look";
function setRow([k,t,help,type,opt,cls]){
  const head=`<div class="sinfo"><b>${t}</b>${help?`<p class="small">${help}</p>`:""}</div>`;
  let ctl="";
  if(type==="seg"||type==="on")ctl=`<div class="seg" role="group" aria-label="${esc(t)}" data-set="${k}">${opt.map(([v,l])=>`<button type="button" data-v='${JSON.stringify(v)}'>${l}</button>`).join("")}</div>`;
  else if(type==="themes")ctl=`<div class="themes" role="group" aria-label="${esc(t)}" data-set="${k}">${opt.map(([v,l,bg,ink])=>`<button type="button" data-v='${JSON.stringify(v)}' aria-label="${l} theme"><span class="tsw" style="background:${bg};color:${ink}" aria-hidden="true">Aa<i></i></span><span class="tnm">${l}</span></button>`).join("")}</div>`;
  else if(type==="swatch")ctl=`<div class="swatches" role="group" aria-label="${esc(t)}" data-set="${k}">${opt.map(([v,c])=>`<button type="button" data-v='${JSON.stringify(v)}' style="--c:${c}" aria-label="${v}" title="${v}"></button>`).join("")}</div>`;
  else if(type==="checks")ctl=`<div class="checks">${opt.map(([kk,l])=>`<label><input type="checkbox" data-check="${kk}"> ${l}</label>`).join("")}</div>`;
  else if(type==="date")ctl=`<input type="date" id="set-date" class="dinp" aria-label="${esc(t)}">`;
  else ctl=opt;
  return`<div class="srow ${cls||""} ${type==="checks"?"wide":""}" ${k==="install"?'id="set-install-row"':""}>${head}${ctl}</div>`;
}
function setupSettings(){
  const dlg=$("#settings"),body=$("#set-body"),tabs=$("#set-tabs");
  tabs.innerHTML=SETTABS.map(([id,ic,n])=>`<button type="button" role="tab" data-tab="${id}"><span>${ic}</span> ${n}</button>`).join("");
  body.innerHTML=SETTABS.map(([id,ic,n,rows])=>`<section class="stab" data-tab="${id}" role="tabpanel"><h4>${ic} ${n}</h4>${rows.map(setRow).join("")}</section>`).join("");
  const showTab=id=>{SETTAB=id;$$("button",tabs).forEach(b=>{b.classList.toggle("on",b.dataset.tab===id);b.setAttribute("aria-selected",b.dataset.tab===id)});$$(".stab",body).forEach(x=>x.hidden=x.dataset.tab!==id);body.scrollTop=0};
  tabs.addEventListener("click",e=>{const b=e.target.closest("button[data-tab]");if(b)showTab(b.dataset.tab)});
  const mark=()=>{
    $$("[data-set]",body).forEach(g=>$$("button",g).forEach(b=>{const on=JSON.stringify(SET[g.dataset.set])===b.dataset.v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)}));
    $$("[data-check]",body).forEach(c=>c.checked=SET[c.dataset.check]!==false);
    $("#set-date").value=SET.date||"";
  };
  body.addEventListener("click",e=>{const b=e.target.closest("[data-set] button");if(!b)return;const k=b.closest("[data-set]").dataset.set;const v=JSON.parse(b.dataset.v);
    // the menu can only slide out if it isn't always visible; turning this off puts it back as it was
    if(k==="edge"&&v!==SET.edge){if(v){SET.sbWas=SET.sb;SET.sb=false}else{SET.sb=SET.sb||SET.sbWas!==false;delete SET.sbWas}}
    SET[k]=v;saveSettings();mark();if(k==="tmode"&&WS){const s=$("#ws-tmode");if(s){s.value=String(SET.tmode);s.dispatchEvent(new Event("change"))}}});   // the open problem's timer follows
  body.addEventListener("change",e=>{const c=e.target.closest("[data-check]");if(c){SET[c.dataset.check]=c.checked;saveSettings()}});
  const open=()=>{mark();showTab(SETTAB);dlg.showModal()};
  $("#set-btn").addEventListener("click",open);
  OPEN_SETTINGS=tab=>{if(tab)SETTAB=tab;open()};
  document.addEventListener("click",e=>{if(e.target.closest("[data-open-settings]"))open()});
  dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
  setupSyncBtn();
  $("#sb-toggle").addEventListener("click",()=>{if(DRAWER.narrow()){if(DRAWER.which()==="side")DRAWER.close();else DRAWER.open("side")}else{DRAWER.close();SET.sb=!SET.sb;const sd=$("#side");if(SET.sb)glide(sd,"marginLeft",true,()=>saveSettings());else{store.set("settings",SET);glide(sd,"marginLeft",false,()=>applySettings())}}});
  $("#toc-btn").addEventListener("click",()=>{if(PIN.can()){PIN.set(!PIN.on());return}if(DRAWER.which()==="toc"&&!DRAWER.peek)DRAWER.close();else{drawToc();DRAWER.open("toc")}});
  $("#toc-x").addEventListener("click",()=>{DRAWER.close();$("#toc-btn").focus()});
  $("#scrim").addEventListener("click",()=>DRAWER.close());
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&DRAWER.which()&&!document.querySelector("dialog[open]")){const p=DRAWER.peek,w=DRAWER.close();if(!p)(w==="toc"?$("#toc-btn"):$("#sb-toggle")).focus()}});
  matchMedia("(max-width:1000px)").addEventListener("change",()=>{DRAWER.close();tocEdges()});
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(SET.theme==="system")applySettings()});
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change",()=>{if(SET.anim==="auto")applySettings()});
  $("#set-defaults").addEventListener("click",()=>{if(!confirm("Put every setting back to its default? Your progress stays."))return;const keep={date:SET.date};for(const k of Object.keys(SET))delete SET[k];Object.assign(SET,DEFSET,keep);saveSettings();mark();toast("Settings reset to default.")});
  $("#set-reset").addEventListener("click",()=>{if(!confirm("Reset ALL progress? Solved marks, saved code, quiz answers and stories will be deleted. This can't be undone. (Tip: export a backup first.)"+(typeof SYNC!=="undefined"&&SYNC.state()?" Sync will be turned off on this device; your synced copy stays on the server until you delete it.":"")))return;
    for(const k of store.keys())if(k!=="settings")store.set(k,null);store.clearAll(["settings","_ts"]);location.hash="home";setTimeout(()=>location.reload(),1200)});
  if(typeof SYNC!=="undefined")SYNC.mount($("#set-sync"));
  $("#set-export").addEventListener("click",()=>{const name="techinterview-progress-"+new Date().toISOString().slice(0,10)+".json";
    if(window.TICApp&&TICApp.saveFile){TICApp.saveFile(name,JSON.stringify(store.exportAll(),null,1));return}
    const blob=new Blob([JSON.stringify(store.exportAll(),null,1)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="techinterview-progress-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)});
  $("#set-import").addEventListener("click",()=>$("#set-file").click());
  $("#set-file").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{store.importAll(JSON.parse(await f.text()));alert("Progress imported.");location.reload()}catch(err){alert("Import failed: "+err.message)}e.target.value=""});
  $("#set-date").addEventListener("change",e=>{SET.date=e.target.value||"";saveSettings()});
  document.addEventListener("click",e=>{const k=e.target.closest("[data-keys]");if(k){e.preventDefault();$("#keys").showModal()}});
  $("#keys").addEventListener("click",e=>{if(e.target.id==="keys")e.target.close()});
}
const DARKTH=new Set(["dark","amoled","nord"]),SKINS=new Set(["amoled","nord","sepia","forest"]);
let OPEN_SETTINGS=()=>{};
// ============ sync button in the top bar ============
function setupSyncBtn(){
  const b=$("#sync-btn");if(!b)return;
  if(window.top!==window||typeof SYNC==="undefined"){b.hidden=true;return}
  const paint=()=>{
    const s=SYNC.state(),busy=SYNC.busy();
    const st=!s?"off":busy?"busy":s.err?"err":s.pend?"pend":"ok";
    b.dataset.s=st;
    const ago=s&&s.last?Math.max(0,Math.round((Date.now()-s.last)/60000)):null;
    const when=ago==null?"":ago<1?"just now":ago<60?ago+" min ago":Math.round(ago/60)+" h ago";
    const lab={off:"Sync is off. Open sync settings",busy:"Syncing…",err:"Not synced: "+(s&&s.err||"")+". Tap to try again",pend:"You have changes that aren't synced yet. Tap to sync",ok:"Synced "+when+". Tap to sync now"}[st];
    b.setAttribute("aria-label",lab);b.title=lab;
  };
  SYNC.onChange(paint);paint();setInterval(paint,60000);
  b.addEventListener("click",async()=>{
    const s=SYNC.state();
    if(!s){OPEN_SETTINGS("data");setTimeout(()=>{const x=$("#set-sync");if(x)x.scrollIntoView({block:"center"})},60);return}
    if(SYNC.busy())return;
    const r=await SYNC.now();paint();
    if(r.ok)toast(r.pushed?"Synced. Your other devices will get this.":"Up to date.");
    else toast("Couldn't sync: "+(r.why==="Failed to fetch"?"you seem to be offline":r.why),"Settings",()=>OPEN_SETTINGS("data"));
  });
}
const ACCENTS=new Set(["blue","teal","violet","pink","orange"]),OLDAC={green:"teal",purple:"violet"};   // indigo is the default and has no attribute
const TS={s:15,m:16.5,l:18,xl:19.5};
function loadFont(f){if(f!=="atkinson"||$("#font-atk"))return;const l=document.createElement("link");l.id="font-atk";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap";document.head.appendChild(l)}
function applySettings(){
  const th=SET.theme,dark=DARKTH.has(th)||(th==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);
  const r=document.documentElement;r.dataset.theme=dark?"dark":"light";
  if(SKINS.has(th))r.dataset.skin=th;else delete r.dataset.skin;
  const f=FS[SET.fs]||FS.m;r.style.setProperty("--edfs",f[0]+"px");r.style.setProperty("--edlh",f[1]+"px");
  SET.accent=OLDAC[SET.accent]||(ACCENTS.has(SET.accent)?SET.accent:"indigo");if(SET.accent==="indigo")delete r.dataset.accent;else r.dataset.accent=SET.accent;
  r.style.setProperty("--tfs",(TS[SET.ts]||TS.m)+"px");
  loadFont(SET.font);r.dataset.font=SET.font;r.dataset.width=SET.width;r.dataset.density=SET.density;
  const anim=SET.anim==="auto"?(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"full"):SET.anim;r.dataset.anim=anim;
  const cls={"no-prio":!SET.prio,"no-diff":!SET.diff,"no-hero":!SET.hero,"ask-open":SET.ask==="open","no-timer":!SET.timer,
    "no-hc-solved":!SET.hdr_solved,"no-hc-cd":!SET.hdr_cd,"no-hc-mock":!SET.hdr_mock,"no-hc-sync":!SET.hdr_sync,
    "xk-always":SET.xkeys==="always","xk-off":SET.xkeys==="off","ed-light":SET.edTheme==="light","lesson-quick":SET.lesson==="quick"};
  for(const [c,on] of Object.entries(cls))r.classList.toggle(c,!!on);
  document.body.classList.toggle("sb-hidden",!SET.sb);document.body.classList.toggle("edge-on",!!SET.edge);
  const pf=edPrefs();EDS.forEach(e=>e.ta.isConnected?e.relayout(pf):EDS.delete(e));
  drawCountdown();
  const bg=getComputedStyle(r).getPropertyValue("--bg").trim()||(dark?"#111114":"#ffffff");
  $$('meta[name="theme-color"]').forEach(m=>{m.content=bg;m.removeAttribute("media")});
  try{if(window.TICApp&&TICApp.setTheme)TICApp.setTheme(bg,dark)}catch(e){}
  if(typeof curView!=="undefined"&&curView)drawNav(curView);
}
function saveSettings(){store.set("settings",SET);applySettings();refreshVids();checkYouTube()}
applySettings();setupSettings();
// Progress arrived from another device (or an import): take it in without disturbing what's on screen.
store.onChange(()=>{
  atlasLoad();done=store.get("done",{});solved=store.get("solved",{});resolve=store.get("resolve",{});solvedAt=store.get("solvedAt",{});
  Object.assign(qs,store.get("quiz",{}));Object.assign(SET,store.get("settings",{}));applySettings();drawHeader();refreshView();
});
function refreshView(){
  const id=curView||"";if(!id)return route();
  if(id.startsWith("solve-")){codeFromAfar();return}
  const el=$("#concept");if(id.startsWith("c-")&&el._upd&&el._upd(true)!==false)return;
  if(/^(drill|coach|mock|trends|cp-)/.test(id))return;   // in the middle of a question or a chat: the next visit shows the new progress
  const sec=$(".view.on");if(!sec)return route();
  const y=scrollY,open=$$("details",sec).map(d=>d.open),xr=XROUTES.find(r=>id.startsWith(r.pre)&&r.ok(id.slice(r.pre.length)));
  if(xr)xr.open(id.slice(xr.pre.length));else if(sec._onShow)sec._onShow();else return;
  const now=$$("details",sec);if(now.length===open.length)now.forEach((d,i)=>{d.open=open[i]});
  window.scrollTo(0,y);setTimeout(drawToc,60);
}
// The open problem's code changed on another device. If nothing was typed here, show it; otherwise ask.
function codeFromAfar(){
  if(!WS||!WS.ed)return;const w=WS,far=store.get("code:"+w.id,null);
  if(far==null||far===w.ed.get())return;
  if(w.ed.get()===w.code0){w.ed.set(far);w.code0=far;return}
  toast("There's different code for this problem from your other device.","Load it",()=>{$("#toast").hidden=true;if(WS===w){w.ed.set(far);w.code0=far}});
}
atlasBoot();drawHeader();tickCd();setInterval(tickCd,30000);route();refreshVids();checkYouTube();

// ============ update progress: a thin bar at the top while a new version downloads ============
// f from 0 to 1; at 1 the bar finishes and fades out. "wait" = no numbers yet (a moving sheen).
function updBar(f,wait){
  const b=$("#updbar");if(!b)return;clearTimeout(updBar._t);
  b.hidden=false;b.classList.toggle("wait",!!wait);b.classList.remove("out");
  const v=Math.round(Math.max(0,Math.min(1,f))*100);b.firstChild.style.transform=`scaleX(${v/100})`;b.setAttribute("aria-valuenow",v);
  if(v>=100&&!wait)updBar._t=setTimeout(()=>{b.classList.add("out");updBar._t=setTimeout(()=>{b.hidden=true;b.classList.remove("out")},450)},500);
}
// the pop-up's staged bar: 1 saving your progress, 2 installing, 3 restarting
function updStage(n){
  const pb=$("#upd-pb");if(!pb)return;const v=[8,40,78,100][n]||0;
  pb.firstChild.style.transform=`scaleX(${v/100})`;pb.setAttribute("aria-valuenow",v);
  $$("#upd .updsteps li").forEach(li=>{const k=+li.dataset.st;li.classList.toggle("on",k===n);li.classList.toggle("ok",k<n)});
}
// ============ coming back to the same spot after an update ============
function savePlace(){try{sessionStorage.setItem("tic:updPlace",JSON.stringify({h:location.hash,y:scrollY,t:Date.now()}))}catch(e){}}
(function restorePlace(){
  let p=null;try{p=JSON.parse(sessionStorage.getItem("tic:updPlace")||"null");sessionStorage.removeItem("tic:updPlace")}catch(e){}
  if(!p||Date.now()-p.t>120000)return;
  if(p.h&&p.h!==location.hash){location.hash=p.h}
  const go=()=>window.scrollTo(0,p.y||0);setTimeout(go,120);setTimeout(go,600);
  updBar(.75);setTimeout(()=>updBar(1),60);
  setTimeout(async()=>{let v="";try{v=await appVersion()}catch(e){}toast("Updated"+(v&&v!=="unknown"&&v!=="not cached"?" to version "+v:"")+". Carry on where you left off.")},700);
})();

// ============ installable app (PWA) ============
// The service worker only runs on a real website (https or localhost), not from a file or inside an embedded frame.
const INAPP=/\bTICApp\//.test(navigator.userAgent)&&!!window.TICApp;
if(INAPP)document.documentElement.classList.add("in-app");
const PWA={prompt:null,standalone:INAPP||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true,
  ios:/iphone|ipad|ipod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),
  web:(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")&&window.top===window};
function toast(msg,action,onAction){
  const t=$("#toast"),a=$("#toast-a");$("#toast-t").textContent=msg;
  a.hidden=!action;a.textContent=action||"";a.onclick=onAction||null;t.hidden=false;
  clearTimeout(toast._t);if(!action)toast._t=setTimeout(()=>{t.hidden=true;if(toast._update)toast._update()},5000);
}
async function appVersion(){try{const k=(await caches.keys()).find(k=>k.startsWith("tic-shell-"));return k?k.slice(10):"not cached"}catch(e){return"unknown"}}
$("#toast-x").addEventListener("click",()=>{$("#toast").hidden=true;toast._update=null});
function drawInstall(){
  const can=!!PWA.prompt&&!PWA.standalone;
  $("#set-install").hidden=!can;
  $("#set-install-hint").innerHTML=INAPP?Ic("check")+" You're using the Android app. It updates itself whenever the course does."
    :PWA.standalone?Ic("check")+" You're using the installed app. Your progress is shared with this site in the browser."
    :can?"Adds the course to your home screen. It opens full screen and works offline."
    :PWA.ios?"On iPhone or iPad: open this site in Safari, tap Share, then “Add to Home Screen”."
    :!PWA.web?"Open the course website to install it as an app."
    :"Android: in Chrome, open the ⋮ menu and tap “Install app” (or “Add to Home screen”). Computer: use the install icon in the address bar.";
}
async function doInstall(){
  if(!PWA.prompt)return;const ev=PWA.prompt;PWA.prompt=null;
  try{await ev.prompt();await ev.userChoice}catch(e){}
  drawInstall();
}
$("#set-install").addEventListener("click",doInstall);
if(PWA.web&&"serviceWorker" in navigator){$("#set-update").hidden=false;$("#set-update").addEventListener("click",()=>PWA.check&&PWA.check());appVersion().then(v=>{$("#set-version").textContent=" Version "+v})}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();if(INAPP)return;PWA.prompt=e;drawInstall()});
addEventListener("appinstalled",()=>{PWA.prompt=null;drawInstall();toast("Installed! Open “Interview Prep” from your home screen.");keepData()});
function keepData(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}}
if(PWA.standalone)keepData();
drawInstall();
// ============ Android app: the widget, the daily reminder and haptics ============
// The app keeps a small summary for its home-screen widget and daily notification: course %, the next lesson,
// reviews due and the streak. It stays on the phone.
function appSummary(){
  const all=courseLessons(),cs=all.map(l=>l.c),M=progMap(cs),nx=all.find(l=>M.get(l.c.id).s<2);
  return{pct:Math.round(avgF(cs,M)*100),done:cs.filter(c=>M.get(c.id).s>=2).length,total:cs.length,
    next:nx?{id:nx.c.id,num:nx.num,t:nx.c.n}:null,due:dueQs().length,streak:streak(),today:!!alog[today()],day:today()};
}
const HASAPP=k=>INAPP&&window.TICApp&&typeof TICApp[k]==="function";
let sumT=0;
function pushSummary(now){
  if(!HASAPP("setSummary"))return;clearTimeout(sumT);
  sumT=setTimeout(()=>{try{TICApp.setSummary(JSON.stringify(appSummary()))}catch(e){}},now?0:2000);
}
store.onSet(k=>{if(/^(cst|solved|mcq|srs|alog|xatt|xdone)$/.test(k))pushSummary()});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pushSummary(true)});
// Settings → Data & app → Daily reminder (only in the app)
function setupDaily(){
  const row=$("#set-daily")&&$("#set-daily").closest(".srow");if(!row)return;
  row.hidden=!HASAPP("setDaily");if(row.hidden)return;
  const d=Object.assign({on:false,t:"19:00"},store.local("_daily")||{});
  const draw=msg=>{$$("#set-daily [data-dv]").forEach(b=>{const on=(b.dataset.dv==="1")===d.on;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});$("#set-dtime").value=d.t;$("#set-dtime").disabled=!d.on;if(msg!=null)$("#set-dmsg").textContent=msg};
  const apply=()=>{store.local("_daily",d);const[h,m]=d.t.split(":").map(Number);try{TICApp.setDaily(d.on,h||19,m||0)}catch(e){}pushSummary(true)};
  window.TICDaily=ok=>{if(!ok){d.on=false;store.local("_daily",d);draw("Notifications are blocked for the app. Allow them in your phone's Settings → Apps → Tech Interview → Notifications, then turn this on again.")}else draw(d.on?`On: every day at ${d.t}, unless you've already studied.`:"Off.")};
  $("#set-daily").addEventListener("click",e=>{const b=e.target.closest("[data-dv]");if(!b)return;d.on=b.dataset.dv==="1";haptic("press");draw(d.on?`On: every day at ${d.t}, unless you've already studied.`:"Off.");apply()});
  $("#set-dtime").addEventListener("change",e=>{if(!/^\d\d:\d\d$/.test(e.target.value))return;d.t=e.target.value;draw(`On: every day at ${d.t}, unless you've already studied.`);apply()});
  draw(d.on?`On: every day at ${d.t}, unless you've already studied.`:"");
}
setupDaily();pushSummary();
(function setupAppVer(){
  const row=$("#set-appver")&&$("#set-appver").closest(".srow");if(!row)return;
  row.hidden=!HASAPP("checkUpdate");if(row.hidden)return;
  try{$("#set-appv").textContent="Version "+TICApp.version()}catch(e){}
  $("#set-appchk").addEventListener("click",()=>{haptic("press");try{TICApp.checkUpdate()}catch(e){}});
})();
if(PWA.web&&"serviceWorker" in navigator){
  // Updates: a new release installs in the background, then takes over:
  // - at once if the app was just opened and not touched yet, or comes back after 10+ minutes away
  //   (code is saved as you type, and the address keeps your place);
  // - otherwise a "Reload" offer stays on screen (other messages don't replace it for good).
  let switching=false,touched=false,hiddenAt=0;const boot=Date.now();
  addEventListener("pointerdown",()=>{touched=true},{capture:true,once:true});
  addEventListener("keydown",()=>{touched=true},{capture:true,once:true});
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!switching)return;updStage(3);updBar(1,true);setTimeout(()=>location.reload(),$("#upd").hidden?60:380)});
  // a release downloading in the background: the thin bar at the top fills as its files arrive
  // (only for people who already have the app; a first visit installs quietly)
  navigator.serviceWorker.addEventListener("message",e=>{const d=e.data||{};if(d.type!=="tic-upd"||!navigator.serviceWorker.controller||!d.total)return;updBar(d.done/d.total)});
  // remember where the learner is, so the reloaded page opens on the same spot
  const apply=w=>{switching=true;savePlace();updStage(1);if($("#upd").hidden)updBar(.9,true);
    Promise.race([typeof SYNC!=="undefined"&&SYNC.flush?SYNC.flush():null,new Promise(r=>setTimeout(r,2500))]).catch(()=>{}).then(()=>{updStage(2);w.postMessage("skipWaiting")})};
  const fresh=()=>!touched&&Date.now()-boot<20000;
  // A new release: a pop-up over the page with one button. Progress is already saved as you go.
  const offer=w=>{if(fresh())return apply(w);updModal(w)};
  function updModal(w){
    const m=$("#upd");if(!m.hidden&&m._w===w)return;m._w=w;
    $("#upd-ask").hidden=false;$("#upd-wait").hidden=true;m.hidden=false;updStage(0);
    const b=$("#updbar");if(b&&!b.hidden)updBar(1);
    $("#upd-go").onclick=()=>{$("#upd-ask").hidden=true;$("#upd-wait").hidden=false;apply(w)};
    setTimeout(()=>$("#upd-go").focus(),50);
  }
  // keep keyboard focus inside the pop-up; Escape does nothing
  document.addEventListener("keydown",e=>{const m=$("#upd");if(m.hidden)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation()}if(e.key==="Tab"){e.preventDefault();const b=$("#upd-go");if(!$("#upd-ask").hidden)b.focus()}},true);
  const startSW=()=>{
    navigator.serviceWorker.register("sw.js").then(reg=>{
      PWA.reg=reg;
      if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
      reg.addEventListener("updatefound",()=>{const w=reg.installing;if(!w)return;
        w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller)offer(w)})});
      setInterval(()=>reg.update().catch(()=>{}),60*60*1000);
      // Android keeps an installed app alive in the background: look for a new release each time it comes back
      document.addEventListener("visibilitychange",()=>{
        if(document.hidden){hiddenAt=Date.now();return}
        const away=hiddenAt&&Date.now()-hiddenAt>10*60*1000;
        if(away&&reg.waiting&&navigator.serviceWorker.controller)return apply(reg.waiting);
        reg.update().catch(()=>{});
      });
    }).catch(e=>console.warn("service worker",e));
  };
  // Settings → "Check for updates": shows the version and fetches a new one if there is one
  PWA.check=async()=>{
    const reg=PWA.reg||await navigator.serviceWorker.getRegistration();
    if(!reg){toast("Updates work on the course website, after it has loaded once.");return}
    toast("Checking for a new version…");
    try{await reg.update()}catch(e){toast("Couldn't check: you seem to be offline.");return}
    const w=reg.waiting||reg.installing;
    if(!w){toast("You have the latest version ("+(await appVersion())+").");return}
    if(w.state==="installed")return updModal(w);
    w.addEventListener("statechange",()=>{if(w.state==="installed")updModal(w)});
  };
  if(document.readyState==="complete")startSW();else addEventListener("load",startSW);
}
