// Motion in the logo's own language. The mark is one shape that rises in two soft steps, from the lower left to the upper right.
// So: things arrive the same way, in two beats. Waiting climbs an endless staircase of the same leaves. A success joins the two
// leaves into the mark. Celebrations are leaves, never confetti. The styles are in css/site.css ("the motion kit").
//   Lgo("busy", 40)        the logo as a tile, 40 px; busy: it climbs while something loads. Lgo("join"): its two leaves join, for a success
//   Motion.enter(view)     a page appears: its first blocks rise one after the other, later ones as they scroll into view
//   Motion.burst(el)       leaves fly up from an element
//   Motion.swap(fn, x, y)  the page changes its look: the new one grows out of the point as a leaf
//   Num(43)                a number that counts up (the text itself is always the final number)
// Settings → Appearance → Animations decides: "full" is everything, "reduced" only fades, "off" nothing.
const MARK = "M18 81A3 3 0 0 1 15 78V65A22 22 0 0 1 37 43A6 6 0 0 0 43 37A22 22 0 0 1 65 15H78A3 3 0 0 1 81 18V31A22 22 0 0 1 59 53A6 6 0 0 0 53 59A22 22 0 0 1 31 81Z";
// The same shape going on for ever: leaf k is the lower leaf of the mark, moved k times by (28, -28). Moving the whole path by
// (-28, 28) gives the same picture again, so a loop never shows a seam. index.html has this path too, for the start screen.
const STAIRS = (() => {
  const A = -2, B = 3, at = (x, y, k) => `${x + 28 * k} ${y - 28 * k}`;
  let d = `M${at(15, 81, A)}L${at(15, 65, A)}`;
  for (let k = A; k <= B; k++) d += `A22 22 0 0 1 ${at(37, 43, k)}` + (k < B ? `A6 6 0 0 0 ${at(43, 37, k)}` : "");
  d += `L${at(53, 43, B)}L${at(53, 59, B)}`;
  for (let k = B; k >= A; k--) d += `A22 22 0 0 1 ${at(31, 81, k)}` + (k > A ? `A6 6 0 0 0 ${at(25, 87, k)}` : "");
  return d + "Z";
})();
// the two leaves on their own, for the moment they join
const LEAVES = ["M18 81A3 3 0 0 1 15 78V65A22 22 0 0 1 37 43H50A3 3 0 0 1 53 46V59A22 22 0 0 1 31 81Z", "M46 53A3 3 0 0 1 43 50V37A22 22 0 0 1 65 15H78A3 3 0 0 1 81 18V31A22 22 0 0 1 59 53Z"];
const Lgo = (cls = "", size) => `<span class="lgo${cls ? " " + cls : ""}"${size ? ` style="--s:${size}px"` : ""} aria-hidden="true"><svg viewBox="0 0 96 96">${/join/.test(cls) ? LEAVES.map((d, i) => `<path class="l${i + 1}" d="${d}"/>`).join("") : `<path class="up" d="${STAIRS}"/>`}<path class="mk" d="${MARK}"/></svg></span>`;
const nf = n => n.toLocaleString("en");   // a number the way every page writes it: 2,576
const inTime = ms => ms < 1000 ? ms + " ms" : (ms / 1000).toFixed(1) + " s";   // how long a run took: 32 ms, 8.9 s
const Num = n => n > 999 ? nf(n) : `<span class="num" style="--to:${Math.round(n)}"><span class="vh">${n}</span></span>`;

const Motion = {
  EASE: "cubic-bezier(.22,1,.36,1)",
  full: () => document.documentElement.dataset.anim === "full" && !document.hidden,
  some: () => document.documentElement.dataset.anim !== "off",
  // one block arrives: a soft first step, then the rest of the way
  rise(el, i = 0, far = 1) {
    return el.animate([{ opacity: 0, transform: `translate(${-7 * far}px,${16 * far}px)` }, { opacity: .75, transform: `translate(${-2 * far}px,${5 * far}px)`, offset: .38 }, { opacity: 1, transform: "none" }], { duration: 480, delay: i * 34, easing: this.EASE, fill: "backwards" });
  },
  // what counts as one block inside a list or a grid
  LISTS: ".chcards,.llist,.stats,.todo,.cards,.dgrid,.tgrid,.cmodes,.plvls,.ladder,.grid2,.lesson,.lvl,.hero,.cphero,.cpart,.tds,.hiw,.idx,.home-g>div,.lvlegend,.themes",
  ITEMS: ".chcard,.lrow,.tdh,.tdo,.stat,.dcard,.tcard,.card,.tcardx,.cphero,.phase,.parth,.partprog,.vcard,.wex,.plvl,.mcq,.chk,.landed,.recall1,.donecard,.cpcard,.pz-box,.lquick,.hook,.lgoal,.warm,.faq details,.csteps>li,.fcard,.aibox,.lstep,.call,.eli5,.heatw,.dtab",
  io: null, view: null,
  enter(view) {
    if (this.io) this.io.disconnect(); this.io = null; this.view = view;
    if (!view || !this.full()) {
      // Gentle: a page fades in by its style when it is shown. One that takes the place of another of its kind (the next lesson, the next problem) was shown all along
      if (view && this.some() && !document.hidden && !view.getAnimations().length) (view.querySelector("#ws-left") || view).animate({ opacity: [0, 1] }, { duration: 200, easing: "ease-out" });
      return;
    }
    if (view._enter) return view._enter(); // a page of fixed panes (the problem page) brings its own arrival
    const H = innerHeight, first = [];
    const take = (box, deep) => { for (const e of box.children) { if (first.length > 15) return; const r = e.getBoundingClientRect(); if (!r.height || r.bottom < 0) continue; if (r.top > H) return; if (deep < 2 && e.matches(this.LISTS) && e.childElementCount > 1) take(e, deep + 1); else first.push(e); } };
    take(view, 0); first.forEach((e, i) => this.rise(e, Math.min(i, 9)));
    // further down: each block rises once, when it comes into view from below
    if (!("IntersectionObserver" in window)) return;
    const seen = new Set(first), io = this.io = new IntersectionObserver(list => { let i = 0; for (const x of list) { if (!x.isIntersecting) continue; io.unobserve(x.target); if (x.boundingClientRect.top > innerHeight * .55 && this.full()) this.rise(x.target, Math.min(i++, 5)); } }, { rootMargin: "0px 0px -2% 0px" });
    let n = 0; for (const e of view.querySelectorAll(this.ITEMS)) { if (n > 240) break; if (seen.has(e) || e.closest("details:not([open])") || e.parentElement.closest(this.ITEMS)) continue; if (e.getBoundingClientRect().top > H) { io.observe(e); n++; } }
  },
  // leaves fly up and to the right, in two waves, in the course's colours
  burst(from, n = 14) {
    if (!from || !from.getClientRects().length || !this.full()) return;   // you've gone on to another page: it has no place there
    const r = from.getBoundingClientRect(), cx = r.left + Math.min(r.width / 2, 120), cy = r.top + r.height / 2, C = ["var(--ac)", "var(--spark)", "var(--ok)", "var(--acline)"];
    for (let i = 0; i < n; i++) {
      const e = document.createElement("i"), s = 8 + Math.random() * 9, a = (-150 + 180 * ((i + Math.random() * .7) / n)) * Math.PI / 180, d = 54 + Math.random() * 64, x = Math.cos(a) * d + 16, y = Math.sin(a) * d - 14, t = Math.random() * 80 - 40;
      e.className = "leaf"; e.style.cssText = `left:${cx - s / 2}px;top:${cy - s / 2}px;width:${s}px;height:${s}px;background:${C[i % C.length]}`; document.body.appendChild(e);
      const w = i % 2 * 90, k = e.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: `translate(${x * .55}px,${y * .55}px) scale(1) rotate(${t * .4}deg)`, opacity: 1, offset: .32 }, { transform: `translate(${x}px,${y}px) scale(.9) rotate(${t}deg)`, opacity: 1, offset: .62 }, { transform: `translate(${x * 1.12}px,${y + 26}px) scale(.5) rotate(${t * 1.5}deg)`, opacity: 0 }], { duration: 950, delay: w, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" });
      k.onfinish = k.oncancel = () => e.remove();
    }
  },
  // the look changes (theme, accent): the new page grows out of (x, y) in the shape of a leaf
  swap(fn, x = innerWidth / 2, y = innerHeight / 2) {
    // the next colour while the last one still grows: shown at once, inside what grows
    if (this.growing) { fn(); return; }
    if (!document.startViewTransition || !this.full()) { fn(); return; }
    const t = this.growing = document.startViewTransition(fn), W = innerWidth, H = innerHeight;
    let grow = null; t.ready.then(() => { grow = document.documentElement.animate({ clipPath: [`inset(${y}px ${W - x}px ${H - y}px ${x}px round 60px 10px)`, `inset(${y * .5}px ${(W - x) * .5}px ${(H - y) * .5}px ${x * .5}px round 34vmax 5vmax)`, `inset(0px 0px 0px 0px round 0px 0px)`] }, { duration: 640, easing: "cubic-bezier(.45,.05,.2,1)", pseudoElement: "::view-transition-new(root)" }); }).catch(() => {});
    // while it grows, the browser gives every press to the page as a whole and not to a button. So a press ends the growing, and then what lies under it gets the press
    // It ends by finishing its animation: t.skipTransition() in the middle of it crashes the tab in Chrome 158
    const press = e => { if (e.target === document.documentElement) { if (grow) grow.finish(); t.finished.then(() => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && (el.closest("button,a,label,summary,input,select") || el); if (b && b.click) b.click(); }); } };
    addEventListener("click", press, true); t.finished.finally(() => { this.growing = null; removeEventListener("click", press, true); }).catch(() => {});
  },
};
const burst = el => Motion.burst(el);
