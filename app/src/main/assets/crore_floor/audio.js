/* Dalal Street - Procedural Web Audio Soundscape + Native Android Haptics */
(function (root) {
  "use strict";

  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem("cf_muted") === "1";
  } catch (_) {}

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensureCtx();
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem("cf_muted", muted ? "1" : "0"); } catch (_) {}
    return muted;
  }

  function haptic(type) {
    try {
      if (root.CroreFloorHost && typeof root.CroreFloorHost.haptic === "function") {
        root.CroreFloorHost.haptic(type || "tick");
        return;
      }
      if (navigator && typeof navigator.vibrate === "function") {
        const map = {
          tick: 10,
          fill: 20,
          bell: [30, 50, 40],
          split: [25, 35, 25, 35, 55],
          crash: [70, 40, 70, 40, 90],
          error: [25, 35, 25],
        };
        navigator.vibrate(map[type] || 12);
      }
    } catch (_) {}
  }

  function tone(freq, dur, type, gainVal, delay, endFreq) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal || 0.08, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(dur, filterFreq, gainVal, delay) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const flt = ac.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(filterFreq || 1800, now);
    const g = ac.createGain();
    g.gain.setValueAtTime(gainVal || 0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(ac.destination);
    src.start(now);
  }

  const play = {
    tick() {
      haptic("tick");
      tone(680, 0.045, "triangle", 0.035, 0, 420);
    },
    cardHover() {
      tone(520, 0.035, "sine", 0.018, 0, 640);
    },
    cardDeal() {
      noiseBurst(0.06, 2200, 0.045, 0);
      tone(340, 0.05, "triangle", 0.02, 0.01, 520);
    },
    orderBuy() {
      haptic("fill");
      tone(190, 0.08, "triangle", 0.09, 0, 95);
      tone(523.25, 0.14, "sine", 0.06, 0.02, 659.25);
      tone(783.99, 0.18, "sine", 0.05, 0.06);
    },
    orderSell() {
      haptic("fill");
      tone(175, 0.08, "triangle", 0.08, 0, 88);
      tone(440, 0.14, "sine", 0.05, 0.02, 349.23);
    },
    crown() {
      haptic("split");
      tone(523.25, 0.25, "triangle", 0.08, 0);
      tone(659.25, 0.28, "triangle", 0.08, 0.09);
      tone(1046.5, 0.45, "sine", 0.09, 0.18);
    },
    bell() {
      haptic("bell");
      // Metallic brass bell harmonics
      tone(523.25, 1.15, "sine", 0.11, 0);
      tone(1046.5, 0.85, "sine", 0.065, 0);
      tone(1567.98, 0.65, "triangle", 0.045, 0);
      tone(2093.0, 0.45, "sine", 0.03, 0);
    },
    freeze() {
      haptic("fill");
      noiseBurst(0.26, 3600, 0.06, 0);
      tone(1320, 0.28, "sine", 0.055, 0, 660);
      tone(1760, 0.3, "triangle", 0.04, 0.05, 1046);
    },
    audit() {
      haptic("tick");
      tone(440, 0.09, "sine", 0.045, 0, 660);
      tone(880, 0.18, "sine", 0.045, 0.07, 1175);
    },
    short() {
      haptic("fill");
      tone(280, 0.18, "sawtooth", 0.04, 0, 120);
      tone(140, 0.24, "triangle", 0.07, 0.05, 85);
    },
    split() {
      haptic("split");
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => tone(n, 0.42, "triangle", 0.08, i * 0.065));
    },
    crash() {
      haptic("crash");
      tone(140, 0.52, "sawtooth", 0.08, 0, 42);
      noiseBurst(0.32, 950, 0.075, 0.04);
    },
    shred() {
      haptic("fill");
      noiseBurst(0.18, 2800, 0.065, 0);
      tone(620, 0.14, "sawtooth", 0.035, 0, 180);
    },
    win() {
      haptic("split");
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => tone(n, 0.48, "triangle", 0.075, i * 0.08));
    },
    error() {
      haptic("error");
      tone(190, 0.12, "square", 0.03, 0, 140);
    },
  };

  root.CFAudio = { unlock, isMuted, toggleMute, haptic, play };
})(typeof globalThis !== "undefined" ? globalThis : this);
