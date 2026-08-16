const { chromium } = require("playwright");
const { pathToFileURL } = require("url");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  /* 模拟 Windows 关闭动画:prefers-reduced-motion = reduce */
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await page.goto(pathToFileURL(path.resolve(__dirname, "index.html")).href);
  await page.waitForTimeout(600);
  const sliderTransition = await page.$eval("#navSlider", (el) => getComputedStyle(el).transitionDuration);
  const trackTransition = await page.$eval("#panelsTrack", (el) => getComputedStyle(el).transitionDuration);
  const bellAnim = await page.$eval(".ring-bell", (el) => getComputedStyle(el).animationName);
  console.log("navSlider transition-duration:", sliderTransition);
  console.log("panelsTrack transition-duration:", trackTransition);
  console.log("ring-bell animation-name:", bellAnim);
  const before = await page.$eval("#navSlider", (el) => getComputedStyle(el).transform);
  await page.click('[data-panel="alarm"]');
  await page.waitForTimeout(150);
  const mid = await page.$eval("#navSlider", (el) => getComputedStyle(el).transform);
  await page.waitForTimeout(600);
  const after = await page.$eval("#navSlider", (el) => getComputedStyle(el).transform);
  console.log("slider before:", before);
  console.log("slider mid-animation:", mid);
  console.log("slider settled:", after);
  const ok =
    parseFloat(sliderTransition) > 0 &&
    parseFloat(trackTransition) > 0 &&
    bellAnim !== "none" &&
    mid !== after;
  console.log(ok ? "PASS - 关闭系统动画后网页动画仍生效" : "FAIL - 动画被禁用");
  await browser.close();
  process.exit(ok ? 0 : 1);
})();
