// The coding page: the problem, the editor, tests and results (#solve-<id>). Uses helpers from js/app.js.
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
const consHTML=p=>(p.cons||[]).length?`<div class="cons"><b>Constraints</b><ul>${p.cons.map(x=>`<li>${x}</li>`).join("")}</ul></div>`:"";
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
const inputText=(p,call)=>{const a=namedArgs(p,call);return a?a.length?a.map(([n,v])=>`<i>${esc(n)}</i> = ${esc(v)}`).join(a.map(x=>x[1]).join("").length>70?"\n":", "):`<span class="mut">no inputs</span>`:esc(call)};
// what the learner sees: input, output and, where the result isn't obvious, why (p.xp[i])
function exampleHTML(p){return p.T.slice(0,Math.min(3,p.T.length)).map((t,i)=>{
  const rows=callRows(t),why=(p.xp||[])[i]||"";
  return`<div class="exm"><b class="exh">Example ${i+1}</b>`+(rows?`<div class="exr">${rows.map(([x,y])=>`<code>${esc(x)}</code><span class="arrow">→</span><code>${esc(y)}</code>`).join("")}</div>`
    :`<div class="exl"><span>Input</span><div class="io">${inputText(p,t[0])}</div><span>Output</span><div class="io">${esc(t[1])}</div></div>`)+(why?`<p class="exw">${why}</p>`:t[2]&&!/^(sample|basic|example)$/i.test(t[2])?`<p class="exw">${esc(t[2][0].toUpperCase()+t[2].slice(1))}</p>`:"")+`</div>`}).join("")}
const KTIP={fill:"<b>Fill the blanks.</b> The code is almost done: replace every <code>___</code>.",bug:"<b>Fix the bug.</b> The code runs, but some answers are wrong. Run it first to see which case fails.",trace:"<b>Predict.</b> Read the code, work it out by hand, then return the answer.",build:"<b>Build it.</b> Follow the steps in order."};

// ---------- things kept with a problem: notes, past submissions, your own test cases ----------
// All of it stays on this device and, with sync on, travels encrypted like the rest. The amounts are capped so sync stays small.
// One key per problem, so two devices never overwrite each other's notes; lists of tries are combined (js/store.js).
const KEEP={
  note:id=>store.get("note:"+id,""),
  setNote(id,v){v=v.slice(0,6000);if(v!==this.note(id))store.set("note:"+id,v)},
  subs:id=>store.get("subs:"+id,[]),
  addSub(id,x){store.set("subs:"+id,[x].concat(this.subs(id)).slice(0,20));
    // over about 200 KB in all: the oldest tries go first
    const all=store.keys().filter(k=>k.startsWith("subs:")).map(k=>({k,l:store.get(k,[])})),len=o=>JSON.stringify(o.l).length;let size=all.reduce((n,o)=>n+len(o),0);const cut=new Set();
    while(size>2e5){const o=all.filter(o=>o.l.length>(o.k==="subs:"+id?1:0)).sort((a,b)=>a.l[a.l.length-1].t-b.l[b.l.length-1].t)[0];if(!o)break;const n=len(o);o.l.pop();size-=n-len(o);cut.add(o)}
    cut.forEach(o=>store.set(o.k,o.l))},
  cases:id=>store.get("cases:"+id,[]),
  setCases(id,l){store.set("cases:"+id,l.slice(0,8))}
};
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":m<43200?Math.round(m/1440)+" days ago":new Date(t).toLocaleDateString()};

// ---------- the panes: draggable, and remembered on this device ----------
const SPLIT={x:42,y:60,get(){try{return Object.assign({x:42,y:60},JSON.parse(localStorage.getItem("tic-device:split")||"{}"))}catch(e){return{x:42,y:60}}},put(v){try{localStorage.setItem("tic-device:split",JSON.stringify(v))}catch(e){}}};
function wireSplit(root){
  const v=SPLIT.get(),apply=()=>{root.style.setProperty("--sx",v.x+"%");root.style.setProperty("--sy",v.y+"%");$$(".wdiv",root).forEach(d=>d.setAttribute("aria-valuenow",Math.round(v[d.dataset.ax])))};apply();
  const lim={x:[24,70],y:[18,88]},set=(k,n)=>{v[k]=+Math.min(lim[k][1],Math.max(lim[k][0],n)).toFixed(2);apply()};
  $$(".wdiv",root).forEach(d=>{const k=d.dataset.ax,box=()=>(k==="x"?$(".wsp",root):$(".wr",root)).getBoundingClientRect();
    d.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();d.setPointerCapture(e.pointerId);d.classList.add("drag");document.body.classList.add(k==="x"?"rs-x":"rs-y");let raf=0,at=null;
      const go=()=>{raf=0;const b=box();set(k,k==="x"?(at.clientX-b.left)/b.width*100:(at.clientY-b.top)/b.height*100)};
      const mv=x=>{at=x;if(!raf)raf=requestAnimationFrame(go)},up=()=>{if(raf){cancelAnimationFrame(raf);go()}d.removeEventListener("pointermove",mv);d.classList.remove("drag");document.body.classList.remove("rs-x","rs-y");SPLIT.put(v)};
      d.addEventListener("pointermove",mv);d.addEventListener("pointerup",up,{once:true});d.addEventListener("pointercancel",up,{once:true})});
    d.addEventListener("dblclick",()=>{set(k,SPLIT[k]);SPLIT.put(v)});
    d.addEventListener("keydown",e=>{const s={ArrowLeft:["x",-2],ArrowRight:["x",2],ArrowUp:["y",-2],ArrowDown:["y",2]}[e.key];if(e.key==="Home"){set(k,SPLIT[k])}else if(s&&s[0]===k)set(k,v[k]+s[1]);else return;e.preventDefault();SPLIT.put(v)})});
}
// scrolls only the strip or list a thing sits in, never the page
function into(el,mid){const b=el.closest(mid||".wtabs"),r=el.getBoundingClientRect(),q=b.getBoundingClientRect();if(mid)b.scrollTop+=r.top-q.top-(q.height-r.height)/2;else if(r.left<q.left)b.scrollLeft+=r.left-q.left-12;else if(r.right>q.right)b.scrollLeft+=r.right-q.right+12}
// a small menu that opens under its button and closes on a click outside or Escape
function popMenu(btn,pop){
  const close=()=>{pop.hidden=true;btn.setAttribute("aria-expanded","false");removeEventListener("pointerdown",out,true);removeEventListener("keydown",key,true)};
  const out=e=>{if(!document.body.contains(btn)||(!pop.contains(e.target)&&!btn.contains(e.target)))close()},key=e=>{if(e.key==="Escape"){e.stopPropagation();close();btn.focus()}};
  btn.setAttribute("aria-haspopup","true");btn.setAttribute("aria-expanded","false");
  btn.addEventListener("click",()=>{if(!pop.hidden)return close();pop.hidden=false;btn.setAttribute("aria-expanded","true");addEventListener("pointerdown",out,true);addEventListener("keydown",key,true)});
}

// ---------- the page ----------
function openSolve(id){
  const p=PBI[id];if(WS&&WS.id===id)return;
  if(WS&&WS.tick)clearInterval(WS.tick);
  // ‹ › follow the lesson and its chapter when you came from the course; the arena's order when you came from the arena.
  const L0=lessonOfProb(id),CH=PCTX==="lesson"&&L0?chapterProblems(L0.ch):null,inCH=!!(CH&&CH.some(x=>x.p.id===id));
  let nav;if(inCH)nav=CH.map(x=>x.p);else{const list=arenaList().length?arenaList():sortedPB;nav=list.some(x=>x.id===id)?list:sortedPB}
  const idx=nav.findIndex(x=>x.id===id),prev=nav[idx-1],next=nav[idx+1],js=isJS(p),lang=js?"js":"py",HS=hintsOf(p),NS=Math.min(3,p.T.length);
  const count=()=>{if(!inCH)return"Problems";const c=chapterProblems(L0.ch);return`Chapter ${L0.ch.no}<span class="wct">${c.filter(x=>solved[x.p.id]).length}/${c.length}</span>`};
  const s=$("#solve"),tab=(t,ic,n)=>`<button type="button" role="tab" data-t="${t}">${ic?Ic(ic):""}<span>${n}</span></button>`;
  s.innerHTML=`<div class="ws" data-pane="desc">
  <div class="wsbar">
    ${inCH?`<button type="button" class="wb" id="ws-sidebtn" aria-controls="ws-side" title="Problems in this chapter">${Ic("list")}<span id="ws-count">${count()}</span></button>`:`<a class="wb" href="#arena" title="All problems">${Ic("list")}<span>Problems</span></a>`}
    <span class="wnav"><a class="wb" id="ws-prev" ${prev?`href="#solve-${prev.id}"`:"aria-disabled=true"} aria-label="Previous problem" title="${prev?esc("Previous: "+prev.t):"This is the first one"}">${Ic("chevl")}</a><a class="wb" id="ws-next" ${next?`href="#solve-${next.id}"`:"aria-disabled=true"} aria-label="Next problem" title="${next?esc("Next: "+next.t):"This is the last one"}">${Ic("chev")}</a><button type="button" class="wb" id="ws-rand" aria-label="Random unsolved problem" title="Random unsolved problem">${Ic("shuffle")}</button></span>
    <span class="sp"></span>
    <span class="wtime"><button type="button" class="wb" id="ws-timer" title="Timer">${Ic("clock")}<span id="ws-time">00:00</span></button>
      <div class="wpop" id="ws-tpop" hidden><div class="seg" id="ws-tmode" role="group" aria-label="Timer">${[[0,"Stopwatch"],[15,"15 min"],[25,"25 min"],[45,"45 min"]].map(([v,n])=>`<button type="button" data-v="${v}">${n}</button>`).join("")}</div>
      <div class="row"><button type="button" id="ws-tpause"></button><button type="button" id="ws-treset">${Ic("reset")} Restart</button></div></div></span>
  </div>
  <div class="wmob" id="ws-mob" role="tablist">${[["desc","Problem"],["code","Code"],["res","Tests"]].map(([v,n])=>`<button type="button" role="tab" data-v="${v}">${n}</button>`).join("")}</div>
  <div class="wsp">
   <section class="wl" aria-label="Problem"><div class="wtabs" id="ws-ltabs" role="tablist">${tab("desc","cheat","Description")}${tab("hints","idea","Hints")}${tab("learn","lesson","Learn")}<button type="button" role="tab" data-t="sol" data-ic="${solved[id]?"done":"lock"}">${Ic(solved[id]?"done":"lock")}<span>Solution</span></button>${tab("subs","history","Submissions")}${tab("notes","note","Notes")}</div>
    <div class="wbody" id="ws-left" role="tabpanel" tabindex="-1"></div></section>
   <div class="wdiv" data-ax="x" role="separator" aria-orientation="vertical" aria-label="Resize the description" tabindex="0" title="Drag to resize. Double-click to reset."></div>
   <div class="wr">
    <section class="wed" aria-label="Your code"><div class="wtabs wtool"><span class="wlang">${Ic("code")} ${js?"JavaScript":"Python 3"}</span><span class="sp"></span>
      <button type="button" class="wb" id="ws-find" aria-label="Find and replace" title="Find and replace (Ctrl+F)">${Ic("search")}</button>
      <button type="button" class="wb" id="ws-copy" aria-label="Copy the code" title="Copy the code">${Ic("copy")}</button>
      <button type="button" class="wb" id="ws-reset" aria-label="Reset to the starter code" title="Reset to the starter code">${Ic("reset")}</button>
      <span class="wtime"><button type="button" class="wb" id="ws-edset" aria-label="Editor settings" title="Editor settings">${Ic("sliders")}</button><div class="wpop" id="ws-edpop" hidden></div></span>
      <button type="button" class="wb" id="ws-full" aria-label="Full-screen editor" title="Full-screen editor">${Ic("expand")}</button></div>
     <div class="edw-host"></div>
     <div class="wstat"><span id="ws-saved">${Ic("check")} Saved</span><span class="sp"></span><button type="button" data-keys title="Keyboard shortcuts">${Ic("keys")} Shortcuts</button><span id="ws-pos"></span></div></section>
    <div class="wdiv" data-ax="y" role="separator" aria-orientation="horizontal" aria-label="Resize the tests" tabindex="0" title="Drag to resize. Double-click to reset."></div>
    <section class="wt" aria-label="Tests"><div class="wtabs"><div id="ws-ctabs" role="tablist"><button type="button" role="tab" data-t="cases">${Ic("checks")}<span>Test cases</span></button><button type="button" role="tab" data-t="result">${Ic("output")}<span>Result</span></button></div><span class="sp"></span><div class="wact" id="ws-act"><button type="button" class="stop" id="ws-stop" hidden>${Ic("stop")} Stop</button><button type="button" class="run" id="ws-run" title="Run the test cases (Ctrl+')">${Ic("play")} Run</button><button type="button" class="go" id="ws-sub" title="Check against every test (Ctrl+Shift+')">${Ic("upload")} Submit</button></div></div>
     <div class="wbody" id="ws-con" role="tabpanel" aria-live="polite"></div></section>
   </div></div>
  ${inCH?`<aside class="pside" id="ws-side" aria-label="Problems in chapter ${L0.ch.no}">${sideListHTML(L0,id)}</aside><div class="pscrim" id="ws-scrim"></div>`:""}</div>`;
  const root=$(".ws",s),left=$("#ws-left"),con=$("#ws-con");
  if(inCH)wireSideList(s);wireSplit(root);
  // phones: one pane at a time, with Run and Submit always at the bottom
  const pane=v=>{root.dataset.pane=v;$$("#ws-mob button").forEach(b=>{const y=b.dataset.v===v;b.classList.toggle("on",y);b.setAttribute("aria-selected",y)})};pane("desc");
  $("#ws-mob").addEventListener("click",e=>{const b=e.target.closest("button");if(b)pane(b.dataset.v)});
  const mq=matchMedia("(max-width:999px)"),act=$("#ws-act"),home=act.parentNode,place=()=>{if(!root.isConnected){mq.removeEventListener("change",place);return}mq.matches?root.appendChild(act):home.appendChild(act)};mq.addEventListener("change",place);place();

  // ---- editor ----
  const sp=seriesPrev(p),start0=sp?carryStart(p,sp):starter(p),pos=w=>{$("#ws-pos").textContent=`Ln ${w.line}, Col ${w.col}`};let savedT=0;
  const ed=mkEditor($(".edw-host",s),{code:store.get("code:"+id,start0),lang,key:id,fixedHeight:true,onRun:()=>doRun(false),onSubmit:()=>doRun(true),onCursor:pos,
    onEdit:()=>{const x=$("#ws-saved");if(!x)return;x.classList.add("busy");clearTimeout(savedT);savedT=setTimeout(()=>x.classList.remove("busy"),500)}});
  WS={id,ed,code0:ed.get(),t0:Date.now(),acc:0,paused:false,last:null,limit:(+SET.tmode||0)*60,subs:0,nav,pane};pos(ed.where());
  $("#ws-find").addEventListener("click",()=>ed.find());
  $("#ws-copy").addEventListener("click",e=>{const b=e.currentTarget;navigator.clipboard.writeText(ed.get()).then(()=>{b.innerHTML=Ic("check");setTimeout(()=>{b.innerHTML=Ic("copy")},1200)},()=>toast("Couldn't copy: your browser blocked it."))});
  $("#ws-reset").addEventListener("click",()=>{if(ed.get()===start0||!SET.confirmReset||confirm("Reset to the starter code? Your code here will be replaced."))ed.set(start0)});
  const full=on=>{root.classList.toggle("max",on);const b=$("#ws-full");b.innerHTML=Ic(on?"shrink":"expand");b.title=on?"Leave full screen (Esc)":"Full-screen editor";b.setAttribute("aria-label",b.title)};
  $("#ws-full").addEventListener("click",()=>{full(!root.classList.contains("max"));ed.focus()});
  root.addEventListener("keydown",e=>{if(e.key==="Escape"&&root.classList.contains("max")&&!e.defaultPrevented&&!$(".cm-tooltip-autocomplete,.cm-search",root)){full(false)}});
  const eset=()=>{const sz=["s","m","l","xl"].filter(k=>FS[k]),row=(k,n,o)=>`<div class="row"><span>${n}</span><div class="seg" role="group" aria-label="${n}" data-k="${k}">${o.map(([v,l])=>`<button type="button" data-v='${JSON.stringify(v)}' class="${JSON.stringify(SET[k])===JSON.stringify(v)?"on":""}">${l}</button>`).join("")}</div></div>`;
    $("#ws-edpop").innerHTML=row("fs","Text size",sz.map(k=>[k,k.toUpperCase()]))+row("edTheme","Colours",[["dark",Ic("moon")+" Dark"],["light",Ic("sun")+" Light"]])+row("suggest","Suggestions",[[true,"On"],[false,"Off"]])+row("wrap","Wrap lines",[[true,"On"],[false,"Off"]])+row("ln","Line numbers",[[true,"On"],[false,"Off"]])};
  eset();popMenu($("#ws-edset"),$("#ws-edpop"));
  $("#ws-edpop").addEventListener("click",e=>{const b=e.target.closest("button[data-v]");if(!b)return;SET[b.closest("[data-k]").dataset.k]=JSON.parse(b.dataset.v);saveSettings();eset()});

  // ---- timer ----
  const tm=$("#ws-timer"),tt=$("#ws-time"),tp=$("#ws-tpause"),tsel=$("#ws-tmode"),el=()=>WS.acc+(WS.paused?0:Date.now()-WS.t0);
  const drawT=()=>{const e=el()/1000,l=WS.limit-e;tt.textContent=WS.limit?(l<0?"-":"")+fmtT(Math.abs(l)):fmtT(e);tm.classList.toggle("over",!!WS.limit&&l<0);tm.classList.toggle("paused",WS.paused)};
  const drawTB=()=>{drawT();tp.innerHTML=WS.paused?Ic("play")+" Resume":Ic("pause")+" Pause";$$("button",tsel).forEach(b=>b.classList.toggle("on",+b.dataset.v*60===WS.limit))};
  WS.tick=setInterval(drawT,500);drawTB();popMenu(tm,$("#ws-tpop"));
  tp.addEventListener("click",()=>{if(WS.paused){WS.t0=Date.now();WS.paused=false}else{WS.acc+=Date.now()-WS.t0;WS.paused=true}drawTB()});
  const restart=()=>{WS.acc=0;WS.t0=Date.now();drawTB()};$("#ws-treset").addEventListener("click",restart);
  WS.setLimit=m=>{WS.limit=m*60;restart()};
  tsel.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;SET.tmode=+b.dataset.v;store.set("settings",SET);WS.setLimit(SET.tmode)});
  $("#ws-rand").addEventListener("click",()=>{const u=sortedPB.filter(x=>!solved[x.id]&&x.pr<=2&&!x.ser);const pool=u.length?u:sortedPB;location.hash="solve-"+pool[Math.floor(Math.random()*pool.length)].id});

  // ---- left: the problem and everything about it ----
  let hintN=SET.hints==="open"?HS.length:0,noteT=0;
  const L={
    desc:()=>`${partBar(p)}${resolve[id]&&resolve[id].due<=Date.now()?`<div class="wnote">${Ic("repeat")}<span><b>Review.</b> You solved this before. Solve it again from a blank editor to make it stick.</span><button type="button" id="ws-blank">Start from blank</button></div>`:""}
      <h1 class="ptitle">${esc(p.t)}</h1>
      <div class="wchips"><span class="chip df ${p.d}">${DFN[p.d]}</span>${KIND[p.kind]?`<span class="chip">${KIND[p.kind][1]}</span>`:""}${L0?`<a class="chip" href="#c-${L0.c.id}">${Ic("lesson")} ${L0.num} ${esc(L0.c.n)}</a>`:""}${p.lc?`<a class="chip" href="https://leetcode.com/problems/${p.lc}/" target="_blank" rel="noopener">LeetCode ${Ic("ext")}</a>`:""}${solved[id]?`<span class="chip ok">${Ic("done")} Solved</span>`:""}</div>
      <div class="wprob">${p.kind&&KTIP[p.kind]?`<p>${KTIP[p.kind]}</p>`:""}${p.p}</div>${exampleHTML(p)}${consHTML(p)}${helpersHTML(p)}${p.pre==="ll"?`<p class="small"><code>ListNode</code>, <code>build</code> and <code>to_list</code> are already defined.</p>`:p.pre==="tree"?`<p class="small"><code>TreeNode</code>, <code>build_tree</code> and <code>tree_to_list</code> are already defined.</p>`:""}`,
    hints:()=>`<h2>Hints</h2><p class="small">Three steps towards the idea, never the answer. Take one, try again, then come back.</p>`+HS.map(([t,h],i)=>i<hintN?`<div class="hintc"><b>${t}</b><div>${h}</div></div>`:`<button type="button" class="hintb" ${i===hintN?'id="ws-hint"':"disabled"}><span class="hn">${i+1}</span><span>${t}</span>${Ic(i===hintN?"eye":"lock")}</button>`).join("")+(hintN>=HS.length?`<p class="small">That's every hint. Run your code and read the first failing case: it shows exactly where the code and your thinking differ.</p>`:""),
    learn:()=>{const c=L0&&L0.c,v=probVid(p);
      return`<h2>${c?esc(c.n):esc(TP[p.tp]?TP[p.tp].n:"The idea")}</h2>${c&&(c.keys||[]).length?`<ul class="wkeys">${c.keys.slice(0,5).map(k=>`<li>${k}</li>`).join("")}</ul>`:TP[p.tp]&&(TP[p.tp].ideas||[]).length?`<ul class="wkeys">${TP[p.tp].ideas.slice(0,5).map(k=>`<li>${k}</li>`).join("")}</ul>`:""}
      <p>${c?`<a class="btn" href="#c-${c.id}">${Ic("lesson")} Open lesson ${L0.num}</a>`:TP[p.tp]?`<a class="btn" href="#t-${p.tp}">${Ic("lesson")} Open ${esc(TP[p.tp].n)}</a>`:""}</p>${v}
      <div class="call say"><b>In an interview, say it out loud:</b> repeat the problem, ask about edge cases, give the simple way and its Big-O, then the better idea.</div>`},
    subs:()=>{const l=KEEP.subs(id);return`<h2>Submissions</h2>`+(l.length?`<div class="wsubs">${l.map((x,i)=>`<details><summary><b class="${x.ok?"ok":"bad"}">${esc(x.v)}</b><span class="small">${x.n?`${x.k} / ${x.n} tests`:""}</span><span class="sp"></span><span class="small">${x.ms!=null?x.ms+" ms · ":""}${ago(x.t)}</span></summary><pre class="solcode" data-i="${i}"></pre><button type="button" class="wload" data-i="${i}">${Ic("reply")} Put this code in the editor</button></details>`).join("")}</div><p class="small">The last 20 are kept.</p>`:`<p class="wempty">${Ic("history")}<span>Nothing here yet. Every time you press Submit, the result and your code are kept here, so you can go back to an earlier try.</span></p>`)},
    notes:()=>`<h2>Notes</h2><textarea class="wnotes" id="ws-notes" maxlength="6000" placeholder="What was the trick? What did you miss? Write it in your own words: it saves by itself." aria-label="Your notes on this problem"></textarea><p class="small" id="ws-nst">Saved on this device.</p>`
  };
  const drawLeft=t=>{
    $$("#ws-ltabs button").forEach(b=>{const y=b.dataset.t===t;b.classList.toggle("on",y);b.setAttribute("aria-selected",y);if(y)into(b)});
    left.dataset.t=t;left.scrollTop=0;if(t==="sol")drawSol(left,p);else left.innerHTML=L[t]();
    if(t==="notes"){const x=$("#ws-notes");x.value=KEEP.note(id);x.addEventListener("input",()=>{$("#ws-nst").textContent="Saving…";clearTimeout(noteT);noteT=setTimeout(()=>{KEEP.setNote(id,x.value);const n=$("#ws-nst");if(n)n.textContent="Saved."},350)});x.addEventListener("blur",()=>KEEP.setNote(id,x.value))}
    if(t==="subs")$$(".wsubs details",left).forEach(d=>d.addEventListener("toggle",()=>{const q=$("pre",d);if(d.open&&!q.firstChild)codeBlock(q,KEEP.subs(id)[+q.dataset.i].c,lang)}));
    if(t==="learn"&&typeof refreshVids==="function")mountShown(s);
  };
  $("#ws-ltabs").addEventListener("click",e=>{const b=e.target.closest("button");if(b)drawLeft(b.dataset.t)});
  left.addEventListener("click",e=>{
    if(e.target.id==="ws-blank"){ed.set(starter(p));e.target.disabled=true;e.target.textContent="Editor cleared"}
    if(e.target.closest("#ws-hint")){hintN++;const y=left.scrollTop;drawLeft("hints");left.scrollTop=y}
    const l=e.target.closest(".wload");if(l&&(!SET.confirmReset||ed.get()===start0||confirm("Replace the code in the editor with this earlier version?"))){ed.set(KEEP.subs(id)[+l.dataset.i].c);pane("code");toast("Your earlier code is back in the editor.")}});
  drawLeft("desc");

  // ---- tests: the samples, and your own ----
  let mine=KEEP.cases(id),cur=0;const P=paramsOf(p),byName=!!(P&&P.names.length&&!P.names.some(n=>n.star)&&namedArgs(p,p.T[0][0]));
  // your own case as a call: by name when an optional input is left out
  const callOf=c=>{if(c.call!=null)return c.call;const f=P.names.map((n,i)=>[n.n,(c.a[i]||"").trim()]),k=f.findIndex(x=>!x[1]),gap=k>=0&&f.slice(k).some(x=>x[1]);return P.fn+"("+f.filter(x=>x[1]).map(([n,v],i)=>gap&&i>=k?n+"="+v:v).join(", ")+")"};
  const drawCases=()=>{
    ctab("cases");const n=NS+mine.length;if(cur>=n)cur=n-1;const own=cur>=NS?mine[cur-NS]:null,t=own?null:p.T[cur],rows=t&&callRows(t);
    con.innerHTML=`<div class="wcases" role="tablist">${Array.from({length:n},(_,i)=>`<button type="button" role="tab" data-c="${i}" class="${i===cur?"on":""}" aria-selected="${i===cur}">${i<NS?`Case ${i+1}`:`${Ic("write")} Yours ${i-NS+1}`}</button>`).join("")}${mine.length<8?`<button type="button" class="wadd" id="ws-addcase" title="Add your own test case">${Ic("plus")} Add a case</button>`:""}</div>`+
    (own?`<div class="wins">${own.call!=null?`<label><span>Call</span><textarea rows="2" data-k="call" spellcheck="false" autocapitalize="off">${esc(own.call)}</textarea></label>`:P.names.map((x,i)=>`<label><span>${esc(x.n)} =${x.opt?` <small>optional</small>`:""}</span><textarea rows="1" data-k="${i}" spellcheck="false" autocapitalize="off">${esc(own.a[i]||"")}</textarea></label>`).join("")}</div><div class="row"><p class="small">Write values as Python would: <code>[1, 2]</code>, <code>"abc"</code>. Run works out the right answer for you.</p><button type="button" class="wdel" id="ws-delcase">${Ic("trash")} Remove</button></div>`
      :rows?`<div class="exr">${rows.map(([x,y])=>`<code>${esc(x)}</code><span class="arrow">→</span><code>${esc(y)}</code>`).join("")}</div>`
      :`<div class="wins">${(namedArgs(p,t[0])||[["Call",t[0]]]).map(([k,v])=>`<div><span>${esc(k)}${k==="Call"?"":" ="}</span><pre>${esc(v)}</pre></div>`).join("")}<div><span>Expected</span><pre>${esc(t[1])}</pre></div></div>`);
    $$("textarea",con).forEach(x=>{const fit=()=>{x.style.height="auto";x.style.height=Math.min(160,x.scrollHeight+2)+"px"};fit();x.addEventListener("input",()=>{fit();const c=mine[cur-NS];if(x.dataset.k==="call")c.call=x.value;else c.a[+x.dataset.k]=x.value;KEEP.setCases(id,mine)});x.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();doRun(false)}})});
  };
  const ctab=t=>$$("#ws-ctabs button").forEach(b=>{const y=b.dataset.t===t;b.classList.toggle("on",y);b.setAttribute("aria-selected",y)});
  const drawResult=()=>{ctab("result");con.innerHTML=WS.last||`<p class="wempty">${Ic("play")}<span><b>Run</b> tries the test cases, yours included. <b>Submit</b> checks every test.</span></p>`;wireCases(con)};
  $("#ws-ctabs").addEventListener("click",e=>{const b=e.target.closest("button");if(b)b.dataset.t==="cases"?drawCases():drawResult()});
  con.addEventListener("click",e=>{
    if(e.target.closest(".ws-showsol")){drawLeft("sol");pane("desc");return}
    if(e.target.closest("#ws-addcase")){const t=p.T[Math.min(cur,NS-1)],a=byName&&namedArgs(p,cur>=NS&&mine[cur-NS].call==null?callOf(mine[cur-NS]):t[0]);
      mine.push(a?{a:P.names.map(n=>(a.find(x=>x[0]===n.n)||[])[1]||"")}:{call:cur>=NS?callOf(mine[cur-NS]):t[0]});cur=NS+mine.length-1;KEEP.setCases(id,mine);drawCases();const x=$("textarea",con);if(x){x.focus();x.select()}return}
    if(e.target.closest("#ws-delcase")){mine.splice(cur-NS,1);KEEP.setCases(id,mine);cur=Math.max(0,cur-1);drawCases();return}
    const b=e.target.closest(".wcases [data-c]");if(b){cur=+b.dataset.c;drawCases()}});
  drawCases();
  const bRun=$("#ws-run"),bSub=$("#ws-sub"),bStop=$("#ws-stop");
  const job=(src,tests)=>js?runJS({src,tests,setup:p.setup||"",norm:p.norm||""}):runPy({src,tests,norm:p.norm||"",setup:p.setup||"",pre:p.pre?PRE[p.pre]:""},x=>{if(x==="Running…")ran=performance.now();con.innerHTML=spinner(x)});   // the time shown starts when the code does, not while Python loads
  let ran=0;
  async function doRun(all){
    if(ACTIVE)return;
    const code=ed.get();let tests=all?p.T:p.T.slice(0,NS);
    bRun.disabled=bSub.disabled=true;bStop.hidden=false;ctab("result");pane("res");
    con.innerHTML=spinner(all?"Checking every test…":"Running the test cases…");
    let html,accepted=false,entry=null,wrong=[];
    try{
      if(!all&&mine.length&&p.sol){   // the reference solution says what the right answer is for your own cases
        const calls=mine.map(callOf),ref=[];
        for(const c of calls){const r=await job(p.sol,[[c,js?"null":"None"]]),t=r.err?{err:r.err}:r.tests[0];ref.push(t)}
        calls.forEach((c,i)=>{const t=ref[i];if(!t||t.err)wrong.push([i,t&&t.err?t.err.msg:"it couldn't be read"]);else tests=tests.concat([/^<.*>$|<[\w.]+ object at/.test(t.got)?[`repr(${c})`,JSON.stringify(t.got),"yours "+(i+1),c]:[c,t.got,"yours "+(i+1)]])});
      }
      ran=performance.now();const r=await job(code,tests),ms=Math.round(performance.now()-ran);
      if(r.tests)r.tests.forEach((t,i)=>{if(tests[i]&&tests[i][3])t.call=tests[i][3]});
      html=(wrong.length?wrong.map(([i,m])=>`<div class="call warn"><b>Your case ${i+1} was skipped.</b> The reference solution can't run this input: ${esc(m)}</div>`).join(""):"")+resultHTML(r,all,ms,tests.length,p,wrong.length?0:cur);
      if(all){WS.subs++;const k=r.err?0:r.tests.filter(t=>t.ok).length;entry={t:Date.now(),ok:!r.err&&k===p.T.length,v:VERD(r,p.T.length,true),k,n:p.T.length,ms,c:code}}
      if(all&&!r.err&&r.tests.length===p.T.length&&r.tests.every(t=>t.ok)){if(!solved[id]){solved[id]=true;store.set("solved",solved);logActivity("s");drawHeader()}
        const rs=resolveAfterAC(p);if(rs)html+=`<div class="call tip">${rs}</div>`;
        accepted=true;const tr=trapOf(p),nx=SET.afterAC==="next"?nextUnsolved(id):null;
        html+=`<div class="wdone"><button type="button" class="ws-showsol">${Ic("done")} Compare with the reference solution</button>${nx?`<a class="btn go" href="#solve-${nx.id}">Next: ${esc(nx.t)} ${Ic("fwd")}</a>`:""}${L0?`<a class="btn" href="#c-${L0.c.id}">${Ic("lesson")} Back to lesson ${L0.num}</a>`:""}</div>`;
        if(p.why)html+=`<div class="call tip"><b>Why it works:</b> ${p.why}</div>`;if(tr)html+=`<div class="call tip"><b>Watch out next time:</b> ${tr}</div>`}
    }catch(e){html=runFail(e)}
    finally{bRun.disabled=bSub.disabled=false;bStop.hidden=true}
    if(entry)KEEP.addSub(id,entry);
    if(!WS||WS.id!==id)return;
    WS.last=html;con.innerHTML=html;con.scrollTop=0;wireCases(con);
    if(entry&&left.dataset.t==="subs")drawLeft("subs");
    if(accepted){const sb=$('#ws-ltabs button[data-t="sol"]');if(sb){sb.dataset.ic="done";sb.innerHTML=Ic("done")+"<span>Solution</span>"}
      if(left.dataset.t==="desc"){const y=left.scrollTop;drawLeft("desc");left.scrollTop=y}
      const sd=$("#ws-side");if(sd&&L0){const y=sd.scrollTop;sd.innerHTML=sideListHTML(L0,id);sd.scrollTop=y;$("#ws-count").innerHTML=count()}
      const v=$(".verdict",con);if(v)v.classList.add("pop");if(SET.celebrate)burst(v||bSub)}
  }
  bRun.addEventListener("click",()=>doRun(false));bSub.addEventListener("click",()=>doRun(true));bStop.addEventListener("click",stopActive);
  s._cleanup=()=>{};
}
// the chapter's problems slide in over the page
function wireSideList(s){
  const side=$("#ws-side",s),scrim=$("#ws-scrim",s),btn=$("#ws-sidebtn",s);
  const show=o=>{side.classList.toggle("open",o);scrim.classList.toggle("open",o);btn.setAttribute("aria-expanded",o);if(o){const cur=$(".prow2.cur",side);if(cur)into(cur,"#ws-side")}};
  btn.addEventListener("click",()=>show(!side.classList.contains("open")));scrim.addEventListener("click",()=>show(false));
  side.addEventListener("click",e=>{if(e.target.closest("#ws-side-x,a"))show(false)});
  addEventListener("keydown",function k(e){if(!document.body.contains(side)){removeEventListener("keydown",k);return}if(e.key==="Escape"&&side.classList.contains("open")){show(false);btn.focus()}});
}

// ---------- results ----------
function VERD(r,n,all){
  if(r.err)return r.err.type==="TLE"?"Time Limit Exceeded":/SyntaxError|IndentationError|TabError/.test(r.err.type)?"Syntax Error":"Runtime Error";
  if(r.tests.some(t=>t.err&&t.err.type==="TLE"))return"Time Limit Exceeded";if(r.tests.some(t=>t.err))return"Runtime Error";
  return r.tests.filter(t=>t.ok).length===n?all?"Accepted":"All cases passed":"Wrong Answer";
}
function resultHTML(r,all,ms,n,p,cur=0){
  const v=VERD(r,n,all),cls=/Accepted|passed/.test(v)?"ok":/Time/.test(v)?"warn":"bad",head=x=>`<div class="wverd"><div class="verdict ${cls}">${Ic(cls==="ok"?"done":cls==="warn"?"alarm":"warn")} ${v}</div><span class="small">${x}</span></div>`;
  if(r.err)return head("")+errHTML(r.err)+(r.out?`<div class="wins"><div><span>Printed</span><pre>${esc(r.out)}</pre></div></div>`:"");
  const ts=r.tests,pass=ts.filter(t=>t.ok).length,bad1=ts.findIndex(t=>!t.ok),first=bad1>=0?bad1:ts[cur]?cur:0;   // the first failing case, else the one you were on
  let h=head(`${pass} / ${n} passed · ${ms} ms${ts.length<n?` · stopped at case ${ts.length}`:""}${!all&&pass===n?" · now Submit to check every test":""}`);
  h+=`<div class="wcases cases">${ts.map((t,i)=>`<button type="button" data-case="${i}" class="${t.ok?"ok":"bad"} ${i===first?"on":""}">${Ic(t.ok?"check":"wrong")} ${/^yours \d/.test(t.label||"")?"Yours"+t.label.slice(5):`Case ${i+1}`}</button>`).join("")}</div>`;
  h+=ts.map((t,i)=>`<div class="casebox" data-cbox="${i}" ${i===first?"":"hidden"}>${caseHTML(t,p)}</div>`).join("");
  if(r.out)h+=`<div class="wins"><div><span>Printed before the tests</span><pre>${esc(r.out)}</pre></div></div>`;
  return h;
}
// marks the part of a wrong answer that differs from the right one
function diffHTML(got,exp){
  got=String(got);exp=String(exp);let a=0;while(a<got.length&&a<exp.length&&got[a]===exp[a])a++;
  let b=0;while(b<got.length-a&&b<exp.length-a&&got[got.length-1-b]===exp[exp.length-1-b])b++;
  if(a+b<2||a+b<Math.min(got.length,exp.length)/4)return[esc(got),esc(exp)];   // nearly everything differs: marking it all says nothing
  const cut=(x,y)=>esc(x.slice(0,a))+(x.length-b>a?`<mark>${esc(x.slice(a,x.length-b))}</mark>`:"")+esc(x.slice(x.length-b));
  return[cut(got),cut(exp)];
}
function caseHTML(t,p){
  const a=p&&namedArgs(p,t.call),row=(n,v,c="")=>`<div><span>${n}</span><pre class="${c}">${v}</pre></div>`;
  let h=`<div class="wins">${a&&a.length?a.map(([k,v])=>row(esc(k)+" =",esc(v))).join(""):row("Input",esc(t.call))}`;
  if(t.err)h+=`</div>${errHTML(t.err)}`;
  else{const[g,e]=t.ok?[esc(t.got),esc(t.exp)]:diffHTML(t.got,t.exp);h+=row("Your output",g,t.ok?"okv":"badv")+row("Expected",e)+`</div>`;
    if(!t.ok&&(t.got==="None"||t.got==="undefined"))h+=`<div class="fhint">${Ic("idea")} Your function returned <code>${t.got}</code>. Did you forget <code>return</code>, or <code>print</code> instead of returning?</div>`}
  if(t.out)h+=`<div class="wins"><div><span>Printed</span><pre>${esc(t.out)}</pre></div></div>`;
  return h;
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
  return`<div class="psh"><div><b>Chapter ${ch.no}</b> · ${esc(ch.ch.n)}</div><div class="small">${done} of ${all.length} solved</div><button type="button" class="pshx" id="ws-side-x" aria-label="Close this list" title="Close">${Ic("close")}</button></div>`+
    groups.map(g=>{const d=g.xs.filter(x=>solved[x.p.id]).length,cur=g.L.c.id===L0.c.id;return`<details class="plesson${cur?" cur":""}"${cur?" open":""}><summary><span class="pnum">${g.L.num}</span><span class="pln">${esc(g.L.c.n)}</span><span class="small">${d}/${g.xs.length}</span></summary>${body(g.xs)}<a class="pback" href="#c-${g.L.c.id}">${Ic("lesson")} Open the lesson</a></details>`}).join("");
}
// A small burst of dots from an element (Settings → Practice → Celebrate).
function burst(from){if(!from||document.documentElement.dataset.anim==="off")return;const r=from.getBoundingClientRect(),cs=["var(--ac)","var(--p1)","var(--p3)","var(--ok)","var(--p2)"];
  for(let i=0;i<14;i++){const d=document.createElement("i");d.className="dot-burst";const a=Math.PI*2*i/14,dist=50+Math.random()*40;
    d.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${cs[i%cs.length]};--dx:${Math.cos(a)*dist}px;--dy:${Math.sin(a)*dist}px`;document.body.appendChild(d);setTimeout(()=>d.remove(),900)}}
function wireCases(con){$$(".cases button",con).forEach(b=>b.addEventListener("click",()=>{$$(".cases button",con).forEach(x=>x.classList.toggle("on",x===b));$$(".casebox",con).forEach(x=>x.hidden=x.dataset.cbox!==b.dataset.case)}))}
