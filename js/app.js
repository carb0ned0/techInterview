"use strict";
// ============ extra snippets (patterns) ============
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

print(PizzaBuilder().with_size("large").add("olives").add("mushrooms").with_crust("stuffed").build())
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
});

// ============ helpers ============
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
let done=store.get("done",{}), solved=store.get("solved",{});
const FS={s:[12.5,19],m:[13.5,21],l:[15,23],xl:[16.5,25]};
// Every setting and its default. Settings → "Reset settings" goes back to these.
const DEFSET={theme:"light",accent:"deep",icons:"one",icoStr:70,ts:"m",font:"hanken",density:"comfy",width:"normal",anim:"auto",
  haptic:true,sb:true,edge:false,sub:true,hdr_solved:true,hdr_cd:true,hdr_mock:true,hdr_sync:true,hero:true,prio:true,diff:true,
  fs:"m",edTheme:"dark",ln:true,wrap:false,close:true,indent:0,activeLine:true,suggest:true,xkeys:"auto",
  timer:true,tmode:null,hints:"closed",confirmReset:true,celebrate:true,hideSolved:false,line:"today",afterAC:"next",
  focusBar:false,focusSide:false,focusToc:false,focusProg:false,focusNav:false,
  play:"simple",form:"read",recall:true,lesson:"full",ask:"tap",spot:"",spLast:true,spAns:true,date:"",vsrc:"auto",vinst:"yewtu.be"};
const SET=Object.assign({},DEFSET),takeSet=o=>{for(const k in SET)if(!(k in o)&&!(k in DEFSET))delete SET[k];for(const k in o)if(DEFSET[k]==null||typeof o[k]===typeof DEFSET[k])SET[k]=o[k]};takeSet(store.get("settings",{}));   // a value of another kind than the default is damaged
if(SET.tmode==null)SET.tmode=+store.get("tmode",0)||0;
// In January 2027 the first chapter moved to the interview part, and the ones before its new place got another number. MOVE.old: this device has data from before.
// It is asked once, at the first start since then, before anything is saved. MOVE.t: when that was.
const MOVE=(()=>{const K="tic-device:order";try{
  let v=localStorage.getItem(K);if(!v){const old=Object.keys(localStorage).some(k=>/^(tic|isprint|tic-device):/.test(k)&&k!=="tic:_migrated");localStorage.setItem(K,v=(old?"old ":"new ")+Date.now());return{old,t:+v.slice(4),first:true}}
  return{old:v.startsWith("old"),t:+v.slice(4)||0}}catch(e){return{old:false,t:0}}})();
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

// ============ editor ============
// An editor listens to the window: one whose page was drawn anew is let go, or it would keep the old page in memory
const EDS=new Set(),dropEds=()=>EDS.forEach(e=>{if(!e.ta.isConnected){EDS.delete(e);if(e.view)e.view.destroy()}});
const edPrefs=()=>({dark:SET.edTheme!=="light",lineNumbers:SET.ln,wrap:SET.wrap,closeBrackets:SET.close,activeLine:SET.activeLine,suggest:SET.suggest,indent:SET.indent||0});
// [label, action, spoken name]
const XKEYS=[["⇥",{cmd:"tab"},"Tab"],["⇤",{cmd:"outdent"},"Outdent"],["()",{ins:"()",pair:1}],["[]",{ins:"[]",pair:1}],["{}",{ins:"{}",pair:1}],
  [":",{ins:":"}],["=",{ins:"="}],["\"\"",{ins:'""',pair:1},"Quotes"],["'",{ins:"'"}],["_",{ins:"_"}],["#",{ins:"# "}],["<",{ins:"<"}],[">",{ins:">"}],
  ["←",{cmd:"left"},"Left"],["→",{cmd:"right"},"Right"],["↶",{cmd:"undo"},"Undo"]];
const edFont=()=>(FS[SET.fs]||FS.m)[0];
// the editor's search box comes with words of its own, all in small letters. Ours take their place as soon as it opens
const FINDW={next:"Next",previous:"Previous",all:"Select all","match case":"Match case",regexp:"Regex","by word":"Whole words",replace:"Replace","replace all":"Replace all"};
const findWords=e=>{const s=e.target.closest(".cm-search");if(s&&!s._n){s._n=1;$$("button,label",s).forEach(b=>{const t=[...b.childNodes].find(n=>n.nodeType===3&&FINDW[n.data]);if(t)t.data=FINDW[t.data]});$("[name=close]",s).setAttribute("aria-label","Close")}};
// Something above the screen (it ended at y) has just changed its height: what is on the screen stays where it is. Browsers do that themselves, but not when an element is taken out and another put in, or when more moves in the same moment
const stayAt=(e,y)=>{const d=y<0?e.getBoundingClientRect().bottom-y:0;if(Math.abs(d)>1)window.scrollBy({top:d,behavior:"instant"})};
// CodeMirror 6 editor (vendor/codemirror.js) with VS Code-style shortcuts. The file is big, so it's fetched for the first editor that's opened.
// Until it's there a plain text field takes its place, and it stays where the file can't be fetched: writing, Run and Submit work in it too.
// name: what a screen reader says after "Code editor", for pages with more than one
function mkEditor(host,{code,lang="py",key,name,onRun,onSubmit,fixedHeight,onCursor,onEdit}){
  dropEds();
  host.innerHTML=`<div class="xkeys" role="toolbar" aria-label="Extra keys">${XKEYS.map((k,i)=>`<button type="button" data-k="${i}" aria-label="${k[2]||k[0]}">${esc(k[0])}</button>`).join("")}</div><div class="cmw ${fixedHeight?"fixed":""}"></div>`;
  const w=host.querySelector(".cmw"),kb=host.querySelector(".xkeys");w.addEventListener("focusin",findWords);if(fixedHeight)host.style.flexDirection="column";
  // A lesson's exercise has a page of its own, too (WS, js/solve.js). That one goes on with what is written here, without asking
  const onChange=v=>{if(key&&v!==store.get("code:"+key,null)){store.set("code:"+key,v);if(WS&&WS.id===key&&WS.ed!==api)WS.code0=WS.ed.get()}if(onEdit)onEdit()},label="Code editor"+(name?": "+name:"");let ed=null,ta=null,esc1=false;
  // what was written in the plain field goes over as one change, so Undo leads back to the code from before; so do the selection and the place
  const start=()=>{const t=ta,on=t&&document.activeElement===t,up=t&&t.selectionDirection==="backward",was=t&&{v:t.value,a:up?t.selectionEnd:t.selectionStart,b:up?t.selectionStart:t.selectionEnd,y:t.scrollTop,x:t.scrollLeft},end=w.getBoundingClientRect().bottom;w.textContent="";ta=null;
    ed=CM.createEditor(w,{doc:code,lang,label,dark:SET.edTheme!=="light",prefs:edPrefs(),fontSize:edFont(),onRun,onSubmit,onCursor,onChange});if(!t)return;stayAt(w,end);
    if(on||was.v!==code)ed.view.dispatch(Object.assign({selection:{anchor:was.a,head:was.b}},was.v===code?{}:{changes:{from:0,to:ed.view.state.doc.length,insert:was.v}}));
    if(on)ed.focus();requestAnimationFrame(()=>{ed.view.scrollDOM.scrollTop=was.y;ed.view.scrollDOM.scrollLeft=was.x})};
  // the Tab key and the extra keys in the plain field; the browser's own commands, because they can be undone
  const plain=({cmd,ins,pair})=>{const t=ta,v=t.value,a=t.selectionStart,b=t.selectionEnd,dir=t.selectionDirection,n=+SET.indent||(lang==="js"?2:4);t.focus();
    const put=x=>{if(!(x?document.execCommand("insertText",false,x):document.execCommand("delete"))){t.setRangeText(x);onChange(t.value)}};
    if(ins){put(pair?ins[0]+v.slice(a,b)+ins[1]:ins);const c=a+(pair?1:ins.length);t.setSelectionRange(c,pair?c+b-a:c,dir)}
    else if(cmd==="undo")document.execCommand("undo");
    else if(cmd==="left"||cmd==="right"){const c=cmd==="left"?a<b?a:Math.max(0,a-1):a<b?b:b+1;t.setSelectionRange(c,c)}
    else{const l0=a&&v.lastIndexOf("\n",a-1)+1,l1=(v+"\n").indexOf("\n",b-(b>a&&v[b-1]==="\n")),old=v.slice(l0,l1),neu=cmd==="tab"?old.replace(/^/gm," ".repeat(n)):old.replace(new RegExp(`^(\\t| {1,${n}})`,"gm"),"");   // whole lines, as in the editor
      if(neu!==old){const d=neu.split("\n")[0].length-old.split("\n")[0].length;t.setSelectionRange(l0,l1);put(neu);t.setSelectionRange(Math.max(l0,a+d),Math.max(l0+neu.lastIndexOf("\n")+1,b+neu.length-old.length),dir)}}};
  if(window.CM)start();else{
    w.innerHTML=`<textarea class="cmta${SET.ln?" ln":""}" style="font-size:${edFont()}px" rows="${code.split("\n").length}" wrap="${SET.wrap?"soft":"off"}" aria-label="${esc(label)}" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>`;
    ta=w.firstChild;ta.value=code;ta.addEventListener("input",()=>onChange(ta.value));
    ta.addEventListener("keydown",e=>{const f=(e.ctrlKey||e.metaKey)&&{"'":onRun,'"':onSubmit}[e.key];if(f){e.preventDefault();f()}
      if(e.key==="Tab"&&!esc1&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();plain({cmd:e.shiftKey?"outdent":"tab"})}else if(e.key!=="Shift")esc1=e.key==="Escape"});   // Esc, then Tab: leave the field
    fetchContent("vendor/codemirror.js").then(start,()=>{})}
  const api={key,get view(){return ed&&ed.view},get ta(){return ed?ed.view.dom:ta},get:()=>ed?ed.get():ta.value,set(v){if(ed)ed.set(v);else{ta.value=v;onChange(v)}if(key)store.set("code:"+key,v)},
    focus(){ed?ed.focus():ta.focus()},find(){if(ed)ed.find()},where:()=>ed?ed.where():{line:1,col:1},relayout(pf){if(ed)ed.configure(Object.assign({fontSize:edFont()},pf||{}))}};
  // On-screen keys for phones: pointerdown + preventDefault keeps the keyboard open. A click that no finger came before is Enter, Space or a screen reader.
  let down=-1e4;const xkey=e=>{const b=e.target.closest("button[data-k]");if(!b)return;e.preventDefault();
    const k=XKEYS[+b.dataset.k][1];if(!ed)plain(k);else if(k.cmd)ed.command(k.cmd);else ed.insert(k.ins,!!k.pair)};
  kb.addEventListener("pointerdown",e=>{down=e.timeStamp;xkey(e)});
  kb.addEventListener("click",e=>{if(e.detail||e.timeStamp-down<700)e.preventDefault();else xkey(e)});
  EDS.add(api);host._ed=api;return api;
}

// ============ static code blocks ============
// --n1 is the length of the first line: where that line would run under the button, the stylesheet moves the code down
// code, a table or a list wider or higher than its box can be scrolled with the keyboard too: the box takes the focus while it has something to scroll
const WIDE=window.ResizeObserver&&new ResizeObserver(es=>es.forEach(({target:p})=>{if(p.scrollWidth>p.clientWidth+1||p.scrollHeight>p.clientHeight+1)p.tabIndex=0;else p.removeAttribute("tabindex")}));
const wideKeys=el=>{if(WIDE)$$("pre,table,.kgrid",el).forEach(p=>WIDE.observe(p))};
// The keyboard's place when the button that was pressed goes away or is switched off: the browser would start again at the top of the page.
// landOn: the answer that took its place gets the focus, so it's read out and Tab goes on from there. With see, after a key press, it also comes into sight. keepOn: the button gets it back after the work.
const landOn=(el,see)=>{if(!el)return;if(el.tabIndex<0)el.tabIndex=-1;el.focus({preventScroll:true});if(see&&el.matches(":focus-visible"))el.scrollIntoView({block:"nearest"})};
const keepOn=b=>{const on=document.activeElement===b;return()=>{if(on&&[b,document.body,null].includes(document.activeElement))b.focus({preventScroll:true})}};
function addCopy(p){const w=document.createElement("div");w.className="cpw";w.style.setProperty("--n1",[...p.textContent.split("\n",1)[0]].length);p.parentNode.insertBefore(w,p);w.appendChild(p);
  const b=document.createElement("button"),say=(t,ic,cls)=>{b.innerHTML=Ic(ic,cls);b.title=t;b.setAttribute("aria-label",t);b.classList.toggle("ok",ic==="check")};b.className="cp";b.type="button";say("Copy","copy");
  b.addEventListener("click",()=>(navigator.clipboard?navigator.clipboard.writeText(p.textContent):Promise.reject()).then(()=>{say("Copied","check","tickin");setTimeout(()=>say("Copy","copy"),1600)},()=>getSelection().selectAllChildren(p)));   // where a page may not copy, the code is at least selected
  w.appendChild(b);wideKeys(w)}
const PLAIN=new Set(["msg","b-intro"]);
function codeBlock(p,txt,lang){
  if(PLAIN.has(p.dataset.c)){p.classList.add("plain","words");p.textContent=txt}
  else p.innerHTML=`<code>${hl(txt,lang)}</code>`;
  addCopy(p);
}

// ============ PYTHON RUNNER (Pyodide in a worker, step-limited) ============
const PYURL="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
const STEP_LIMIT=2000000, PY_HARD_MS=15000, JS_MS=5000;
const H=R`
import sys, io, json, traceback, ast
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
def _yes():
    yield
import collections as _cs
_LISTY = (type({}.keys()), type({}.values()), type({}.items()), range, map, filter, zip, enumerate, reversed, type(reversed([])), type(_yes()), _cs.deque)
def _leave(code=None):
    raise SystemExit(code)   # Python's own exit() also closes the input, and every later run would miss it
def _names():
    # ready without an import, as on LeetCode; found only when the code has nothing of that name itself
    import builtins, collections, heapq, math, bisect, functools, itertools, string, random, re, operator, typing
    d = dict(vars(builtins))
    d["exit"] = d["quit"] = _leave
    for m in (collections, heapq, math, bisect, functools, itertools, string, random, re, operator, typing):
        d.setdefault(m.__name__, m)
    for m, names in ((collections, "defaultdict Counter deque OrderedDict namedtuple"), (heapq, "heappush heappop heapify heappushpop heapreplace nlargest nsmallest"), (math, "inf sqrt ceil floor gcd lcm comb"), (bisect, "bisect_left bisect_right insort"), (functools, "lru_cache cache reduce cmp_to_key partial"), (itertools, "accumulate chain combinations permutations product groupby zip_longest count cycle islice pairwise"), (string, "ascii_lowercase ascii_uppercase digits"), (typing, "List Dict Set Tuple Optional Any Union Callable Iterable Iterator Deque")):
        for n in names.split():
            if hasattr(m, n):
                d.setdefault(n, getattr(m, n))
    return d
def _solution(g, tests, setup):
    # class Solution: the way LeetCode writes it, works for functions too
    c = g.get("Solution")
    if not isinstance(c, type):
        return
    used = {n.id for t in [x[0] for x in tests] + [setup] for n in ast.walk(ast.parse(t)) if isinstance(n, ast.Name)}
    def bind(n):
        def f(*a, **k):
            return getattr(c(), n)(*a, **k)
        f.__name__ = n
        return f
    for n in used:
        if n not in g and callable(getattr(c, n, None)):
            g[n] = bind(n)
def _eq(a, b):
    # equal, but tiny rounding differences in decimals are fine, also inside lists and dicts,
    # and so is a tuple where the answer shows a list with the same values
    num = (int, float)
    if isinstance(a, num) and isinstance(b, num):
        if a == b or (a != a and b != b):
            return True
        if isinstance(a, float) or isinstance(b, float):
            return abs(a - b) <= 1e-6 * max(1.0, min(abs(a), abs(b))) < float("inf")
        return False
    if type(b) in (list, tuple) and type(a) in _LISTY:   # d.keys(), map(...), range(...): the right values in the right order
        import itertools
        a = list(itertools.islice(a, len(b) + 1))
    if type(a) in (list, tuple) and type(b) in (list, tuple):
        return len(a) == len(b) and all(_eq(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return bool(a == b) or (len(a) == len(b) and all(k in a and _eq(a[k], b[k]) for k in b))
    return bool(a == b)
def _clash(setup, g, before):
    # names the tests' own code would take over although the learner's code made something else with them
    mine = {k for k, v in g.items() if k not in before or before[k] is not v}
    out = set()
    def walk(body):
        for n in body:
            if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                names, imp = [n.name], False
            elif isinstance(n, (ast.Import, ast.ImportFrom)):
                names, imp = [(x.asname or x.name).split(".")[0] for x in n.names], True
            else:
                names, imp = [x.id for x in ast.walk(n) if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store)], False
            for k in names:
                v = g.get(k)
                if k in mine and type(v) is not type(sys) and (not imp or getattr(v, "__module__", None) == "__main__"):
                    out.add(k)
    walk(ast.parse(setup).body)
    return out
def _fresh(names, g, mine):
    # the data the tests' own code made: every test gets it as new, so an answer may sort, empty or
    # change what it is given without spoiling the next test. Objects of the learner's classes keep their state.
    import copy, collections
    plain = (int, float, complex, str, bytes, bool, type(None), range)
    box = (list, tuple, set, frozenset, dict, collections.deque, collections.Counter, collections.defaultdict, collections.OrderedDict)
    def data(v, seen):
        if id(v) in seen or isinstance(v, plain) or isinstance(v, type):
            return True
        seen.add(id(v))
        if type(v) in box:
            return all(data(x, seen) for x in (list(v) + list(v.values()) if isinstance(v, dict) else v))
        c = type(v)
        if c.__module__ != "__main__" or c.__name__ in mine or not hasattr(v, "__dict__"):
            return callable(v) and type(v) is type(_fresh) and v.__name__ not in mine
        return all(data(x, seen) for x in vars(v).values())
    old = sys.getrecursionlimit()
    keep = {}
    try:
        sys.setrecursionlimit(max(old, 5000))
        keep = {k: g[k] for k in names if k in g and not isinstance(g[k], plain) and not callable(g[k]) and data(g[k], set())}
        first = copy.deepcopy(keep)
    except Exception:
        return lambda: None
    finally:
        sys.setrecursionlimit(old)
    def again():
        for k, v in copy.deepcopy(first).items():   # the same list, filled again: a helper may hold on to it
            x = keep[k]
            if type(x) is type(v) and type(x) in (list, collections.deque):
                x.clear()
                x.extend(v)
            elif type(x) is type(v) and isinstance(x, (dict, set)):
                x.clear()
                x.update(v)
            else:
                x = v
            g[k] = x
    again.names = set(keep)
    return again
class _Own(ast.NodeTransformer):
    # f(DATA) == f(DATA): each call of the learner's function gets a copy of the tests' data
    def __init__(self, tree, mine, data):
        self.mine, self.n = mine, 0
        self.data = data | {x.id for c in ast.walk(tree) if isinstance(c, ast.comprehension) for x in ast.walk(c.target) if isinstance(x, ast.Name)}
    def hers(self, c):
        return isinstance(c, ast.Call) and isinstance(c.func, ast.Name) and c.func.id in self.mine
    def own(self, a):
        x = a
        while isinstance(x, (ast.Subscript, ast.Attribute)):
            x = x.value
        if isinstance(x, ast.Name) and x.id in self.data:
            self.n += 1
            return ast.copy_location(ast.Call(ast.Name("_own_copy", ast.Load()), [a], []), a)
        return a
    def visit_Call(self, c):
        self.generic_visit(c)
        if self.hers(c):
            c.args = [self.own(a) for a in c.args]
            for k in c.keywords:
                k.value = self.own(k.value)
        return c
def _wrapped(f):
    # the tests' helpers may call the learner's function several times with the same data
    import functools
    @functools.wraps(f)
    def w(*a, **k):
        if sys._getframe(1).f_code.co_filename == "<setup>":
            a, k = [_own_copy(x) for x in a], {n: _own_copy(x) for n, x in k.items()}
        return f(*a, **k)
    return w
_copies = [0]
def _own_copy(v):
    import copy
    _copies[0] += type(v) in (list, dict, set) or type(v).__name__ in ("deque", "Counter", "defaultdict", "OrderedDict")
    try:
        return copy.deepcopy(v) if type(v) in (list, dict, set) or type(v).__name__ in ("deque", "Counter", "defaultdict", "OrderedDict") else v
    except Exception:
        return v
def _einfo(e):
    ln, deep = None, 0
    tb = e.__traceback__
    while tb:   # not extract_tb: it looks for the text of each line, which takes a second for a deep recursion
        if tb.tb_frame.f_code.co_filename == "solution.py":
            ln, deep = tb.tb_lineno, deep + 1
        tb = tb.tb_next
    text = str(e)
    if isinstance(e, SyntaxError) and e.filename in ("solution.py", "<tests>"):
        ln, text = e.lineno if e.filename == "solution.py" else None, e.msg   # str(e) names the file and the line too
    if isinstance(e, _TLE):
        return {"type": "TLE", "msg": "Your code ran more than %s steps, so it has an endless loop or is too slow for this input. Line %s was running when it was stopped." % (format(_LIM, ","), e.args[0]), "line": e.args[0]}
    t = type(e).__name__
    msg = "%s: %s" % (t, text if len(text) <= 5000 else text[:5000] + " ...")
    if isinstance(e, RecursionError) and deep < 20:   # not this code but Python's own called itself: no number would be true
        msg = "RecursionError: your data has too many levels for one of Python's own functions. copy.deepcopy, print, str, json.dumps and == call themselves once for each level, such as each node of a long chain or each list inside a list. Write a loop of your own there, or use less deep data."
    elif isinstance(e, RecursionError):
        msg = "RecursionError: the function called itself about %s times without coming back, and Python stops there. Either the base case (the 'stop' condition) is never reached, or this input goes too deep for recursion and needs a loop." % format(round(deep, -2 if deep > 150 else -1), ",")
        if 300 < deep < 900 and sys.getrecursionlimit() >= 1000:
            msg += " Calls through @lru_cache or sorted(key=...) get only about 450 deep here. With a dict of your own for the results, about 1,000 are possible."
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
    g = {"__name__": "__main__", "__builtins__": _names()}
    old = sys.stdout
    sys.stdout = out
    sys.setrecursionlimit(1000)   # an earlier run may have set another one
    try:
        try:
            if job.get("pre"):
                exec(compile(job["pre"], "<helpers>", "exec"), g)
            before = dict(g)
            code = compile(job["src"], "solution.py", "exec")
            _traced(lambda: exec(code, g))
            _solution(g, job.get("tests", []), job.get("setup") or "")
        except BaseException as e:
            res["err"], res["out"] = _einfo(e), out.getvalue()   # with what was printed before the error
            return json.dumps(res)
        res["out"] = out.getvalue()
        again, learned = (lambda: None), {k for k, v in g.items() if k not in before or before[k] is not v}
        if job.get("setup"):
            setup = compile(job["setup"], "<setup>", "exec")
            clash = _clash(job["setup"], g, before)
            if clash:   # keep the learner's helpers working: the tests get names of their own
                mine, g = g, dict(g)
                exec(setup, g)
                mine.update({k: v for k, v in g.items() if k not in clash and k != "__builtins__"})
            else:
                exec(setup, g)
            if not job.get("keep"):
                made = {x.id for x in ast.walk(ast.parse(job["setup"])) if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store)}
                again = _fresh(made, g, learned - set(clash))
        nf = eval(job["norm"], g) if job.get("norm") else None
        for t in job.get("tests", []):
            pos = out.tell()
            r = {"call": t[0], "label": t[2] if len(t) > 2 else None}
            try:
                again()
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
            if not r["ok"] and learned and (job.get("setup") or " for " in t[0]) and not job.get("strict") and (r.get("err") or {}).get("type") != "TLE":
                # the answer may have used up the data in its first call: once more, with a copy for each call
                fns = {k: g[k] for k in learned if type(g.get(k)) is type(_run)}
                end, _copies[0] = out.tell(), 0
                try:
                    tree = ast.parse(t[0], mode="eval")
                    own = _Own(tree, learned, getattr(again, "names", set()))
                    tree = compile(ast.fix_missing_locations(own.visit(tree)), "<tests>", "eval")
                    again()
                    g["_own_copy"] = _own_copy
                    g.update({k: _wrapped(f) for k, f in fns.items()})
                    exp = eval(t[1], g)
                    got = _traced(lambda: eval(tree, g))
                    if _copies[0] and bool(_eq(nf(got), nf(exp)) if nf else _eq(got, exp)):
                        r = {"call": r["call"], "label": r["label"], "exp": repr(exp), "got": repr(got), "ok": True}
                except BaseException:
                    pass
                finally:
                    g.update(fns)
                    out.seek(end)   # what the second try printed isn't shown
                    out.truncate()
            r["out"] = out.getvalue()[pos:]
            res["tests"].append(r)
            if r.get("err") and (r["err"]["type"] == "TLE" or "Output limit" in r["err"]["msg"]):
                break
    except BaseException as e:   # the tests' own code already needs what isn't finished yet: a decorator, a class
        res["err"], res["out"] = _einfo(e), out.getvalue()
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
  // The network can go while a file is on its way, and loadPyodide would wait for that file for ever: each way in which a file comes says so when it breaks off
  const lost=e=>{if(!py)postMessage({loadFail:String(e)});throw e},watch=(o,k)=>{const f=o[k];if(f)o[k]=function(...a){return f.apply(this,a).catch(lost)}};
  watch(self,"fetch");watch(Response.prototype,"arrayBuffer");watch(WebAssembly,"instantiateStreaming");
  (LOCAL_?stdlibZip().then(z=>loadPyodide({indexURL:URL_,stdLibURL:z})):loadPyodide({indexURL:URL_}))
    .then(p=>{py=p;py.runPython(H_);postMessage({ready:true})},e=>postMessage({loadFail:String(e)}));
  let sq=false;
  onmessage=async e=>{const d=e.data;try{if(!sq&&/\bsqlite3\b/.test(d.job)){if(LOCAL_){const so=new Uint8Array(await(await fetch(URL_+"_sqlite3.wasm")).arrayBuffer());py.FS.writeFile(py.runPython("import sysconfig; sysconfig.get_paths()['purelib']")+"/_sqlite3.so",so)}else{await py.loadPackage("sqlite3");if(!py.loadedPackages.sqlite3)throw new Error("Python's part for SQL failed to load")}sq=true}postMessage({id:d.id,go:true});py.globals.set("_job",d.job);postMessage({id:d.id,r:py.runPython("_run(_job)")})}catch(err){postMessage({id:d.id,fail:String(err)})}};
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
// onStatus(false): Python itself has to load first. onStatus(true): the code starts now
function runPy(job,onStatus){
  return new Promise((resolve,reject)=>{
    let finished=false,timer=null;
    const fin=(f,v)=>{if(finished)return;finished=true;clearTimeout(timer);ACTIVE=null;f(v)};
    ACTIVE={stop(){if(pyIsReady&&W&&W._cb)killPy();fin(reject,new Stopped("Stopped"))}};
    if(!pyIsReady&&onStatus)onStatus(false);
    bootPy().then(w=>{
      if(finished)return;
      if(onStatus)onStatus(true);
      const id=++seq;
      w._cb=d=>{if(d.id!==id)return;if(d.go){timer=setTimeout(()=>{killPy();fin(reject,new HardTimeout("hard"))},PY_HARD_MS);if(onStatus)onStatus(true);return}w._cb=null;w._cbErr=null;if(d.fail){killPy();fin(reject,new Error(d.fail))}else fin(resolve,JSON.parse(d.r))};
      w._cbErr=er=>{w._cb=null;killPy();fin(reject,er)};
      w.postMessage({id,job:JSON.stringify(Object.assign({limit:STEP_LIMIT},job))});
    },err=>fin(reject,err));
  });
}
// ============ JS RUNNER (fresh worker per run, time-limited) ============
function jsWorkerMain(){
  const canon=v=>{if(typeof v==="number"&&isFinite(v)&&!Number.isInteger(v))return+v.toFixed(6);if(Array.isArray(v))return v.map(canon);if(v&&typeof v==="object"&&!(v instanceof Date)){if(v instanceof Map)return{__map:[...v.entries()].map(canon)};if(v instanceof Set)return{__set:[...v].map(canon)};const o={};for(const k of Object.keys(v).sort())o[k]=canon(v[k]);return o}return v};
  const fmt=v=>{if(v===undefined)return"undefined";if(typeof v==="function")return"[Function "+(v.name||"anonymous")+"]";if(typeof v==="number"&&!isFinite(v))return String(v);if(v instanceof Map)return"Map "+JSON.stringify([...v.entries()]);if(v instanceof Set)return"Set "+JSON.stringify([...v]);try{const s=JSON.stringify(v);return s===undefined?String(v):s}catch(e){return String(v)}};
  const einfo=err=>{const st=String(err&&err.stack||"");const m=st.match(/<anonymous>:(\d+):(\d+)/);const ln=m?+m[1]-2:null;const name=err&&err.name||"Error";return{type:name,msg:name+": "+(err&&err.message||String(err))+(ln&&ln>0?"  (line "+ln+")":""),line:ln}};
  onmessage=e=>{
    const d=e.data,res={tests:[],err:null,out:""};let buf="";
    const log=(...a)=>{buf+=a.map(x=>typeof x==="string"?x:fmt(x)).join(" ")+"\n";if(buf.length>20000){buf=buf.slice(0,20000);throw new Error("Output limit reached: more than 20,000 characters logged (console.log inside an endless loop?)")}};
    const con={log,error:log,warn:log,info:log};
    let ev;const make=()=>new Function("console",d.src+"\n;"+(d.setup||"")+"\n;return (__c)=>eval(__c)")(con);
    try{ev=make()}
    catch(err){res.err=einfo(err);res.out=buf;postMessage(res);return}
    res.out=buf;
    const nf=d.norm?ev("("+d.norm+")"):null;
    for(const t of d.tests){const pos=buf.length,r={call:t[0],label:t[2]||null};
      try{const exp=ev("("+t[1]+")");r.exp=fmt(exp);const got=ev(t[0]);r.got=fmt(got);
        const a=nf?nf(got):got,b=nf?nf(exp):exp;r.ok=JSON.stringify(canon(a))===JSON.stringify(canon(b))&&fmt(a)!=="undefined"===(fmt(b)!=="undefined")}
      catch(err){r.ok=false;r.err=einfo(err)}
      const end=buf.length;
      if(!r.ok&&d.setup)try{   // an earlier test may have used up shared data: once more with everything new
        const e2=make(),n2=d.norm?e2("("+d.norm+")"):null,exp=e2("("+t[1]+")"),got=e2(t[0]),a=n2?n2(got):got,b=n2?n2(exp):exp;
        if(JSON.stringify(canon(a))===JSON.stringify(canon(b))&&(fmt(a)!=="undefined")===(fmt(b)!=="undefined")){r.ok=true;r.exp=fmt(exp);r.got=fmt(got);delete r.err}}catch(err){}
      buf=buf.slice(0,end);   // what the second try logged isn't shown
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
// One run at a time. A run goes on when you leave its page, but it gives way to one that you start elsewhere: Run would do nothing there, for as long as Python loads
let RUNAT=null;
const running=out=>{if(ACTIVE&&RUNAT!==out)stopActive();if(ACTIVE)return true;RUNAT=out;return false};

// ============ friendly error hints ============
function friendly(msg){
  if(/^TLE|Time Limit/.test(msg))return"Look for a <code>while</code> loop whose condition never becomes false (did you forget <code>i += 1</code> or <code>l += 1</code>?), or a binary search that sets <code>lo = mid</code> instead of <code>mid + 1</code>.";
  if(/Output limit/.test(msg))return"You're printing inside a loop that never ends. Remove the print or fix the loop condition.";
  if(/^SystemExit/.test(msg))return"<code>exit()</code> ends the whole program. To leave a function early, use <code>return</code>.";
  if(/RecursionError|Maximum call stack/.test(msg))return"Every recursive function needs a base case that returns without calling itself, and each call must move towards it.";
  if(/IndentationError|TabError/.test(msg))return"Indentation problem: every line inside a <code>def</code>/<code>if</code>/<code>for</code> needs the same 4-space indent.";
  if(/invalid (non-printable )?character/.test(msg))return"Python can't read one character in this line. It often comes along with code copied from a web page: a curly quote, or a space that isn't an ordinary one. Type the quotes and the spaces again.";
  if(/SyntaxError/.test(msg))return"Syntax error: look for a missing colon (<code>:</code>) after def/if/for/while, an unclosed bracket or quote, or <code>=</code> where you meant <code>==</code>.";
  if(/NameError|ReferenceError/.test(msg))return"A name is used before it's defined, or it's misspelled. Names are case-sensitive, and the function name must match the one in the starter code.";
  if(/IndexError/.test(msg))return"You read past the end of a list (off by one?) or popped an empty stack. Check <code>if stack:</code> before popping.";
  if(/KeyError/.test(msg))return"That key isn't in the dictionary. Use <code>d.get(k, 0)</code>, or check <code>k in d</code> first.";
  if(/AttributeError: 'NoneType'/.test(msg))return"You did <code>something.attr</code> where <code>something</code> is <code>None</code>, for example <code>node.next</code> when node is None. Check for None first.";
  if(/AttributeError/.test(msg))return"That object doesn't have that method or attribute. Check the spelling, and whether it's a list, dict or str.";
  if(/TypeError: 'NoneType'/.test(msg))return"Something is <code>None</code> where a value was expected. Did a function forget to <code>return</code>?";
  if(/TypeError/.test(msg))return"Wrong kind of value: for example adding a str to an int, calling with the wrong number of arguments, or forgetting <code>self</code> in a method.";
  if(/OSError: \[Errno 29\]/.test(msg))return"<code>input()</code> can't ask for anything here. Use what your function is given, or write the value into the code.";
  if(/ZeroDivisionError/.test(msg))return"Division by zero. Handle the empty or zero case first.";
  if(/ValueError/.test(msg))return"A function got a value it can't use, such as <code>int('abc')</code>, or a <code>ValueError</code> your own code raised.";
  if(/UnboundLocalError/.test(msg))return"You assign to this variable inside the function, so Python treats it as local. Set it before you use it.";
  return"Read the last line of the error first. It says what went wrong and where.";
}
function errHTML(err){const tle=err.type==="TLE"||/Output limit/.test(err.msg);return`<div class="errbox${tle?" tle":""}">${esc(err.msg)}</div>`+errHint(err)}
const errHint=err=>`<div class="fhint">${Ic("idea")}<span>${friendly(err.type==="TLE"?"TLE":err.msg)}</span></div>`;
// ---------- while a run works ----------
// For the first moment only the old answer goes dim: most runs are over by then, and a flash of "Running" helps nobody. After
// that the logo climbs beside a line that says what happens; from then on only the words change, so the logo never starts again.
// say: the same words for a screen reader. box: what goes around it all.
// seen(): false while something else stands in its place, such as the test cases; again() draws it when it comes back there.
function waitIn(out,title,sub="",say=()=>{},box=h=>h,seen=()=>true){
  let late=0,slow=0,on=false,now=[];
  const draw=()=>{if(!on||!seen())return;out.classList.remove("old");out.innerHTML=box(`<div class="wverd">${Lgo("busy",44)}<div><b class="vbusy">${esc(now[0])}</b><p class="small">${esc(now[1])}</p></div></div>`)};
  const show=(t,x)=>{if(on&&now[0]===t&&now[1]===x)return;const b=on&&$(".vbusy",out);on=true;now=[t,x];if(b){b.textContent=t;b.nextElementSibling.textContent=x}else draw();say(t+". "+x)};
  const run=()=>{clearTimeout(slow);if(on)show(title,sub);else if(!late)late=setTimeout(()=>show(title,sub),160)};
  out.classList.add("old");run();
  return{status(ready){if(ready)return run();clearTimeout(late);show("Getting Python ready","The first time takes a few seconds.");slow=setTimeout(()=>show("Getting Python ready","Still loading. On a slow connection this can take a minute."),12000)},
    again:draw,end(){clearTimeout(late);clearTimeout(slow);out.classList.remove("old")}};
}
// The buttons meanwhile: Stop takes the place of the one that started the run, but only when there is time to press it. The keyboard
// goes along, and at the end back to the button it had pressed. Returns what puts them back.
function busyBtns(go,stop,also=[]){
  const all=[go,...also],from=all.find(b=>b===document.activeElement),back=all.map(keepOn),t=setTimeout(()=>{const on=from&&[from,document.body,null].includes(document.activeElement);go.hidden=true;stop.hidden=false;if(on)stop.focus({preventScroll:true})},400);all.forEach(b=>{b.disabled=true});
  return()=>{clearTimeout(t);go.hidden=false;all.forEach(b=>{b.disabled=false});if(document.activeElement===stop)(from||go).focus({preventScroll:true});stop.hidden=true;back.forEach(f=>f())};
}

// ============ scratch editors (run without tests) ============
// Run looks as it does in the workspace: a page has several of them, and they are never what leads
function scratch(d){
  const k=d.dataset.scratch,seed=d.dataset.seed,lang=d.dataset.lang||"py";
  const init=seed?C[seed]:(lang==="js"?"// write JavaScript here, then press Run\nconsole.log(\"hello\");\n":"# write Python here, then press Run\nprint(\"hello\")\n");
  d.innerHTML=`<div class="edh"></div><div class="acts"><button data-a="run">${Ic("play")} Run</button><button class="stop" data-a="stop" hidden>${Ic("stop")} Stop</button><button class="qbtn" data-a="reset">${seed?"Restore original":"Clear"}</button><span class="small">Ctrl+' runs · <a href="#" data-keys>shortcuts</a></span></div><div class="out" aria-live="polite"></div>`;
  const out=$(".out",d),bRun=$('[data-a="run"]',d),bStop=$('[data-a="stop"]',d);
  const go=async()=>{
    if(running(out))return;
    const back=busyBtns(bRun,bStop),wait=waitIn(out,"Running","",undefined,h=>`<div class="con">${h}</div>`);let ran=performance.now();   // the time shown starts when the code does, not while Python loads
    try{
      const r=lang==="js"?await runJS({src:ed.get(),tests:[]}):await runPy({src:ed.get(),tests:[]},ready=>{if(ready)ran=performance.now();wait.status(ready)});
      const ms=Math.round(performance.now()-ran);if(r.err&&/^SystemExit: (None|0|)( {2}\(line \d+\))?$/.test(r.err.msg))r.err=null;   // exit() is an ordinary end, exit("No such file") isn't
      out.innerHTML=`<div class="con"><div class="conh ${r.err?"bad":"ok"}">${Ic(r.err?"warn":"check")}${r.err?"Stopped with an error":"Finished"} · ${inTime(ms)}</div>${r.out?`<pre>${esc(r.out)}</pre>`:r.err?"":`<div class="small">(no output: use ${lang==="js"?"console.log":"print"}() to see values)</div>`}${r.err?errHTML(r.err):""}</div>`;
    }catch(e){out.innerHTML=`<div class="con">${runFail(e)}</div>`}
    finally{wait.end();back()}
  };
  const ed=mkEditor($(".edh",d),{code:store.get("code:"+k,init),lang,key:k,name:d.dataset.name,onRun:go});
  bRun.addEventListener("click",go);
  bStop.addEventListener("click",stopActive);
  $('[data-a="reset"]',d).addEventListener("click",()=>{const now=ed.get(),to=seed?C[seed]:"";if(SET.confirmReset&&now.trim()&&now!==init&&!confirm(seed?"Restore the original? Your code here will be replaced.":"Clear this box? Your code here will be deleted."))return;ed.set(to);out.innerHTML=""});
}
// A lesson's exercise (fill the blanks / fix the bug), checked by its tests right inside the lesson.
function mountExercise(box,p,onDone){
  if(!box)return;const lang=isJS(p)?"js":"py";
  box.innerHTML=`<div class="exq"><b>${esc(p.t)}</b>${p.kind?`<div class="kindtip k-${p.kind}">${KTIP[p.kind]||""}</div>`:""}${descHTML(p)}</div>${exampleHTML(p)}${givenHTML(p)}${helpersHTML(p)}<div class="edh"></div><div class="acts"><button class="go" data-a="chk">${Ic("check")} Check</button><button class="stop" data-a="stop" hidden>${Ic("stop")} Stop</button><button data-a="reset">${Ic("reset")} Start over</button><span class="small exst"><span></span> · <a href="#solve-${p.id}">open full screen</a></span></div><div class="out" aria-live="polite"></div>`;
  const out=$(".out",box),b=$('[data-a="chk"]',box),bStop=$('[data-a="stop"]',box);wideKeys(box);
  const tick=box._tick=()=>{$(".exst>span",box).innerHTML=solved[p.id]?Ic("done")+" Done":p.T.length+" tests"};tick();   // also when it was solved in another tab
  const go=async()=>{
    if(running(out))return;const back=busyBtns(b,bStop),wait=waitIn(out,"Running",p.T.length+" tests");let ran=performance.now();
    try{const r=lang==="js"?await runJS({src:ed.get(),tests:p.T,setup:p.setup||"",norm:p.norm||""}):await runPy({src:ed.get(),tests:p.T,norm:p.norm||"",setup:p.setup||"",pre:preOf(p),strict:strictOf(p)},ready=>{if(ready)ran=performance.now();wait.status(ready)});
      out.innerHTML=resultHTML(r,true,Math.round(performance.now()-ran),p.T.length);wireCases(out,true);
      if(!r.err&&r.tests.length===p.T.length&&r.tests.every(t=>t.ok)){if(!solved[p.id]){solved[p.id]=true;store.set("solved",solved);logActivity("s");drawHeader()}
        tick();if(p.why)out.insertAdjacentHTML("beforeend",`<div class="call tip"><b>Why it works:</b> ${p.why}</div>`);
        out.insertAdjacentHTML("beforeend",`<details class="exsol"><summary><b>Show the reference solution</b>${Ic("chevd")}</summary><pre class="solcode"></pre></details>`);codeBlock($(".exsol .solcode",out),p.sol||"",lang);cheer(out);if(onDone)onDone();if(!out.getClientRects().length)refreshView()}}
    catch(e){out.innerHTML=runFail(e)}finally{wait.end();back()}};
  const ed=mkEditor($(".edh",box),{code:store.get("code:"+p.id,starter(p)),lang,key:p.id,name:p.t,onRun:go,onSubmit:go});
  b.addEventListener("click",go);bStop.addEventListener("click",stopActive);
  $('[data-a="reset"]',box).addEventListener("click",()=>{if(!SET.confirmReset||ed.get()===starter(p)||confirm("Start over? Your code here will be replaced."))ed.set(starter(p))});
}
// Chrome has no room for as many calls inside each other as Python allows, if they go through @lru_cache: then all of Python breaks off, not only the code
const tooDeep=e=>/maximum call stack|too much recursion/i.test(e&&e.message||"");
function runFail(e){
  if(tooDeep(e))return verdHTML("bad","warn","Runtime Error")+errHTML({type:"RecursionError",msg:"RecursionError: the function called itself about 450 times without coming back, and there is no room for more. Either the base case (the 'stop' condition) is never reached, or this input goes too deep for recursion and needs a loop. Calls through @lru_cache or sorted(key=...) get only about 450 deep here. With a dict of your own for the results, about 1,000 are possible."});
  if(e instanceof Stopped)return verdHTML("mute","stop","Stopped","You stopped the run. The next one starts fresh.");
  if(e instanceof HardTimeout)return`${verdHTML("warn","clock","Time Limit Exceeded")}${errHTML({type:"TLE",msg:"Your code ran for more than "+(e.message==="js"?JS_MS:PY_HARD_MS)/1000+" seconds and was stopped. This is usually an endless loop, or one huge calculation."})}`;
  const m=String(e.message||e),off=/failed to load/.test(m);
  return verdHTML("bad","warn",off?"Python didn't load":"Could not run",off?"Check your internet connection, then press Run again.":"")+`<div class="errbox">${esc(m)}</div><p class="small">${off?"":"Press Run again. "}As a backup, there is an online Python on the <a href="#res">Resources page</a>.</p>`;
}

// ============ quizzes ============
const qs=store.get("quiz",{});
function mountQuiz(d){const id=d.dataset.quiz,Q=QZ[id];if(!Q)return;
  d.innerHTML=Q.map((q,i)=>`<div class="q" data-q="${id}-${i}"><p id="qz-${id}-${i}">${i+1}. ${q.html?q.q:esc(q.q)}</p>${q.c?`<pre class="qcode"><code>${hl(q.c,q.lang||"py")}</code></pre>`:""}<div class="opts" role="group" aria-labelledby="qz-${id}-${i}">${optOrder(q.o,q.q).map((j,n)=>`<button type="button" class="mopt" data-opt="${j}"><span class="ml"><i>${"ABCDEFGH"[n]}</i></span><span class="mt">${esc(q.o[j])}</span></button>`).join("")}</div><div class="why" hidden></div></div>`).join("")+`<div class="sc" id="sc-${id}"></div>`;
  Q.forEach((q,i)=>{const prev=qs[id+"-"+i];if(prev!=null)qmark(d,id,i,prev)});qscore(id);
  d.onclick=e=>{if(e.target.closest("[data-qreset]")){Q.forEach((q,i)=>delete qs[id+"-"+i]);store.set("quiz",qs);mountQuiz(d);const b=$("[data-opt]",d);landOn(b);b.scrollIntoView({block:"center",behavior:Motion.full()?"smooth":"auto"});return}   // the button is gone: on from the first question
    const b=e.target.closest("button[data-opt]");if(!b)return;const qd=b.closest(".q"),i=+qd.dataset.q.split("-").pop();if(qs[id+"-"+i]!=null)return;qs[id+"-"+i]=+b.dataset.opt;store.set("quiz",qs);qmark(d,id,i,+b.dataset.opt);qscore(id);landOn($(".why",qd),true)};
}
function qmark(d,id,i,j){const q=QZ[id][i],qd=$(`[data-q="${id}-${i}"]`,d);$$("button[data-opt]",qd).forEach(b=>{const k=+b.dataset.opt,r=k===q.a,x=k===j&&!r;b.classList.toggle("right",r);b.classList.toggle("wrong",x);b.disabled=true;$(".ml",b).insertAdjacentHTML("beforeend",r?Ic("check","tickin")+'<span class="vh">Right answer: </span>':x?Ic("close")+'<span class="vh">Your answer: </span>':"")});const w=$(".why",qd);w.hidden=false;w.innerHTML=(j===q.a?"<b>Correct.</b> ":"<b>Not quite.</b> ")+esc(q.w)}
function qscore(id){const Q=QZ[id],a=Q.filter((q,i)=>qs[id+"-"+i]!=null),c=Q.filter((q,i)=>qs[id+"-"+i]===q.a).length;$("#sc-"+id).innerHTML=a.length?`<p><b>${c} of ${Q.length} right.</b>${a.length===Q.length&&c<Q.length-1?" Re-read the explanations for the ones you missed.":""}</p><button type="button" class="qbtn" data-qreset>${Ic("reset")} Reset answers</button>`:""}

// ============ progress ============
function topicStats(tp){const ps=PB.filter(p=>p.tp===tp);return{n:ps.length,s:ps.filter(p=>solved[p.id]).length}}
function prStats(pr){const ps=PB.filter(p=>p.pr===pr);return{n:ps.length,s:ps.filter(p=>solved[p.id]).length}}
function pbar(s,n,key){const w=n?s>=n?100:Math.min(99,Math.round(s/n*100)):0;return`<div class="pbar" title="${nf(s)}/${nf(n)}"${key?` data-g="${key}" data-v="${w}"`:""}><span style="width:${w}%"></span></div>`}   // key: its name for grow() (js/atlas.js), which moves it from the value seen last
// .lg: words the bar leaves out when it's narrow
function drawHeader(){const n=PB.filter(p=>solved[p.id]).length,a=$("#hc-solved");a.innerHTML=`${Ic("done")}<span>${nf(n)}<span class="lg"> / ${nf(PB.length)}</span> solved</span>`;a.title=`${nf(n)} of ${nf(PB.length)} problems solved: to the practice arena`;if(curView)drawNav(curView)}
// The bar's hairline comes as soon as something has scrolled under it. A point at the very top of the page is watched for that, so scrolling itself costs nothing.
(()=>{const m=document.createElement("i");m.className="topmark";document.body.prepend(m);if("IntersectionObserver" in window)new IntersectionObserver(l=>$("header.top").classList.toggle("scr",!l[l.length-1].isIntersecting)).observe(m)})();
// Pointing at the logo, in the bar or on the course's front page: the mark climbs one step, once. Two copies move up together, and the second arrives where the first one was, so it ends as it began.
document.addEventListener("pointerover",e=>{
  const g=e.target.closest&&e.target.closest("svg.logo"),a=g&&!g.contains(e.relatedTarget)&&$("path:last-of-type",g);if(!a||e.pointerType==="touch"||!Motion.full()||a.getAnimations().length)return;
  const b=a.cloneNode(),o={duration:640,easing:Motion.EASE};a.after(b);
  a.animate([{transform:"none",opacity:1},{opacity:1,offset:.5},{transform:"translate(28px,-28px)",opacity:0}],o);
  b.animate([{transform:"translate(-28px,28px)",opacity:0},{opacity:1,offset:.5},{transform:"none",opacity:1}],o).onfinish=()=>b.remove();
});
// The window for your own path (js/mypath.js) is fetched when it's asked for the first time.
const editPath=()=>(typeof PATHED!=="undefined"?Promise.resolve():fetchContent("js/mypath.js")).then(()=>PATHED.open(),()=>toast("This couldn't load: you seem to be offline."));
// The search (js/find.js) is fetched when it's asked for the first time: by the field in the bar, by Ctrl+K or ⌘K anywhere, by "/" where nothing is being typed.
// What you type until it's there isn't lost and doesn't land on the page: the search opens with it.
(()=>{
  const b=$("#find-btn"),mac=/Mac|iP(hone|ad|od)/.test(navigator.platform),here=()=>typeof FIND!=="undefined",get=()=>here()?Promise.resolve():fetchContent("js/find.js");let typed=null;
  const keep=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopPropagation();if(e.key==="Backspace")typed=typed.slice(0,-1);else if(e.key.length===1)typed+=e.key};
  const open=(ed=false)=>{   // ed: to be arranged
    if(here()){FIND.open("",ed===true);return}if(typed!==null)return;typed="";
    const spin=document.createElement("i"),t=setTimeout(()=>b.prepend(spin),200);spin.className="spin";addEventListener("keydown",keep,true);
    get().then(()=>FIND.open(typed,ed===true),()=>toast("The search couldn't load: you seem to be offline.")).finally(()=>{typed=null;clearTimeout(t);spin.remove();removeEventListener("keydown",keep,true)})};
  b.addEventListener("click",open);for(const t of ["pointerenter","focus"])b.addEventListener(t,()=>{get().catch(()=>{})},{once:true});   // on its way before the finger is down
  document.addEventListener("click",e=>{if(e.target.closest("[data-find-edit]"))open(true)});
  if(mac){$("kbd",b).textContent="⌘ K";b.setAttribute("aria-keyshortcuts","Meta+K /")}
  document.addEventListener("keydown",e=>{
    if(e.defaultPrevented||e.isComposing||e.altKey||!e.target.closest)return;   // the code editor may have used the key
    if((mac?e.metaKey:e.ctrlKey)&&!e.shiftKey&&(/^k$/i.test(e.key)||e.code==="KeyK"&&!/^[a-z]$/i.test(e.key))){e.preventDefault();const d=$("#find");if(e.repeat)return;if(d&&d.open)d.close();else open()}
    else if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.target.closest("input,textarea,select,[contenteditable],.cm-editor,dialog")){e.preventDefault();open()}
  });
})();

// ============ navigation & routing ============
const VIEWS=[["course","The course"],["home","Today's plan"],["atlas","Tech map"],["drill","Question drill"],["tracker","Tracker"],["coach","AI coach"],["trends","Tech & AI trends"],["roadmap","DSA roadmap"],["python","Python basics"],["method","Solve method"],["topics","DSA topics"],["arena","Practice arena"],["oop","OOP"],["patterns","Design patterns"],["lld","LLD recipe"],["designs","LLD designs"],["behav","Behavioural"],["mock","Mock interview"],["cheat","Cheat sheet"],["res","Resources"]];
const ALIAS={plan:"home",hash:"t-arrays",two:"t-two",stack:"t-stack",run:"t-window",parking:"d-parking",library:"d-library",practice:"designs"};
const ORDER=["python","method","t-warm","t-arrays","t-strings","t-two","t-stack","t-practical","t-oopcode","oop","patterns","lld","designs","t-window","t-sort","t-ll","t-tree","t-bsearch","t-heap","t-graph","t-dp","t-back","t-greedy","t-matrix","t-math","t-advanced","behav","mock","cheat","res"];
function viewName(id){const v=VIEWS.find(v=>v[0]===id);if(v)return v[1];if(id.startsWith("dom-")&&DI[id.slice(4)])return DI[id.slice(4)].n;if(id.startsWith("c-")&&CI[id.slice(2).split("/")[0]])return CI[id.slice(2).split("/")[0]].n;if(id.startsWith("ch-")){const ch=chAt(id.slice(3));if(ch)return ch.ch.n}if(id.startsWith("t-")&&TP[id.slice(2)])return TP[id.slice(2)].n;const d=DES.find(d=>"d-"+d.id===id);return d?d.t:id}
// a problem opened from its lesson and a chapter's checkpoint belong to a place in the course
const navLesson=id=>id.startsWith("c-")?lessonInfo(id.slice(2).split("/")[0]):id.startsWith("solve-")&&PCTX==="lesson"?lessonOfProb(id.slice(6)):null;
function navOf(id){const L=navLesson(id);if(L)return"ch-"+L.ch.at;if(id.startsWith("cp-"))return"ch-"+id.slice(3);if(id.startsWith("solve-"))return"arena";if(/^(c|dom)-/.test(id))return"atlas";if(id.startsWith("t-"))return"topics";if(id.startsWith("d-"))return"designs";return id}
// The menu is a spine: how far you are and the way on, today, then the one path of the course, then everything else.
const SIDE=[["",["home","tracker"]],["Learn",["course","@parts"]],["Practise",["arena","drill","mock","coach"]],["More",["@more","@tools"]]];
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
// A new page: the mark of where you are glides from the old row to the new one. It's a part of the row itself, so it stays with it when a part folds or the panel scrolls.
let NAVAT=null,NAVAS=null;const NAVF={};   // where the mark was, for which page, and which parts were folded or unfolded by hand
function drawNavNow(){
  navWait=0;if(NAVAS!==curView){NAVAS=curView;const p=courseTree().find(x=>x.ch.some(ch=>"ch-"+ch.at===navOf(curView||"")));if(p)delete NAVF[p.pi];if(MOREPAGES.includes(navOf(curView||"")))delete NAVF.more}   // the part you come to is always open
  drawNav(curView);const a=navRow(),was=NAVAT;if(!a){NAVAT=null;return}
  const y=NAVAT=a.offsetTop;navSee(a);if(was===null||was===y||DRAWER.narrow()&&!DRAWER.which()||!Motion.some())return;
  a.animate(Motion.full()?[{transform:`translateY(${was-y}px)`},{transform:"none"}]:[{opacity:0},{opacity:1}],{duration:Motion.full()?420:160,easing:Motion.EASE,pseudoElement:"::before"});
}
const navShown=e=>{const d=e.closest("details:not([open])");return!d||e.parentNode===d&&e.localName==="summary"};
const navRow=()=>$$("#nav .on,#nav .here>summary").find(a=>navShown(a)&&(a.localName!=="summary"||!a.parentNode.open));   // in a part folded by hand, the part's own row
// Your row is always in view: from the top if it fits there, else with some of the way behind and ahead of it.
// The head isn't left half cut off by the last page's longer menu, unless the pointer is in here: then nothing moves from under it.
function navSee(a,anew){
  const s=$("#side"),H=s.clientHeight,y=a?a.offsetTop:0,h=a?a.offsetHeight:0,cut=s.scrollTop&&s.scrollTop<90&&y+h<H-24&&!s.matches(":hover");if(!H||!anew&&!cut&&y>=s.scrollTop+4&&y+h<=s.scrollTop+H-4)return;
  s.scrollTop=y+h<H-24?0:y-H*.42;
}
// Opened by its button, the menu is laid down row by row. (After a swipe it's all there already.)
function navRise(){
  if(!Motion.full())return;const s=$("#side"),top=s.scrollTop,end=top+s.clientHeight;let i=0;
  for(const e of $$(".sbhd,.sbgo,.sgrp,.si,.sl,summary",s)){if(!navShown(e))continue;const y=e.offsetTop;if(y+e.offsetHeight<top)continue;if(y>end)break;
    e.animate([{opacity:0,transform:"translate(-10px,12px)"},{opacity:1,transform:"none"}],{duration:360,delay:40+Math.min(i++,14)*12,easing:Motion.EASE,fill:"backwards"})}
}
// The menu is made of blocks: the head, the groups, the nine parts. Only a block that changed is drawn again, so most saved changes and most steps
// to the next page cost next to nothing, and what you folded, point at or stand on stays as it is.
const NAVB=[],NV={nm:t=>`<span class="nm">${t}</span>`,ct:(t,cls="")=>t?`<span class="ct${cls}">${t}</span>`:"",pip:(z,f)=>`<span class="pip s${z}" style="--f:${f.toFixed(2)}" aria-hidden="true"></span>`};
let NAVC=-1;   // how far the ring in the head is filled
function drawNav(cur){
  const {nm,ct}=NV,id=cur||"",act=navOf(id),L=navLesson(id),curL=L&&L.c.id,sv=PB.filter(p=>solved[p.id]).length,B=[];
  const MP=myPath(),all=courseLessons(),M=progMap(all.map(l=>l.c)),mine=MP.ls,ld=mine.filter(l=>M.get(l.c.id).s>=2).length,cf=avgF(mine.map(l=>l.c),M);
  const nx=mine.find(l=>M.get(l.c.id).s<2),due=dueQs().length,stk=streak(),here=!!nx&&nx.c.id===curL&&id.startsWith("c-");
  const now=` aria-current="${/^(c-|ch-)/.test(id)||id===act?"page":"location"}"`;
  const si=(to,mark,label,extra="",cls=to===act?" on":"")=>`<a class="si${cls}" href="#${to}"${cls===" on"?now:""}>${mark}${nm(label)}${extra}</a>`;
  // how far you are, and the way on
  B.push(`<div class="sbcard"><div class="sbhd">${ringSVG(cf,46,(MP.own?"Your path ":"Course ")+p100(cf)+"% done")}<a class="sbtop" href="${MP.own?"#tracker":"#course"}">${ld} of ${mine.length} lessons</a>${stk?`<span class="sbfl" title="${stk}-day streak">${Ic("fire")}${stk}<span class="vh">-day streak</span></span>`:""}<div class="sbst"><span title="${nf(sv)} of ${nf(PB.length)} problems solved">${nf(sv)} solved</span>${due?`<a href="#drill" data-due>${nf(due)} to review</a>`:""}</div></div>
  ${nx?`<a class="sbgo${here?" here":""}" href="#c-${nx.c.id}" title="${nx.num} ${esc(nx.c.n)}">${nic(here?"lesson":"play")}<span><small>${here?"You're here":unbegun(nx)?"Start here":"Continue"}</small><b>${nx.num} ${esc(nx.c.n)}</b></span></a>`:`<span class="sbgo done">${nic("party")}<span><small>All ${mine.length} lessons</small><b>${MP.own?"Your path is finished":"Course complete"}</b></span></span>`}${lineOn("side")?pathLine("side"):""}</div>`);
  for(const [g,ids] of SIDE){
    let h=g?`<div class="sgrp">${g}</div>`:"";
    for(const x of ids){
      if(x==="@parts"||SET["nav_"+x]===false)continue;
      if(x==="@more"){
        h+=`<details class="smore${MOREPAGES.includes(act)?" here":""}" data-f="more"${NAVF.more??MOREPAGES.includes(act)?" open":""}><summary>${nic("chev")}${nm("Reference pages")}</summary>`;
        for(const m of MOREPAGES)if(SET["nav_"+m]!==false){
          // the section you're in lists its topics or designs (Settings → Layout → Topic lists in sidebar)
          const sub=m===act&&SET.sub?m==="topics"?TOPICS.map(t=>{const s=topicStats(t.id);return["t-"+t.id,t.n,s.s===s.n,s.s+"/"+s.n]}):m==="designs"?DES.map(d=>["d-"+d.id,d.t,done["d-"+d.id],""]):[]:[];
          h+=si(m,nic(m),esc(viewName(m)),"",sub.some(t=>t[0]===id)?" in":undefined)+sub.map(([to,n,ok,c])=>`<a class="sl${to===id?" on":""}" href="#${to}" title="${esc(n)}"${to===id?` aria-current="page"`:""}><span class="nic">${ok?Ic("check"):""}</span>${nm(esc(n))}${ct(c)}</a>`).join("")}
        h+=`</details>`}
      else if(x==="@tools")   // on small phones the top bar has no room for the sync button: it's here
        h+=($("#sync-btn").hidden||!SET.hdr_sync?"":`<button type="button" class="si" id="nav-sync">${nic("sync")}${nm("Sync")}<span class="ct"></span></button>`)+`<button type="button" class="si" data-open-settings>${nic("set")}${nm("Settings")}</button>`;
      else h+=si(x,nic(x),esc(viewName(x)),x==="drill"?due?ct(nf(due)," badge"):"":x!=="course"&&done[x]?ct(Ic("check")):"");
    }
    B.push(`<div class="sblk">${h}</div>`);if(ids.includes("@parts"))for(const P of courseTree())B.push(navPart(P,act,curL,M,now));
  }
  const nav=$("#nav"),f=nav.contains(document.activeElement)?document.activeElement:null,key=f&&(f.getAttribute("href")||f.parentNode.dataset.f||f.id);
  B.forEach((h,i)=>{if(NAVB[i]===h)return;NAVB[i]=h;const t=document.createElement("template");t.innerHTML=h;const e=t.content.firstChild,old=nav.children[i];if(old)old.replaceWith(e);else nav.append(e);
    if(i)return;
    // the ring fills once, when the app opens; later it grows from where it was, and only if there is progress
    const arc=$(".rfg",e),C=97.39;if(NAVC>=0){arc.style.animation="none";if(NAVC!==cf&&Motion.full())arc.animate([{strokeDasharray:`${NAVC*C} ${C}`},{}],{duration:900,easing:Motion.EASE})}NAVC=cf});
  navSync();
  if(f&&!f.isConnected){const e=$$("a,button,summary",nav).filter(e=>(e.getAttribute("href")||e.parentNode.dataset.f||e.id)===key);(e.find(x=>x.className===f.className)||e[0]||nav).focus({preventScroll:true})}   // its row was drawn again: the keyboard stays there
}
// One part: its chapters, and the lessons of the chapter you're in, are stops on one line. Behind everything that's done the line is coloured: so far you've come.
function navPart({p,pi,ch:chs},act,curL,M,now){
  const {nm,ct,pip}=NV,here=chs.some(ch=>act==="ch-"+ch.at),pf=avgF(chs.flatMap(ch=>ch.ls),M);let up=false,h="",nw=0;
  const stop=(cls,to,on,dn,title,mark,no,name,extra="")=>{h+=`<a class="${cls}${up?" up":""}${dn?" dn":""}${on?" on":""}" href="#${to}" title="${title}"${on?now:""}>${mark}${nm(`<span class="nno">${no}</span>${name}`)}${extra}</a>`;up=dn};
  for(const ch of chs){
    const X=chState(ch),d=X.d,open=act==="ch-"+ch.at,z=c=>{const x=M.get(c.id);return x.s>=2?x.s:x.S.f>0?1:0};   // finished = every lesson and the checkpoint
    stop("si sub"+(open&&curL?" in":""),"ch-"+ch.at,open&&!curL,open?z(ch.ls[0])>1:X.done,esc(ch.ch.n)+(X.done?": finished":X.all?": lessons done, checkpoint left":""),pip(X.s,Math.min(X.p,.8)),ch.no,esc(ch.ch.n),ct(d?(X.all&&!X.done?Ic("flag")+" ":"")+d+"/"+ch.ls.length:""));
    if(open)nw=`${ch.no}.${ch.ls.length}`.length-.5;   // 4.9 and 4.10: the names begin in one column
    if(open)ch.ls.forEach((c,i)=>{const s=z(c);stop("sl","c-"+c.id,c.id===curL,s>1&&(i<ch.ls.length-1||X.all),`${ch.no}.${i+1} ${esc(c.n)}`,pip(s,M.get(c.id).S.f),`${ch.no}.${i+1}`,esc(c.n),s?`<span class="vh">, ${s>1?"done":"started"}</span>`:"")});
  }
  return`<details class="spart${here?" here":""}" data-f="${pi}"${NAVF[pi]??here?" open":""}><summary title="${esc(p.n)}">${Ic("chev","nic "+partFam({p}))}${nm(esc(p.n))}${ct(chs.every(ch=>chState(ch).done)?Ic("check"):pf>0?Math.min(99,Math.round(pf*100))+"%":"")}</summary><div class="spath"${nw?` style="--nw:${nw}ch"`:""}>${h}</div></details>`;
}
// The Sync row says what the button in the bar shows, and presses it.
function navSync(){const r=$("#nav-sync .ct"),b=$("#sync-btn");if(r)r.textContent={off:"Off",busy:"Syncing…",err:"Not synced",pend:"Waiting",ok:"Up to date"}[b.dataset.s]||"Off"}
new MutationObserver(navSync).observe($("#sync-btn"),{attributes:true,attributeFilter:["data-s"]});
$("#nav").addEventListener("click",e=>{
  if(e.target.closest("#nav-sync")){$("#sync-btn").click();return}
  const s=e.target.closest("summary");if(s)NAVF[s.parentNode.dataset.f]=!s.parentNode.open;   // before the browser folds it: remembered until you leave
});
// Code editors and problem tables are built when their page is first shown, not at launch.
function mountShown(sec){
  $$("[data-plist]",sec).forEach(d=>{if(d._draw&&!d.firstChild)d._draw()});
  if(sec.id!=="concept")$$("[data-scratch]:not([data-lazy])",sec).forEach(d=>{if(!d.firstChild)scratch(d)});
}
let curView=null;
const XROUTES=[],TITLE=document.title;
// Where the keyboard goes on: at the page's heading. On a phone a problem shows one of its three panes, and on a tab like Hints its title isn't to be seen: then in the pane
const headOf=()=>{const h=$(".view.on h1");return h&&h.offsetHeight>1||!curView.startsWith("solve-")?h:["#ws-left","#solve .wed","#ws-con"].map(k=>$(k)).find(e=>e&&e.offsetHeight)};
$("#skip").addEventListener("click",()=>{const h=headOf();if(h){landOn(h);h.scrollIntoView({block:"center",behavior:"instant"})}});
// The page in the address. A link that was cut off in the middle of a letter (é is written %C3%A9 there) can't be decoded: it is taken as it stands
const addr=()=>{const h=location.hash.slice(1);try{return decodeURIComponent(h)}catch(e){return h}};
function route(){
  let id=addr();if(id.split(/[-/]/).some(w=>w in{}))id="course";else if(ALIAS[id])id=ALIAS[id];   // "constructor" and such would be found in every list
  if(/^c[hp]-\d/.test(id)){const to=chAddr(id,oldStep());if(to!==id){id=to;try{history.replaceState(history.state,"","#"+to)}catch(e){}}}   // a number leads there too, and becomes the name
  if(!HIST.move)foldsNote();HIST.at=performance.now();
  const cut=id.indexOf("/");PART=cut>0?id.slice(cut+1):null;if(cut>0&&!id.startsWith("c-"))id=id.slice(0,cut);   // #page/part: a part of a page; openPart finds it once the page is drawn. A lesson keeps the part in its name
  if(id==="arena")PCTX="arena";else if(/^(c-|ch-|course$|home$|dom-)/.test(id))PCTX="lesson";else{const e=HIST.move?HIST.s[HIST.i]:HIST.s.find(e=>e.k===(history.state||{}).tic);if(e&&e.p)PCTX=e.p}   // back at a problem, or loaded again: as it was opened
  const xr=XROUTES.find(r=>id.startsWith(r.pre)&&r.ok(id.slice(r.pre.length)));
  // Back while How to play is open: with its page gone nobody could see it, but it would still block the whole site. A message that stands in it stays
  $$(".view dialog[open]").forEach(d=>{const t=$("#toast",d);if(t)document.body.append(t);d.close()});
  if(xr){xr.open(id.slice(xr.pre.length))}
  else if(id.startsWith("solve-")&&PBI[id.slice(6)]){openSolve(id.slice(6))}
  else if(!document.getElementById(id)||!document.getElementById(id).classList.contains("view")||id==="domain"||id==="concept"||id==="chapter"||id==="solve")id="course";
  const secId=xr?xr.sec:id.startsWith("solve-")?"solve":id;
  $$(".view").forEach(v=>v.classList.toggle("on",v.id===secId));pauseVids();
  const sec=document.getElementById(secId);if(sec&&sec._onShow)sec._onShow();
  const was=curView;document.body.classList.toggle("on-solve",id.startsWith("solve-"));document.documentElement.classList.toggle("on-code",id.startsWith("solve-"));document.documentElement.classList.toggle("on-lesson",secId==="concept");DRAWER.close();curView=id;if(toast.on&&toast.on!==id)toastEnd();navSoon();if(sec)mountShown(sec);PIN.ahead(sec);setTimeout(drawToc,60);
  const box=xr&&id.includes("/")&&document.getElementById(id.split("/")[1]),bh=box&&$("h2,[role=heading]",box),part=bh&&bh.getBoundingClientRect().top-box.getBoundingClientRect().top<60?bh:box;   // the part that is asked for: its heading, as in the contents
  if(!(xr&&id.includes("/"))){if(was!==null)window.scrollTo(0,0)}   // not on the first page: after a reload the browser may have put it back to its place already
  else if(!was||was.split("/")[0]!==id.split("/")[0])window.scrollTo({top:part?part.getBoundingClientRect().top+scrollY-stickyOffset():0,behavior:"instant"});   // another page opens at that part at once, not at its top first
  // The page's name goes into the window title. The keyboard and a screen reader go on from its heading.
  const h1=sec&&$("h1",sec);
  const name=h1?h1.textContent.trim().replace(/\s+/g," "):"";
  document.title=name&&id!=="course"?name+" · Tech Interview":TITLE;
  const from=histNote(PART&&!id.includes("/")?id+"/"+PART:id);   // a part that a link led to is a place of its own: Back returns to where you were on the page
  if(was!==null&&was!==id&&!$("dialog[open]"))landOn(id.startsWith("solve-")&&$("#solve .ws.max .wed")||from||(part?bh||part:headOf()));
  // Not after a reload: the browser finds the old place by the block that stood at the top of the screen. While that one still rises, the page would slip a few pixels, with every reload again
  if(was!==id&&!PART&&!(xr&&id.includes("/"))&&(was!==null||!/reload|back/.test((performance.getEntriesByType("navigation")[0]||{}).type)))Motion.enter(sec);
}
// Tapping a link inside an open panel: let the panel finish closing, then build the page. Doing both at once
// makes the panel stutter, as building a lesson keeps the phone busy.
let routeT=0;
// While a page loads again the browser scrolls it to where it was. Not when the app knows better
const ownPlace=()=>{if(document.readyState==="complete")return;history.scrollRestoration="manual";addEventListener("load",()=>setTimeout(()=>{history.scrollRestoration="auto"},50),{once:true})};
addEventListener("hashchange",()=>{clearTimeout(routeT);
  ownPlace();   // reloaded, and gone on before everything was there: the browser's place is the one on the other page
  const e=HIST.s[HIST.i],s=history.state;if(e&&!HIST.move&&e.u===location.hash&&s&&s.tic===e.k)return;   // two steps at once: the first of the two events has led here already, and the place on the page is being put back
  if(DRAWER.which()&&Motion.some()){DRAWER.close();routeT=setTimeout(route,210)}else route()});
// ============ drawers: the menu on the left, the page's contents on the right ============
// Phones and the Android app: swipe right (or ☰) for the menu, swipe left (or the contents button) for
// the page's contents. Both open below the top bar, which stays usable. Back closes them.
// Wide screens keep the menu as a column.
const DRAWER={
  narrow:()=>matchMedia("(max-width:1000px)").matches||document.body.classList.contains("on-solve"),   // the coding page needs the width: the menu slides over it
  peek:false,   // opened by the mouse at the screen's edge: no dimming, no focus change, closes when the mouse leaves
  open(w,swiped,peek){if(w==="side"&&!this.narrow()&&!(peek&&!FOCUS.side()))return;
    this.peek=!!peek;document.body.classList.toggle("edge-peek",!!peek);const was=this.which();if(w==="side"&&navWait)drawNavNow();
    document.body.classList.toggle("sb-open",w==="side");document.body.classList.toggle("toc-open",w==="toc");this.sync();
    if(w==="toc"){const t=$("#toc");tocSpy(1);t.classList.remove("tocin");if(!swiped){void t.offsetWidth;t.classList.add("tocin")}}   // after a swipe the entries are already on screen: don't fade them in again
    if(peek)return;
    if(was!==w)haptic("press");
    if(w==="side"&&!swiped&&was!==w){navSee(navRow(),true);navRise()}
    const f=w==="toc"?swiped?$("#toc"):$("#toc .tocl.on")||$("#toc-x"):null;if(f)setTimeout(()=>f.focus({preventScroll:true}),60)},
  close(){const was=this.which();this.peek=false;document.body.classList.remove("sb-open","toc-open","edge-peek");this.sync();return was},
  which(){return document.body.classList.contains("sb-open")?"side":document.body.classList.contains("toc-open")?"toc":null},
  sync(){const w=this.which();$("#sb-toggle").setAttribute("aria-expanded",w==="side"||FOCUS.side()&&!this.narrow());$("#toc-btn").setAttribute("aria-expanded",w==="toc"||PIN.on())}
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
// A code word with a hyphen, such as --force or max-age, stays in one piece: browsers like to end a line right after the hyphen. So does a short one with a space, such as k = 3
const onePiece=c=>{const x=c.textContent,sp=/\s/.test(x),ok=w=>w.length>2&&w.length<21&&w.includes("-"),short=sp&&x.length<13;if(!short&&!x.includes("-")||c.closest("pre,td,th,.exs"))return;
  if(short)c.classList.add("nb");else if(!sp){if(ok(x))c.classList.add("nb")}else if(!c.children.length)c.innerHTML=x.split(/(\s+)/).map(w=>ok(w)?`<span class="nb">${esc(w)}</span>`:esc(w)).join("")};
// Code, keys and values stay as they are when the browser translates the page: with another word for "return" nothing runs, and Copy would copy that word
const asIs=n=>{const C="pre,code,kbd,.io,.sqx,.wins .v";if(n.matches(C))n.translate=false;for(const c of n.querySelectorAll(C))c.translate=false};asIs(document.documentElement);
new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)if(n.nodeType===1){asIs(n);for(const c of n.localName==="code"?[n]:n.getElementsByTagName("code"))onePiece(c)}}).observe(document.documentElement,{childList:true,subtree:true});
const smooth=()=>document.documentElement.dataset.anim==="full"&&!matchMedia("(prefers-reduced-motion: reduce)").matches;   // may the page itself move: scroll and glide? Gentle only fades
// how much of the top of the window is covered by sticky bars (top bar, lesson bar)
function stickyOffset(){const bar=document.querySelector(".view.on .lbar");return topH()+(bar&&getComputedStyle(bar).position==="sticky"?bar.offsetHeight:0)+12}
const topH=()=>document.documentElement.matches(".fmode:not(.f-bar)")?0:$("header.top").offsetHeight;   // in full screen the top bar has slid out of the window
function jumpTo(t){
  if(!t)return;if(typeof mountLater==="function")mountLater();const y=t.getBoundingClientRect().top+scrollY-stickyOffset();
  // far away: snap to one screen short of it, then glide the rest (a long smooth scroll feels slow)
  const far=innerHeight*1.5;if(smooth()&&Math.abs(y-scrollY)>far)window.scrollTo({top:Math.max(0,y+(y>scrollY?-1:1)*innerHeight*.8),behavior:"auto"});
  window.scrollTo({top:Math.max(0,y),behavior:smooth()?"smooth":"auto"});
  const h=$("h2,h3,[role=heading]",t);if(h&&h.offsetParent&&h.getBoundingClientRect().top-t.getBoundingClientRect().top<60)t=h;landOn(t);   // Tab goes on from there
  if(t.offsetHeight>innerHeight*.6)return;t.classList.remove("tocflash");void t.offsetWidth;t.classList.add("tocflash");setTimeout(()=>t.classList.remove("tocflash"),1500);
}
// ---------- the contents as a column ----------
// From 1100 px the contents can be pinned: they become a column at the right and the page makes room for it.
// Wide screens start pinned, as there is empty space beside the text anyway. Remembered on this device only
// (never synced: a laptop and a big monitor want different things).
const PIN={
  can:()=>innerWidth>=1100,
  pref(){if(this.own!=null)return this.own;try{const v=localStorage.getItem("tic-device:pin");return v==null?null:v==="1"}catch(e){return null}},
  want(){if(!this.can())return false;if(FOCUS.on)return!!SET.focusToc;const p=this.pref();return p==null?innerWidth>=1360:p},
  on:()=>document.body.classList.contains("toc-pinned"),
  // The column comes and goes with the page, not a moment after it: whether a page has contents can be told before it is laid out. drawToc() then looks closer
  ahead(v){if(GLIDE)GLIDE.end();const n=!v||v.id==="solve"?0:/^co(ncept|urse)$/.test(v.id)?6:/^ch-/.test(curView)?$$(".lrow",v).length*3:$$("h1,h2,h3",v).filter(x=>!x.closest("details:not([open]),.updcard,.donecard,dialog")&&(!x.checkVisibility||x.checkVisibility())).length;
    $("#toc-btn").hidden=n<6;if(n<6)$("#toc-rail").hidden=true;this.draw()},
  draw(){$("#focus-toc").hidden=$("#toc-btn").hidden;if(GLIDE){GLIDE.late=1;return}   // the contents are drawn while a column still comes or goes: it finishes first, or the page would jump
    const t=$("#toc"),on=this.want()&&!$("#toc-btn").hidden,was=this.on(),gone=was&&!on;
    if(gone)t.style.transition="none";document.body.classList.toggle("toc-pinned",on);if(gone){void getComputedStyle(t).opacity;t.style.transition=""}   // a column that goes is gone: the card it turns into would be seen fading
    if(on&&DRAWER.which()==="toc")DRAWER.close();
    const b=$("#toc .tocpin");if(b){b.title=on?"Unpin: hide the contents":"Pin: keep the contents open beside the page";b.setAttribute("aria-label",b.title);b.setAttribute("aria-pressed",on)}
    $("#toc-btn").setAttribute("aria-expanded",on||DRAWER.which()==="toc");if(on!==was){RAILON=null;nextTwice()}},
  set(on){
    if(FOCUS.on){FOCUS.show("focusToc",on);if(!on)[$("#toc-btn"),$("#focus-x")].find(shown).focus({preventScroll:true});return}   // in full screen the column is one of the things to show
    try{localStorage.setItem("tic-device:pin",on?"1":"0");this.own=null}catch(e){this.own=on}   // own: where the browser stores nothing
    const t=$("#toc"),card=DRAWER.which()==="toc"&&t.getBoundingClientRect();
    if(on)glide(t,"marginRight",true,()=>{this.draw();tocSpy(1)},card);
    else{const keys=t.contains(document.activeElement);glide(t,"marginRight",false,()=>{this.draw();if(keys)$("#toc-btn").focus({preventScroll:true})})}
  }
};
// ---------- full screen: only the page ----------
// The top bar, the menu, the contents, the progress and the way to the neighbours step aside. A round button stays in a corner: its small
// menu (#focus-menu) brings single things back (SHOW: remembered as settings) and leads out. Esc, Android's Back and a reload lead out too:
// nobody should have to look for a menu that they hid last week. The browser's own full screen comes on top where it is allowed
// (not on an iPhone, in a frame that forbids it, in the Android app): the mode doesn't wait for it and doesn't need it.
const FOCUS={on:false,real:false,G:[],
  SHOW:[["focusBar","Top bar","f-bar"],["focusSide","Menu","f-side"],["focusToc","Contents","f-toc"],["focusProg","Progress","f-prog"],["focusNav","Previous and next","f-nav"]],
  side:()=>!!(FOCUS.on?SET.focusSide:SET.sb),   // is the menu a column beside the page, where there is room for one?
  cols:()=>FOCUS.G.filter(([e])=>getComputedStyle(e).position==="sticky"),
  // the classes that the styles go by: what is hidden at once, and the menu's column, which goes when it has slid out
  cls(){const h=document.documentElement.classList;h.toggle("fmode",this.on);for(const[k,,c]of this.SHOW)h.toggle(c,this.on&&!!SET[k]);
    for(const b of $$("#focus-menu [role=switch]")){const v=!!SET[b.dataset.k];b.classList.toggle("on",v);b.setAttribute("aria-checked",v)}},
  sideCls(){const c=document.body.classList;c.toggle("sb-hidden",!this.side());c.toggle("edge-on",!!SET.edge&&!this.on);DRAWER.sync()},
  // what you read and how far down the window it stands. put() brings it back there
  spot(){const a=readingSpot(stickyOffset());return a&&[a,a.getBoundingClientRect().top]},
  put(s){if(!s||!s[0].getClientRects().length)return;const d=s[0].getBoundingClientRect().top-s[1];if(Math.abs(d)>.5)window.scrollBy({top:d,behavior:"instant"})},
  // from what is shown to what should be, while the line you read stays where it is
  turn(s=this.spot()){
    if(GLIDE)GLIDE.end();const top=()=>{const e=$(".view.on h1")||$(".view.on");return e?e.getBoundingClientRect().top:0},y=s?0:top(),stuck=e=>getComputedStyle(e).position==="sticky"&&e.offsetWidth>0;
    const S=$("#side"),T=$("#toc"),now=[stuck(S),PIN.on()];this.cls();this.put(s);if(restick)restick();
    // at the top of a page there is no line to keep: the page glides up into the room of the bar
    if(!s&&smooth()){const d=y-top();if(Math.abs(d)>1)$("main.wrap").animate([{transform:`translateY(${d}px)`},{transform:"none"}],{duration:340,easing:Motion.EASE})}
    const want=[!DRAWER.narrow()&&this.side(),PIN.want()&&!$("#toc-btn").hidden],C=[[S,"marginLeft"],[T,"marginRight"]],come=C.filter((c,i)=>want[i]&&!now[i]),go=C.filter((c,i)=>now[i]&&!want[i]);
    const done=()=>{this.sideCls();PIN.draw();if(come.length)tocSpy(1)};this.G=come.length?come:go;
    if(this.G.length)glide(this.cols,"",!!come.length,done);else done();this.hold(s)},
  // The window changes its size a moment after the browser's full screen comes or goes: the same line stays, unless you went on yourself
  hold(s){if(!s)return;const E=["wheel","touchmove","keydown","pointerdown"],put=()=>{if(!GLIDE)this.put(s)},off=()=>{clearTimeout(t);removeEventListener("resize",put);for(const k of E)removeEventListener(k,off)},t=setTimeout(off,1200);
    addEventListener("resize",put);for(const k of E)addEventListener(k,off,{passive:true})},
  set(on,s){
    if(on===this.on)return;
    DRAWER.close();const box=$("#focus-box"),at=document.activeElement,keys=at&&at!==document.body&&at.matches(":focus-visible"),stay=!on&&at&&at!==document.body&&!box.contains(at);   // Esc while the keyboard stands in the text: it stays there
    if(!$("#focus-menu").hidden)$("#focus-x").click();
    this.on=on;this.turn(s);haptic("press");this.wake();
    if(on){if(keys)$("#focus-x").focus({preventScroll:true});speak("Full screen. Esc leaves it.");this.N=setTimeout(()=>this.note(),900);const r=document.documentElement;
      try{const p=r.requestFullscreen&&r.requestFullscreen({navigationUI:"hide"});if(p)p.then(()=>{this.real=true;if(this.on)this.keep();else this.out()},()=>{})}catch(e){}
    }else{this.out();const f=!stay&&[$("#toc .toct[data-do=focus]"),$("#set-btn")].find(shown);if(f)f.focus({preventScroll:true})}
    setupSettings.mark()
  },
  // In its own full screen the browser takes Esc for itself and ends everything, whatever is open. Where it lets us (Chrome, Edge), the key comes
  // to the page, which closes the small menu, a window or the large editor first; held down, it still ends it. Never where that would ask the reader something
  async keep(){const k=navigator.keyboard;if(!k||!k.lock)return;
    try{const q=await navigator.permissions.query({name:"keyboard-lock"}).catch(()=>null);if(this.real&&(!q||q.state==="granted")){await k.lock(["Escape"]);if(!this.real)k.unlock()}}catch(e){}},
  free(){this.real=false;const k=navigator.keyboard;if(k&&k.unlock)k.unlock()},
  out(){if(!this.real)return;this.free();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})},
  // one thing comes or goes: from the small menu, the settings, or the thing's own button
  show(k,v){SET[k]=v;store.set("settings",SET);if(this.on)this.turn();else this.cls();setupSettings.mark()},
  // the small menu lists only what this page has, at this size. What is off is laid out for a moment, unseen, to find out; Settings lists all five
  fit(){const h=document.documentElement.classList,has=(c,q)=>{const on=h.contains(c);h.add(c);const r=$$(".view.on :is("+q+")").some(e=>e.offsetHeight>0);h.toggle(c,on);return r},
      H={focusBar:()=>$("header.top").offsetHeight>0,focusToc:()=>!$("#toc-btn").hidden,focusProg:()=>has("f-prog",".lbar,.lprog"),focusNav:()=>has("f-nav",".cnav,.lsec>.lnext,[data-done]>.next,.wnav")};
    const R=$$("#focus-menu .fxr");for(const r of R){const f=H[$("button",r).dataset.k];r.hidden=!!f&&!f()}$("#focus-menu").classList.toggle("even",R.filter(r=>!r.hidden).length%2===0)},
  // the button is quiet while you read, and clear again when you look for it
  wake(){const b=$("#focus-box");clearTimeout(this.T);b.classList.remove("quiet");if(this.on)this.T=setTimeout(()=>b.classList.add("quiet"),2600)},
  // L: where you are, noted whenever the page comes to rest. When the browser ends its full screen, the page has its new size before anybody is told
  L:null,Y:0,sized:0,note(){this.L=this.on?this.spot():null}
};
const shown=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility==="visible";
popMenu($("#focus-x"),$("#focus-menu"));
$("#focus-x").addEventListener("click",e=>{const m=$("#focus-menu");FOCUS.wake();if(m.hidden)return;FOCUS.fit();if(!e.detail)$$("button",m).find(shown).focus({preventScroll:true})});   // opened by a key: the keyboard goes in
$("#focus-menu").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.k)FOCUS.show(b.dataset.k,!SET[b.dataset.k]);else FOCUS.set(false)});
for(const w of["side","toc"])$("#focus-"+w).addEventListener("click",()=>{if(DRAWER.which()===w)return DRAWER.close();if(w==="toc")drawToc();DRAWER.open(w)});
document.addEventListener("fullscreenchange",()=>{if(document.fullscreenElement||!FOCUS.real)return;FOCUS.free();FOCUS.set(false,FOCUS.L||undefined)});
addEventListener("resize",()=>{FOCUS.sized=performance.now()});
addEventListener("scroll",()=>{if(!FOCUS.on)return;const d=scrollY-FOCUS.Y;FOCUS.Y=scrollY;
  if(performance.now()-FOCUS.sized>500){FOCUS.L=null;if(d>4&&$("#focus-menu").hidden)$("#focus-box").classList.add("quiet");else if(d<-4)FOCUS.wake()}   // not when a new size of the window moved the page
  clearTimeout(FOCUS.N);FOCUS.N=setTimeout(()=>FOCUS.note(),250)},{passive:true});
{let x=0,y=0;addEventListener("pointermove",e=>{if(!FOCUS.on||e.pointerType!=="mouse"||x===e.clientX&&y===e.clientY)return;x=e.clientX;y=e.clientY;FOCUS.wake()},{passive:true})}   // the page that moves under a resting mouse is no sign
addEventListener("pointerdown",()=>{if(FOCUS.on)FOCUS.wake()},{passive:true});
document.addEventListener("keydown",e=>{   // Esc first closes what is open and stops what runs; in a field it's the field's
  if(e.key==="Escape"&&FOCUS.on&&!e.defaultPrevented&&!DRAWER.which()&&!ACTIVE&&!$("dialog[open],.ws.max,#ws-side.open,.updmodal:not([hidden])")&&!e.target.closest(".cm-editor,textarea,input,select"))FOCUS.set(false)});
// A side column opens or closes and the page follows, re-wrapping as it goes (a long lesson takes about 2 ms a frame),
// while the line you were reading stays where it is.
let GLIDE=null;
function glide(el,side,open,apply,card){   // apply: shows the column (run first) or hides it (run at the end). el can be a function that lists several. card: where the panel floated: from there it settles into its place
  const from=GLIDE&&GLIDE.el===el?GLIDE.k:+!open;   // pressed again on its way: it turns round where it stands
  if(GLIDE)GLIDE.end();
  const html=document.documentElement,a=readingSpot(stickyOffset()),y=a?a.getBoundingClientRect().top:0;
  html.classList.add("gliding");
  if(open)apply();
  const cols=(typeof el==="function"?el():[[el,side]]).map(([e,s])=>[e,s,e.offsetWidth]).filter(c=>c[2]),done=open?null:apply,MS=smooth()&&cols.length?340:0;let raf=0;
  const stay=()=>{if(a&&a.getClientRects().length){const d=a.getBoundingClientRect().top-y;if(Math.abs(d)>.5)window.scrollBy({top:d,behavior:"instant"})}};
  const dx=card&&card.left-html.clientWidth,dy=card&&card.top-topH();
  const put=k=>{G.k=k;for(const[e,s,W]of cols){e.style[s]=(-W*(1-k)).toFixed(1)+"px";if(card)e.style.transform=`translate(${(dx*(1-k)).toFixed(1)}px,${(dy*(1-k)).toFixed(1)}px)`}stay()};
  const ease=t=>1-Math.pow(1-t,3.2);
  const G=GLIDE={el,end(){cancelAnimationFrame(raf);GLIDE=null;if(done)done();if(G.late)PIN.draw();for(const[e,s]of cols)e.style[s]=e.style.transform="";stay();html.classList.remove("gliding")}};
  if(!MS){G.end();return}
  put(from);const T0=performance.now();
  const step=now=>{if(GLIDE!==G)return;const t=Math.min(1,Math.max(0,(now-T0)/MS)),k=ease(t);put(from+(open-from)*k);if(t<1)raf=requestAnimationFrame(step);else G.end()};
  raf=requestAnimationFrame(step);
}
// what you're reading: the first block that starts below the bars, or the one that fills the screen
function readingSpot(off){
  if(scrollY<60)return null;const v=$(".view.on");if(!v)return null;let best=null;
  for(const x of v.querySelectorAll("p,li,h1,h2,h3,pre,tr,.mcq,.lrow,.pi,.call,.cm-line")){const t=x.getBoundingClientRect();if(!t.height)continue;if(t.top>=off&&t.top<innerHeight){if(x.closest(".lprog,.cnav,.lnext"))continue;return x}if(t.top<off&&t.bottom>off)best=x}
  return best;
}
let pinW=innerWidth;addEventListener("resize",()=>{if(innerWidth===pinW)return;pinW=innerWidth;if(!GLIDE)PIN.draw();tocSpy(1)});

// ============ the contents of a page ============
// One path: the page's parts hang on a thin line, its short bright piece is where you are, what lies behind you is quietly filled.
// Only the part you are in is laid out; what the reader folds by hand stays so on that page (FOLD).
// TOC: the entries from top to bottom: {el, k: how deep, n: name, g: the part it belongs to, part: its name in a link}
let TOC=[],CUR=null,PART=null,NEXTS=[],tocN=0;   // NEXTS: the page's own buttons to "Up next". tocN: headings named so far, so that no two pages use a name twice. CUR: the entry that is marked. PART: the part of the page that a link asked for
const FOLD={},pageId=()=>(curView||"").split("/")[0];
const slug=s=>s.toLowerCase().replace(/&/g," and ").replace(/['’]/g,"").replace(/[^\p{L}\p{N}]+/gu,"-").slice(0,60).replace(/^-+|-+$/g,"");
const words=el=>el.textContent.trim().replace(/\s+/g," ").slice(0,90);
function drawToc(){
  const v=$(".view.on"),list=$("#toc-list"),btn=$("#toc-btn"),page=pageId();TOC=[];if(list.dataset.page!==page){list.dataset.page=page;list.innerHTML="";tocPin=CUR=null;letGo()}   // what was pressed or held belongs to the page before
  const none=()=>{CUR=null;btn.hidden=true;$("#toc-rail").hidden=true;list.innerHTML="";if(DRAWER.which()==="toc")DRAWER.close();PIN.draw();tocEdges();openPart(v)};
  if(!v||v.id==="solve")return none();
  const c=v.id==="concept"&&page.startsWith("c-")?CI[page.slice(2)]:null,S=c&&lessonSteps(c),chap=v.id==="chapter"&&/^ch-/.test(page)?chAt(page.slice(3)):null,course=v.id==="course";
  const hs=[...v.querySelectorAll("h1, h2, h3")].filter(x=>x.offsetParent!==null&&!x.closest("details:not([open]),.updcard,.donecard,dialog"));
  for(const x of hs)if(!x.id)x.id="toc-"+(++tocN)+"-"+slug(x.textContent).slice(0,30);
  const rows=chap?[...v.querySelectorAll(".lrow")]:[];rows.forEach((x,i)=>{x.id=x.id||"les-"+(i+1)});
  if((chap?rows.length+1:hs.length)<(c||chap||course?3:6))return none();   // a short page has nothing to navigate
  // the entries, and in a lesson the parts they belong to (gs). A step whose heading is its name ("Practice") isn't listed twice
  const used={},gs=[],add=(el,k,name,part,g)=>{part=part||slug(name)||"part";if(used[part])part+="-"+(++used[part]);else used[part]=1;const t={el,k,n:name,part,g};TOC.push(t);return t};
  if(chap)rows.forEach((el,i)=>{add(el,0,chap.ls[i].n).c=chap.ls[i]});   // a chapter's outline is its lessons
  else{let last,g=null;for(const x of hs){if(x.tagName==="H1")continue;
    const lv=+x.tagName[1],sec=S&&x.closest(".lsec");
    if(sec&&sec!==last){last=sec;const st=S.st.find(y=>y.k===sec.id),own=!st||words(x).toLowerCase()===st.n.toLowerCase();g={k:sec.id,st,own,sub:[]};gs.push(g);g.head=add(own?x:sec,0,own?words(x):st.n,sec.id,g.k);if(own)continue}
    const t=add(x,g?Math.max(1,lv-(g.own?2:1)):Math.max(0,lv-2),words(x),"",g&&g.k);if(g)g.sub.push(t)}}
  // the marks are the app's own (.pip); a step that hasn't begun shows its sign
  const M=chap?progMap(chap.ls):course?progMap(courseLessons().map(l=>l.c)):null,all=M?[...M.values()]:[],pip=(s,f)=>`<i class="pip s${s}" style="--f:${(f||0).toFixed(2)}"></i>`,said=t=>`<span class="vh">, ${t}</span>`,tick=`<span class="tocchip ok">${Ic("check")}</span>`+said("done");
  const count=(d,t)=>d>=t?tick:d?`<span class="tocchip" aria-hidden="true">${d}/${t}</span>`+said(d+" of "+t+" done"):"";
  const A=(t,mark="",end="",cls="")=>`<a class="tocl k${t.k}${cls}" href="#${page}/${encodeURIComponent(t.part)}" data-tgt="${esc(t.el.id)}" data-key="${esc(t.part)}"${cls?"":` title="${esc(t.n)}"`}><span>${t.c?`<i class="tno">${chap.no}.${chap.ls.indexOf(t.c)+1}</i> `:""}${esc(t.n)}</span>${mark?`<i class="tocmk" aria-hidden="true">${mark}</i>`:""}${end}</a>`;
  const sub=t=>{const lv=t.el.closest(".plvl"),q=lv&&/(\d+)\D+(\d+)/.exec(($(".plc",lv)||{}).textContent),ex=t.el.nextElementSibling;   // what's done inside a step
    return A(t,"",q?count(+q[1],+q[2]):t.el.closest(".pz")&&PLAYER.progress(c.id).done||ex&&ex.matches(".lexr")&&solved[c.exr]?tick:"")};
  const one=t=>{if(t.c){const x=M.get(t.c.id),s=x.s>=2?x.s:x.S.f>0?1:0;return A(t,pip(s,x.S.f),s>1?said("done"):s?`<span class="tocchip">${pct(x.S.f)}</span>`:"")}
    const p=course&&t.el.closest(".cpart"),b=p&&$(".partprog b",p),f=b?parseInt(b.textContent)/100:0;return b?A(t,pip(f>=1?2:f?1:0,f),f>=1?said("done"):f?`<span class="tocchip">${pct(f)}</span>`:""):A(t)};
  const grp=({k,st,head:h,sub:s},i)=>`<div class="tocgrp${st&&st.ok?" ok":""}" data-key="${k}" style="--i:${i+1}"><div class="tocrow">${A(h,!st?($("svg.sh",h.el)||{}).outerHTML||"":st.ok?pip(2,1):st.f?pip(1,st.f):Sh(STEPSH[k]||"read"),!st?"":st.ok?said("done"):st.t>1?count(st.d,st.t):"",st?" tocstep":" tocalso")}${s.length?`<button type="button" class="toctog" aria-label="Parts of ${esc(h.n)}" aria-expanded="false" aria-controls="tocs-${k}">${Ic("chev")}</button>`:""}</div>${s.length?`<div class="tocsub" id="tocs-${k}">${s.map(sub).join("")}</div>`:""}</div>`;
  // what comes after this page
  const ls=courseLessons(),me=c?ls.findIndex(l=>l.c.id===c.id):-1,nx=me>=0?around(c.id).next:chap?ls.find(l=>l.ch.no===chap.no&&M.get(l.c.id).s<2):course?nextLesson()||ls.find(l=>M.get(l.c.id).s<2):null,ns=nx?conStatus(nx.c):0;
  const f=S?S.f:chap?chState(chap).p:all.length?all.reduce((a,x)=>a+x.S.f,0)/all.length:0,done=S?S.st.filter(x=>x.ok).length:all.filter(x=>x.s>=2).length,tool=(k,ic,name)=>`<button type="button" class="toct" data-do="${k}" aria-label="${name}" title="${name}">${Ic(ic)}</button>`;
  const h=`<div class="tochead">${S||M?ringSVG(f,27,`${c?"This lesson":chap?"This chapter":"The course"}: ${p100(f)}% done`):""}<b>${S?`${done} of ${S.st.length} steps done`:M?`${done} of ${all.length} lessons done`:"On this page"}</b>${S?tocNext(c,S):M?`<span class="tocdo">${p100(f)}% of ${chap?"this chapter":"the course"}</span>`:""}<button type="button" class="tocpin">${Ic("pin")}</button></div>
  <div class="tocscr"${S?` style="--n0:${gs.length};--n1:${Math.max(0,...gs.map(g=>g.sub.length))}"`:chap?` style="--nw:${(chap.no+""+chap.ls.length).length}"`:""}><div class="tocbody"><i class="toctrk" aria-hidden="true"></i><i class="tocfil" aria-hidden="true"></i><i class="tocind" aria-hidden="true"></i>${S?gs.map(grp).join(""):TOC.map(one).join("")}</div></div>
  <div class="tocfoot">${nx?`<a class="tocnext" href="#c-${nx.c.id}" title="${esc(nx.num+" "+nx.c.n)}"><i class="tocmk" aria-hidden="true">${pip(ns,lessonSteps(nx.c).f)}</i><span class="small">${c?"Next lesson":"Up next"}</span><b><i class="tno">${nx.num}</i> ${esc(nx.c.n)}</b>${Ic("fwd")}</a>`:""}<div class="toctools" role="group" aria-label="Tools">${tool("top","fwd","To the top")}${tool("link","link","Copy a link to this part")}${S&&$("#practice",v)?tool("practice","practice","Jump to the practice"):""}<span class="tocsaid" role="status"></span>${tool("focus","expand","Full screen: only the page")}</div></div>`;
  $("#toc").dataset.kind=S?"lesson":M?"marks":"page";btn.hidden=false;
  // the same page again (after a tick, an answer): only what's different changes. A new page: new contents that fade in
  const same=list.firstChild,wasOk=same&&$$(".tocgrp.ok",list).map(g=>g.dataset.key),f0=same&&($(".ring",list)||{dataset:{}}).dataset.f,box=document.createElement("nav");box.innerHTML=h;
  // the rail: one dash per entry at the page's right edge
  let rl=TOC;for(const k of[1,0])if(rl.length>34)rl=rl.filter(t=>t.k<=k);
  const rail=$("#toc-rail"),dash=rl.map(t=>`<i class="k${t.k}" data-tgt="${esc(t.el.id)}"></i>`).join("");if(rail._h!==dash)rail.innerHTML=rail._h=dash;rail.style.setProperty("--gap",(rl.length>26?4:rl.length>14?6:8)+"px");rail.hidden=false;RAILON=null;
  if(same)layRows(()=>patch(list,box),!tocSeen());else{list.replaceChildren(...box.childNodes);if(Motion.some())for(const x of list.children)x.animate({opacity:[0,1]},{duration:260,easing:"ease-out"})}
  NEXTS=nx?$$("a.btn",v).filter(a=>a.getAttribute("href")==="#c-"+nx.c.id):[];PIN.draw();tocSpy(same?0:1);tocEdges();
  if(same&&Motion.some()&&tocSeen()){   // a step that was just finished gets its tick, and the ring fills up
    for(const g of $$(".tocgrp.ok",list))if(!wasOk.includes(g.dataset.key))$(".tocmk>*",g).animate(Motion.full()?[{transform:"translate(-5px,5px) scale(.3)",opacity:0},{transform:"translate(-1px,1px) scale(1.18)",opacity:1,offset:.5},{transform:"none",opacity:1}]:{opacity:[0,1]},{duration:560,easing:Motion.EASE});
    const r=$(".ring .rfg",list),a=+f0,b=r&&+$(".ring",list).dataset.f,d=x=>`${(x*.97389).toFixed(2)}px 97.39px`;
    if(r&&a!==b&&Motion.full())r.animate([{strokeDasharray:d(a)},{strokeDasharray:d(a+(b-a)*.56),offset:.44},{strokeDasharray:d(a+(b-a)*.6),offset:.52},{strokeDasharray:d(b)}],{duration:950,easing:"ease-out"});
  }
  openPart(v);
}
function tocEdges(){try{if(INAPP&&window.TICApp&&TICApp.setEdges)TICApp.setEdges(DRAWER.narrow(),!$("#toc-btn").hidden)}catch(e){}}
// the line under "3 of 4 steps done": the next thing to do in this lesson
function tocNext(c,S){
  const n=nextStep(c),[d,t]=S.hard,A=(w,x,to,href)=>`<a class="tocdo" href="${esc(href||"#c-"+c.id)}"${to?` data-jump="${esc(to)}"`:""} title="${esc(w+": "+x)}"><span>${w}:</span> <b>${esc(x)}</b></a>`;
  if(!n.done||/^#cp-/.test(n.href))return A(n.first?"Start":"Next",n.t,n.to,n.href);
  return d<t?A("Bonus",`level 4, ${d} of ${t} solved`,'.plvl[data-lv="4"]'):`<span class="tocdo">Everything here is done</span>`;
}
// turns a into b and leaves alone what is the same: scroll, focus, folds and running motion stay
function patch(a,b){
  const live=["on","past","open","closing","twice"].filter(x=>a.classList.contains(x)),key=n=>n.nodeType===1?n.dataset.key:undefined;
  for(const{name,value}of[...b.attributes])if(!/^aria-(expanded|current)$/.test(name)&&a.getAttribute(name)!==value)a.setAttribute(name,value);
  for(const{name}of[...a.attributes])if(!b.hasAttribute(name)&&!/^(style|data-page|role|id|aria-)/.test(name))a.removeAttribute(name);
  if(live.length)a.classList.add(...live);
  const old=new Map([...a.children].filter(key).map(n=>[key(n),n]));let at=a.firstChild;
  for(const n of[...b.childNodes]){
    const k=key(n);let m=k?old.get(k):at;if(m&&(m.nodeName!==n.nodeName||key(m)!==k))m=null;
    if(!m){a.insertBefore(n,at);if(k&&n.animate&&Motion.some())n.animate({opacity:[0,1]},260);continue}
    while(k&&at&&at!==m&&key(at)){const x=at.nextSibling;at.remove();at=x}   // entries that are gone
    if(m!==at)a.insertBefore(m,at);else at=at.nextSibling;
    if(m.nodeType!==1){if(m.data!==n.data)m.data=n.data}else if(m.outerHTML!==n.outerHTML)patch(m,n);
  }
  while(at){const x=at.nextSibling;at.remove();at=x}
}
const tocSeen=()=>PIN.on()||DRAWER.which()==="toc";
// The parts take their new places at once and glide there from the old ones; one that closes is clipped away behind them.
// Only transforms and clips move, so the page can scroll on meanwhile. change(): what makes the difference
const FOLDMS=300;
function layRows(change,quiet){
  const scr=$("#toc .tocscr"),y=()=>scr.getBoundingClientRect().top,full=!quiet&&Motion.full(),was=new Map(),track=()=>$("#toc .toctrk").getBoundingClientRect().height;let len=0;
  const shown=s=>{const g=s.parentNode;if(s._a&&s._a.playState==="running"){const p=s._a.effect.getComputedTiming().progress||0;return s._h[0]+(s._h[1]-s._h[0])*p}return g.classList.contains("open")?s.offsetHeight:0};
  if(full){const y0=y();for(const g of $$(".tocgrp",scr)){const s=$(".tocsub",g);was.set(g,[g.getBoundingClientRect().top-y0,s?shown(s):0])}len=track()}
  for(const g of $$(".tocgrp",scr)){const s=$(".tocsub",g);for(const x of[g,s,$("#toc .toctrk")])if(x&&x._a){x._a.onfinish=null;x._a.cancel();x._a=null}g.classList.remove("closing")}
  const open0=$$(".tocgrp.open",scr);change();
  const rows=$$(".tocl",scr).filter(a=>a.offsetHeight),trk=$("#toc .toctrk"),a=rows.length?rowY(rows[0]):0,b=rows.length?rowY(rows[rows.length-1]):0;
  trk.style.top=a+"px";trk.style.height=b-a+"px";
  if(!full){if(!quiet&&Motion.some())for(const g of $$(".tocgrp.open",scr))if(!open0.includes(g))$(".tocsub",g).animate({opacity:[0,1]},180);return}
  const o={duration:FOLDMS,easing:Motion.EASE},y1=y(),now=[...was.keys()].filter(g=>g.isConnected).map(g=>[g,g.getBoundingClientRect().top-y1]);
  for(const[g,top]of now){
    const[t0,h0]=was.get(g),s=$(".tocsub",g),h1=s&&g.classList.contains("open")?s.offsetHeight:0;
    if(Math.abs(t0-top)>.5)g._a=g.animate([{transform:`translateY(${t0-top}px)`},{transform:"none"}],o);
    if(!s||Math.abs(h0-h1)<=.5)continue;
    if(!h1)g.classList.add("closing");const H=s.offsetHeight,clip=h=>`inset(0px 0px ${H-h}px 0px)`;
    s._h=[h0,h1];const an=s._a=s.animate([{clipPath:clip(h0),opacity:h0?1:.3},{clipPath:clip(h1),opacity:h1?1:0}],{...o,fill:"forwards"});an.onfinish=()=>{g.classList.remove("closing");an.cancel();s._a=null};
  }
  if(len&&b>a&&Math.abs(len-(b-a))>.5)trk._a=trk.animate([{transform:`scaleY(${len/(b-a)})`},{transform:"none"}],o);
}
// a row's middle in the list, once everything has come to rest
function rowY(a){const body=$("#toc .tocbody");let y=a.offsetHeight/2;for(let e=a;e&&e!==body;e=e.offsetParent)y+=e.offsetTop;return Math.round(y)}
// ---------- where you are ----------
let RAILON=null,tocPin=null,pinY=null,pinT=0,holdT=0;   // tocPin: the entry just pressed stays marked until the reader scrolls on (from pinY)
function pinTo(e){tocPin=e?e.part:null;pinY=null;clearTimeout(pinT);pinT=setTimeout(()=>{pinY=scrollY},400)}
// What's above a place can still grow after the jump (an editor, a part that loads): the place is kept until the reader moves
function hold(t,part){let y=-1,h=0,n=0,there=false;letGo();const look=()=>{holdT=0;if(++n>18)return;if(!t.isConnected)t=(TOC.find(e=>e.part===part)||{}).el||t;
  const d=t.getBoundingClientRect().top-stickyOffset(),H=document.documentElement.scrollHeight,off=t.isConnected&&Math.abs(d)>3,still=scrollY===y||there&&H!==h;if(off&&!still&&there){moved();tocSpy();return}   // the reader left with the scrollbar: no wheel or key to go by. A page that grew was moved by the browser
  if(off&&still)window.scrollBy({top:d,behavior:"instant"});there=there||!off||still;h=H;y=pinY=scrollY;holdT=setTimeout(look,140)};holdT=setTimeout(look,450)}
const letGo=()=>{clearTimeout(holdT);holdT=0},free=()=>{letGo();if(HIST.g){clearTimeout(HIST.g);HIST.g=HIST.lock=0}},moved=()=>{tocPin=PART=null;free()};   // free: the reader does something, so the place that Back holds is theirs again
function tocSpy(now){   // now: the panel is about to be seen: brought up to date without motion
  if(!TOC.length)return;nextTwice();
  const off=stickyOffset()+innerHeight*.12;let cur=TOC[0];
  for(const t of TOC){if(!t.el.isConnected){setTimeout(drawToc);return}if(t.el.getBoundingClientRect().top<off)cur=t;else break}   // its heading was replaced
  if(scrollY>40&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=TOC[TOC.length-1];
  if(tocPin)cur=TOC.find(t=>t.part===tocPin)||cur;
  if(RAILON!==cur){RAILON=cur;const d=[...$("#toc-rail").children],i=TOC.indexOf(cur),at=d.filter(x=>TOC.findIndex(t=>t.el.id===x.dataset.tgt)<=i).length-1;
    d.forEach((x,j)=>{x.classList.toggle("on",j===at);x.style.setProperty("--d",Math.min(9,Math.abs(j-at)))})}   // pointed at, the dashes fan out from the one you are at
  if(SCRUB.on||!now&&!tocSeen()||!now&&cur===CUR)return;
  tocMark(cur,now||!CUR&&!$("#toc .tocl.on"));
}
// "Up next" at the panel's foot steps back while the page shows its own button to the same lesson
function nextTwice(){
  const f=$("#toc .tocfoot"),on=!!f&&PIN.on()&&NEXTS.some(b=>{const r=b.getBoundingClientRect();return r.height&&r.top<innerHeight&&r.bottom>stickyOffset()});
  if(f&&f.classList.contains("twice")!==on)f.classList.toggle("twice",on);
}
// marks an entry: its part opens, the others fold (unless the reader decided otherwise)
function tocMark(cur,quiet){
  const scr=$("#toc .tocscr"),again=CUR&&CUR.part===cur.part;CUR=cur;if(!scr)return;
  const rows=$$(".tocl",scr),i=TOC.indexOf(cur),mine=FOLD[pageId()]||{},want=g=>{const k=g.dataset.key;return k in mine?mine[k]:k===cur.g},ch=$$(".tocgrp",scr).filter(g=>$(".tocsub",g)&&g.classList.contains("open")!==want(g));
  if(ch.length||quiet||!$(".toctrk",scr).style.height)layRows(()=>{for(const g of ch){const o=want(g);g.classList.toggle("open",o);$(".toctog",g).setAttribute("aria-expanded",o)}},quiet);
  let row=rows[i];const g=row&&row.closest(".tocgrp"),head=g&&$(".tocl",g);if(g&&row!==head&&!g.classList.contains("open"))row=head;   // folded: its station stands for it
  const how=quiet?0:row&&row.classList.contains("on")?2:1;
  rows.forEach((a,j)=>{const on=a===row;a.classList.toggle("on",on);a.classList.toggle("past",j<i&&a!==head);if(on)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")});
  movePill(row,how);
  if(row&&(quiet||!again))inView(g,row,quiet);   // the same entry again (an answer, a fold): the list stays where it was scrolled to
}
// scrolls the list as far as it takes to see a part, or at least its row
function inView(g,row,quiet){
  const scr=$("#toc .tocscr"),H=scr.clientHeight,pad=14;if(!H)return;
  const all=g&&g.offsetHeight<H-2*pad,top=all?g.offsetTop:rowY(row)-60,end=all?top+g.offsetHeight:rowY(row)+60,to=top-pad<scr.scrollTop?top-pad:end+pad>scr.scrollTop+H?end+pad-H:null;
  if(to!==null)scr.scrollTo({top:Math.max(0,to),behavior:quiet||!smooth()?"instant":"smooth"});
}
// the bright piece stretches towards its new place and gathers there; the filled line follows
function movePill(a,how=1){   // how: 0 at once, 1 on its own way, 2 with the rows
  const p=$("#toc .tocind"),fil=$("#toc .tocfil"),body=$("#toc .tocbody");if(!p)return;if(!a){p.style.opacity=0;return}
  const L=16,y=rowY(a),y0=rowY($(".tocl",body)),b=body.getBoundingClientRect().top,r=p.getBoundingClientRect(),c=(r.top+r.bottom)/2-b,far=y-c,had=p.style.opacity==="1";
  const at=(m,l)=>`translateY(${(m-L/2).toFixed(1)}px) scaleY(${(l/L).toFixed(3)})`,to=m=>`scaleY(${Math.max(0,m-y0).toFixed(1)})`;
  for(const x of[p,fil])if(x._a){x._a.cancel();x._a=null}
  p.style.opacity=1;p.style.transform=at(y,L);fil.style.top=y0+"px";fil.style.transform=to(y);
  if(!how||!had||Math.abs(far)<1)return;
  if(!Motion.full()){if(Motion.some())p.animate({opacity:[0,1]},180);return}
  const mid=how===1&&{m:c+far*.6,l:Math.min(L+Math.abs(far)*.6,72)},o={duration:how===1?380:FOLDMS,easing:how===1?"linear":Motion.EASE},e1="cubic-bezier(.4,0,.3,1)",e2="cubic-bezier(.2,.7,.2,1)";
  p._a=p.animate(mid?[{transform:at(c,r.height),easing:e1},{transform:at(mid.m,mid.l),offset:.42,easing:e2},{transform:at(y,L)}]:[{transform:at(c,r.height)},{transform:at(y,L)}],o);
  fil._a=fil.animate(mid?[{transform:to(c),easing:e1},{transform:to(mid.m),offset:.42,easing:e2},{transform:to(y)}]:[{transform:to(c)},{transform:to(y)}],o);
}
for(const ev of["wheel","touchmove","keydown"])addEventListener(ev,moved,{passive:true});addEventListener("pointerdown",free,{passive:true});
let tocRaf=0,railT=0;addEventListener("scroll",()=>{if(tocRaf||!TOC.length)return;tocRaf=requestAnimationFrame(()=>{tocRaf=0;
  if(tocPin&&!holdT){if(pinY===null){clearTimeout(pinT);pinT=setTimeout(()=>{pinY=scrollY},160)}else if(Math.abs(scrollY-pinY)>24)tocPin=null}   // moved with the scrollbar: no wheel or key to go by
  tocSpy();
  // on phones the rail shows only while you scroll
  const r=$("#toc-rail");r.classList.add("live");clearTimeout(railT);railT=setTimeout(()=>r.classList.remove("live"),900)})},{passive:true});
$("#toc-rail").addEventListener("click",()=>{drawToc();DRAWER.open("toc")});
// ---------- what can be pressed ----------
// The panel answers at once, then the page moves. A drawer leaves first
const stays=()=>DRAWER.peek||PIN.on(),tocGo=fn=>{if(stays())requestAnimationFrame(()=>setTimeout(fn));else setTimeout(()=>{DRAWER.close();setTimeout(fn,Motion.some()?140:0)},Motion.some()?90:0)};
const tocAt=t=>TOC.find(x=>x.el===t)||TOC.find(x=>t.contains(x.el))||TOC.filter(x=>x.el.compareDocumentPosition(t)&4).pop()||TOC[0];   // the entry a place belongs to: itself, the heading in it, or the last one before it
function tocJump(t){if(!t)return;const e=tocAt(t);haptic("tick");if(e){pinTo(e);if(stays())tocSpy();else movePill($$("#toc .tocl")[TOC.indexOf(e)])}tocGo(()=>{if(t.tagName==="DETAILS")t.open=true;jumpTo(t);hold(t,tocPin)})}
const TOOLS={
  top(){haptic("tick");letGo();pinTo(TOC[0]);if(stays())tocSpy();tocGo(()=>{const far=innerHeight*1.5;if(smooth()&&scrollY>far)window.scrollTo({top:innerHeight*.8,behavior:"instant"});window.scrollTo({top:0,behavior:smooth()?"smooth":"instant"});landOn($(".view.on h1"))})},
  // a link to the part you're reading; at the very top, to the page
  async link(b){const t=CUR,top=!t||t===TOC[0]&&t.el.getBoundingClientRect().top>=stickyOffset()+innerHeight*.12,url=location.href.split("#")[0]+"#"+pageId()+(top?"":"/"+encodeURIComponent(t.part));
    let ok=true;try{await navigator.clipboard.writeText(url)}catch(e){ok=false;try{history.replaceState(history.state,"",url)}catch(e){}}
    const say=$("#toc .tocsaid");haptic(ok?"tick":"warn");if(!say)return;   // the contents were put away or drawn anew meanwhile
    say.textContent=ok?"Link copied":"Copy it from the address bar";if(ok){b.innerHTML=Ic("check");b.classList.add("ok")}
    clearTimeout(TOOLS.t);TOOLS.t=setTimeout(()=>{say.textContent="";b.innerHTML=Ic("link");b.classList.remove("ok")},ok?1800:5000)},
  practice(){tocJump((TOC.find(t=>t.part==="practice")||{}).el||$("#practice"))},
  focus(){FOCUS.set(true)}
};
$("#toc-list").addEventListener("click",e=>{
  const at=s=>e.target.closest(s);if(at(".tocpin")){PIN.set(!PIN.want());return}
  const tg=at(".toctog");if(tg){const g=tg.closest(".tocgrp"),k=g.dataset.key,p=FOLD[pageId()]=FOLD[pageId()]||{},o=tg.getAttribute("aria-expanded")!=="true";
    if(o===(k===CUR.g))delete p[k];else p[k]=o;   // as it would be by itself: automatic again
    haptic("tick");tocMark(CUR);if(o)inView(g,$(".tocl",g));return}
  const tool=at(".toct");if(tool){TOOLS[tool.dataset.do](tool);return}
  const a=at(".tocl,.tocdo[data-jump]");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();
  if(SCRUB.done){SCRUB.done=false;return}
  let t=null;try{t=a.dataset.tgt?document.getElementById(a.dataset.tgt):$(a.dataset.jump,$(".view.on"))}catch(x){}tocJump(t);
});
// A link can name a part of a page: #c-dsa.window/practice, #cheat/pattern-templates. Some parts load later, so it's looked for each
// time the contents are drawn, until the reader moves on
function openPart(v){
  if(!PART||!v)return;if(HIST.lock){PART=null;return}   // Back: the place where you were counts
  const e=TOC.find(t=>t.part===PART);let t=e&&e.el;
  if(!t){t=$$(".lsec,h2,h3",v).find(x=>(x.matches(".lsec")?x.id:slug(words(x)))===PART);if(!t)return;   // not on the page (yet)
    const d=t.closest("details:not([open])"),L=t.closest("#learn");
    if(t.closest(".rc-body[hidden]"))t=$("#recap",v);   // the summary waits behind "what do you remember?"
    else if(d){d.open=true;return drawToc()}
    else if(L&&!t.offsetParent&&L.dataset.form!=="read"){setForm(v,CI[pageId().slice(2)],"read");return drawToc()}}   // not in the short form of the lesson
  const own=v.id==="concept"&&/^(practice|explain)$/.test(PART)&&($(`#${PART} h2`,v)||$("#"+PART,v));PART=null;pinTo(tocAt(t));if(!own)jumpTo(t);hold(own||t,tocPin);tocSpy();   // a lesson goes to these two by itself
}
// ---------- scrub: press and hold in the contents, slide up or down, let go to jump ----------
// Each entry you pass gives a light tick; a bubble shows where you'll land; near the ends the list scrolls.
const SCRUB={on:false,done:false,t:0,a:null,x:0,y:0,raf:0};
(function scrub(){
  const toc=$("#toc"),bubble=document.createElement("div");bubble.className="scrubtip";bubble.setAttribute("aria-hidden","true");bubble.hidden=true;document.body.appendChild(bubble);
  const at=(x,y)=>{const el=document.elementFromPoint(Math.min(x,toc.getBoundingClientRect().right-60),y);return el&&el.closest("#toc .tocl")};
  const pick=a=>{if(!a||a===SCRUB.a)return;SCRUB.a=a;$$("#toc-list .tocl.scr").forEach(x=>x.classList.remove("scr"));a.classList.add("scr");movePill(a);haptic("tick");
    bubble.textContent=a.firstChild.textContent;const r=a.getBoundingClientRect(),t=toc.getBoundingClientRect();bubble.style.left=Math.round(t.left+12)+"px";bubble.style.maxWidth=Math.round(t.width-24)+"px";bubble.style.transform=`translate3d(0,${Math.round(Math.max(t.top+8,r.top-56))}px,0)`};
  const autoScroll=()=>{if(!SCRUB.on)return;const s=$(".tocscr",toc),r=s.getBoundingClientRect(),edge=44;let d=0;
    if(SCRUB.y<r.top+edge)d=-Math.ceil((r.top+edge-SCRUB.y)/4);else if(SCRUB.y>r.bottom-edge)d=Math.ceil((SCRUB.y-(r.bottom-edge))/4);
    if(d){s.scrollTop+=d;pick(at(SCRUB.x,SCRUB.y))}SCRUB.raf=requestAnimationFrame(autoScroll)};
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
    if(t.clientX<toc.getBoundingClientRect().left-24){stop();movePill($("#toc .tocl.on"));return}
    pick(at(t.clientX,t.clientY));
  },{passive:false});
  const end=()=>{const was=SCRUB.on,a=SCRUB.a;stop();if(!was||!a)return;SCRUB.done=true;setTimeout(()=>{SCRUB.done=false},400);
    const t=document.getElementById(a.dataset.tgt);haptic("success");pinTo(TOC.find(e=>e.el===t));setTimeout(()=>{DRAWER.close();setTimeout(()=>{jumpTo(t);hold(t,tocPin)},Motion.some()?140:0)},Motion.some()?60:0)};
  toc.addEventListener("touchend",end,{passive:true});toc.addEventListener("touchcancel",stop,{passive:true});
  toc.addEventListener("contextmenu",e=>{if(e.target.closest(".tocl"))e.preventDefault()});
})();
// Swipes. A mostly sideways swipe opens or closes a drawer; the drawer follows the finger and,
// when you let go, finishes at the speed you were moving.
(function swipes(){
  const SKIP="pre,textarea,input,select,.cm-editor,table,.tblwrap,.seg,.lsegs,iframe,.vframe,canvas,[data-noswipe],dialog,.updmodal,.ws";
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
      if(S0.mode==="open-side"&&navWait)drawNavNow();if(S0.mode==="open-toc")tocSpy(1);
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
  const can=w=>(!FOCUS.on||w==="toc"&&SET.focusToc)&&!document.querySelector("dialog[open],.updmodal:not([hidden])")&&(w==="toc"?!$("#toc-btn").hidden&&!PIN.on():DRAWER.narrow()||!SET.sb);
  addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse")return;
    const x=e.clientX,W=document.documentElement.clientWidth,below=e.clientY>topH();   // W leaves out the scrollbar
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
// Every page you visited remembers how far down you were, and going back or forward returns to that exact spot. The browser's
// own buttons do it, Alt+← and Alt+→ too (an artifact on claude.ai has no browser buttons), and Back in the Android app.
const HIST={s:[],i:-1,move:0,lock:0,n:0,at:0};
// A chapter's address has its name (#ch-python). A number is turned into the name of the chapter that has it, or that had it before the move (old).
// What is saved has names since the move. So a number in it is from before, and once it is a name nothing changes it again.
const chAddr=(h,old)=>String(h).replace(/^(#?c[hp]-)(\d+)(?=\/|$)/,(m,a,n)=>{const c=old?PATH.flatMap(p=>p.ch).find(c=>c.cp===+n):chAt(n);return c?a+c.at:m});
const oldStep=()=>{const s=history.state;return!!s&&s.tic!=null&&!s.o};   // a step of the browser's history from before the move: the new ones have an o
const chSteps=p=>{if(p&&Array.isArray(p.s))for(const e of p.s){const h=chAddr(e.h,1);if(h!==e.h){e.h=h;e.u=chAddr(e.u,1)}}return p};
// The page that is open at the first start since the move: a reload, a bookmark
if(oldStep()||MOVE.first&&MOVE.old&&!history.state){const h=chAddr(location.hash,1);if(h!==location.hash)try{history.replaceState(history.state,"",h)}catch(e){}}
// The pages visited last, for the search at the next visit
const recents=()=>{try{const L=JSON.parse(localStorage.getItem("tic-device:recent"));return Array.isArray(L)?L.filter(h=>typeof h==="string").map(h=>chAddr(h,1)):[]}catch(e){return[]}};
// A reload keeps the way back and the places on it, also when the browser had put the tab to sleep
{const k=(history.state||{}).tic;try{const p=chSteps(JSON.parse(sessionStorage.getItem("tic:hist"))),i=p.s.findIndex(e=>e.k===k&&e.u===location.hash);if(i>=0)Object.assign(HIST,{s:p.s,i,n:p.n})}catch(e){}}
for(const ev of["pagehide","visibilitychange"])addEventListener(ev,()=>{foldsNote();try{sessionStorage.setItem("tic:hist",JSON.stringify({s:HIST.s,n:HIST.n}));
  // the pages visited last, for the search at the next visit. Only on this device, and only if that is wanted (Settings → Search)
  if(SET.spLast)localStorage.setItem("tic-device:recent",JSON.stringify([...new Set(HIST.s.map(e=>e.h.split("/")[0]).reverse().concat(recents()))].slice(0,8)));else localStorage.removeItem("tic-device:recent")}catch(e){}});
// Most pages are drawn anew when you come back. The folds that you opened or closed are put back first, or the same spot would be another line
addEventListener("toggle",e=>{const c=HIST.s[HIST.i];if(c&&!HIST.lock&&performance.now()-HIST.at>300&&e.target.closest(".view.on"))c.f=1},true);   // not the ones a page is drawn with
const foldsOf=v=>$$("details",v).filter(d=>!d.closest(".out,.wsubs"));   // not those of a result or of the list of tries: a page that is drawn anew begins without them
function foldsNote(){const e=HIST.s[HIST.i];if(e&&pageId()===e.h.split("/")[0])e.o=e.f?foldsOf($(".view.on")).map(d=>+d.open).join(""):""}
function foldsPut(o,v=$(".view.on")){   // gives what is still to do: a part of the page can be on its way
  const D=foldsOf(v),h=document.documentElement;if(!o||D.length!==o.length)return o;
  h.classList.add("put");D.forEach((d,i)=>{d.open=+o[i]>0});void h.offsetHeight;h.classList.remove("put");return"";   // at once, without their animation
}
// Each browser history entry remembers which HIST entry it is (history.state.tic), so the
// browser's Back/Forward is told apart from a new visit to a page you were just on.
// Back on a page, it returns the link you had left it by, if that is in sight: the keyboard goes on from there.
const kindOf=a=>a.classList[0]||"",sameLinks=(h,k)=>$$(".view.on a[href]").filter(a=>a.getAttribute("href")===h&&kindOf(a)===k);   // k: what kind of link it is. A button and a row of a list can lead to the same page
const topOf=a=>{let y=a.getBoundingClientRect().top;for(let e=a;e;e=e.parentElement){const m=getComputedStyle(e).transform;if(m!=="none")y-=new DOMMatrix(m).m42}return y};   // where it stands once its block has risen (Motion.enter)
function histNote(id){
  clearTimeout(HIST.t);clearTimeout(HIST.g);HIST.lock=0;   // from here on, scrolling is about the new page: a link can lead to a part in the middle of it
  const cur=HIST.s[HIST.i],tag=history.state&&history.state.tic,u=location.hash;
  if(cur&&cur.h===id&&!HIST.move&&(tag==null||tag===cur.k)){cur.u=u;histTag();return}
  let j=-1,link;
  if(HIST.move){j=HIST.i;HIST.move=0}
  else if(tag!=null)j=HIST.s.findIndex(e=>e.k===tag&&e.h===id);       // browser back / forward
  if(j>=0){
    HIST.i=j;const e=HIST.s[j],y=e.y||0;e.u=u;HIST.lock=1;if(typeof mountLater==="function")mountLater();   // full height first, so the spot is the same
    let late=1;const all=()=>{late=0};Promise.all(Object.values(FETCHED).map(x=>x.catch(()=>{}))).then(all);setTimeout(all,6000);   // after a reload a part of the page can still be on its way
    const back=()=>{window.scrollTo(0,y);const t=e.t&&Math.abs(e.t[0]-y)<2&&e.t,L=t?sameLinks(t[5],t[3]):[],a=t&&L.length===t[4]&&L[t[1]];if(a&&a.getClientRects().length)window.scrollBy(0,topOf(a)-t[2])};   // what stood above it can be gone, such as the result of the exercise
    const put=n=>{e.o=foldsPut(e.o);back();if(n)HIST.g=setTimeout(put,n>1?30:220,late?1:n-1);else HIST.g=HIST.lock=0};put(2);   // one timer, so that a second press of Back can stop it
    const seen=a=>{const r=a.getBoundingClientRect();return r.height&&r.bottom>0&&r.top<innerHeight};link=e.a&&$$(".view.on a[href]").find(a=>a.getAttribute("href")===e.a&&seen(a));
  }else{HIST.s.splice(HIST.i+1);HIST.s.push({h:id,u,y:0,k:++HIST.n,p:PCTX});if(HIST.s.length>300)HIST.s.shift();HIST.i=HIST.s.length-1}
  histTag();return link;
}
// c.a: the link of this page that led away. c.t: where it stood. When the way out was the menu, where the first link in sight stood
addEventListener("click",e=>{const c=HIST.s[HIST.i],go=e.target.closest("a[href^='#']"),p=go&&go.closest(".view")&&go;if(!c)return;
  const low=stickyOffset(),a=p||go&&scrollY>0&&$$(".view.on a[href^='#']").find(x=>{const r=x.getBoundingClientRect();return r.height&&r.top>low&&r.top<innerHeight}),h=a&&a.getAttribute("href"),k=a&&kindOf(a),L=a?sameLinks(h,k):[];
  c.a=p&&h;c.t=a&&[scrollY,L.indexOf(a),topOf(a),k,L.length,h]},true);
function histTag(){const e=HIST.s[HIST.i];if(!e)return;try{if(!history.state||history.state.tic!==e.k)history.replaceState({tic:e.k,o:1},"")}catch(err){}}
function histGo(d){
  const j=HIST.i+d;if(j<0||j>=HIST.s.length)return;foldsNote();
  HIST.i=j;HIST.move=1;HIST.lock=1;const h=HIST.s[j].h;
  if(addr()===h)route();else location.hash=h;
}
// The browser scrolls before the page changes: that isn't where you left the old one. By then the address is already the new one
addEventListener("scroll",()=>{const e=HIST.s[HIST.i];if(e&&!HIST.lock&&e.u===location.hash)e.y=window.scrollY},{passive:true});
addEventListener("popstate",()=>{HIST.lock=1;clearTimeout(HIST.t);clearTimeout(HIST.g);HIST.t=setTimeout(()=>{HIST.lock=0},300)});
// The Android app's Back button: close what's open first, then step back through the course.
// Returns false at the start, so the app can close.
window.TICBack=()=>{
  const dl=[...document.querySelectorAll("dialog[open]")].pop();if(dl){if(!dl.matches(".pz-win")||dl.dispatchEvent(new Event("cancel",{cancelable:true})))dl.close();return true}
  if(DRAWER.which()){DRAWER.close();return true}
  const mx=document.querySelector(".ws.max #ws-full");if(mx){mx.click();return true}
  const sd=document.querySelector("#ws-side.open");if(sd){sd.classList.remove("open");const sc=document.querySelector("#ws-scrim");if(sc)sc.classList.remove("open");return true}
  if(FOCUS.on){if($("#focus-menu").hidden)FOCUS.set(false);else $("#focus-x").click();return true}
  if(HIST.i>0){histGo(-1);return true}
  return false;
};
addEventListener("keydown",e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==="ArrowLeft"||e.key==="ArrowRight")&&!e.target.closest("input,textarea,.cm-editor")){e.preventDefault();const d=e.key==="ArrowLeft"?-1:1;if(window.top===window&&!INAPP)history.go(d);else{const w=document.querySelector("dialog.pz-win[open]");if(w&&d<0)w.close();else histGo(d)}}});   // a browser knows the way itself, also from before a reload

// ============ done boxes ============
// "I finished this module" at the end of a page. Ticked, the next page is the one filled button
function mountDone(d){const id=d.dataset.done,i=ORDER.indexOf(id),nx=d.dataset.next||(i>=0?ORDER[i+1]:null);
  d.innerHTML=`<label class="tick"><input type="checkbox" ${done[id]?"checked":""}><span>I finished this module</span></label>${nx?`<a class="btn next${done[id]?" go":""}" href="#${nx}"><span>Next: ${esc(viewName(nx))}</span>${Ic("fwd")}</a>`:""}`;
  $("input",d).addEventListener("change",e=>{done[id]=e.target.checked;store.set("done",done);drawNav(curView);const a=$(".next",d);if(a)a.classList.toggle("go",e.target.checked);if(e.target.checked){haptic("success");Motion.burst($("input",d))}})}

// ============ problem lists ============
// How much a problem matters, as stairs of small leaves: three filled = must do, one = good to know. The word is in the tooltip and for screen readers.
const prWord=pr=>PRN[pr].replace(/^P\d /,""),stairs=pr=>`<span class="prm p${pr}"><i></i><i></i><i></i></span>`;
const prMark=pr=>pr>4?`<span class="small">${prWord(pr)}</span>`:`<span title="${prWord(pr)}">${stairs(pr)}<span class="vh">${prWord(pr)}</span></span>`;
// one problem, one quiet line: solved or not, name, topic, priority, difficulty (a phone makes two lines of the same cells)
function prow(p){const s=solved[p.id];return`<tr class="pr" data-open="${p.id}"><td class="c-st"><span class="smk${s?' ok" title="Solved':""}">${s?Ic("check")+'<span class="vh">Solved</span>':""}</span></td><td class="c-n"><a class="pt" href="#solve-${p.id}">${esc(listName(p))}</a>${kindBadge(p)}</td><td class="c-tp"><a href="#t-${p.tp}">${esc(TP[p.tp].n)}</a></td><td class="c-pr">${prMark(p.pr)}</td><td class="c-d"><span class="df ${p.d}">${DFN[p.d]}</span></td></tr>`}
const PHEAD=`<tr class="phd"><th class="c-st"><span class="vh">Solved</span></th><th>Problem</th><th class="c-tp">Topic</th><th class="c-pr">Priority</th><th class="c-d">Difficulty</th></tr>`;
let pfrom=null;   // the problem opened from a list: its row shows where you were when you come back
document.addEventListener("click",e=>{const tr=e.target.closest("[data-open]");if(!tr)return;const a=e.target.closest("a"),id=tr.dataset.open;
  if(!a||a===tr||a.classList.contains("pt"))pfrom={id,was:!!solved[id]};if(!a)location.hash="solve-"+id});
function backAt(el){if(!pfrom)return;const tr=$(`[data-open="${pfrom.id}"]`,el);if(tr)tr.classList.add("from",!pfrom.was&&solved[pfrom.id]?"fresh":"seen");pfrom=null}
const nextP=p=>`<a class="btn go nextp" href="#solve-${p.id}">${Ic("play")}<span>Next problem: ${esc(listName(p))}</span></a>`;
function mountPlist(d){const tp=d.dataset.plist;const draw=all=>{const L=sortedPB.filter(p=>p.tp===tp),ps=SET.hideSolved&&!all?L.filter(p=>!solved[p.id]):L;
  if(!ps.length){d.innerHTML=`<p class="allok">${Ic("check")} All ${L.length} solved. They're hidden, as you chose in Settings. <button type="button" class="lnk">Show them</button></p>`;$("button",d).onclick=()=>{draw(true);$("a.pt",d).focus()};return}
  const nx=L.find(p=>!solved[p.id]);d.innerHTML=(nx?nextP(nx):"")+`<table class="ptab one"></table>`;const t=$("table",d);lazyRows(t,t,ps,prow,"plist-"+tp,"",PHEAD);backAt(d)};d._draw=draw;const v=d.closest(".view");if(v&&!v._onShow)v._onShow=()=>draw()}   // drawn each time its page is shown: a problem may be solved since

// ============ arena ============
const AF={q:"",tp:"",pr:0,d:"",st:"",lv:0,k:""},AF0=Object.assign({},AF);
// what the segments offer. The ones in the Filters panel give the chips their words, too
const AFO={d:[["","All"],["E","Easy"],["M","Medium"],["H","Hard"]],st:[["","All"],["u","Unsolved"],["s","Solved"]],pr:[[0,"Any"],...[1,2,3,4].map(k=>[k,prWord(k)])],lv:[[0,"Any"],...[1,2,3,4].map(k=>[k,LVNAME[k]])]};
function afSet(o){Object.assign(AF,o);
  for(const k in AFO)$$("#af-"+k+" button").forEach(b=>{const on=b.dataset.v===String(AF[k]);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
  for(const k of["tp","k","q"])if($("#af-"+k).value!==AF[k])$("#af-"+k).value=AF[k];
  drawArena()}
// st: solved, unsolved, or both. "All" is what's left when solved problems are hidden
function arenaList(st=AF.st||(SET.hideSolved?"u":"")){const q=AF.q.trim().toLowerCase(),ws=q.split(/\s+/);return sortedPB.filter(p=>(!AF.lv||p.lv===AF.lv)&&(!AF.k||(p.kind||"code")===AF.k)&&(!q||ws.every(w=>p.t.toLowerCase().includes(w))||(p.lc||"").includes(q))&&(!AF.tp||p.tp===AF.tp)&&(!AF.pr||p.pr===AF.pr)&&(!AF.d||p.d===AF.d)&&(!st||(st==="s")===!!solved[p.id]))}
function drawArena(){
  const ps=arenaList(),t=$("#af-table"),none=$("#af-none"),name=k=>k==="tp"?TP[AF.tp].n:k==="k"?$("#af-k").selectedOptions[0].textContent:AFO[k].find(o=>o[0]===AF[k])[1];
  $("#af-count").textContent=`${nf(ps.length)} problem${ps.length===1?"":"s"}${AF.st||SET.hideSolved?"":` · ${nf(ps.filter(p=>solved[p.id]).length)} solved`}`;
  // what is set inside the panel, as chips: in sight when the panel is closed, and one press takes it off
  const on=["tp","k","pr","lv"].filter(k=>AF[k]!==AF0[k]),any=on.length||AF.q.trim()||AF.d||AF.st,box=$("#af-chips"),n=$("#af-n");
  const h=on.map(k=>`<button type="button" class="fchip" data-off="${k}" aria-label="Take off: ${esc(name(k))}">${esc(name(k))}${Ic("close")}</button>`).join("")+(any?`<button type="button" class="lnk" data-off="all">Clear</button>`:"");
  if(box._h!==h){box._h=h;box.innerHTML=h}n.hidden=!on.length;n.textContent=on.length||"";
  lazyRows(t,t,ps,prow,"arena",JSON.stringify(AF),PHEAD);
  t.hidden=$("#af-rand").disabled=!ps.length;none.hidden=!!ps.length;
  if(ps.length)return;
  // nothing to show, because all of them are solved, because none is yet, or because nothing fits
  const tot=arenaList("").length,say=(ic,h,p,off,b)=>none.innerHTML=`<span class="leaft">${ic}</span><h2>${h}</h2><p>${p}</p><button type="button" class="go" data-off="${off}">${b}</button>`;
  if(!tot)say(Ic("search"),"No problem matches all of that","Try another word, or take one of the filters off.","all","Clear the filters");
  else if(AF.st==="s")say(Ic("code"),"None of these solved yet","Solve one and it shows up here, with its tick.","st","Show what's left");
  else say(Ic("check","tickin"),tot>1?`All ${tot} solved`:"Solved",`Nothing that matches is left.${AF.st?"":" What you've solved is hidden, as you chose in Settings."}`,"st","Show the solved ones");
}
// a quiet button that opens a panel of filters below it
function foldBtn(b,panel){b.addEventListener("click",()=>{const o=panel.classList.toggle("open");panel.inert=!o;b.setAttribute("aria-expanded",o)})}
function setupArena(){
  $("#af-tp").innerHTML=`<option value="">All topics</option>`+TOPICS.map(t=>`<option value="${t.id}">${esc(t.n)} (${topicStats(t.id).n})</option>`).join("");
  for(const k in AFO){const el=$("#af-"+k);el.innerHTML=AFO[k].map(([v,l])=>`<button type="button" data-v="${v}" class="${v===AF[k]?"on":""}" aria-pressed="${v===AF[k]}">${k==="pr"&&v?stairs(v):""}${l}</button>`).join("");
    el.addEventListener("click",e=>{const b=e.target.closest("button");if(b)afSet({[k]:typeof AF0[k]==="number"?+b.dataset.v:b.dataset.v})})}
  for(const k of["tp","k"])$("#af-"+k).addEventListener("change",e=>afSet({[k]:e.target.value}));
  $("#af-q").addEventListener("input",e=>{AF.q=e.target.value;drawArena()});
  foldBtn($("#af-more"),$("#af-panel"));
  // a chip, Clear, or "Clear the filters": the keyboard goes on to the next chip, or back to where filters are set
  $("#arena").addEventListener("click",e=>{const b=e.target.closest("[data-off]");if(!b)return;const k=b.dataset.off,i=$$("#af-chips [data-off]").indexOf(b);
    afSet(k==="all"?AF0:{[k]:k==="st"?AF.st==="s"?"u":"s":AF0[k]});(k==="st"?$("#af-st .on"):k==="all"?$("#af-more"):$$("#af-chips [data-off]")[i]||$("#af-more")).focus({preventScroll:e.detail>0})});   // a key was pressed: on a small screen the button may be above the window
  $("#af-rand").addEventListener("click",e=>{const b=e.currentTarget;let ps=arenaList().filter(p=>!solved[p.id]);if(!ps.length)ps=arenaList();if(!ps.length||b.classList.contains("roll"))return;
    const go=()=>{b.classList.remove("roll");if(curView==="arena")location.hash="solve-"+ps[Math.floor(Math.random()*ps.length)].id};
    if(!Motion.full())return go();b.classList.add("roll");setTimeout(go,340)});
  $("#arena")._onShow=()=>{drawArena();backAt($("#af-table"))};
}


// ============ topic pages ============
function buildTopics(){
  Lx.tagLevels();
  const tiers=[1,2,3,4,5];
  $("#topics")._onShow=()=>{$("#tp-index").innerHTML=tiers.map(pr=>{const ts=TOPICS.filter(t=>t.pr===pr);return ts.length?tierHead(["","Most likely asked","Likely","Good to know","Rare","Practice for every other part of the course"][pr],pr)+`<div class="cards c3">${ts.map(tcard).join("")}</div>`:""}).join("")};
  const holder=$("#topicpages");
  for(const t of TOPICS){
    const sec=document.createElement("section");sec.className="view";sec.id="t-"+t.id;
    if(LESSONS[t.id]){sec.classList.add("guided");
      const top=`${backTo("topics","All topics")}<h1>${esc(t.n)}</h1>`,open=()=>{const L=LESSONS[t.id];
      sec.innerHTML=`${top}<div class="pmeta">${pill(t.pr)}<span class="small">about ${t.hrs} h · ${topicStats(t.id).n} problems · guided lesson</span><span class="lmode small">${SET.lesson==="quick"?Ic("quick")+" Quick review":Ic("course")+" Full guided"} · <button type="button" class="lnk" data-open-settings="learn">change</button></span></div>${L.intro?`<p class="lede">${L.intro}</p>`:""}${lessonHTML(t,L)}`;
      C["tpl-"+t.id]=t.tpl;const vids=vidBlock(TPV[t.id]||[],"Watch first","The best explanations of this pattern. Watch one, then do the lesson.",TALT,null,true);if(vids)$(".lesson",sec).insertAdjacentHTML("beforebegin",vids);mountLesson(sec,t,L);mountParts(sec);
      (sec._onShow=()=>{sec._onLessonShow();const m=$(".lmode",sec);if(m)m.innerHTML=(SET.lesson==="quick"?Ic("quick")+" Quick review":Ic("course")+" Full guided")+` · <button type="button" class="lnk" data-open-settings="learn">change</button>`})()};
      // the text of a guided lesson comes when its page is opened for the first time. The sign that it's loading waits a moment: mostly it isn't needed.
      sec._onShow=()=>{if(LESSONS[t.id].steps)return open();const keep=f=>{const on=sec.contains(document.activeElement);f();if(on)landOn($("h1",sec))};   // the title is drawn anew: the keyboard stays on it
        const say=(h,go)=>keep(()=>{sec.innerHTML=`${top}<div class="lwait" role="status">${h}</div>`;const b=$("button",sec);if(b)b.addEventListener("click",go,{once:true})});
        const load=()=>{let late=false;const w=setTimeout(()=>{late=true;say(`${Lgo("busy",44)}<span>Loading the lesson…</span>`)},180);fetchContent(LESSONS[t.id].src).then(()=>{clearTimeout(w);keep(open);if(!sec.matches(".on"))return;
          mountShown(sec);Motion.enter(sec);if(late)$$(".backl,h1",sec).forEach(e=>e.getAnimations().forEach(a=>a.finish()));setTimeout(drawToc)},   // its editors; and the title stood there already: only what's new moves
        ()=>{clearTimeout(w);say(`<span>The lesson couldn't be loaded. You may be offline.</span><button type="button" class="btn">Try again</button>`,load)})};
        if(!sec.firstChild){sec.innerHTML=top;load()}};
      holder.appendChild(sec);continue;
    }
    sec.innerHTML=`${backTo("topics","All topics")}<h1>${esc(t.n)}</h1><div class="pmeta">${pill(t.pr)}<span class="small">about ${t.hrs} h · ${topicStats(t.id).n} problems</span></div>
    <div class="trig"><b>${Ic("target")} When you see:</b> ${t.trig}</div>
    <div class="cbody basic">${t.eli5}</div>
    <h2>Key ideas</h2><ul>${t.ideas.map(i=>`<li>${i}</li>`).join("")}</ul>
    <h2>Template to memorise</h2><pre data-c="tpl-${t.id}" data-lang="${t.id==="js"?"js":"py"}"></pre>
    ${t.old?`<h2>Full lesson</h2><div class="oldlesson"></div>`:""}
    <h2>Practice problems</h2><p class="meta">Sorted by priority. Click one to open the workspace.</p><div data-plist="${t.id}"></div>
    <div class="done" data-done="t-${t.id}"></div>`;
    C["tpl-"+t.id]=t.tpl;
    addVids(sec,TPV[t.id]||[],"Watch first","The best explanations of this pattern. Watch one, then do the problems.",TALT2);
    holder.appendChild(sec);
    if(t.old){$(".oldlesson",sec).appendChild($("#L-"+t.old))}
    sec._onShow=()=>{const pl=$("[data-plist]",sec);if(pl._draw)pl._draw()};
  }
}
const shorten=(s,n)=>s.length<=n?s:s.slice(0,n).replace(/,[^,]*$/,"")+", …"; // cut at a comma
const backTo=(id,t)=>`<a class="backl" href="#${id}">${Ic("back")} ${t}</a>`;
// a group of cards: its name, how much it matters (once, not on every card), and how much of it you have done
const tierHead=(t,pr,s)=>`<div class="tier"><h2>${t}</h2>${pill(pr)}${s?`<span class="tfacts">${nf(s.s)} of ${nf(s.n)} P${pr} problems solved${pbar(s.s,s.n)}</span>`:""}</div>`;
// a card that opens a page: a name, a line on what it's for, small facts at the foot
const pageCard=(href,t,p,foot)=>`<a class="tcard" href="#${href}"><b>${oneWord(t)}</b><p>${p}</p>${foot||""}</a>`,cardDone=(id,kind)=>`<div class="tcf"><span>${done[id]?Ic("check")+"Done":kind}</span></div>`;
function tcard(t){const s=topicStats(t.id);return pageCard("t-"+t.id,esc(t.n),shorten(t.trig.replace(/<[^>]+>/g,""),110),`<div class="tcf"><span>${s.n&&s.s===s.n?Ic("check"):""}${s.s} of ${s.n} solved</span><span>about ${t.hrs} h</span></div>${pbar(s.s,s.n)}`)}

// ============ reference videos on topic, design and problem pages ============
// Each DSA topic and LLD design points at the Atlas concepts (and their verified videos) that teach it.
const TPV={warm:["method.bigo","method.framework"],arrays:["dsa.arrays","dsa.hashing"],strings:["dsa.strings"],two:["dsa.two"],window:["dsa.window","dsa.prefix"],stack:["dsa.stack","dsa.monostack"],practical:["dsa.queue","dsa.hashing"],oopcode:["lld.oop","lld.lru"],sort:["dsa.sort","dsa.intervals"],ll:["dsa.ll"],tree:["dsa.tree","dsa.bst"],bsearch:["dsa.bsearch"],heap:["dsa.heap"],graph:["dsa.graph","dsa.topo","dsa.dijkstra"],dp:["dsa.dp","dsa.dp2"],back:["dsa.back","dsa.recursion"],greedy:["dsa.greedy"],matrix:["dsa.matrix"],math:["dsa.math","dsa.bits"],advanced:["dsa.trie","dsa.unionfind"]};
const NOVIDEO=t=>vidSummary("No video? Learn it in writing",`<p>${t} You don't need the video to finish it.</p>`,true),
  TALT=NOVIDEO("The guided lesson on this page teaches the same pattern step by step, with the idea in plain words, a worked example, code you can run and exercises."),
  // most topics have no guided lesson
  TALT2=NOVIDEO("The key ideas and the template on this page are the same pattern in writing. Every problem under them has hints and a solution.");
function vidBlock(keys,title,note,alt,lk,fold){
  const v=keys.filter(k=>VID[k]);if(!v.length)return"";
  const cons=keys.filter(k=>typeof CI!=="undefined"&&CI[k]);
  const body=`${vnote()}<div class="vids">${v.map(k=>vidCard(VID[k])).join("")}</div>${novidHTML(lk||keys,false,3)}${alt||""}${cons.length?`<p class="small">Concept pages with questions and follow-ups: ${cons.map(k=>`<a href="#c-${k}">${esc(CI[k].n)}</a>`).join(" · ")}</p>`:""}`;
  return fold?`<details class="fd vfold"><summary><b>${title}</b><span class="small">${note}</span></summary><div>${body}</div></details>`:`<div class="vblock"><h2>${title}</h2>${note?`<p class="small">${note}</p>`:""}${body}</div>`;
}
function addVids(sec,keys,title,note,alt){const h=vidBlock(keys,title,note,alt);if(!h)return;const m=$(".pmeta",sec);(m||$("h1",sec)).insertAdjacentHTML("afterend",h)}
// Reference solution: locked until the learner's own code has passed every test.
function solHTML(p){
  if(!solved[p.id])return`<div class="sollock"><div class="lk">${Ic("lock")}</div><b>The solution unlocks when your code passes every test.</b><p class="small">Stuck? Take the next hint first: each one moves you closer without giving the answer away. Submit a passing solution and this tab opens with a reference answer and a walkthrough to compare with yours.</p></div>`;
  const w=p.w||(typeof WALK!=="undefined"&&WALK[p.id]);
  return`<p class="small">${Ic("done")} You solved it, so here is a reference solution to compare with yours. Yours doesn't have to match: different and correct is fine.</p>${w?`<div class="walk">${w[0]?`<p><b>Start simple:</b> ${w[0]}</p>`:""}<p><b>The key idea:</b> ${w[1]}</p><ol>${w[2].map(x=>`<li>${x}</li>`).join("")}</ol>${w[3]?`<p><b>Watch out:</b> ${w[3]}</p>`:""}</div>`:""}<pre class="solcode"></pre>${p.why?`<div class="call tip"><b>Why it works:</b> ${p.why}</div>`:""}`;
}
function drawSol(el,p){el.innerHTML=solHTML(p);const pre=$(".solcode",el);if(pre)codeBlock(pre,p.sol||"",isJS(p)?"js":"py")}
// the Learn tab of a problem: the concept's video, and the problem's own walkthrough once it's solved
function probVid(p){
  const lk=(p.c?[p.c]:[]).concat(TPV[p.tp]||[]),keys=(p.c&&VID[p.c]?[p.c]:(TPV[p.tp]||[]).filter(k=>VID[k])).slice(0,2),nv=novidHTML(lk,false,3);
  let h=keys.length||nv?`<section class="pvid"><h3>Watch the idea</h3>${vnote()}${keys.length?`<div class="vids">${keys.map(k=>vidCard(VID[k])).join("")}</div>`:""}${nv}</section>`:"";
  if(VID["p:"+p.id]&&solved[p.id])h+=`<section class="pvid"><h3>This exact problem, step by step</h3><div class="vids">${vidCard(VID["p:"+p.id])}</div></section>`;
  return h;
}
// ============ design pages ============
const foldQ=(q,a)=>`<details class="fd"><summary><span>${q}</span></summary><p>${a}</p></details>`;
function buildDesigns(){
  // a class outline has two columns of words. A line that is too long for the screen goes on under the second one, on a phone one step in. "+" and "<--" stay with their name
  const outl=t=>{const L=t.split("\n"),n={};let col=4;for(const l of L){const k=(/^ {4,}|^\S.*? {2,}/.exec(l)||[""])[0].length;if(k&&(n[k]=(n[k]||0)+1)>(n[col]||0))col=k}
    return`<pre class="plain outl" style="--col:${col}ch">${L.map(l=>`<span${/^ {4}/.test(l)?' class="c2"':""}>${esc(l.replace(/^ {4,}/,"")).replace(/\+ /g,"+&nbsp;").replace(/&lt;-- \w+/g,'<span class="nb">$&</span>')}</span>`).join("")}</pre>`};
  const tiers=[1,2];
  $("#designs")._onShow=()=>{$("#ds-index").innerHTML=tiers.map(pr=>tierHead(pr===1?"Learn these deeply":"Likely follow-ups and alternates",pr)+`<div class="cards c3">${DES.filter(d=>d.pr===pr).map(d=>pageCard("d-"+d.id,esc(d.t),esc(d.blurb),done["d-"+d.id]?cardDone("d-"+d.id):"")).join("")}</div>`).join("")+
   tierHead("Coding-style design questions",1)+`<p>LRU cache, tic-tac-toe, bank account, parking system, browser history, shopping cart and more have automatic tests: <a href="#t-oopcode">OOP coding problems</a>.</p>`};
  $("#talks").innerHTML=TALK.map(t=>`<div class="card"><h4 aria-level="3">${esc(t.t)}</h4>${[["Questions to ask",t.q],["Reference entities and methods",t.e],["What to mention for extra credit",t.x]].map(([a,b])=>foldQ(a,esc(b))).join("")}</div>`).join("");
  const holder=$("#designpages");
  for(const d of DES){
    const sec=document.createElement("section");sec.className="view";sec.id="d-"+d.id;
    C["des-"+d.id]=d.code;C["req-"+d.id]=d.req;
    sec.innerHTML=`${backTo("designs","All designs")}<h1>Design: ${esc(d.t)}</h1><div class="pmeta">${pill(d.pr)}<span class="small">${esc(d.blurb)}</span></div>
    <div class="cbody basic">${d.eli5}</div>
    <h2>Step 1: requirements (type these first)</h2><pre data-c="req-${d.id}" class="softwrap"></pre>
    <h2>Steps 2–3: entities and class outline</h2>${outl(d.out)}
    <h2>Step 4: the code. Press Run.</h2><div class="dslot" data-name="The code" data-k="d-${d.id}" data-seed="des-${d.id}"></div>
    <h2>Step 5: follow-ups they'll ask</h2>${d.follow.map(([q,a])=>foldQ(esc(q),esc(a))).join("")}
    <div class="call say"><b>Wrap-up line:</b> "To summarise: [manager class] coordinates, [resource] classes hold state, [record] tracks each transaction, and the strategy makes [rule] swappable. For concurrency I'd lock around the critical section."</div>
    <h2>Now retype it from memory</h2><p class="meta">Close the code above and type the core classes and the main flow here.</p><div class="dslot" data-name="Retype it from memory" data-k="d-${d.id}-mine"></div>
    <div class="done" data-done="d-${d.id}"></div>`;
    addVids(sec,["lld."+d.id].concat(d.id==="parking"?["lld.parking2"]:[],["lld.approach"]),"Watch a walkthrough","Watch how an experienced engineer runs this interview, then follow the five steps below yourself.",vidSummary("No video? The same interview in writing",`<p>Steps 1–5 below are exactly what the video walks through: the requirements to ask for, the entities and classes, runnable code, the follow-up questions with answers, and a wrap-up line to say at the end. Read them in order.</p>`,true));
    holder.appendChild(sec);
    sec._onShow=()=>{$$(".dslot",sec).forEach(s=>{if(!s.dataset.mounted){s.dataset.mounted=1;s.dataset.scratch=s.dataset.k;scratch(s)}})};
  }
}

// ============ roadmap ============
const TOP=["h1","s1","ll1","in1","g1","a1","x2","r1","r4","h6","tr1","tr5","w6","dp1","a2","g4","hp2","dp7","st13","st14","x1","pc1","h2","h4","t1","r2","s4","hp1","oc1","pc2"];
const ROAD=[
 [1,[["page","python","Python basics","Variables, lists, dicts, sets, loops, functions, Big-O. Everything else builds on this."],["page","method","Solve method","The 6-step routine for every problem. Comment-first coding."],["topic","warm"],["topic","arrays"],["topic","strings"],["topic","two"],["topic","stack"],["topic","practical"],["topic","oopcode"],["page","oop","OOP from zero","Classes, objects, the four pillars. LLD is impossible without this."],["page","patterns","Design patterns","SOLID plus Strategy, Factory, Singleton, Observer, State, Decorator, Builder, Adapter, Command."],["page","lld","LLD recipe","Five steps in 25 minutes. What they score."],["design","parking"],["design","library"],["design","vending"],["design","locker"],["design","ratelimiter"],["page","behav","Behavioural","Your 60-second intro and three STAR stories."],["page","mock","Mock interview","A full 60 minutes against the clock, with a scorecard."],["page","cheat","Cheat sheet","Read it on the morning of the interview."]]],
 [2,[["topic","window"],["topic","sort"],["topic","ll"],["topic","tree"],["topic","bsearch"],["topic","heap"],["topic","graph"],["design","elevator"],["design","snake"],["design","splitwise"],["design","movie"],["design","logger"],["design","atm"],["design","notify"]]],
 [3,[["topic","dp"],["topic","back"],["topic","greedy"],["topic","matrix"]]],
 [4,[["topic","math"],["topic","advanced"],["page","res","Resources","The best external links for after the interview."]]]
];
function roadCard(it){
  if(it[0]==="topic")return tcard(TP[it[1]]);
  if(it[0]==="design"){const d=DES.find(x=>x.id===it[1]);return pageCard("d-"+d.id,"LLD: "+esc(d.t),esc(d.blurb),cardDone("d-"+d.id,"Design you can run"))}
  return pageCard(it[1],esc(it[2]),esc(it[3]),cardDone(it[1],"Lesson"));
}
function drawRoadmap(){
  const tot=PB.length,sv=PB.filter(p=>solved[p.id]).length;
  $("#rm-stats").innerHTML=`<b>${nf(sv)} of ${nf(tot)}</b> problems solved`;
  const nxt=TOP.map(i=>PBI[i]).find(p=>!solved[p.id])||sortedPB.find(p=>!solved[p.id]);
  $("#rm-next").innerHTML=(nxt?nextP(nxt):"")+`<a class="btn" href="#python">Start from zero: Python basics</a><a class="btn" href="#arena">Open the practice arena</a>`;
  $("#rm-top").innerHTML=TOP.map((id,i)=>{const p=PBI[id];return`<a href="#solve-${id}"><span class="tn">${solved[id]?Ic("check")+'<span class="vh">Solved</span>':i+1}</span><span class="tt">${esc(p.t)}</span><span class="df ${p.d}">${DFN[p.d]}</span></a>`}).join("");
  $("#rm-tiers").innerHTML=ROAD.map(([pr,items])=>tierHead(["","Most likely asked","Common follow-ups, after P1","If you have time","A stretch"][pr],pr,prStats(pr))+`<div class="cards c3">${items.map(roadCard).join("")}</div>`).join("");
}

// ============ countdown & mock ============
function drawCountdown(){const el=$("#hc-cd");if(!SET.date){el.hidden=true;return}el.hidden=false;const T0=new Date(SET.date+"T09:00:00"),ms=T0-new Date();if(SET.date===today()){el.innerHTML=Ic("alarm")+`<span><span class="lg">Interview day: </span>good luck!</span>`;return}if(!(ms>0)){el.hidden=true;return}const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);el.innerHTML=`${Ic("alarm")}<span><span class="lg">Interview in </span>${d?d+"d ":""}${h}h</span>`;el.title="Time until your interview"}
function tickCd(){drawCountdown()}
const mkSaved=()=>{const m=store.get("mock",{});return{start:+m.start||null,acc:+m.acc||0}};let mk=mkSaved();
function mkElapsed(){return mk.start==null?mk.acc:mk.acc+Math.max(0,Date.now()-mk.start)}   // the clock of the device that started it can be ahead of this one
let mkT=0;
// The hour as a ring of four arcs, one for each part of the interview: what is left is coloured, so it empties from the top.
// Called every second on every page while the clock runs: away from the mock page only the chip in the top bar changes. It goes ten minutes
// after the hour, or a mock that was left alone would stand at 00:00 up there for days.
function drawMock(){const el=Math.min(mkElapsed()/1000,3600),left=3600-el,run=mk.start!=null,over=left<=0;
  const sec=Math.ceil(left),clock=`${String(Math.floor(sec/60)).padStart(2,"0")}:${String(sec%60).padStart(2,"0")}`;   // the second that has begun counts: a full hour at the start, 00:00 when it's over
  const hc=$("#hc-mock");hc.hidden=!run||mkElapsed()>42e5;hc.innerHTML=Ic("mock")+`<span><span class="lg">Mock </span>${clock}</span>`;hc.title="Mock interview: time left";
  clearTimeout(mkT);if(run)mkT=setTimeout(drawMock,1004-mkElapsed()%1000);   // on the mock's own second, or the first one would take up to two
  if(!$("#mock").classList.contains("on"))return;
  const li=$$("#mk-phases>li"),arcs=$$("#mk-ring .f"),m=el/60;let at=0,cur=-1;$("#mk-clock").textContent=clock;
  PH.forEach(([n,len],i)=>{const a=at,b=at+=len,here=!over&&m>=a&&m<b,on=here&&(run||m>0),d=Math.max(0,Math.min(1,(b-m)/len))*(len-1.6);if(here)cur=i;
    arcs[i].setAttribute("stroke-dasharray",`${d.toFixed(3)} 60`);arcs[i].setAttribute("stroke-dashoffset",(d+.8-b).toFixed(3));arcs[i].style.visibility=d?"":"hidden";arcs[i].classList.toggle("on",on);
    li[i].classList.toggle("cur",on);li[i].style.setProperty("--f",Math.max(0,Math.min(1,(m-a)/len)).toFixed(3));if(on)li[i].setAttribute("aria-current","step");else li[i].removeAttribute("aria-current");
    const ok=m>=b;if(li[i].classList.contains("ok")!==ok){li[i].classList.toggle("ok",ok);$(".nleaf",li[i]).innerHTML=ok?Ic("check","tickin"):i+1}});
  const ph=$("#mk-phase"),now=over?"Time's up. Score yourself below.":!run&&!m?"Ready when you are":!run?"Paused":PH[cur][0];if(ph.textContent!==now)ph.textContent=now;   // a screen reader says the new part, once
  const go=$("#mk-go");go.textContent=run&&!over?"Pause":over?"Start again":m?"Resume":"Start";go.classList.toggle("go",!run||over);$("#mk-reset").disabled=!m&&!run;
  $("#mk-code").classList.toggle("go",run&&cur===1);$("#mk-lld").classList.toggle("go",run&&cur===2);$("#mk-box").classList.toggle("last",run&&left<=60&&!over);
}
const LLDMAP={"Parking lot":"parking","Library management":"library","Vending machine":"vending","Elevator system":"elevator","Movie ticket booking":"movie","Splitwise":"splitwise","Snake and ladder":"snake","ATM":"atm"};
function setupMock(){
  $$("#mk-phases>li").forEach((li,i)=>li.insertAdjacentHTML("afterbegin",`<span class="nleaf" aria-hidden="true">${i+1}</span><div class="mphh"><b>${esc(PH[i][0])}</b><span class="small">${PH[i][1]} min</span></div>`));
  {let at=0;const arc=(cls,a,len)=>`<circle class="${cls}" cx="60" cy="60" r="52" pathLength="60" stroke-dasharray="${len-1.6} 60" stroke-dashoffset="${-a-.8}"/>`,L=PH.map(([,len])=>[at,(at+=len)&&len]);$("#mk-ring").innerHTML=L.map(x=>arc("t",...x)).join("")+L.map(x=>arc("f",...x)).join("")}
  $("#mk-go").addEventListener("click",()=>{if(mkElapsed()>=36e5)mk={start:Date.now(),acc:0};else if(mk.start==null)mk.start=Date.now();else{mk.acc=mkElapsed();mk.start=null}store.set("mock",mk);drawMock()});
  $("#mk-reset").addEventListener("click",()=>{mk={start:null,acc:0};store.set("mock",mk);drawMock();$("#mk-go").focus({preventScroll:true})});   // Reset can't be pressed again now: the keyboard goes on to Start
  $("#mock")._onShow=drawMock;
  $("#mk-code").addEventListener("click",()=>{if(mk.start==null){mk.start=Date.now();store.set("mock",mk);drawMock()}const pool0=PB.filter(p=>p.pr<=2&&!isJS(p)&&!p.kind),u=pool0.filter(p=>!solved[p.id]),pool=u.length?u:pool0;location.hash="solve-"+pool[Math.floor(Math.random()*pool.length)].id});
  const LL=LLDP.concat([["Amazon Locker","Assign packages to the smallest fitting locker, pickup code, expiry after 3 days."],["Rate limiter","allow(client) with per-client limits; token bucket or sliding window."],["Logging framework","Singleton logger with levels and pluggable outputs."],["Notification service","Users subscribe to events and get them by email / SMS / push."]]);
  $("#mk-lld").addEventListener("click",()=>{const p=LL[Math.floor(Math.random()*LL.length)];const did=LLDMAP[p[0]]||{"Amazon Locker":"locker","Rate limiter":"ratelimiter","Logging framework":"logger","Notification service":"notify"}[p[0]];const box=$("#mk-lldp");box.innerHTML=`<div class="mlld"><h3>Design: ${esc(p[0])}</h3><p>${esc(p[1])}</p><p class="small">Start with: "Before I design, let me clarify a few requirements…"${did?` · Afterwards compare with the <a href="#d-${did}">reference design</a>.`:""}</p></div>`;if(Motion.full())Motion.rise(box.firstChild,0,.7)});
  let scs=store.get("score",{});
  $("#score").innerHTML=`<p id="sctot" role="status"></p>`+SC.map((s,i)=>`<label class="tick"><input type="checkbox" data-sc="${i}" ${scs[i]?"checked":""}><span>${esc(s)}</span></label>`).join("");
  const scTot=()=>{const n=SC.filter((s,i)=>scs[i]).length;$("#sctot").innerHTML=`<b>${n} of ${SC.length}</b> `+(n>=8?"Interview-ready behaviour.":n>=5?"Good base. Redo the unchecked habits in your next practice.":n?"Focus on the habits, not more problems. They're what gets scored.":"Tick what you did.")};
  $("#score").addEventListener("change",e=>{const c=e.target;if(c.dataset.sc!=null){scs[c.dataset.sc]=c.checked;store.set("score",scs);scTot()}});scTot();
  store.onChange(()=>{scs=store.get("score",{});$$("#score input").forEach(c=>{c.checked=!!scs[c.dataset.sc]});scTot();mk=mkSaved();drawMock()});
  drawMock();
}

// ============ bars ============
function bars(el,data,max,unit){if(!el)return;el.innerHTML=data.map(([n,v,l])=>`<div class="b"><span>${esc(n)}</span><div class="t"><i style="width:${Math.max(3,v/max*100)}%"></i></div><em>${esc(l||(v+" "+unit))}</em></div>`).join("")}

// ============ boot ============
// what a page of its own needs to work: its code, quizzes, lists and the "Mark as done" at its end
const mountParts=el=>{$$("pre[data-c]",el).forEach(p=>codeBlock(p,C[p.dataset.c]||"",p.dataset.lang||"py"));$$("[data-quiz]",el).forEach(mountQuiz);$$("[data-plist]",el).forEach(mountPlist);$$("[data-done]",el).forEach(mountDone);
  $$('a[href^="http"]:not([target])',el).forEach(a=>{a.target="_blank";a.rel="noopener";a.insertAdjacentHTML("beforeend",Ic("ext"))})};   // a link that leads out looks and works like all the others: an arrow, and a tab of its own
buildTopics();buildDesigns();setupArena();setupMock();mountParts();
// What is typed in a story is saved at once, so the newest text can always go in. Without this the next letter would save the old one over the text from another tab or device
const stories=()=>$$("[data-story]").forEach(t=>{const v=store.get("story:"+t.dataset.story,"");if(t.value!==v)t.value=v});
bars($("#hourbars"),[["Intro, small talk",5],["Coding problem",25],["Low-level design",25],["Your questions",5]],25,"min");
bars($("#lldbars"),[["Requirements",4],["Entities",4],["Class outline",4],["Code the core",10],["Walk-through",3]],10,"min");
bars($("#bigo"),[["O(1) dict lookup",Math.log10(1)+.15,"1 step"],["O(log n) binary search",Math.log10(10),"about 10"],["O(n) one loop",Math.log10(1000),"1,000"],["O(n log n) sorting",Math.log10(10000),"about 10,000"],["O(n²) nested loops",Math.log10(1e6),"1,000,000"]],6,"");
if($("#stories")){$("#stories").innerHTML=ST.map(([k,l])=>`<label for="st-${k}"><h3>${esc(l).replace(" / ","&nbsp;/ ")}</h3></label><textarea class="story" id="st-${k}" data-story="${k}" placeholder="S: …&#10;T: …&#10;A: I … then I … then I …&#10;R: (a number)">${esc(store.get("story:"+k,""))}</textarea>`).join("");
  document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.story)store.set("story:"+t.dataset.story,t.value)});
  store.onChange(stories)}
$("#roadmap")._onShow=drawRoadmap;
// Esc stops a run. What is open closes first: a window, a menu, a suggestion of the editor or its Find. A selected word there doesn't count
{let open=false;document.addEventListener("keydown",e=>{if(e.key==="Escape")open=!!(DRAWER.which()||$("dialog[open],.cm-tooltip-autocomplete,.cm-search")||e.target.closest(".ws.max .wed"))},true);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ACTIVE&&!open&&(!e.defaultPrevented||e.target.closest(".cm-content")))stopActive()})}
// ============ settings & theme ============
// One list drives the whole Settings panel: [key, title, help, type, options]. Types: seg (pick one), on (on/off), date, html.
// The pages you can take out of the menu, with the icon and the name they have there
const NAVOPT=["python","method","oop","patterns","lld","designs","mock","behav","cheat","res"].map(id=>[id,Ic(id)+" "+viewName(id)]);
const DARKTH=new Set(["dark","amoled","nord"]),SKINS=new Set(["amoled","nord","sepia","forest"]);
// A row: [key, title, what it does, kind, options, class, group]. A group name starts a new group. An option: [value, label, what it does].
const SETTABS=[
 ["look",Ic("look"),"Appearance",[
  ["theme","Theme","System follows your phone or computer. AMOLED black saves battery on phone screens.","themes",[["system","System"],["light","Light"],["forest","Forest"],["sepia","Sepia"],["nord","Nord"],["dark","Dark"],["amoled","AMOLED"]]],
  ["accent","Accent colour","For main buttons, highlights and the place where you are.","swatch",[["deep","Deep blue"],["blue","Blue"],["teal","Teal"],["violet","Violet"],["pink","Pink"],["orange","Orange"]]],
  ["icons","Icons","","seg",[["one","One colour","Every icon has the colour of the words beside it."],["colour","Coloured","Each kind of thing has its own colour, the same on every page."]]],
  ["icoStr","Colour strength","How much colour the icons have.","range",{min:20,max:100,step:10,show:[["course","Learn"],["arena","Practise"],["mock","Test"],["drill","Review"],["oop","Design"],["d-hld","Systems"],["d-web","Software"],["coach","AI"]]}],
  ["ts","Text size","Size of the reading text.","seg",[["s","S"],["m","M"],["l","L"],["xl","XL"]],"","Reading"],
  ["font","Reading font","Atkinson Hyperlegible is designed to be easy to read.","seg",[["hanken","Hanken"],["system","System"],["atkinson","Atkinson"]]],
  ["width","Reading width","How wide paragraphs and pages can get.","seg",[["narrow","Narrow"],["normal","Normal"],["wide","Wide"]]],
  ["density","Spacing","Compact fits more on the screen.","seg",[["comfy","Comfortable"],["compact","Compact"]]],
  ["anim","Animations","","seg",[["auto","Auto","On, unless your device asks for less motion."],["full","Full","Small motion when pages change and when you solve something."],["reduced","Gentle","Things only fade in and out."],["off","Off","Nothing moves."]],"","Motion and touch"],
  ["haptic","Vibration feedback","A light buzz when you tick a step, finish a lesson, open a panel or scrub through a lesson's contents. Phones only.","on"]]],
 ["layout",Ic("layout"),"Layout",[
  ["sb","Sidebar","Hide it for a wider workspace. The "+Ic("menu")+" button does the same.","on",0,"","Menu and panels"],
  ["edge","Open panels at the screen edge","","on",[[false,"","Move the mouse to the left edge and the menu slides out, move it anywhere along the right edge for this page's contents. Needs a mouse or trackpad."],[true,"","They slide away when the mouse leaves. The menu isn't always visible any more: press "+Ic("menu")+" to keep it open. The small dashes at the right edge always open the contents."]]],
  ["sub","Topic lists in the sidebar","Show every topic and design under its section.","on"],
  ["nav","Sidebar sections","Untick the pages you don't need. The rest of the menu always stays.","checks",NAVOPT.map(([id,l])=>["nav_"+id,l])],
  ["hdr","","","checks",[["hdr_solved",Ic("done")+" Solved counter"],["hdr_cd",Ic("alarm")+" Interview countdown"],["hdr_mock",Ic("dot")+" Running mock timer"],["hdr_sync",Ic("sync")+" Sync button"]],"","Shown in the top bar"],
  ["full","Full screen","Only the page, nothing around it. Esc or the button in the corner leads back.","html",`<button type="button" data-full>Start</button>`,"","Full screen"],
  ["fshow","Shown in full screen","","checks",FOCUS.SHOW.map(o=>o.slice(0,2))],
  ["line","Your path as a line","One stop for each chapter, and where you are.","seg",[["today","On Today"],["side","In the menu"],["both","Both"],["off","Off"]],"","On the pages"],
  ["hero","Next problem on the Roadmap","The buttons at the top of the Roadmap: your next problem, Python basics and the arena.","on"],
  ["prio","Priority colours","Red, orange, blue and grey tags and dots.","on"],
  ["diff","Difficulty labels","Easy, Medium, Hard.","on"]]],
 ["editor",Ic("keys"),"Editor",[
  ["fs","Code font size","Editor and code blocks.","seg",[["s","S"],["m","M"],["l","L"],["xl","XL"]],"","Look"],
  ["edTheme","Editor colours","","seg",[["dark",Ic("moon")+" Dark"],["light",Ic("sun")+" Light"]]],
  ["ln","Line numbers","","on"],
  ["activeLine","Highlight the current line","","on"],
  ["wrap","Wrap long lines","Long lines continue on the next row instead of scrolling sideways.","on"],
  ["suggest","Suggestions while typing","Names, keywords and methods as you type. Turn off to practise like a whiteboard.","on",0,"","Typing"],
  ["close","Auto-close brackets","Typing ( adds ) for you.","on"],
  ["indent","Indent size","Auto uses 4 spaces for Python and 2 for JavaScript.","seg",[[0,"Auto"],[2,"2"],[4,"4"]]],
  ["xkeys","Extra keys bar","Tab, brackets and arrows above the editor. Auto shows it on touch screens.","seg",[["auto","Auto"],["always","Always"],["off","Off"]]]]],
 ["practice",Ic("practice"),"Practice",[
  ["timer","Problem timer","The clock in the workspace bar.","on",0,"","Timer"],
  ["tmode","Timer starts as","","seg",[[0,"Stopwatch"],[15,"15 min"],[25,"25 min"],[45,"45 min"]]],
  ["hints","Hints","","seg",[["closed","Hidden until I ask"],["open","Always open"]],"","While you solve"],
  ["confirmReset","Ask before “Reset code”","","on"],
  ["celebrate","Celebrate when accepted","A few leaves fly up on Accepted.","on",0,"","Afterwards"],
  ["afterAC","After Accepted","","seg",[["next","Offer the next problem"],["stay","Just show the result"]]],
  ["hideSolved","Hide solved problems in lists","Topic lists and the arena show only what's left.","on"]]],
 ["learn",Ic("lecture"),"Learning",[
  ["mypath","Your path","Pick the chapters you want, in your order. Today and Continue follow it.","html",`<button type="button" data-path-edit>${Ic("write")} Edit your path</button>`,"","Your path"],
  ["form","Lessons open as","","seg",[["quick",Ic("quick")+" Quick","Two minutes: the idea in plain words, the few things to know, an example and the usual mistake."],["read",Ic("read")+" Read","The full text, with an example and the common mistakes. You can also switch on the lesson itself."],["watch",Ic("film")+" Watch","The video first, the text after it. You can also switch on the lesson itself."]],"","Lessons"],
  ["lesson","Lesson style","","seg",[["full",Ic("course")+" Full guided","From “like you're 5” to expert, with practice at each step."],["quick",Ic("quick")+" Quick review","Only the summary card."]]],
  ["play","Interactive parts","","seg",[["simple",Ic("eye")+" Simple","Your task, the picture and Next. More opens the code, the numbers and the challenges."],["all",Ic("layout")+" Everything","Starts with all of it open: the code, the numbers and the challenges."]]],
  ["ask","“Ask yourself” pauses","Lessons stop and ask you a question before showing the answer.","seg",[["tap","Tap to reveal"],["open","Always open"]]],
  ["recall","Recall before the summary","The summary stays folded until you've tried to say what you remember. Trying first makes it stick better than reading it straight away.","on"],
  ["vsrc","Play videos from","","seg",[["auto","Automatic","Checks whether YouTube works here, and switches to the lectures if it doesn't."],["yt","YouTube","The videos chosen for each lesson. Can't open YouTube? Pick <b>Lectures</b>."],["lec","Lectures","Lessons lead with full lectures and talks from universities and open conferences (Harvard CS50, MIT, UC Berkeley, FOSDEM and others). They play on the page, with the written summaries open."],["inv","Mirror","YouTube links go through a volunteer Invidious server. These are often down."],["text","Text only","All videos are hidden."]],"wide","Videos"],
  ["vinst","Mirror server","Mirrors are run by volunteers. If one is slow or down, pick another, or find more at <a href=\"https://docs.invidious.io/instances/\" target=\"_blank\" rel=\"noopener\">docs.invidious.io/instances</a>. (Some show a short “you're not a bot” check first.)","seg",INV_HOSTS.map(h=>[h,h]),"wide"],
  ["date","My interview date","Optional. Shows a countdown in the top bar.","date",0,"","Interview"]]],
 ["find",Ic("search"),"Search",[
  ["spShow","Before you type","","checks",[["sp_cont","Continue"],["sp_apps","Apps and pages"],["sp_acts","Actions"]],"","When it opens"],
  ["spLast","Last visited","The pages you opened last, also from your last visit. Kept on this device only. Off clears the list.","on"],
  ["spGrid","Apps and pages","Choose what stands in the grid, and in which order.","html",`<button type="button" data-find-edit>${Ic("sliders")} Edit the grid</button>`],
  ["spFind","What it finds","Pages and actions are always found.","checks",[["sk_lesson","Lessons"],["sk_problem","Problems"],["sk_design","Designs"],["sk_topic","Topics"],["sk_part","Parts of the open page"],["sk_set","Settings"]],"","While you type"],
  ["spAns","Quick answers","A sum such as 2^31, what a term means, or the Big-O of a topic stands above the results.","on"],
  ["spReset","Reset the search","Puts the grid and these settings back to the default.","html",`<button type="button" id="set-findreset">Reset search</button>`,"","Start again"]]],
 ["data",Ic("data"),"Data & app",[
  ["install","Install as an app",`<span id="set-install-hint">Adds the course to your home screen. It opens full screen and works offline.</span>`,"html",`<button type="button" id="set-install" hidden>Install app</button>`,"","App"],
  ["update","Updates",`<span id="set-upd" role="status"></span>`,"html",`<div class="acts"><span id="set-version" class="small"></span><button type="button" id="set-update" hidden>Check for updates</button></div>`],
  ["daily","Daily reminder","One notification a day with your next lesson, the number of cards to review and your streak. It's skipped on days you've already studied.","on",`<label class="dayt">Every day at <input type="time" class="dinp" id="set-dtime"></label><p class="shelp" id="set-dmsg" role="status"></p>`,"app-only"],
  ["appver","App version","The Android app checks for a newer version once a day and offers it. Lessons and fixes arrive by themselves; a new app version adds phone features.","html",`<div id="set-appver" class="acts"><span class="small" id="set-appv"></span> <button type="button" id="set-appchk">Check for a new app version</button></div>`,"app-only"],
  ["sync","Sync across devices","Keep the same progress on your phone and computer with one secret code. No account or <span class='nb'>sign-in</span>. Your progress and code are encrypted on this device before upload, so the server can't read them.","html",`<div id="set-sync"></div>`,"wide","Your progress"],
  ["backup","Backup and move","Progress is saved on this device. Export a file to back it up or move it to another device.","html",`<div class="acts"><button type="button" id="set-export">${Ic("download")} Export</button><button type="button" id="set-import">${Ic("upload")} Import</button><input type="file" id="set-file" accept="application/json,.json" hidden></div>`],
  ["resetset","Reset settings","Puts every setting back to its default. Your progress stays.","html",`<button type="button" id="set-defaults">Reset settings</button>`,"","Start again"],
  ["resetall","Reset progress","Clears solved marks, saved code, quiz answers, stories and the mock timer on this device.","html",`<button type="button" class="danger" id="set-reset">Reset everything…</button>`]]]];
let SETTAB="look";
const resetFind=view=>{for(const k of Object.keys(SET))if((view?/^(spLast$|spot$|sp_)/:/^(sp[A-Z]|spot$|s[pk]_)/).test(k))if(k in DEFSET)SET[k]=DEFSET[k];else delete SET[k];store.set("settings",SET)};   // only what belongs to the search. view: only what Edit shows there, the grid and what stands before you type
function setRow([k,t,help,type,opt,cls]){   // a row without a title is named by its group
  const J=v=>`'${JSON.stringify(v)}'`,own=Array.isArray(opt)&&opt.some(o=>o[2]),more=!own&&opt||"",name=`aria-labelledby="${t?"st":"sg"}-${k}"${help||own?` aria-describedby="sh-${k}"`:""}`,grp=`role="group" ${name} data-set="${k}"`;
  const text=`${t?`<b id="st-${k}">${t}</b>`:""}${own?`<span class="shelp" id="sh-${k}">${opt.map(o=>`<span data-o=${J(o[0])}>${o[2]}${help?" "+help:""}</span>`).join("")}</span>`:help?`<span class="shelp" id="sh-${k}">${help}</span>`:""}`;
  const pic=(th,skin)=>`<span class="tpv" data-theme="${th}"${skin?` data-skin="${skin}"`:""}><b>Aa</b><i></i></span>`;
  const ctl=type==="on"?`<span class="swi" ${more?`id="set-${k}"`:`data-set="${k}"`}><button type="button" role="switch" id="ss-${k}" ${name}></button></span>${more}`
    :type==="seg"?`<div class="seg" ${grp}>${opt.map(([v,l])=>`<button type="button" data-v=${J(v)}>${l}</button>`).join("")}</div>`
    :type==="themes"?`<div class="themes" ${grp}>${opt.map(([v,l])=>`<button type="button" data-v=${J(v)}><span class="tpb" aria-hidden="true">${v==="system"?pic("light")+pic("dark"):pic(DARKTH.has(v)?"dark":"light",SKINS.has(v)&&v)}</span>${l}</button>`).join("")}</div>`
    :type==="swatch"?`<div class="swatches" ${grp}>${opt.map(([v,l])=>`<button type="button" data-v=${J(v)} aria-label="${l}" title="${l}"><span class="tpv" data-accent="${v}">${Ic("check")}</span></button>`).join("")}</div>`
    :type==="checks"?`<div class="checks" role="group" ${name}>${opt.map(([kk,l])=>`<label><input type="checkbox" data-check="${kk}"> ${l}</label>`).join("")}</div>`
    :type==="range"?`<div class="icstr"><input type="range" id="set-${k}" min="${opt.min}" max="${opt.max}" step="${opt.step}" ${name}><output for="set-${k}"></output></div><ul class="icleg" aria-label="What the colours mean">${opt.show.map(([i,l])=>`<li>${Ic(i)}${l}</li>`).join("")}</ul>`
    :type==="date"?`<input type="date" id="set-date" class="dinp" max="9999-12-31" ${name}>`:opt;
  return`<div class="srow${type==="on"?" sw":""}${own?" opt":""}${type==="checks"||type==="themes"||type==="range"?" wide":""}${cls?" "+cls:""}"${k==="install"?' id="set-install-row"':k==="vinst"&&SET.vsrc!=="inv"||k==="icoStr"&&SET.icons!=="colour"?" hidden":""}>${type==="on"?`<label class="sinfo" for="ss-${k}">${text}</label>`:text&&`<div class="sinfo">${text}</div>`}${ctl}</div>`;
}
// Most settings are classes on the page. These are read while a page is drawn, so the page behind the settings is told.
function followSet(k){const sec=$(".view.on"),g=k==="recall"&&$("#recall1",sec);
  if(k==="play"&&typeof PLAYER!=="undefined")PLAYER.refresh();
  if(WS&&k==="tmode"&&WS.setLimit)WS.setLimit(+SET.tmode);
  if(WS&&k==="hints"&&WS.setHints)WS.setHints();
  if((k==="hideSolved"||k==="lesson")&&$("[data-plist],#af-table,.lmode",sec))refreshView();
  if(g){g.hidden=!SET.recall;$(".rc-body",sec).hidden=SET.recall}
  if(k==="line"){drawNavNow();if(sec&&sec.id==="home")refreshView()}
  if(k==="form"&&sec&&sec.id==="concept"){setForm(sec,CI[pageId().slice(2).split("/")[0]],SET.form,true);sec._upd(true)}
}
function setupSettings(){
  const dlg=$("#settings"),body=$("#set-body"),tabs=$("#set-tabs");
  const groups=rows=>{let s="";for(const r of rows){if(r[6]||!s)s+=(s?"</div>":"")+(r[6]?`<div class="setg" role="group" aria-labelledby="sg-${r[0]}"><h5 id="sg-${r[0]}">${r[6]}</h5>`:`<div class="setg">`);s+=setRow(r)}return s+"</div>"};
  tabs.innerHTML=SETTABS.map(([id,ic,n])=>`<button type="button" role="tab" id="stab-${id}" aria-controls="spane-${id}" data-tab="${id}">${ic} ${n}</button>`).join("");
  body.innerHTML=SETTABS.map(([id,ic,n,rows])=>`<section class="stab" data-tab="${id}" id="spane-${id}" role="tabpanel" aria-labelledby="stab-${id}"><h4>${n}</h4>${groups(rows)}</section>`).join("");
  const seeTab=(b,soft)=>{tabs.scrollTo({left:b.offsetLeft-(tabs.clientWidth-b.offsetWidth)/2,behavior:soft?"smooth":"auto"});const r=b.offsetTop-tabs.scrollTop;if(r<0||r+b.offsetHeight>tabs.clientHeight)tabs.scrollTop=b.offsetTop-20};
  const showTab=(id,focus)=>{const now=SETTAB!==id;SETTAB=id;
    $$("button",tabs).forEach(b=>{const on=b.dataset.tab===id;b.classList.toggle("on",on);b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1;b.autofocus=on;
      if(on){if(focus)b.focus({preventScroll:true});seeTab(b,now&&Motion.full())}});
    $$(".stab",body).forEach(x=>{x.hidden=x.dataset.tab!==id;if(!x.hidden&&now&&dlg.open&&Motion.full())$$(".setg",x).slice(0,4).forEach((g,i)=>Motion.rise(g,i,.5))});body.scrollTop=0};
  tabs.addEventListener("click",e=>{const b=e.target.closest("button[data-tab]");if(b)showTab(b.dataset.tab)});
  tabs.addEventListener("keydown",e=>{const B=$$("button",tabs),i=B.indexOf(document.activeElement),n={ArrowDown:i+1,ArrowRight:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:-1}[e.key];if(i<0||n==null)return;e.preventDefault();showTab(B[(n+B.length)%B.length].dataset.tab,true)});
  const str=$("#set-icoStr"),sayStr=()=>{const v=str.value+"%";str.nextSibling.value=v;str.setAttribute("aria-valuetext",v);document.documentElement.style.setProperty("--ick",v)};
  str.addEventListener("input",sayStr);str.addEventListener("change",()=>{SET.icoStr=+str.value;saveSettings()});   // the page follows the slider, and it is saved when you let go
  const mark=()=>{
    $$("[data-set]",body).forEach(g=>{const v=SET[g.dataset.set],is=JSON.stringify(v);
      if(g.matches(".swi")){const b=g.firstChild;b.classList.toggle("on",!!v);b.setAttribute("aria-checked",!!v);b.dataset.v=!v}   // a switch says what pressing it would set
      else $$("button",g).forEach(b=>{const on=is===b.dataset.v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
      $$("[data-o]",g.parentNode).forEach(x=>x.classList.toggle("on",x.dataset.o===is))});
    $$("[data-check]",body).forEach(c=>c.checked=SET[c.dataset.check]!==false);$("[data-full]",body).textContent=FOCUS.on?"Leave":"Start";
    $("#set-date").value=SET.date||"";$("#st-vinst").closest(".srow").hidden=SET.vsrc!=="inv";str.value=icoStr();sayStr();str.closest(".srow").hidden=SET.icons!=="colour";
    // the themes are shown in the chosen accent, the accents as they look in this theme
    $$(".themes .tpv",body).forEach(x=>x.dataset.accent=SET.accent);$$(".swatches .tpv",body).forEach(x=>x.dataset.theme=document.documentElement.dataset.theme);
  };
  const from=(b,fn)=>{const r=b.getBoundingClientRect();Motion.swap(fn,r.left+r.width/2,r.top+r.height/2)};   // the new look grows out of the button
  body.addEventListener("click",e=>{const b=e.target.closest("[data-set] button");if(!b)return;const k=b.closest("[data-set]").dataset.set;const v=JSON.parse(b.dataset.v);
    // the menu can only slide out if it isn't always visible; turning this off puts it back as it was
    if(k==="edge"&&v!==SET.edge){if(v){SET.sbWas=SET.sb;SET.sb=false}else{SET.sb=SET.sb||SET.sbWas!==false;delete SET.sbWas}}
    const go=()=>{SET[k]=v;saveSettings();mark();followSet(k)};
    if((k==="theme"||k==="accent"||k==="icons")&&v!==SET[k])from(b,go);else go()});
  body.addEventListener("change",e=>{const c=e.target.closest("[data-check]");if(!c)return;const k=c.dataset.check;if(k.startsWith("focus"))FOCUS.show(k,c.checked);else{SET[k]=c.checked;saveSettings()}});
  $("[data-full]",body).addEventListener("click",()=>{dlg.close();FOCUS.set(!FOCUS.on)});
  const foot=()=>{const f=$(".setfoot",dlg),to=innerWidth>700&&innerHeight>480?body.parentNode:body;if(f.parentNode!==to)to.append(f)};   // on a phone the footnote stands at the end of the section
  setupSettings.mark=()=>{if(dlg.open)mark()};   // changed in another tab, or on another device
  const open=()=>{mark();showTab(SETTAB);foot();dlg.showModal();showTab(SETTAB)};
  addEventListener("resize",()=>{if(dlg.open){foot();seeTab($(".on",tabs))}});   // the phone was turned, or the window made smaller
  $("#set-btn").addEventListener("click",open);
  OPEN_SETTINGS=tab=>{if(tab)SETTAB=tab;open()};
  document.addEventListener("click",e=>{const b=e.target.closest("[data-open-settings]");if(b)OPEN_SETTINGS(b.dataset.openSettings)});   // with a name: that section
  dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
  setupSyncBtn();
  $("#sb-toggle").addEventListener("click",()=>{if(DRAWER.narrow()){if(DRAWER.which()==="side")DRAWER.close();else DRAWER.open("side")}else if(FOCUS.on)FOCUS.show("focusSide",!SET.focusSide);else{DRAWER.close();SET.sb=!SET.sb;const sd=$("#side");if(SET.sb)glide(sd,"marginLeft",true,()=>saveSettings());else{store.set("settings",SET);glide(sd,"marginLeft",false,()=>applySettings())}}});
  $("#toc-btn").addEventListener("click",()=>{if(PIN.can()){PIN.set(!PIN.want());return}if(DRAWER.which()==="toc"&&!DRAWER.peek)DRAWER.close();else{drawToc();DRAWER.open("toc")}});
  const backOf=w=>[$(w==="toc"?"#toc-btn":"#sb-toggle"),$("#focus-"+w),$("#focus-x")].find(shown)||document.body;   // the button that the keyboard returns to. In full screen it may be another one
  $("#toc-x").addEventListener("click",()=>{DRAWER.close();backOf("toc").focus({preventScroll:true})});
  $("#scrim").addEventListener("click",()=>DRAWER.close());
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&DRAWER.which()&&!document.querySelector("dialog[open]")){const p=DRAWER.peek,w=DRAWER.close();if(!p)backOf(w).focus({preventScroll:true})}});
  matchMedia("(max-width:1000px)").addEventListener("change",()=>{DRAWER.close();tocEdges()});
  for(const q of ["(prefers-color-scheme: dark)","(forced-colors: active)"])matchMedia(q).addEventListener("change",applySettings);
  addEventListener("beforeprint",()=>{const r=document.documentElement;r.dataset.theme="light";delete r.dataset.skin});addEventListener("afterprint",applySettings);   // paper is white: light words from a dark theme are too pale on it
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change",()=>{if(SET.anim==="auto")applySettings()});
  $("#set-findreset").addEventListener("click",()=>{resetFind();mark();toast("The search is back to its default.")});
  $("#set-defaults").addEventListener("click",()=>{if(!confirm("Put every setting back to its default? Your progress stays."))return;from($("#set-defaults"),()=>{const keep={date:SET.date,tmode:0},was=Object.assign({},SET);for(const k of Object.keys(SET))delete SET[k];Object.assign(SET,DEFSET,keep);saveSettings();mark();for(const k in DEFSET)if((was[k]||0)!==(SET[k]||0))followSet(k);toast("Settings reset to default.")})});
  $("#set-reset").addEventListener("click",()=>{if(!confirm("Reset ALL progress? Solved marks, saved code, quiz answers and stories will be deleted. This can't be undone. (Tip: export a backup first.)"+(typeof SYNC!=="undefined"&&SYNC.state()?" Sync will be turned off on this device; your synced copy stays on the server until you delete it.":"")))return;
    for(const k of store.keys())if(k!=="settings")store.set(k,null);store.clearAll(["settings","_ts","_daily"]);HIST.s=[];HIST.i=-1;try{for(const k of["today","recent","moved"])localStorage.removeItem("tic-device:"+k);sessionStorage.removeItem("tic:hist");for(const k of Object.keys(sessionStorage))if(/^(read:|sum:|xdraft$)/.test(k))sessionStorage.removeItem(k)}catch(e){}for(const o of[XDRAFT,TYPED])for(const k in o)delete o[k];takeIn();   // what is in memory goes too: the next press would write it back
    location.hash="home";setTimeout(()=>store.sent().then(()=>location.reload()),1200)});
  if(typeof SYNC!=="undefined")SYNC.mount($("#set-sync"));
  $("#set-export").addEventListener("click",()=>{const name="techinterview-progress-"+today()+".json";
    if(window.TICApp&&TICApp.saveFile){TICApp.saveFile(name,JSON.stringify(store.exportAll(),null,1));return}
    const blob=new Blob([JSON.stringify(store.exportAll(),null,1)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)});
  $("#set-import").addEventListener("click",()=>$("#set-file").click());
  // the page is loaded again with what came in. Not when some of it is only in memory: that would lose it
  $("#set-file").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{store.importAll(JSON.parse(await f.text()));
    if(store.kept()){await store.sent();alert("Progress imported.");location.reload()}else{alert("Progress imported. But this browser's storage is full or blocked, so it may be gone when you close the page.");dlg.close()}}catch(err){alert("Import failed: "+(err instanceof SyntaxError?"This is not a progress file from this course, or it is damaged.":err.message))}e.target.value=""});
  $("#set-date").addEventListener("change",e=>{SET.date=e.target.value||"";saveSettings()});
  document.addEventListener("click",e=>{const k=e.target.closest("[data-keys]");if(k){e.preventDefault();$("#keys").showModal()}});
  $("#keys").addEventListener("click",e=>{if(e.target.id==="keys")e.target.close()});wideKeys($("#keys"));
}
let OPEN_SETTINGS=()=>{};
// ============ sync button in the top bar ============
function setupSyncBtn(){
  const b=$("#sync-btn");if(!b)return;
  if(window.top!==window||typeof SYNC==="undefined"){b.hidden=true;return}
  b.insertAdjacentHTML("beforeend",`<span class="spin" aria-hidden="true"></span>${Ic("check").replace('class="','class="sok ')}`);let tick=0;
  const paint=()=>{
    const s=SYNC.state(),busy=SYNC.busy();
    const st=!s?"off":busy?"busy":s.err?"err":s.pend?"pend":"ok";
    if(b.dataset.s==="busy"&&st==="ok"){b.dataset.tick=1;clearTimeout(tick);tick=setTimeout(()=>delete b.dataset.tick,1700)}else if(st!=="ok")delete b.dataset.tick;   // it worked: a tick, once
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
    else if(r.why!=="off")toast("Couldn't sync: "+r.why,"Settings",()=>OPEN_SETTINGS("data"));
  });
}
const ACCENTS=new Set(["blue","teal","violet","pink","orange"]),OLDAC={green:"teal",purple:"violet"};   // deep (blue) is the default and has no attribute
const icoStr=()=>Math.min(100,Math.max(20,SET.icoStr||70));
const TS={s:15,m:16.5,l:18,xl:19.5};
function applySettings(){
  const th=matchMedia("(forced-colors: active)").matches?"system":SET.theme,dark=DARKTH.has(th)||(th==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);
  const r=document.documentElement;r.dataset.theme=dark?"dark":"light";
  if(SKINS.has(th))r.dataset.skin=th;else delete r.dataset.skin;
  const f=FS[SET.fs]||FS.m;r.style.setProperty("--edfs",f[0]+"px");r.style.setProperty("--edlh",f[1]+"px");
  SET.accent=OLDAC[SET.accent]||(ACCENTS.has(SET.accent)?SET.accent:"deep");if(SET.accent==="deep")delete r.dataset.accent;else r.dataset.accent=SET.accent;
  if(SET.icons==="colour")r.dataset.icons="colour";else delete r.dataset.icons;r.style.setProperty("--ick",icoStr()+"%");
  r.style.setProperty("--tfs",(TS[SET.ts]||TS.m)+"px");
  r.dataset.font=SET.font;r.dataset.width=SET.width;r.dataset.density=SET.density;
  const anim=SET.anim==="auto"?(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"full"):SET.anim;r.dataset.anim=anim;
  const cls={"no-prio":!SET.prio,"no-diff":!SET.diff,"no-hero":!SET.hero,"ask-open":SET.ask==="open","no-timer":!SET.timer,
    "no-hc-solved":!SET.hdr_solved,"no-hc-cd":!SET.hdr_cd,"no-hc-mock":!SET.hdr_mock,"no-hc-sync":!SET.hdr_sync,
    "xk-always":SET.xkeys==="always","xk-off":SET.xkeys==="off","ed-light":SET.edTheme==="light","lesson-quick":SET.lesson==="quick"};
  for(const [c,on] of Object.entries(cls))r.classList.toggle(c,!!on);
  FOCUS.cls();FOCUS.sideCls();if(FOCUS.on)PIN.draw();
  const pf=edPrefs();dropEds();EDS.forEach(e=>e.relayout(pf));
  drawCountdown();
  const bg=getComputedStyle(r).getPropertyValue("--bg").trim()||(dark?"#0d141b":"#fdfcf9");
  $$('meta[name="theme-color"]').forEach(m=>{m.content=bg;m.removeAttribute("media")});
  const bg0=r.dataset.theme+" "+bg;try{if(localStorage.getItem("tic-device:bg")!==bg0)localStorage.setItem("tic-device:bg",bg0)}catch(e){}   // the next start begins in this colour, before the styles are there
  try{if(window.TICApp&&TICApp.setTheme)TICApp.setTheme(bg,dark)}catch(e){}
  if(typeof curView!=="undefined"&&curView)drawNav(curView);
}
function saveSettings(){store.set("settings",SET);applySettings();refreshVids();checkYouTube()}
applySettings();setupSettings();
// The small editors on the page show the newest code. A problem's own page asks first when something was typed there (codeFromAfar)
const newCode=()=>{dropEds();EDS.forEach(e=>{const v=e.key&&!(WS&&WS.ed===e)?store.get("code:"+e.key,null):null;if(typeof v==="string"&&v!==e.get())e.set(v)})};
// Progress arrived from another device (or an import): take it in without disturbing what's on screen.
const takeMem=()=>{   // only what this tab keeps in memory
  atlasLoad();done=store.get("done",{});solved=store.get("solved",{});resolve=store.get("resolve",{});solvedAt=store.get("solvedAt",{});
  for(const k in qs)delete qs[k];Object.assign(qs,store.get("quiz",{}))};
const takeIn=()=>{
  takeMem();
  const v=SET.vsrc+SET.vinst;takeSet(store.get("settings",{}));applySettings();setupSettings.mark();if(v!==SET.vsrc+SET.vinst){refreshVids();checkYouTube()}drawHeader();
  for(const d of $$("[data-quiz],[data-done]")){const a=document.activeElement,on=d.contains(a),q=on&&a.closest("[data-q]");d.dataset.quiz?mountQuiz(d):mountDone(d);if(on)landOn(q?$(`[data-q="${q.dataset.q}"]`,d):$(a.localName,d)||d)}   // drawn once, not at each visit. The keyboard stays at its question
  newCode();refreshView();freshNav();if(typeof PLAYER!=="undefined")PLAYER.refresh();
};
store.onChange(takeIn);
// Another tab saved something. Each tab keeps the progress in memory and saves it whole: without this, the next tick here would write
// this tab's older copy over it. A tab in the background reads it at once too, because a run may still end there and is saved then; it draws its page again when somebody looks at it. What belongs to one problem ("tic:code:h1")
// is read when it's needed. If that problem is open here too, this tab takes it over when you come back to it.
{let t=0,far=false;const take=()=>{t=document.hidden?-1:0;if(!t)store.tell()},here=()=>{if(far&&!document.hidden){far=false;newCode();if((curView||"").startsWith("solve-"))refreshView()}},
  open=k=>WS&&k.endsWith(":"+WS.id)||[...EDS].some(e=>e.key&&k==="tic:code:"+e.key);
 addEventListener("storage",e=>{const k=e.key||"";if(k.startsWith("tic:story:"))stories();else if(/^tic:[a-z]\w*$/i.test(k)){if(document.hidden)takeMem();clearTimeout(t);t=setTimeout(take,120)}else if(/^tic:(code|note|cases|subs):/.test(k)&&open(k))far=true});
 addEventListener("focus",here);document.addEventListener("visibilitychange",here);
 document.addEventListener("visibilitychange",()=>{if(t&&!document.hidden){clearTimeout(t);take()}});
 addEventListener("pageshow",e=>{if(e.persisted)take()})}   // back from another site, with the page as it was left: meanwhile nobody told it anything
// Left open over night: a new day has a new plan, more is due, and the streak counts from today. Drawn again as soon as somebody looks
{let day=today();const turn=()=>{if(document.hidden||day===today())return;day=today();navSoon();if(/^(home|tracker)$/.test(curView))refreshView()};
 document.addEventListener("visibilitychange",turn);setInterval(turn,30000)}
function refreshView(){
  const id=curView||"";if(!id)return route();
  if(id.startsWith("solve-")){WS.look();codeFromAfar();return}
  const el=$("#concept");if(id.startsWith("c-")&&el._upd&&el._upd(true)!==false)return;
  if(/^(drill|coach|mock|trends|cp-)/.test(id))return;   // in the middle of a question or a chat: the next visit shows the new progress
  const sec=$(".view.on");if(!sec)return route();
  const y=scrollY,open=$$("details",sec).map(d=>d.open),xr=XROUTES.find(r=>id.startsWith(r.pre)&&r.ok(id.slice(r.pre.length)));
  const a=document.activeElement,who=e=>e.getAttribute("href")||e.textContent,was=sec.contains(a)&&who(a);
  if(xr)xr.open(id.slice(xr.pre.length));else if(sec._onShow)sec._onShow();else return;
  const now=$$("details",sec);if(now.length===open.length)now.forEach((d,i)=>{d.open=open[i]});
  if(was&&!sec.contains(document.activeElement)){const e=$$(a.tagName,sec).find(x=>who(x)===was);if(e){if(e.tabIndex<0)e.tabIndex=-1;e.focus({preventScroll:true})}}   // the keyboard stays on its link, though that is drawn anew
  window.scrollTo(0,y);setTimeout(drawToc,60);
}
// The open problem's code changed on another device or in another tab. If nothing was typed here, show it; otherwise ask.
function codeFromAfar(){
  if(!WS||!WS.ed)return;const w=WS,far=store.get("code:"+w.id,null);
  if(typeof far!=="string"||far===w.ed.get())return;
  if(w.ed.get()===w.code0){w.ed.set(far);w.code0=far;return}
  toast("There's different code for this problem from another device or tab.","Load it",()=>{$("#toast").hidden=true;if(WS===w){w.ed.set(far);w.code0=far}});toast.on="solve-"+w.id;
}
atlasBoot();drawHeader();tickCd();setInterval(tickCd,30000);
// a page that fails must not take the menu, the settings and the updates with it: the course opens instead, and the error is still reported
try{route()}catch(e){setTimeout(()=>{throw e});try{sessionStorage.removeItem("tic:updPlace")}catch(x){}location.replace("#course");route()}
refreshVids();checkYouTube();

// ============ the start screen (#boot in index.html) ============
// The page is there: the logo glides to its place in the top bar. After an update (and in the Android app) the logo's blue covers the page and
// draws back into the top bar. Nothing waits for this: the start screen lets every click through.
const topLogo=()=>{const e=$("header.top .lgo,header.top .logo"),r=e&&e.getBoundingClientRect();return r&&r.width&&r.bottom>0?[e,r]:null};
const flyTo=(R,e)=>`translate(${R.left+R.width/2-innerWidth/2}px,${R.top+R.height/2-innerHeight/2}px) scale(${R.width/e.offsetWidth})`;   // from the middle of the page into the box R
let COVER=null;   // a copy of the start screen: an update ends with the same picture that the next start begins with
function startDone(){
  const b=$("#boot");if(window.BOOT){BOOT.end();if(BOOT.slow){$("#toast").hidden=true;$("#said").textContent=""}}if(!b)return;
  COVER=b.cloneNode(true);$(".stepln",COVER).remove();$("p",COVER).textContent="";
  const tile=$("span",b),cv=$(".bcv",b),full=b.classList.contains("full"),L=topLogo(),seen=b.classList.contains("on")?+getComputedStyle(tile).opacity:0;
  const end=()=>{b.remove();if(L)L[0].style.visibility=""};
  if(!seen||!Motion.some()||document.hidden)return end();
  const quick=(e,o,ms=160)=>e&&e.animate([{opacity:getComputedStyle(e).opacity},{opacity:0}],Object.assign({duration:ms,easing:"ease-out",fill:"forwards"},o));
  if(!Motion.full()||!L||(!full&&seen<.6)){const a=b.animate([{opacity:1},{opacity:0}],{duration:200,easing:"ease-out",fill:"forwards"});a.onfinish=end;setTimeout(end,400);return}
  quick(b,{pseudoElement:"::before"},200);quick($(".stepln",b),{},120);quick($("p",b),{},120);
  const R=L[1],MS=430,o={duration:MS,easing:full?"cubic-bezier(.5,.02,.15,1)":Motion.EASE,fill:"forwards"};
  L[0].style.visibility="hidden";
  if(full)cv.animate([{transform:"none"},{transform:flyTo(R,cv)}],o);
  else{   // the climb takes its last step while the logo lands
    const up=$(".up",b),mk=$(".mk",b),an=up.getAnimations()[0];
    if(an){const c=an.currentTime||0,n=Math.floor(c/950);an.effect.updateTiming({iterations:n+1});an.updatePlaybackRate(Math.max(.4,((n+1)*950-c)/(MS-60)))}
    mk.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],o);up.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],o);
  }
  tile.animate([{transform:"none"},{transform:flyTo(R,tile)}],o).onfinish=end;setTimeout(end,MS+250);
}

// ============ updates: what is seen of them ============
// While a new version downloads, a thin line fills at the very top. Then a small dialog asks (#upd), and its tile shows the rest: the empty mark
// fills from its lower leaf (saving) to its upper leaf (installing) and grows over the page, which reloads under it.
const stepLine=(e,f)=>$$("i",e).forEach((x,i)=>{x.style.transform=`scaleX(${Math.max(0,Math.min(1,2*f-i))})`});
// f from 0 to 1, then the line fades out; below 0 it just goes. Settings tells the same in words, and lies over the line
function updBar(f){
  const b=$("#updbar");clearTimeout(updBar._t);if(f<0){b.hidden=true;return}
  b.hidden=$("#settings").open;b.classList.remove("out");stepLine(b,f);b.setAttribute("aria-valuenow",Math.round(Math.min(1,f)*100));
  updBar._t=f<1?setTimeout(()=>updBar(-1),60000):setTimeout(()=>{b.classList.add("out");updBar._t=setTimeout(()=>updBar(-1),420)},500);
}
// a line of text that changes softly: the old words leave fast, the new ones rise into their place
function softText(e,t){
  if(e._t===t&&e.textContent)return;e._t=t;if(!e.textContent||!Motion.full()||!e.offsetWidth){e.textContent=t;return}
  if(e._out)return;   // the old words are leaving already: the newest ones follow them
  const out=e._out=e.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translate(3px,-5px)"}],{duration:110,easing:"ease-in",fill:"forwards"});
  out.onfinish=()=>{e._out=null;e.textContent=e._t;out.cancel();e.animate([{opacity:0,transform:"translate(-4px,8px)"},{opacity:1,transform:"none"}],{duration:300,easing:Motion.EASE})};
}
// 0 asks · 1 saving your progress · 2 installing · 3 restarting
function updStage(n){
  const m=$("#upd"),pb=$("#upd-pb");m.classList.toggle("busy",n>0);m.dataset.st=n;
  pb.style.setProperty("--f",[0,.5,.9,1][n]);pb.setAttribute("aria-valuenow",[0,45,85,100][n]);pb.toggleAttribute("inert",!n);
  if(n)softText($("#upd-st"),["","Saving your progress","Installing the new version","Restarting"][n]);
}
// The tile (or the logo in the top bar) grows until its blue covers the page: the last picture before the reload, and the first one after it.
function coverPage(R){
  if(!COVER||!Motion.some()||document.hidden)return Promise.resolve();
  const b=COVER,full=Motion.full()&&R&&R.width,o={duration:full?440:180,easing:full?"cubic-bezier(.5,.02,.15,1)":"ease-out",fill:"both"};
  b.className="boot on full"+(INAPP?" app":"");($("dialog[open]")||document.body).append(b);if(b.showPopover){b.popover="manual";b.showPopover()}   // above every dialog
  const A=full?[$(".bcv",b),$("span",b)].map(e=>e.animate([{transform:flyTo(R,e)},{transform:"none"}],o)):[b.animate([{opacity:0},{opacity:1}],o)];
  return new Promise(r=>{A[0].onfinish=r;setTimeout(r,o.duration+250)});
}
// ============ coming back to the same spot after an update ============
// the page and how far down it was, what was open on it, and the way back
function savePlace(key="tic:updPlace"){
  const on=q=>{const e=$(q+" .on");return e&&(e.dataset.t||e.dataset.v)},L=$("#ws-left");
  try{sessionStorage.setItem(key,JSON.stringify({v:1,t:Date.now(),h:location.hash,y:scrollY,o:foldsOf($(".view.on")).map(d=>+d.open).join(""),
    w:/^solve-/.test(curView)&&L?[on("#ws-ltabs"),on("#ws-mob"),L.scrollTop]:0,s:HIST.s,i:HIST.i,n:HIST.n}))}catch(e){}
}
// Gives a promise when parts of the page are still on their way: the start screen stays until everything is in its place.
function restorePlace(){
  let p=null,early=false;const take=k=>{const v=JSON.parse(sessionStorage.getItem(k));sessionStorage.removeItem(k);if(v&&!v.v){chSteps(v);v.h=chAddr(v.h,1)}return v};   // v: since the move
  // early: the start itself installed what waited (index.html). It loads twice, and the browser forgets the place then: it was noted when the page was left
  try{p=take("tic:updPlace");if(sessionStorage.getItem("tic:early")==="1"){early=true;sessionStorage.setItem("tic:early","2");const l=take("tic:latePlace");if(l&&l.h===location.hash){l.t=Date.now();p=l}}}catch(e){}
  // did it work? The new version clears the old one's files away
  const tell=(t,k=0)=>setTimeout(async()=>{let n=1;try{n=(await caches.keys()).filter(k=>k.startsWith("tic-shell-")).length}catch(e){}if(PWA.upd==="moved")return;if(n<2)toast(t);else if(k<9)tell(t,k+1)},900);   // a slow phone is still at it. moved: this page is still the old version
  if(early)tell("Updated to the newest version.");   // while the start screen was up (index.html)
  const e=HIST.s[HIST.i],again=!p&&e&&e.o;if(again)p={t:Date.now(),h:location.hash,y:e.y,o:e.o};   // loaded again, with folds that you had opened: the browser's own way to the spot doesn't know them
  if(!p||Date.now()-p.t>120000)return;
  ownPlace();   // a start that loaded twice was at its top in between, and the browser would go there
  if(p.h!==location.hash){history.replaceState(null,"",p.h||"#");route()}
  if(p.s&&p.s[p.i]&&p.s[p.i].h.startsWith(curView)){Object.assign(HIST,{s:p.s,i:p.i,n:p.n});histTag()}
  if(typeof mountLater==="function")mountLater();   // full height first, so the spot is the same
  const v=$(".view.on"),press=(q,x)=>{const b=x&&$(`${q}="${x}"]`);if(b&&!b.classList.contains("on"))b.click()};
  if(p.w&&$("#ws-left")){press("#ws-ltabs [data-t",p.w[0]);press("#ws-mob [data-v",p.w[1]);$("#ws-left").scrollTop=p.w[2]}
  let own=false;for(const e of["wheel","touchstart","pointerdown","keydown"])addEventListener(e,()=>{own=true},{once:true,passive:true,capture:true});
  const at=curView;HIST.lock=1;   // as after Back: the place counts, not the part that the address names
  let open=p.o;const put=()=>{if(own||curView!==at)return;open=foldsPut(open,v);window.scrollTo(0,p.y||0)};
  put();if(!early&&!again)tell("Updated. Back where you left off.");
  const parts=Promise.all(Object.values(FETCHED).map(x=>x.catch(()=>{})));parts.then(()=>setTimeout(put,30));setTimeout(()=>{put();if(curView===at)HIST.lock=0},600);   // a lesson fetches some of its parts (js/play.js); fonts can still move it a little
  return Promise.race([parts,new Promise(r=>setTimeout(r,800))]).then(()=>{put();if(p.y&&!again)Motion.enter(v)});
}
const back=restorePlace();if(back)back.then(startDone);else startDone();

// ============ installable app (PWA) ============
// The service worker only runs on a real website (https or localhost), not from a file or inside an embedded frame.
const INAPP=/\bTICApp\//.test(navigator.userAgent)&&!!window.TICApp;
if(INAPP)document.documentElement.classList.add("in-app");
const PWA={prompt:null,standalone:INAPP||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true,
  ios:/iphone|ipad|ipod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),
  web:(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")&&window.top===window};
// ============ short messages ============
// speak("Saved.") is for a screen reader alone. Its place is always on the page and gets the words a moment later: words that come
// together with their place are often not read out. While a dialog is open the rest of the page can't be reached: then it stands in there.
const SAID=$("#said");
function speak(msg){
  const host=$$("dialog[open]").pop()||document.body;if(!host.contains(SAID)||(host===document.body&&SAID.closest("dialog")))host.append(SAID);
  clearTimeout(speak._t);SAID.textContent="";speak._t=setTimeout(()=>{SAID.textContent=msg;speak._t=setTimeout(()=>{SAID.textContent=""},5000)},80);
}
// toast("Saved.") goes by itself, but not while the pointer or the keyboard is on it. With an action it stays until somebody answers.
// The sign follows the words, or say it: toast(text, "", null, "ok" | "warn" | "info"). toast.on: the page it is about; it goes with that page.
// where the message stands: an open dialog makes the rest of the page unreachable, so it belongs into the one on top. Above the buttons at the bottom
function toastIn(t=$("#toast")){   // given, because a closed dialog may have left the page and taken it along
  const host=$$("dialog[open]").pop()||document.body,foot=$(".wmain>.wact"),ctl=host.matches(".pz-win")&&$(".pz-ctl",host),r=ctl&&ctl.getBoundingClientRect();
  if(t.parentNode!==host&&(host!==document.body||t.closest("dialog"))){host.append(t);if(host!==document.body)host.addEventListener("close",()=>{if(t.parentNode===host)toastIn(t)},{once:true})}
  t.style.setProperty("--foot",(r&&r.height?Math.max(0,Math.round(innerHeight-r.top-8)):foot&&foot.offsetHeight||0)+"px");
}
function toast(msg,action,onAction,kind){
  const t=$("#toast"),a=$("#toast-a"),x=$("#toast-t"),was=!t.hidden,same=was&&x.textContent===msg;
  kind=kind||(/\b(couldn't|can't|didn't|failed|offline)\b/i.test(msg)?"warn":/^(saved|synced|up to date|updated|installed|copied|settings reset|your earlier)|complete!?$/i.test(msg)?"ok":"info");
  if(was&&!same&&Motion.some()){   // a picture of the old message leaves while the new one comes
    const g=t.cloneNode(true),r=t.getBoundingClientRect();g.inert=true;for(const e of[g,...$$("[id]",g)])e.removeAttribute("id");g.removeAttribute("role");g.style.cssText=`left:${r.left}px;right:auto;top:${r.top}px;bottom:auto;width:${r.width}px;max-width:none`;
    t.parentNode.append(g);g.animate([{opacity:1,transform:"none"},{opacity:0,transform:Motion.full()?"translate(5px,-12px) scale(.98)":"none"}],{duration:130,easing:"ease-in",fill:"forwards"}).onfinish=()=>g.remove();
  }
  toastIn();t.dataset.k=kind;$(".tleaf",t).innerHTML=Ic({ok:"check",warn:"warn",info:"info"}[kind]);
  x.textContent=msg;toast.on=null;a.hidden=!action;a.textContent=action||"";a.onclick=onAction?()=>{toastEnd();onAction()}:null;t.hidden=false;
  if(!same)if(Motion.full())t.animate([{opacity:0,transform:"translate(-8px,24px) scale(.96)"},{opacity:1,transform:"translate(-2px,6px)",offset:.42},{opacity:1,transform:"none"}],{duration:480,delay:was?100:0,fill:"backwards",easing:Motion.EASE});else if(Motion.some())t.animate([{opacity:0},{opacity:1}],{duration:160,delay:was?100:0,fill:"backwards"});
  toast.ms=action?0:Math.max(4500,2200+msg.length*60);toastGo();speak(msg+(action?` ${action}.`:""));
}
// without storage everything works as long as the page is open: said once, with the way to keep it
store.onLost(blocked=>toast(`This browser ${blocked?"blocks its storage":"has no storage left"}. What you do now is lost when you close the page, unless you export it first.`,"Open Settings",()=>OPEN_SETTINGS("data"),"warn"));
let toastHeld=0,toastFrom=null;   // held: 1 the pointer, 2 the keyboard is on it; from: where the focus was before
const toastGo=ms=>{clearTimeout(toast._t);if(toast.ms&&!toastHeld)toast._t=setTimeout(()=>{$("#toast").hidden=true},ms||toast.ms)};
const toastEnd=()=>{const t=$("#toast"),back=t.contains(document.activeElement)&&toastFrom;t.hidden=true;toastHeld=0;if(back&&back.isConnected)back.focus()};
{const t=$("#toast"),on=k=>{toastHeld|=k;clearTimeout(toast._t)},off=k=>{toastHeld&=~k;toastGo(2500)};
 t.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")on(1)});t.addEventListener("pointerleave",()=>off(1));
 t.addEventListener("focusin",e=>{if(!t.contains(e.relatedTarget))toastFrom=e.relatedTarget;on(2)});t.addEventListener("focusout",()=>off(2));
 $("#toast-x").addEventListener("click",toastEnd);t.addEventListener("keydown",e=>{if(e.key==="Escape"&&!t.hidden){e.preventDefault();toastEnd()}})}
async function appVersion(){try{const k=(await caches.keys()).find(k=>k.startsWith("tic-shell-"));return k?k.slice(10):"not cached"}catch(e){return"unknown"}}
function drawInstall(){
  const can=!!PWA.prompt&&!PWA.standalone;
  $("#set-install").hidden=!can;
  $("#set-install-hint").innerHTML=INAPP?Ic("check")+" You're using the Android app. It updates itself whenever the course does."
    :PWA.standalone?Ic("check")+" You're using the installed app. Your progress is shared with this site in the browser."
    :can?"Adds the course to your home screen. It opens full screen and works offline."
    :PWA.ios?"On iPhone or iPad: open this site in Safari, tap Share, then “Add to Home Screen”."
    :!PWA.web?"Open the course website to install it as an app."
    :"Android: in Chrome, open the menu (three dots) and tap “Install app” (or “Add to Home screen”). Computer: use the install icon in the address bar.";
}
async function doInstall(){
  if(!PWA.prompt)return;const ev=PWA.prompt;PWA.prompt=null;
  try{await ev.prompt();await ev.userChoice}catch(e){}
  drawInstall();
}
$("#set-install").addEventListener("click",doInstall);
// Settings → Data & app → Updates: where an update stands, and its button.
const UPDT={idle:"New lessons and fixes arrive by themselves.",look:"Looking for a new version",none:"You have the newest version.",off:"Couldn't look for a new version: you seem to be offline.",early:"Updates work on the course website, after it has loaded once.",
  load:"A new version is downloading",fail:"The download stopped. It starts again by itself.",ready:"A new version is ready. Your progress and your place are kept.",moved:"The new version is already running in another tab. Reload to use it here."};
function drawUpd(k,f){
  const b=$("#set-update"),t=$("#set-upd"),go=k==="ready"||k==="moved";PWA.upd=k;document.documentElement.toggleAttribute("data-upd",go);
  if(f)t.textContent=t._t=UPDT[k]+": "+Math.round(f*100)+"%";else softText(t,UPDT[k]);
  b.disabled=k==="look"||k==="load";b.classList.toggle("go",go);b.textContent=k==="moved"?"Reload":go?"Update now":"Check for updates";
  const s=$("#sync-on");if(s)s.classList.toggle("go",!go);   // one filled button at a time
  for(const[q,n]of[["#set-btn","Settings"],["#set-tabs [data-tab=data]","Data & app"]]){const e=$(q);if(e)e.setAttribute("aria-label",n+(go?": a new version is ready":""))}   // the leaf on them, in words
}
if(PWA.web&&"serviceWorker" in navigator){$("#set-update").hidden=false;$("#set-update").addEventListener("click",()=>PWA.check&&PWA.check());appVersion().then(v=>{$("#set-version").textContent="Version "+v})}
else $("#set-update").closest(".srow").hidden=true;
drawUpd("idle");
addEventListener("beforeinstallprompt",e=>{e.preventDefault();if(INAPP)return;PWA.prompt=e;drawInstall()});
addEventListener("appinstalled",()=>{PWA.prompt=null;drawInstall();toast("Installed! Open “Tech Interview” from your home screen.");keepData()});
function keepData(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}}
if(PWA.standalone)keepData();
drawInstall();
// ============ Android app: the widget, the daily reminder and haptics ============
// The app keeps a small summary for its home-screen widget and daily notification: course %, the next lesson,
// cards due and the streak. It stays on the phone.
function appSummary(){
  const all=pathLessons(),cs=all.map(l=>l.c),M=progMap(cs),nx=all.find(l=>M.get(l.c.id).s<2);
  return{pct:p100(avgF(cs,M)),done:cs.filter(c=>M.get(c.id).s>=2).length,total:cs.length,
    next:nx?{id:nx.c.id,num:nx.num,t:nx.c.n}:null,due:dueQs().length,streak:streak(),today:!!alog[today()],day:today()};
}
const HASAPP=k=>INAPP&&window.TICApp&&typeof TICApp[k]==="function";
let sumT=0;
function pushSummary(now){
  if(!HASAPP("setSummary"))return;clearTimeout(sumT);
  sumT=setTimeout(()=>{try{TICApp.setSummary(JSON.stringify(appSummary()))}catch(e){}},now?0:2000);
}
store.onSet(k=>{if(/^(cst|solved|mcq|srs|alog|xatt|xdone|mypath)$/.test(k))pushSummary()});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pushSummary(true)});
// Settings → Data & app → Daily reminder (only in the app)
function setupDaily(){
  const b=$("#ss-daily"),tm=$("#set-dtime"),row=b.closest(".srow");row.hidden=!HASAPP("setDaily");if(row.hidden)return;
  const d=Object.assign({on:false,t:"19:00"},store.local("_daily")||{});
  const draw=msg=>{b.classList.toggle("on",d.on);b.setAttribute("aria-checked",d.on);tm.value=d.t;tm.parentNode.hidden=!d.on;$("#set-dmsg").textContent=msg||""};
  const apply=()=>{draw();store.local("_daily",d);try{TICApp.setDaily(d.on,...d.t.split(":").map(Number))}catch(e){}pushSummary(true)};
  window.TICDaily=ok=>{if(ok)return draw();d.on=false;store.local("_daily",d);draw("Notifications are blocked for the app. Allow them in your phone's Settings → Apps → Tech Interview → Notifications, then turn this on again.")};
  b.addEventListener("click",()=>{d.on=!d.on;haptic("press");apply()});
  tm.addEventListener("change",()=>{if(/^\d\d:\d\d$/.test(tm.value)){d.t=tm.value;apply()}});
  draw();
}
setupDaily();pushSummary();
(function setupAppVer(){
  const row=$("#set-appver")&&$("#set-appver").closest(".srow");if(!row)return;
  row.hidden=!HASAPP("checkUpdate");if(row.hidden)return;
  try{$("#set-appv").textContent="Version "+TICApp.version()}catch(e){}
  $("#set-appchk").addEventListener("click",()=>{haptic("press");try{TICApp.checkUpdate()}catch(e){}});
})();
if(PWA.web&&"serviceWorker" in navigator){
  // Updates. A new release downloads in the background and waits: the page goes on with the files of its own version. It takes over
  // - at once, if the app was just opened and not touched yet, or comes back after 10+ minutes away (code is saved as you type, and savePlace() keeps the place);
  // - otherwise when the learner says so. A dialog asks once, in a calm moment. "Later" is safe: the leaf on the settings button stays, and the next start installs it.
  const SW=navigator.serviceWorker,m=$("#upd");
  let had=!!SW.controller,took=null,moved=false,mine=false,broke=false,switching=false,asked=false,later=false,touched=false,hiddenAt=0,typed=0;const boot=Date.now();
  addEventListener("pointerdown",()=>{touched=true},{capture:true,once:true});
  addEventListener("keydown",()=>{touched=true;typed=Date.now()},true);
  const waiting=()=>SW.controller&&PWA.reg&&PWA.reg.waiting,fresh=()=>!touched&&Date.now()-boot<20000;
  // a release is downloading: the line at the top fills as its files arrive (only for people who already have the app; a first visit installs quietly)
  SW.addEventListener("message",e=>{const d=e.data||{};if(d.type!=="tic-upd"||!SW.controller||!d.total||broke)return;updBar(d.done/d.total);if(PWA.upd==="load")drawUpd("load",d.done/d.total)});
  // it took over: because this page asked for it, or because another tab did. Then this page still runs the old version, with the new one's files
  SW.addEventListener("controllerchange",()=>{
    if(!had){had=true;return}   // the very first visit
    moved=true;if(took)return took();if(switching)return;
    drawUpd("moved");if(fresh())return apply();if(!m.open)toast(mine?"The new version is ready now.":"The course was updated in another tab.","Reload",()=>apply());   // mine: asked for here, but it took too long
  });
  const show=busy=>{$("#upd-ask").hidden=busy;$("#upd-wait").hidden=!busy;m.setAttribute("aria-labelledby",busy?"upd-w":"upd-h");if(busy)m.removeAttribute("aria-describedby");m.hidden=false;if(!m.open)m.showModal()};
  const slow=t=>{softText($("#upd-st"),t);$("#upd-re").hidden=false};
  // The three stages. Without the dialog (just opened, or back after a while) only the cover is seen.
  async function apply(open){
    if(switching)return;switching=true;$("#updbar").hidden=true;
    const w=waiting(),tile=$("#upd-pb"),card=tile.parentNode,wait=t=>new Promise(r=>setTimeout(r,m.open&&Motion.full()?t:0)),was=m.open&&tile.getBoundingClientRect();
    if(was){   // the card keeps its size, and the tile glides into its middle
      card.style.minHeight=card.offsetHeight+"px";if(Motion.some())await $("#upd-ask").animate([{opacity:1},{opacity:0}],{duration:120,fill:"forwards"}).finished.catch(()=>{});
      show(true);const r=tile.getBoundingClientRect();if(Motion.full())tile.animate([{transform:`translateY(${was.top-r.top}px)`},{transform:"none"}],{duration:420,easing:Motion.EASE});
    }else if(open)show(true);
    $("#upd-re").hidden=true;if(m.open)$("#upd-wait").focus();savePlace();updStage(1);
    await Promise.all([Promise.race([typeof SYNC!=="undefined"&&SYNC.flush?SYNC.flush():null,new Promise(r=>setTimeout(r,2500))]).catch(()=>{}),wait(450)]);
    updStage(2);
    if(w&&!moved){
      const late=setTimeout(()=>{if(m.open)slow("This is taking longer than usual");else{switching=false;took=null;drawUpd("ready")}},8000);
      w.addEventListener("statechange",()=>{if(w.state==="redundant"&&!moved)slow("The new version couldn't be installed")});
      await Promise.all([new Promise(r=>{took=r;mine=true;w.postMessage("skipWaiting")}),wait(500)]);clearTimeout(late);
    }
    updStage(3);if(m.open&&Motion.full())tile.animate([{transform:"none"},{transform:"scale(1.08)",offset:.45},{transform:"none"}],{duration:360,easing:"ease-in-out"});await wait(260);
    savePlace();const L=m.open?[0,tile.getBoundingClientRect()]:topLogo();await coverPage(L&&L[1]);location.reload();
  }
  // Ask, once, and in a calm moment: not while somebody types, sits an exam or has another dialog open
  const calm=()=>Date.now()-typed>3000&&!document.hidden&&!$("dialog[open]")&&!/^(mock|cp-)/.test(curView||"");
  const offer=()=>{if(fresh())return apply();drawUpd("ready");if(asked)return;asked=true;
    (function look(){if(!waiting()||later)return;if(switching||!calm())return setTimeout(look,1000);$("#upd-pb").parentNode.style.minHeight="";updStage(0);show(false);document.documentElement.removeAttribute("data-upd")})()};
  // "Later": the new leaf goes to the settings button, where it can be found again
  const park=()=>{
    const a=$(".ul",m).getBoundingClientRect(),b=$("#set-btn").getBoundingClientRect();if(m.open)m.close();if(!Motion.full()||!b.width)return;
    const e=document.createElement("i"),x=b.right-13,y=b.top+4,k=a.width/9,dx=a.left+a.width/2-x-4.5,dy=a.top+a.height/2-y-4.5;e.className="leaf";e.style.cssText=`left:${x}px;top:${y}px;width:9px;height:9px;background:var(--spark)`;document.body.append(e);
    e.animate([{transform:`translate(${dx}px,${dy}px) scale(${k})`},{transform:`translate(${dx*.4}px,${dy*.52}px) scale(${1+(k-1)*.4})`,offset:.42},{transform:"none"}],{duration:620,easing:"cubic-bezier(.45,.05,.2,1)"}).onfinish=()=>e.remove();
  };
  $("#upd-go").addEventListener("click",()=>apply());$("#upd-later").addEventListener("click",park);$("#upd-re").addEventListener("click",()=>{savePlace();location.reload()});
  m.addEventListener("cancel",e=>{e.preventDefault();if(!switching)park()});   // Escape
  m.addEventListener("click",e=>{if(e.target===m&&!switching)park()});
  m.addEventListener("keydown",e=>{if(!e.target.closest("button")&&/^( |Page|Arrow|Home|End)/.test(e.key))e.preventDefault()});   // the page behind stays where it is
  m.addEventListener("close",()=>{m.hidden=true;if(switching&&$("#upd-re").hidden)return;switching=false;took=null;later=true;drawUpd(moved?"moved":"ready")});   // one that hangs can be started again
  const watch=w=>{if(!w||!SW.controller)return;let got=false;broke=false;drawUpd("load");
    w.addEventListener("statechange",()=>{if(w.state==="installed"){got=true;offer()}else if(w.state==="redundant"&&!got){broke=true;updBar(-1);drawUpd(waiting()?"ready":"fail")}})};   // broke: its last word can come after its end and mustn't bring the line back. ready: one that came before it can still be waiting
  const startSW=()=>{
    SW.register("sw.js").then(reg=>{
      PWA.reg=reg;if(waiting())offer();else watch(reg.installing);
      reg.addEventListener("updatefound",()=>watch(reg.installing));
      setInterval(()=>reg.update().catch(()=>{}),60*60*1000);
      // an installed app stays alive in the background: look for a new release each time it comes back. After "Later" only a night away counts as a new start
      document.addEventListener("visibilitychange",()=>{
        if(document.hidden){hiddenAt=Date.now();if(waiting())savePlace("tic:latePlace");return}
        if(waiting()&&hiddenAt&&Date.now()-hiddenAt>(later?8*36e5:6e5))return apply();
        reg.update().catch(()=>{});
      });
    }).catch(e=>console.warn("service worker",e));
  };
  // Settings → "Check for updates", and "Update now" when there is one: the answer comes in the same place, so nothing asks a second time
  PWA.check=async()=>{
    if(moved||waiting())return apply(true);
    const reg=PWA.reg||await SW.getRegistration();if(!reg)return drawUpd("early");
    drawUpd("look");const t=Date.now();let k="none";
    try{await reg.update();if(waiting()||reg.installing){k=waiting()?"ready":"load";asked=later=true}}catch(e){k="off"}
    await new Promise(r=>setTimeout(r,Math.max(0,500-(Date.now()-t))));
    if(PWA.upd==="look")drawUpd(k);   // else the download has told already
  };
  if(document.readyState==="complete")startSW();else addEventListener("load",startSW);
}
