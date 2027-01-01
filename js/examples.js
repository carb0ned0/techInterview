// Examples a learner can read. The tests are Python expressions; some squeeze a small story into one line, like
// "(lambda c: (c.put('a', 1), c.get('a'))[1])(Cache(2))". Here each one becomes named inputs, or steps with a result.
// "[f(a), f(b)]" → ["f(a)", "f(b)"] at the top level only (brackets and quotes respected)
function splitTop(s){s=String(s).trim();if(s[0]!=="["||s[s.length-1]!=="]")return null;const out=[];let d=0,q=null,cur="";
  for(let i=1;i<s.length-1;i++){const c=s[i];if(q){cur+=c;if(c==="\\"){cur+=s[++i];continue}if(c===q)q=null;continue}
    if(c==='"'||c==="'"){q=c;cur+=c}else if("([{".includes(c)){d++;cur+=c}else if(")]}".includes(c)){d--;cur+=c}else if(c===","&&d===0){out.push(cur.trim());cur=""}else cur+=c}
  if(cur.trim())out.push(cur.trim());return out}
const PAIR={"(":")","[":"]","{":"}"};
// the index of the bracket that closes the one at i, or -1 (quotes respected)
function closeAt(s,i){let d=0,q=null;for(let k=i;k<s.length;k++){const c=s[k];if(q){if(c==="\\")k++;else if(c===q)q=null}else if(c==='"'||c==="'")q=c;else if(PAIR[c])d++;else if(")]}".includes(c)&&!--d)return k}return-1}
// the parts of a list or tuple, or null when it isn't one
function partsOf(s){s=String(s).trim();if(!/^[[(]/.test(s)||closeAt(s,0)!==s.length-1)return null;const a=splitTop("["+s.slice(1,-1)+"]");if(!a||(s[0]==="("&&a.length<2&&!/,\s*\)$/.test(s)))return null;return a.some(x=>/^[^"'([{]*\bfor\b.*\bin\b/.test(x)||topFor(x)>0)?null:a}
// where " for " starts at the top level of an expression (a comprehension), or -1
function topFor(s){let d=0,q=null;for(let k=0;k<s.length;k++){const c=s[k];if(q){if(c==="\\")k++;else if(c===q)q=null}else if(c==='"'||c==="'")q=c;else if(PAIR[c])d++;else if(")]}".includes(c))d--;else if(!d&&s.startsWith(" for ",k))return k}return-1}
// a name swapped for a value, outside quotes
function putName(s,n,v){let o="",q=null,k=0;const re=new RegExp("^"+n+"\\b");while(k<s.length){const c=s[k];if(q){o+=c;if(c==="\\")o+=s[++k]??"";else if(c===q)q=null;k++;continue}
  if(c==='"'||c==="'"){q=c;o+=c;k++;continue}if(re.test(s.slice(k))&&!/[\w.]/.test(s[k-1]||"")&&!/^\s*=(?!=)/.test(s.slice(k+n.length))){o+=v;k+=n.length;continue}o+=c;k++}return o}
const wordy=e=>e==="'True'"||e==="'False'"?e.slice(1,-1):e;
// Python code and its expected result → [[code, result or null], …], or null when the call already reads well.
function unfold(p,code,want,deep){
  code=code.trim();if(deep>4)return null;let m;
  // err(lambda: X): what X raises
  if((m=/^(\w+)\(lambda:\s*/.exec(code))&&closeAt(code,m[1].length)===code.length-1){const f=new RegExp("def "+m[1]+"\\(\\w+\\):[\\s\\S]*?except").test(p.setup||"");
    if(f){const x=code.slice(m[0].length,-1),e=/^(['"])(\w*(?:Error|Exception|Exit|Iteration)\w*)(.*)\1$/.exec(want);if(!e&&/\breturn str\(\w+\)/.test(p.setup))return null;return[[x,want==="True"&&m[1]==="raises"?"raises an error":e?"raises "+e[2]+(e[3]||""):want]]}}
  // (lambda a, b: body)(x, y): a = x, b = y, then the body's steps
  if(/^\(lambda\b/.test(code)){const e=closeAt(code,0),e2=code[e+1]==="("?closeAt(code,e+1):-1,ix=code.slice(e2+1);if(e2<0||(ix&&!/^\[-?\d*:?-?\d*\]$/.test(ix)))return null;
    const colon=(()=>{let d=0;for(let k=7;k<e;k++){const c=code[k];if(PAIR[c])d++;else if(")]}".includes(c))d--;else if(c===":"&&!d)return k}return-1})();
    const names=splitTop("["+code.slice(8,colon)+"]")||[],args=splitTop("["+code.slice(e+2,e2)+"]")||[],pre=[];if(args.length===1&&/^\*[^*]/.test(args[0]))pre.push([names.join(", ")+" = "+args.pop().slice(1),null]),names.length=0;
    let k=0;for(const n of names){const[a,dv]=n.split(/=(.*)/s);if(/^\*/.test(a))return null;const v=args[k]!==undefined?args[k++]:dv;if(v===undefined)return null;pre.push([`${a.trim()} = ${v.trim()}`,null])}
    if(k<args.length)return null;const body=code.slice(colon+1,e).trim()+ix;if(ix&&closeAt(body,0)!==body.length-1-ix.length)return null;const r=bodySteps(p,body,want,deep);return pre.concat(r)}
  // helper() from the setup, with no inputs: show what it does
  if((m=/^(\w+)\(\)$/.exec(code))&&(m=new RegExp("^def "+m[1]+"\\(([^\\n]*)\\):\\n((?:[ \\t]+.*\\n?|\\n)+)","m").exec(p.setup||""))){
    const ps=(splitTop("["+m[1]+"]")||[]).filter(x=>x&&!/^\*(\*|$)/.test(x)).map(x=>x.replace(/^\*(\w+)$/,"$1 = ()")),ls=m[2].replace(/\s+$/,"").split("\n"),ind=/^\s*/.exec(ls[0])[0].length;let b=ls.map(l=>l.slice(ind));
    if(/^["']{3}.*["']{3}$/.test(b[0]))b.shift();if(ps.some(x=>!/=/.test(x))||b.length>18||/___/.test(m[2])||b.every(l=>/^(pass|\.\.\.)?$/.test(l)))return null;
    b=ps.map(x=>x.trim().replace(/\s*=\s*/," = ")).concat(b);const whole=[[b.join("\n"),wordy(want)]],q=x=>x.replace(/^(['"])(.*)\1$/,"$2");
    // try: something that fails, and the helper returns the error's name
    const t0=b.indexOf("try:");if(t0>=0){const x=b.findIndex((l,k)=>k>t0&&/^except\b/.test(l)),e=x>0&&/^except\s*(?:\(?([\w., ]+?)\)?)?(?:\s+as\s+\w+)?:(.*)$/.exec(b[x]),i0=/^\s*/.exec(b[t0+1])[0].length;if(!e||b.slice(0,t0).some(l=>/\breturn\b/.test(l)))return whole;
      let t=b.slice(t0+1,x).map(l=>l.slice(i0));const back=(e[2]||b[x+1]||"").trim().replace(/^return\s+/,"");if(q(back)!==q(want)&&!/type\(\w+\)|str\(/.test(back))return whole;
      if(/^return\s+(['"].*['"]|None|True|False)$/.test(t[t.length-1])&&t.length>1)t.pop();if(/^\s/.test(t[t.length-1]))return whole;t[t.length-1]=t[t.length-1].replace(/^return\s+/,"");
      const own=/^(['"])(\w*(?:Error|Exception))/.exec(want),kind=own?own[2]:/^\w+$/.test(e[1]||"")&&!/^Exception$/.test(e[1])?e[1]:"an error",say=/^(['"])\w*(?:Error|Exception)(: .+)\1$/.exec(want),pre=b.slice(0,t0).concat(t.slice(0,-1));
      return(pre.length?[[pre.join("\n"),null]]:[]).concat([[t[t.length-1],"raises "+kind+(say?say[2]:"")]])}
    let at=b.length-1;while(at>0&&/^[\s)\]}]/.test(b[at]))at--;
    if(!/^return\s/.test(b[at])||b.slice(0,at).some(l=>/^\s*return\b/.test(l)))return whole;
    let ret=b.slice(at).join("\n").replace(/^return\s+/,"").replace(/\n\s*/g," ");if((splitTop("["+ret+"]")||[]).length>1)ret="("+ret+")";const pre=b.slice(0,at);return(pre.length?[[pre.join("\n"),null]]:[]).concat(unfold(p,ret,want,deep+1)||named(ret,want)||[[ret,wordy(want)]])}
  return bodySteps(p,code,want,deep,true)}
// a body: several calls in a list or tuple, maybe with an index that keeps only some of them
function bodySteps(p,body,want,deep,top){
  const one=(c,w)=>w===null?[[c,null]]:unfold(p,c,w,deep+1)||[[c,wordy(w)]];
  let end=/^[[(]/.test(body)?closeAt(body,0):-1,ix=end>0?body.slice(end+1).trim():"";const im=/^\[(-?\d*)(:?)(-?\d*)\]$/.exec(ix),parts=end>0&&(!ix||im)?partsOf(body.slice(0,end+1)):null;
  if(parts){const n=parts.length;let keep=parts.map((_,i)=>i),many=true;
    if(im){const at=x=>x===""?null:(+x<0?n+ +x:+x);if(im[2]){const a=at(im[1])??0,b=at(im[3])??n;keep=keep.filter(i=>i>=a&&i<b)}else{keep=[at(im[1])];many=false}}
    const vals=many?partsOf(want)||(/^\[\s*\]$|^\(\s*\)$/.test(want)?[]:null):[want];
    if(vals&&vals.length===keep.length&&(!top||(n>1&&parts.some(x=>/\w\(/.test(x)))))return parts.flatMap((c,i)=>one(c,keep.includes(i)?vals[keep.indexOf(i)]:null));
    return top?null:[[body,wordy(want)]]}
  // [f(x) for x in [1, 2, 3]]: one line per value
  if(body[0]==="["&&closeAt(body,0)===body.length-1){const inn=body.slice(1,-1),f=topFor(inn),g=f>0&&/^ for ([\w, ()]+?) in (.+)$/s.exec(inn.slice(f)),expr=inn.slice(0,f);
    if(g&&/\w\(/.test(expr)&&topFor(g[2])<0&&!/^[^"'([{]*\bif\b/.test(g[2])&&!new RegExp("\\bf(['\"]).*\\{[^}]*\\b(?:"+g[1].replace(/[()\s]/g,"").split(",").filter(Boolean).join("|")+")\\b").test(expr)){const src=g[2].trim(),r=/^range\((\d+)(?:, (\d+))?\)$/.exec(src),str=/^(['"])([^'"\\]+)\1$/.exec(src);
      const xs=r?Array.from({length:Math.max(0,(r[2]?+r[2]-+r[1]:+r[1]))},(_,i)=>String(i+(r[2]?+r[1]:0))):str?[...str[2]].map(c=>`'${c}'`):partsOf(src),out=partsOf(want),names=g[1].replace(/[()]/g,"").split(",").map(x=>x.trim()).filter(Boolean);
      if(xs&&out&&xs.length===out.length&&xs.length>1&&xs.length<=10)
        {const rows=xs.map((x,i)=>{const vs=names.length>1?partsOf(x):[x];if(!vs||vs.length!==names.length)return null;let c=expr,tmp=names.map((n,j)=>"\u0001"+j+"\u0002");names.forEach((n,j)=>{if(n!=="_")c=putName(c,n,tmp[j])});vs.forEach((v,j)=>{c=c.split(tmp[j]).join(v)});return[c.trim(),wordy(out[i])]});if(rows.every(Boolean))return rows}}}
  return top?null:one(body,want)}
const STEPS=new WeakMap();
// "a(); b()" on two lines, and "[f(k) for k in x]" with an unused result as a loop
// "[a, b]" where a and b hold earlier results: one row each
const named=(ret,want)=>{const a=partsOf(ret),b=partsOf(want);return a&&b&&a.length>1&&a.length===b.length&&a.some(x=>/^\w+$/.test(x))?a.map((x,i)=>[x,wordy(b[i])]):null};
// "a = f(1)" … "a → 5" becomes "a = f(1) → 5", when a is set once, to a plain value, and used for nothing else
function resultsInPlace(rows){const out=rows.flatMap(([c,o])=>o==null&&!/\n[\s)\]}]/.test(c)?c.split("\n").map(l=>[l,null]):[[c,o]]);
  for(let i=0;i<out.length;i++){const[c,o]=out[i];if(o==null||!/^[a-z_]\w*$/.test(c)||/^[[{]|^raises/.test(o))continue;const re=new RegExp("\\b"+c+"\\b"),at=out.findIndex(x=>new RegExp("^"+c+" = [a-z_][\\w.]*\\(").test(x[0]));
    if(at<0||out[at][1]!=null||out.some((x,k)=>k!==at&&k!==i&&re.test(x[0].replace(/(['"]).*?\1/g,"''"))))continue;out[at]=[out[at][0].replace(/^\w+ = /,""),o];out.splice(i,1);i--}
  // put the setup lines that belong together back in one block
  return out.reduce((a,x)=>{const l=a[a.length-1];if(x[1]==null&&l&&l[1]==null)l[0]+="\n"+x[0];else a.push([...x]);return a},[])}
const setupLines=c=>{const one=/^\[([\s\S]+) for (\w+(?:, ?\w+)*) in ([^\n]+)\]$/.exec(c);if(one&&closeAt(c,0)===c.length-1&&!/\bfor\b/.test(one[1]))return`for ${one[2]} in ${one[3]}:\n    ${one[1]}`;
  return c.split("\n").map(l=>{if(!l.includes("; "))return l;const ind=/^\s*/.exec(l)[0],out=[];let q=null,d=0,cur="";for(let i=ind.length;i<l.length;i++){const ch=l[i];if(q){if(ch==="\\"){cur+=ch+l[++i];continue}if(ch===q)q=null}else if(ch==='"'||ch==="'")q=ch;else if("([{".includes(ch))d++;else if(")]}".includes(ch))d--;else if(ch==="#"){cur+=l.slice(i);break}else if(ch===";"&&!d&&!/^(for|if|while|with|def)\b/.test(l.trim())){out.push(cur.trim());cur="";continue}cur+=ch}
    out.push(cur.trim());return out.filter(Boolean).map(x=>ind+x).join("\n")}).join("\n")};
const unfoldSafe=(p,call,want)=>{try{const r=!p||isJS(p)?null:unfold(p,String(call),String(want),0);return r&&resultsInPlace(r.map(([c,o])=>[o==null?setupLines(c):c,o]))}catch(e){return null}};
function stepsOf(p,t){if(!STEPS.has(t))STEPS.set(t,unfoldSafe(p,t[0],t[1]));return STEPS.get(t)}
// the same steps with what the learner's code gave: [[code, expected, got], …], or null when the shapes differ
function stepsGot(p,call,want,got){const a=unfoldSafe(p,call,want);if(!a)return null;const b=unfoldSafe(p,call,got);return b&&b.length===a.length&&b.every((x,i)=>x[0]===a[i][0]&&(x[1]==null)===(a[i][1]==null))?a.map((x,i)=>[x[0],x[1],b[i][1]]):null}
const stepsHTML=r=>`<div class="exs">${r.map(([c,o])=>`<div${o===null||o===undefined?' class="pre"':/\n.*\n/.test(c)?' class="many"':""}><code>${esc(c)}</code>${o===null||o===undefined?"":`<span class="exo"><span class="arrow" aria-label="gives">→</span><code>${esc(o)}</code></span>`}</div>`).join("")}</div>`;
// ---------- reading a test as named inputs ----------
// "total(2.5, qty=4)" → [["price","2.5"],["qty","4"]], from the names in the function's signature.
function paramsOf(p){
  if(p._ps!==undefined)return p._ps;p._ps=null;
  // the inside of the first "name(...)", up to the bracket that closes it
  const head=(t,re)=>{const m=re.exec(t);if(!m)return null;let d=1,i=m.index+m[0].length,a=i;for(;i<t.length&&d;i++)d+="([{".includes(t[i])?1:")]}".includes(t[i])?-1:0;return d?null:{fn:m[1],in:t.slice(a,i-1),rest:t.slice(i)}};
  const h=head(p.sig||"",/^\s*(?:async\s+)?(?:def\s+)?(\w+)\s*\(/)||head(p.st||"",/^(?:async\s+)?def\s+(\w+)\s*\(/m);
  // several functions in one problem: the call itself says more than names would
  if(!h||(p.sig&&/\w\(/.test(h.rest)&&h.rest.length<400&&!/^\s*def/m.test(p.sig))||p.T.slice(0,3).some(t=>{const m=/^([A-Za-z_]\w*)\(/.exec(t[0]);return m&&m[1]!==h.fn}))return null;
  const names=(splitTop("["+h.in+"]")||[]).map(x=>x.trim()).filter(x=>x&&x!=="*"&&x!=="/"&&x!=="self").map(x=>({star:/^\*/.test(x),n:x.replace(/^\*+/,"").split(/[:=]/)[0].trim(),opt:/=/.test(x)}));
  return p._ps=names.every(x=>/^\w+$/.test(x.n))?{fn:h.fn,names}:null;
}
function namedArgs(p,call){
  const P=paramsOf(p);if(!P)return null;const c=String(call).trim();if(!c.startsWith(P.fn+"(")||!c.endsWith(")"))return null;
  const inner=c.slice(P.fn.length+1,-1);let d=0,q=null;   // the last bracket must close the first one
  for(let i=0;i<inner.length;i++){const ch=inner[i];if(q){if(ch==="\\")i++;else if(ch===q)q=null}else if(ch==='"'||ch==="'")q=ch;else if("([{".includes(ch))d++;else if(")]}".includes(ch)&&--d<0)return null}
  const args=splitTop("["+inner+"]");if(!args)return null;const out=[];let k=0;
  for(const a of args){if(!a)continue;const kw=/^([A-Za-z_]\w*)\s*=(?!=)\s*([\s\S]+)$/.exec(a);if(kw){out.push([kw[1],kw[2],1]);continue}
    if(/^\*/.test(a))return null;const n=P.names[k];if(!n)return null;
    if(n.star){const last=out[out.length-1];if(last&&last[0]===n.n)last[1]+=", "+a;else out.push([n.n,a]);continue}
    out.push([n.n,a]);k++}
  return out;
}
// ---------- data the tests define before they run: "RULES = [...]" ----------
// A name such as RULES says nothing in an example, so its value is put there instead: in place when it's short, else in a "where" line.
const DATA_OF=new WeakMap();
function dataOf(p){if(DATA_OF.has(p))return DATA_OF.get(p);const out=new Map(),ls=(p.setup||"").split("\n"),touched=new Set();
  for(let i=0;i<ls.length;i++){const m=/^([A-Za-z_]\w*)\s*=\s*(?!=)(\S.*)$/.exec(ls[i]);
    if(!m){const t=/^(?:(?:del\s+|@)?([A-Za-z_]\w*)\s*[.[+\-*|&,(]|for |while |if |with |try)/.exec(ls[i]);if(t){if(t[1])touched.add(t[1]);else for(let k=i;k<ls.length&&(k===i||/^\s|^$/.test(ls[k]));k++)for(const w of ls[k].match(/[A-Za-z_]\w*/g)||[])touched.add(w)}continue}
    let v=m[2],k=i;const open=x=>{const b=x.search(/[[({]/);return(x.match(/"""|'''/g)||[]).length%2===1||(b>=0&&!/"""|'''/.test(x)&&/[[({]\s*$|,\s*$/.test(x)&&closeAt(x,b)<0)||(b>=0&&closeAt(x,b)<0)};
    while(open(v)&&k+1<ls.length)v+="\n"+ls[++k];i=k;if(out.has(m[1]))touched.add(m[1]);out.set(m[1],v.replace(/\s+#[^"'\n]*$/,""))}
  // a list the helpers fill in while the tests run isn't a value to show
  for(const[n,v]of out)if(/^(\[\s*\]|\{\s*\}|set\(\)|dict\(\)|list\(\)|None)$/.test(v.trim())||new RegExp("\\bglobal [\\w, ]*\\b"+n+"\\b|\\b"+n+"(?:\\[[^\\]\\n]*\\]\\s*[-+*]?=(?!=)|\\.(?:append|add|update|clear|pop|setdefault|extend|insert|remove)\\()").test(p.setup))touched.add(n);
  touched.forEach(n=>out.delete(n));DATA_OF.set(p,out);return out}
const flat=v=>v.replace(/\n\s*/g," ");
// {code: the text with short values in place, where: [[name, value], …] for the long ones}
function withData(p,code,exact){const D=dataOf(p),where=[];let c=String(code);if(!D.size||isJS(p))return{code:c,where};
  const bare=c.replace(/"""[\s\S]*?"""|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g,"''");
  const own=n=>new RegExp("\\b"+n+"\\s*=(?!=)|\\b(?:lambda|for)\\b[^:\\]]*\\b"+n+"\\b|\\bdef "+n+"\\b").test(bare);
  for(const n of new Set(bare.match(/(?<![\w.])[A-Za-z_]\w*/g)||[])){if(!D.has(n)||own(n))continue;const v=D.get(n),f=flat(v),same=new RegExp("\\bis(?: not)? "+n+"\\b|\\b"+n+" is\\b").test(bare);   // beside "is" the object itself counts: there its name stays
    if(!same&&!/"""|'''/.test(v)&&((exact&&c.trim()===n&&f.length<=200)||f.length<=40&&/^[[({'"\d-]/.test(f)&&new RegExp("^"+n+"$").test(c.trim())||f.length<=40&&pyLit(f)!==undefined&&!/[\])]$/.test(n))){c=putName(c,n,f)}else if(v.split("\n").length<=14&&v.length<=900)where.push([n,v])}
  return{code:c,where}}
// the "where" lines of an example; a name explained in an earlier example isn't repeated
const whereNew=(w,seen)=>w.filter(([n])=>!seen.has(n)&&seen.add(n));
// a call as named inputs, with the tests' data filled in
function inputsOf(p,call){const a=namedArgs(p,call),where=[];const put=(v,ex)=>{const x=withData(p,v,ex);for(const w of x.where)if(!where.some(y=>y[0]===w[0]))where.push(w);return x.code};
  return a?{args:a.map(([n,v])=>[n,put(v,true)]),where}:{call:put(call),where}}
function inputWith(p,call){const x=inputsOf(p,call),a=x.args,rows=a&&a.map(y=>y[1]).join("").length>70;   // a name and its value stay on one line where they fit
  return{where:x.where,html:a?a.length?a.map(([n,v],i)=>`<span><i>${esc(n)}</i> = ${esc(v)}${rows||i===a.length-1?"":","}</span>`).join(rows?"\n":" "):`<span class="mut">no inputs</span>`:esc(x.call)}}
// ---------- SQL problems: the tables a query reads and the rows it returns, as tables ----------
// a Python literal (tuples, None, True) as a JavaScript value; undefined when it isn't one
function pyLit(src){let o="",i=0;while(i<src.length){const c=src[i];if(c==='"'||c==="'"){let v="";for(i++;i<src.length&&src[i]!==c;i++)v+=src[i]==="\\"?src[++i]:src[i];o+=JSON.stringify(v);i++;continue}o+=c==="("?"[":c===")"?"]":c;i++}
  try{return JSON.parse(o.replace(/"(?:[^"\\]|\\.)*"|\bNone\b|\bTrue\b|\bFalse\b|,\s*(?=[\]}])/g,m=>m==="None"?"null":m==="True"?"true":m==="False"?"false":m[0]===","?"":m))}catch(e){return undefined}}
const SQLDBS=new Map();
function sqlDB(p){const s=p.setup||"";if(!/^CREATE TABLE/m.test(s)||!/^DATA = \{/m.test(s))return null;
  if(!SQLDBS.has(s)){const cols={};for(const m of s.matchAll(/^CREATE TABLE (\w+)\((.*)\);$/gm))cols[m[1]]=m[2].split(",").map(c=>c.trim().split(" ")[0]);
    const at=s.indexOf("DATA = {")+7;SQLDBS.set(s,{cols,rows:pyLit(s.slice(at,closeAt(s,at)+1))||{}})}
  return SQLDBS.get(s)}
// the names of the result's columns: from "AS name" or the column itself
function sqlHead(src,n){let d=0,from=-1,sel=-1;const low=src.toLowerCase();for(let i=0;i<src.length;i++){if(src[i]==="(")d++;else if(src[i]===")")d--;else if(!d&&/\b/.test(src[i])&&!/\w/.test(src[i-1]||" ")){if(low.startsWith("select",i)){sel=i+6;from=-1}else if(low.startsWith("from",i)&&sel>=0&&from<0)from=i}}
  if(sel<0||from<0)return null;const xs=(splitTop("["+src.slice(sel,from).replace(/^\s*distinct\b/i,"")+"]")||[]).map(x=>{x=x.trim();const m=/\bas\s+(\w+)$/i.exec(x)||/^(?:\w+\.)?(\w+)$/.exec(x)||/\)\s+(\w+)$/.exec(x);return m?m[1]:""});return xs.length===n&&xs.every(Boolean)&&new Set(xs).size===n?xs:null}
// or, better, the names the description gives them: "return <code>(name, number of orders)</code>"
function sqlSaid(p,fn,n){const d=p.p.split('<details class="sqdoc">')[0],k=d.indexOf(fn+"()");for(const m of d.slice(Math.max(0,k)).matchAll(/<code>\(([^<]*)\)<\/code>/g)){const xs=(splitTop("["+m[1]+"]")||[]).map(x=>x.trim());if(xs.length===n&&n>1&&!xs.includes("None"))return xs}return null}
function sqlCase(p,t){const m=/^run\((\w+)\(\)(?:,\s*([\s\S]*))?\)$/.exec(t[0]),db=m&&sqlDB(p);if(!db)return null;
  const over={};for(const a of m[2]?splitTop("["+m[2]+"]")||[]:[]){const k=/^(\w+)\s*=\s*([\s\S]+)$/.exec(a.trim()),v=k&&pyLit(k[2]);if(!Array.isArray(v)||!db.cols[k[1]])return null;over[k[1]]=v}
  const fn=new RegExp("^def "+m[1]+"\\(\\):\\n((?:[ \\t]+.*\\n?|\\n)+)","m").exec(p.sol||""),sql=fn?fn[1]:p.sol||"",out=pyLit(t[1]);if(!Array.isArray(out))return null;
  const used=Object.keys(db.cols).filter(n=>over[n]||new RegExp("\\b(?:from|join)\\s+"+n+"\\b|,\\s*"+n+"\\s+\\w+\\s*(?:where|,|$)","im").test(sql));if(!used.length)return null;
  const q=sql.replace(/^[\s\S]*?"""|"""[\s\S]*$/g,"");
  return{tables:used.map(n=>[n,db.cols[n],over[n]||db.rows[n]||[]]),out,head:out.length?sqlSaid(p,m[1],out[0].length)||sqlHead(q,out[0].length):null}}
const cell=v=>v===null?'<i>NULL</i>':v===""?"<i>''</i>":esc(String(v));
// a column of numbers stands at the right, with its name and its NULLs
const gridHTML=(cols,rows,num=(rows[0]||[]).map((_,i)=>rows.some(r=>typeof r[i]==="number")&&rows.every(r=>r[i]==null||typeof r[i]==="number")?' class="sn"':""))=>`<table>${cols?`<tr>${cols.map((c,i)=>`<th${num[i]||""}>${esc(c).replace(/_/g,"_<wbr>")}</th>`).join("")}</tr>`:""}${rows.map(r=>`<tr>${r.map((v,i)=>`<td${num[i]||""}>${cell(v)}</td>`).join("")}</tr>`).join("")||`<tr><td class="none"${cols?` colspan="${cols.length}"`:""}>no rows</td></tr>`}</table>`;
const sqlHTML=(q,noOut)=>`<div class="sqx"><div class="sqin">${q.tables.map(([n,c,r])=>`<figure><figcaption>${esc(n)}</figcaption>${gridHTML(c,r)}</figure>`).join("")}</div>${noOut?"":`<figure class="sqout"><figcaption>Result</figcaption>${gridHTML(q.head,q.out)}</figure>`}</div>`;
// the description, without the list of every table when the examples already show the ones it needs
const descHTML=p=>p.T&&sqlDB(p)&&sqlCase(p,p.T[0])?p.p.replace(/<details class="sqdoc">[\s\S]*?<\/details>/,""):p.p;
// what the learner sees: input, output and, where the result isn't obvious, why (p.xp[i]). "Predict" has no example: its output is the answer
function exampleHTML(p){if(p.kind==="trace")return"";const seen=new Set();return p.T.slice(0,Math.min(3,p.T.length)).map((t,i)=>{
  const q=sqlCase(p,t),rows=!q&&stepsOf(p,t),why=(p.xp||[])[i]||"";let body;
  if(q)body=sqlHTML(q);
  else if(rows){const all=rows.map(r=>r[0]).join("\n"),w=[],out=rows.map(([c,o])=>{const x=withData(p,c);w.push(...x.where.filter(([n])=>!new RegExp("^"+n+"\\s*=","m").test(all)));return[x.code,o]});
    body=stepsHTML(whereNew(w,seen).map(([n,v])=>[n+" = "+v,null]).concat(out))}
  else{const{html,where}=inputWith(p,t[0]);const w=whereNew(where,seen);
    body=`<div class="exl"><span>Input</span><div class="io">${html}</div>${w.length?`<span>where</span><div class="io">${w.map(([n,v])=>`<i>${esc(n)}</i> = ${esc(v)}`).join("\n")}</div>`:""}<span>Output</span><div class="io">${esc(t[1])}</div></div>`}
  return`<div class="exm"><b class="exh">Example ${i+1}</b>`+body+(why?`<p class="exw">${why}</p>`:t[2]&&!/^(sample|basic|example)$/i.test(t[2])?`<p class="exw">${esc(t[2][0].toUpperCase()+t[2].slice(1))}</p>`:"")+`</div>`}).join("")}
