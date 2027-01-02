// The coding page: the problem, the editor, tests and results (#solve-<id>). Uses helpers from js/app.js.
// The page is a desk. The question is a printed page at the left and speaks in type, not in boxes; the code is the one object on
// the desk; the answer lies under it and says one thing at a time: what happened, the case that shows why, what to do next.
// The chapter's problems are a register you pull out at the left (LIST): it knows your place and puts you back there.
// ============ workspace ============
let WS=null; // {id, ed, timer}
function fmtT(s){s=Math.floor(s);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
// the lesson a problem belongs to (same mapping as the lesson pages)
let P2L=null;
function lessonOfProb(pid){if(!P2L){P2L={};const cp=typeof coursePractice==="function"?coursePractice():{};for(const cid in cp)for(const q of cp[cid])P2L[q.id]=cid}const cid=P2L[pid];return cid&&typeof lessonInfo==="function"?lessonInfo(cid):null}
// Hints in three levels, never the solution: 1 what you need to know, 2 how it fits together, 3 the plan.
// Up to 8 lessons of one domain share a file in content/hints/ (its list.js says which) with HZ("problem", concepts, connect, plan),
// fetched when one of their problems opens. p.hz next to the problem counts too. Without either, they come from its lesson, hints and walkthrough.
const HINTT=["What you need to know","How it fits together","The plan"];
const HINTF={};if(typeof HINTS_AT!=="undefined")for(const f in HINTS_AT)for(const c of HINTS_AT[f])HINTF[c]=f;
const hzOf=p=>p.hz||HINTS[p.id]||[];
function hintsOf(p){
  if(hzOf(p).length===3)return hzOf(p).map((h,i)=>[HINTT[i],h]);
  const w=p.w||(typeof WALK!=="undefined"&&WALK[p.id])||null,h=p.h||[],L0=lessonOfProb(p.id),c=L0&&L0.c,tp=TP[p.tp];
  const need=c?`This problem uses <b>${esc(c.n)}</b>${(c.keys||[])[0]?`. Remember: ${c.keys[0]}`:"."}`:tp?`This is a <b>${esc(tp.n)}</b> problem.${(tp.ideas||[])[0]?` ${tp.ideas[0]}`:""}`:"";
  const idea=w&&w[1]?w[1]:h[0]||"",link=[w&&w[0]?`Start simple: ${w[0]}`:"",idea].filter(Boolean).join(" ");
  const plan=w&&(w[2]||[]).length?`<ol class="hsteps">${w[2].map(x=>`<li>${x}</li>`).join("")}</ol>`:h.slice(w&&w[1]?0:1).join(" ");
  return[need,link,plan].map((x,i)=>[HINTT[i],x]).filter(x=>x[1]);
}
function trapOf(p){const w=p.w||(typeof WALK!=="undefined"&&WALK[p.id]);return w&&w[3]?w[3]:""}
function helpersHTML(p){if(!p.setup||!p.setup.trim())return"";const n=p.setup.trim().split("\n").length;const only=[...dataOf(p)].reduce((k,[,v])=>k+v.split("\n").length,0)>=p.setup.split("\n").filter(l=>l.trim()).length;   // only data, and the examples show it
  return`<details class="helpers"${n<=14&&!only?" open":""}><summary><b>${only?"Data":"Helpers and data"} the tests use</b><span class="small">${n} line${n>1?"s":""}, already defined for you</span>${Ic("chevd")}</summary><pre><code>${hl(p.setup.trim(),"py")}</code></pre><p class="small">You don't write these. The tests call them, so read them to see exactly what is being checked.</p></details>`}
// What runs before the learner's code: list/tree helpers, and the functions of a set that are given.
// the text says that the input must stay as it is: then the tests look at that, and the checker hands out no copies
const strictOf=p=>/don't modif|not (modif|mutat|touch)|(mutat|modif)\w* (the|its|any|your)|never (mutat|modif|chang)|unchanged|untouched|(must|may|does|do|can)(n't| not| never) change|new (list|dict|copy|state|object)|deep copy|\balone\b|pure func/i.test(p.p.replace(/<[^>]+>/g,"").replace(/&#39;|’/g,"'"));
const preOf=p=>[p.pre?PRE[p.pre]:"",p.given||""].filter(Boolean).join("\n\n");
// The given functions: how to call them and what they do (their own problem's words), never their code.
function givenHTML(p){if(!(p.gv||[]).length)return"";
  const sigs=(q,names)=>names.map(n=>{const src=q.sol||"",m=new RegExp("^(def "+n+"\\((?:[^()]|\\([^()]*\\))*\\)[^:\\n]*):","m").exec(src);if(m)return m[1].replace(/^def /,"").replace(/\s*\n\s*/g," ");
    if(new RegExp("^class "+n+"\\b","m").test(src)){const body=src.split(new RegExp("^class "+n+"\\b.*$","m"))[1].split(/\n(?=\S)/)[0],ms=[...body.matchAll(/^    def (\w+)\((?:self|cls)?,?\s*((?:[^()]|\([^()]*\))*)\)/gm)],init=ms.find(x=>x[1]==="__init__");
      return`class ${n}(${init?init[2]:""})`+ms.filter(x=>!x[1].startsWith("_")).map(x=>`\n  .${x[1]}(${x[2]})`).join("")}
    return n});
  return`<div class="given"><b class="gvt">Already written for you</b><p class="small">These run before your code. Call them; don't write them again.</p>${p.gv.map(([id,names])=>{const q=PBI[id];return q?`<details><summary><pre>${esc(sigs(q,names).join("\n"))}</pre>${Ic("chevd")}</summary><div class="gvb">${q.p}<p class="small">You can write this one yourself in <a href="#solve-${q.id}">${esc(q.t)}</a>.</p></div></details>`:""}).join("")}</div>`}
// Re-solve review: a solved problem comes back after 3, 10 and 30 days, to be solved again from a blank editor.
const RS_GAPS=[3,10,30];
let resolve=store.get("resolve",{}),solvedAt=store.get("solvedAt",{});
const resolveDue=()=>Object.entries(resolve).filter(([id,r])=>r.due<=Date.now()&&PBI[id]).sort((a,b)=>a[1].due-b[1].due).map(([id])=>PBI[id]);
function resolveAfterAC(p){const now=Date.now(),r=resolve[p.id];solvedAt[p.id]=now;store.set("solvedAt",solvedAt);
  if(!r){resolve[p.id]={n:0,due:now+RS_GAPS[0]*DAY};store.set("resolve",resolve);return""}
  if(r.due>now)return"";
  r.n++;if(r.n>=RS_GAPS.length){r.due=8e15;   // never again. Without its entry the next Submit would start it all over
    store.set("resolve",resolve);return Ic("repeat")+" <b>Review complete.</b> You've now solved this from scratch on three separate days: it's yours."}
  r.due=now+RS_GAPS[r.n]*DAY;store.set("resolve",resolve);return`${Ic("repeat")} <b>Review done.</b> This one comes back in ${RS_GAPS[r.n]} days.`}
// a limit such as "1 ≤ k ≤ len(nums)" is set as code; a sentence stays text
const isLimit=x=>{const t=x.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/<[^>]+>/g,"");return/[≤≥<>]/.test(t)&&!/[\w)\]'"] +[A-Za-z(]/.test(t)&&!/[;:]/.test(t)};
const consHTML=p=>(p.cons||[]).length?`<div class="cons"><b>Constraints</b><ul>${p.cons.map(x=>`<li>${isLimit(x)?`<code>${x.replace(/<\/?code>/g,"")}</code>`:x}</li>`).join("")}</ul></div>`:"";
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
const savedMark=()=>store.kept()?Ic("check")+" Saved":Ic("warn")+" Not saved";   // the line under the editor; without storage a message has said why
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":m<43200?(d=>d+(d===1?" day ago":" days ago"))(Math.round(m/1440)):new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})};

// ---------- the panes: draggable, and remembered on this device ----------
// As long as nobody has moved the lower line, the tests get the room that a failing case needs, also on a low screen.
const SPLIT={x:42,get y(){return Math.round(Math.min(60,Math.max(44,100-33500/(innerHeight-104))))},get(){const v={x:this.x,y:this.y};try{return Object.assign(v,JSON.parse(localStorage.getItem("tic-device:split")||"{}"))}catch(e){return v}},put(k,n){try{const v=JSON.parse(localStorage.getItem("tic-device:split")||"{}");v[k]=n;localStorage.setItem("tic-device:split",JSON.stringify(v))}catch(e){}}};   // only the line that was moved; without n it is as if nobody had
function wireSplit(root){
  const v=SPLIT.get(),apply=()=>{root.style.setProperty("--sx",v.x+"%");root.style.setProperty("--sy",v.y+"%");$$(".wdiv",root).forEach(d=>d.setAttribute("aria-valuenow",Math.round(v[d.dataset.ax])))};apply();
  const lim={x:[24,70],y:[18,88]},set=(k,n)=>{v[k]=+Math.min(lim[k][1],Math.max(lim[k][0],n)).toFixed(2);apply()};
  $$(".wdiv",root).forEach(d=>{const k=d.dataset.ax,X=k==="x",box=()=>$(X?".wsp":".wr",root).getBoundingClientRect();d.setAttribute("aria-valuemin",lim[k][0]);d.setAttribute("aria-valuemax",lim[k][1]);
    d.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();d.setPointerCapture(e.pointerId);d.classList.add("drag");document.body.classList.add(X?"rs-x":"rs-y");let raf=0,at=null;
      const q=d.getBoundingClientRect(),grab=X?e.clientX-q.left:e.clientY-q.top;   // where on the line it was taken, so that it doesn't jump under the hand
      const go=()=>{raf=0;const b=box();set(k,X?(at.clientX-grab-b.left)/b.width*100:(at.clientY-grab-b.top)/b.height*100)};
      const mv=x=>{at=x;if(!raf)raf=requestAnimationFrame(go)},up=()=>{if(raf){cancelAnimationFrame(raf);go()}d.removeEventListener("pointermove",mv);d.classList.remove("drag");document.body.classList.remove("rs-x","rs-y");if(at)SPLIT.put(k,v[k])};
      d.addEventListener("pointermove",mv);d.addEventListener("pointerup",up,{once:true});d.addEventListener("pointercancel",up,{once:true})});
    d.addEventListener("dblclick",()=>{set(k,SPLIT[k]);SPLIT.put(k)});
    d.addEventListener("keydown",e=>{const s={ArrowLeft:["x",-2],ArrowRight:["x",2],ArrowUp:["y",-2],ArrowDown:["y",2]}[e.key];if(e.key==="Home"){set(k,SPLIT[k])}else if(s&&s[0]===k)set(k,v[k]+s[1]);else return;e.preventDefault();SPLIT.put(k,s?v[k]:undefined)})});
}
// ---------- rows of tabs ----------
// One tab is chosen and only that one is a stop for the Tab key; the arrow keys go from one to the next.
const tabOn=(list,on)=>$$("[role=tab]",list).forEach(b=>{const y=on(b);b.classList.toggle("on",y);b.setAttribute("aria-selected",y);b.tabIndex=y?0:-1;if(y)into(b)});
function tabKeys(list){list.addEventListener("keydown",e=>{const t=$$("[role=tab]",list),i=t.indexOf(e.target.closest("[role=tab]")),k={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:t.length-1}[e.key];
  if(i<0||k==null||e.altKey||e.ctrlKey||e.metaKey)return;e.preventDefault();const b=t[(k+t.length)%t.length];b.click();b.focus()})}
// a row of tabs that is wider than its pane: only that row scrolls, never the page
function into(el){const b=el.closest(".wtabs");if(!b)return;const r=el.getBoundingClientRect(),q=b.getBoundingClientRect();if(r.left<q.left+12)b.scrollLeft+=r.left-q.left-24;else if(r.right>q.right-12)b.scrollLeft+=r.right-q.right+24}
// a small menu that opens under its button and closes on a click outside, when the keyboard leaves it, or on Escape
function popMenu(btn,pop){
  const close=()=>{pop.hidden=true;btn.setAttribute("aria-expanded","false");["pointerdown","focusin"].forEach(t=>removeEventListener(t,out,true));removeEventListener("keydown",key,true)};
  const out=e=>{if(!document.body.contains(btn)||(!pop.contains(e.target)&&!btn.contains(e.target)))close()},key=e=>{if(!btn.getClientRects().length)close();else if(e.key==="Escape"){e.stopPropagation();close();btn.focus()}};   // left open while you went on to another page: that page's keys are its own
  btn.setAttribute("aria-expanded","false");
  btn.addEventListener("click",()=>{if(!pop.hidden)return close();pop.hidden=false;btn.setAttribute("aria-expanded","true");["pointerdown","focusin"].forEach(t=>addEventListener(t,out,true));addEventListener("keydown",key,true)});
}

// ---------- the chapter's problems: a register you pull out at the left ----------
// It stays in the page while you go from problem to problem, so your place in it, what you searched for and the lessons you
// opened stay too (MEM, one per chapter). On a wide screen it can be pinned: then it is a column and the panes share the rest.
const LIST=(()=>{
  const MEM={},wide=matchMedia("(min-width:1280px)"),KEY="tic-device:list";
  const pref=()=>{try{return localStorage.getItem(KEY)==="1"}catch(e){return false}};
  let root=null,main=null,side=null,scrim=null,nav=null,field=null,ch=null,G=[],m=null,cur="",was=false;
  const isOpen=()=>!!side&&side.classList.contains("open"),pinned=()=>!!side&&wide.matches&&pref(),sel=(q,r=side)=>$(q,r);
  const item=id=>{for(const g of G)for(const x of g.xs)if(x.id===id)return x;return null},home=()=>G.find(g=>g.xs.some(x=>x.id===cur));
  // the rows you can see, from top to bottom: that is what the arrow keys walk through
  const shown=(also="")=>$$("summary,.prow2,.pback,.pcp,.pnone a"+also,nav).filter(e=>!e.closest("[hidden]")&&(e.localName==="summary"||!e.closest("details:not([open])")));

  function build(L){
    ch=L.ch;m=MEM[ch.no]=MEM[ch.no]||{q:"",todo:false,folds:{},y:0};const all=chapterProblems(ch),by=new Map();for(const x of all){const k=x.L.c.id;if(!by.has(k))by.set(k,[]);by.get(k).push(x)}
    if(side){side.remove();scrim.remove()}
    const row=({p})=>{const k=KIND[p.kind];return`<a class="prow2" href="#solve-${p.id}" tabindex="-1"><span class="pip"></span><span class="pnm">${oneWord(esc(shortT(p)))}</span>${k?`<span class="pkd" title="${k[1]}">${k[0]}<span class="vh">${k[1]}</span></span>`:""}<span class="df ${p.d}">${DFN[p.d]}</span><span class="vh"></span></a>`};
    side=document.createElement("div");side.className="pside";side.id="ws-side";side.setAttribute("aria-label","Problems in chapter "+ch.no);side.style.setProperty("--pn",(ch.no>9?42:34)+"px");
    side.innerHTML=`<div class="psh"><span class="pno" aria-hidden="true">${ch.no}</span><div class="pshn"><b>${esc(ch.ch.n)}</b><span class="small">Chapter ${ch.no} · <span id="ws-done"></span></span></div>
      <button type="button" class="wb" id="ws-pin"></button><button type="button" class="wb" id="ws-side-x" aria-label="Close this list" title="Close (Esc)">${Ic("close")}</button><div class="pbar"><span></span></div></div>
      <div class="pfind">${Ic("search")}<input type="search" id="ws-q" maxlength="200" placeholder="Find a problem in this chapter" aria-label="Find a problem in this chapter" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="button" class="wb" id="ws-qx" aria-label="Clear the search" title="Clear the search" hidden>${Ic("close")}</button></div>
      <div class="pflt"><div class="seg" id="ws-flt" role="group" aria-label="Which problems to show"><button type="button" data-v="0">All</button><button type="button" data-v="1">To do</button></div><span id="ws-found" role="status"></span></div>
      <nav id="ws-list" aria-label="Problems, lesson by lesson">${[...by].map(([k,xs])=>`<details class="plesson"><summary tabindex="-1"><span class="pnum">${xs[0].L.num}</span><span class="plname">${oneWord(esc(xs[0].L.c.n))}</span><span class="pct"></span><span class="pip"></span>${Ic("chevd")}</summary>${
        PLEVELS.map(([n],t)=>{const g=xs.filter(x=>x.t===t+1);return g.length?`<div class="plv" role="group" aria-label="Level ${t+1}: ${n}"><div class="pgh">${t+1} · ${n}</div>${g.map(row).join("")}</div>`:""}).join("")}<a class="pback" href="#c-${k}" tabindex="-1">${Ic("lesson")}<span>Open the lesson</span></a></details>`).join("")}
      <div class="pnone" hidden></div>${cpList(ch).length>=3?`<a class="pcp" href="#cp-${ch.at}" tabindex="-1">${Ic("flag")}<span><b>Chapter checkpoint</b><span class="small"></span></span><span class="pip"></span></a>`:""}</nav>`;
    scrim=document.createElement("div");scrim.className="pscrim";scrim.id="ws-scrim";root.prepend(side,scrim);nav=sel("#ws-list");field=sel("#ws-q");field.value=m.q;
    const els=$$(".plesson",nav);G=[...by].map(([k,xs],i)=>{const el=els[i],rows=$$(".prow2",el),order=[1,2,3,4].flatMap(t=>xs.filter(x=>x.t===t));
      const its=order.map((x,j)=>{const r=rows[j],n=shortT(x.p),kd=KIND[x.p.kind];return{id:x.p.id,el:r,n,t:n.toLowerCase(),nm:$(".pnm",r),said:r.lastChild,f:[DFN[x.p.d].toLowerCase()].concat(kd?kd[1].toLowerCase().split(" ").filter(w=>w!=="the"&&w!=="it"):[])}});
      return{id:k,el,xs:its,t:(xs[0].L.num+" "+xs[0].L.c.n).toLowerCase(),pct:$(".pct",el),pip:$("summary .pip",el),back:$(".pback",el),lv:$$(".plv",el).map(v=>({el:v,xs:its.filter(x=>v.contains(x.el))}))}});
    wire();
  }

  // what is solved: marks, counts and the bar. Progress changes in lessons and on other devices too, so this looks at all of it.
  function tick(){
    if(!side)return;let d=0,n=0;const mark=(el,s,f)=>{const c="pip s"+s;if(el.className!==c)el.className=c;el.style.setProperty("--f",f.toFixed(3))};
    for(const g of G){let k=0;for(const x of g.xs){const ok=!!solved[x.id];if(ok)k++;if(x.ok!==ok){x.ok=ok;mark(x.el.firstChild,ok?2:0,0);x.said.textContent=ok?" Solved":""}}
      d+=k;n+=g.xs.length;const all=k===g.xs.length;mark(g.pip,all?2:k?1:0,k/g.xs.length);g.pct.textContent=k+"/"+g.xs.length;g.el.classList.toggle("ok",all)}
    sel("#ws-done").textContent=`${d} of ${n} solved`;sel(".psh .pbar span").style.width=d/n*100+"%";side.classList.toggle("ok",d===n);
    const cp=sel(".pcp",nav);if(cp){const ok=cpPassed(ch);mark(sel(".pip",cp),ok?2:0,0);sel(".small",cp).textContent=ok?"Passed":cpList(ch).length+" problems from the whole chapter"}
  }

  // the parts of a name that match what was typed
  function lit(n,ws){const t=n.toLowerCase(),on=[];for(const w of ws){const i=t.indexOf(w);if(i>=0)for(let k=i;k<i+w.length;k++)on[k]=1}
    let h="",o=0;for(let i=0;i<=n.length;i++){const y=on[i]&&i<n.length?1:0;if(y!==o){h+=y?"<mark>":"</mark>";o=y}if(i<n.length)h+=esc(n[i])}return h}
  // What shows. A search looks at the problem's name, its difficulty and its kind; a lesson's name or number brings the whole lesson.
  // Without a search every lesson is as you left it, and the one you are in is open.
  function sift(){
    const ws=m.q.toLowerCase().split(/\s+/).filter(Boolean),find=ws.length>0,here=home(),all=G.reduce((s,g)=>s+g.xs.length,0),done=G.reduce((s,g)=>s+g.xs.filter(x=>x.ok).length,0);let n=0,named=0;nav.classList.remove("live");
    for(const g of G){const own=find&&ws.every(w=>g.t.includes(w));let hits=0,k=0;
      for(const x of g.xs)if(x.hit=!find||ws.every(w=>x.t.includes(w)||x.f.includes(w)))hits++;
      const whole=own&&!hits;
      for(const x of g.xs){const left=!m.todo||!x.ok,show=(x.hit||whole)&&(left||!find&&x.id===cur&&done<all);x.el.hidden=!show;if(show)k++;if(show&&left&&x.hit)n++;
        if(find&&x.hit){x.nm.innerHTML=lit(x.n,ws);x.lit=true}else if(x.lit){x.nm.innerHTML=oneWord(esc(x.n));x.lit=false}}
      if(whole&&k)named++;for(const v of g.lv)v.el.hidden=v.xs.every(x=>x.el.hidden);
      g.el.hidden=!k;g.back.hidden=find&&!whole;const o=find?!whole:g===here?!m.shut:!!m.folds[g.id];if(g.el.open!==o)g.el.open=o}
    $$("#ws-flt button",side).forEach(b=>{const y=(b.dataset.v==="1")===m.todo;b.classList.toggle("on",y);b.setAttribute("aria-pressed",y)});sel("#ws-qx").hidden=!m.q;
    const cp=sel(".pcp",nav);if(cp)cp.hidden=find;
    const none=sel(".pnone",nav),empty=find?!n&&!named:m.todo&&done===all;
    sel("#ws-found").textContent=find?n?n+" found":named?`${named} lesson${named>1?"s":""} found`:"Nothing found":m.todo?all-done+" to do":all+" problems";
    none.hidden=!empty;if(empty)none.innerHTML=find?`<b>No problem here is called that.</b><p class="small">Another chapter may have it.</p><a class="btn" href="#arena" tabindex="-1">${Ic("search")} Search every problem</a>`
      :`<span class="vmark ok">${Ic("check")}</span><b>You have solved all ${all}.</b><p class="small">${cp&&!cpPassed(ch)?"The chapter's checkpoint is the last thing left.":"This chapter is yours."}</p>`;
  }

  // One row is the stop for the Tab key: the one you are on, else the open problem.
  const stop=el=>{$$('[tabindex="0"]',nav).forEach(x=>{if(x!==el)x.tabIndex=-1});if(el)el.tabIndex=0};
  // brings a row into view under the lesson's own row, which stays at the top of the list; mid: to the middle, when it was out of sight
  function see(el,mid,soft){const r=el.getBoundingClientRect(),b=nav.getBoundingClientRect(),hd=$("summary",el.closest(".plesson")||nav).offsetHeight,up=r.top-b.top-(el.localName==="summary"?0:hd+4),down=r.bottom-b.bottom+14;if(up>=0&&down<=0)return;let d=up<0?up:down;
    if(mid){d=r.top-b.top-(b.height-r.height)/2;for(const x of $$(".prow2,.pgh",el.closest(".plesson")||nav)){const t=x.getBoundingClientRect().top-b.top-hd-2;if(t>=d){d=t;break}}}   // a whole row at the top, not half of one
    nav.scrollBy({top:d,behavior:soft&&Motion.full()?"smooth":"auto"})}
  const to=el=>{stop(el);see(el);el.focus({preventScroll:true})};
  function mark(){const a=item(cur),old=$(".prow2.cur",nav);if(old&&(!a||old!==a.el)){old.classList.remove("cur");old.removeAttribute("aria-current")}if(a){a.el.classList.add("cur");a.el.setAttribute("aria-current","page");stop(a.el)}return[a&&a.el,old]}
  // pinned, and you go to the next problem: the tint goes along the list to it
  function follow(){const y0=(e=>e&&!e.closest("[hidden],details:not([open])")?e.getBoundingClientRect().top:null)($(".prow2.cur",nav));sift();const[a]=mark();if(!a||!pinned())return;const y1=a.getBoundingClientRect().top,d=y0-y1;
    if(y0!=null&&d&&Math.abs(d)<400&&Motion.full())a.animate([{transform:`translateY(${d}px)`},{transform:"none"}],{duration:300,easing:Motion.EASE,pseudoElement:"::before"});see(a,true,true)}

  function draw(r,L,id){
    root=r;main=$(".wmain",r);
    if(!L){if(side){side.remove();scrim.remove()}side=scrim=nav=ch=null;G=[];was=false;root.classList.remove("pinned");return}
    const fresh=!side||ch!==L.ch;if(fresh)build(L);cur=id;m.shut=false;tick();
    if(fresh){was=false;sift();mark()}layout();
    if(!fresh)follow();else{const at=()=>{const a=item(cur);if(!a)return;nav.scrollTop=m.y;if(pinned())see(a.el,true)};at();requestAnimationFrame(at)}   // again once the page is shown: before that nothing can be measured
  }
  // a column (pinned), or a panel that comes in over the page
  function layout(){if(!side)return;const p=pinned(),b=sel("#ws-pin");if(p&&isOpen())shut();root.classList.toggle("pinned",p);b.hidden=!wide.matches;sel("#ws-side-x").hidden=p;
    b.innerHTML=Ic(p?"unpin":"pin");b.title=p?"Unpin: put the list away":"Pin: keep the list beside the page";b.setAttribute("aria-label",b.title);b.setAttribute("aria-pressed",p);side.setAttribute("role",p?"region":"dialog");p?side.removeAttribute("aria-modal"):side.setAttribute("aria-modal","true")}
  // The state is the class "open", as the app's Back button takes it away too. Everything else follows it here: dimming, what can be reached, the focus.
  function sync(){const o=isOpen();if(o===was)return;was=o;scrim.classList.toggle("open",o);main.inert=o;const b=$("#ws-sidebtn",main);if(!b)return;b.setAttribute("aria-expanded",o);
    if(!o&&(side.contains(document.activeElement)||document.activeElement===document.body))b.focus({preventScroll:true})}
  const shut=()=>{if(isOpen()){side.classList.remove("open");sync()}};
  function open(){
    if(!side||isOpen()||pinned())return;tick();m.shut=false;sift();const a=item(cur).el;if(nav.scrollTop!==m.y)nav.scrollTop=m.y;
    const bar=sel(".psh .pbar span");bar.style.animation="none";void bar.offsetWidth;bar.style.animation="";
    side.classList.add("open");sync();if(!a.hidden)see(a,true);to(a.hidden?shown()[0]||field:a);haptic("press");
    // the rows arrive in order, only those that are in sight
    if(Motion.full()){const b=nav.getBoundingClientRect();let i=0;for(const e of shown(",.pgh")){const r=e.getBoundingClientRect();if(r.bottom<b.top)continue;if(r.top>b.bottom||i>20)break;e.animate([{opacity:0,transform:"translate(-12px,9px)"},{opacity:.8,transform:"translate(-3px,2px)",offset:.42},{opacity:1,transform:"none"}],{duration:360,delay:60+13*i++,easing:Motion.EASE,fill:"backwards"})}}
  }
  function pin(on){try{localStorage.setItem(KEY,on?"1":"0")}catch(e){}
    if(on){shut();side.classList.add("still");layout();void side.offsetWidth;side.classList.remove("still");$("#ws-pin").focus({preventScroll:true});see(item(cur).el,true)}   // it's in its place already: only the page moves over
    else{layout();const b=$("#ws-sidebtn");if(b)b.focus({preventScroll:true})}
    if(Motion.full())main.animate([{opacity:.4},{opacity:1}],{duration:280,easing:"ease-out"})}

  function look(v){m.q=v;if(field.value!==v)field.value=v;sift();if(v.trim())nav.scrollTop=0;else{const a=item(cur).el;if(!a.hidden)see(a,true)}const a=item(cur).el;stop(a.hidden||a.closest("[hidden]")?shown()[0]:a)}
  function keys(e){
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key,at=document.activeElement,done=()=>{e.preventDefault();e.stopPropagation()};
    if(k==="Escape"){if(isOpen()){done();shut()}else if(at===field&&m.q){done();look("")}return}
    if(k==="Tab"){if(isOpen()){const t=$$("button,input,[tabindex='0']",side).filter(x=>!x.closest("[hidden]")),end=t[e.shiftKey?0:t.length-1];if(at===end){done();t[e.shiftKey?t.length-1:0].focus()}}return}   // round and round inside, while it is open
    const list=shown(),i=list.indexOf(at),rows=list.filter(x=>x.matches(".prow2"));
    if(at===field){
      if(k==="ArrowDown"){const a=m.q.trim()?rows[0]||list[0]:rows.find(x=>x.classList.contains("cur"))||list[0];if(a){done();to(a)}}
      else if(k==="Enter"&&m.q.trim()&&rows[0]){done();rows[0].click()}
      return}
    if(k==="Backspace"||k.length===1&&k!==" "){field.focus();const n=field.value.length;field.setSelectionRange(n,n);return}   // typing goes to the search, wherever you are in the list
    if(i<0){if(k==="ArrowDown"&&list[0]){done();to(list[0])}return}
    const det=at.closest("details"),head=det&&$("summary",det);let go=null;
    if(k==="ArrowDown")go=list[i+1];else if(k==="ArrowUp")go=list[i-1]||field;else if(k==="Home")go=list[0];else if(k==="End")go=list[list.length-1];
    else if(k==="ArrowRight"&&at===head){if(det.open)go=list[i+1];else head.click()}
    else if(k==="ArrowLeft"&&det){if(at!==head)go=head;else if(det.open)head.click()}
    else return;
    done();if(go===field)field.focus();else if(go)to(go);
  }
  function wire(){
    side.addEventListener("keydown",keys);
    side.addEventListener("click",e=>{
      const a=e.target.closest("a"),s=e.target.closest("summary"),f=e.target.closest("#ws-flt button");
      if(a){if(a.closest(".pnone"))afSet(Object.assign({},AF0,{q:m.q.trim()}));if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey)shut();return}
      if(s){const d=s.parentNode,o=!d.open,g=G.find(g=>g.el===d);nav.classList.add("live");stop(s);if(!m.q.trim()){if(g===home())m.shut=!o;else m.folds[g.id]=o}
        if(!o&&d.getBoundingClientRect().top<nav.getBoundingClientRect().top)nav.scrollTop=d.offsetTop;return}   // folded from its row at the top of the list: that row stays where it is
      if(f){const y=f.dataset.v==="1";if(y!==m.todo){m.todo=y;look(m.q)}return}
      if(e.target.closest("#ws-side-x"))shut();else if(e.target.closest("#ws-pin"))pin(!pinned());else if(e.target.closest("#ws-qx")){look("");field.focus()}});
    field.addEventListener("input",()=>look(field.value));scrim.addEventListener("click",shut);nav.addEventListener("scroll",()=>{m.y=nav.scrollTop},{passive:true});
    new MutationObserver(sync).observe(side,{attributes:true,attributeFilter:["class"]});
    // a finger pushes the panel back to the left: it follows the finger, and goes when it was pushed far or fast enough
    let s=null;const end=e=>{const x=s;s=null;if(!x||!x.on)return;side.classList.remove("still");side.style.transform=scrim.style.opacity="";if(e.type==="pointerup"&&(x.dx<-side.offsetWidth*.35||x.dx/(e.timeStamp-x.t)<-.5))shut()};
    side.addEventListener("pointerdown",e=>{s=e.pointerType!=="mouse"&&isOpen()?{x:e.clientX,y:e.clientY,t:e.timeStamp,dx:0}:null});
    side.addEventListener("pointermove",e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;
      if(!s.on){if(Math.hypot(dx,dy)<10)return;if(dx>0||Math.abs(dy)>-dx){s=null;return}s.on=true;try{side.setPointerCapture(e.pointerId)}catch(x){}side.classList.add("still")}
      s.dx=Math.min(0,dx);side.style.transform=`translateX(${s.dx}px)`;scrim.style.opacity=1+s.dx/side.offsetWidth});
    side.addEventListener("pointerup",end);side.addEventListener("pointercancel",end);
  }
  wide.addEventListener("change",layout);addEventListener("hashchange",shut);
  addEventListener("keydown",e=>{if(e.key==="Escape"&&isOpen()&&!e.defaultPrevented)shut()});
  // the top bar stays usable: pressing something there puts the list away first
  addEventListener("pointerdown",e=>{if(isOpen()&&!e.target.closest(".ws"))shut()},true);
  return{draw,open,shut,tick,toggle:()=>isOpen()?shut():open(),get pinned(){return pinned()}};
})();

// ---------- the page ----------
// where Run and Submit stand. One listener for all problems: one for each would keep every page that was open in memory
const ONEPANE=matchMedia("(max-width:999px)"),placeRun=()=>{const a=$("#ws-act");if(a)$(ONEPANE.matches?"#solve .wmain":"#solve .wt>.wtabs").appendChild(a)};ONEPANE.addEventListener("change",placeRun);
function openSolve(id){
  const p=PBI[id];if(WS&&WS.id===id){if(WS.ctx!==PCTX||!HIST.move&&!(history.state||{}).tic)WS.order();WS.look();codeFromAfar();return}   // the one that was open last: Back shows it as it was, a link may come from another place. Its code may have gone on in its lesson
  if(WS&&WS.tick)clearInterval(WS.tick);
  // ‹ › follow the lesson and its chapter when you came from the course; the arena's order when you came from the arena.
  const L0=lessonOfProb(id),js=isJS(p),lang=js?"js":"py",NS=Math.min(3,p.T.length);let inCH,nav,idx;
  const order=()=>{const CH=PCTX==="lesson"&&L0?chapterProblems(L0.ch):null;inCH=!!(CH&&CH.some(x=>x.p.id===id));
    if(inCH)nav=CH.map(x=>x.p);else{const list=arenaList();nav=list.some(x=>x.id===id)?list:sortedPB}idx=nav.findIndex(x=>x.id===id)};order();
  const from=WS&&/^solve-/.test(curView||"")?nav.findIndex(x=>x.id===WS.id):-1;let way=from<0?0:idx<from?-1:1;   // from a problem before or after this one: the text comes in from that side
  const count=()=>{const c=chapterProblems(L0.ch);return[c.filter(x=>solved[x.p.id]).length,c.length]};
  // The frame and the chapter's list stay from one problem to the next; what belongs to the problem is made new.
  const s=$("#solve");if(!$(".ws",s))s.innerHTML=`<div class="ws"><div class="wmain"></div></div>`;
  const root=$(".ws",s),main=$(".wmain",root);root.classList.remove("max");
  const tab=(t,n,ic="")=>`<button type="button" role="tab" id="wt-${t}" data-t="${t}">${ic}<span>${n}</span></button>`;
  const bar=()=>{const prev=nav[idx-1],next=nav[idx+1];return`${inCH?`<button type="button" class="wb" id="ws-sidebtn" aria-controls="ws-side" aria-expanded="false" title="Problems in this chapter"><span class="pno">${L0.ch.no}</span><span class="wch">${esc(L0.ch.ch.n)}</span><span class="wct" id="ws-count"></span>${Ic("chevd")}</button>`:`<a class="wb" href="#arena" title="All problems">${Ic("list")}<span>Problems</span></a>`}
    <span class="wnav"><a class="wb" id="ws-prev" ${prev?`href="#solve-${prev.id}"`:'role="link" aria-disabled="true"'} aria-label="Previous problem" title="${prev?esc("Previous: "+prev.t):"This is the first one"}">${Ic("chevl")}</a><a class="wb" id="ws-next" ${next?`href="#solve-${next.id}"`:'role="link" aria-disabled="true"'} aria-label="Next problem" title="${next?esc("Next: "+next.t):"This is the last one"}">${Ic("chev")}</a><button type="button" class="wb" id="ws-rand" aria-label="Random unsolved problem" title="Random unsolved problem">${Ic("shuffle")}</button></span>`};
  main.innerHTML=`<div class="wsbar">${bar()}
    <span class="sp"></span>
    <span class="wtime"><button type="button" class="wb" id="ws-timer" title="Timer">${Ic("clock")}<span id="ws-time">00:00</span></button>
      <div class="wpop" id="ws-tpop" hidden><div class="seg" id="ws-tmode" role="group" aria-label="Timer">${[[0,"Stopwatch"],[15,"15 min"],[25,"25 min"],[45,"45 min"]].map(([v,n])=>`<button type="button" data-v="${v}">${n}</button>`).join("")}</div>
      <div class="row"><button type="button" id="ws-tpause"></button><button type="button" id="ws-treset">${Ic("reset")} Restart</button></div></div></span>
  </div>
  <div class="wmob"><div class="seg" id="ws-mob" role="tablist" aria-label="Part of the page">${[["desc","Problem"],["code","Code"],["res","Tests"]].map(([v,n])=>`<button type="button" role="tab" data-v="${v}"><span>${n}</span></button>`).join("")}</div></div>
  <div class="wsp">
   <section class="wl" aria-label="Problem"><div class="wtabs"><div class="wtl" id="ws-ltabs" role="tablist" aria-label="About this problem">${tab("desc","Description")}${tab("hints","Hints")}${tab("learn","Learn")}${tab("sol","Solution",Ic("lock"))}${tab("subs","Submissions")}${tab("notes","Notes")}</div></div>
    <div class="wbody" id="ws-left" role="tabpanel" tabindex="-1"></div></section>
   <div class="wdiv" data-ax="x" role="separator" aria-orientation="vertical" aria-label="Resize the description" tabindex="0" title="Drag to resize. Double-click to reset."></div>
   <div class="wr">
    <section class="wed" aria-label="Your code"><div class="wtool"><span class="wlang">${js?"JavaScript":"Python 3"}</span><span class="sp"></span>
      <button type="button" class="wb" id="ws-find" aria-label="Find and replace" title="Find and replace (Ctrl+F)">${Ic("search")}</button>
      <button type="button" class="wb" id="ws-copy" aria-label="Copy the code" title="Copy the code">${Ic("copy")}</button>
      <button type="button" class="wb" id="ws-reset" aria-label="Reset to the starter code" title="Reset to the starter code">${Ic("reset")}</button>
      <span class="wtime"><button type="button" class="wb" id="ws-edset" aria-label="Editor settings" title="Editor settings">${Ic("sliders")}</button><div class="wpop" id="ws-edpop" hidden></div></span>
      <button type="button" class="wb" id="ws-full" aria-label="Full-screen editor" title="Full-screen editor">${Ic("expand")}</button></div>
     <div class="edw-host"></div>
     <div class="wstat"><span id="ws-saved">${savedMark()}</span><span class="sp"></span><button type="button" data-keys title="Keyboard shortcuts">${Ic("keys")} Shortcuts</button><span id="ws-pos"></span></div></section>
    <div class="wdiv" data-ax="y" role="separator" aria-orientation="horizontal" aria-label="Resize the tests" tabindex="0" title="Drag to resize. Double-click to reset."></div>
    <section class="wt" aria-label="Tests"><div class="wtabs"><div class="wtl" id="ws-ctabs" role="tablist" aria-label="Tests">${tab("cases","Test cases")}${tab("result","Result")}</div><span class="sp"></span><div class="wact" id="ws-act"><button type="button" class="run" id="ws-run" title="Run the test cases (Ctrl+')">${Ic("play")} Run</button><button type="button" class="stop" id="ws-stop" title="Stop the run (Esc)" hidden>${Ic("stop")} Stop</button><button type="button" class="go" id="ws-sub" title="Check against every test (Ctrl+Shift+')">${Ic("upload")} Submit</button></div></div>
     <div class="wbody" id="ws-con" role="tabpanel"></div><span class="vh" id="ws-say" role="status"></span></section>
   </div></div>`;
  const left=$("#ws-left"),con=$("#ws-con"),bRun=$("#ws-run"),bSub=$("#ws-sub"),bStop=$("#ws-stop"),live=$("#ws-say"),say=t=>{live.textContent=t};
  const drawCount=up=>{if(!inCH)return;const[n,all]=count(),c=$("#ws-count"),t=n+"/"+all;$("#ws-sidebtn").setAttribute("aria-label",`${L0.ch.no} ${L0.ch.ch.n} ${t}: problems in this chapter, ${n} of ${all} solved`);
    if(c.textContent===t)return;c.textContent=t;if(up&&Motion.full())c.animate([{opacity:0,transform:"translateY(9px)"},{opacity:1,transform:"none"}],{duration:420,easing:Motion.EASE})};
  const wireBar=()=>{LIST.draw(root,inCH?L0:null,id);if(inCH){drawCount();$("#ws-sidebtn").addEventListener("click",LIST.toggle)}
    $("#ws-rand").addEventListener("click",()=>{const u=sortedPB.filter(x=>!solved[x.id]&&x.pr<=2),pool=u.length?u:sortedPB;location.hash="solve-"+pool[Math.floor(Math.random()*pool.length)].id})};wireBar();wireSplit(root);
  // phones: one pane at a time, with Run and Submit always at the bottom
  const pane=v=>{root.dataset.pane=v;tabOn($("#ws-mob"),b=>b.dataset.v===v)};pane("desc");
  $("#ws-mob").addEventListener("click",e=>{const b=e.target.closest("button");if(b)pane(b.dataset.v)});
  placeRun();
  [$("#ws-mob"),$("#ws-ltabs"),$("#ws-ctabs"),con].forEach(tabKeys);

  // ---- editor ----
  const start0=starter(p),pos=w=>{$("#ws-pos").textContent=`Ln ${w.line}, Col ${w.col}`};let savedT=0;
  const ed=mkEditor($(".edw-host",main),{code:store.get("code:"+id,start0),lang,key:id,fixedHeight:true,onRun:()=>doRun(false),onSubmit:()=>doRun(true),onCursor:pos,
    onEdit:()=>{const x=$("#ws-saved");if(!x)return;bSub.classList.add("go");x.classList.add("busy");clearTimeout(savedT);savedT=setTimeout(()=>{x.innerHTML=savedMark();x.classList.remove("busy")},500)}});
  WS={id,ed,code0:ed.get(),t0:Date.now(),acc:0,paused:false,last:null,limit:(+SET.tmode||0)*60,nav,pane};pos(ed.where());
  $("#ws-find").addEventListener("click",()=>ed.find());
  $("#ws-copy").addEventListener("click",e=>{const b=e.currentTarget;(navigator.clipboard?navigator.clipboard.writeText(ed.get()):Promise.reject()).then(()=>{b.innerHTML=Ic("check");speak("Copied.");setTimeout(()=>{b.innerHTML=Ic("copy")},1200)},()=>toast("Couldn't copy: your browser blocked it."))});
  $("#ws-reset").addEventListener("click",()=>{if(ed.get()===start0||!SET.confirmReset||confirm("Reset to the starter code? Your code here will be replaced."))ed.set(start0)});
  const full=on=>{root.classList.toggle("max",on);const b=$("#ws-full");b.innerHTML=Ic(on?"shrink":"expand");b.title=on?"Leave full screen (Esc)":"Full-screen editor";b.setAttribute("aria-label",b.title)};
  $("#ws-full").addEventListener("click",()=>{full(!root.classList.contains("max"));ed.focus()});
  $(".wed",main).addEventListener("keydown",e=>{if(e.key==="Escape"&&root.classList.contains("max")&&!e.defaultPrevented&&!$(".cm-tooltip-autocomplete,.cm-search",main)){full(false)}});
  const eset=()=>{const sz=["s","m","l","xl"].filter(k=>FS[k]),row=(k,n,o)=>`<div class="row"><span>${n}</span><div class="seg" role="group" aria-label="${n}" data-k="${k}">${o.map(([v,l])=>`<button type="button" data-v='${JSON.stringify(v)}'>${l}</button>`).join("")}</div></div>`;
    $("#ws-edpop").innerHTML=row("fs","Text size",sz.map(k=>[k,k.toUpperCase()]))+row("edTheme","Colours",[["dark","Dark"],["light","Light"]])+row("suggest","Suggestions",[[true,"On"],[false,"Off"]])+row("wrap","Wrap lines",[[true,"On"],[false,"Off"]])+row("ln","Line numbers",[[true,"On"],[false,"Off"]])};
  const emark=()=>$$("#ws-edpop button[data-v]").forEach(b=>{const y=JSON.stringify(SET[b.closest("[data-k]").dataset.k])===b.dataset.v;b.classList.toggle("on",y);b.setAttribute("aria-pressed",y)});
  eset();emark();popMenu($("#ws-edset"),$("#ws-edpop"));
  $("#ws-edpop").addEventListener("click",e=>{const b=e.target.closest("button[data-v]");if(!b)return;SET[b.closest("[data-k]").dataset.k]=JSON.parse(b.dataset.v);saveSettings();emark()});

  // ---- timer ----
  const tm=$("#ws-timer"),tt=$("#ws-time"),tp=$("#ws-tpause"),tsel=$("#ws-tmode"),el=()=>WS.acc+(WS.paused?0:Date.now()-WS.t0);
  const drawT=()=>{const e=el()/1000,l=WS.limit-e;tt.textContent=WS.limit?(l<=-1?"-":"")+fmtT(l<0?-l:Math.ceil(l)):fmtT(e);tm.classList.toggle("over",!!WS.limit&&l<0);tm.classList.toggle("paused",WS.paused)};
  const drawTB=()=>{drawT();tp.innerHTML=WS.paused?Ic("play")+" Resume":Ic("pause")+" Pause";$$("button",tsel).forEach(b=>{const y=+b.dataset.v*60===WS.limit;b.classList.toggle("on",y);b.setAttribute("aria-pressed",y)})};
  WS.tick=setInterval(drawT,500);drawTB();popMenu(tm,$("#ws-tpop"));
  tp.addEventListener("click",()=>{if(WS.paused){WS.t0=Date.now();WS.paused=false}else{WS.acc+=Date.now()-WS.t0;WS.paused=true}drawTB()});
  const restart=()=>{WS.acc=0;WS.t0=Date.now();drawTB()};$("#ws-treset").addEventListener("click",restart);
  WS.setLimit=m=>{WS.limit=m*60;restart()};
  tsel.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;SET.tmode=+b.dataset.v;store.set("settings",SET);WS.setLimit(SET.tmode)});

  // ---- left: the problem and everything about it ----
  let HS=hintsOf(p),SL=[],hintN=SET.hints==="open"?3:0,hintW=0,noteT=0;   // hintW: 1 while the file with the hints is on its way, 2 when it can't be fetched
  // One quiet line of facts under the title, in two groups: the problem itself, and the lessons it belongs to. In a narrow pane
  // the second group goes to a line of its own, so no single word is left over.
  const facts=()=>`<div class="wchips"><span><span class="df ${p.d}">${DFN[p.d]}</span>${solved[id]?`<span class="ok"><i class="pip s2"></i>Solved</span>`:""}${KIND[p.kind]?`<span>${KIND[p.kind][0]}${KIND[p.kind][1]}</span>`:""}${p.lc?`<a href="https://leetcode.com/problems/${p.lc}/" target="_blank" rel="noopener">LeetCode${Ic("ext")}</a>`:""}</span>${L0?`<span><a href="#c-${L0.c.id}" title="The lesson this problem belongs to">${L0.num} ${esc(L0.c.n)}</a>${alsoHTML(ALSOOF[id],true)}</span>`:""}</div>`;
  const L={
    desc:()=>`<h1 class="ptitle">${oneWord(esc(p.t))}</h1>${facts()}${resolve[id]&&resolve[id].due<=Date.now()?`<div class="wnote">${Ic("repeat")}<span><b>Review.</b> You solved this before. Solve it again from a blank editor to make it stick.</span><button type="button" id="ws-blank">Start from blank</button></div>`:""}
      <div class="wprob">${p.kind&&KTIP[p.kind]?`<p class="wkind">${KTIP[p.kind]}</p>`:""}${descHTML(p)}</div>${exampleHTML(p)}${consHTML(p)}${givenHTML(p)}${helpersHTML(p)}${p.pre==="ll"?`<p class="small"><code>ListNode</code>, <code>build</code> and <code>to_list</code> are already defined.</p>`:p.pre==="tree"?`<p class="small"><code>TreeNode</code>, <code>build_tree</code> and <code>tree_to_list</code> are already defined.</p>`:""}`,
    hints:()=>`<h2>Hints</h2><p class="small">Three steps towards the idea, never the answer. Take one, try again, then come back.</p>`+(hintW===1?`<p class="small wwait" role="status">${Lgo("busy",22)} Loading the hints…</p>`:(hintW?`<p class="small">The hints written for this problem couldn't be loaded. These come from its lesson. <button type="button" class="btn" id="ws-again">Try again</button></p>`:"")+`<div class="hcards">`+HS.map(([t,h],i)=>i<hintN?`<div class="hintc"><span class="hn">${i+1}</span><div><b>${t}</b><div class="hb">${h}</div></div></div>`:`<button type="button" class="hintb" ${i===hintN?'id="ws-hint"':"disabled"}><span class="hn">${i+1}</span><span>${t}</span>${i===hintN?`<span class="ho">Open${Ic("chevd")}</span>`:Ic("lock")}</button>`).join("")+`</div>`+(hintN>=HS.length?`<p class="small">That's every hint. Run your code and read the first failing case: it shows exactly where the code and your thinking differ.</p>`:"")),
    learn:()=>{const c=L0&&L0.c,v=probVid(p),keys=c&&(c.keys||[]).length?c.keys:TP[p.tp]&&TP[p.tp].ideas||[];
      return`<h2>${c?esc(c.n):esc(TP[p.tp]?TP[p.tp].n:"The idea")}</h2>${keys.length?`<ul class="wkeys">${keys.slice(0,5).map(k=>`<li>${k}</li>`).join("")}</ul>`:""}
      ${c?`<p><a class="btn" href="#c-${c.id}">${Ic("lesson")} Open lesson ${L0.num}</a></p>`:TP[p.tp]?`<p><a class="btn" href="#t-${p.tp}">${Ic("lesson")} Open ${esc(TP[p.tp].n)}</a></p>`:""}${v}
      <div class="call say"><b>In an interview, say it out loud:</b> repeat the problem, ask about edge cases, give the simple way and its Big-O, then the better idea.</div>`},
    subs:()=>{const l=SL=KEEP.subs(id);return`<h2>Submissions</h2>`+(l.length?`<p class="small">Every time you press Submit. The last 20 are kept.</p><div class="wsubs">${l.map((x,i)=>`<details><summary><span class="vmark ${x.ok?"ok":/Time/.test(x.v)?"warn":"bad"}">${Ic(x.ok?"check":/Time/.test(x.v)?"clock":"close")}</span><b>${esc(x.v)}</b><span class="small">${x.n?`${+x.k} of ${+x.n} tests`:""}</span><span class="small">${ago(x.t)}</span>${Ic("chevd")}</summary><div class="wsub">${x.ms!=null?`<p class="small">Took ${inTime(+x.ms)}</p>`:""}<pre class="solcode" data-i="${i}"></pre><button type="button" class="wload" data-i="${i}">${Ic("reply")} Put this code in the editor</button></div></details>`).join("")}</div>`:`<p class="wempty">Nothing here yet. Every time you press Submit, the result and your code are kept here, so you can go back to an earlier try.</p>`)},
    notes:()=>`<h2>Notes</h2><p class="small">What was the trick? What did you miss? <span id="ws-nst">It saves by itself, on this device.</span></p><textarea class="wnotes" id="ws-notes" maxlength="6000" placeholder="In your own words" aria-label="Your notes on this problem"></textarea>`
  };
  // Only the description shows the title. On the other tabs it is there for a screen reader, which goes from heading to heading
  const titled=()=>{if(!$("h1",left))left.insertAdjacentHTML("afterbegin",`<h1 class="vh">${esc(p.t)}</h1>`)};
  const drawLeft=t=>{
    tabOn($("#ws-ltabs"),b=>b.dataset.t===t);left.setAttribute("aria-labelledby","wt-"+t);
    left.dataset.t=t;left.scrollTop=0;if(t==="sol")drawSol(left,p);else left.innerHTML=L[t]();titled();wideKeys(left);
    if(t==="notes"){const x=$("#ws-notes"),say=v=>{const n=$("#ws-nst");if(n)n.textContent=v},put=()=>{if(x.value===x._was)return;KEEP.setNote(id,x._was=x.value);drawMarks()};   // _was: the text as it is stored. Only what was typed here is saved, never an old text over a newer one from another device
      x.value=x._was=KEEP.note(id);x.addEventListener("input",()=>{put();say("Saving…");clearTimeout(noteT);noteT=setTimeout(()=>say(store.kept()?"Saved.":"Kept only until you close the page."),350)})}   // each letter at once, like the code: who closes the tab right after the last one keeps it
    if(t==="subs")$$(".wsubs details",left).forEach(d=>d.addEventListener("toggle",()=>{const q=$("pre",d);if(d.open&&!q.firstChild)codeBlock(q,SL[+q.dataset.i].c,lang)}));
    if(t==="learn"&&typeof refreshVids==="function")mountShown(s);
  };
  const getHints=()=>{hintW=1;fetchContent(`content/hints/${HINTF[L0.c.id]}.js`).then(()=>{hintW=0},()=>{hintW=2}).then(()=>{HS=hintsOf(p);if(left.dataset.t==="hints"){left.innerHTML=L.hints();titled()}})};
  if(!hzOf(p).length&&L0&&HINTF[L0.c.id])getHints();
  // what the tabs say about themselves: a lock or a tick on the solution, how often you submitted, a dot when there is a note
  const drawMarks=()=>{if(WS.id!==id)return;const q=t=>$(`#ws-ltabs [data-t="${t}"]`),b=q("sol"),k=solved[id]?"done":"lock",n=KEEP.subs(id).length;if(!b)return;
    if(b.dataset.ic!==k){b.dataset.ic=k;b.firstChild.outerHTML=Ic(k)}
    q("subs").innerHTML=`<span>Submissions</span>${n?`<span class="tn">${n}</span>`:""}`;const nt=q("notes"),own=!!KEEP.note(id).trim();nt.classList.toggle("has",own);if(own)nt.setAttribute("aria-label","Notes, you wrote one");else nt.removeAttribute("aria-label")};
  $("#ws-ltabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const was=left.dataset.t;drawLeft(b.dataset.t);if(was!==b.dataset.t&&Motion.some())left.animate([{opacity:0},{opacity:1}],{duration:180,easing:"ease-out"})});
  // the next hint unfolds where its card was, and what is under it moves down
  const nextHint=()=>{const y=left.scrollTop,k=hintN++,was=[...$(".hcards",left).children].map(e=>e.getBoundingClientRect());drawLeft("hints");left.scrollTop=y;const now=[...$(".hcards",left).children],c=now[k],h=c.offsetHeight-was[k].height;
    if(Motion.full()&&h>0){const o={duration:380,easing:Motion.EASE};c.animate([{clipPath:`inset(0 0 ${h}px 0 round 14px)`},{clipPath:"inset(0 0 0 0 round 14px)"}],o);$(".hb",c).animate([{opacity:0,transform:"translate(-4px,-10px)"},{opacity:1,transform:"none"}],o);
      now.slice(k+1).forEach((e,i)=>e.animate([{transform:`translateY(${was[k+1+i].top-e.getBoundingClientRect().top}px)`},{transform:"none"}],o))}
    landOn(c);const d=c.getBoundingClientRect().bottom+12-left.getBoundingClientRect().bottom;if(d>0)left.scrollBy({top:Math.min(d,c.getBoundingClientRect().top-left.getBoundingClientRect().top-12),behavior:Motion.full()?"smooth":"auto"})};
  left.addEventListener("click",e=>{
    if(e.target.id==="ws-blank"){ed.set(starter(p));e.target.disabled=true;e.target.textContent="Editor cleared"}
    if(e.target.id==="ws-again"){getHints();left.innerHTML=L.hints();titled();landOn(left)}
    if(e.target.closest("#ws-hint"))nextHint();
    const l=e.target.closest(".wload");if(l&&(!SET.confirmReset||ed.get()===start0||confirm("Replace the code in the editor with this earlier version?"))){ed.set(SL[+l.dataset.i].c);pane("code");toast("Your earlier code is back in the editor.")}});
  WS.setHints=()=>{hintN=SET.hints==="open"?3:0;if(left.dataset.t==="hints"){left.innerHTML=L.hints();titled()}};   // the setting was changed while the problem is open
  drawLeft("desc");drawMarks();
  // opened again from the arena or from its lesson: only the way through the problems is new, the timer, the result and undo stay
  WS.ctx=PCTX;WS.order=()=>{const N=nav,C=inCH;WS.ctx=PCTX;order();if(C===inCH&&N.length===nav.length&&N.every((x,i)=>x===nav[i]))return;
    const B=$(".wsbar",main);while(!B.firstElementChild.matches(".sp"))B.firstElementChild.remove();B.insertAdjacentHTML("afterbegin",bar());WS.nav=nav;wireBar()};
  // you come back, or a sync did: it may have been solved in its lesson or on another device meanwhile, and have a new note or test case
  WS.look=()=>{const f=$(".wchips",left),n=$("#ws-notes",left),m=KEEP.cases(id);if(f)f.outerHTML=facts();const again=$(".wnote",left);if(again&&!(resolve[id]&&resolve[id].due<=Date.now()))again.remove();if(left.dataset.t==="sol"&&solved[id]&&!$(".solcode",left))drawLeft("sol");if(n&&n.value===n._was)n.value=n._was=KEEP.note(id);if(left.dataset.t==="subs"&&JSON.stringify(KEEP.subs(id))!==JSON.stringify(SL))drawLeft("subs");$("#ws-saved",main).innerHTML=savedMark();drawMarks();drawCount();LIST.tick();
    if(JSON.stringify(m)!==JSON.stringify(mine)){mine=m;cur=Math.min(cur,NS+m.length-1);if($("#ws-case",con)){const k=con.contains(document.activeElement);drawCases();if(k)$(".wcases .on",con).focus()}}};

  // ---- tests: the samples, and your own ----
  let mine=KEEP.cases(id),cur=0;const P=paramsOf(p),noIn=p.T.every(t=>/^\w+\(\)$/.test(t[0])),   // nothing to put in: every case would be the same one
    byName=!!(P&&P.names.length&&!P.names.some(n=>n.star)&&namedArgs(p,p.T[0][0]));
  // your own case as a call: by name when an optional input is left out
  const callOf=c=>{if(c.call!=null)return c.call;const f=P.names.map((n,i)=>[n.n,(c.a[i]||"").trim()]),k=f.findIndex(x=>!x[1]),gap=k>=0&&f.slice(k).some(x=>x[1]);return P.fn+"("+f.filter(x=>x[1]).map(([n,v],i)=>gap&&i>=k?n+"="+v:v).join(", ")+")"};
  const ctab=t=>{tabOn($("#ws-ctabs"),b=>b.dataset.t===t);con.setAttribute("aria-labelledby","wt-"+t);con.classList.remove("old")};
  const drawCases=()=>{
    ctab("cases");const n=NS+mine.length;if(cur>=n)cur=n-1;
    con.innerHTML=`<div class="wcases"><div class="seg" role="tablist" aria-label="Test cases">${Array.from({length:n},(_,i)=>`<button type="button" role="tab" data-c="${i}">${i<NS?`Case ${i+1}`:`Yours ${i-NS+1}`}</button>`).join("")}</div>${mine.length<8&&!noIn?`<button type="button" class="wadd" id="ws-addcase" title="Add your own test case">${Ic("plus")} Add a case</button>`:""}</div><div id="ws-case" role="tabpanel" aria-label="The chosen test case"></div>`;showCase(cur)};
  const showCase=i=>{
    cur=i;tabOn($(".wcases",con),b=>+b.dataset.c===i);const box=$("#ws-case"),own=i>=NS?mine[i-NS]:null,t=own?null:p.T[i],q=t&&sqlCase(p,t),rows=t&&!q&&stepsOf(p,t);
    box.innerHTML=own?`<div class="wins">${own.call!=null?`<label><span>Call</span><textarea rows="2" data-k="call" maxlength="20000" spellcheck="false" autocapitalize="off">${esc(own.call)}</textarea></label>`:P.names.map((x,i)=>`<label><span class="v">${nameHTML(x.n)}${x.opt?` <small>optional</small>`:""}</span><textarea rows="1" data-k="${i}" maxlength="20000" spellcheck="false" autocapitalize="off">${esc(own.a[i]||"")}</textarea></label>`).join("")}</div><div class="row"><p class="small">Write values as Python would: <code>[1, 2]</code>, <code>"abc"</code>. Run works out the right answer for you.</p><button type="button" class="wdel" id="ws-delcase">${Ic("trash")} Remove</button></div>`
      :q?sqlHTML(q)
      :rows?stepsHTML(rows)
      :`<div class="wins">${(x=>(x.args||[["Call",x.call]]).concat(x.where))(inputsOf(p,t[0])).map(([k,v])=>k==="Call"?rowHTML(k,esc(v)):rowHTML(nameHTML(k),esc(v),"","v")).join("")}${rowHTML("Expected",p.kind==="trace"?`<i class="mut">You'll see it when you run your answer.</i>`:esc(t[1]),"","out")}</div>`;
    $$("textarea",box).forEach(x=>{const fit=()=>{x.style.height="auto";x.style.height=Math.min(160,x.scrollHeight+2)+"px"};fit();x.addEventListener("input",()=>{fit();const c=mine[cur-NS];if(x.dataset.k==="call")c.call=x.value;else c.a[+x.dataset.k]=x.value;KEEP.setCases(id,mine)});x.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();doRun(false)}})})};
  const drawResult=()=>{ctab("result");con.innerHTML=WS.last||`<p class="wempty"><b>Run</b> tries the test cases, yours included. <b>Submit</b> checks every test.</p>`;wireCases(con);if(waits)waits.again()};
  WS.got=h=>{WS.last=h;if(onRes()||!con.contains(document.activeElement))drawResult()};let waits=null;const onRes=()=>$("#wt-result").classList.contains("on");   // the wait of a run that is going on; is the result looked at, or the test cases?
  $("#ws-ctabs").addEventListener("click",e=>{const b=e.target.closest("button");if(b)b.dataset.t==="cases"?drawCases():drawResult()});
  con.addEventListener("click",e=>{
    const to=e.target.closest(".ws-showsol")?"sol":e.target.closest(".ws-hint")?"hints":e.target.closest(".ws-learn")?"learn":"";
    if(to){drawLeft(to);pane("desc");return}
    if(e.target.closest("#ws-addcase")){const t=p.T[Math.min(cur,NS-1)],a=byName&&namedArgs(p,cur>=NS&&mine[cur-NS].call==null?callOf(mine[cur-NS]):t[0]);
      mine.push(a?{a:P.names.map(n=>(a.find(x=>x[0]===n.n)||[])[1]||"")}:{call:cur>=NS?callOf(mine[cur-NS]):t[0]});cur=NS+mine.length-1;KEEP.setCases(id,mine);drawCases();const x=$("textarea",con);if(x){x.focus();x.select()}return}
    if(e.target.closest("#ws-delcase")){mine.splice(cur-NS,1);KEEP.setCases(id,mine);cur=Math.max(0,cur-1);drawCases();$(".wcases .on",con).focus();return}
    const b=e.target.closest(".wcases [data-c]");if(b)showCase(+b.dataset.c)});
  drawCases();

  // ---- run and submit ----
  let ran=0;
  // how the last run went, as a small mark on the Result tab (on a phone, on Tests)
  const drawMark=k=>[$('#ws-ctabs [data-t="result"]'),$('#ws-mob [data-v="res"]')].forEach(b=>{b.dataset.r=k});
  async function doRun(all){
    if(running(con))return;
    if(root.classList.contains("max"))full(false);   // the answer stands under the editor
    const code=ed.get(),ws=WS;let tests=all?p.T:p.T.slice(0,NS);
    const back=busyBtns(bRun,bStop,[bSub]),typing=con.contains(document.activeElement);ctab("result");if(typing)$("#wt-result").focus();pane("res");drawMark("");say("");   // emptied, so that the same result is said again
    const n=tests.length+(all?0:mine.length),wait=waits=waitIn(con,"Running",`${n} ${all?"test":"test case"}${n===1?"":"s"}`,say,undefined,onRes);
    const job=(src,tests)=>js?runJS({src,tests,setup:p.setup||"",norm:p.norm||""}):runPy({src,tests,norm:p.norm||"",setup:p.setup||"",pre:preOf(p),strict:strictOf(p)},ready=>{if(ready)ran=performance.now();wait.status(ready)});   // the time shown starts when the code does, not while Python loads
    let html,kind="",said="",accepted=false,entry=null,wrong=[];
    try{
      if(!all&&mine.length&&p.sol){   // the reference solution says what the right answer is for your own cases
        const calls=mine.map(callOf),ref=[];
        for(const c of calls){let t;try{const r=await job(p.sol,[[c,js?"null":"None"]]);t=r.err?{err:r.err}:r.tests[0]}catch(e){if(tooDeep(e))t={err:{msg:"it goes too deep for recursion"}};else if(e instanceof HardTimeout)t={err:{type:"TLE"}};else throw e}ref.push(t)}
        calls.forEach((c,i)=>{const t=ref[i];if(!t||t.err)wrong.push([i,!t||!t.err?"it couldn't be read":t.err.type==="TLE"?"it takes too long":t.err.msg]);else tests=tests.concat([/^<.*>$|<[\w.]+ object at|\bdatetime\./.test(t.got)?[`repr(${c})`,JSON.stringify(t.got),"yours "+(i+1),c]:[c,t.got,"yours "+(i+1)]])});
      }
      ran=performance.now();const r=await job(code,tests),ms=Math.round(performance.now()-ran);
      if(r.tests)r.tests.forEach((t,i)=>{if(!tests[i]||!tests[i][3])return;t.call=tests[i][3];for(const k of["got","exp"])if(t[k])t[k]=pyLit(t[k])??t[k]});   // compared as text, shown as what it is
      const v=VERD(r,tests.length,all),k=r.err?0:r.tests.filter(t=>t.ok).length;kind=vkind(v);said=v+(r.err?"":`. ${k} of ${tests.length} passed.`);
      // top: what to do next, straight under the verdict (not below the cases, where it had to be scrolled to). tail: what to take away.
      let top="",tail="";
      if(all)entry={t:Date.now(),ok:!r.err&&k===p.T.length,v,k,n:p.T.length,ms,c:code};
      if(all&&!r.err&&r.tests.length===p.T.length&&r.tests.every(t=>t.ok)){if(!solved[id]){solved[id]=true;store.set("solved",solved);logActivity("s");drawHeader()}
        const rs=resolveAfterAC(p);if(rs)tail+=`<div class="call tip">${rs}</div>`;
        accepted=true;ws.miss=0;const tr=trapOf(p),nx=SET.afterAC==="next"?nextUnsolved(id):null;
        // From a lesson, the one thing to do next is the lesson's own next step: another of its problems, or back to it
        // for the questions once its practice is done. From the arena, it is the next problem.
        const inL=PCTX==="lesson"&&L0,ls=inL&&typeof nextStep==="function"?nextStep(L0.c):null,same=nx&&inL&&lessonOfProb(nx.id)&&lessonOfProb(nx.id).c===L0.c,lead=!nx||(inL&&!same);
        const nxt=nx?`<a class="btn${lead?"":" go"}" href="#solve-${nx.id}">${lead?"Another problem":"Next"}: ${esc(shortT(nx))} ${Ic("fwd")}</a>`:"",back=L0?`<a class="btn${lead?" go":""}" href="#c-${L0.c.id}/practice">Back to lesson ${L0.num}${lead&&ls&&ls.to?": "+esc(ls.t):""}${lead?" "+Ic("fwd"):""}</a>`:"";
        top=`<div class="wdone">${lead?back+nxt:nxt+back}<button type="button" class="ws-showsol">Compare with the reference solution</button></div>`;
        if(p.why)tail+=`<div class="call tip"><b>Why it works:</b> ${p.why}</div>`;if(tr)tail+=`<div class="call tip"><b>Watch out next time:</b> ${tr}</div>`}
      else if(kind!=="ok"){ws.miss=(ws.miss||0)+1;   // two misses in a row: say where help is, without giving the answer away. A run that passes isn't one, and a slip in the syntax has its own line of help
        if(ws.miss>=2&&v!=="Syntax Error"&&((p.h||[]).length||L0))top=`<div class="wnudge">${Ic("idea")}<span>Stuck? That's part of it.${(p.h||[]).length?` <button type="button" class="ws-hint">Open a hint</button>`:""}${L0?` ${(p.h||[]).length?"or ":""}<button type="button" class="ws-learn">look at the lesson's idea again</button>`:""}.${solved[id]?"":" The solution opens when your code passes."}</span></div>`}
      html=resultHTML(r,all,ms,tests.length,p,wrong.length?0:cur,top+wrong.map(([i,m])=>`<div class="wnudge">${Ic("info")}<span><b>Your case ${i+1} was skipped.</b> The reference solution can't run this input: ${esc(m.replace(/\s*\(line \d+\)$/,""))}</span></div>`).join(""))+tail;
    }catch(e){const deep=tooDeep(e);if(all&&(deep||e instanceof HardTimeout))entry={t:Date.now(),ok:false,v:deep?"Runtime Error":"Time Limit Exceeded",n:0,ms:deep?Math.round(performance.now()-ran):js?JS_MS:PY_HARD_MS,c:code};html=runFail(e);kind=e instanceof Stopped?"":e instanceof HardTimeout?"warn":"bad";said=e instanceof Stopped?"Stopped":""}
    finally{waits=null;wait.end();back()}
    if(entry)KEEP.addSub(id,entry);
    if(accepted&&!/^solve-/.test(curView))refreshView();   // you are on its lesson or in the arena by now: it is ticked there at once
    const keep=html.replace("lgo join","lgo");   // the joining is for this moment, not for each look at the result later
    if(WS!==ws){if(WS){if(WS.id===id){WS.got(keep);drawMark(kind)}if(entry)WS.look()}return}   // you went on meanwhile, or on and back: that page was drawn anew
    WS.last=keep;
    if(onRes()){con.innerHTML=html;con.scrollTop=0;wireCases(con,true)}   // gone to the test cases meanwhile: they stay, one may be being typed. The mark on Result says that it is there
    say(said||Object.assign(document.createElement("p"),{innerHTML:html.replace(/></g,"> <")}).textContent.replace(/\s+/g," ").trim().slice(0,160));drawMark(kind);if(entry)drawMarks();
    if(entry&&left.dataset.t==="subs")drawLeft("subs");
    if(accepted){bSub.classList.remove("go");   // what leads now is the next step; with the first change to the code it is Submit again
      const f=$(".wchips",left),n=$(".wnote",left);if(f)f.outerHTML=facts();if(n)n.remove();
      if(left.dataset.t==="sol")drawLeft("sol");LIST.tick();drawCount(true);if(onRes())cheer(con)}
  }
  bRun.addEventListener("click",()=>doRun(false));bSub.addEventListener("click",()=>doRun(true));bStop.addEventListener("click",stopActive);
  // How the page arrives (Motion.enter): from somewhere else its parts rise one after the other; from the problem before or after, the
  // frame stays and only the text comes in, from the side you went to.
  s._enter=()=>{if(way){left.animate([{opacity:0,transform:`translateX(${20*way}px)`},{opacity:1,transform:"none"}],{duration:320,easing:Motion.EASE});way=0;return}
    [...left.children].slice(0,7).forEach((e,i)=>Motion.rise(e,i));[$(".wed",main),$(".wt",main)].forEach((e,i)=>e.offsetHeight&&Motion.rise(e,2+i*2,.8))};
}

// ---------- results ----------
// One layout for whatever a run says, and for the waiting before it: a sign, the verdict, a line of facts. They stay in their
// places, so nothing jumps when the answer comes.
const verdHTML=(kind,sign,v,sub="")=>`<div class="wverd">${/^</.test(sign)?sign:`<span class="vmark ${kind}">${Ic(sign)}</span>`}<div><div class="verdict ${kind}">${v}</div>${sub?`<p class="small">${sub}</p>`:""}</div></div>`;
const vkind=v=>/Accepted|passed/.test(v)?"ok":/Time/.test(v)?"warn":"bad";
function VERD(r,n,all){
  if(r.err)return r.err.type==="TLE"?"Time Limit Exceeded":/SyntaxError|IndentationError|TabError/.test(r.err.type)?"Syntax Error":"Runtime Error";
  if(r.tests.some(t=>t.err&&t.err.type==="TLE"))return"Time Limit Exceeded";if(r.tests.some(t=>t.err))return"Runtime Error";
  return r.tests.filter(t=>t.ok).length===n?all?"Accepted":"All cases passed":"Wrong Answer";
}
const nameHTML=n=>esc(n).replace(/_/g,"_<wbr>")+`<span class="nb"> =</span>`;   // a long name breaks after "_", and its "=" is never left alone
const rowHTML=(n,v,c="",k="")=>`<div${k==="out"?' class="out"':""}><span${k==="v"?' class="v"':""}>${n}</span><pre${c?` class="${c}"`:""}>${v}</pre></div>`,printedHTML=(x,n="Printed")=>x?`<div class="wins">${rowHTML(n,esc(x))}</div>`:"";
function resultHTML(r,all,ms,n,p,cur=0,top=""){
  const v=VERD(r,n,all),k=vkind(v),head=x=>verdHTML(k,v==="Accepted"?Lgo("join",44):k==="ok"?"check":k==="warn"?"clock":r.err||r.tests.some(t=>t.err)?"warn":"close",v,x);
  if(r.err)return head("")+top+errHTML(r.err)+printedHTML(r.out);
  const ts=r.tests,pass=ts.filter(t=>t.ok).length,bad1=ts.findIndex(t=>!t.ok),first=bad1>=0?bad1:ts[cur]?cur:0,many=ts.length>(innerWidth<601?3:5);   // the first failing case, else the one you were on. Many: only their numbers, so that they fit in a line
  let h=head(`${pass} of ${n} passed · ${inTime(ms)}${ts.length<n?` · stopped at case ${ts.length}`:""}${!all&&pass===n?" · Submit checks every test":""}`)+top;
  h+=`<div class="wcases cases${many?" many":""}" style="--st:${Math.min(70,Math.round(260/ts.length))}ms"><div class="seg" role="group" aria-label="Results by case">${ts.map((t,i)=>{const own=/^yours \d/.test(t.label||""),nm=own?"Yours"+t.label.slice(5):"Case "+(i+1);return`<button type="button" data-case="${i}" style="--i:${i}" aria-pressed="${i===first}" aria-label="${nm}: ${t.ok?"passed":"failed"}" class="${t.ok?"ok":"bad"}${i===first?" on":""}">${Ic(t.ok?"check":"close")}<span>${own||!many?nm:i+1}</span></button>`}).join("")}</div></div>`;
  return h+ts.map((t,i)=>`<div class="casebox" data-cbox="${i}" ${i===first?"":"hidden"}>${caseHTML(t,p)}</div>`).join("")+printedHTML(r.out,"Printed before the tests");
}
// marks the part of a wrong answer that differs from the right one
function diffHTML(got,exp){
  got=String(got);exp=String(exp);let a=0;while(a<got.length&&a<exp.length&&got[a]===exp[a])a++;
  let b=0;while(b<got.length-a&&b<exp.length-a&&got[got.length-1-b]===exp[exp.length-1-b])b++;
  if(a+b<2||a+b<Math.min(got.length,exp.length)/4)return[esc(got),esc(exp)];   // nearly everything differs: marking it all says nothing
  const cut=(x,y)=>esc(x.slice(0,a))+(x.length-b>a?`<mark>${esc(x.slice(a,x.length-b))}</mark>`:"")+esc(x.slice(x.length-b));
  return[cut(got),cut(exp)];
}
// the checker's own rules for two values as text: tiny rounding differences and tuple or list don't matter
const alike=x=>/['"]/.test(x)?x:String(x).replace(/\d+\.\d+(e[-+]?\d+)?/g,n=>String(+(+n).toFixed(6))).replace(/\(/g,"[").replace(/,?\)/g,"]");
const short=x=>x&&x.length>2e4?x.slice(0,2e4)+" … and "+nf(x.length-2e4)+" more characters":x;   // a list with a million numbers would stop the page for a minute
function caseHTML(t,p){
  t=Object.assign({},t,{call:short(t.call),exp:short(t.exp),got:short(t.got),err:t.err&&Object.assign({},t.err,{msg:short(t.err.msg)})});
  const x=p&&inputsOf(p,t.call),a=x&&x.args&&x.args.concat(x.where),named=l=>l.map(([k,v])=>rowHTML(nameHTML(k),esc(v),"","v")).join("");
  // an SQL query: your rows beside the right ones
  const q=p&&!t.err&&sqlCase(p,[t.call,t.exp]),mineRows=q&&pyLit(t.got);
  if(Array.isArray(mineRows)&&mineRows.every(Array.isArray))return`<div class="sqx sqcmp"><figure class="${t.ok?"ok":"no"}"><figcaption>Your rows</figcaption>${gridHTML(mineRows.length&&q.head&&q.head.length!==mineRows[0].length?null:q.head,mineRows)}</figure><figure><figcaption>Expected</figcaption>${gridHTML(q.head,q.out)}</figure></div>`+sqlHTML(q,true)+printedHTML(t.out);
  // a case with several steps: each one with your result, and the right one where they differ
  const st=!t.err&&stepsGot(p,t.call,t.exp,t.got),same=(e,g)=>t.ok||e===g||alike(e)===alike(g);
  if(st)return`<div class="exs">${st.map(([c,e,g])=>e==null?`<div class="pre"><code>${esc(c)}</code></div>`:`<div class="${same(e,g)?"":"no"}"><code>${esc(c)}</code><span class="exo"><span class="arrow" aria-hidden="true">${Ic(same(e,g)?"check":"close")}</span><code>${esc(g)}</code></span>${same(e,g)?"":`<span class="exo want"><span>expected</span><code>${esc(e)}</code></span>`}</div>`).join("")}</div>`+printedHTML(t.out);
  const pre=stepsOf(p||{},[t.call,t.exp||"None"]);
  let h=`<div class="wins">${pre?`<div><span>Input</span>${stepsHTML(pre.map(x=>[x[0],null]))}</div>`:a&&a.length?named(a):rowHTML("Input",x&&x.args?`<i class="mut">none</i>`:esc(x?x.call:t.call))+(x?named(x.where):"")}`;
  if(t.err){const tle=t.err.type==="TLE";h+=rowHTML(tle?"Stopped":"Error",esc(t.err.msg),tle?"warnv":"badv","out")+(t.exp!=null?rowHTML("Expected",esc(t.exp)):"")+(t.out?rowHTML("Printed",esc(t.out)):"")+`</div>`+errHint(t.err)}
  else{const[g,e]=t.ok?[esc(t.got),esc(t.exp)]:diffHTML(t.got,t.exp);h+=rowHTML("Your output",g,t.ok?"okv":"badv","out")+rowHTML("Expected",e)+(t.out?rowHTML("Printed",esc(t.out)):"")+`</div>`;
    if(!t.ok&&(t.got==="None"||t.got==="undefined"))h+=`<div class="fhint">${Ic("idea")}<span>Your function returned <code>${t.got}</code>. Did you forget <code>return</code>, or <code>print</code> instead of returning?</span></div>`}
  return h;
}
function nextUnsolved(id){const L=WS&&WS.id===id&&WS.nav?WS.nav:arenaList().length?arenaList():sortedPB;const i=L.findIndex(x=>x.id===id);return L.slice(i+1).find(x=>!solved[x.id])||L.find(x=>!solved[x.id]&&x.id!==id)||sortedPB.find(x=>!solved[x.id]&&x.id!==id)}
// where a problem was opened from: the course (its chapter's list and order) or the arena
let PCTX="lesson";
// the cases of a result: pressing one shows it. live: a run has just finished, so they tick off one after the other
function wireCases(con,live){wideKeys(con);const c=$(".cases",con);if(!c)return;if(live)c.classList.add("live");
  c.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("button",c).forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)});$$(".casebox",con).forEach(x=>x.hidden=x.dataset.cbox!==b.dataset.case)})}
// solved: a light buzz, and leaves as soon as the two leaves of the logo have joined
function cheer(box){haptic("success");const l=$(".lgo",box);if(l&&SET.celebrate)setTimeout(()=>{if(l.isConnected)burst(l)},560)}
