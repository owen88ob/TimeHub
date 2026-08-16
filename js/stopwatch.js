/* ============================================================
   秒表 · 毫秒精度 · 计次/分圈
   ============================================================ */
(function () {
  "use strict";

  var mainEl = document.getElementById("swMain");
  var msEl = document.getElementById("swMs");
  var startBtn = document.getElementById("swStartBtn");
  var lapBtn = document.getElementById("swLapBtn");
  var resetBtn = document.getElementById("swResetBtn");
  var lapsEl = document.getElementById("swLaps");
  var running = false;
  var startAt = 0;
  var elapsed = 0;
  var rafId = null;
  var laps = [];

  function fmt(ms) {
    var m = Math.floor(ms / 60000);
    var s = Math.floor((ms % 60000) / 1000);
    var cs = Math.floor((ms % 1000) / 10);
    return {
      main: String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0"),
      ms: "." + String(cs).padStart(2, "0"),
      full: String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0") + "." + String(cs).padStart(2, "0"),
    };
  }

  function now() {
    return running ? elapsed + (performance.now() - startAt) : elapsed;
  }

  function render() {
    var t = fmt(now());
    mainEl.textContent = t.main;
    msEl.textContent = t.ms;
  }

  function tick() {
    render();
    rafId = requestAnimationFrame(tick);
  }

  function stopTick() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function renderLaps() {
    lapsEl.innerHTML = "";
    laps.forEach(function (lap, i) {
      var row = document.createElement("div");
      row.className = "sw-lap";
      row.innerHTML =
        '<span class="lap-no"># ' + (i + 1) + "</span>" +
        '<span class="lap-split">+' + fmt(lap.split).full + "</span>" +
        '<span class="lap-total">' + fmt(lap.total).full + "</span>";
      lapsEl.appendChild(row);
    });
    lapsEl.scrollTop = lapsEl.scrollHeight;
  }

  startBtn.addEventListener("click", function () {
    if (running) {
      running = false;
      elapsed = now();
      stopTick();
      startBtn.textContent = "继续";
      lapBtn.disabled = true;
    } else {
      running = true;
      startAt = performance.now();
      startBtn.textContent = "暂停";
      lapBtn.disabled = false;
      rafId = requestAnimationFrame(tick);
    }
  });

  lapBtn.addEventListener("click", function () {
    if (!running) return;
    var total = now();
    var prev = laps.length ? laps[laps.length - 1].total : 0;
    laps.push({ split: total - prev, total: total });
    renderLaps();
  });

  resetBtn.addEventListener("click", function () {
    running = false;
    stopTick();
    elapsed = 0;
    laps = [];
    startBtn.textContent = "开始";
    lapBtn.disabled = true;
    render();
    renderLaps();
  });

  render();
})();
