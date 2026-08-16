/* ============================================================
   AudioKit · Web Audio API 合成铃声(无需外部音频文件)
   ============================================================ */
(function () {
  "use strict";

  let ctx = null;
  let master = null;
  let loopTimer = null;
  let playingName = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  /* ---------- 基础发声单元 ---------- */
  function tone(freq, t0, dur, type, vol) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.6, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /* 模拟钟声:基频 + 泛音,自然衰减 */
  function bell(freq, t0, dur) {
    [1, 2.02, 2.94].forEach(function (ratio, i) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * ratio, t0);
      const v = [0.5, 0.22, 0.1][i];
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    });
  }

  /* ---------- 铃声定义 ---------- */
  const RINGTONES = {
    beep: {
      label: "经典哔哔",
      play: function () {
        const t = ctx.currentTime;
        for (let i = 0; i < 3; i++) tone(880, t + i * 0.35, 0.22, "square", 0.35);
      },
    },
    chime: {
      label: "清脆风铃",
      play: function () {
        const t = ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          bell(f, t + i * 0.16, 1.1);
        });
      },
    },
    bell: {
      label: "大钟",
      play: function () {
        const t = ctx.currentTime;
        bell(392, t, 1.6);
        bell(392, t + 0.7, 1.6);
      },
    },
    siren: {
      label: "警报",
      play: function () {
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        g.gain.value = 0.3;
        for (let i = 0; i < 4; i++) {
          osc.frequency.setValueAtTime(600, t + i * 0.4);
          osc.frequency.linearRampToValueAtTime(1200, t + i * 0.4 + 0.2);
        }
        g.gain.setValueAtTime(0.3, t + 1.5);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        osc.connect(g).connect(master);
        osc.start(t);
        osc.stop(t + 1.7);
      },
    },
    arpeggio: {
      label: "琶音",
      play: function () {
        const t = ctx.currentTime;
        [261.63, 329.63, 392, 523.25, 659.25].forEach(function (f, i) {
          tone(f, t + i * 0.11, 0.5, "sine", 0.5);
        });
      },
    },
    pulse: {
      label: "脉冲",
      play: function () {
        const t = ctx.currentTime;
        for (let i = 0; i < 4; i++) tone(440, t + i * 0.18, 0.09, "sawtooth", 0.22);
      },
    },
  };

  /* ---------- 对外 API ---------- */
  const AudioKit = {
    list: function () {
      return Object.keys(RINGTONES).map(function (k) {
        return { id: k, label: RINGTONES[k].label };
      });
    },

    /* 播放一次(用于试听) */
    preview: function (name) {
      ensureCtx();
      this.stop();
      if (RINGTONES[name]) RINGTONES[name].play();
    },

    /* 循环播放(用于到点响铃) */
    startLoop: function (name) {
      ensureCtx();
      this.stop();
      playingName = name;
      const playOnce = function () {
        if (playingName && RINGTONES[playingName]) RINGTONES[playingName].play();
      };
      playOnce();
      loopTimer = setInterval(playOnce, 1800);
    },

    stop: function () {
      playingName = null;
      if (loopTimer) {
        clearInterval(loopTimer);
        loopTimer = null;
      }
    },
  };

  window.AudioKit = AudioKit;
})();
