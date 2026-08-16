/* ============================================================
   倒计时 · 任意时长
   ============================================================ */
(function () {
  "use strict";

  var inputsEl = document.getElementById("cdInputs");
  var displayEl = document.getElementById("cdDisplay");
  var hIn = document.getElementById("cdH");
  var mIn = document.getElementById("cdM");
  var sIn = document.getElementById("cdS");
  var startBtn = document.getElementById("cdStartBtn");
  var resetBtn = document.getElementById("cdResetBtn");
  var soundSel = document.getElementById("cdSound");
  var previewBtn = document.getElementById("cdPreview");

  var running = false;
  var endAt = 0;
  var remainMs = 0;
  var rafId = null;
  var started = false;

  function readInputMs() {
    var h = Math.max(0, parseInt(hIn.value, 10) || 0);
    var m = Math.max(0, parseInt(mIn.value, 10) || 0);
    var s = Math.max(0, parseInt(sIn.value, 10) || 0);
    return ((h * 60 + m) * 60 + s) * 1000;
  }

  function fmt(ms) {
    var s = Math.ceil(ms / 1000);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    s %= 60;
    return String(h).padStart(2, "0") + ":" +
           String(m).padStart(2, "0") + ":" +
           String(s).padStart(2, "0");
  }

  function showDisplay() {
    displayEl.hidden = false;
    inputsEl.style.display = "none";
    started = true;
  }

  function showInputs() {
    displayEl.hidden = true;
    displayEl.classList.remove("done");
    inputsEl.style.display = "";
    started = false;
  }

  function stopTick() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function tick() {
    remainMs = Math.max(0, endAt - performance.now());
    displayEl.textContent = fmt(remainMs);
    if (remainMs <= 0) {
      stopTick();
      running = false;
      startBtn.textContent = "开始";
      displayEl.classList.add("done");
      RingUI.show("倒计时结束", soundSel.value);
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  startBtn.addEventListener("click", function () {
    if (running) {
      running = false;
      stopTick();
      remainMs = Math.max(0, endAt - performance.now());
      startBtn.textContent = "继续";
      return;
    }
    if (!started || remainMs <= 0) {
      remainMs = readInputMs();
      if (remainMs <= 0) {
        mIn.focus();
        return;
      }
      displayEl.classList.remove("done");
      showDisplay();
      displayEl.textContent = fmt(remainMs);
    }
    running = true;
    endAt = performance.now() + remainMs;
    startBtn.textContent = "暂停";
    rafId = requestAnimationFrame(tick);
  });

  resetBtn.addEventListener("click", function () {
    running = false;
    stopTick();
    remainMs = 0;
    startBtn.textContent = "开始";
    showInputs();
  });

  document.querySelectorAll(".cd-presets .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var min = parseInt(chip.getAttribute("data-min"), 10);
      hIn.value = Math.floor(min / 60);
      mIn.value = min % 60;
      sIn.value = 0;
      if (!running && started) {
        remainMs = readInputMs();
        displayEl.classList.remove("done");
        displayEl.textContent = fmt(remainMs);
      }
    });
  });

  previewBtn.addEventListener("click", function () {
    AudioKit.preview(soundSel.value);
  });
})();
