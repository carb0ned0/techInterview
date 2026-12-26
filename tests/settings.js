// Checks the Settings panel and the guided lessons.
// Usage: node tests/settings.js [path-to-html]
// Needs: npm i playwright && npx playwright install chromium.
const { chromium } = require("playwright");
const path = require("path");

const file = path.resolve(process.argv.find(a => a.endsWith(".html")) || path.join(__dirname, "..", "index.html"));
const URL = "file://" + file;
let failures = 0;
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || extra === undefined ? "" : "  →  " + JSON.stringify(extra))); if (!ok) failures++; };
const LESSON_TOPICS = ["warm", "arrays", "strings", "two", "window", "stack"];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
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
  check(JSON.stringify(tabs) === JSON.stringify(["look", "layout", "editor", "practice", "learn", "data"]), "six settings tabs", tabs);
  await pg.click('#set-tabs [data-tab="data"]');
  check(await pg.locator("#set-install-row").isVisible(), "the install option lives in Settings › Data & app");

  console.log("2. Each setting applies at once");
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
  check(["no-prio", "no-diff", "no-hero", "no-hc-cd"].every(c => h.cls.includes(c)), "priority, difficulty, welcome card and countdown hidden", h.cls);
  check(await pg.locator('.side a[href="#behav"]').count() === 0, "an unticked sidebar section disappears");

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
  await pg.waitForFunction(() => typeof WS !== "undefined" && WS && WS.id === "h1");
  const ed = await pg.evaluate(() => { const e = document.querySelector("#solve .cm-editor"); return { gutters: !!e.querySelector(".cm-gutters"), wrap: !!e.querySelector(".cm-lineWrapping"), hints: [...document.querySelectorAll("#solve details.hint, #solve .hints details")].every(d => d.open) }; });
  check(!ed.gutters && ed.wrap, "the editor drops line numbers and wraps lines", ed);
  check(ed.hints, "hints start open", ed);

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
  await pg.click("#set-defaults");
  h = await html();
  check(h.theme === "light" && h.y === "#0f4c81" && !h.cls.includes("no-prio") && !h.cls.includes("ed-light") && h.font === "hanken", "back to the defaults", h);
  check(await pg.locator('.side a[href="#behav"]').count() === 1, "hidden sidebar section is back");
  await pg.keyboard.press("Escape");

  console.log("4. Guided lessons");
  for (const id of LESSON_TOPICS) {
    await pg.evaluate(id => { location.hash = "t-" + id; }, id);
    await pg.waitForTimeout(250);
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
  await pg.waitForTimeout(250);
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

  await pg.click("#set-btn");
  await setOpt("learn", "lesson", "quick");
  await pg.keyboard.press("Escape");
  const quick = await pg.evaluate(() => [...document.querySelectorAll("#t-window .lstep")].filter(s => s.offsetParent).map(s => s.className));
  check(quick.length > 0 && quick.every(c => /lrecap|lpractice|lnext/.test(c)), `quick review shows only the recap and practice (${quick.length} blocks)`, quick);
  await pg.click("#set-btn");
  await setOpt("learn", "lesson", "full");
  await pg.keyboard.press("Escape");

  // A topic without a lesson still shows the old page.
  await pg.evaluate(() => { location.hash = "t-heap"; });
  await pg.waitForTimeout(250);
  check(await pg.evaluate(() => !!document.querySelector("#t-heap") && document.querySelector("#t-heap").innerText.length > 200), "topics without a lesson yet still show their summary page");

  console.log("5. Arena filters by kind and level");
  await pg.evaluate(() => { location.hash = "arena"; });
  await pg.waitForTimeout(300);
  // the table shows the first rows and adds more on scroll, so the full number comes from the count above it
  const count = () => pg.evaluate(() => parseInt(document.querySelector("#af-count").textContent));
  const all = await count();
  await pg.selectOption("#af-k", "fill");
  const fills = await count();
  await pg.selectOption("#af-k", "");
  await pg.click('#af-lv button[data-v="3"]');
  const hard = await count();
  check(all > 0 && fills > 0 && fills < all && hard > 0 && hard < all, `arena: ${all} problems, ${fills} fill-ins, ${hard} challenge level`);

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
      const c = await browser.newContext({ viewport: { width: 1200, height: 900 } });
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

    const B = await devicePage();
    await B.p.evaluate(() => store.set("solved", { b2: 1 }));
    await openSync(B.p);
    await B.p.click("#sync-have");
    await B.p.fill("#sync-in", "AAAA-BBBB-CCCC-DDDD-EEEE");
    await B.p.click("#sync-join-go");
    await B.p.waitForSelector(".sync-msg");
    check(/No progress/.test(await B.p.textContent(".sync-msg")), "a code with nothing saved is refused", await B.p.textContent(".sync-msg"));
    await B.p.fill("#sync-in", shown.toLowerCase());
    await B.p.press("#sync-in", "Enter");
    await B.p.waitForSelector("#sync-code", { timeout: 15000 });
    const bState = await B.p.evaluate(() => ({ code: store.get("code:h1"), solved: store.get("solved") }));
    check(bState.code === "def solve():\n    return 42\n" && bState.solved.h1 && bState.solved.b2, "device B now has A's code and both solved marks", bState);
    check(/Last synced just now/.test(await B.p.textContent("#sync-status")), "B shows when it last synced");

    await B.p.evaluate(() => store.set("solved", Object.assign(store.get("solved"), { b3: 1 })));
    await B.p.click("#sync-now");
    await B.p.waitForSelector("#sync-now:not([disabled])");
    // A comes back to the app: it pulls on becoming visible
    await A.p.evaluate(() => SYNC.now());
    const aSolved = await A.p.evaluate(() => store.get("solved"));
    check(aSolved.b2 && aSolved.b3 && aSolved.h1, "A pulls B's new work", aSolved);
    check(await A.p.evaluate(() => !JSON.stringify(store.exportAll()).includes(SYNC.state().code)), "the code is not in exported progress");

    // Manual mode and the top-bar button
    check(await B.p.getAttribute("#sync-auto", "aria-checked") === "true", "automatic is the default mode");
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
    await openSync(B.p);
    await B.p.click("#sync-off");
    await B.p.waitForSelector("#sync-on", { timeout: 10000 }).catch(() => {});
    check(await B.p.locator("#sync-on").isVisible() && server.size === 1, "Turn off on this device keeps the server copy");
    await A.p.click("#sync-del");
    await A.p.waitForSelector("#sync-on", { timeout: 10000 }).catch(() => {});
    check(await A.p.locator("#sync-on").isVisible() && server.size === 0, "Delete from server removes it");
    await A.c.close(); await B.c.close();
  }

  check(errors.length === 0, "no page errors", errors);
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})();
