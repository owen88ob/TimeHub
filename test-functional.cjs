const { chromium } = require("playwright");
const { pathToFileURL } = require("url");
const path = require("path");

const results = [];
function check(name, ok, extra) {
  results.push((ok ? "PASS " : "FAIL ") + name + (extra ? "  [" + extra + "]" : ""));
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname, "index.html")).href);
  await page.waitForTimeout(500);

  /* ---- 番茄钟:开始 -> 时间减少 -> 暂停 ---- */
  await page.click("#pomoStartBtn");
  await page.waitForTimeout(2100);
  const t1 = await page.textContent("#pomoTime");
  await page.click("#pomoStartBtn");
  check("番茄钟启动后时间减少", t1 !== "25:00", t1);
  const btnTxt = await page.textContent("#pomoStartBtn");
  check("番茄钟暂停按钮文案", btnTxt.trim() === "继续");

  /* ---- 自定义时长 ---- */
  await page.click(".settings summary");
  await page.fill("#pomoWorkMin", "30");
  await page.dispatchEvent("#pomoWorkMin", "change");
  const t2 = await page.textContent("#pomoTime");
  check("番茄钟自定义时长生效", t2 === "30:00", t2);

  /* ---- 倒计时:启动并显示大字 ---- */
  await page.click('[data-panel="countdown"]');
  await page.waitForTimeout(700);
  await page.click("#cdStartBtn");
  await page.waitForTimeout(2100);
  const cd = await page.textContent("#cdDisplay");
  check("倒计时运行", /^00:0[34]:/.test(cd), cd);
  const inputsHidden = await page.$eval("#cdInputs", (el) => getComputedStyle(el).display === "none");
  check("倒计时运行时隐藏输入框", inputsHidden);
  await page.click("#cdResetBtn");

  /* ---- 秒表:启动 -> 计次 ---- */
  await page.click('[data-panel="stopwatch"]');
  await page.waitForTimeout(700);
  await page.click("#swStartBtn");
  await page.waitForTimeout(1500);
  await page.click("#swLapBtn");
  await page.waitForTimeout(800);
  const laps = await page.$$eval("#swLaps .sw-lap", (els) => els.length);
  check("秒表计次记录", laps === 1, "laps=" + laps);
  const swTxt = await page.textContent("#swMain");
  check("秒表走动", swTxt !== "00:00", swTxt);
  await page.click("#swResetBtn");

  /* ---- 闹钟:添加 -> 列表出现 -> 删除 ---- */
  await page.click('[data-panel="alarm"]');
  await page.waitForTimeout(700);
  await page.fill("#alarmTime", "08:30");
  await page.fill("#alarmLabel", "测试闹钟");
  await page.click("#alarmAddBtn");
  let alarmCount = await page.$$eval("#alarmList .alarm-item", (els) => els.length);
  check("闹钟添加", alarmCount === 1);
  await page.click("#alarmList .alarm-del");
  alarmCount = await page.$$eval("#alarmList .alarm-item", (els) => els.length);
  check("闹钟删除", alarmCount === 0);

  /* ---- 世界时钟:添加城市 ---- */
  await page.click('[data-panel="worldclock"]');
  await page.waitForTimeout(700);
  const before = await page.$$eval("#wcList .wc-item", (els) => els.length);
  await page.selectOption("#wcCitySelect", "巴黎");
  await page.click("#wcAddBtn");
  const after = await page.$$eval("#wcList .wc-item", (els) => els.length);
  check("世界时钟添加城市", after === before + 1, before + "->" + after);

  /* ---- 主题切换与持久化 ---- */
  const themeBefore = await page.getAttribute("html", "data-theme");
  await page.click("#themeToggle");
  const themeAfter = await page.getAttribute("html", "data-theme");
  const savedTheme = await page.evaluate(() => localStorage.getItem("timehub-theme"));
  check("主题切换", themeBefore !== themeAfter, themeBefore + "->" + themeAfter);
  check("主题持久化", savedTheme === themeAfter);

  /* ---- 铃声列表填充 ---- */
  const soundOpts = await page.$$eval("#pomoSound option", (els) => els.length);
  check("铃声选项已填充", soundOpts >= 5, "count=" + soundOpts);

  await browser.close();
  results.forEach((r) => console.log(r));
  if (errors.length) {
    console.log("PAGE ERRORS:");
    errors.forEach((e) => console.log("  " + e));
  }
  const failed = results.filter((r) => r.startsWith("FAIL")).length;
  console.log(failed === 0 && errors.length === 0 ? "ALL TESTS PASSED" : "SOME TESTS FAILED");
  process.exit(failed || errors.length ? 1 : 0);
})();
