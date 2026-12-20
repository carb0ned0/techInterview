// Checks that the course installs as an app and works offline.
// Usage: node tests/pwa.js            (serves a temporary copy of the site on localhost)
//        node tests/pwa.js <url>      (checks a deployed site, e.g. https://carb0ned0.github.io/techInterview/)
// Needs: npm i playwright && npx playwright install chromium. Python needs the internet the first time.
const { chromium, devices } = require("playwright");
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");

const ROOT = path.join(__dirname, "..");
const LIVE = process.argv.find(a => /^https?:\/\//.test(a));
let failures = 0;
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || !extra ? "" : "  →  " + extra)); if (!ok) failures++; };

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };
function serve(dir) {
  // Serve dir at /techInterview/, like GitHub Pages does.
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (!p.startsWith("/techInterview/")) { res.writeHead(404); return res.end(); }
    p = p.slice("/techInterview/".length) || "index.html";
    const f = path.join(dir, p);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-cache" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r(srv)));
}

async function verdict(pg) {
  await pg.waitForFunction(() => { const b = document.querySelector("#ws-sub"); return b && !b.disabled && document.querySelector("#ws-con .verdict"); }, null, { timeout: 120000 });
  return pg.evaluate(() => document.querySelector("#ws-con").innerText);
}
async function solveH1(pg) {
  await pg.waitForFunction(() => typeof WS !== "undefined" && WS && WS.id === "h1", null, { timeout: 30000 });
  await pg.evaluate(() => document.querySelector("#solve .edw-host")._ed.set(PB.find(p => p.id === "h1").sol));
  // on a phone the editor and Submit live under the "Code & tests" tab
  if (await pg.isVisible("#ws-mob")) await pg.click('#ws-mob button[data-v="code"]');
  await pg.click("#ws-sub");
  return verdict(pg);
}

(async () => {
  let dir, srv, base;
  if (LIVE) base = LIVE.endsWith("/") ? LIVE : LIVE + "/";
  else {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "tic-pwa-"));
    for (const f of ["index.html", "manifest.webmanifest", "sw.js", "css", "js", "content", "vendor", "icons"])
      fs.cpSync(path.join(ROOT, f), path.join(dir, f), { recursive: true });
    srv = await serve(dir);
    base = `http://127.0.0.1:${srv.address().port}/techInterview/`;
  }
  console.log("Installable app checks on " + base);
  const browser = await chromium.launch();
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
  await pg.reload();
  const controlled = await pg.evaluate(async () => { await navigator.serviceWorker.ready; return !!navigator.serviceWorker.controller; });
  check(controlled, "service worker controls the page");

  // 3. Chrome's own installability check
  const cdp = await ctx.newCDPSession(pg);
  const inst = await cdp.send("Page.getInstallabilityErrors");
  check(inst.installabilityErrors.length === 0, "Chrome reports the site as installable", JSON.stringify(inst.installabilityErrors));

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
  const solvedKept = await pg.evaluate(() => !!solved.h1);
  check(solvedKept, "offline: saved progress is there");
  await ctx.setOffline(false);

  // 5. A new release: a pop-up over the page, one button, a loading view, then back to the same spot
  if (dir) {
    const sw = fs.readFileSync(path.join(dir, "sw.js"), "utf8");
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(800);
    await pg.mouse.click(5, 300);   // the person is using the page, so the update waits for them
    await pg.evaluate(() => window.scrollTo(0, 900)); await pg.waitForTimeout(300);
    const yBefore = await pg.evaluate(() => scrollY);
    await pg.evaluate(() => { window._upd = { msgs: [], bar: 0 }; navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.type === "tic-upd") window._upd.msgs.push(e.data); });
      new MutationObserver(() => { const b = document.querySelector("#updbar"); if (!b.hidden) window._upd.bar = Math.max(window._upd.bar, +b.getAttribute("aria-valuenow")); }).observe(document.querySelector("#updbar"), { attributes: true }); });
    fs.writeFileSync(path.join(dir, "sw.js"), sw.replace(/const VERSION = "[^"]*"/, 'const VERSION = "test-update"'));
    await pg.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await pg.waitForSelector("#upd:not([hidden])", { timeout: 30000 }).catch(() => {});
    const m = await pg.evaluate(() => { const u = document.querySelector("#upd"); return u.hidden ? null : { text: u.innerText, buttons: u.querySelectorAll("button").length }; });
    check(!!m && /new version/i.test(m.text) && /won't be lost/i.test(m.text), "a new release shows the update pop-up saying progress won't be lost", m && m.text);
    check(!!m && m.buttons === 1, "the pop-up has a single Update now button and no close button", m && String(m.buttons));
    const up = await pg.evaluate(() => { const ms = window._upd.msgs; return { n: ms.length, last: ms[ms.length - 1], rising: ms.every((x, i) => !i || x.done > ms[i - 1].done), bar: window._upd.bar }; });
    check(up.n > 3 && up.rising && up.last && up.last.done === up.last.total, "the download reports its progress file by file until it's complete", JSON.stringify(up));
    check(up.bar === 100, "a bar at the top fills while the new version downloads", String(up.bar));
    await pg.keyboard.press("Escape");
    check(await pg.evaluate(() => !document.querySelector("#upd").hidden), "Escape doesn't dismiss the pop-up");
    if (m) {
      const loaded = pg.waitForEvent("load", { timeout: 30000 }).catch(() => {});
      await pg.click("#upd-go");
      check(await pg.evaluate(() => !document.querySelector("#upd-wait").hidden), "Update now shows the loading screen");
      const stg = await pg.evaluate(() => [...document.querySelectorAll("#upd .updsteps li")].map(li => li.className).join(","));
      check(/on|ok/.test(stg), "the loading screen shows the update's steps as it goes", stg);
      await loaded; await pg.waitForTimeout(1500);
      const keys = await pg.evaluate(() => caches.keys());
      check(keys.includes("tic-shell-test-update") && !keys.includes("tic-shell-dev"), "the update switches to the new version and clears the old cache", keys.join(", "));
      const after = await pg.evaluate(() => ({ h: location.hash, y: scrollY, t: document.querySelector("#toast").hidden ? "" : document.querySelector("#toast").innerText, solved: !!solved.h1 }));
      check(after.h === "#c-py.vars" && Math.abs(after.y - yBefore) < 60, "after the update the learner is back on the same page and spot", JSON.stringify(after) + " before y=" + yBefore);
      check(/Updated/.test(after.t), "a toast confirms the update", after.t);
      check(after.solved, "progress is still there after the update");
    }
    // 6. Just opened and not touched yet: a new release takes over by itself (no offer to miss)
    const release = v => fs.writeFileSync(path.join(dir, "sw.js"), sw.replace(/const VERSION = "[^"]*"/, `const VERSION = "${v}"`));
    const shellKeys = () => pg.evaluate(() => caches.keys());
    release("test-auto");
    // opening the page checks for a release by itself; the switch then reloads the page once more
    const again = new Promise(r => { let n = 0; pg.on("load", () => { if (++n === 2) r(); }); setTimeout(r, 30000); });
    await pg.reload(); await again; await pg.waitForTimeout(1500);
    let keys = await shellKeys();
    check(keys.includes("tic-shell-test-auto") && !keys.includes("tic-shell-test-update"), "a release found right after opening is applied automatically", keys.join(", "));
    // 7. Settings shows the version, and "Check for updates" fetches and applies a new one
    await pg.reload(); await pg.waitForTimeout(1500);
    await pg.mouse.click(5, 300);   // the person is using the page now, so nothing switches by itself
    release("test-check");
    const ver = await pg.evaluate(() => { const b = document.querySelector("#set-update"); return { shown: b && !b.hidden, v: document.querySelector("#set-version")?.textContent || "" }; });
    check(ver.shown && /test-auto/.test(ver.v), "Settings shows the app version and a Check for updates button", JSON.stringify(ver));
    await pg.evaluate(() => document.querySelector("#set-update").click());
    await pg.waitForSelector("#upd:not([hidden])", { timeout: 30000 }).catch(() => {});
    await Promise.all([pg.waitForEvent("load", { timeout: 30000 }).catch(() => {}), pg.click("#upd-go").catch(() => {})]);
    await pg.waitForTimeout(1500);
    keys = await shellKeys();
    check(keys.includes("tic-shell-test-check"), "Check for updates installs and switches to the new release", keys.join(", "));
  }

  check(errs.length === 0, "no page errors", errs.join(" | "));
  await browser.close();
  if (srv) srv.close();
  if (dir) fs.rmSync(dir, { recursive: true, force: true });
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll PWA checks passed");
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
