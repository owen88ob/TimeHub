const { chromium } = require("playwright");
const { pathToFileURL } = require("url");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const url = pathToFileURL(path.resolve(__dirname, "index.html")).href;
  const errors = [];

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  desktop.on("console", (m) => { if (m.type() === "error") errors.push("[desktop] " + m.text()); });
  desktop.on("pageerror", (e) => errors.push("[desktop] " + e.message));
  await desktop.goto(url);
  await desktop.waitForTimeout(800);
  await desktop.screenshot({ path: "shot-desktop-pomodoro.png" });
  await desktop.click('[data-panel="worldclock"]');
  await desktop.waitForTimeout(900);
  await desktop.screenshot({ path: "shot-desktop-worldclock.png" });
  await desktop.click('[data-panel="stopwatch"]');
  await desktop.waitForTimeout(900);
  await desktop.screenshot({ path: "shot-desktop-stopwatch.png" });
  await desktop.click("#themeToggle");
  await desktop.click('[data-panel="alarm"]');
  await desktop.waitForTimeout(900);
  await desktop.screenshot({ path: "shot-desktop-light-alarm.png" });
  await desktop.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  mobile.on("console", (m) => { if (m.type() === "error") errors.push("[mobile] " + m.text()); });
  mobile.on("pageerror", (e) => errors.push("[mobile] " + e.message));
  await mobile.goto(url);
  await mobile.waitForTimeout(800);
  await mobile.screenshot({ path: "shot-mobile-pomodoro.png" });
  await mobile.click('[data-panel="countdown"]');
  await mobile.waitForTimeout(900);
  await mobile.screenshot({ path: "shot-mobile-countdown.png" });
  await mobile.close();

  await browser.close();
  if (errors.length) {
    console.log("CONSOLE ERRORS:");
    errors.forEach((e) => console.log("  " + e));
    process.exit(1);
  }
  console.log("OK - no console errors");
})();
