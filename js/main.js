/* ============================================================
   main · 导航切换 / 滑块 / 主题 / 布局检测 / 响铃覆盖层
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- 响铃覆盖层(全局) ---------------- */
  var overlay = document.getElementById("ringOverlay");
  var ringText = document.getElementById("ringText");
  var ringStopBtn = document.getElementById("ringStopBtn");
  window.RingUI = {
    show: function (text, soundName) {
      ringText.textContent = text;
      overlay.hidden = false;
      AudioKit.startLoop(soundName || "beep");
    },
    hide: function () {
      overlay.hidden = true;
      AudioKit.stop();
    },
  };
  ringStopBtn.addEventListener("click", function () { RingUI.hide(); });
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) RingUI.hide();
  });

  /* ---------------- 填充铃声下拉框 ---------------- */
  var SOUND_SELECTS = ["pomoSound", "cdSound", "alarmSound"];
  var savedSound = "chime";
  try { savedSound = localStorage.getItem("timehub-sound") || "chime"; } catch (e) { /* ignore */ }
  SOUND_SELECTS.forEach(function (id) {
    var sel = document.getElementById(id);
    if (!sel) return;
    AudioKit.list().forEach(function (s) {
      var o = document.createElement("option");
      o.value = s.id;
      o.textContent = s.label;
      sel.appendChild(o);
    });
    sel.value = savedSound;
    sel.addEventListener("change", function () {
      try { localStorage.setItem("timehub-sound", sel.value); } catch (e) { /* ignore */ }
      SOUND_SELECTS.forEach(function (otherId) {
        var other = document.getElementById(otherId);
        if (other && other !== sel) other.value = sel.value;
      });
    });
  });

  /* ---------------- 主题切换 ---------------- */
  var themeToggle = document.getElementById("themeToggle");
  var mqDark = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("timehub-theme", theme); } catch (e) { /* ignore */ }
  }
  var savedTheme = null;
  try { savedTheme = localStorage.getItem("timehub-theme"); } catch (e) { /* ignore */ }
  applyTheme(savedTheme || (mqDark.matches ? "dark" : "light"));
  themeToggle.addEventListener("click", function () {
    var cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  });
  mqDark.addEventListener("change", function (e) {
    var saved = null;
    try { saved = localStorage.getItem("timehub-theme"); } catch (err) { /* ignore */ }
    if (!saved) applyTheme(e.matches ? "dark" : "light");
  });

  /* ---------------- 面板滑动切换 + 胶囊滑块 ---------------- */
  var track = document.getElementById("panelsTrack");
  var slider = document.getElementById("navSlider");
  var items = Array.prototype.slice.call(document.querySelectorAll(".nav-item"));
  var currentIndex = 0;
  var mqMobile = window.matchMedia("(max-width: 768px)");

  function moveSlider(item) {
    slider.style.width = item.offsetWidth + "px";
    slider.style.height = item.offsetHeight + "px";
    if (mqMobile.matches) {
      /* 滑块自身有 left/top:8px 偏移,需扣除导航内边距 */
      slider.style.transform = "translate(" + (item.offsetLeft - 8) + "px, " + (item.offsetTop - 8) + "px)";
    } else {
      slider.style.transform = "translate(0, " + (item.offsetTop - 10) + "px)";
    }
  }

  function goTo(index) {
    currentIndex = index;
    track.style.transform = "translateX(-" + index * 100 + "%)";
    items.forEach(function (it, i) {
      it.classList.toggle("active", i === index);
    });
    moveSlider(items[index]);
    if (mqMobile.matches) {
      items[index].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  items.forEach(function (item, i) {
    item.addEventListener("click", function () { goTo(i); });
  });

  /* JS 布局检测:CSS 媒体查询之外,同步滑块定位方式 */
  function handleLayout() {
    document.body.classList.toggle("is-mobile", mqMobile.matches);
    moveSlider(items[currentIndex]);
  }
  mqMobile.addEventListener("change", handleLayout);
  window.addEventListener("resize", handleLayout);

  /* 触摸滑动切换面板(移动端) */
  var viewport = document.getElementById("panelsViewport");
  var touchX = null;
  var touchY = null;
  viewport.addEventListener("touchstart", function (e) {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  }, { passive: true });
  viewport.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      var next = currentIndex + (dx < 0 ? 1 : -1);
      if (next >= 0 && next < items.length) goTo(next);
    }
    touchX = touchY = null;
  }, { passive: true });

  /* 键盘左右方向键切换 */
  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input, select, textarea")) return;
    if (e.key === "ArrowRight" && currentIndex < items.length - 1) goTo(currentIndex + 1);
    if (e.key === "ArrowLeft" && currentIndex > 0) goTo(currentIndex - 1);
  });

  window.addEventListener("load", function () { moveSlider(items[currentIndex]); });
  handleLayout();
})();
