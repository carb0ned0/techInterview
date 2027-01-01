// Checks the start screen, that the course installs as an app and works offline, and every way an update can go.
// Usage: node tests/pwa.js            (serves a temporary copy of the site on localhost)
//        node tests/pwa.js <url>      (checks a deployed site, e.g. https://carb0ned0.github.io/techInterview/)
// Needs: npm i playwright && npx playwright install chromium. Python needs the internet the first time.
const { chromium, devices } = require("playwright");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { SITE, serve } = require("./serve.js");

const ROOT = path.join(__dirname, "..");
const LIVE = process.argv.find(a => /^https?:\/\//.test(a));
let failures = 0;
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || !extra ? "" : "  →  " + extra)); if (!ok) failures++; };

async function verdict(pg) {
  await pg.waitForFunction(() => { const b = document.querySelector("#ws-sub"); return b && !b.disabled && document.querySelector("#ws-con .verdict"); }, null, { timeout: 120000 });
  return pg.evaluate(() => document.querySelector("#ws-con").innerText);
}
async function solveH1(pg) {
  await pg.waitForFunction(() => typeof WS !== "undefined" && WS && WS.id === "h1", null, { timeout: 60000 });
  await pg.evaluate(() => document.querySelector("#solve .edw-host")._ed.set(PB.find(p => p.id === "h1").sol));
  // on a phone the editor and Submit live under the "Code & tests" tab
  if (await pg.isVisible("#ws-mob")) await pg.click('#ws-mob button[data-v="code"]');
  await pg.click("#ws-sub");
  return verdict(pg);
}

// The start screen: it shows while the course loads, and whatever goes wrong, it never stays.
async function startScreen(browser, base) {
  const open = async ({ route, set = {}, js = true, clock } = {}) => {
    const c = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: "block", javaScriptEnabled: js }), p = await c.newPage(), seen = [];
    if (js) await c.addInitScript(s => { localStorage.setItem("tic:settings", JSON.stringify(s)); window._boot = []; window._mv = new Set(); new MutationObserver(() => { const b = document.getElementById("boot"); if (b) { _boot.push(b.className); for (const a of document.getAnimations()) if (b.contains(a.effect.target)) for (const k of a.effect.getKeyframes()) for (const x in k) if (/^(opacity|transform)$/.test(x)) _mv.add(x); } }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); }, set);
    if (clock) await p.clock.install();
    await p.route(/\.js$/, async r => (route && await route(r, r.request().url())) || r.continue().catch(() => {}));
    p.on("pageerror", e => seen.push(e.message));
    await p.goto(base + "#course", { waitUntil: clock ? "commit" : "load" });
    return { c, p, seen };
  };
  const state = p => p.evaluate(() => { const b = document.querySelector("#boot"), t = document.querySelector("#toast"); return { boot: b ? b.className : null, says: b ? b.querySelector("p").textContent : "", was: window._boot.join(","), on: document.querySelector(".view.on")?.id, toast: t && !t.hidden ? t.innerText : "", again: !!t && !t.hidden && !document.querySelector("#toast-a").hidden, said: (document.querySelector("#said") || {}).textContent }; });
  const gone = p => p.waitForFunction(() => !document.querySelector("#boot"), null, { timeout: 5000 }).then(() => true, () => false);
  const late = ms => async r => { await new Promise(k => setTimeout(k, ms)); };
  for (const anim of ["full", "reduced", "off"]) {
    const { c, p, seen } = await open({ route: late(60), set: { anim } }), away = await gone(p), s = await state(p);
    const logo = await p.evaluate(() => { const l = [...document.querySelectorAll("header.top .lgo, header.top .logo")].find(e => e.getBoundingClientRect().width); return !!l && getComputedStyle(l).visibility === "visible"; });
    check(away && /\bon\b/.test(s.was) && s.on === "course" && !s.toast && logo && !seen.length, `slow start, animations ${anim}: the start screen shows, goes away, and the logo is in the top bar`, JSON.stringify(s) + seen.join());
    const mv = await p.evaluate(() => [..._mv].sort().join()); check(mv === { full: "opacity,transform", reduced: "opacity", off: "" }[anim], `and what moves there: ${{ full: "the logo climbs", reduced: "it only fades", off: "nothing" }[anim]}`, mv);
    await c.close();
  }
  {
    const { c, p } = await open({ route: async (r, u) => { if (/js\/icons\.js/.test(u)) await new Promise(k => setTimeout(k, 1500)); } }), away = await gone(p), s = await state(p);
    check(away && /\bln\b/.test(s.was), "a slow connection: the line that counts the files comes with the first one, however late that is", s.was);
    await c.close();
  }
  {
    const { c, p } = await open({ clock: true, route: async (r, u) => /content\/walk-/.test(u) });   // these files never arrive
    await p.waitForFunction(() => /walk-/.test(([...document.scripts].pop() || {}).src)); await p.waitForTimeout(500);   // all that comes before them is there: from here on, the start screen counts
    const at = async s => { await p.clock.runFor(s * 1000); return state(p); }, a = await at(5), b = await at(9), pe = await p.evaluate(() => getComputedStyle(document.querySelector("#boot")).pointerEvents);
    check(/\bon\b/.test(a.boot) && a.says === "Loading the course" && /first visit/i.test(b.says) && pe === "none", "a long start says what it waits for, and doesn't catch clicks", JSON.stringify([a, b, pe]));
    const z = await at(32);
    check(z.boot === null && /very long/.test(z.toast) && /very long.* Reload\.$/.test(z.said) && z.again, "a file that never arrives: the start screen gives up and offers to reload, also to a screen reader", JSON.stringify(z));
    await c.close();
  }
  for (const [what, route] of [
    ["js/app.js is missing", async (r, u) => /js\/app\.js/.test(u) && (await r.abort(), true)],
    ["js/app.js has a mistake", async (r, u) => /js\/app\.js/.test(u) && (await r.fulfill({ contentType: "text/javascript", body: "let x = ;" }), true)],
    ["js/motion.js is missing", async (r, u) => /js\/motion\.js/.test(u) && (await r.abort(), true)],
    ["a lesson file that the app needs is missing", async (r, u) => /content\/lld\.js/.test(u) && (await r.abort(), true)]]) {
    const { c, p } = await open({ route }), away = await gone(p); await p.waitForTimeout(100); const s = await state(p);
    check(away && /didn't load/.test(s.toast) && /didn't load.* Reload\.$/.test(s.said) && s.again, `${what}: the start screen goes away, and a message offers to reload, also to a screen reader`, JSON.stringify(s));
    await c.close();
  }
  {   // the course inside another page, as an artifact: no storage, no service worker, and the window belongs to somebody else
    const c = await browser.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(), seen = [], host = new URL("/frame", base).href; p.on("pageerror", e => seen.push(e.message));
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); await p.route(host, r => r.fulfill({ contentType: "text/html", body: `<iframe sandbox="allow-scripts" width="1240" height="760" src="${base}#c-dsa.two"></iframe>` }));
    await p.goto(host); const f = p.frames()[1], up = await f.waitForFunction(() => typeof curView !== "undefined" && curView && !document.querySelector("#boot"), null, { timeout: 60000 }).then(() => true, () => false);
    await f.evaluate(() => window.scrollTo(0, 2600)); const bar = await f.waitForFunction(() => document.querySelector("#concept .lbar.stuck"), null, { timeout: 5000 }).then(() => true, () => false);
    check(up && bar && !seen.length, "in a frame without storage it starts without an error, and the lesson's bar covers the text that runs under it", JSON.stringify([up, bar, seen])); await c.close();
  }
  const { c, p } = await open({ js: false }); check(!await p.isVisible("#boot"), "without JavaScript there is no start screen"); await c.close();
}

(async () => {
  let dir, srv, base;
  if (LIVE) base = LIVE.endsWith("/") ? LIVE : LIVE + "/";
  else {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "tic-pwa-"));
    for (const f of SITE)
      fs.cpSync(path.join(ROOT, f), path.join(dir, f), { recursive: true });
    srv = await serve(dir);
    base = srv.url;
  }
  console.log("Installable app checks on " + base);
  const browser = await chromium.launch();
  if (dir) await startScreen(browser, base);
  const ctx = await browser.newContext({ ...devices["Pixel 7"] });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));

  // 1. Manifest and icons
  await pg.goto(base + "#solve-h1");
  const man = await pg.evaluate(async () => {
    const href = document.querySelector('link[rel="manifest"]').href;
    const m = await (await fetch(href)).json();
    const sizes = [];
    for (const i of m.icons) {
      const img = new Image(); img.src = new URL(i.src, href).href;
      await img.decode().catch(() => {});
      sizes.push([i.sizes, img.naturalWidth + "x" + img.naturalHeight, i.purpose]);
    }
    return { m, sizes };
  });
  check(man.m.display === "standalone" && man.m.start_url && man.m.name, "manifest has a name, start_url and standalone display");
  check(man.sizes.every(([want, got]) => want === got), "every icon loads at its stated size", JSON.stringify(man.sizes));
  check(man.sizes.some(s => s[2] === "maskable"), "has a maskable icon for Android");

  // 2. Service worker takes control
  await pg.evaluate(() => navigator.serviceWorker.ready);
  check(await pg.evaluate(async () => !!await caches.match("vendor/codemirror.js")), "the editor's file is kept for offline before anybody has opened an editor through the worker");
  await pg.reload();
  const controlled = await pg.evaluate(async () => { await navigator.serviceWorker.ready; return !!navigator.serviceWorker.controller; });
  check(controlled, "service worker controls the page");

  // 3. Chrome's own installability check. The small browser of the other checks answers "no errors" to everything, so this one asks the whole browser
  const whole = await chromium.launch({ channel: "chromium" }), wp = await whole.newPage(); await wp.goto(base + "#course"); await wp.evaluate(() => navigator.serviceWorker.ready);
  const inst = await (await wp.context().newCDPSession(wp)).send("Page.getInstallabilityErrors"), why = inst.installabilityErrors.map(e => e.errorId); await whole.close();
  check(why.join() === "in-incognito", "Chrome reports the site as installable (all it minds is the test's private window)", JSON.stringify(why));

  // 3b. The in-page "Install app" button uses Chrome's install prompt
  const btn = await pg.evaluate(async () => {
    let prompted = false;
    const ev = new Event("beforeinstallprompt", { cancelable: true });
    ev.prompt = async () => { prompted = true; }; ev.userChoice = Promise.resolve({ outcome: "accepted" });
    dispatchEvent(ev);
    const inHeader = !!document.querySelector("header.top #install-btn, header.top .hinstall");
    const b = document.querySelector("#set-install");
    const shown = !b.hidden;
    b.click();
    await new Promise(r => setTimeout(r, 50));
    return { inHeader, shown, prompted, hiddenAfter: b.hidden };
  });
  check(!btn.inHeader && btn.shown && btn.prompted && btn.hiddenAfter, "Install app button is in Settings only (not the top bar), opens the prompt, then hides", JSON.stringify(btn));

  // 4. Python works, then works again with no network
  const v1 = await solveH1(pg);
  check(/Accepted/.test(v1), "Python Submit works online", v1.slice(0, 120));
  const cached = await pg.evaluate(async () => (await (await caches.open("tic-pyodide")).keys()).map(r => r.url.split("/").pop()));
  check(cached.some(u => u.endsWith(".wasm")), "Pyodide is cached for offline use", cached.join(", "));
  await ctx.setOffline(true);
  const reallyOffline = await pg.evaluate(() => fetch("https://example.com/", { mode: "no-cors" }).then(() => false, () => true));
  check(reallyOffline, "network is really off for the next checks");
  await pg.reload();
  const v2 = await solveH1(pg);
  check(/Accepted/.test(v2), "offline: the app opens and Python Submit still works", v2.slice(0, 120));
  check(await pg.waitForSelector("#solve .cm-editor", { state: "attached", timeout: 5000 }).then(() => true, () => false), "offline: the code editor is there");
  const solvedKept = await pg.evaluate(() => !!solved.h1);
  check(solvedKept, "offline: saved progress is there");
  await pg.evaluate(() => { location.hash = "solve-sq1"; }); await pg.waitForFunction(() => WS.id === "sq1"); await pg.click('#ws-ltabs [data-t="hints"]'); await pg.waitForSelector("#ws-hint");
  check(await pg.evaluate(() => !!HINTS.sq1 && !document.querySelector("#ws-again")), "offline: a problem that was never opened before has its hints");
  await ctx.setOffline(false);

  // 5. A new release: it downloads quietly, asks once, shows its steps, and brings the learner back to the same spot
  if (dir) {
    const sw = fs.readFileSync(path.join(dir, "sw.js"), "utf8");
    const release = (v, change = x => x) => fs.writeFileSync(path.join(dir, "sw.js"), change(sw.replace(/const VERSION = "[^"]*"/, `const VERSION = "${v}"`)));
    const look = () => pg.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update().catch(() => {}); });
    // which versions are stored. A new one takes over first and clears the old one's files away after that, so on a busy computer the wanted state may come a little later
    const shells = async want => { const get = () => pg.evaluate(async () => (await caches.keys()).filter(k => k.startsWith("tic-shell-")).map(k => k.slice(10)).sort().join()); let now = await get(); for (let i = 0; want && now !== want && i < 150; i++) { await pg.waitForTimeout(200); now = await get(); } return now; };
    const asks = ms => pg.waitForSelector("#upd[open]", { timeout: ms }).then(() => true, () => false);
    const use = () => pg.mouse.click(5, 300);   // the person is using the page, so nothing switches by itself
    const said = () => pg.evaluate(() => document.querySelector("#toast").hidden ? "" : document.querySelector("#toast").innerText);
    const row = () => pg.evaluate(() => ({ says: document.querySelector("#set-upd").textContent, does: document.querySelector("#set-update").textContent, leaf: document.documentElement.hasAttribute("data-upd") }));
    const until = (f, ms = 60000) => pg.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);

    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(800); await pg.evaluate(async () => { await Promise.all(Object.values(FETCHED)); }); await pg.waitForTimeout(100); await use();   // all of the lesson's parts are there: the count below goes by their order
    const before = await pg.evaluate(() => { mountLater(); const d = [...document.querySelectorAll(".view.on details")].findIndex(d => !d.open && d.offsetHeight); document.querySelectorAll(".view.on details")[d].open = true; window.scrollTo(0, 900); return d; }); await pg.waitForTimeout(300);
    const yBefore = await pg.evaluate(() => scrollY);
    await pg.evaluate(() => { window._upd = { msgs: [], bar: 0 }; navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.type === "tic-upd") window._upd.msgs.push(e.data); });
      new MutationObserver(() => { const b = document.querySelector("#updbar"); if (!b.hidden) window._upd.bar = Math.max(window._upd.bar, +b.getAttribute("aria-valuenow")); }).observe(document.querySelector("#updbar"), { attributes: true }); });
    release("test-update"); await look(); await asks(60000);
    const m = await pg.evaluate(() => { const u = document.querySelector("#upd"); return !u.open ? null : { text: u.innerText, buttons: [...u.querySelectorAll("button")].filter(b => b.offsetWidth).map(b => b.textContent + (b.classList.contains("go") ? "*" : "")).join(), modal: u.matches(":modal") }; });
    check(!!m && m.modal && /new version/i.test(m.text) && /won't be lost/i.test(m.text), "a new release opens a dialog that says progress won't be lost", m && m.text);
    check(!!m && m.buttons === "Update now*,Later", "it offers Update now and Later, and one of them leads", m && m.buttons);
    const up = await pg.evaluate(() => { const ms = window._upd.msgs; return { n: ms.length, last: ms[ms.length - 1], rising: ms.every((x, i) => !i || x.done > ms[i - 1].done), bar: window._upd.bar }; });
    check(up.n > 3 && up.rising && up.last && up.last.done === up.last.total, "the download reports its progress file by file until it's complete", JSON.stringify(up));
    check(up.bar === 100, "a line at the top fills while the new version downloads", String(up.bar));
    await pg.keyboard.press("Space"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(200);
    check(await pg.evaluate(() => document.querySelector("#upd").open && !document.querySelector("#upd-ask").hidden), "a key that was meant for the page doesn't start the update");
    if (m) {
      await pg.evaluate(() => { const st = document.querySelector("#upd-st"), pb = document.querySelector("#upd-pb"), log = { steps: [], said: [] }, keep = () => sessionStorage.setItem("log", JSON.stringify(log));
        new MutationObserver(() => { log.said.push(st.textContent); keep(); }).observe(st, { childList: true });
        new MutationObserver(() => { const v = pb.getAttribute("aria-valuenow"); if (v !== log.steps[log.steps.length - 1]) { log.steps.push(v); keep(); } }).observe(pb, { attributes: true, attributeFilter: ["aria-valuenow"] }); });
      const loaded = pg.waitForEvent("load", { timeout: 60000 }).catch(() => {});
      await pg.click("#upd-go"); await until(() => !document.querySelector("#upd-wait").hidden, 2000);
      await pg.keyboard.press("Escape");
      check(await pg.evaluate(() => document.querySelector("#upd").open && document.querySelector("#upd-ask").hidden && document.activeElement.id === "upd-wait").catch(() => false), "Update now shows the steps in the same dialog, and Escape can't close it now");
      await loaded; await pg.waitForTimeout(1500);
      const log = await pg.evaluate(() => JSON.parse(sessionStorage.getItem("log"))), WORDS = ["Saving your progress", "Installing the new version", "Restarting"];   // on a busy computer the words of a step can still be on their way when the next step begins
      check(log.steps.join() === "45,85,100" && log.said[0] === WORDS[0] && log.said.length > 1 && WORDS.filter(w => log.said.includes(w)).join() === log.said.join(), "the three steps are told one after the other", log);
      check(await shells("test-update") === "test-update", "the update switches to the new version and clears the old cache", await shells());
      await pg.waitForFunction(i => document.querySelectorAll(".view.on details")[i]?.open, before, { timeout: 8000 }).catch(() => {});   // some parts of a lesson arrive after the page
      const after = await pg.evaluate(i => ({ h: location.hash, y: scrollY, open: document.querySelectorAll(".view.on details")[i].open, solved: !!solved.h1, boot: !!document.querySelector("#boot") }), before);
      check(after.h === "#c-py.vars" && Math.abs(after.y - yBefore) < 5 && after.open, "after the update the learner is back on the same page and spot, with the same parts open", JSON.stringify(after) + " before y=" + yBefore);
      check(/Updated/.test(await said()) && !after.boot, "a short message confirms the update, and the start screen is gone", await said());
      check(after.solved, "progress is still there after the update");
      check(await pg.evaluate(() => TICBack()) && await until(() => location.hash === "#solve-sq1", 3000), "Back still leads to the page before", await pg.evaluate(() => location.hash));
      await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(800);
    }

    // 6. "Later": nothing is lost, nobody asks again, and the next start brings the new version
    await use(); await pg.evaluate(() => { window._same = 1; window.scrollTo(0, 800); }); release("test-later"); await look();
    check(await asks(60000), "the next release asks as well");
    await pg.keyboard.press("Escape"); await pg.waitForTimeout(400);
    let r = await row();
    check(await pg.evaluate(() => !document.querySelector("#upd").open && window._same === 1) && await shells("test-later,test-update") === "test-later,test-update", "Escape means Later: the dialog closes and the page goes on with its own version", await shells());
    check(/ready/.test(r.says) && r.does === "Update now" && r.leaf, "after Later, Settings has the update, with a leaf on its button", JSON.stringify(r));
    await look(); await pg.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    check(!await asks(3500), "it doesn't ask a second time");
    release("test-later-broken", x => x.replace('"js/app.js"', '"js/not-there.js"')); await look(); await until(() => PWA.upd !== "load" && !PWA.reg.installing); r = await row(); release("test-later");
    check(/ready/.test(r.says) && r.does === "Update now" && r.leaf, "a later release that can't be downloaded takes nothing away: the one that waits is still offered", JSON.stringify(r));
    await pg.reload().catch(() => {}); await pg.waitForTimeout(500);
    check(await until(() => !document.querySelector("#toast")?.hidden && !document.querySelector("#boot")) && await shells("test-later") === "test-later" && /newest version/.test(await said()) && !await pg.evaluate(() => document.querySelector("#upd").open), "the next start installs it without a question", await shells() + " " + await said());
    check(Math.abs(await pg.evaluate(() => scrollY) - 800) < 5, "and opens at the spot where the page was left, though it loads twice", "y=" + await pg.evaluate(() => scrollY));

    // 7. Not while somebody types. And when another tab takes the new version, this one says so and can follow
    await pg.waitForTimeout(500); await use(); release("test-typing"); await look();
    let early = false; for (let i = 0; i < 150; i++) { await pg.keyboard.press("Shift"); await pg.waitForTimeout(400); if (await pg.evaluate(() => document.querySelector("#upd").open)) early = true; if (i > 5 && (await row()).leaf) break; }
    check(!early && (await row()).leaf, "a release that arrives while somebody types doesn't interrupt: only the leaf shows");
    check(await asks(8000), "it asks when the typing stops");
    await pg.click("#upd-later"); await pg.waitForTimeout(300);
    const two = await ctx.newPage(); await two.goto(base + "#course", { timeout: 90000 });
    check(await until(() => !document.querySelector("#toast").hidden && /another tab/.test(document.querySelector("#toast").innerText)), "when another tab updates, this one says so", await said());
    await two.waitForTimeout(1500); await two.close(); await pg.bringToFront();
    await Promise.all([pg.waitForEvent("load", { timeout: 60000 }).catch(() => {}), pg.click("#toast-a")]); await pg.waitForTimeout(1500);
    check(await shells("test-typing") === "test-typing" && await pg.evaluate(() => location.hash === "#c-py.vars" && !document.querySelector("#boot")), "its Reload button brings the same page in the new version", await shells());

    // It can take over while a page is still loading, too: on a slow phone it needs longer than the start waits for it, or another tab asked for it
    const mid = await ctx.newPage(); await mid.addInitScript(() => { const n = 1 + +(sessionStorage.getItem("starts") || 0); sessionStorage.setItem("starts", n); if (n === 1) document.addEventListener("load", e => { if (/walk-a/.test(e.target.src)) navigator.serviceWorker.dispatchEvent(new Event("controllerchange")); }, true); });
    await mid.goto(base + "#course").catch(() => {});
    check(await mid.waitForFunction(() => sessionStorage.getItem("starts") === "2" && !document.querySelector("#boot") && document.querySelector("#course.on"), null, { timeout: 30000 }).then(() => true, () => false), "a version that takes over while a page is still loading: the page starts again, so old code never runs with new files", await mid.evaluate(() => sessionStorage.getItem("starts") + " start(s)"));
    await mid.close();
    // or longer than that: the old version is up already. Not touched yet it starts again by itself, otherwise it asks, and "Updated" doesn't take the place of that question
    for (const touch of [false, true]) {
      const slow = await ctx.newPage(); await slow.addInitScript(() => { const n = 1 + +(sessionStorage.getItem("starts") || 0); sessionStorage.setItem("starts", n); if (n === 1) sessionStorage.setItem("tic:early", "1"); });
      await slow.goto(base + "#course"); await slow.waitForFunction(() => !document.querySelector("#boot") && document.querySelector("#course.on")); if (touch) await slow.mouse.click(5, 400);
      await slow.evaluate(() => navigator.serviceWorker.dispatchEvent(new Event("controllerchange"))).catch(() => {}); await slow.waitForTimeout(touch ? 3000 : 1500); await slow.waitForFunction(() => !document.querySelector("#boot") && document.querySelector("#course.on"), null, { timeout: 20000 }).catch(() => {});
      const s = await slow.evaluate(() => [sessionStorage.getItem("starts"), document.querySelector("#toast").hidden ? "" : document.querySelector("#toast").innerText.replace(/\s+/g, " ")]); check(touch ? s.join() === "1,The course was updated in another tab. Reload" : s[0] === "2" && !/Reload/.test(s[1]), "a version that takes over after the start: " + (touch ? "a page in use offers to load it" : "a page nobody has touched loads it"), JSON.stringify(s)); await slow.close();
    }
    await pg.bringToFront();

    // 8. Just opened and not touched yet: a new release takes over by itself (no offer to miss)
    // (it counts as just opened for 20 seconds. The page's clock goes slower here, or the download would take longer than that on a busy computer)
    await pg.addInitScript(() => { if (sessionStorage.getItem("slow")) { const now = Date.now, t0 = now(); Date.now = () => t0 + Math.round((now() - t0) / 5); } }); await pg.evaluate(() => sessionStorage.setItem("slow", "1"));
    release("test-auto");
    // opening the page checks for a release by itself; the switch then reloads the page once more
    const again = new Promise(r => { let n = 0; pg.on("load", () => { if (++n === 2) r(); }); setTimeout(r, 60000); });
    await pg.reload(); await again; await pg.waitForTimeout(1500);
    check(await shells("test-auto") === "test-auto", "a release found right after opening is applied automatically", await shells()); await pg.evaluate(() => sessionStorage.removeItem("slow"));

    // 9. Settings shows the version, and "Check for updates" fetches a new one and applies it, all in the same place
    await pg.reload(); await pg.waitForTimeout(1500); await use();
    const ver = await pg.evaluate(() => { const b = document.querySelector("#set-update"); return { shown: b && !b.hidden, v: document.querySelector("#set-version")?.textContent || "" }; });
    check(ver.shown && /test-auto/.test(ver.v), "Settings shows the app version and a Check for updates button", JSON.stringify(ver));
    await pg.evaluate(() => { OPEN_SETTINGS("data"); document.querySelector("#set-update").click(); });
    check(await until(() => /newest version/.test(document.querySelector("#set-upd").textContent), 8000), "with nothing new it says so", JSON.stringify(await row()));
    await pg.evaluate(() => { PWA.reg.update = () => Promise.reject(new TypeError("no connection")); document.querySelector("#set-update").click(); });
    check(await until(() => /offline/.test(document.querySelector("#set-upd").textContent), 8000), "without a connection it says so", JSON.stringify(await row())); await pg.evaluate(() => { delete PWA.reg.update; });
    release("test-check"); await pg.evaluate(() => document.querySelector("#set-update").click());
    check(await until(() => document.querySelector("#set-update").textContent === "Update now") && !await pg.evaluate(() => document.querySelector("#upd").open), "a new version is offered right there, not in a second dialog", JSON.stringify(await row()));
    await Promise.all([pg.waitForEvent("load", { timeout: 60000 }).catch(() => {}), pg.click("#set-update").catch(() => {})]); await pg.waitForTimeout(1500);
    check(await shells("test-check") === "test-check", "Update now in Settings installs and switches to the new release", await shells());

    // 10. A file of the new version is missing: the line goes away, nobody is asked, the old version stays
    await use(); release("test-broken", x => x.replace('"js/app.js"', '"js/not-there.js"')); await look();
    check(await until(() => /stopped/.test(document.querySelector("#set-upd").textContent) && document.querySelector("#updbar").hidden && !document.querySelector("#upd").open, 60000) && await shells("test-check") === "test-check", "a download that fails leaves nothing behind", JSON.stringify(await row()) + await shells());

    // 11. The new version doesn't take over: the dialog says so and offers to reload, and the page still works after that
    release("test-stuck", x => x.replace("self.skipWaiting()", "0")); await look(); await asks(60000); await pg.click("#upd-go");
    check(await until(() => /longer than usual/.test(document.querySelector("#upd-st").textContent) && document.querySelector("#upd-re").offsetWidth, 15000), "an update that hangs says so and offers to reload");
    await pg.evaluate(() => { TICBack(); }); await pg.waitForTimeout(300); await pg.evaluate(() => { document.querySelector("#set-update").click(); });
    check(await until(() => document.querySelector("#upd").open, 3000), "closed with the phone's Back, it can be started again in Settings"); await until(() => document.querySelector("#upd-re").offsetWidth, 15000);
    let loads = 0; const count = () => loads++; pg.on("load", count);
    await pg.click("#upd-re"); await pg.waitForTimeout(12000);
    check(loads === 1 && await pg.evaluate(() => location.hash === "#c-py.vars" && !document.querySelector("#upd").open && !document.querySelector("#boot") && !!document.querySelector(".view.on")), "after that reload the page works, and doesn't reload for ever", loads + " loads"); pg.off("load", count);

    // 12. Back after ten minutes away: what arrived in the meantime takes over, on the same spot, also when the address names a part of the page
    await until(() => PWA.upd === "ready");   // the page has given up on the version that hangs
    await pg.evaluate(() => { location.hash = "method/the-pattern-picker"; }); await pg.waitForTimeout(900); const part = await pg.evaluate(() => scrollY);
    await use(); await pg.evaluate(() => { window.scrollTo(0, 700); window._hid = true; Object.defineProperty(document, "hidden", { get: () => window._hid, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
    // the one that hung still waits, so wait for the next to be there, not for just any
    release("test-away"); const there = pg.evaluate(() => new Promise(ok => { const reg = PWA.reg; reg.addEventListener("updatefound", () => { const w = reg.installing; w.addEventListener("statechange", () => w.state === "installed" && ok()); }); setTimeout(ok, 60000); })); await look(); await there;
    check(!await asks(2500), "nobody is asked while the page is in the background");
    await Promise.all([pg.waitForEvent("load", { timeout: 60000 }).catch(() => {}), pg.evaluate(() => { const now = Date.now; Date.now = () => now() + 11 * 60e3; window._hid = false; document.dispatchEvent(new Event("visibilitychange")); })]); await pg.waitForTimeout(1500);
    check(await shells("test-away") === "test-away" && part > 1000 && Math.abs(await pg.evaluate(() => scrollY) - 700) < 5, "back after ten minutes: the new version is there, on the same spot", await shells() + " y=" + await pg.evaluate(() => scrollY) + " part=" + part);
  }

  check(errs.length === 0, "no page errors", errs.join(" | "));
  await browser.close();
  if (srv) srv.close();
  if (dir) fs.rmSync(dir, { recursive: true, force: true });
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll PWA checks passed");
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
