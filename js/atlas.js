"use strict";
// Tech Atlas: every domain of tech, from level 0 to expert.
// Domains (DOMS) hold concepts (CONS). Each concept has a plain explanation, a verified
// video, interview questions with follow-ups, and links to practice. Questions feed a
// spaced-repetition drill; everything you do feeds the tracker and the Today plan.
// Loaded before app.js; atlasBoot() runs from app.js once the shared helpers exist.

const LV = [
  ["L0", "Zero", "Never seen it. What is it, in plain words?"],
  ["L1", "Foundations", "You can explain it and use it in simple cases."],
  ["L2", "Interview-ready", "What SDE-1/SDE-2 interviews ask: trade-offs, edge cases, follow-ups."],
  ["L3", "Deep", "How it works inside. Senior interviews and real production work."],
  ["L4", "Expert", "Frontier and specialist knowledge."],
];
const STN = ["New", "Learning", "Confident", "Mastered"];
const STI = ["○", "◔", "◕", "●"];
const DAY = 864e5, IVL = [0, 1, 3, 7, 16, 35, 90]; // days per box

let CI = {}, DI = {}, CBYD = {};
let cst = {}, srs = {}, alog = {}, aiq = {};

function atlasLoad() {
  cst = store.get("cst", {}); srs = store.get("srs", {}); alog = store.get("alog", {}); aiq = store.get("aiq", {});
}
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function logActivity(kind, n = 1) {
  const t = today(); alog[t] = alog[t] || {}; alog[t][kind] = (alog[t][kind] || 0) + n; store.set("alog", alog);
}
function streak() {
  let n = 0; const d = new Date();
  if (!alog[today()]) d.setDate(d.getDate() - 1);
  for (;;) {
    const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    if (!alog[k]) break; n++; d.setDate(d.getDate() - 1);
  }
  return n;
}

// ---------- questions & scores ----------
function conQs(c) {
  const base = (c.q || []).map((q, i) => Object.assign({ k: c.id + "#" + i, c: c.id }, q));
  const extra = (aiq[c.id] || []).map((q, i) => Object.assign({ k: c.id + "#ai" + i, c: c.id, ai: true }, q));
  return base.concat(extra);
}
function qScore(k) { const s = srs[k]; return s ? Math.min(s.b, 4) / 4 : 0; }
function conScore(c) {
  const qs = conQs(c), st = (cst[c.id] || {}).s || 0;
  const manual = [0, .25, .75, 1][st];
  const auto = qs.length ? qs.reduce((a, q) => a + qScore(q.k), 0) / qs.length : 0;
  return Math.max(manual, auto);
}
function conStatus(c) {
  const st = (cst[c.id] || {}).s || 0, sc = conScore(c);
  const seen = conQs(c).some(q => srs[q.k]);
  const auto = sc >= .95 ? 3 : sc >= .7 ? 2 : (seen || sc > 0) ? 1 : 0;
  return Math.max(st, auto);
}
function domScore(d) { const cs = CBYD[d.id] || []; return cs.length ? cs.reduce((a, c) => a + conScore(c), 0) / cs.length : 0; }
function domLevel(d) {
  let lv = -1;
  for (let L = 0; L <= 4; L++) {
    const cs = (CBYD[d.id] || []).filter(c => c.lv === L);
    if (!cs.length) { if (lv === L - 1) lv = L; continue; }
    if (cs.every(c => conStatus(c) >= 2)) lv = L; else break;
  }
  return lv;
}
function dueQs(filter) {
  const now = Date.now(), out = [];
  for (const c of CONS) { if (filter && !filter(c)) continue; for (const q of conQs(c)) { const s = srs[q.k]; if (s && s.due <= now) out.push(q); } }
  return out.sort((a, b) => srs[a.k].due - srs[b.k].due);
}
function rate(k, r) { // r: 0 again, 1 hard, 2 good, 3 easy
  const s = srs[k] || { b: 0, n: 0 }; const now = Date.now();
  if (r === 0) { s.b = 0; s.due = now + 5 * 60e3; }
  else if (r === 1) { s.b = Math.max(1, s.b); s.due = now + Math.max(1, IVL[s.b] / 2) * DAY; }
  else { s.b = Math.min(6, s.b + (r === 3 ? 2 : 1)); s.due = now + IVL[s.b] * DAY; }
  s.n = (s.n || 0) + 1; s.l = r; s.t = now; srs[k] = s; store.set("srs", srs); logActivity("r");
}
const nextIn = (k, r) => { const b = (srs[k] || { b: 0 }).b; if (r === 0) return "5 min"; if (r === 1) return Math.max(1, IVL[Math.max(1, b)] / 2) + "d"; const nb = Math.min(6, b + (r === 3 ? 2 : 1)); return IVL[nb] + "d"; };
function setStatus(id, s) { cst[id] = Object.assign({}, cst[id], { s, t: Date.now() }); store.set("cst", cst); if (s >= 2) logActivity("l"); }

// ---------- the learning path ----------
// [part, concept, chapter] in course order (js/course.js builds the syllabus)
function pathList() { return courseLessons().map(l => [l.P.p, l.c, l.ch]); }
function nextConcept() { const p = pathList().find(([, c]) => conStatus(c) < 2); return p ? p[1] : null; }

// ---------- small render helpers ----------
const lvBadge = lv => `<span class="lvb l${lv}" title="${LV[lv][2]}">${LV[lv][0]} · ${LV[lv][1]}</span>`;
const stDot = s => `<span class="std s${s}" title="${STN[s]}">${STI[s]}</span>`;
const pct = x => Math.round(x * 100) + "%";
// Video cards. Not everyone can reach YouTube (blocked at work, school or in their country), so:
//  - every card links to YouTube AND to an Invidious mirror (an open-source front-end that streams the
//    same video from its own servers), and Settings → Learning → Videos picks which one a click plays;
//  - on "Automatic" the site checks once whether YouTube is reachable and switches to the mirror if not;
//  - every video has a written summary next to it (concept key points, problem walkthroughs), opened
//    automatically when YouTube is unreachable or videos are set to "Text only".
// Inside the Claude artifact remote images and other sites' iframes are blocked, so cards are plain links.
const inArtifact = () => !!(window.claude && typeof window.claude.use === "function");
const INV_HOSTS = ["yewtu.be", "inv.nadeko.net", "invidious.nerdvpn.de", "invidious.tiekoetter.com"];
let YT_OK = null;            // null = not checked yet, true / false after the check
const vSet = k => (typeof SET !== "undefined" && SET[k]) || "";
function invHost() { const h = String(vSet("vinst") || INV_HOSTS[0]).trim().replace(/^https?:\/\//, "").replace(/\/.*$/, ""); return /^[a-z0-9.-]+(:\d+)?$/i.test(h) ? h : INV_HOSTS[0]; }
// "lec" = YouTube is out of reach: university lectures (Harvard CS50, MIT OCW) that play on the page itself.
function vSrc() { const s = vSet("vsrc") || "auto"; return s === "auto" ? (YT_OK === false ? "lec" : "yt") : s; }
const ytUrl = y => "https://www.youtube.com/watch?v=" + encodeURIComponent(y);
const invUrl = y => "https://" + invHost() + "/watch?v=" + encodeURIComponent(y);
const vidUrl = y => vSrc() === "inv" ? invUrl(y) : ytUrl(y);
const vidOpen = () => vSrc() === "text" || vSrc() === "lec" || YT_OK === false;   // open the written summaries by default?
const lecFirst = () => vSrc() === "lec" || vSrc() === "inv" || YT_OK === false;   // open the lecture block by default?
function vidCard(v, cid) {
  if (!v) return "";
  const url = vidUrl(v.y), inv = vSrc() === "inv";
  const img = inArtifact() ? "" : `<img loading="lazy" alt="" src="${inv ? "https://" + invHost() + "/vi/" : "https://i.ytimg.com/vi/"}${esc(v.y)}/mqdefault.jpg" onerror="this.remove()">`;
  return `<div class="vcard" data-y="${esc(v.y)}"><a class="vthumb" href="${url}" target="_blank" rel="noopener" aria-label="Play: ${esc(v.t)}"><span class="vcover"><b>${esc(v.c)}</b><span>${esc(v.t)}</span></span>${img}<span class="vplay">▶</span>${v.m ? `<span class="vlen">${esc(v.m)}</span>` : ""}</a>
  <div class="vmeta"><b>${esc(v.t)}</b><span class="small">${esc(v.c)}${v.m ? " · " + esc(v.m) : ""}</span><span class="acts vlinks" style="margin:6px 0 0"><a class="btn vyt" href="${ytUrl(v.y)}" target="_blank" rel="noopener">YouTube ↗</a><a class="btn vinv" href="${invUrl(v.y)}" target="_blank" rel="noopener" title="Watch the same video through an Invidious mirror. Volunteer mirrors are often down or ask for a bot check: the university lectures on this page are the reliable option.">Mirror ↗</a>${cid ? `<label class="small vw"><input type="checkbox" data-watched="${esc(cid)}" ${(cst[cid] || {}).v ? "checked" : ""}> Watched</label>` : ""}</span></div></div>`;
}
// ---------- Lectures that play without YouTube ----------
// NOVID (content/atlas/novid.js, built by tools/novideo.py) maps a lesson to full university lectures
// served as plain MP4 files by cdn.cs50.net and archive.org, so they play in a <video> tag on this page.
// keys: lesson ids, best first; open: start expanded; max: how many lectures to list.
function novidItems(keys, max) {
  const seen = new Set(), out = [];
  for (const k of keys || []) for (const v of (typeof NOVID !== "undefined" && NOVID[k]) || []) if (!seen.has(v.u)) { seen.add(v.u); out.push(v); }
  return out.slice(0, max || 4);
}
function novidHTML(keys, open, max) {
  const vs = novidItems(keys, max); if (!vs.length) return "";
  return `<details class="nvb" data-nv${open || lecFirst() ? " open" : ""}><summary>🎓 Watch without YouTube: ${vs.length === 1 ? "a university lecture" : vs.length + " university lectures"} on this</summary>
  <p class="small">Full lectures from Harvard CS50 and MIT OpenCourseWare, served by their own sites (cdn.cs50.net and archive.org), not YouTube. Press play to watch here. Lectures are long: use the timeline to skip to the part you need.</p>
  <div class="nvl">${vs.map(v => `<div class="nv" data-u="${esc(v.u)}"${v.lo ? ` data-lo="${esc(v.lo)}"` : ""}><button type="button" class="nvp" aria-label="Play: ${esc(v.t)}">▶</button><div class="nvm"><b>${esc(v.t)}</b><span class="small">${esc(v.s)}</span><span class="small nvx"><a href="${esc(v.u)}" target="_blank" rel="noopener">Open video ↗</a>${v.lo ? ` · <a href="${esc(v.lo)}" target="_blank" rel="noopener" title="360p: a much smaller download for slow connections">Small file ↗</a>` : ""}${v.pg ? ` · <a href="${esc(v.pg)}" target="_blank" rel="noopener">Course page ↗</a>` : ""}</span></div></div>`).join("")}</div></details>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest(".nvp"); if (!b) return;
  const row = b.closest(".nv"), slow = navigator.connection && /(^|-)2g$/.test(navigator.connection.effectiveType || "");
  const v = document.createElement("video");
  v.controls = true; v.autoplay = true; v.preload = "metadata"; v.playsInline = true; v.className = "nvv";
  v.src = (slow && row.dataset.lo) || row.dataset.u;
  v.onerror = () => {   // e.g. the Claude artifact blocks other sites' media: keep the links, explain
    if (row.dataset.lo && v.src !== row.dataset.lo && !v.dataset.retry) { v.dataset.retry = 1; v.src = row.dataset.lo; return; }
    v.replaceWith(Object.assign(document.createElement("p"), { className: "small nverr", textContent: "This page can't play the video here. Use “Open video” to watch it in a new tab." }));
  };
  b.replaceWith(v); row.classList.add("on");
  for (const o of document.querySelectorAll("video.nvv")) if (o !== v) o.pause();
});

// A written stand-in for a video, shown under it: summary = HTML, open = start expanded
function vidSummary(title, html, auto) {
  return `<details class="vsum"${auto ? " data-auto" : ""}${auto && vidOpen() ? " open" : ""}><summary>📝 ${title}</summary><div class="vsumb">${html}</div></details>`;
}
// Called when the YouTube check finishes or the video setting changes: re-point every card on the page.
function refreshVids() {
  document.body.classList.toggle("vtext", vSrc() === "text" || vSrc() === "lec");
  document.body.classList.toggle("vnone", vSrc() === "text");
  document.body.classList.toggle("ytblocked", YT_OK === false);
  for (const card of document.querySelectorAll(".vcard[data-y]")) {
    const y = card.dataset.y, a = card.querySelector(".vthumb"), inv = card.querySelector(".vinv");
    if (a) a.href = vidUrl(y);
    if (inv) inv.href = invUrl(y);
  }
  if (vidOpen()) for (const d of document.querySelectorAll("details.vsum[data-auto]")) d.open = true;
  if (lecFirst()) for (const d of document.querySelectorAll("details.nvb[data-nv]")) d.open = true;
  for (const n of document.querySelectorAll(".vnote")) n.hidden = !(YT_OK === false && (vSet("vsrc") || "auto") === "auto");
}
// One quiet check per visit: can this browser load anything from youtube.com?
function checkYouTube() {
  if (inArtifact() || (vSet("vsrc") || "auto") !== "auto") return;
  let cached = null; try { cached = sessionStorage.getItem("ytok"); } catch (e) {}
  if (cached !== null) { YT_OK = cached === "1"; refreshVids(); return; }
  if (navigator.onLine === false) return;
  const img = new Image(); let done = false;
  const finish = ok => { if (done) return; done = true; YT_OK = ok; try { sessionStorage.setItem("ytok", ok ? "1" : "0"); } catch (e) {} refreshVids(); };
  img.onload = () => finish(true); img.onerror = () => finish(false);
  setTimeout(() => finish(false), 8000);
  img.src = "https://www.youtube.com/favicon.ico?check=" + Date.now();
}
document.addEventListener("click", e => {
  const b = e.target.closest(".vthumb"); if (!b || inArtifact() || vSrc() !== "yt") return;   // otherwise follow the link
  e.preventDefault();
  const card = b.closest(".vcard"), y = card.dataset.y;
  const f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(y) + "?autoplay=1&rel=0";
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = "Video"; f.className = "vframe";
  b.replaceWith(f);
});
const vnote = () => `<p class="call warn vnote"${YT_OK === false && (vSet("vsrc") || "auto") === "auto" ? "" : " hidden"}><b>YouTube doesn't seem reachable from here.</b> Where a university lecture covers the topic, it plays on the page below (Harvard CS50 or MIT, no YouTube needed), and the written summary is open. You can change this in <button type="button" class="lnk" data-open-settings>Settings → Learning → Videos</button>.</p>`;
document.addEventListener("change", e => {
  const w = e.target.closest("[data-watched]"); if (!w) return;
  const id = w.dataset.watched; cst[id] = Object.assign({}, cst[id], { v: w.checked ? 1 : 0 }); store.set("cst", cst);
  if (w.checked) { logActivity("v"); if (!((cst[id] || {}).s)) setStatus(id, 1); }
});
const videosOf = c => [c.id].concat(c.vx || []).map(k => VID[k]).filter(Boolean);

// ---------- Today ----------
function drawHome() {
  const el = $("#home"), nc = nextConcept(), due = dueQs().length, t = alog[today()] || {};
  const rsd = typeof resolveDue === "function" ? resolveDue() : [];
  const nextP = sortedPB.find(p => !solved[p.id] && p.pr === 1) || sortedPB.find(p => !solved[p.id]);
  const learned = CONS.filter(c => conStatus(c) >= 2).length, mast = CONS.filter(c => conStatus(c) === 3).length;
  const conf = CONS.filter(c => conStatus(c) >= 2); const expl = conf.length ? conf[(new Date().getDate()) % conf.length] : nc;
  const item = (ok, ic, title, sub, href, btn) => `<li class="tdo ${ok ? "ok" : ""}"><span class="tck">${ok ? "✓" : ic}</span><div><b>${title}</b><span class="small">${sub}</span></div>${href ? `<a class="btn ${ok ? "" : "go"}" href="${href}">${btn}</a>` : ""}</li>`;
  const ph = nc ? pathList().find(([, c]) => c === nc)[0] : PATH[PATH.length - 1];
  el.innerHTML = `<div class="hero home-hero">
   <h1>Today</h1>
   <p class="lede">One small loop every day beats a big push once a week. Do these four things, in order. They take 60–90 minutes.</p>
   <div class="stats">
    <div class="stat"><b>${streak()}🔥</b><span>day streak</span></div>
    <div class="stat"><b>${due}</b><span>cards due</span></div>
    <div class="stat"><b>${learned}/${CONS.length}</b><span>concepts learned</span></div>
    <div class="stat"><b>${PB.filter(p => solved[p.id]).length}</b><span>problems solved</span></div>
   </div></div>
  <ol class="todo">
   ${item(due === 0 || (t.r || 0) >= Math.min(20, due), "1", due ? `Review ${due} card${due > 1 ? "s" : ""} that are due` : "Reviews: nothing due", due ? "Spaced repetition. Say each answer out loud before you reveal it." : "New cards appear here as you rate questions.", due ? "#drill" : "", "Start review")}
   ${nc ? item((t.l || 0) > 0, "2", "Learn: " + esc(nc.n), `${esc(DI[nc.d].n)} · ${LV[nc.lv][0]} ${LV[nc.lv][1]}. Watch the video, read, then answer its questions.`, "#c-" + nc.id, "Open") : item(true, "2", "You've learned every concept on the path", "Keep reviewing and use the AI coach for new questions.", "", "")}
   ${nextP ? item((t.s || 0) > 0, "3", "Code: " + esc(nextP.t), "Use the method: clarify, examples, brute force, improve, code, test. Talk out loud.", "#solve-" + nextP.id, "Solve") : ""}
   ${rsd.length ? item(false, "🔁", `Re-solve ${rsd.length} problem${rsd.length > 1 ? "s" : ""} from scratch`, `Spaced review of problems you solved before: ${rsd.slice(0, 3).map(p => esc(p.t)).join(", ")}${rsd.length > 3 ? "…" : ""}. Blank editor, no peeking.`, "#solve-" + rsd[0].id, "Start") : ""}
   ${expl ? item((t.x || 0) > 0, "4", "Explain out loud: " + esc(expl.n), "Two minutes, as if to an interviewer. Then let the AI grade your explanation.", "#c-" + expl.id + "/explain", "Explain") : ""}
  </ol>
  <div class="grid2 home-g">
   <div><h2>Where you are on the path</h2><div id="home-path"></div></div>
   <div><h2>Domains</h2><div class="dbars">${DOMS.map(d => `<a class="dbar" href="#dom-${d.id}"><span>${d.ic} ${esc(d.n)}</span><span class="pbar"><span style="width:${pct(domScore(d))}"></span></span><em>${pct(domScore(d))}</em></a>`).join("")}</div>
   <p class="acts"><a class="btn" href="#atlas">🗺️ Whole tech map</a><a class="btn" href="#tracker">📈 Tracker</a><a class="btn" href="#dom-method">🧭 Interview method</a></p></div>
  </div>
  <p class="small">You're in phase: <b>${esc(ph.n)}</b>. ${learned ? "" : "New here? Start with <a href=\"#dom-method\">The interview method</a>: how to approach a problem and talk through it."}</p>`;
  const pl = pathList();
  $("#home-path").innerHTML = PATH.map(p => {
    const cs = pl.filter(([q]) => q === p).map(([, c]) => c), d = cs.filter(c => conStatus(c) >= 2).length;
    return `<div class="phase ${p === ph ? "cur" : ""}"><div class="row"><b>${esc(p.n)}</b><span class="small">${d}/${cs.length}</span></div><p class="small">${esc(p.why)}</p>${pbar(d, cs.length)}</div>`;
  }).join("");
}

// ---------- Tech map ----------
function drawAtlas() {
  const groups = [...new Set(DOMS.map(d => d.grp))];
  $("#atlas").innerHTML = `<h1>The tech map</h1>
  <p class="lede">All of tech in ${DOMS.length} domains and ${CONS.length} concepts. Every domain climbs the same five levels, so you always know where you stand and what comes next.</p>
  <div class="lvlegend">${LV.map((l, i) => `<div>${lvBadge(i)}<span class="small">${l[2]}</span></div>`).join("")}</div>
  ${groups.map(g => `<h2>${esc(g)}</h2><div class="dgrid">${DOMS.filter(d => d.grp === g).map(dcard).join("")}</div>`).join("")}`;
}
function dcard(d) {
  const cs = CBYD[d.id] || [], lv = domLevel(d), sc = domScore(d);
  return `<a class="dcard" href="#dom-${d.id}"><div class="row"><b>${d.ic} ${esc(d.n)}</b><span class="small">${cs.length} concepts</span></div><p>${esc(d.blurb)}</p>
   <div class="lvdots">${[0, 1, 2, 3, 4].map(L => { const n = cs.filter(c => c.lv === L); const k = n.filter(c => conStatus(c) >= 2).length; return `<span class="lvd ${n.length ? (k === n.length ? "full" : k ? "part" : "") : "none"}" title="${LV[L][0]} ${LV[L][1]}: ${k}/${n.length}">${LV[L][0]}</span>`; }).join("")}</div>
   <div class="row small"><span>${lv >= 0 ? "Reached " + LV[lv][0] + " · " + LV[lv][1] : "Not started"}</span><span>${pct(sc)}</span></div>${pbar(Math.round(sc * 100), 100)}</a>`;
}

// ---------- Domain ----------
function openDomain(id) {
  const d = DI[id], cs = CBYD[id] || [], el = $("#domain");
  const nx = cs.slice().sort((a, b) => a.lv - b.lv || a.pr - b.pr).find(c => conStatus(c) < 2);
  el.innerHTML = `<p class="crumb"><a href="#atlas">Tech map</a> › ${esc(d.grp)}</p>
  <h1>${d.ic} ${esc(d.n)}</h1><p class="lede">${esc(d.blurb)}</p>
  <div class="call imp"><b>Why it matters in interviews:</b> ${d.why}</div>
  <div class="acts">${nx ? `<a class="btn go" href="#c-${nx.id}">Continue: ${esc(nx.n)} →</a>` : ""}<button type="button" id="dom-drill">🃏 Drill this domain</button>${d.links ? d.links.map(([t, h]) => `<a class="btn" href="${h}">${t}</a>`).join("") : ""}</div>
  ${LV.map((l, L) => { const xs = cs.filter(c => c.lv === L).sort((a, b) => a.pr - b.pr); if (!xs.length) return ""; return `<h2>${lvBadge(L)} ${esc(l[2])}</h2><div class="clist">${xs.map(crow).join("")}</div>`; }).join("")}
  ${d.tutors ? `<h2>The best teachers for this domain</h2><ul class="tutors">${d.tutors.map(([n, w, h]) => `<li><b>${h ? `<a href="${h}" target="_blank" rel="noopener">${esc(n)} ↗</a>` : esc(n)}</b><span>${w}</span></li>`).join("")}</ul>` : ""}`;
  $("#dom-drill").addEventListener("click", () => { DR.f = { d: id }; DR.mode = "all"; location.hash = "drill"; });
}
function crow(c) {
  const s = conStatus(c), qn = conQs(c).length, v = videosOf(c).length;
  return `<a class="crow" href="#c-${c.id}">${stDot(s)}<span class="cn">${esc(c.n)}</span><span class="small cx">${v ? "🎬 " : ""}${qn} Q${c.steps ? " · step-by-step" : ""}</span>${c.pr ? pill(c.pr) : ""}<span class="pbar sm"><span style="width:${pct(conScore(c))}"></span></span></a>`;
}

// The written stand-in for a lesson's video: its key points plus a map of the written lesson below.
function conSummary(c, vids) {
  const parts = ["the explanation"].concat(c.deep ? ["“Going deeper”"] : [], (c.ex || []).length ? [`${c.ex.length} worked example${c.ex.length > 1 ? "s" : ""}`] : [], c.steps ? ["the step-by-step section"] : [], c.code ? ["runnable code"] : [], [`${conQs(c).length} interview question${conQs(c).length === 1 ? "" : "s"} with answers`]);
  return vidSummary("No video? The same lesson in writing",
    `<p>The ${vids.length > 1 ? "videos" : "video"} above ${vids.length > 1 ? "teach" : "teaches"} <b>${esc(c.n)}</b>. What to take away:</p><ul>${(c.keys || []).map(k => `<li>${k}</li>`).join("")}</ul><p class="small">This page teaches the same topic in writing: ${parts.join(", ")}. Read it top to bottom and you don't need the video.</p>`, true);
}
// ---------- Check yourself: short questions with one right answer, marked on the spot ----------
// chk: {q, a (string or list of accepted answers), k: "val" | "out" | "pick", o: [options] for pick, why}
let chkSt = store.get("chk", {});
const normAns = x => String(x).trim().toLowerCase().replace(/^["'](.*)["']$/, "$1").replace(/\s+/g, " ").replace(/\s*([,()[\]{}:])\s*/g, "$1");
function chkOK(q, v) {
  const ans = [].concat(q.a);
  return ans.some(a => { if (normAns(a) === normAns(v)) return true; const x = parseFloat(String(v).replace(/[, _%]/g, "")), y = parseFloat(String(a).replace(/[, _%]/g, "")); return q.k !== "out" && isFinite(x) && isFinite(y) && /^[-+\d.,_%\s]+$/.test(String(v).trim()) && Math.abs(x - y) <= 1e-9 + Math.abs(y) * 0.005; });
}
function chkHTML(c, q, i) {
  const k = c.id + "#" + i, st = chkSt[k];
  const input = q.k === "pick" ? `<div class="chko">${q.o.map((o, j) => `<label><input type="radio" name="chk-${esc(k)}" value="${j}"> <span>${o}</span></label>`).join("")}</div>`
    : `<input type="text" class="chki" autocomplete="off" spellcheck="false" placeholder="${q.k === "out" ? "Exactly what is printed" : "Your answer"}" aria-label="Your answer">`;
  return `<div class="chk${st ? " done" : ""}" data-i="${i}"><div class="chkq"><b>${i + 1}.</b> ${q.q}</div>${input}<div class="acts"><button type="button" class="chkb">Check</button><button type="button" class="chks">Show answer</button>${st ? `<span class="small">${st === 1 ? "✅ answered correctly before" : "seen before"}</span>` : ""}</div><div class="chkr" aria-live="polite"></div></div>`;
}
function wireChk(root, c) {
  $$(".chk", root).forEach(box => {
    const i = +box.dataset.i, q = c.chk[i], k = c.id + "#" + i, out = $(".chkr", box);
    const val = () => q.k === "pick" ? (($("input:checked", box) || {}).value ?? "") : $(".chki", box).value;
    const show = (ok, reveal) => { out.innerHTML = `<div class="call ${ok ? "tip" : reveal ? "say" : "trap"}">${ok ? "✅ <b>Right.</b> " : reveal ? `<b>Answer:</b> <code>${esc(q.k === "pick" ? q.o[+[].concat(q.a)[0]].replace(/<[^>]+>/g, "") : [].concat(q.a)[0])}</code>. ` : "❌ <b>Not quite.</b> Try again, or press Show answer. "}${ok || reveal ? q.why || "" : ""}</div>`; };
    $(".chkb", box).addEventListener("click", () => { const v = val(); if (v === "") return; const ok = q.k === "pick" ? [].concat(q.a).map(String).includes(String(v)) : chkOK(q, v); show(ok, false); if (ok || !chkSt[k]) { chkSt[k] = ok ? 1 : 2; store.set("chk", chkSt); } if (ok) { box.classList.add("done"); logActivity("x"); } });
    $(".chks", box).addEventListener("click", () => { show(false, true); if (!chkSt[k]) { chkSt[k] = 2; store.set("chk", chkSt); } });
    const inp = $(".chki", box); if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") $(".chkb", box).click(); });
  });
}
// the lesson's section bar: jump to a section, and highlight the one you're reading
function wireSteps(root) {
  const bar = $("#c-steps", root); if (!bar) return;
  bar.addEventListener("click", e => { const a = e.target.closest("a[data-to]"); if (!a) return; e.preventDefault(); const t = document.getElementById(a.dataset.to); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); });
  if (!("IntersectionObserver" in window)) return;
  const secs = $$("a[data-to]", bar).map(a => document.getElementById(a.dataset.to)).filter(Boolean);
  const io = new IntersectionObserver(ents => { for (const en of ents) if (en.isIntersecting) $$("a[data-to]", bar).forEach(a => a.classList.toggle("on", a.dataset.to === en.target.id)); }, { rootMargin: "-30% 0px -60% 0px" });
  secs.forEach(x => io.observe(x));
}
// ---------- Concept ----------
function openConcept(id, sub) {
  const c = CI[id], d = DI[c.d], el = $("#concept"), s = conStatus(c);
  // a lesson of the course: previous / next follow the course order
  const L = lessonInfo(c.id), prev = L && L.prev && L.prev.c, next = L && L.next && L.next.c;
  const vids = videosOf(c);
  const rel = c.rel || {};
  const probs = coursePractice()[c.id] || [], guides = guideFor(c.id);
  const iqs = conQs(c);
  const core = coreProbs(c.id), wmin = Math.max(5, Math.round((((c.body || "") + (c.deep || "") + (c.lead || "")).replace(/<[^>]+>/g, " ").split(/\s+/).length) / 180 + (c.ex || []).length * 4 + core.length * 12 + (c.chk || []).length));
  const objs = (c.obj || []).length ? c.obj : (c.keys || []).slice(0, 3);
  const pre = c.after && CI[c.after] ? CI[c.after] : null;
  const chk = c.chk || [];
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a> › ${L ? `<a href="#ch-${L.ch.no}">Chapter ${L.ch.no}: ${esc(L.ch.ch.n)}</a> › Lesson ${L.num}` : `<a href="#dom-${d.id}">${d.ic} ${esc(d.n)}</a>`}</p>
  <h1>${L ? `<span class="lnum">${L.num}</span> ` : ""}${esc(c.n)}</h1>
  <div class="pmeta">${lvBadge(c.lv)}${c.pr ? pill(c.pr) : ""}<span class="small">⏱ about ${wmin} min</span><span class="stsel" role="group" aria-label="Your status">${STN.map((n, k) => `<button type="button" data-st="${k}" class="${k === s ? "on" : ""}">${STI[k]} ${n}</button>`).join("")}</span></div>
  <div class="lgoal"><b>${(c.obj || []).length ? "By the end of this lesson you can:" : "What you'll learn:"}</b><ul>${objs.map(o => `<li>${o}</li>`).join("")}</ul>${pre ? `<p class="small">Builds on: ${stDot(conStatus(pre))} <a href="#c-${pre.id}">${esc(pre.n)}</a></p>` : ""}</div>
  <nav class="lsteps" id="c-steps" aria-label="Lesson sections"><a href="#c-${c.id}" data-to="learn" class="on">1 Learn</a>${chk.length ? `<a href="#c-${c.id}" data-to="check">2 Check</a>` : ""}<a href="#c-${c.id}" data-to="practice">${chk.length ? 3 : 2} Practice</a><a href="#c-${c.id}" data-to="qs">${chk.length ? 4 : 3} Interview</a><a href="#c-${c.id}" data-to="recap">${chk.length ? 5 : 4} Recap</a></nav>
  <section id="learn" class="lsec">
  ${c.eli5 && SET.eli5 !== false ? `<div class="eli5"><b>Like you're 5</b>${c.eli5}</div>` : ""}
  ${c.lead ? `<div class="cbody">${c.lead}</div>` : ""}
  ${c.body ? `<div class="cbody">${c.body}</div>` : ""}
  ${vids.length ? `<details class="watch"${SET.vfirst ? " open" : ""}><summary>🎬 Prefer to watch? ${vids.length} video${vids.length > 1 ? "s" : ""} on this lesson <span class="small">(${vids.map(v => v.m || "").filter(Boolean).join(", ")})</span></summary>${vnote()}<div class="vids">${vids.map((v, k) => vidCard(v, k ? null : c.id)).join("")}</div>${novidHTML([c.id].concat(c.vx || []), false)}</details>` : novidHTML([c.id].concat(c.vx || []), true)}
  ${c.deep ? `<h2>Going deeper</h2><div class="cbody">${c.deep}</div>` : ""}
  ${(c.ex || []).length ? `<h2>Worked example${c.ex.length > 1 ? "s" : ""}</h2>${c.ex.map((x, k) => { const key = "ex:" + c.id + ":" + k; C[key] = x.code || ""; return `<div class="wex"><h3>${c.ex.length > 1 ? `Example ${k + 1}: ` : ""}${esc(x.t)}</h3>${x.h || ""}${x.code ? (x.run ? `<div class="scratch" data-scratch="${key}" data-seed="${key}"></div>` : `<pre data-c="${key}" data-l="${x.lang || "py"}"></pre>`) : ""}${x.after || ""}</div>`; }).join("")}` : ""}
  ${c.steps ? `<h2>Step by step</h2><ol class="csteps">${c.steps.map(([t, h], k) => `<li><details ${k === 0 ? "open" : ""}><summary><b>${esc(t)}</b></summary><div>${h}</div></details></li>`).join("")}</ol>` : ""}
  ${c.code ? `<h2>Try it (runs in your browser)</h2><div class="scratch" data-scratch="con-${c.id}" data-seed="con:${c.id}"></div>` : ""}
  ${(c.pit || []).length ? `<div class="call trap"><b>Common mistakes</b><ul>${c.pit.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}
  </section>
  ${chk.length ? `<section id="check" class="lsec"><h2>Check yourself</h2><p class="meta">Quick questions with one right answer. Work each out in your head or on paper, type it, and press Check.</p>${chk.map((q, i) => chkHTML(c, q, i)).join("")}</section>` : ""}
  ${pracHTML(c, probs, guides)}
  <h2 id="qs">Interview questions <span class="small">(${iqs.length})</span></h2>
  <p class="meta">Answer each one <b>out loud</b> before you reveal it, then rate yourself. Ratings schedule the question for review: hard ones come back soon, easy ones much later.</p>
  <div class="iqs">${iqs.map(qCard).join("")}</div>
  <div class="acts"><button type="button" class="go" id="c-drill">🃏 Drill this concept</button><button type="button" id="c-moreq">🤖 Generate new questions</button></div>
  <h2 id="explain">Practise with AI</h2>
  <div class="aitabs seg" id="c-aitabs"><button data-m="explain" class="on">🗣️ Grade my explanation</button><button data-m="simpler">🧸 Explain it differently</button><button data-m="new">➕ New question + follow-ups</button><button data-m="real">🏭 Real-world example</button></div>
  <div id="c-ai"></div>
  <section id="recap" class="lsec">${c.keys ? `<div class="call tip"><b>Recap: remember these</b><ul>${c.keys.map(k => `<li>${k}</li>`).join("")}</ul></div>` : ""}</section>
  ${(rel.lld || []).length || (rel.c || []).length ? `<h2>Go further</h2><div class="relg">
    ${(rel.lld || []).length ? `<div><h3>Designs to build</h3><ul>${rel.lld.map(x => DES.find(z => z.id === x)).filter(Boolean).map(z => `<li><a href="#d-${z.id}">${esc(z.t)}</a></li>`).join("")}</ul></div>` : ""}
    ${(rel.c || []).length ? `<div><h3>Related concepts</h3><ul>${rel.c.filter(x => CI[x]).map(x => `<li>${stDot(conStatus(CI[x]))} <a href="#c-${x}">${esc(CI[x].n)}</a></li>`).join("")}</ul></div>` : ""}
  </div>` : ""}
  <div class="cnav">${prev ? `<a class="btn" href="#c-${prev.id}">← ${esc(prev.n)}</a>` : "<span></span>"}<button type="button" class="go" id="c-done">${s >= 2 ? "✓ Done" : "✓ Done, next lesson"}</button>${next ? `<a class="btn" href="#c-${next.id}">${esc(next.n)} →</a>` : `<a class="btn" href="#course">Back to the course</a>`}</div>
  <div id="c-donewarn"></div>`;
  if (c.code) C["con:" + c.id] = c.code;
  $$("[data-scratch]", el).forEach(scratch);
  $$("pre[data-c]", el).forEach(p => { const l = p.dataset.l || "py"; if (l === "py" || l === "js") codeBlock(p, C[p.dataset.c] || "", l); else { p.classList.add("plain"); p.textContent = C[p.dataset.c] || ""; addCopy(p); } });
  $$("pre:not([data-c]) > code.py", el).forEach(x => { x.innerHTML = hl(x.textContent, "py"); });
  $$(".stsel button", el).forEach(b => b.addEventListener("click", () => { setStatus(c.id, +b.dataset.st); openConcept(id); }));
  const finish = () => { setStatus(c.id, Math.max(2, (cst[c.id] || {}).s || 0)); drawNav(curView); if (next) location.hash = "c-" + next.id; else location.hash = "course"; };
  $("#c-done").addEventListener("click", () => {
    const left = core.filter(p => !solved[p.id]);
    if (!left.length || s >= 2) return finish();
    $("#c-donewarn").innerHTML = `<div class="call trap"><b>Not quite yet?</b> This lesson expects you to solve ${left.map(p => `<a href="#solve-${p.id}">${esc(p.t)}</a>`).join(" and ")} first. Solving is what makes it stick.<div class="acts"><a class="btn go" href="#solve-${left[0].id}">Solve it now</a><button type="button" id="c-doneany">Mark done anyway</button></div></div>`;
    $("#c-doneany").addEventListener("click", finish);
  });
  wireChk(el, c); wireSteps(el);
  $("#c-drill").addEventListener("click", () => { DR.f = { c: c.id }; DR.mode = "all"; location.hash = "drill"; });
  $("#c-moreq").addEventListener("click", () => { pickAI("new"); $("#explain").scrollIntoView({ behavior: "smooth" }); });
  wireQCards(el); wireXR(el);
  const pickAI = m => { $$("#c-aitabs button").forEach(b => b.classList.toggle("on", b.dataset.m === m)); mountConceptAI(c, m); };
  $("#c-aitabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) pickAI(b.dataset.m); });
  pickAI("explain");
  if (sub === "explain") setTimeout(() => $("#explain").scrollIntoView(), 50);
}
function conContext(c) {
  return `Topic: ${c.n} (${DI[c.d].n}, level ${LV[c.lv][0]} ${LV[c.lv][1]}).\nWhat the course says: ${(c.eli5 || "").replace(/<[^>]+>/g, "")} ${(c.keys || []).join(" ").replace(/<[^>]+>/g, "")}`.slice(0, 2500);
}
const LEARNER = "The learner is preparing for software engineering interviews and codes in Python. Reward structure and clear communication, and point out rambling.";
function mountConceptAI(c, m) {
  const box = $("#c-ai"), ctx = conContext(c);
  if (m === "explain") mountAI(box, {
    title: "Explain it like you would to an interviewer", input: true, rows: 6, button: "Grade my explanation",
    placeholder: "Type (or dictate) your explanation of “" + c.n + "”. Aim for 1–2 minutes of speech: what it is, why it exists, how it works, a trade-off, an example.",
    prompt: t => t ? `${LEARNER}\n\n${ctx}\n\nThe learner explained the topic in their own words:\n"""${t}"""\n\nGrade it like a friendly senior interviewer. Give:\n1. A score out of 10 for correctness and one for clarity/structure.\n2. What was right (brief).\n3. What was missing or wrong, most important first.\n4. A model 60-second answer they could say out loud.\n5. One follow-up question an interviewer would ask next.\nKeep it under 350 words.` : "",
    onAnswer: () => logActivity("x"),
  });
  else if (m === "simpler") mountAI(box, {
    title: "Explain it differently", input: true, rows: 2, button: "Explain", placeholder: "Optional: what confuses you?",
    prompt: t => `${LEARNER}\n\n${ctx}\n\nExplain "${c.n}" from zero with a fresh everyday analogy, then the precise technical version, then a tiny Python example if it helps. ${t ? "They're confused about: " + t : ""} Under 300 words.`,
  });
  else if (m === "real") mountAI(box, {
    title: "Where this shows up in real systems", button: "Show me",
    prompt: () => `${ctx}\n\nGive 3 concrete real-world examples of "${c.n}" in well-known products or systems (what, where, why it was the right choice), and one common mistake engineers make with it. Under 250 words.`,
  });
  else if (m === "new") mountAI(box, {
    title: "New question with follow-ups (saved to your drill)", button: "Generate",
    prompt: () => `${ctx}\n\nExisting questions (don't repeat them): ${conQs(c).map(q => q.q).join(" | ")}\n\nWrite ONE new interview question on "${c.n}" at ${LV[c.lv][1]} level, as an interviewer would ask it, with a model answer and 2 follow-up questions with short answers. Answer in exactly this format:\nQ: <question>\nA: <answer, 2-5 sentences>\nF1: <follow-up>\nA1: <answer>\nF2: <follow-up>\nA2: <answer>`,
    onAnswer: text => {
      const g = k => { const m2 = text.match(new RegExp("^" + k + ":\\s*([\\s\\S]*?)(?=\\n(?:Q|A|F1|A1|F2|A2):|$)", "m")); return m2 ? m2[1].trim() : ""; };
      const q = { q: g("Q"), a: esc(g("A")), f: [[g("F1"), esc(g("A1"))], [g("F2"), esc(g("A2"))]].filter(x => x[0]) };
      if (!q.q || !q.a) return;
      q.q = esc(q.q); q.f = q.f.map(([a, b]) => [esc(a), b]);
      aiq[c.id] = (aiq[c.id] || []).concat([q]); store.set("aiq", aiq);
      toast("Saved to this concept's questions and your drill.");
    },
  });
}
function qCard(q) {
  const s = srs[q.k];
  return `<details class="iq" data-k="${esc(q.k)}"><summary>${q.ai ? '<span class="aitag">AI</span>' : ""}${q.q}${s ? `<span class="small qst">${s.due <= Date.now() ? "due" : "box " + s.b}</span>` : ""}</summary>
   <div class="iqb"><button type="button" class="reveal">Show the answer</button><div class="ans" hidden>${q.a}
   ${(q.f || []).length ? `<div class="fups"><b>Follow-ups the interviewer may ask</b>${q.f.map(([fq, fa]) => `<details class="fu"><summary>${fq}</summary><div>${fa}</div></details>`).join("")}</div>` : ""}
   <div class="rate"><span class="small">How did you do?</span>${["Again", "Hard", "Good", "Easy"].map((n, r) => `<button type="button" data-r="${r}" class="r${r}">${n}<em>${nextIn(q.k, r)}</em></button>`).join("")}</div></div></div></details>`;
}
function wireQCards(root) {
  $$(".iq", root).forEach(d => {
    $(".reveal", d).addEventListener("click", e => { e.target.hidden = true; $(".ans", d).hidden = false; });
    $$(".rate button", d).forEach(b => b.addEventListener("click", () => {
      rate(d.dataset.k, +b.dataset.r); $$(".rate button", d).forEach(x => x.classList.toggle("on", x === b));
      const st = $(".qst", d) || document.createElement("span"); st.className = "small qst"; st.textContent = "saved ✓"; $("summary", d).appendChild(st);
    }));
  });
}

// ---------- Practice: runnable problems, written exercises, LeetCode picks ----------
let xdone = store.get("xdone", {});
function pracHTML(c, probs, guides) {
  const xr = c.xr || [], lc = (c.lc || []).filter(s => LC[s]);
  if (!probs.length && !guides.length && !xr.length && !lc.length) return "";
  const nx = xr.filter((x, i) => xdone[c.id + "#" + i]).length;
  return `<h2 id="practice">Practice problems</h2>
  <p class="meta">Reading teaches you the idea; solving problems is what makes it stick. Each coding problem shows the tests and the expected output: write Python until every test passes.</p>
  ${guides.map(tp => `<p><a class="btn" href="#t-${tp}">📖 Guided lesson: ${esc(TP[tp].n)}</a> <span class="small">step-by-step exercises for this pattern</span></p>`).join("")}
  ${probs.length ? `<h3>💻 Code it (runs in your browser, checked by tests)</h3>${probList(probs)}` : ""}
  ${xr.length ? `<h3>✍️ Work it out <span class="small">(${nx} / ${xr.length} done)</span></h3>
   <p class="small">Real tasks to do on paper or in a text file: designs, calculations, plans and write-ups. Do the task, then compare with the model solution.</p>
   <div class="xrs">${xr.map(([t, task, sol], i) => { const k = c.id + "#" + i; return `<details class="xr" data-k="${esc(k)}"><summary>${xdone[k] ? "✅" : "▫️"} <b>Exercise ${i + 1}:</b> ${t}</summary><div class="xrb"><div class="xrt">${task}</div><button type="button" class="reveal">Show a model solution</button><div class="ans" hidden>${sol}</div><label class="xrd"><input type="checkbox" ${xdone[k] ? "checked" : ""}> I did this exercise</label></div></details>`; }).join("")}</div>` : ""}
  ${lc.length ? `<h3>🏆 More practice on LeetCode</h3><p class="small">Hand-picked free problems for this topic (opens leetcode.com). Solve them in Python.</p><ul class="lprobs lcl">${lc.map(s => `<li><a href="https://leetcode.com/problems/${s}/" target="_blank" rel="noopener">${esc(LC[s][0])} ↗</a> <span class="df ${LC[s][1][0]}">${DFN[LC[s][1][0]]}</span></li>`).join("")}</ul>` : ""}`;
}
function wireXR(root) {
  $$(".xr", root).forEach(d => {
    $(".reveal", d).addEventListener("click", e => { e.target.hidden = true; $(".ans", d).hidden = false; });
    $(".xrd input", d).addEventListener("change", e => { const k = d.dataset.k; if (e.target.checked) { xdone[k] = Date.now(); logActivity("x"); } else delete xdone[k]; store.set("xdone", xdone); $("summary", d).firstChild.textContent = e.target.checked ? "✅" : "▫️"; });
  });
}

// ---------- Drill (flashcards with spaced repetition) ----------
const DR = { mode: "due", f: {}, q: [], i: 0, cur: null };
function drillPool() {
  const f = DR.f, now = Date.now();
  const okC = c => (!f.d || c.d === f.d) && (!f.c || c.id === f.c) && (f.lv == null || f.lv === "" || c.lv <= +f.lv);
  let qs = CONS.filter(okC).flatMap(conQs);
  if (DR.mode === "due") qs = qs.filter(q => srs[q.k] && srs[q.k].due <= now).sort((a, b) => srs[a.k].due - srs[b.k].due);
  else if (DR.mode === "new") { const order = new Map(pathList().map(([, c], i) => [c.id, i])); qs = qs.filter(q => !srs[q.k]).sort((a, b) => order.get(a.c) - order.get(b.c)); }
  else if (DR.mode === "weak") qs = qs.filter(q => srs[q.k] && srs[q.k].b <= 1);
  else qs = qs.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return qs;
}
function drawDrill() {
  const el = $("#drill"), f = DR.f;
  const counts = { due: dueQs().length };
  if (DR.mode === "due" && !counts.due && !DR.picked) DR.mode = "new";
  el.innerHTML = `<h1>Question drill</h1>
  <p class="lede">Interview questions as flashcards. Say the answer out loud, reveal, try the follow-ups, rate yourself. The app brings each card back just before you'd forget it.</p>
  <div class="filters">
   <div class="seg" id="dr-mode">${[["due", `Due (${counts.due})`], ["new", "New"], ["weak", "Weak spots"], ["all", "Shuffle all"]].map(([v, l]) => `<button data-v="${v}" class="${DR.mode === v ? "on" : ""}">${l}</button>`).join("")}</div>
   <select id="dr-d" aria-label="Domain"><option value="">All domains</option>${DOMS.map(d => `<option value="${d.id}" ${f.d === d.id ? "selected" : ""}>${d.ic} ${esc(d.n)}</option>`).join("")}</select>
   <select id="dr-c" aria-label="Concept"><option value="">All concepts</option>${CONS.filter(c => !f.d || c.d === f.d).map(c => `<option value="${c.id}" ${f.c === c.id ? "selected" : ""}>${esc(c.n)}</option>`).join("")}</select>
   <select id="dr-lv" aria-label="Level"><option value="">Any level</option>${LV.map((l, i) => `<option value="${i}" ${String(f.lv) === String(i) ? "selected" : ""}>Up to ${l[0]} ${l[1]}</option>`).join("")}</select>
  </div><div id="dr-card"></div>`;
  $("#dr-mode").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; DR.mode = b.dataset.v; DR.picked = true; startDrill(); });
  $("#dr-d").addEventListener("change", e => { DR.f = { d: e.target.value, lv: DR.f.lv }; startDrill(); });
  $("#dr-c").addEventListener("change", e => { DR.f.c = e.target.value; startDrill(); });
  $("#dr-lv").addEventListener("change", e => { DR.f.lv = e.target.value; startDrill(); });
  DR.q = drillPool(); DR.i = 0; drawCard();
}
function startDrill() { drawDrill(); }
function drawCard(swap) {
  const box = $("#dr-card"); if (!box) return;
  if (swap) { DR.cur = swap; } else DR.cur = DR.q[DR.i];
  const q = DR.cur;
  if (!q) {
    box.innerHTML = `<div class="call tip"><b>${DR.mode === "due" ? "Nothing is due right now." : "No cards match."}</b> ${DR.mode === "due" ? "Try <b>New</b> to learn fresh questions, or come back tomorrow. Reviewing a little every day is the whole trick." : "Change the filters above."}</div>`;
    return;
  }
  const c = CI[q.c], d = DI[c.d];
  box.innerHTML = `<div class="fcard">
   <div class="row small"><span><a href="#dom-${d.id}">${d.ic} ${esc(d.n)}</a> › <a href="#c-${c.id}">${esc(c.n)}</a> ${lvBadge(c.lv)}</span><span>${swap ? "another question" : `card ${DR.i + 1} of ${DR.q.length}`}</span></div>
   <div class="fq">${q.ai ? '<span class="aitag">AI</span>' : ""}${q.q}</div>
   <div class="acts"><button type="button" id="fc-timer">🎤 60-second answer timer</button><span class="fct" id="fc-t"></span></div>
   <textarea id="fc-in" rows="3" placeholder="Optional: type your answer, then let the AI grade it."></textarea>
   <div class="acts"><button type="button" class="go" id="fc-show">Show the answer</button><button type="button" id="fc-other">🔀 Another question on this concept</button><button type="button" id="fc-skip">Skip ⏭</button></div>
   <div id="fc-ans" hidden><div class="ans">${q.a}</div>
    ${(q.f || []).length ? `<div class="fups"><b>Now the follow-ups. Answer each before opening it.</b>${q.f.map(([fq, fa]) => `<details class="fu"><summary>${fq}</summary><div>${fa}</div></details>`).join("")}</div>` : ""}
    <div class="rate"><span class="small">How did you do?</span>${["Again", "Hard", "Good", "Easy"].map((n, r) => `<button type="button" data-r="${r}" class="r${r}">${n}<em>${nextIn(q.k, r)}</em></button>`).join("")}</div>
    <div id="fc-ai"></div></div>
  </div>`;
  let tmr = null;
  $("#fc-timer").addEventListener("click", () => {
    clearInterval(tmr); let left = 60; const t = $("#fc-t"); t.textContent = "1:00";
    tmr = setInterval(() => { left--; t.textContent = left > 0 ? "0:" + String(left).padStart(2, "0") : "⏰ time"; if (left <= 0) clearInterval(tmr); if (!document.body.contains(t)) clearInterval(tmr); }, 1000);
  });
  $("#fc-show").addEventListener("click", () => {
    $("#fc-ans").hidden = false; $("#fc-show").hidden = true;
    mountAI($("#fc-ai"), {
      title: "Grade my answer", button: "Grade it",
      prompt: () => { const t = $("#fc-in").value.trim(); if (!t) { $("#fc-in").focus(); return ""; }
        return `${LEARNER}\n\nInterview question (${c.n}): ${q.q.replace(/<[^>]+>/g, "")}\nModel answer: ${q.a.replace(/<[^>]+>/g, "")}\n\nThe learner answered:\n"""${t}"""\n\nGrade it: score /10, what's right, what's missing (most important first), and one sharper follow-up question. Under 200 words.`; },
    });
  });
  $("#fc-skip").addEventListener("click", () => { DR.i++; drawCard(); });
  $("#fc-other").addEventListener("click", () => {
    const others = conQs(c).filter(x => x.k !== q.k);
    if (!others.length) { toast("This concept has only one question so far. Generate more on its page with 🤖."); return; }
    drawCard(others[Math.floor(Math.random() * others.length)]);
  });
  $$(".rate button", box).forEach(b => b.addEventListener("click", () => {
    rate(q.k, +b.dataset.r);
    if (+b.dataset.r === 0 && DR.mode !== "due") DR.q.push(q);
    if (!swap) DR.i++; else DR.i++;
    drawCard();
  }));
}

// ---------- Tracker ----------
function drawTracker() {
  const el = $("#tracker"), now = Date.now();
  const cnt = s => CONS.filter(c => conStatus(c) === s).length;
  const days = []; const d0 = new Date(); d0.setDate(d0.getDate() - 7 * 16 + 1 - d0.getDay());
  for (let i = 0; i < 7 * 16 + d0.getDay() + 1 && i < 7 * 17; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); if (d > new Date()) break; days.push(d); }
  const key = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const act = d => { const a = alog[key(d)] || {}; return Object.values(a).reduce((x, y) => x + y, 0); };
  const weak = CONS.filter(c => conQs(c).some(q => srs[q.k] && srs[q.k].b <= 1)).slice(0, 12);
  el.innerHTML = `<h1>Tracker</h1>
  <p class="lede">Everything you've done, in one place. Progress syncs between your phone and computer in the Claude app version; on the website use Settings → Export / Import.</p>
  <div class="stats">
   <div class="stat"><b>${streak()}🔥</b><span>day streak</span></div>
   <div class="stat"><b>${cnt(3)}</b><span>mastered</span></div>
   <div class="stat"><b>${cnt(2)}</b><span>confident</span></div>
   <div class="stat"><b>${cnt(1)}</b><span>learning</span></div>
   <div class="stat"><b>${Object.keys(srs).length}</b><span>questions practised</span></div>
   <div class="stat"><b>${dueQs().length}</b><span>due now</span></div>
   <div class="stat"><b>${PB.filter(p => solved[p.id]).length}/${PB.length}</b><span>coding problems</span></div>
   <div class="stat"><b>${DES.filter(z => done["d-" + z.id]).length}/${DES.length}</b><span>LLD designs</span></div>
  </div>
  <h2>Activity (last 16 weeks)</h2>
  <div class="heat">${days.map(d => { const a = act(d); return `<i class="h${a ? Math.min(4, 1 + Math.floor(a / 6)) : 0}" title="${key(d)}: ${a} actions"></i>`; }).join("")}</div>
  <h2>By domain</h2>
  <div class="scroll"><table class="plist dtab"><tr><th>Domain</th><th>Level reached</th><th>Progress</th><th>Due</th><th>Next up</th></tr>
  ${DOMS.map(d => { const nx = (CBYD[d.id] || []).slice().sort((a, b) => a.lv - b.lv || a.pr - b.pr).find(c => conStatus(c) < 2); const lv = domLevel(d);
    return `<tr><td><a href="#dom-${d.id}">${d.ic} ${esc(d.n)}</a></td><td>${lv >= 0 ? lvBadge(lv) : '<span class="small">—</span>'}</td><td style="min-width:120px">${pbar(Math.round(domScore(d) * 100), 100)}<span class="small">${pct(domScore(d))}</span></td><td>${dueQs(c => c.d === d.id).length || ""}</td><td>${nx ? `<a href="#c-${nx.id}">${esc(nx.n)}</a>` : "✓ all learned"}</td></tr>`; }).join("")}</table></div>
  ${weak.length ? `<h2>Weak spots</h2><p class="meta">Concepts with questions you rated Again or Hard. Re-watch the video, then drill them.</p><div class="clist">${weak.map(crow).join("")}</div><p><button type="button" id="tr-weak" class="go">🃏 Drill weak spots</button></p>` : ""}
  <h2>All concepts</h2>
  <div class="seg" id="tr-st"><button data-v="" class="on">All</button>${STN.map((n, k) => `<button data-v="${k}">${STI[k]} ${n} (${cnt(k)})</button>`).join("")}</div>
  <div class="clist" id="tr-list"></div>`;
  const list = $("#tr-list"), drawList = v => { list.innerHTML = CONS.filter(c => v === "" || conStatus(c) === +v).slice().sort((a, b) => a.d.localeCompare(b.d) || a.lv - b.lv).map(crow).join(""); };
  drawList("");
  $("#tr-st").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("#tr-st button").forEach(x => x.classList.toggle("on", x === b)); drawList(b.dataset.v); });
  const w = $("#tr-weak"); if (w) w.addEventListener("click", () => { DR.mode = "weak"; DR.f = {}; location.hash = "drill"; });
}

// ---------- AI coach ----------
const COACH = {
  concept: { n: "🎯 Concept interview", d: "The AI interviews you on a concept, asks follow-ups based on your answers, then scores you.",
    p: (c) => `${LEARNER}\n\nYou are a senior engineer running a ${c ? "focused" : "mixed"} technical interview${c ? ` on "${c.n}" (${DI[c.d].n})` : " across core CS topics"}. Ask ONE question at a time and wait for my answer. After each answer, give one line of feedback, then ask a deeper follow-up that builds on what I said (like a real interviewer drilling down). After 5 questions, stop and give a scorecard: technical depth, correctness, clarity/structure, communication (each /5), my top 3 gaps, and what to study next. Start now with the first question.` },
  coding: { n: "💻 Coding round (DSA)", d: "A 45-minute style coding interview. The AI plays the interviewer and pushes you to use the method out loud.",
    p: (c, p) => `${LEARNER}\n\nYou are a friendly but realistic interviewer at a product company running a 45-minute coding interview in Python. ${p ? `Use this problem: "${p.t}": ${p.p.replace(/<[^>]+>/g, "")}` : "Pick a medium problem from a common pattern (hash map, two pointers, sliding window, BFS/DFS, heap, binary search or DP)."}\nRun it like a real round: state the problem briefly; wait for me to ask clarifying questions; make me propose a brute force and its Big-O before coding; nudge (don't solve) if I'm stuck for long; ask me to dry-run my code on an example and name edge cases; then ask one follow-up variant. Only one step per message. At the end score me on: problem solving, communication, code quality, testing, Big-O (each /4) with concrete advice. Start by presenting the problem.` },
  hld: { n: "🏗️ System design (HLD)", d: "A system design round: requirements, estimates, API, data model, architecture, deep dives.",
    p: (c) => `${LEARNER}\n\nYou are a system design interviewer. ${c ? `Design topic: ${c.n}.` : "Pick a classic design question suitable for SDE-1/SDE-2 (URL shortener, chat, news feed, rate limiter, notification system...)."} Make me drive: I should clarify functional and non-functional requirements, estimate scale, define the API and data model, draw the high-level design in words, then deep dive. Ask probing questions about bottlenecks, failure modes, consistency, caching and scaling, one at a time. At the end score: requirements, high-level design, deep dives, trade-offs, communication (each /4) and list what a strong candidate would have added. Begin with the problem statement only.` },
  lld: { n: "🧱 Low-level design (LLD)", d: "Machine-coding / OOP round: entities, classes, patterns, and extensibility.",
    p: (c) => `${LEARNER}\n\nYou are running a low-level design (object-oriented design) interview in Python. ${c ? `Problem: ${c.n}.` : "Pick a classic LLD problem (parking lot, elevator, vending machine, library, splitwise, movie booking...)."} Make me: gather requirements, list entities, propose classes with responsibilities and relationships, choose design patterns with reasons, and write the core classes. Ask about extensibility (a new requirement), concurrency, and SOLID. One step per message. Score at the end: requirements, class design, patterns, code quality, extensibility (each /4). Start with the problem statement only.` },
  behav: { n: "🗣️ Behavioural", d: "STAR-based behavioural questions with probing follow-ups.",
    p: () => `${LEARNER}\n\nYou are a hiring manager running a behavioural interview (mix of Amazon Leadership Principles and general questions: conflict, failure, ownership, tight deadline, disagreement, learning something fast). Ask one question at a time. After my answer, probe like a real interviewer ("what exactly did YOU do?", "what was the measurable result?", "what would you do differently?"). After 4 questions give a scorecard using STAR: situation clarity, my actions, results with numbers, reflection (each /5), and rewrite my weakest answer into a strong STAR answer. Start with the first question.` },
  teach: { n: "🎓 Teach me anything", d: "A patient tutor for any tech topic, from zero.",
    p: (c) => `${LEARNER}\n\nBe my patient tutor. ${c ? `Topic: ${c.n} (${DI[c.d].n}).` : "Ask me what I want to learn."} Teach from zero with analogies, then precise details, checking my understanding with a short question every few paragraphs. Keep each message under 250 words and end each with a question for me.` },
  code: { n: "🔍 Review my code", d: "Paste Python code: get a review like a senior engineer would give.",
    p: () => `${LEARNER}\n\nReview the Python code I'll paste next like a senior engineer in an interview: correctness (with a failing input if any), time and space complexity, edge cases, readability and naming, and a cleaner version. Wait for my code.` },
};
function drawCoach() {
  const el = $("#coach");
  el.innerHTML = `<h1>AI coach</h1>
  <p class="lede">Practise the part that books can't teach: answering out loud while someone pushes back. The coach plays the interviewer, follows up on what you actually say, and scores you at the end.</p>
  <div class="call say" id="coach-where"></div>
  <div class="cmodes" id="coach-modes">${Object.entries(COACH).map(([k, m], i) => `<button type="button" data-m="${k}" class="${i ? "" : "on"}"><b>${m.n}</b><span class="small">${m.d}</span></button>`).join("")}</div>
  <div class="filters"><label class="small">Focus on <select id="coach-c"><option value="">Anything (the AI picks)</option>${DOMS.map(d => `<optgroup label="${esc(d.n)}">${(CBYD[d.id] || []).map(c => `<option value="c:${c.id}">${esc(c.n)}</option>`).join("")}</optgroup>`).join("")}<optgroup label="Coding problems">${sortedPB.slice(0, 120).map(p => `<option value="p:${p.id}">${esc(p.t)}</option>`).join("")}</optgroup></select></label></div>
  <div id="coach-ai"></div>`;
  const draw = () => {
    const m = $("#coach-modes .on").dataset.m, v = $("#coach-c").value;
    const c = v.startsWith("c:") ? CI[v.slice(2)] : null, p = v.startsWith("p:") ? PBI[v.slice(2)] : null;
    mountAI($("#coach-ai"), {
      title: COACH[m].n, chat: true, input: true, rows: 4, button: "Start",
      placeholder: "Press Start, then answer here. Tip: say your answer out loud first, then type the gist. Ctrl+Enter sends.",
      prompt: (t, first) => first ? COACH[m].p(c, p) + (t ? "\n\nMy first message: " + t : "") : t,
      after: ctl => { const go = $("#coach-ai .ai-go"); go.addEventListener("click", () => setTimeout(() => ctl.setButton("Send"), 0)); },
    });
  };
  const where = () => { $("#coach-where").innerHTML = AI.ready ? "<b>Live:</b> Claude runs inside this page. Your conversation isn't saved." : "<b>On the website,</b> the coach builds the interviewer prompt for you: press <b>Copy prompt</b> (or <b>Open in Claude</b>) and continue the conversation there. In the Claude app version of this course the coach runs right here."; };
  where(); AI.onReady(where);
  $("#coach-modes").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("#coach-modes button").forEach(x => x.classList.toggle("on", x === b)); draw(); });
  $("#coach-c").addEventListener("change", draw);
  draw();
}

// ---------- Trends ----------
function drawTrends() {
  const el = $("#trends"), cats = [...new Set(TRENDS.map(t => t.cat))];
  el.innerHTML = `<h1>Stay ahead: tech & AI trends</h1>
  <p class="lede">What engineers are actually adopting, why it matters, and how to try it in an evening. Curated list as of <b>${esc(TRENDS_ASOF)}</b>, plus a live briefing from the AI with web search.</p>
  <div id="tr-ai"></div>
  <h2>Your weekly “stay ahead” routine (30 minutes)</h2>
  <ol class="rules">${TREND_ROUTINE.map(x => `<li>${x}</li>`).join("")}</ol>
  ${cats.map(cat => `<h2>${esc(cat)}</h2><div class="tgrid">${TRENDS.filter(t => t.cat === cat).map(t => `<div class="tcardx"><div class="row"><b>${esc(t.n)}</b>${t.hot ? '<span class="pp p1">Hot</span>' : ""}</div><p>${t.what}</p><p class="small"><b>Why it matters:</b> ${t.why}</p>${t.tryit ? `<p class="small"><b>Try it:</b> ${t.tryit}</p>` : ""}${t.link ? `<a class="small" href="${t.link}" target="_blank" rel="noopener">Learn more ↗</a>` : ""}</div>`).join("")}</div>`).join("")}
  <h2>Where to follow, without drowning</h2><ul class="tutors">${TREND_SOURCES.map(([n, w, h]) => `<li><b><a href="${h}" target="_blank" rel="noopener">${esc(n)} ↗</a></b><span>${w}</span></li>`).join("")}</ul>`;
  mountAI($("#tr-ai"), {
    title: "Live briefing: what changed recently?", input: true, rows: 2, button: "Get the briefing", webSearch: true,
    placeholder: "Optional focus, e.g. “AI coding tools”, “Python ecosystem”, “databases”, “GPUs”. Leave empty for everything.",
    prompt: t => `Today is ${new Date().toDateString()}. Give a concise briefing for a software engineer who wants to stay ahead of the curve${t ? `, focused on: ${t}` : " across AI models and tools, AI coding assistants and agents, programming languages and frameworks, cloud/infra, databases, and hardware"}. Search the web for news from the last 30–60 days. For each of 8–10 items: what it is (1 line), why it matters for working engineers (1 line), and a concrete way to try it this week. Then list 3 skills worth learning now and why. Prefer primary sources (official blogs, release notes). Be factual; say when something is a rumour or unconfirmed.`,
  });
}

// ---------- Strategy ----------

// ---------- boot ----------
// content/atlas/x-*.js extend existing lessons with MORE({id, deep, ex, q, keys}).
// New questions go after the existing ones, so saved review progress keeps its keys.
function applyMore() {
  const by = Object.fromEntries(CONS.map(c => [c.id, c]));
  for (const m of MOREQ) {
    const c = by[m.id]; if (!c) { console.warn("MORE for unknown concept", m.id); continue; }
    if (m.q) c.q = (c.q || []).concat(m.q);
    if (m.ex) c.ex = (c.ex || []).concat(m.ex);
    if (m.deep) c.deep = (c.deep || "") + m.deep;
    if (m.keys) c.keys = (c.keys || []).concat(m.keys);
    if (m.ex0) c.ex = m.ex0.concat(c.ex || []);
    if (m.lead) c.lead = (c.lead || "") + m.lead;
    for (const k of ["obj", "pit", "chk"]) if (m[k]) c[k] = (c[k] || []).concat(m[k]);
    for (const k in m.fx || {}) { const q = (c.q || [])[k]; if (q) q.f = (q.f || []).concat(m.fx[k]); else console.warn("MORE fx: no question", m.id, k); }
  }
}
// content/practice/*.js: PRAC(id, {q: [[question, answer]], x: [[title, task, solution]], lc: [LeetCode slugs]}).
function applyPrac() {
  const by = Object.fromEntries(CONS.map(c => [c.id, c]));
  for (const id in PRACS) { const c = by[id], o = PRACS[id]; if (!c) { console.warn("PRAC for unknown concept", id); continue; } c.xr = o.x || []; c.lc = o.lc || []; }
}
function atlasBoot() {
  atlasLoad(); applyMore(); applyPrac();
  CI = Object.fromEntries(CONS.map(c => [c.id, c])); DI = Object.fromEntries(DOMS.map(d => [d.id, d]));
  CBYD = {}; for (const c of CONS) (CBYD[c.d] = CBYD[c.d] || []).push(c);
  $("#home")._onShow = drawHome; $("#atlas")._onShow = drawAtlas; $("#drill")._onShow = drawDrill;
  $("#tracker")._onShow = drawTracker; $("#coach")._onShow = drawCoach; $("#trends")._onShow = drawTrends;
  XROUTES.push({ pre: "dom-", sec: "domain", ok: id => !!DI[id], open: id => openDomain(id) });
  courseBoot();
  XROUTES.push({ pre: "c-", sec: "concept", ok: id => !!CI[id.split("/")[0]], open: id => { const [cid, sub] = id.split("/"); openConcept(cid, sub); } });
}
