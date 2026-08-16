/* ============================================================
   番茄钟 · 25/5 循环,可自定义时长
   ============================================================ */
(function () {
  "use strict";

  var timeEl = document.getElementById("pomoTime");
  var phaseEl = document.getElementById("pomoPhase");
  var ringEl = document.getElementById("pomoRing");
  var countEl = document.getElementById("pomoCount");
  var roundEl = document.getElementById("pomoRound");
  var startBtn = document.getElementById("pomoStartBtn");
  var resetBtn = document.getElementById("pomoResetBtn");
  var skipBtn = document.getElementById("pomoSkipBtn");
  var workIn = document.getElementById("pomoWorkMin");
  var shortIn = document.getElementById("pomoShortMin");
  var longIn = document.getElementById("pomoLongMin");
  var cycleIn = document.getElementById("pomoCycle");
  var soundSel = document.getElementById("pomoSound");
  var previewBtn = document.getElementById("pomoPreview");

  var CIRC = 628.3;
  var PHASES = { work: "专注", short: "短休息", long: "长休息" };

  var phase = "work";
  var running = false;
  var endAt = 0;
  var remainMs = 0;
  var totalMs = 0;
  var rafId = null;
  var completed = 0;
  var round = 1;

  function cfg() {
    return {
      work: clampMin(workIn) * 60000,
      short: clampMin(shortIn) * 60000,
      long: clampMin(longIn) * 60000,
      cycle: Math.max(2, Math.min(12, parseInt(cycleIn.value, 10) || 4)),
    };
  }

  function clampMin(input) {
    var v = parseInt(input.value, 10);
    var min = parseInt(input.min, 10) || 1;
    var max = parseInt(input.max, 10) || 180;
    if (isNaN(v)) v = min;
    v = Math.max(min, Math.min(max, v));
    input.value = v;
    return v;
  }

  function fmt(ms) {
    var s = Math.ceil(ms / 1000);
    var m = Math.floor(s / 60);
    s %= 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function render() {
    timeEl.textContent = fmt(remainMs);
    phaseEl.textContent = PHASES[phase];
    phaseEl.classList.toggle("break", phase !== "work");
    countEl.textContent = completed;
    var c = cfg();
    roundEl.textContent = round + " / " + c.cycle;
    var ratio = totalMs > 0 ? remainMs / totalMs : 1;
    ringEl.style.strokeDashoffset = String(CIRC * (1 - ratio));
  }

  function loadPhase(p) {
    phase = p;
    totalMs = remainMs = cfg()[p];
    render();
  }

  function stopTick() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function tick() {
    remainMs = Math.max(0, endAt - performance.now());
    if (remainMs <= 0) {
      finishPhase();
      return;
    }
    render();
    rafId = requestAnimationFrame(tick);
  }

  function nextPhase() {
    var c = cfg();
    if (phase === "work") {
      completed++;
      return round >= c.cycle ? "long" : "short";
    }
    if (phase === "long") round = 1;
    else round++;
    return "work";
  }

  function finishPhase() {
    stopTick();
    running = false;
    startBtn.textContent = "开始";
    var ended = PHASES[phase];
    var next = nextPhase();
    loadPhase(next);
    RingUI.show(ended + " 结束 · 进入" + PHASES[next], soundSel.value);
  }

  startBtn.addEventListener("click", function () {
    if (running) {
      running = false;
      stopTick();
      remainMs = Math.max(0, endAt - performance.now());
      startBtn.textContent = "继续";
    } else {
      running = true;
      endAt = performance.now() + remainMs;
      startBtn.textContent = "暂停";
      rafId = requestAnimationFrame(tick);
    }
  });

  resetBtn.addEventListener("click", function () {
    running = false;
    stopTick();
    startBtn.textContent = "开始";
    completed = 0;
    round = 1;
    loadPhase("work");
  });

  skipBtn.addEventListener("click", function () {
    running = false;
    stopTick();
    startBtn.textContent = "开始";
    loadPhase(nextPhase());
  });

  [workIn, shortIn, longIn, cycleIn].forEach(function (el) {
    el.addEventListener("change", function () {
      if (!running) loadPhase(phase);
    });
  });

  previewBtn.addEventListener("click", function () {
    AudioKit.preview(soundSel.value);
  });

  loadPhase("work");
})();
