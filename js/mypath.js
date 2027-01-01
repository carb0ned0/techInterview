// The window where you choose your own path: which chapters, and in which order. app.js fetches this file when it's asked for the first time
// ("Edit your path" on Today, in the tracker, the menu, the search and the settings). What is chosen here is read by myPath() in js/course.js.
//   PATHED.open()
const PATHED = (() => {
  // somewhere to start: the areas a goal needs. The chapters that teach them come in the order of the course
  const GOALS = [
    ["Everything", null],
    ["Coding round", "method py dsa pydeep behav"],
    ["System design round", "method db net os hld dist behav"],
    ["Backend developer", "method py swe dsa lld db net os hld dist web cloud sec behav"],
    ["Web and mobile", "method py swe dsa net web mobile sec behav"],
    ["AI and machine learning", "method py dsa:0-1 pydeep ml llm data behav"],
    ["Interview skills only", "method behav career"],
  ];
  let D = null, all = [], L = [];   // L: the chosen chapters, in their order
  const fits = (ch, g) => !g || g.split(" ").some(x => (ch.ch.sel || []).some(s => s === x || s.split(":")[0] === x));
  const goal = g => all.filter(ch => fits(ch, g));
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), sorted = () => L.every((ch, i) => !i || all.indexOf(L[i - 1]) < all.indexOf(ch));
  const s = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  function build() {
    D = document.createElement("dialog"); D.id = "pathdlg"; D.className = "pathdlg"; D.setAttribute("aria-labelledby", "pd-h");
    D.innerHTML = `<div class="pdh"><h3 id="pd-h">Your path</h3><p>Choose what you want to learn, and in which order. Today and Continue follow it. Every other lesson stays open, and your progress is kept.</p>
      <button type="button" class="icon dx" data-x aria-label="Close without saving">${Ic("close")}</button></div>
      <div class="pdb"><div class="pdg" role="group" aria-label="Start from a goal">${GOALS.map(([n], i) => `<button type="button" data-goal="${i}">${n}</button>`).join("")}</div>
      <div class="seg pdt" role="group" aria-label="Show"><button type="button" data-tab="0">Choose</button><button type="button" data-tab="1">Put in order</button></div>
      <div class="pdc"><section aria-labelledby="pd-a"><h4 id="pd-a">Chapters</h4><div class="pdall">${courseTree().map(P => `<fieldset><legend><label><input type="checkbox" data-part="${P.pi}"><b>${esc(P.p.n)}</b></label></legend>${P.ch.map(ch => `<label><input type="checkbox" data-ch="${ch.no}"><span>${esc(ch.ch.n)}</span><em>${ch.ls.length}<span class="vh"> lessons</span></em></label>`).join("")}</fieldset>`).join("")}</div></section>
      <section aria-labelledby="pd-o"><h4 id="pd-o">Your order <button type="button" class="lnk" data-sort>Back to the course's order</button></h4><ol class="pdo"></ol></section></div>
      <div class="pdl"><b id="pd-l">Show it as a line</b><div class="seg" role="group" aria-labelledby="pd-l">${[["today", "On Today"], ["side", "In the menu"], ["both", "Both"], ["off", "Off"]].map(([v, n]) => `<button type="button" data-line="${v}">${n}</button>`).join("")}</div></div></div>
      <div class="pdf"><i class="vh" role="status" id="pd-s"></i><span role="status" id="pd-n"></span><button type="button" data-x>Cancel</button><button type="button" class="go" data-save>Save</button></div>`;
    document.body.append(D);
    D.addEventListener("pointerdown", e => { D._on = e.target; });
    D.addEventListener("cancel", e => { if (D._drop) { e.preventDefault(); D._drop(true); } });   // Escape while a row is dragged: the row goes back
    D.addEventListener("close", () => { if (D._drop) D._drop(true); });
    D.addEventListener("click", e => {
      const b = e.target.closest("button"); if (e.target === D && D._on === D && same(L, D._had) && D._line === SET.line) return D.close(); if (!b) return;   // beside the window: closes it, unless something was chosen
      if (b.dataset.x !== undefined) D.close();
      else if (b.dataset.save !== undefined) save();
      else if (b.dataset.goal) { L = goal(GOALS[b.dataset.goal][1]); draw(); }
      else if (b.dataset.sort !== undefined) { L.sort((a, c) => a.no - c.no); draw(); $(".pdo button:not(:disabled)", D).focus({ preventScroll: true }); }
      else if (b.dataset.tab) { D._ord = +b.dataset.tab; marks(); }
      else if (b.dataset.line) { D._line = b.dataset.line; marks(); }
      else if (b.dataset.mv) { const no = +b.closest("li").dataset.no, i = L.findIndex(ch => ch.no === no); move(i, i + +b.dataset.mv, b.dataset.mv); }
    });
    D.addEventListener("change", e => {
      const t = e.target, P = t.dataset.part !== undefined ? courseTree()[t.dataset.part].ch : [all.find(ch => ch.no === +t.dataset.ch)];
      for (const ch of P) { if (!t.checked) L = L.filter(x => x !== ch); else if (!L.includes(ch)) { const i = sorted() ? L.findIndex(x => x.no > ch.no) : -1; L.splice(i < 0 ? L.length : i, 0, ch); } }   // in the order of the course for as long as that is yours too, else at the end
      draw();
    });
    $(".pdo", D).addEventListener("pointerdown", drag);
  }
  // the row stays under your finger, or the keyboard on its button
  function move(i, to, dir) {
    if (to < 0 || to >= L.length) return; const [ch] = L.splice(i, 1); L.splice(to, 0, ch); const was = tops(); draw(); slide(was);
    const li = $(`.pdo li[data-no="${ch.no}"]`, D), b = $(`[data-mv="${dir}"]`, li); (b.disabled ? $("[data-mv]:not(:disabled)", li) : b).focus({ preventScroll: true }); li.scrollIntoView({ block: "nearest" }); tell(`${ch.ch.n}: now number ${to + 1} of ${L.length}`);
  }
  const tops = () => new Map($$(".pdo li", D).map(li => [li.dataset.no, li.getBoundingClientRect().top]));
  function slide(was, not) { if (Motion.full()) for (const li of $$(".pdo li", D)) { const y = was.get(li.dataset.no) - li.getBoundingClientRect().top; if (li !== not && y) li.animate([{ transform: `translateY(${y}px)` }, { transform: "none" }], { duration: 200, easing: Motion.EASE }); } }
  // Drag a row by its handle. The list is put in order while you drag, and scrolls when you come near an edge
  function drag(e) {
    const g = e.target.closest(".pdgrip"); if (!g || e.button || D._drop) return; e.preventDefault();
    const li = g.closest("li"), ol = li.parentNode, box = $(".pdb", D), off = e.clientY - li.getBoundingClientRect().top; let y = e.clientY, raf = 0;
    li.classList.add("drag"); ol.setPointerCapture(e.pointerId); if (typeof haptic === "function") haptic("press");
    const step = () => {
      const R = box.getBoundingClientRect(), d = y < R.top + 48 ? -8 : y > R.bottom - 48 ? 8 : 0; if (d) box.scrollTop += d;
      li.style.transform = ""; const top = y - off, mid = top + li.offsetHeight / 2 - R.top - box.clientTop + box.scrollTop, before = [...ol.children].find(x => x !== li && mid < x.offsetTop + x.offsetHeight / 2) || null;   // where a row belongs, not where it is while it slides
      if (li.nextElementSibling !== before) { const was = tops(); ol.insertBefore(li, before); slide(was, li); }
      li.style.transform = `translateY(${top - li.getBoundingClientRect().top}px)`; raf = requestAnimationFrame(step);
    };
    const end = back => { if (!D._drop) return; cancelAnimationFrame(raf); if (!back) { step(); cancelAnimationFrame(raf); } D._drop = ol.onpointermove = ol.onpointerup = ol.onpointercancel = null; li.style.transform = ""; li.classList.remove("drag"); if (!back) L = $$("li", ol).map(x => all.find(ch => ch.no === +x.dataset.no)); draw(); };
    const mine = f => x => { if (x.pointerId === e.pointerId) f(x); };   // the list listens, not the row: a row that changes places loses the finger
    D._drop = end; ol.onpointermove = mine(x => { y = x.clientY; }); ol.onpointerup = mine(x => { y = x.clientY; end(); }); ol.onpointercancel = mine(() => end(true)); raf = requestAnimationFrame(step);
  }
  const say = t => { $("#pd-n", D).textContent = t; }, tell = t => { $("#pd-s", D).textContent = t; };
  function marks() { $(".pdc", D).classList.toggle("ord", !!D._ord); $$(".pdt button", D).forEach((b, i) => { b.classList.toggle("on", i === D._ord); b.setAttribute("aria-pressed", i === D._ord); });
    $$("[data-line]", D).forEach(b => { const on = b.dataset.line === D._line; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); }
  function draw() {
    $$("[data-ch]", D).forEach(x => { x.checked = L.some(ch => ch.no === +x.dataset.ch); });
    $$("[data-part]", D).forEach(x => { const P = courseTree()[x.dataset.part].ch, n = P.filter(ch => L.includes(ch)).length; x.checked = n === P.length; x.indeterminate = n > 0 && n < P.length; });
    $$("[data-goal]", D).forEach(b => { const on = same(L, goal(GOALS[b.dataset.goal][1])); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("[data-sort]", D).hidden = sorted();
    $(".pdo", D).innerHTML = L.map((ch, i) => { const X = chState(ch); return `<li data-no="${ch.no}" class="${X.done ? "ok" : X.s ? "part" : ""}"><span class="pdgrip" aria-hidden="true" title="Drag to move"></span><span class="pdn"><b>${esc(ch.ch.n)}</b><span class="small">${X.done ? "Finished" : X.all ? "Checkpoint left" : X.d ? `${X.d} of ${X.n} lessons done` : s(X.n, "lesson")}</span></span><button type="button" class="icon" data-mv="-1" aria-label="Move ${esc(ch.ch.n)} up"${i ? "" : " disabled"}>${Ic("chevd")}</button><button type="button" class="icon" data-mv="1" aria-label="Move ${esc(ch.ch.n)} down"${i < L.length - 1 ? "" : " disabled"}>${Ic("chevd")}</button></li>`; }).join("") || `<li class="none">Tick a chapter, and it appears here.</li>`;
    $("[data-save]", D).disabled = !L.length; say(L.length ? `${s(L.length, "chapter")}, ${s(L.reduce((a, ch) => a + ch.ls.length, 0), "lesson")}` : "Choose at least one chapter");
    marks();
  }
  function save() {
    const whole = same(L, all), had = store.get("mypath", {}).c;
    if (!whole || had && had.length) store.set("mypath", { c: whole ? [] : L.map(chKey) });   // the whole course is an empty list, so that chapters added later belong to it
    if (D._line !== SET.line) { SET.line = D._line; saveSettings(); setupSettings.mark(); }
    D.close(); drawNavNow(); refreshView(); freshNav();
    if (!document.activeElement || document.activeElement === document.body) { const v = $(".view.on"); landOn(v && ($("[data-path-edit]", v) || $("h1", v))); }   // the button that opened this was drawn anew
    toast(whole ? "Your path is the whole course." : `Your path is saved: ${s(L.length, "chapter")}.`);
  }
  return { open() { if (!D) build(); if (D.open) return; all = courseChapters(); L = [...myPath().ch]; D._had = [...L]; D._line = SET.line; D._ord = 0; draw(); D.showModal(); $(".pdb", D).scrollTop = 0; } };
})();
