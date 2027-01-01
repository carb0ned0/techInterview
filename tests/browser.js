// The browser the tests run in: Chromium, or another one with BROWSER=firefox or BROWSER=webkit
// (once before: npx playwright install firefox). tests/pwa.js and tests/smooth.js drive Chromium's own tools and always use it.
const name = process.env.BROWSER || "chromium", browser = require("playwright")[name];
if (!browser) { console.error("BROWSER must be chromium, firefox or webkit"); process.exit(2); }
// phone(width, height): the settings of a phone's page. Firefox has no phone mode in Playwright, only the size and touch.
const phone = (width, height) => Object.assign({ viewport: { width, height }, hasTouch: true }, name === "firefox" ? {} : { isMobile: true });
module.exports = { name, browser, phone };
