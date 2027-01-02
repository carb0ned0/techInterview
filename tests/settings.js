// Checks the Settings panel and the guided lessons.
// Usage: node tests/settings.js [path-to-html]
// Needs: npm i playwright && npx playwright install chromium.
const { browser: engine, phone } = require("./browser"), { serve } = require("./serve");
const path = require("path");

const file = process.argv.find(a => a.endsWith(".html"));
let failures = 0;
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || extra === undefined ? "" : "  →  " + JSON.stringify(extra))); if (!ok) failures++; };
const LESSON_TOPICS = ["warm", "arrays", "strings", "two", "window", "stack"];

(async () => {
  // One check reloads the page. Under load Chromium sometimes gives a reloaded file:// page empty storage, so the site gets a real address on this computer.
  const site = file ? null : await serve(path.join(__dirname, "..")), URL = site ? site.url : "file://" + path.resolve(file);
  const browser = await engine.launch(), noSW = { serviceWorkers: "block" };   // installing and updating are checked by tests/pwa.js
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", e => errors.push(e.message));
  pg.on("dialog", d => d.accept());
  await pg.goto(URL + "#roadmap");
  await pg.waitForTimeout(400);

  const setOpt = async (tab, key, value) => {
    if (!(await pg.isVisible("#settings[open]"))) await pg.click("#set-btn");
    await pg.click(`#set-tabs [data-tab="${tab}"]`);
    await pg.click(`#set-body [data-set="${key}"] button[data-v='${JSON.stringify(value)}']`);
    await pg.waitForFunction(([k, v]) => JSON.stringify(SET[k]) === v, [key, JSON.stringify(value)], { timeout: 3000 });   // a new theme or accent grows over the page, so it is there a moment later
  };
  const html = () => pg.evaluate(() => {
    const r = document.documentElement, cs = getComputedStyle(r);
    return { cls: [...r.classList], theme: r.dataset.theme, anim: r.dataset.anim, font: r.dataset.font, width: r.dataset.width, density: r.dataset.density,
      y: cs.getPropertyValue("--ac").trim(), tfs: cs.getPropertyValue("--tfs").trim() };
  });

  console.log("1. The top bar has no install button; Settings has tabs");
  check(await pg.locator("header #install-btn, header .hinstall").count() === 0, "no install button in the top bar");
  await pg.click("#set-btn");
  const tabs = await pg.$$eval("#set-tabs button", b => b.map(x => x.dataset.tab));
  check(JSON.stringify(tabs) === JSON.stringify(["look", "layout", "editor", "practice", "learn", "find", "data"]), "seven settings tabs", tabs);
  const odd = await pg.$$eval("#set-body .srow", R => R.filter(r => { const g = r.querySelector("[aria-labelledby]"), t = g && document.getElementById(g.getAttribute("aria-labelledby")); return !r.querySelector("button,input") || g && !(t && t.textContent.trim()) || /undefined|\[object|(true|false),/.test(r.textContent); }).map(r => r.textContent.trim().slice(0, 60)));
  check(!odd.length, "every row has a control with a name, and plain words", odd);
  await pg.click('#set-tabs [data-tab="data"]');
  check(await pg.locator("#set-install-row").isVisible(), "the install option lives in Settings › Data & app");

  await pg.keyboard.press("Escape");
  await pg.click("#set-btn");
  const at = () => pg.evaluate(() => { const a = document.activeElement, t = document.querySelector("#set-tabs .on"); return { focus: a.id || a.tagName, on: t.dataset.tab, shown: [...document.querySelectorAll("#set-body .stab")].filter(x => x.offsetParent).map(x => x.dataset.tab).join(), stops: document.querySelectorAll('#set-tabs [tabindex="0"]').length, inside: !!a.closest("#set-body") }; });
  let k = await at(); check(k.on === "data" && k.focus === "stab-data", "opening Settings again starts at the section you left, with the keyboard on it", k);
  await pg.keyboard.press("Home"); await pg.keyboard.press("ArrowDown"); k = await at();
  check(k.on === "layout" && k.shown === "layout" && k.focus === "stab-layout" && k.stops === 1, "Home and the arrow keys choose a section, and the list is one stop for the Tab key", k);
  await pg.keyboard.press("ArrowUp"); await pg.keyboard.press("ArrowUp"); k = await at(); check(k.on === "data", "above the first section comes the last", k);
  await pg.keyboard.press("Home"); await pg.keyboard.press("Tab"); k = await at(); check(k.inside && k.shown === "look", "the Tab key goes on to the settings of that section", k);
  await pg.click('#set-tabs [data-tab="editor"]');
  const sw = pg.getByRole("switch", { name: "Line numbers" }), ln = async () => [await sw.getAttribute("aria-checked"), await pg.evaluate(() => SET.ln)].join();
  const l0 = await ln(); await pg.click("#st-ln"); const l1 = await ln(); await sw.press("Space"); check(l0 === "true,true" && l1 === "false,false" && await ln() === l0, "a switch has a name, and the words beside it and the Space key work it", [l0, l1]);
  await setOpt("learn", "form", "quick"); const h1 = await pg.innerText("#sh-form"); await setOpt("learn", "form", "read"); const h2 = await pg.innerText("#sh-form");
  check(/^Two minutes/.test(h1) && /^The full text/.test(h2), "the line under a title explains the choice that is on", [h1, h2]);
  const mirror = () => pg.isVisible('#set-body [data-set="vinst"]'), m0 = await mirror(); await setOpt("learn", "vsrc", "inv"); const m1 = await mirror(); await setOpt("learn", "vsrc", "auto");
  check(!m0 && m1 && !await mirror(), "the mirror servers show only for Mirror", [m0, m1]);
  await pg.keyboard.press("Escape"); await pg.waitForSelector("#settings", { state: "hidden" }); check(await pg.evaluate(() => document.activeElement.id) === "set-btn", "Escape closes Settings, and the focus goes back to its button");
  const names = go => pg.evaluate(go => { drawUpd(go ? "ready" : "idle"); return ["#set-btn", '#set-tabs [data-tab="data"]'].map(q => document.querySelector(q).getAttribute("aria-label")).join("|"); }, go), n1 = await names(true), n0 = await names(false);
  check(n1 === "Settings: a new version is ready|Data & app: a new version is ready" && n0 === "Settings|Data & app", "a new version that waits is said in words where its leaf is", [n1, n0]);
  // the screen changes while a window is open: the phone is turned, the browser's window made smaller, the page enlarged to 400 %
  { const c = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW }), p = await c.newPage(), off = [], see = async (W, look) => { for (const [w, h] of W) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(200); const r = await p.evaluate(look); if (r) off.push(`${w} x ${h}: ${r}`); } };
    p.on("pageerror", e => errors.push(e.message)); await p.goto(URL + "#solve-h1"); await p.waitForSelector("#ws-timer"); await p.evaluate(() => { SET.anim = "off"; saveSettings(); OPEN_SETTINGS("data"); });
    await see([[720, 450], [390, 844], [844, 390], [390, 844], [320, 256]], () => { const at = q => document.querySelector(q).getBoundingClientRect(), t = at("#set-tabs .on"), f = at("#settings .setfoot"); return t.left < 0 || t.right > innerWidth ? "the name of the section is out of sight" : f.top < at("#spane-data .setg:last-child").bottom ? "the last line lies over the settings" : ""; });
    await p.evaluate(() => { document.querySelector("#settings").close(); document.querySelector("#keys").showModal(); });
    await see([[844, 390], [568, 320], [320, 256]], () => { const d = document.querySelector("#keys"), r = d.querySelector(".dx").getBoundingClientRect(), g = d.querySelector(".kgrid"); return r.top < 0 || r.bottom > innerHeight ? "the shortcuts can't be closed by a press" : g.clientHeight < 80 || d.scrollHeight > d.clientHeight + 1 ? "the list of shortcuts has no room" : ""; });
    await p.evaluate(() => { document.querySelector("#keys").close(); document.querySelector("#ws-timer").click(); });
    const card = () => { const r = document.querySelector("#ws-tpop").getBoundingClientRect(); return !r.width || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight ? "the timer's card is cut off" + (document.dir && " (right to left)") : ""; };
    await see([[1000, 700], [844, 390], [667, 375], [640, 360], [360, 740]], card); await p.evaluate(() => { document.dir = "rtl"; }); await see([[1000, 700], [640, 360], [360, 740]], card); await p.evaluate(() => document.documentElement.removeAttribute("dir"));
    check(!off.length, "Settings, the shortcuts and the timer's card stay whole when the screen changes under them", off);
    // as low as a phone with its keyboard open, but nothing here is a keyboard
    await p.setViewportSize({ width: 360, height: 197 }); const ways = []; for (const v of ["code", "res", "desc"]) { ways.push(await p.click(`#ws-mob [data-v="${v}"]`, { timeout: 3000 }).then(() => v, () => "no way to " + v)); if (v === "code") ways.push(await p.isVisible("#ws-run")); }
    check(ways.join() === "code,true,res,desc", "a problem enlarged to 400 % keeps the way to its code, with Run, and to its tests", ways); await c.close(); }

  console.log("2. Each setting applies at once");
  // while a new look grows over the page, the browser gives every press to the page as a whole
  { const c = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW }), p = await c.newPage(); p.on("pageerror", e => errors.push(e.message)); await p.goto(URL + "#roadmap"); await p.waitForTimeout(400);
    await p.evaluate(() => { SET.anim = "full"; saveSettings(); OPEN_SETTINGS("look"); }); await p.waitForTimeout(800); const at = v => p.evaluate(v => { const r = document.querySelector(`#set-body [data-set="theme"] [data-v='"${v}"']`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, v);
    const nord = await at("nord"); await p.mouse.click(...await at("dark")); await p.waitForFunction(() => document.getAnimations().some(a => /new\(root\)/.test(a.effect.pseudoElement || "")), null, { timeout: 3000, polling: 20 }).catch(() => {}); await p.mouse.click(...nord); await p.waitForTimeout(1200);
    const now = await p.evaluate(() => [SET.theme, document.documentElement.dataset.skin, document.querySelector('#set-body [data-set="theme"] .on').dataset.v].join()); check(now === 'nord,nord,"nord"', "a second theme pressed while the first still grows is not lost", now); await c.close(); }
  await setOpt("look", "theme", "dark");
  await setOpt("look", "accent", "blue");
  await setOpt("look", "ts", "xl");
  await setOpt("look", "font", "atkinson");
  await setOpt("look", "density", "compact");
  await setOpt("look", "width", "wide");
  await setOpt("look", "anim", "off");
  let h = await html();
  check(h.theme === "dark", "theme → dark", h.theme);
  check(!(await pg.$("#theme-btn")) && await pg.isVisible("#sync-btn"), "the top bar has a sync button and no dark-mode button");
  for (const [t, fam, bg] of [["amoled", "dark", "#000"], ["nord", "dark", "#2e3440"], ["sepia", "light", "#f6efe1"], ["forest", "light", "#f3f8f2"]]) {
    await setOpt("look", "theme", t);
    const got = await pg.evaluate(() => { const r = document.documentElement; return [r.dataset.theme, r.dataset.skin, getComputedStyle(r).getPropertyValue("--bg").trim(), document.querySelector('meta[name="theme-color"]').content]; });
    check(got[0] === fam && got[1] === t && got[2] === bg && got[3] === bg, `theme → ${t} (colours and phone bar colour)`, got);
  }
  // the small picture of a theme shows its real colours, with the accent that is chosen
  const pics = {}; for (const t of ["light", "dark", "amoled", "nord", "sepia", "forest"]) { await setOpt("look", "theme", t); pics[t] = await pg.evaluate(t => { const p = getComputedStyle(document.querySelector(`#set-body button[data-v='"${t}"'] .tpv`)), r = getComputedStyle(document.documentElement), same = v => p.getPropertyValue(v).trim() === r.getPropertyValue(v).trim(); return ["--bg", "--card", "--ink", "--mute", "--ac"].filter(v => !same(v)).join(); }, t); }
  check(Object.values(pics).every(x => !x), "each theme's picture has that theme's own colours and the chosen accent", pics);
  check(await pg.getAttribute(`#set-body [data-set="theme"] button[data-v='"forest"']`, "aria-pressed") === "true", "the chosen theme is announced as selected");
  await setOpt("look", "theme", "dark");
  check(h.y === "#74b4fc", "accent → blue", h.y);
  check(h.tfs === "19.5px", "text size → XL", h.tfs);
  check(h.font === "atkinson" && h.density === "compact" && h.width === "wide", "font, spacing and width", h);
  check(h.anim === "off", "animations → off", h.anim);
  const dur = await pg.evaluate(() => { const b = document.querySelector("#set-btn"); const cs = getComputedStyle(b); return [cs.transitionDuration, cs.animationDuration, getComputedStyle(document.querySelector(".view.on")).animationName]; });
  check(dur[0] === "0s" && dur[2] === "none", "with animations off, nothing moves", dur);

  await setOpt("layout", "prio", false);
  await setOpt("layout", "diff", false);
  await setOpt("layout", "hero", false);
  await pg.click('#set-tabs [data-tab="layout"]');
  await pg.uncheck('[data-check="hdr_cd"]');
  await pg.uncheck('[data-check="nav_behav"]');
  h = await html();
  check(["no-prio", "no-diff", "no-hero", "no-hc-cd"].every(c => h.cls.includes(c)), "priority, difficulty, the Roadmap's buttons and countdown hidden", h.cls);
  const days = await pg.evaluate(() => { const was = SET.date, y = new Date().getFullYear(), r = [`${y + 1}-12-31`, "20270-03-01", "2020-01-01"].map(d => { SET.date = d; drawCountdown(); const e = $("#hc-cd"); return e.hidden ? "nothing" : /^Interview in \d+d \d+h$/.test(e.innerText || e.textContent) ? "days" : e.textContent; }); SET.date = was; drawCountdown(); return r.concat($("#set-date").max).join(); });
  check(days === "days,nothing,nothing,9999-12-31", "an interview date counts down; one that is over, or a year of five digits, shows nothing, and the field takes four", days);
  const heads = await pg.evaluate(async () => { const was = location.hash, out = []; for (const id of ["roadmap", "home"]) { location.hash = id; await new Promise(r => setTimeout(r, 300)); out.push(!!$("#" + id + " h1").offsetHeight, !!$("#rm-next").offsetHeight); } location.hash = was; return out; });
  check(heads.join() === "true,false,true,false", "“Next problem on the Roadmap” hides that row and leaves the head of each page alone", heads);
  check(await pg.locator('.side a[href="#behav"]').count() === 0, "an unticked sidebar section disappears");
  const same = await pg.evaluate(() => [...document.querySelectorAll('[data-check^="nav_"]')].map(i => [i.dataset.check.slice(4), i.parentNode]).filter(([id]) => id !== "behav").filter(([id, l]) => { const a = document.querySelector(`.side a[href="#${id}"]`); return !a || a.textContent.trim() !== l.textContent.trim() || a.querySelector("svg").innerHTML !== l.querySelector("svg").innerHTML; }).map(x => x[0]));
  check(!same.length, "Settings show each page with the icon and the name it has in the menu", same);

  await setOpt("editor", "ln", false);
  await setOpt("editor", "wrap", true);
  await setOpt("editor", "edTheme", "light");
  await setOpt("editor", "xkeys", "off");
  await setOpt("practice", "timer", false);
  await setOpt("practice", "hints", "open");
  await setOpt("learn", "ask", "open");
  h = await html();
  check(["ed-light", "xk-off", "no-timer", "ask-open"].every(c => h.cls.includes(c)), "editor colours, key bar, timer and ask mode", h.cls);
  await pg.keyboard.press("Escape");
  await pg.evaluate(() => { location.hash = "solve-h1"; });
  await pg.waitForFunction(() => typeof WS !== "undefined" && WS && WS.id === "h1"); await pg.waitForSelector("#solve .cm-editor");
  const ed = await pg.evaluate(() => { const e = document.querySelector("#solve .cm-editor"); return { gutters: !!e.querySelector(".cm-gutters"), wrap: !!e.querySelector(".cm-lineWrapping") }; });
  check(!ed.gutters && ed.wrap, "the editor drops line numbers and wraps lines", ed);
  // a light editor on a dark page, a dark one on a light page: the page's accent would hardly be seen in there
  const ring = () => pg.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgb = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
    const lum = c => [.2126, .7152, .0722].reduce((a, k, i) => a + k * (c[i] <= 10 ? c[i] / 3294.6 : ((c[i] / 255 + .055) / 1.055) ** 2.4), 0), e = document.activeElement, s = getComputedStyle(e);
    let on = null; for (let x = e.parentElement; x && !on; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c[3] > 250) on = c; }
    const k = c => { const a = lum(rgb(c)), b = lum(on); return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1); }; return [e.id || e.name, s.outlineStyle, k(s.outlineColor), e.matches("input") ? k(s.borderTopColor) : 9]; });
  const rings = [], was = await pg.evaluate(() => ({ theme: SET.theme, edTheme: SET.edTheme })), look = o => pg.evaluate(o => { Object.assign(SET, o); applySettings(); }, o);
  for (const o of [{ theme: "dark", edTheme: "light" }, { theme: "light", edTheme: "dark" }]) {
    await look(o); await pg.focus("#ws-find"); await pg.keyboard.press("Tab"); rings.push(await ring()); await pg.keyboard.press("Shift+Tab"); await pg.keyboard.press("Enter"); await pg.waitForSelector(".wed .cm-panels");
    rings.push(await ring()); await pg.keyboard.press("Tab"); rings.push(await ring()); await pg.keyboard.press("Escape"); }
  await look(was); check(rings.map(r => r[0]).join() === "ws-copy,search,next,ws-copy,search,next" && rings.every(r => r[1] === "solid" && r[2] >= 3 && r[3] >= 3), "the keyboard's ring and the edge of a field are seen in the editor's frame, light or dark", rings);
  await pg.click('#ws-ltabs [data-t="hints"]'); await pg.waitForSelector("#solve .hintc", { timeout: 5000 }).catch(() => {}); const hints = await pg.evaluate(() => [".hintc", ".hintb"].map(s => document.querySelectorAll("#solve " + s).length));
  check(hints[0] === 3 && !hints[1], "hints start open", hints);
  // an editor inside a page looks like the one of a problem: the keys stand on it in its own colours, and a light one has an edge on a light page
  await setOpt("editor", "xkeys", "always"); await pg.keyboard.press("Escape"); await pg.evaluate(() => { location.hash = "python"; }); await pg.waitForSelector("#python [data-scratch] .cm-editor");
  const own = await pg.evaluate(() => { const H = document.querySelector("#python .edh"), k = H.firstChild, c = k.nextSibling, cs = getComputedStyle, r = document.createRange();
    const aside = [...k.children].filter(b => { r.selectNodeContents(b); const t = r.getBoundingClientRect(), o = b.getBoundingClientRect(); return Math.abs(t.left - o.left - o.right + t.right) > 1; }).map(b => b.textContent);
    return { shown: k.offsetHeight > 0, aside, same: cs(k).backgroundColor === cs(c).backgroundColor, corner: cs(c).borderTopLeftRadius, edge: cs(H).boxShadow !== "none" }; });
  check(own.shown && !own.aside.length && own.same && own.corner === "0px" && own.edge, "the extra keys belong to the editor under them, and a light editor has an edge", own);

  await pg.click("#set-btn"); await pg.click('#set-tabs [data-tab="look"]');
  await pg.click(`#set-body [data-set="haptic"] button[data-v='false']`);
  await pg.keyboard.press("Escape");

  console.log("3. Settings survive a reload, and Reset settings restores defaults");
  await pg.reload();
  await pg.waitForTimeout(400);
  const hz = await pg.evaluate(() => { let n = 0; navigator.vibrate = () => { n++; return true; }; haptic("tick"); haptic("success"); return [SET.haptic, n]; });
  check(hz[0] === false && hz[1] === 0, "Vibration feedback off is kept after a reload, and nothing buzzes", hz);
  h = await html();
  check(h.theme === "dark" && h.y === "#74b4fc" && h.cls.includes("no-prio") && h.anim === "off", "still applied after reload", h);
  await pg.click("#set-btn");
  await pg.click('#set-tabs [data-tab="data"]');
  await pg.click("#set-defaults"); await pg.waitForFunction(() => SET.theme === "light", null, { timeout: 3000 });
  h = await html();
  check(h.theme === "light" && h.y === "#0f4c81" && !h.cls.includes("no-prio") && !h.cls.includes("ed-light") && h.font === "hanken", "back to the defaults", h);
  const mute = await pg.evaluate(() => [...document.querySelectorAll("#set-body [data-set]")].filter(g => !g.matches(".swi") && !g.querySelector("button.on")).map(g => g.dataset.set)); check(!mute.length, "and every row shows which choice that is", mute);
  check(await pg.locator('.side a[href="#behav"]').count() === 1, "hidden sidebar section is back");
  const allOf = () => pg.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())), before = await allOf(), told = [], hear = d => told.push(d.message()); pg.on("dialog", hear);
  for (const [name, text] of [["holiday.json", "\ufffdPNG"], ["half.json", '{"app":"techinterview","data":{"solved":"{\\"h1\\":tr']]) { await pg.setInputFiles("#set-file", { name, mimeType: "application/json", buffer: Buffer.from(text) }); await pg.waitForTimeout(300); }
  pg.off("dialog", hear); check(told.length === 2 && told.every(t => t === "Import failed: This is not a progress file from this course, or it is damaged.") && before === await allOf(), "a wrong or a damaged file to import changes nothing, and is told in plain words", told);
  await pg.keyboard.press("Escape");

  console.log("Icons in one colour or coloured, and how strongly");
  for (const [name, size] of [["computer", { viewport: { width: 1400, height: 900 } }], ["phone", phone(360, 740)]]) {
    const c = await browser.newContext({ ...size, ...noSW }), p = await c.newPage(); p.on("pageerror", e => errors.push(e.message)); p.on("dialog", d => d.accept());
    await p.addInitScript(() => { if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", '{"anim":"off"}'); });
    await p.goto(URL + "#course"); await p.waitForTimeout(400);
    const see = () => p.evaluate(() => { const i = document.querySelector(".icleg .ic"), r = document.querySelector("#set-icoStr"), d = document.documentElement; return { on: d.dataset.icons || "one", slider: r.getClientRects().length > 0, own: getComputedStyle(i).stroke !== getComputedStyle(i).color, ink: getComputedStyle(i).stroke, v: r.value, say: r.getAttribute("aria-valuetext"), shown: r.nextSibling.value, saved: JSON.parse(localStorage.getItem("tic:settings")).icoStr }; });
    await p.evaluate(() => OPEN_SETTINGS("look")); const a = await see(); check(a.on === "one" && !a.slider && !a.own, `${name}: one colour to begin with, and no slider`, a);
    await p.click('#set-body [data-set="icons"] [data-v=\'"colour"\']'); const b = await see(); check(b.on === "colour" && b.slider && b.own && b.v === "70" && b.say === "70%" && b.shown === "70%", "Coloured colours the icons and brings the slider with its picture", b);
    const named = await p.getByRole("slider", { name: "Colour strength" }).count(); await p.focus("#set-icoStr"); await p.keyboard.press("ArrowRight"); const k = await see();
    check(named === 1 && k.v === "80" && k.saved === 80 && k.ink !== b.ink, "the slider has a name, and the arrow keys change the icons at once", k);
    const low = await p.evaluate(() => { const r = document.querySelector("#set-icoStr"); r.value = 20; r.dispatchEvent(new Event("input", { bubbles: true })); return [getComputedStyle(document.querySelector(".icleg .ic")).stroke, SET.icoStr]; }); check(low[0] !== k.ink && low[1] === 80, "while it is pulled the icons follow, and nothing is saved yet", low);
    const fit = await p.evaluate(() => { const b = document.querySelector("#set-body"), R = [...document.querySelectorAll(".icleg li")].map(e => e.getBoundingClientRect()); return b.scrollWidth <= b.clientWidth && R.every(r => r.right <= innerWidth && r.height < 40); }); check(fit, "everything fits");
    await p.reload(); await p.waitForTimeout(400); const r = await see(); check(r.on === "colour" && r.ink === k.ink && r.own && await p.evaluate(() => /data-icons|dataset\.icons/.test(document.head.textContent)), "it is kept after a reload, and is there before the page is drawn", r);
    const odd = await p.evaluate(() => { const o = []; for (const v of [5, 900, "x", null]) { store.set("settings", Object.assign({}, SET, { icoStr: v })); takeSet(store.get("settings", {})); applySettings(); o.push(document.documentElement.style.getPropertyValue("--ick")); } SET.icoStr = 80; saveSettings(); return o; }); check(odd.join() === "20%,100%,100%,100%", "a damaged value never leaves the scale", odd);
    const find = async (q, row) => { await p.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close())); await p.keyboard.press("Control+k"); await p.waitForSelector("#find[open] .frow"); await p.fill("#find-q", q); await p.waitForTimeout(500); await p.locator("#find .frow", { hasText: row }).first().click(); await p.waitForTimeout(200); return p.evaluate(() => { const a = document.activeElement, s = a.closest(".srow"); return s && s.querySelector("b").textContent + "|" + a.getClientRects().length; }); };
    const F = [await find("coloured icons", "Icons"), await find("colour strength", "Colour strength")]; await p.click('#set-body [data-set="icons"] [data-v=\'"one"\']'); F.push(await find("icon strength", "Icons"));
    check(F.join() === "Icons|1,Colour strength|1,Icons|1", "the search finds both, and only Icons while the slider is hidden", F);
    await p.click('#set-body [data-set="icons"] [data-v=\'"colour"\']'); await p.click('#set-tabs [data-tab="data"]'); await p.click("#set-defaults"); await p.waitForFunction(() => SET.icons === "one"); await p.click('#set-tabs [data-tab="look"]'); const z = await see(); check(z.on === "one" && !z.slider && !z.own && z.v === "70", "Reset settings puts them back", z); await c.close();
  }

  console.log("4. Guided lessons");
  for (const id of LESSON_TOPICS) {
    await pg.evaluate(id => { location.hash = "t-" + id; }, id);
    await pg.waitForSelector(`#t-${id} .lesson`, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(250);   // a guided lesson is fetched when its page opens
    await pg.waitForSelector(`#t-${id} .lesson`, { timeout: 15000 }).catch(() => {});   // its file is fetched when the page opens
    const r = await pg.evaluate(id => {
      const v = document.querySelector("#t-" + id), L = v && v.querySelector(".lesson");
      if (!L) return null;
      const sets = [...L.querySelectorAll(".lpractice")].map(p => p.querySelectorAll(".pslist a").length);
      const kinds = new Set([...L.querySelectorAll(".lstep")].map(s => [...s.classList].find(c => /^l(story|problem|try|ask|viz|code|check|practice|expert|recap|next|level)$/.test(c))));
      const missing = [...L.querySelectorAll(".lpractice")].flatMap(p => p.dataset.ids.split(",").filter(x => x && !PBI[x]));
      return { steps: L.querySelectorAll(".lstep").length, sets, kinds: [...kinds].filter(Boolean), asks: L.querySelectorAll("[data-ask]").length, viz: L.querySelectorAll(".viz").length, rail: !!v.querySelector(".lrail"), missing };
    }, id);
    if (!r) { check(false, `${id}: lesson renders`); continue; }
    const need = ["lstory", "lproblem", "ltry", "lask", "lviz", "lcode", "lcheck", "lpractice", "lexpert", "lrecap", "lnext"];
    check(r.steps >= 15 && need.every(k => r.kinds.includes(k)), `${id}: ${r.steps} steps, every kind of step`, need.filter(k => !r.kinds.includes(k)));
    const full = r.sets.filter(n => n > 0);
    check(full.length >= 3 && r.sets.every(n => n > 0) && !r.missing.length, `${id}: ${full.length} practice sets (${r.sets.join("+")} problems)`, r);
    check(r.asks >= 2 && r.viz >= 1 && r.rail, `${id}: ${r.asks} ask-yourself pauses, ${r.viz} visualizer(s), level rail`, r);
  }

  // Ask reveal, visualizer stepping and the quick-review mode, on the sliding window lesson.
  await pg.evaluate(() => { location.hash = "t-window"; });
  await pg.waitForSelector("#t-window.on .lesson"); await pg.waitForTimeout(250);
  await pg.click('#t-window .lrail [data-goto="1"]');   // one level is shown at a time, and the first question to think about is in level 1
  const ask = pg.locator("#t-window .lask").first();
  check(await ask.locator(".askans").isHidden(), "an ask-yourself answer starts hidden");
  await ask.locator("[data-ask]").click();
  check(await ask.locator(".askans").isVisible(), "tapping reveals the answer");
  const viz = pg.locator("#t-window .viz").first();
  await viz.scrollIntoViewIfNeeded();
  const step = () => viz.locator(".vstep").innerText();
  const s0 = await step();
  await viz.locator('[data-v="next"]').click();
  await viz.locator('[data-v="next"]').click();
  const s2 = await step();
  await viz.locator('[data-v="prev"]').click();
  const s1 = await step();
  check(s0 !== s2 && s1 !== s2 && /^\D*2\b/.test(s1), `visualizer steps forward and back (${s0} → ${s2} → ${s1})`);
  await viz.locator('[data-v="play"]').click();
  await pg.waitForTimeout(3500);
  check((await step()) !== s1, `play moves on by itself (${await step()})`);
  const fr = await viz.evaluate(v => { const w = v.querySelector(".vwin").getBoundingClientRect(), C = [...v.querySelectorAll(".vcell")].map(e => e.getBoundingClientRect()).filter(c => c.right > w.left + 6 && c.left < w.right - 6); return [C.length, C[0].left - w.left, w.right - C.at(-1).right].map(x => Math.round(x * 10) / 10); });
  check(fr[0] === 3 && fr[1] > 0 && Math.abs(fr[1] - fr[2]) < .6, "the frame of the window stands evenly around its cells", fr);

  await pg.click("#set-btn");
  await setOpt("learn", "lesson", "quick");
  await pg.keyboard.press("Escape");
  const quick = await pg.evaluate(() => [...document.querySelectorAll("#t-window .lstep")].filter(s => s.offsetParent).map(s => s.className));
  check(quick.length > 0 && quick.every(c => /lrecap|lpractice|lnext/.test(c)), `quick review shows only the recap and practice (${quick.length} blocks)`, quick);
  await pg.click("#set-btn"); await pg.click('#set-tabs [data-tab="look"]'); await pg.keyboard.press("Escape");
  await pg.click("#t-window .lmode [data-open-settings]"); const to = await pg.evaluate(() => [location.hash, document.querySelector(".view.on").id, document.querySelector("#set-tabs .on").dataset.tab]);
  check(to.join() === "#t-window,t-window,learn", "the link beside it opens the right section of Settings and leaves the page where it is", to);
  await setOpt("learn", "lesson", "full");
  await pg.keyboard.press("Escape");

  // A topic without a lesson still shows the old page.
  await pg.evaluate(() => { location.hash = "t-heap"; });
  await pg.waitForTimeout(250);
  check(await pg.evaluate(() => !!document.querySelector("#t-heap") && document.querySelector("#t-heap").innerText.length > 200), "topics without a lesson yet still show their summary page");

  console.log("5. The arena: one line of tools, the rest behind Filters");
  await pg.evaluate(() => { location.hash = "arena"; });
  await pg.waitForTimeout(300);
  // the table shows the first rows and adds more on scroll, so the full number comes from the count above it
  const count = () => pg.evaluate(() => parseInt(document.querySelector("#af-count").textContent.replace(/,/g, "")));
  const bar = () => pg.evaluate(() => {
    const q = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], p = q("#af-panel"), a = document.activeElement;
    return { open: !p.inert && q("#af-k").getBoundingClientRect().bottom <= p.getBoundingClientRect().bottom + 1, exp: q("#af-more").getAttribute("aria-expanded"), n: q("#af-n").hidden ? 0 : +q("#af-n").textContent,
      chips: all("#af-chips .fchip").map(b => b.textContent.trim()), clear: !!q('#af-chips [data-off="all"]'), rows: all("#af-table tr.pr").length, none: !q("#af-none").hidden, at: a.id || a.dataset.off || a.tagName,
      set: ["d", "st", "pr", "lv"].map(k => q(`#af-${k} .on`).dataset.v + (q(`#af-${k} [aria-pressed="true"]`) === q(`#af-${k} .on`) ? "" : "?")).concat(q("#af-q").value, q("#af-k").value, q("#af-tp").value).join() };
  });
  const all = await count(), b0 = await bar(), shut = await pg.evaluate(() => { document.querySelector("#af-k").focus(); return document.activeElement.id !== "af-k"; });
  check(!b0.open && b0.exp === "false" && !b0.n && !b0.clear && shut, "topic, kind, priority and level wait behind Filters, and Tab doesn't stop there", b0);
  await pg.focus("#af-more"); await pg.keyboard.press("Enter"); let b1; for (let i = 0; i < 20 && !(b1 = await bar()).open; i++) await pg.waitForTimeout(250);
  check(b1.open && b1.exp === "true" && b1.at === "af-more", "Filters opens them, with the keyboard too", b1);
  await pg.selectOption("#af-k", "fill");
  const fills = await count();
  await pg.selectOption("#af-k", "");
  await pg.click('#af-lv button[data-v="3"]');
  const hard = await count();
  check(all > 0 && fills > 0 && fills < all && hard > 0 && hard < all, `arena: ${all} problems, ${fills} fill-ins, ${hard} challenge level`);
  await pg.selectOption("#af-k", "fill"); const b2 = await bar();
  check(b2.n === 2 && b2.chips.join() === "Fill the blanks,Combine it" && b2.clear, "what is set there shows as chips, and as a number on the button", b2);
  await pg.click('#af-chips [data-off="k"]'); const b3 = await bar();
  check(await count() === hard && b3.chips.join() === "Combine it" && b3.at === "lv" && b3.set === ",,0,3,,,", "a chip takes its own filter off, and the keyboard goes on to the next chip", b3);
  await pg.click('#af-d [data-v="M"]'); await pg.fill("#af-q", "two"); await pg.waitForTimeout(500);
  const some = await count(), b4 = await bar();
  check(some > 0 && some < 60 && b4.rows === some, "the list has exactly the problems it counts", [some, b4.rows]);
  await pg.click("#af-table .pt"); await pg.waitForTimeout(500); await pg.goBack(); await pg.waitForTimeout(500);
  const b5 = await bar(); check(await count() === some && b5.set === "M,,0,3,two,,", "after a problem, Back finds the same filters", b5);
  await pg.fill("#af-q", "zzzz"); const b6 = await bar();
  check(await count() === 0 && b6.none && b6.rows === 0 && await pg.isDisabled("#af-rand"), "nothing found: the page says so", b6);
  await pg.click("#af-none [data-off]"); const b7 = await bar();
  check(await count() === all && !b7.none && !b7.chips.length && !b7.clear && b7.set === ",,0,0,,,", "and its button takes every filter off", b7);
  const size = pg.viewportSize(), alone = [];
  for (const width of [360, 390, 430, 520]) {
    await pg.setViewportSize({ width, height: 800 }); await pg.waitForTimeout(150);
    const full = await pg.evaluate(() => { const lines = new Map(), box = document.querySelector(".abar").getBoundingClientRect(); for (const e of document.querySelectorAll(".abar > *")) { const r = e.getBoundingClientRect(), y = Math.round((r.top + r.bottom) / 2), l = lines.get(y) || [r.left, r.right]; lines.set(y, [Math.min(l[0], r.left), Math.max(l[1], r.right)]); } return [...lines.values()].every(l => l[0] - box.left < 2 && box.right - l[1] < 2); });
    if (!full) alone.push(width);
  }
  await pg.setViewportSize(size); check(!alone.length, "on a phone the tools fill their lines: none stands alone at the side", alone);
  {
    // nothing left, and nothing solved yet: not a mistake, so it says what it is and leads on
    const had = await pg.evaluate(() => { const had = solved; solved = {}; afSet({ tp: "heap", st: "s" }); return had; }), says = () => pg.evaluate(() => [document.querySelector("#af-none h2").textContent, document.activeElement.dataset.v]);
    const s1 = await says(); await pg.click("#af-none .go"); const b8 = await bar(), n8 = await count(), s2 = await says();
    check(s1[0] === "None of these solved yet" && b8.set === ",u,0,0,,,heap" && b8.rows === n8 && n8 > 5 && s2[1] === "u", "none solved yet: it leads to the ones that are left", [s1, b8, n8, s2]);
    await pg.evaluate(() => { sortedPB.forEach(p => { if (p.tp === "heap") solved[p.id] = 1; }); afSet({}); }); const s3 = await says(); await pg.click("#af-none .go"); const b9 = await bar(), s4 = await says();
    check(s3[0] === `All ${n8} solved` && b9.set === ",s,0,0,,,heap" && b9.rows === n8 && s4[1] === "s", "all of them solved: it says so and shows them", [s3, b9, s4]);
    await pg.evaluate(had => { solved = had; afSet(AF0); }, had);
    const away = await pg.evaluate(async () => { const was = location.hash; document.querySelector("#af-rand").click(); const roll = !!document.querySelector("#af-rand.roll"); location.hash = "home"; await new Promise(r => setTimeout(r, 900)); const at = location.hash; location.hash = was; return [roll, at]; });
    check(away[0] && away[1] === "#home", "Random rolls for a moment: another page you choose meanwhile stays", away);
    await pg.fill("#af-q", "sum two"); const any = await pg.evaluate(() => [parseInt(document.querySelector("#af-count").textContent), PB.filter(p => /two/i.test(p.t) && /sum/i.test(p.t)).length]); await pg.fill("#af-q", "");
    check(any[0] === any[1] && any[0] > 1, "the words of a search can stand in any order", any);
  }
  // on a small screen the filters fill the window: Clear is far below the button that the keyboard goes back to
  const vp = pg.viewportSize(); await pg.setViewportSize({ width: 390, height: 620 }); await pg.selectOption("#af-k", "fill"); await pg.evaluate(() => { const b = document.querySelector('#af-chips [data-off="all"]'); b.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); }); await pg.waitForTimeout(200);
  const away = await pg.evaluate(() => document.querySelector("#af-more").getBoundingClientRect().bottom); await pg.keyboard.press("Enter"); await pg.waitForTimeout(400);
  const more = await pg.evaluate(() => { const b = document.querySelector("#af-more"), r = b.getBoundingClientRect(); return [document.activeElement === b, r.top > document.querySelector(".top").getBoundingClientRect().bottom - 1 && r.bottom <= innerHeight]; });
  check(away < 0 && more.join() === "true,true", "after Clear the keyboard stands on Filters, and the button is in sight", [away, more]); await pg.setViewportSize(vp);

  console.log("6. Sync across devices with a sync code (two browsers, a mocked server)");
  {
    const server = new Map(); // id -> {data, ver}
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Expose-Headers": "X-Version", "Access-Control-Allow-Headers": "Content-Type, If-Match", "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS" };
    const handle = async route => {
      const req = route.request(), id = req.url().split("?")[0].split("/").pop(), row = server.get(id);
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      if (req.method() === "GET") return row ? route.fulfill({ status: 200, headers: Object.assign({ "X-Version": String(row.ver), "Content-Type": "application/octet-stream" }, cors), body: row.data }) : route.fulfill({ status: 404, headers: cors, body: "{}" });
      if (req.method() === "PUT") {
        const have = row ? row.ver : 0;
        if (String(have) !== req.headers()["if-match"]) return route.fulfill({ status: 409, headers: cors, body: "{}" });
        server.set(id, { data: req.postDataBuffer(), ver: have + 1 });
        return route.fulfill({ status: 200, headers: Object.assign({ "Content-Type": "application/json" }, cors), body: JSON.stringify({ version: String(have + 1) }) });
      }
      if (req.method() === "DELETE") { server.delete(id); return route.fulfill({ status: 200, headers: cors, body: "{}" }); }
      return route.fulfill({ status: 405, headers: cors });
    };
    const devicePage = async () => {
      const c = await browser.newContext({ viewport: { width: 1200, height: 900 }, ...noSW });
      await c.addInitScript(() => { window.TIC_SYNC_URL = "https://sync.test"; });
      await c.route("https://sync.test/**", handle);
      const p = await c.newPage();
      p.on("pageerror", e => errors.push(e.message));
      p.on("dialog", d => d.accept());
      await p.goto(URL + "#home");
      await p.waitForTimeout(300);
      return { c, p };
    };
    const openSync = async p => { await p.click("#set-btn"); await p.click('#set-tabs [data-tab="data"]'); await p.waitForSelector("#set-sync button"); };

    const A = await devicePage();
    await A.p.evaluate(() => { store.set("solved", { h1: 1 }); store.set("code:h1", "def solve():\n    return 42\n"); });
    check(await A.p.getAttribute("#sync-btn", "data-s") === "off", "the sync button shows sync is off");
    await A.p.click("#sync-btn");
    await A.p.waitForSelector("#set-sync #sync-on");
    check(await A.p.isVisible('#set-tabs [data-tab="data"].on'), "tapping it while off opens the sync settings");
    await A.p.keyboard.press("Escape");
    await openSync(A.p);
    check(await A.p.locator("#set-sync").innerText().then(t => /Turn on sync/.test(t) && /I have a code/.test(t)), "Settings offers Turn on sync and I have a code");
    await A.p.click("#sync-on");
    await A.p.waitForSelector("#sync-code", { timeout: 15000 });
    const shown = (await A.p.textContent("#sync-code")).trim();
    check(/^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){4}$/.test(shown), "a new code is shown in full, in groups of four", shown);
    check(await A.p.locator(".sync-warn").isVisible(), "with a warning to keep it safe");
    check(server.size === 1 && !server.values().next().value.data.toString("latin1").includes("solve"), "the upload is encrypted");
    await A.p.click("#sync-show");
    check(/••••/.test(await A.p.textContent("#sync-code")), "Hide masks the code");
    await A.p.focus("#sync-show"); await A.p.keyboard.press("Enter"); check((await A.p.textContent("#sync-code")).trim() === shown && await A.p.evaluate(() => document.activeElement.id) === "sync-show", "Show with the keyboard shows it again, and the keyboard stays on the button");
    // the search leads to a setting's own row, although the sync box above it has rows of its own by now
    const seek = async q => { await A.p.click("#find-btn"); await A.p.waitForSelector("#find[open]"); await A.p.fill("#find-q", q); return A.p.evaluate(() => [...document.querySelectorAll('#find [aria-label="Settings"] .fn')].map(e => e.textContent)); };
    await A.p.keyboard.press("Escape"); const rows = []; for (const q of ["daily reminder", "app version", "mirror server", "backup and move"]) { rows.push(...await seek(q)); await A.p.keyboard.press(q === "backup and move" ? "Enter" : "Escape"); }
    const led = await A.p.evaluate(() => [document.querySelector("#settings").open, document.activeElement.id]);
    check(led[0] && led[1] === "set-export" && rows.includes("Backup and move") && !rows.some(t => /Daily|App version|Mirror/.test(t)), "the search leads to a setting's own row, and doesn't offer one that isn't there", [led, rows]);

    const B = await devicePage();
    await B.p.evaluate(() => store.set("solved", { b2: 1 }));
    await openSync(B.p);
    await B.p.click("#sync-have");
    await B.p.fill("#sync-in", "AAAA-BBBB-CCCC-DDDD-EEEE");
    await B.p.click("#sync-join-go");
    await B.p.waitForSelector(".sync-msg");
    check(/No progress/.test(await B.p.textContent(".sync-msg")), "a code with nothing saved is refused", await B.p.textContent(".sync-msg"));
    check(await B.p.inputValue("#sync-in") === "AAAA-BBBB-CCCC-DDDD-EEEE", "the code that was typed stays, to be corrected");
    await B.p.fill("#sync-in", shown.toLowerCase());
    await B.p.press("#sync-in", "Enter");
    await B.p.waitForSelector("#sync-code", { timeout: 15000 });
    const bState = await B.p.evaluate(() => ({ code: store.get("code:h1"), solved: store.get("solved") }));
    check(bState.code === "def solve():\n    return 42\n" && bState.solved.h1 && bState.solved.b2, "device B now has A's code and both solved marks", bState);
    check(/Last synced just now/.test(await B.p.textContent("#sync-status")), "B shows when it last synced");

    await B.p.evaluate(() => store.set("solved", Object.assign(store.get("solved"), { b3: 1 })));
    await B.p.click("#sync-now");
    await B.p.waitForSelector("#sync-now:not([disabled])");
    // A syncs again (coming back to the app does the same: tests/sync.js)
    await A.p.evaluate(() => SYNC.now());
    const aSolved = await A.p.evaluate(() => store.get("solved"));
    check(aSolved.b2 && aSolved.b3 && aSolved.h1, "A pulls B's new work", aSolved);
    check(await A.p.evaluate(() => !JSON.stringify(store.exportAll()).includes(SYNC.state().code)), "the code is not in exported progress");

    // Manual mode and the top-bar button
    check(await B.p.getAttribute("#sync-auto", "aria-checked") === "true", "automatic is the default mode");
    await B.p.focus("#sync-auto"); await B.p.keyboard.press("ArrowRight"); const m1 = await B.p.evaluate(() => [document.activeElement.id, document.activeElement.getAttribute("aria-checked"), document.querySelectorAll('.sync-mode [tabindex="0"]').length].join()); await B.p.keyboard.press("ArrowLeft");
    check(m1 === "sync-manual,true,1" && await B.p.getAttribute("#sync-auto", "aria-checked") === "true", "the arrow keys choose between the two ways to sync", m1);
    await B.p.click("#sync-manual");
    check(await B.p.getAttribute("#sync-manual", "aria-checked") === "true" && /tap the sync icon/.test(await B.p.innerText("#set-sync")), "Manual can be chosen, with a line on what it means");
    await B.p.keyboard.press("Escape");
    const puts0 = server.values().next().value.ver;
    await B.p.evaluate(() => store.set("solved", Object.assign(store.get("solved"), { b4: 1 })));
    await B.p.waitForTimeout(400);
    check(await B.p.getAttribute("#sync-btn", "data-s") === "pend" && server.values().next().value.ver === puts0, "manual: a change waits, and the button shows a dot");
    await B.p.click("#sync-btn");
    await B.p.waitForFunction(() => document.querySelector("#sync-btn").dataset.s === "ok");
    check(server.values().next().value.ver === puts0 + 1 && /Synced/.test(await B.p.textContent("#toast-t")), "tapping the button syncs and says so");
    const ticked = await B.p.evaluate(() => "tick" in document.querySelector("#sync-btn").dataset); await B.p.waitForTimeout(2200);
    check(ticked && !await B.p.evaluate(() => "tick" in document.querySelector("#sync-btn").dataset), "the button shows a tick once, then it is quiet again", ticked);
    await openSync(B.p);
    await B.p.click("#sync-off");
    await B.p.waitForSelector("#sync-on", { timeout: 10000 }).catch(() => {});
    check(await B.p.locator("#sync-on").isVisible() && server.size === 1, "Turn off on this device keeps the server copy");
    // pressed fast, and in two tabs
    const first = [...server.keys()][0], quick = (p, ...ids) => p.evaluate(ids => ids.forEach(i => document.querySelector("#sync-" + i).click()), ids);
    await B.p.click("#sync-have"); await B.p.fill("#sync-in", shown); await quick(B.p, "join-go", "cancel"); await B.p.waitForTimeout(1500);
    check(await B.p.evaluate(() => !SYNC.state() && !!document.querySelector("#sync-on") && !document.querySelector(".sync-msg").textContent), "Cancel while it connects: nothing is taken over");
    // the server takes its time: Cancel when the code has been checked already, and sync turned off in another tab while this one still connects
    { const C = await devicePage(); let n = 0, from = 9, go, gate; const hold = k => { n = 0; from = k; gate = new Promise(f => { go = () => { from = 99; f(); }; }); }; await C.c.route("https://sync.test/**", async r => { if (++n >= from) await gate; await r.fallback(); }); await openSync(C.p); const C2 = await C.c.newPage(); C2.on("dialog", d => d.accept()); await C2.goto(URL + "#home"); await openSync(C2);
      const join = async (k = 2) => { hold(k); await C.p.click("#sync-have"); await C.p.fill("#sync-in", shown); await C.p.click("#sync-join-go"); await C.p.waitForFunction(() => SYNC.state(), null, { timeout: 15000 }); }, now = p => p.evaluate(() => [!!SYNC.state(), !!document.querySelector("#sync-on:not([disabled])"), Object.keys(store.get("solved", {})).length].join());
      await join(); await C.p.click("#sync-cancel"); go(); await C.p.waitForTimeout(900); const c1 = await now(C.p); await join(); await C2.waitForSelector("#sync-off"); await C2.click("#sync-off"); await C2.waitForSelector("#sync-on"); go(); await C.p.waitForTimeout(900); const c2 = [await now(C.p), await now(C2), await C.p.textContent(".sync-msg")];
      hold(1); await C.p.evaluate(() => document.querySelector("#sync-on").click()); await C2.waitForSelector("#sync-off"); await C2.click("#sync-off"); await C2.waitForSelector("#sync-on"); go(); await C.p.waitForTimeout(900); const c3 = [await now(C.p), await now(C2)];
      check(c1 === "false,true,0", "Cancel works to the end: the code was right already, and still nothing is taken over", c1); check([...c2.slice(0, 2), ...c3].every(x => x === "false,true,0") && c2[2] === "Sync is off on this device.", "sync turned off in another tab while this one connects: this one says so, and can be used again", [c2, c3]);
      await C.p.evaluate(() => { solved.h3 = true; store.set("solved", solved); }); await join(3); await C.p.waitForFunction(() => Object.keys(store.get("solved", {})).length > 1, null, { timeout: 15000 }); await C.p.click("#sync-cancel"); go(); await C.p.waitForTimeout(900); const c4 = [await now(C.p), await C.p.textContent(".sync-msg")];
      check(/^false,true,[2-9]/.test(c4[0]) && /had arrived already, and it stays here/.test(c4[1]), "Cancel during the last step: sync is off, and the page says that the other device's progress is here", c4); await C.c.close(); }
    await quick(B.p, "on", "have"); await B.p.waitForSelector(".sync-warn", { timeout: 10000 }).catch(() => {});
    const B2 = await B.c.newPage(); B2.on("pageerror", e => errors.push(e.message)); await B2.goto(URL + "#home"); await openSync(B2); const on2 = await B2.locator("#sync-off").isVisible();
    await B.p.click("#sync-off"); await B2.waitForSelector("#sync-on", { timeout: 3000 }).catch(() => {});
    check(await B.p.locator("#sync-on").isVisible() && on2 && await B2.locator("#sync-on").isVisible(), "turned off in one tab, the other one shows it too, and both offer to turn it on again", [on2, await B2.innerText("#set-sync")]); for (const k of server.keys()) if (k !== first) server.delete(k);
    const late = await A.p.evaluate(async () => { const s = store.local("_sync"); store.local("_sync", null); document.querySelector("#sync-del").click(); const t = document.querySelector("#set-sync").innerText; store.local("_sync", s); await SYNC.now(); return t; });
    check(/Turn on sync/.test(late) && /Sync is off on this device\./.test(late) && server.has(first), "Delete from server says nothing untrue when sync was turned off elsewhere", late);
    await A.p.click("#sync-del");
    await A.p.waitForSelector("#sync-on", { timeout: 10000 }).catch(() => {});
    check(await A.p.locator("#sync-on").isVisible() && server.size === 0, "Delete from server removes it");
    await A.c.close(); await B.c.close();
  }

  console.log("7. Short messages at the bottom");
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, ...noSW }), p = await c.newPage();
    p.on("pageerror", e => errors.push(e.message));
    await p.clock.install();   // so that a minute of waiting takes no time
    await p.goto(URL + "#home"); await p.waitForSelector(".view.on");
    const on = () => p.isVisible("#toast"), say = (...a) => p.evaluate(a => { window.did = 0; toast(a[0], a[1], a[1] && (() => { did++; })); }, a), later = s => p.clock.fastForward(s * 1000);
    const gone = () => p.waitForSelector("#toast", { state: "hidden", timeout: 1500 }).then(() => true, () => false);
    await say("Saved to your list.");
    const kind = () => p.getAttribute("#toast", "data-k");
    check(await on() && await kind() === "ok" && await p.locator("#toast .tleaf svg").count() === 1, "a message shows, with a tick for something that worked", await kind());
    const heard = async () => { await later(.2); return p.evaluate(() => { const s = document.querySelector("#said"); return [s.getAttribute("role"), s.textContent, !!s.closest("dialog"), !s.closest("[hidden],[inert]")].join(); }); }, said = [await heard()];
    await later(10); check(await gone(), "it goes by itself");
    await say("Couldn't sync: you seem to be offline"); check(await kind() === "warn", "something that failed has a warning sign", await kind());
    await p.hover("#toast-t"); await later(30); const held = await on();
    await p.mouse.move(5, 5); await later(4); check(held && await gone(), "it waits while the pointer is on it, then goes", held);
    const link = p.locator(".view.on a[href]:visible").first(); await link.focus(); await say("Saved to your list."); await p.focus("#toast-x"); await later(30); const kept = await on();
    await p.keyboard.press("Escape"); check(kept && await gone() && await link.evaluate(l => l === document.activeElement), "it waits while the keyboard is on it, Escape closes it, and the focus goes back", kept);
    await say("One."); await say("There's something newer.", "Load it"); await p.waitForTimeout(500);
    check(await p.locator(".toast").count() === 1 && await p.textContent("#toast-t") === "There's something newer.", "a new message takes the place of the old one");
    await later(90); const waits = await on(); await p.click("#toast-a");
    check(waits && await gone() && await p.evaluate(() => did) === 1, "one with something to do stays until it is answered", waits);
    await p.evaluate(() => OPEN_SETTINGS("data")); await say("Reset.", "Undo"); said.push(await heard()); await p.click("#toast-a", { timeout: 3000 }).catch(() => {});
    const inside = await p.evaluate(() => did);
    await p.keyboard.press("Escape"); await p.waitForSelector("#settings", { state: "hidden" });
    check(inside === 1 && await p.evaluate(() => $("#toast").parentNode === document.body), "above an open dialog it can be pressed, afterwards it is back on the page", inside);
    // a window that belongs to a lesson goes with its page (browser Back): the message in it stays, and so does the next one
    await p.evaluate(() => { location.hash = "c-dsa.two"; }); await p.waitForFunction(() => curView === "c-dsa.two"); await p.evaluate(() => { location.hash = "c-dsa.window"; }); await p.click(".view.on .pz [data-p=open]", { timeout: 15000 }); await p.click(".view.on .pz [data-p=how]"); await p.waitForSelector(".view.on .pz-dlg[open]"); await say("One.");
    await p.goBack(); await p.waitForFunction(() => !document.querySelector(".view.on dialog[open]") && curView === "c-dsa.window");   // the window is a step in the history of its own
    await p.goBack(); await p.waitForFunction(() => curView === "c-dsa.two"); const kept1 = await on(); await say("Two.").catch(() => {});
    check(kept1 && await on() && await p.textContent("#toast-t") === "Two.", "it outlives the window it stood in, also when that goes with its page", kept1);
    await say("Saved to your list."); said.push(await heard()); check(said.join("|") === "status,Saved to your list.,false,true|status,Reset. Undo.,true,true|status,Saved to your list.,false,true", "a screen reader hears it from a place that was there before, also in a dialog", said);
    await p.evaluate(() => { location.hash = "solve-h1"; }); await p.waitForSelector(".wmain>.wact"); await p.waitForTimeout(600); await say("Saved to your list."); await p.waitForTimeout(600);
    const gap = await p.evaluate(() => $(".wmain>.wact").getBoundingClientRect().top - $("#toast").getBoundingClientRect().bottom);
    check(gap >= 0, "on a phone it stands above Run and Submit", gap);
    await c.close();
  }

  console.log("7b. The search: its grid is arranged by mouse, keys and touch, and its settings");
  { const K = "Control+k", mk = async o => { const c = await browser.newContext({ ...o, ...noSW }), p = await c.newPage(); p.on("pageerror", e => errors.push(e.message)); await p.addInitScript(() => { if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", JSON.stringify({ anim: "off" })); }); await p.goto(URL + "#home"); await p.waitForTimeout(500); return { c, p }; };
    const on = p => p.evaluate(() => [...document.querySelectorAll(".fe-on .ft")].map(e => e.dataset.key).join(" ")), spot = p => p.evaluate(() => SET.spot), groups = p => p.evaluate(() => [...document.querySelectorAll("#find-list [role=group]")].map(e => e.getAttribute("aria-label")).join());
    const all = "home course arena editor drill mock coach tracker atlas cheat random settings", focus = p => p.evaluate(() => document.activeElement.dataset.key || document.activeElement.id || document.activeElement.className);
    { const { c, p } = await mk({ viewport: { width: 1280, height: 860 } }); await p.keyboard.press(K); await p.waitForSelector("#find[open] .fedit"); await p.keyboard.press("Tab"); while (!/fedit/.test(await focus(p))) await p.keyboard.press("Tab"); await p.keyboard.press("Enter");
      check(await on(p) === all && await focus(p) === "home", "Edit opens by key, with the keyboard on the first tile", [await on(p), await focus(p)]);
      await p.keyboard.press("Shift+ArrowRight"); const k1 = await on(p), f1 = await focus(p); await p.keyboard.press("Shift+ArrowDown"); const k2 = await on(p); await p.keyboard.press("Shift+ArrowUp"); await p.keyboard.press("Shift+ArrowLeft"); const k3 = await on(p), s3 = await spot(p); await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); const k4 = await on(p), f4 = await focus(p);
      check(k1.startsWith("course home arena") && f1 === "home" && k2.split(" ").indexOf("home") === 7 && k3 === all && s3 === "" && k4 === all.replace("course ", "") && f4 === "arena", "Shift and the arrow keys move a tile, Enter takes it out, and the keyboard stays there", [k1, f1, k2, k3, s3, k4, f4]);
      await p.click('.fe-off [data-key="trends"]'); check((await on(p)).endsWith("settings trends"), "a press on a tile below adds it", await on(p));
      const at = k => p.evaluate(k => { const r = document.querySelector(`.fe-on [data-key="${k}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, k), A = await at("trends"), B = await at("home"); await p.mouse.move(...A); await p.mouse.down(); await p.mouse.move(A[0] - 20, A[1] - 10, { steps: 3 }); await p.mouse.move(...B, { steps: 8 }); await p.waitForTimeout(120); await p.mouse.up(); await p.waitForTimeout(100);
      check((await on(p)).startsWith("trends home arena") && (await spot(p)).startsWith("trends home arena"), "a tile is dragged to its place and isn't pressed by that", await on(p));
      const C = await at("drill"); await p.mouse.move(...C); await p.mouse.down(); await p.mouse.move(...B, { steps: 8 }); await p.waitForTimeout(120); await p.keyboard.press("Escape"); await p.mouse.up(); await p.waitForTimeout(350); check((await on(p)).startsWith("trends home arena editor drill") && await p.evaluate(() => document.querySelector("#find").classList.contains("edit")), "Escape puts a dragged tile back", await on(p));
      await p.click(".fe label:has([data-k=sp_acts])"); await p.keyboard.press("Escape"); const g1 = await groups(p), open1 = await p.evaluate(() => document.querySelector("#find").open && document.activeElement.id), first = await p.getAttribute("#find .ft", "href"); await p.keyboard.press("Escape");
      check(g1.includes("Apps and pages") && !g1.includes("Actions") && open1 === "find-q" && first === "#trends" && !await p.evaluate(() => document.querySelector("#find").open), "Escape leaves Edit first and then closes the search; a group that is hidden stays away", [g1, open1, first]);
      await p.evaluate(() => { location.hash = "tracker"; }); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(500); await p.keyboard.press(K); await p.waitForSelector("#find[open] .ft"); check(await p.getAttribute("#find .ft", "href") === "#trends" && !(await groups(p)).includes("Actions"), "all of it is there after a reload"); await p.keyboard.press("Escape");
      const p2 = await c.newPage(); await p2.goto(URL + "#mock"); await p2.waitForTimeout(500); await p2.keyboard.press(K); await p2.waitForSelector("#find[open]"); const last = await p2.evaluate(() => [...document.querySelectorAll('#find [aria-label="Last visited"] a')].map(a => a.getAttribute("href")).join()); check(/#tracker/.test(last), "a new visit knows the pages of the last one", last); await p2.close();
      // the settings
      await p.evaluate(() => OPEN_SETTINGS("find")); await p.click('[data-set="spLast"] button'); await p.click('#spane-find label:has([data-check="sk_problem"])'); await p.click('[data-set="spAns"] button'); await p.evaluate(() => dispatchEvent(new Event("pagehide"))); const gone = await p.evaluate(() => localStorage.getItem("tic-device:recent"));
      await p.click("[data-find-edit]"); const ed = await p.evaluate(() => [document.querySelector("#settings").open, document.querySelector("#find").classList.contains("edit"), document.querySelector(".fe [data-k=spLast]").checked].join()); await p.click(".fdone"); const g2 = await groups(p); await p.fill("#find-q", "heap"); const g3 = await groups(p);
      check(gone === null && ed === "false,true,false" && !/Last visited/.test(g2) && /Lessons/.test(g3) && !/Problems|Quick answer/.test(g3), "the settings say what it shows and finds; without the last pages none are kept", [gone, ed, g2, g3]); await p.keyboard.press("Escape");
      await p.evaluate(() => { SET.theme = "sepia"; saveSettings(); OPEN_SETTINGS("find"); }); await p.click("#set-findreset"); check(await p.evaluate(() => [SET.spot, SET.spLast, SET.spAns, "sp_acts" in SET, "sk_problem" in SET, SET.theme, document.querySelector('[data-check="sk_problem"]').checked].join("|")) === "|true|true|false|false|sepia|true", "its reset puts back the search and nothing else");
      await p.evaluate(() => { document.querySelector("#settings").close(); SET.spot = "gone tracker"; for (const k of ["cont", "acts"]) SET["sp_" + k] = false; SET.spLast = false; store.set("settings", SET); FIND.open(); }); const odd = await p.evaluate(() => document.querySelectorAll("#find [role=option]").length); await p.evaluate(() => { document.querySelector("#find").close(); SET.sp_apps = false; FIND.open(); }); check(odd === 1 && await p.isVisible(".fedit") && /Type to find/.test(await p.textContent(".fgs")), "a key that no longer exists is left out, and with everything hidden Edit is still there", odd); await c.close(); }
    { const { c, p } = await mk(phone(360, 740)); await p.click("#find-btn"); await p.waitForSelector("#find[open] .ft"); const fit = () => p.evaluate(() => [...document.querySelectorAll("#find :is(.ft,.fedit,.fdone,.fe .checks label,.fe .acts button)")].filter(e => e.offsetWidth).filter(e => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44 || r.left < 0 || r.right > innerWidth || e.scrollWidth > e.clientWidth + 1; }).map(e => e.className + e.textContent)), a = await fit(); await p.click(".fedit"); const b = await fit(); check(!a.length && !b.length, "on a small phone every tile and button fits and is easy to touch", [a, b]);
      const box = k => p.evaluate(k => { const r = document.querySelector(`.fe-on [data-key="${k}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, k), T = (type, at) => p.evaluate(([type, at, k]) => { const o = { pointerId: 7, pointerType: "touch", bubbles: true, cancelable: true, clientX: at.x, clientY: at.y, button: 0 }, Z = document.querySelector(".fe-on"); Z.setPointerCapture = () => {}; (type === "pointerdown" ? document.elementFromPoint(at.x, at.y) : Z).dispatchEvent(new PointerEvent(type, o)); }, [type, at]);
      const A = await box("mock"), B = await box("home"); await T("pointerdown", A); await T("pointermove", { x: A.x, y: A.y - 40 }); await p.waitForTimeout(350); const still = await p.evaluate(() => !document.querySelector(".ft.drag")); await T("pointerup", B);
      await T("pointerdown", A); await p.waitForTimeout(350); const up = await p.evaluate(() => !!document.querySelector(".ft.drag")); await T("pointermove", B); await p.waitForTimeout(150); await T("pointerup", B); await p.waitForTimeout(100); check(still && up && (await on(p)).startsWith("mock home course"), "a finger that moves at once scrolls; one that holds a tile moves it", [still, up, await on(p)]);
      await p.waitForTimeout(350); await p.tap('.fe-on [data-key="mock"]'); await p.tap(".fe-def"); check(await on(p) === all && await spot(p) === "", "Back to the default"); await c.close(); } }
  console.log("7c. The search: what it says is right, and what was erased is gone");
  { const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, ...noSW }), p = await c.newPage(); p.on("pageerror", e => errors.push("7c: " + e.message)); p.on("dialog", d => d.accept()); await p.goto(URL + "#course"); await p.waitForTimeout(500); await p.evaluate(() => { SET.anim = "off"; saveSettings(); });
    const go = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(350); }, load = async () => { await p.reload(); await p.waitForFunction(() => typeof curView !== "undefined" && curView); await p.waitForTimeout(500); };
    const open = async () => { if (!await p.evaluate(() => (document.querySelector("#find") || {}).open)) { await p.keyboard.press("Control+k"); await p.waitForSelector("#find[open]"); } }, type = async q => { await open(); await p.fill("#find-q", q); await p.waitForTimeout(60); return p.evaluate(() => ({ text: document.querySelector("#find-list").innerText.replace(/\s+/g, " "), rows: [...document.querySelectorAll("#find [role=option]")].map(e => e.innerText.replace(/\s+/g, " ")) })); }, shut = () => p.evaluate(() => { const d = document.querySelector("#find"); if (d && d.open) d.close(); });
    const set = o => p.evaluate(o => { Object.assign(SET, o); store.set("settings", SET); }, o), def = () => p.evaluate(() => resetFind());
    await go("c-dsa.arrays"); await go("ch-3"); await go("home"); await load(); const had = await p.evaluate(() => recents().length); await p.evaluate(() => OPEN_SETTINGS("data")); await p.click("#set-reset"); await p.waitForTimeout(2600); await load(); await open(); const gone = [await p.evaluate(() => localStorage.getItem("tic-device:recent")), (await type("")).text]; await shut();
    check(had > 2 && !/arrays|ch-/.test(gone[0]) && !/Core patterns|Arrays: /.test(gone[1]), "Reset everything forgets the pages visited last, too", [had, gone]);
    const sums = { "99999999999999/2": "49,999,999,999,999.5", "123456789012345/2": "61,728,394,506,172.5", "1234567890123.5+1": "1,234,567,890,124.5", "2^50/3": "about 375,299,968,947,541", "0.1+0.2": "0.3", "7//2": "3", "-5//2": "-3", "5//-2": "-3", "-6//2": "-3", "7.5//2": "3", "2^70//3": "393,530,540,239,137,101,141", "10/4": "2.5", "1/0": "Can't divide by zero", "1//0": "Can't divide by zero", "5%0": "Can't divide by zero", "1/0 knapsack": null, "10^20/3": "about 3.333 × 10^19", "1/10000000": "1 × 10^-7" };
    const got = await p.evaluate(L => L.map(q => { const a = FIND.answer(q); return a && a.alone ? a.b : null; }), Object.keys(sums)), off = Object.keys(sums).filter((q, i) => got[i] !== sums[q]).map(q => [q, got[Object.keys(sums).indexOf(q)]]); check(!off.length, "a sum's digits are right, also in large numbers, // rounds down as in Python, and nothing is divided by zero", off);
    const z = await type("1/0"); await p.keyboard.press("Enter"); check(z.rows.length === 1 && /^Can't divide by zero$/.test(z.rows[0].trim()) && await p.inputValue("#find-q") === "1/0", "a division by zero says so, instead of unrelated results", z.rows);
    const names = await type("/").then(r => p.evaluate(() => [...document.querySelectorAll("#find .ft")].map(e => e.innerText.trim()))), lost = []; for (const n of names) if (/No page is called/.test((await type("/" + n.toLowerCase())).text)) lost.push(n); const se = await type("/settings"); check(names.length > 15 && names.includes("Editor") && !lost.length && /Open settings/.test(se.rows[0]), "after / everything that is listed there is found by its name, Settings and Editor too", [lost, se.rows]);
    // how fast something is: right, or no answer at all
    const big = { "heap sort complexity": /^Big-O: Heap sort\|O\(n log n\)/, "set big o": /^Big-O: Set\|.*O\(1\) on average, O\(n\) at worst/, "sort big o": /^Big-O: Sort\|O\(n log n\)/, "sorting complexity": /^Big-O: Sorting\|O\(n log n\)/, "sorting algorithms big o": /^Big-O: Sorting\|O\(n log n\)/, "python list big o": /^Big-O: List\|Index and append O\(1\).*middle O\(n\)/, "prefix sum big o": /^Big-O: Prefix sum\|O\(n\) to build.*range is O\(1\)/, "what is the time complexity of a bst?": /O\(log n\) when it is balanced/, "dfs runtime": /^Big-O: DFS\|O\(V \+ E\)/, "space complexity of merge sort": /O\(n\) memory/,
      "tree sort complexity": null, "sorted set big o": null, "topological sort dp complexity": null, "space complexity of dijkstra": null, "string big o": null, "graph big o": null, "recursion complexity": null, "time complexity": null, "big o": null };
    const bo = await p.evaluate(L => L.map(q => { const a = FIND.answer(q); return a && a.b + "|" + a.x; }), Object.keys(big)), wrong = Object.keys(big).map((q, i) => [q, bo[i]]).filter(([q, a]) => big[q] ? !a || !big[q].test(a) : a && /O\(/.test(a)); check(!wrong.length, "how fast something is: the answer is about the very thing that was asked for, or there is none", wrong);
    const dead = await p.evaluate(() => FIND.costs().filter(c => !c[1]).map(c => c[0])); check(!dead.length, "and every one of those answers names a lesson that exists", dead);
    const no = await type("recursion complexity"); check(!/Big-O: /.test(no.text) && no.rows.some(r => /^Recursion/.test(r)), "without a sure answer the lessons about it still come", no.rows.slice(0, 4));
    const mean = await p.evaluate(() => Object.fromEntries(["kernel", "epoch", "method", "scope", "heap", "stack", "failover", "deque", "tree", "ram", "what is a deque?", "json", "set"].map(q => { const a = FIND.answer(q); return [q, a ? [a, a.two].filter(Boolean).map(x => x.to).join(" ") : null]; })));
    check(mean.kernel === "c-hw.gpu c-os.intro" && mean.epoch === "c-hld.idgen c-ml.gd" && mean.method === null && mean.scope === null && mean.heap === "c-dsa.heap" && mean.stack === "c-dsa.stack c-os.stackheap" && mean.tree === null && [mean.deque, mean["what is a deque?"], mean.json, mean.set].every(x => /^c-\S+$/.test(x)), "a word with two meanings gets both, each from its lesson; one with more meanings gets none", mean);
    const ke = await type("kernel"); await p.waitForTimeout(600); check(/^Two meanings/i.test(ke.text) && /^Kernel .*GPU/.test(ke.rows[0]) && /^Kernel .*OS/.test(ke.rows[1]) && await p.evaluate(() => document.querySelector("#find [aria-selected=true]").id === "fo2" && / Or: /.test(document.querySelector("#find [role=status]").textContent)), "both stand above the results, are read out, and Enter opens the first result", ke.rows.slice(0, 3));
    await shut(); await set({ sk_problem: false, spAns: false, spot: "drill home", sp_acts: false, spLast: false }); await open(); await p.fill("#find-q", ""); await p.click(".fedit"); await p.click(".fe-def"); const ed = await p.evaluate(() => [SET.spot, SET.sp_acts, SET.spLast, SET.sk_problem, SET.spAns].join()); await shut(); await def(); const all = await p.evaluate(() => [SET.sk_problem, SET.spAns].join());
    check(ed === ",,true,false,false" && all === ",true", "Back to the default in Edit changes only what Edit shows. Reset search in the settings resets all of it", [ed, all]);
    const KIND = ["lesson", "problem", "design", "topic", "page", "act", "part", "set"]; await set(Object.fromEntries(KIND.map(k => ["sk_" + k, false]))); const o1 = await type("sliding window"), o2 = await type("qwxzv"), o3 = await type("binary search"); await p.click("#find [role=option]:last-child >> text=Search everything once"); const o4 = await p.evaluate(() => document.querySelectorAll("#find .frow").length); const o5 = await type("binary search t"); await set({ sk_lesson: false }); await shut(); await def();
    check([o1, o3].every(o => !/Nothing here/.test(o.text) && /switched off in Settings, Search/.test(o.text)) && /Nothing here is called/.test(o2.text) && o4 > 6 && /switched off/.test(o5.text), "what isn't found only because its kind is switched off says so, and can be looked for once", [o1.text, o3.text, o4]);
    await type(""); await set({ sp_cont: false, sp_apps: false, sp_acts: false, spLast: false }); await shut(); await open(); await p.fill("#find-q", ""); const bare = await p.evaluate(() => [document.querySelectorAll("#find [role=option]").length, document.querySelector(".fsel").offsetHeight, document.querySelector("#find-q").getAttribute("aria-activedescendant")]); await shut(); await def();
    check(bare.join() === "0,0,", "with nothing to show before you type, nothing looks chosen", bare);
    await set({ spot: "home home home drill" }); await open(); await p.click(".fedit"); const twice = [await p.locator(".fe-on .ft").count()]; await p.click('.fe-on .ft[data-key="drill"]'); twice.push(await p.evaluate(() => SET.spot)); await shut(); await def(); check(twice.join() === "2,home", "a grid that was saved with the same tile twice shows it once", twice);
    const rec = []; for (const bad of ["{bad", '{"a":1}', '[1,null,"ch-99",{"a":1},"ch-patterns"]']) { await p.evaluate(b => { HIST.s = []; HIST.i = -1; sessionStorage.removeItem("tic:hist"); localStorage.setItem("tic-device:recent", b); }, bad); await load(); await go("c-dsa.two"); await go("course"); await load(); rec.push(await p.evaluate(() => localStorage.getItem("tic-device:recent"))); await open(); rec.push(/Two pointers/.test((await type("")).text)); await shut(); }
    check(rec[0].startsWith('["course","c-dsa.two"') && rec[2].startsWith('["course","c-dsa.two"') && !/null|\{|1/.test(rec[4]) && /ch-patterns/.test(rec[4]) && rec[1] && rec[3] && rec[5], "a damaged list of the pages visited last repairs itself", rec);
    // 7c: more
    await c.close(); }

  console.log("8. The Android app's own settings");
  {
    const c = await browser.newContext({ ...phone(390, 844), ...noSW, userAgent: "Mozilla/5.0 (Linux; Android 15) TICApp/2" }), p = await c.newPage();
    p.on("pageerror", e => errors.push(e.message));
    await p.addInitScript(() => { window.sent = []; window.TICApp = { setDaily: (...x) => sent.push(x.join()), version: () => "2.4", checkUpdate: () => sent.push("check") }; });
    await p.goto(URL + "#home"); await p.waitForSelector(".view.on"); await p.evaluate(() => OPEN_SETTINGS("data"));
    const at = () => p.evaluate(() => ({ on: $("#ss-daily").getAttribute("aria-checked"), time: !!$("#set-dtime").offsetWidth, msg: $("#set-dmsg").textContent, sent: sent.splice(0).join(" ") }));
    const off = await at(); await p.click("#ss-daily"); const on = await at(); await p.fill("#set-dtime", "00:30"); const night = await at();
    check(off.on === "false" && !off.time && on.on === "true" && on.time && on.sent === "true,19,0", "the daily reminder is a switch, and its time shows once it is on", [off, on]);
    check(night.sent === "true,0,30", "a new time goes to the phone, also one just after midnight", night);
    await p.evaluate(() => TICDaily(false)); const no = await at(); check(no.on === "false" && !no.time && /blocked/.test(no.msg), "it turns itself off and says why when the phone blocks notifications", no);
    await p.click("#set-appchk"); const v = await at(); check(v.sent === "check" && /2\.4/.test(await p.textContent("#set-appv")), "the app's version is there, with a button that looks for a newer one", v);
    // a finger needs 44 px: 21 px above and below the middle of a control, a touch still belongs to it
    const thin = await p.evaluate(() => { const bad = []; for (const t of $$("#set-tabs button")) { t.click(); for (const e of [t, ...$$("#settings .setx,#set-body button,#set-body .dinp")]) { if (!e.offsetWidth) continue; e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (![-21, 21].every(d => e.contains(document.elementFromPoint(x, y + d)))) bad.push(e.id || e.className || e.textContent.trim()); } } return bad; });
    if (await p.evaluate(() => matchMedia("(pointer:coarse)").matches)) check(!thin.length, "on a touch screen every control is as large as a finger", thin);
    await c.close();
  }

  console.log("9. The page that is open follows a setting at once");
  {
    const c = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW }), p = await c.newPage();
    p.on("pageerror", e => errors.push(e.message));
    await p.addInitScript(() => { if (!localStorage.getItem("tic:solved")) localStorage.setItem("tic:solved", JSON.stringify({ w4: 1, h1: 1 })); });
    await p.goto(URL + "#home"); await p.waitForSelector(".view.on");
    const go = async (h, s) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForSelector(s, { state: "attached" }); await p.waitForTimeout(200); };
    const set = (tab, k, v) => p.evaluate(([tab, k, v]) => { OPEN_SETTINGS(tab); const g = $(`#set-body [data-set="${k}"]`); $$("button", g).find(b => g.matches(".swi") || b.dataset.v === JSON.stringify(v)).click(); $("#settings").close(); }, [tab, k, v]);
    const n = s => p.locator(`.view.on ${s}:visible`).count(), rows = async () => [await n("tr.pr"), await n(".smk.ok")];
    await set("layout", "hero", false); const today = await n("h1"); await go("roadmap", "#rm-next a"); const top = [await n(".lede"), await n("#rm-next"), await n("h1")]; await set("layout", "hero", true);
    check(today === 1 && top.join() === "1,0,1" && await n("#rm-next") === 1, "the row with the next problem on the Roadmap goes and comes back at once, and no page loses its head", [today, top]);
    await go("python", "#python tr.pr"); const r1 = await rows(); await go("home", "#home h1"); await p.evaluate(() => { solved.w1 = 1; store.set("solved", solved); }); await go("python", "#python tr.pr"); const r2 = await rows();
    check(r1[1] === 1 && r2[1] === 2 && r1[0] === r2[0], "a list of problems shows what you solved in the meantime", [r1, r2]);
    await set("practice", "hideSolved", true); const r3 = await rows(); await go("arena", "#af-table tr.pr"); const a1 = [await n(".smk.ok"), await p.textContent("#af-count")]; await set("practice", "hideSolved", false); const a2 = await p.textContent("#af-count");
    check(r3[1] === 0 && a1[0] === 0 && !/solved/.test(a1[1]) && / 3 solved/.test(a2), "solved problems leave the open list, and come back", [r3, a1, a2]);
    await go("solve-h1", "#ws-ltabs"); await p.click('#ws-ltabs [data-t="hints"]'); await p.waitForSelector("#solve .hcards"); const h0 = await n(".hintc"); await set("practice", "hints", "open"); const h1 = await n(".hintc"); await set("practice", "hints", "closed");
    check(h0 === 0 && h1 === 3, "hints open on the problem you are at", [h0, h1]);
    await go("t-window", "#t-window .lmode"); await set("learn", "lesson", "quick"); const m1 = await p.innerText("#t-window .lmode"); await set("learn", "lesson", "full"); const m2 = await p.innerText("#t-window .lmode");
    check(/^\s*Quick review/.test(m1) && /^\s*Full guided/.test(m2), "a guided lesson names the style that is on", [m1, m2]);
    await go("c-os.deadlock", "#recall1"); const g0 = [await n("#recall1"), await n(".rc-body")]; await set("learn", "recall", false); const g1 = [await n("#recall1"), await n(".rc-body")]; await set("learn", "recall", true);
    check(g0.join() === "1,0" && g1.join() === "0,1", "without the recall question the summary is open", [g0, g1]);
    await go("c-dsa.ll", "#concept .cm-content"); const px = S => p.evaluate(S => S.map(s => parseFloat(getComputedStyle($("#concept " + s)).fontSize)), S), TEXT = [".hk-s", ".cbody.basic", ".lsec p:not([class])", ".mopt", ".lsec>.meta"], CODE = [".cpw>pre", ".mcode", ".cm-content"];
    const t0 = await px(TEXT), c0 = await px(CODE); await set("look", "ts", "xl"); await set("editor", "fs", "xl"); const t1 = await px(TEXT), c1 = await px(CODE);
    check(t0.every((x, i) => Math.abs(t1[i] - x - 3) < .01), "every text you read on a lesson follows the text size", [t0, t1]);
    check(c0.every((x, i) => c1[i] > x + 2), "and all code on it the code font size", [c0, c1]);
    // at the largest size: how many headings stand over text, and those that are smaller than it
    const under = () => p.evaluate(() => { const size = e => parseFloat(getComputedStyle(e).fontSize), H = $$(".view.on :is(h2,h3,h4)").filter(h => h.checkVisibility() && h.nextElementSibling?.checkVisibility()); return [H.length, ...H.filter(h => size(h) < size(h.nextElementSibling)).map(h => h.textContent.trim().slice(0, 40))]; });
    const u1 = await under(); await go("behav", "#behav h4"); const u2 = await under(); check(u1.length + u2.length === 2 && u1[0] > 5 && u2[0] > 3, "no heading is smaller than the text under it", [u1, u2]);
    await c.close();
  }

  console.log("10. Every theme can be read with every accent, and the keyboard's place can be seen");
  {
    const c = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW }), p = await c.newPage();
    p.on("pageerror", e => errors.push(e.message));
    await p.addInitScript(() => localStorage.setItem("tic:cst", JSON.stringify({ "dsa.ll": { o: 1, v: 1, r: 1 } })));   // the drill asks about lessons you've started
    await p.goto(URL + "#home"); await p.waitForSelector(".view.on");
    // colours as they are painted: a pixel gets every ground from the page up, then the colour itself
    await p.evaluate(() => {
      const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), probe = document.body.appendChild(document.createElement("i"));
      const lum = L => { g.clearRect(0, 0, 1, 1); for (const c of L) { g.fillStyle = c; g.fillRect(0, 0, 1, 1); } return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).reduce((a, v, i) => a + [.2126, .7152, .0722][i] * ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0); };
      window.INK = { on: (c, G, U = G) => { const a = lum([...G, c]), b = lum(U); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); },   // colour c on the grounds G, against U beside it
        of: n => { probe.style.color = `var(--${n})`; return getComputedStyle(probe).color; }, under: e => { const L = []; for (; e; e = e.parentElement) L.unshift(getComputedStyle(e).backgroundColor); return L; },
        themes: ["light", "forest", "sepia", "nord", "dark", "amoled"], look: (theme, accent) => { Object.assign(SET, { theme, accent }); applySettings(); } };
    });
    const go = async (h, s) => { await p.evaluate(h => { INK.look("light", "deep"); location.hash = h; }, h); await p.waitForSelector(s, { state: "attached" }); await p.waitForTimeout(400); };
    const weak = await p.evaluate(() => { const out = [], T = "ink:bg card soft side,mute:bg card soft side,link:bg card,actext:bg card acsoft,acink:ac achov,ok:bg card hover,bad:bg card hover,warn:bg card hover,okink:okbg,badink:badbg,warnink:warnbg,sparkink:sparksoft", M = "inbd:bg card soft side,edge:bg card,ac:bg card side";
      for (const th of INK.themes) for (const ac of ["deep", "blue", "teal", "violet", "pink", "orange"]) { INK.look(th, ac);
        for (const [L, min] of [[T, 4.5], [M, 3]]) for (const x of L.split(",")) { const [a, B] = x.split(":"); for (const b of B.split(" ")) { const r = INK.on(INK.of(a), [INK.of(b)]); if (r < min - .005) out.push(`${th}/${ac} ${a} on ${b} ${r.toFixed(2)}`); } } }
      return out; });
    check(!weak.length, "words stand at least 4.5 to 1 on every ground, edges and marks 3 to 1", weak.slice(0, 8));
    const fields = []; let seen = 0;
    for (const [h, s] of [["arena", "#af-q"], ["coach", "#coach textarea"], ["drill", "#fc-in"], ["behav", ".story"], ["c-dsa.ll", "#concept .chki"]]) { await go(h, s);
      const r = await p.evaluate(() => { const out = [], E = $$(".view.on :is(input,textarea)[placeholder]:not(:disabled)");
        for (const e of E) for (const th of INK.themes) { INK.look(th, "deep"); const G = INK.under(e), U = INK.under(e.parentElement), w = getComputedStyle(e, "::placeholder"), k = `${th} ${e.id || e.className} `, words = +w.opacity < 1 ? 0 : INK.on(w.color, G), edge = Math.max(INK.on(getComputedStyle(e).borderBottomColor, G, U), INK.on("transparent", G, U));
          if (words < 4.5) out.push(k + "words " + words.toFixed(2)); if (edge < 3) out.push(k + "edge " + edge.toFixed(2)); }
        return [E.length, out]; }); seen += r[0]; fields.push(...r[1].map(x => h + ": " + x)); }
    check(seen > 10 && !fields.length, `every field has an edge, and its hint can be read (${seen} looked at)`, fields.slice(0, 8));
    // the ring is drawn on the thing itself (offset below 0) or beside it, and a box that hides what sticks out may not cut it
    const rings = []; let reached = 0;
    for (const [h, s, act] of [["home", ".sbgo"], ["drill", "#fc-in", "#fc-show"], ["solve-h1", "#solve .cm-content"], ["c-dsa.ll", "#concept .cp"]]) { await go(h, s); if (act) { await p.click(act); await p.waitForTimeout(500); } await p.keyboard.press("Tab");
      for (const th of ["light", "dark"]) { const r = await p.evaluate(th => { const out = []; let n = 0; INK.look(th, "deep");
        for (const e of $$('a[href],button,summary,input,select,textarea')) { if (e.disabled || e.tabIndex < 0 || !e.checkVisibility({ visibilityProperty: true }) || e.closest("[inert]") || e.matches(".cp")) continue; e.focus({ preventScroll: true }); const s = getComputedStyle(e); if (document.activeElement !== e || s.outlineStyle === "none") continue; n++;   // some draw it around the whole row; .cp lies on the code beside it
          const off = parseFloat(s.outlineOffset), r = INK.on(s.outlineColor, INK.under(off < 0 ? e : e.parentElement)), k = `${th} ${e.id || e.className || e.tagName} `; if (r < 3) out.push(k + r.toFixed(2));
          const b = e.getBoundingClientRect(), w = off + parseFloat(s.outlineWidth) - .6; for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const q = getComputedStyle(x); if (/hidden|clip/.test(q.overflowX) && !e.closest("pre")) { const c = x.getBoundingClientRect(); if (b.left - w < c.left || b.right + w > c.right) out.push(k + "cut off"); break; } if (q.position === "fixed") break; } }
        document.activeElement.blur(); return [n, [...new Set(out)]]; }, th); reached += r[0]; rings.push(...r[1].map(x => h + ": " + x)); } }
    check(reached > 400 && !rings.length, `the keyboard's ring stands out wherever it goes, and nothing cuts it off (${reached} places)`, rings.slice(0, 8));
    // paper is white, also when the screen isn't
    const pale = []; let printed = 0; await go("c-dsa.ll", "#concept .cm-content"); await p.emulateMedia({ media: "print" });
    for (const th of ["nord", "amoled"]) { const r = await p.evaluate(th => { INK.look(th, "teal"); dispatchEvent(new Event("beforeprint")); const out = [], E = $$(".view.on *").filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.checkVisibility() && !e.closest("svg"));
      for (const e of E) { const r = INK.on(getComputedStyle(e).color, INK.under(e)); if (r < 4.5) out.push(`${th} ${e.className || e.tagName} ${r.toFixed(2)}`); } const D = document.documentElement.dataset, on = D.theme; dispatchEvent(new Event("afterprint")); return [E.length, on === "light" && D.theme === "dark" && D.skin === th ? out : [on, D.theme, D.skin, ...out]]; }, th); printed += r[0]; pale.push(...r[1]); }
    check(printed > 400 && !pale.length, `a dark theme prints dark words on white, and is back afterwards (${printed} looked at)`, pale.slice(0, 8));
    await p.setViewportSize({ width: 718, height: 900 }); await go("solve-ldb3", "#ws-left h1,#ws-left h2"); const end = await p.evaluate(() => [$("#ws-left").clientHeight, $("#ws-left").scrollHeight, document.documentElement.scrollHeight]);
    check(end[0] === end[1] && end[2] > 1200, "a long problem prints to its end, not only what the window shows", end);
    // on a slow connection the start screen speaks before css/site.css, and with it the colours of the theme, is there
    const early = []; for (const th of ["light", "dark"]) { const q = await c.newPage(); await q.addInitScript(th => localStorage.setItem("tic:settings", JSON.stringify({ theme: th })), th); await q.route(/site\.css/, () => {}); q.goto(URL).catch(() => {}); await q.waitForSelector("#boot p", { state: "attached" });
      early.push(await p.evaluate(([c, g]) => +INK.on(c, [g]).toFixed(2), await q.evaluate(() => { const b = document.querySelector("#boot"); return [getComputedStyle(b.querySelector("p")).color, getComputedStyle(b, "::before").backgroundColor]; }))); await q.close(); }
    check(early.every(x => x >= 4.5), "what the start screen says can be read from its first moment, light and dark", early);
    await c.close();
  }

  console.log("11. In high contrast (forced colours) you still see what is chosen and what is done");
  {
    const c = await browser.newContext({ viewport: { width: 1400, height: 900 }, forcedColors: "active", colorScheme: "dark", ...noSW }), p = await c.newPage(), same = [];
    p.on("pageerror", e => errors.push(e.message));
    await p.addInitScript(() => localStorage.setItem("tic:cst", JSON.stringify({ "dsa.arrays": { o: 1, v: 1, r: 1 } })));
    await p.goto(URL + "#home"); await p.waitForSelector(".view.on");
    if (await p.evaluate(() => matchMedia("(forced-colors: active)").matches)) {
      check(await p.evaluate(() => SET.theme === "light" && document.documentElement.dataset.theme === "dark"), "shapes that keep their colours take those for a dark ground when the system has one");
      // the first is chosen, on or begun, the second isn't: a ground of its own has to say so
      const pair = async (a, b) => { const r = await p.evaluate(S => S.map(s => { const e = $$(s).find(e => e.checkVisibility()), c = e && getComputedStyle(e); return c ? c.backgroundColor + c.backgroundImage : "not there"; }), [a, b]); if (r[0] === r[1] || r.includes("not there")) same.push([a, ...r]); };
      await pair(".side .si.on", ".side .si:not(.on)");
      for (const [tab, a, b] of [["look", ".seg .on", ".seg button:not(.on)"], ["look", ".swatches [title=Blue] .tpv", ".swatches [title=Pink] .tpv"], ["practice", ".swi .on", ".swi button:not(.on)"]]) { await p.evaluate(t => OPEN_SETTINGS(t), tab); await pair("#set-body " + a, "#set-body " + b); await pair("#set-tabs .on", "#set-tabs button:not(.on)"); }
      await p.evaluate(() => { $("#settings").close(); store.local("_sync", { code: "ABCD-EFGH-JKMN-PQRS-TVWX", mode: "manual" }); SYNC.setMode("manual"); OPEN_SETTINGS("data"); }); await p.waitForSelector("#sync-manual"); await pair("#sync-manual", "#sync-auto"); await p.evaluate(() => { $("#settings").close(); store.local("_sync", null); });
      for (const [h, s, a, b] of [["arena", "#af-table tr.pr", "#af-d .on", "#af-d button:not(.on)"], ["solve-h1", "#solve .cm-content", "#ws-ltabs .on", "#ws-ltabs button:not(.on)"], ["c-dsa.arrays", "#concept .lforms", ".lforms .on", ".lforms button:not(.on)"], ["c-dsa.arrays", "#concept .lforms", ".side .sl .pip.s1", ".side .sl .pip.s0"]]) { await p.evaluate(h => { location.hash = h; }, h); await p.waitForSelector(s, { state: "attached" }); await p.waitForTimeout(200); await pair(a, b); }
      check(!same.length, "chosen buttons, switches and marks don't look like the others", same);
      await p.keyboard.press("Control+k"); await p.waitForSelector("dialog.find input"); await p.keyboard.type("linked"); await p.waitForSelector("dialog.find .frow mark");
      const m = await p.evaluate(() => [getComputedStyle($("dialog.find a.frow:not([aria-selected=true]) mark")).color, getComputedStyle(document.body).backgroundColor]);
      check(m[0] !== m[1], "the letters you typed can be read in what the search finds", m);
    } else console.log("  (this browser can't show it)");
    await c.close();
  }

  console.log("Full screen: only the page");
  {
    const KEYS = ["focusBar", "focusSide", "focusToc", "focusProg", "focusNav"];
    for (const [name, size] of [["computer", { viewport: { width: 1400, height: 900 } }], ["phone", phone(360, 740)]]) {
      const small = name === "phone", c = await browser.newContext({ ...size, ...noSW }), p = await c.newPage(); p.on("pageerror", e => errors.push(e.message));
      // on a phone the browser says no to its own full screen, as an iPhone or a frame does
      await p.addInitScript(no => { if (no) Element.prototype.requestFullscreen = () => Promise.reject(new TypeError("no")); if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", JSON.stringify({ anim: "off", focusNav: "broken" })); }, small);
      await p.goto(URL + "#c-dsa.two"); await p.waitForTimeout(700); await p.evaluate(() => window.scrollTo(0, 1500)); await p.waitForTimeout(300);
      const see = () => p.evaluate(() => { const on = q => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === "visible"; }, x = document.querySelector("#focus-x").getBoundingClientRect(), y = window.fsAt ? Math.round(fsAt[0].getBoundingClientRect().top - fsAt[1]) : 0;
        return { shown: [on("#set-btn"), on("#side") || on("#focus-side"), on("#toc") || on("#focus-toc"), on("#c-steps"), on("#concept .cnav")].map(Number).join(""), out: x.width >= 44 && x.left >= 0 && x.right <= innerWidth && x.bottom <= innerHeight, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, y }; });
      await p.evaluate(() => { const e = readingSpot(stickyOffset()); window.fsAt = [e, e.getBoundingClientRect().top]; });
      await p.evaluate(() => OPEN_SETTINGS("layout")); await p.click("[data-full]"); await p.waitForTimeout(400); const s0 = await see(), bad = [];
      check(s0.shown === "00000" && s0.out && Math.abs(s0.y) <= 2 && s0.wide <= 0, `${name}: nothing but the page, the way out is in sight and the line you read stays`, s0);
      await p.click("#focus-x"); for (let i = 0; i < 5; i++) { await p.click(`#fl-${KEYS[i]}`); await p.waitForTimeout(150); const s = await see(); await p.click(`#fl-${KEYS[i]}`); await p.waitForTimeout(100); const o = await see(); const want = small && i === 0 ? /^1/ : new RegExp("^" + "0".repeat(i) + "1" + "0".repeat(4 - i) + "$"); if (!want.test(s.shown) || o.shown !== "00000" || !s.out || Math.abs(s.y) > 2 || Math.abs(o.y) > 2 || s.wide > 0) bad.push([KEYS[i], s, o]); }
      check(!bad.length, `${name}: each switch shows its own thing and takes it away again, and the page stays where it is`, bad);
      await p.click("#fl-focusProg"); await p.click("#fl-focusSide"); await p.keyboard.press("Escape"); const kept = await p.evaluate(() => [document.querySelector("#focus-menu").hidden, FOCUS.on, document.activeElement.id].join()); check(kept === "true,true,focus-x", `${name}: Escape closes the small menu first`, kept);
      if (small) { await p.click("#focus-side"); await p.waitForTimeout(300); const d = await p.evaluate(() => DRAWER.which()); await p.evaluate(() => TICBack()); check(d === "side" && await p.evaluate(() => FOCUS.on && !DRAWER.which()), "phone: the menu has its button in the corner, and Back closes the menu and not the full screen", d); }
      // the small menu lists what the page has, and finding that out moves nothing
      const rows = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(600); return p.evaluate(() => { const y = scrollY; document.querySelector("#focus-x").click(); const r = [...document.querySelectorAll("#focus-menu .fxr")].map(x => +(x.getClientRects().length > 0)).join(""), s = Math.abs(scrollY - y) + document.documentElement.className.match(/f-\w+/g).sort().join(); document.querySelector("#focus-x").click(); return r + " " + s; }); };
      const has = [await rows("solve-w1"), await rows("course"), await rows("c-dsa.two")]; check(has.join("|") === "11001 0f-prog,f-side|11100 0f-prog,f-side|11111 0f-prog,f-side", `${name}: the small menu has no switch for what the page doesn't have`, has);
      // another page, the coding page and a window keep the mode, and the way out with it
      await p.evaluate(() => { location.hash = "solve-w1"; }); await p.waitForTimeout(700); const code = await see(), over = await p.evaluate(() => { const r = document.querySelector("#focus-x").getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), b = [...document.querySelectorAll(".wsbar>*")].filter(x => { const q = x.getBoundingClientRect(); return q.width && q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom && q.bottom > r.top; }); return [!!e.closest("#focus-x"), b.length]; });
      check(code.out && !code.shown.startsWith("1") && over.join() === "true,0", `${name}: the coding page keeps the mode, and the button covers nothing of its bar`, [code, over]);
      if (small) { const on = []; await p.evaluate(() => FOCUS.show("focusNav", true));   // with all its buttons the bar is at its fullest: no two of them, nor what is drawn in them, lie on each other
        for (const [h, w, y] of [["solve-w1", 360, 740], ["solve-w1", 390, 844], ["solve-h1", 320, 640], ["solve-h1", 360, 640], ["solve-h1", 412, 915], ["solve-h1", 700, 900], ["solve-h1", 740, 360], ["solve-h1", 568, 320], ["arena", 360, 640], ["arena", 320, 640], ["arena", 740, 360]]) { await p.setViewportSize({ width: w, height: y }); await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(500); if (h === "arena") { await p.evaluate(() => document.querySelector('#arena a[href^="#solve-"]').click()); await p.waitForTimeout(500); } await p.evaluate(() => document.fonts.ready.then(() => 0));
          on.push(...await p.evaluate(() => { const B = [...document.querySelectorAll(".wsbar .wb,.fxb")].filter(b => b.offsetWidth).map(b => { const R = [b, ...b.querySelectorAll("*")].map(x => x.getBoundingClientRect()).filter(r => r.width); return [b.id || b.className, Math.min(...R.map(r => r.left)), Math.max(...R.map(r => r.right))]; }).sort((a, b) => a[1] - b[1]);
            return [...B.slice(1).filter((b, i) => b[1] < B[i][2] - 1).map(b => innerWidth + " " + b[0]), ...(B.at(-1)[2] > innerWidth ? [innerWidth + " wide"] : []), ...(B.some(b => b[0] === "focus-side") ? [] : [innerWidth + " no menu"])]; })); }
        // a low screen has no room for the top bar there: its menu button is in the corner then
        await p.setViewportSize({ width: 568, height: 320 }); await p.waitForTimeout(200); const low = await p.evaluate(() => { FOCUS.show("focusBar", true); const r = document.querySelector("#focus-side").offsetWidth; FOCUS.show("focusBar", false); return r; });
        check(!on.length && low >= 44, "phone: on the coding page the corner's buttons and the bar's stand side by side", [on, low]); await p.evaluate(() => FOCUS.show("focusNav", false)); await p.setViewportSize({ width: 360, height: 740 }); }
      await p.evaluate(() => { location.hash = "course"; }); await p.waitForTimeout(500); await p.keyboard.press("Control+k"); await p.waitForSelector("dialog.find input"); await p.keyboard.type("full screen"); await p.waitForTimeout(200); const first = await p.$$eval(".frow .fn", L => L.slice(0, 5).map(x => x.textContent).join("|")); await p.keyboard.press("Escape"); await p.waitForTimeout(200);
      check(/Leave full screen/.test(first) && /Shown in full screen/.test(first) && await p.evaluate(() => FOCUS.on), `${name}: the search finds the way out and the settings; closing it stays in the mode`, first);
      await p.keyboard.press("Escape"); await p.waitForTimeout(400); const left = await p.evaluate(() => [FOCUS.on, !!document.fullscreenElement, document.documentElement.classList.contains("fmode"), document.querySelector("#focus-x").getClientRects().length].join()); check(left === "false,false,false,0", `${name}: Escape leaves it`, left);
      if (!small) { await p.evaluate(() => { window.lockLog = []; Object.defineProperty(navigator, "keyboard", { configurable: true, value: { lock: async k => { lockLog.push("lock " + k); }, unlock: () => lockLog.push("unlock") } }); const q = navigator.permissions.query.bind(navigator.permissions); navigator.permissions.query = o => o.name === "keyboard-lock" ? Promise.resolve({ state: window.lockAs || "granted" }) : q(o); });
        await p.keyboard.press("Control+k"); await p.waitForSelector("dialog.find input"); await p.keyboard.type("full screen"); await p.waitForTimeout(200); await p.keyboard.press("Enter"); await p.waitForFunction(() => FOCUS.real, null, { timeout: 5000 }).catch(() => {});
        const real = await p.evaluate(async () => { const a = [FOCUS.on, document.fullscreenElement === document.documentElement]; document.querySelector("#focus-x").click(); await document.exitFullscreen().catch(() => {}); await new Promise(r => setTimeout(r, 400)); return [...a, FOCUS.on].join(); }); check(real === "true,true,false", "the browser's own full screen comes with it, and when the browser ends that, everything is back", real);
        // Playwright's keys skip the browser's own handling of Esc, so this looks at what the page asks of the browser
        const log = await p.evaluate(() => [lockLog.join(), document.querySelector("#focus-menu").hidden].join()); check(log === "lock Escape,unlock,true", "in the browser's full screen the page gets Esc, and gives it back; no menu stays open", log);
        await p.evaluate(() => { lockLog.length = 0; window.lockAs = "prompt"; OPEN_SETTINGS("layout"); }); await p.click("[data-full]"); await p.waitForFunction(() => FOCUS.real, null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(200); const ask = await p.evaluate(() => lockLog.join()); check(!ask, "a browser that would ask the reader for it is left alone", ask); await p.evaluate(() => FOCUS.set(false)); await p.waitForTimeout(300); }
      await p.reload(); await p.waitForTimeout(700); const again = await p.evaluate(() => { const s = [FOCUS.on, SET.focusProg, SET.focusSide, SET.focusToc, SET.focusNav].join(); FOCUS.set(true); return s + "|" + document.documentElement.className.match(/f-\w+/g).join(); });
      check(again === "false,true,true,false,false|f-side,f-prog", `${name}: after a reload the page has everything, and the choices are remembered; a damaged one is off`, again);
      await c.close();
    }
  }

  check(errors.length === 0, "no page errors", errors);
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})();
