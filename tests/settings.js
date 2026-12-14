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
      y: cs.getPropertyValue("--y").trim(), tfs: cs.getPropertyValue("--tfs").trim() };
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
  check(h.y === "#74c0fc", "accent → blue", h.y);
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

  console.log("3. Settings survive a reload, and Reset settings restores defaults");
  await pg.reload();
  await pg.waitForTimeout(400);
  h = await html();
  check(h.theme === "dark" && h.y === "#74c0fc" && h.cls.includes("no-prio") && h.anim === "off", "still applied after reload", h);
  await pg.click("#set-btn");
  await pg.click('#set-tabs [data-tab="data"]');
  await pg.click("#set-defaults");
  h = await html();
  check(h.theme === "light" && h.y === "#ffe600" && !h.cls.includes("no-prio") && !h.cls.includes("ed-light") && h.font === "hanken", "back to the defaults", h);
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
  const count = () => pg.evaluate(() => document.querySelectorAll("#af-table tr.pr").length);
  const all = await count();
  await pg.selectOption("#af-k", "fill");
  const fills = await count();
  await pg.selectOption("#af-k", "");
  await pg.click('#af-lv button[data-v="3"]');
  const hard = await count();
  check(all > 0 && fills > 0 && fills < all && hard > 0 && hard < all, `arena: ${all} problems, ${fills} fill-ins, ${hard} challenge level`);

  check(errors.length === 0, "no page errors", errors);
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})();
