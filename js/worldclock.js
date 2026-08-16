/* ============================================================
   世界时钟 · 多时区实时显示
   ============================================================ */
(function () {
  "use strict";

  var localTimeEl = document.getElementById("localTime");
  var localDateEl = document.getElementById("localDate");
  var citySel = document.getElementById("wcCitySelect");
  var addBtn = document.getElementById("wcAddBtn");
  var listEl = document.getElementById("wcList");

  var CITIES = [
    { name: "北京", tz: "Asia/Shanghai" },
    { name: "上海", tz: "Asia/Shanghai" },
    { name: "香港", tz: "Asia/Hong_Kong" },
    { name: "台北", tz: "Asia/Taipei" },
    { name: "东京", tz: "Asia/Tokyo" },
    { name: "首尔", tz: "Asia/Seoul" },
    { name: "新加坡", tz: "Asia/Singapore" },
    { name: "曼谷", tz: "Asia/Bangkok" },
    { name: "迪拜", tz: "Asia/Dubai" },
    { name: "孟买", tz: "Asia/Kolkata" },
    { name: "莫斯科", tz: "Europe/Moscow" },
    { name: "伦敦", tz: "Europe/London" },
    { name: "巴黎", tz: "Europe/Paris" },
    { name: "柏林", tz: "Europe/Berlin" },
    { name: "纽约", tz: "America/New_York" },
    { name: "芝加哥", tz: "America/Chicago" },
    { name: "洛杉矶", tz: "America/Los_Angeles" },
    { name: "圣保罗", tz: "America/Sao_Paulo" },
    { name: "悉尼", tz: "Australia/Sydney" },
    { name: "奥克兰", tz: "Pacific/Auckland" },
  ];

  var DEFAULT_CITIES = ["北京", "东京", "伦敦", "纽约", "悉尼"];
  var cities = loadCities();
  var fmtCache = {};

  function loadCities() {
    try {
      var saved = JSON.parse(localStorage.getItem("timehub-wc-cities"));
      if (Array.isArray(saved) && saved.length) {
        return saved.filter(function (n) {
          return CITIES.some(function (c) { return c.name === n; });
        });
      }
    } catch (e) { /* ignore */ }
    return DEFAULT_CITIES.slice();
  }

  function saveCities() {
    try { localStorage.setItem("timehub-wc-cities", JSON.stringify(cities)); } catch (e) { /* ignore */ }
  }

  function fmtFor(tz, opts) {
    var key = tz + JSON.stringify(opts);
    if (!fmtCache[key]) fmtCache[key] = new Intl.DateTimeFormat("zh-CN", Object.assign({ timeZone: tz }, opts));
    return fmtCache[key];
  }

  /* 用 formatToParts 还原某时区的"伪 UTC"毫秒值,与本地比较得出偏移 */
  function pseudoUTC(tz, now) {
    var parts = fmtFor(tz, {
      hour12: false, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit",
    }).formatToParts(now);
    var d = {};
    parts.forEach(function (p) { d[p.type] = p.value; });
    return Date.UTC(+d.year, +d.month - 1, +d.day, +d.hour % 24, +d.minute);
  }

  function diffMinutes(tz) {
    var now = new Date();
    var localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return Math.round((pseudoUTC(tz, now) - pseudoUTC(localTz, now)) / 60000);
  }

  function diffLabel(tz) {
    try {
      var m = diffMinutes(tz);
      var h = m / 60;
      if (m === 0) return "与本地时区相同";
      return (m > 0 ? "快 " : "慢 ") + Math.abs(h).toFixed(Math.abs(h % 1) > 0 ? 1 : 0) + " 小时";
    } catch (e) {
      return "";
    }
  }

  function buildOptions() {
    citySel.innerHTML = "";
    CITIES.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.name;
      o.textContent = c.name;
      citySel.appendChild(o);
    });
  }

  function renderList() {
    listEl.innerHTML = "";
    cities.forEach(function (name) {
      var city = CITIES.find(function (c) { return c.name === name; });
      if (!city) return;
      var item = document.createElement("div");
      item.className = "wc-item";
      item.innerHTML =
        '<div><div class="wc-city"></div><div class="wc-diff"></div></div>' +
        '<div style="display:flex;align-items:center">' +
        '<div><span class="wc-time" data-tz="' + city.tz + '">--:--</span><span class="wc-ampm"></span></div>' +
        '<button class="wc-remove" aria-label="移除">&times;</button></div>';
      item.querySelector(".wc-city").textContent = city.name;
      item.querySelector(".wc-diff").textContent = diffLabel(city.tz);
      item.querySelector(".wc-remove").addEventListener("click", function () {
        cities = cities.filter(function (n) { return n !== name; });
        saveCities();
        renderList();
      });
      listEl.appendChild(item);
    });
  }

  function tick() {
    var now = new Date();
    localTimeEl.textContent = now.toLocaleTimeString("zh-CN", { hour12: false });
    localDateEl.textContent = now.toLocaleDateString("zh-CN", {
      year: "numeric", month: "long", day: "numeric", weekday: "long",
    });
    listEl.querySelectorAll(".wc-time").forEach(function (el) {
      var tz = el.getAttribute("data-tz");
      var parts = fmtFor(tz, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })
        .formatToParts(now);
      var h = "", m = "", s = "", ap = "";
      parts.forEach(function (p) {
        if (p.type === "hour") h = p.value;
        if (p.type === "minute") m = p.value;
        if (p.type === "second") s = p.value;
        if (p.type === "dayPeriod") ap = p.value;
      });
      el.textContent = h + ":" + m + ":" + s;
      var apEl = el.parentElement.querySelector(".wc-ampm");
      if (apEl) apEl.textContent = ap;
    });
  }

  addBtn.addEventListener("click", function () {
    var name = citySel.value;
    if (name && cities.indexOf(name) === -1) {
      cities.push(name);
      saveCities();
      renderList();
      tick();
    }
  });

  buildOptions();
  renderList();
  tick();
  setInterval(tick, 1000);
})();
