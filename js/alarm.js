/* ============================================================
   闹钟 · 多闹钟 · 本地持久化
   ============================================================ */
(function () {
  "use strict";

  var timeIn = document.getElementById("alarmTime");
  var labelIn = document.getElementById("alarmLabel");
  var soundSel = document.getElementById("alarmSound");
  var previewBtn = document.getElementById("alarmPreview");
  var addBtn = document.getElementById("alarmAddBtn");
  var listEl = document.getElementById("alarmList");
  var alarms = load();
  var lastFiredKey = null;

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem("timehub-alarms"));
      if (Array.isArray(saved)) return saved;
    } catch (e) { /* ignore */ }
    return [];
  }

  function save() {
    try { localStorage.setItem("timehub-alarms", JSON.stringify(alarms)); } catch (e) { /* ignore */ }
  }

  function soundLabel(id) {
    var item = AudioKit.list().find(function (s) { return s.id === id; });
    return item ? item.label : id;
  }

  function render() {
    listEl.innerHTML = "";
    if (!alarms.length) {
      var empty = document.createElement("div");
      empty.style.cssText = "text-align:center;color:var(--fg-3);font-size:13px;padding:24px 0";
      empty.textContent = "还没有闹钟,添加一个吧";
      listEl.appendChild(empty);
      return;
    }
    alarms
      .slice()
      .sort(function (a, b) { return a.time.localeCompare(b.time); })
      .forEach(function (alarm) {
        var item = document.createElement("div");
        item.className = "alarm-item" + (alarm.enabled ? "" : " off");
        item.innerHTML =
          '<div class="alarm-time"></div>' +
          '<div class="alarm-meta"><div class="alarm-label"></div><div class="alarm-sub"></div></div>' +
          '<label style="position:relative;display:flex;cursor:pointer">' +
          '<input type="checkbox"' + (alarm.enabled ? " checked" : "") + ">" +
          '<span class="switch"></span></label>' +
          '<button class="alarm-del" aria-label="删除">&times;</button>';
        item.querySelector(".alarm-time").textContent = alarm.time;
        item.querySelector(".alarm-label").textContent = alarm.label || "闹钟";
        item.querySelector(".alarm-sub").textContent = "每日 · " + soundLabel(alarm.sound);
        item.querySelector("input").addEventListener("change", function (e) {
          alarm.enabled = e.target.checked;
          item.classList.toggle("off", !alarm.enabled);
          save();
        });
        item.querySelector(".alarm-del").addEventListener("click", function () {
          alarms = alarms.filter(function (a) { return a.id !== alarm.id; });
          save();
          render();
        });
        listEl.appendChild(item);
      });
  }

  addBtn.addEventListener("click", function () {
    if (!timeIn.value) return;
    alarms.push({
      id: Date.now(),
      time: timeIn.value,
      label: labelIn.value.trim(),
      sound: soundSel.value,
      enabled: true,
    });
    labelIn.value = "";
    save();
    render();
  });

  previewBtn.addEventListener("click", function () {
    AudioKit.preview(soundSel.value);
  });

  /* 每秒检查是否到点,同一分钟内只触发一次 */
  setInterval(function () {
    var now = new Date();
    var hm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    alarms.forEach(function (a) {
      if (!a.enabled || a.time !== hm) return;
      var fireKey = a.id + "@" + now.toDateString() + " " + hm;
      if (lastFiredKey === fireKey) return;
      lastFiredKey = fireKey;
      RingUI.show("闹钟 " + a.time + (a.label ? " · " + a.label : ""), a.sound);
    });
  }, 1000);

  render();
})();
