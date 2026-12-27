/* Dalal Street - 60 FPS HiDPI Overlay FX Canvas (Arcs, Bell Waves, Confetti, Shred Embers) */
(function (root) {
  "use strict";

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let width = 0;
  let height = 0;
  const items = [];
  let flash = null;

  function init(el) {
    canvas = el;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
    root.addEventListener("resize", resize);
  }

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(root.devicePixelRatio || 1, 2);
    width = root.innerWidth;
    height = root.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function kick() {
    if (rafId == null && canvas && ctx) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function centerOf(el) {
    if (!el) return { x: width / 2, y: height / 2 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function emitArc(fromElOrPt, toElOrPt, color, label) {
    if (!canvas) return;
    const from = fromElOrPt && fromElOrPt.getBoundingClientRect ? centerOf(fromElOrPt) : fromElOrPt;
    const to = toElOrPt && toElOrPt.getBoundingClientRect ? centerOf(toElOrPt) : toElOrPt;
    if (!from || !to) return;
    const mx = (from.x + to.x) / 2;
    const my = Math.min(from.y, to.y) - 65 - Math.random() * 28;
    items.push({
      kind: "arc",
      t: 0,
      dur: 0.62,
      from,
      ctrl: { x: mx, y: my },
      to,
      color: color || "#EAB308",
      label: label || "",
      trail: [],
    });
    kick();
  }

  function emitBellWave(elOrPt, color) {
    if (!canvas) return;
    const c = elOrPt && elOrPt.getBoundingClientRect ? centerOf(elOrPt) : elOrPt || { x: width / 2, y: height / 2 };
    for (let i = 0; i < 3; i++) {
      items.push({
        kind: "wave",
        t: -i * 0.14,
        dur: 0.95,
        x: c.x,
        y: c.y,
        maxR: Math.min(width, height) * 0.42,
        color: color || "#EAB308",
      });
    }
    kick();
  }

  function emitConfetti(cx, cy, count) {
    if (!canvas) return;
    const x0 = cx !== undefined ? cx : width / 2;
    const y0 = cy !== undefined ? cy : height * 0.42;
    const palette = ["#10B981", "#EAB308", "#06B6D4", "#F8FAFC", "#8B5CF6", "#F59E0B"];
    const n = count || 42;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 140 + Math.random() * 290;
      items.push({
        kind: "particle",
        t: 0,
        dur: 1.15 + Math.random() * 0.7,
        x: x0,
        y: y0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 140,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 10,
        color: palette[i % palette.length],
        gravity: 460,
        shape: "rect",
      });
    }
    kick();
  }

  function emitShredEmbers(cx, cy, color) {
    if (!canvas) return;
    const x0 = cx !== undefined ? cx : width / 2;
    const y0 = cy !== undefined ? cy : height * 0.48;
    for (let i = 0; i < 34; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 210;
      items.push({
        kind: "particle",
        t: 0,
        dur: 0.75 + Math.random() * 0.45,
        x: x0 + (Math.random() - 0.5) * 40,
        y: y0 + (Math.random() - 0.5) * 50,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 3 + Math.random() * 4,
        rot: 0,
        vrot: 4,
        color: i % 2 === 0 ? "#FACC15" : color || "#EF4444",
        gravity: 160,
        shape: "dot",
      });
    }
    kick();
  }

  function emitScreenFlash(color, alpha) {
    flash = { color: color || "#10B981", alpha: alpha || 0.22, t: 0, dur: 0.42 };
    kick();
  }

  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    ctx.clearRect(0, 0, width, height);

    if (flash) {
      flash.t += dt;
      const p = flash.t / flash.dur;
      if (p >= 1) {
        flash = null;
      } else {
        ctx.save();
        ctx.globalAlpha = flash.alpha * (1 - p);
        const grd = ctx.createRadialGradient(width / 2, height / 2, width * 0.15, width / 2, height / 2, width * 0.65);
        grd.addColorStop(0, "transparent");
        grd.addColorStop(1, flash.color);
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.t += dt;
      if (it.t < 0) continue;
      const p = it.t / it.dur;
      if (p >= 1) {
        items.splice(i, 1);
        continue;
      }

      if (it.kind === "arc") {
        // Ease-out cubic
        const e = 1 - Math.pow(1 - p, 3);
        const inv = 1 - e;
        const x = inv * inv * it.from.x + 2 * inv * e * it.ctrl.x + e * e * it.to.x;
        const y = inv * inv * it.from.y + 2 * inv * e * it.ctrl.y + e * e * it.to.y;
        it.trail.push({ x, y });
        if (it.trail.length > 14) it.trail.shift();

        // Trail line
        if (it.trail.length > 1) {
          ctx.save();
          ctx.beginPath();
          it.trail.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.strokeStyle = it.color;
          ctx.globalAlpha = (1 - p * 0.6) * 0.72;
          ctx.lineWidth = 3.2;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();
        }

        // Glowing packet head
        ctx.save();
        ctx.fillStyle = it.color;
        ctx.shadowColor = it.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(x, y, 6.2, 0, Math.PI * 2);
        ctx.fill();
        if (it.label) {
          ctx.shadowBlur = 0;
          ctx.font = "700 10px -apple-system, Roboto, sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#F8FAFC";
          ctx.fillText(it.label, x, y - 12);
        }
        ctx.restore();
      } else if (it.kind === "wave") {
        const e = 1 - Math.pow(1 - p, 2);
        const r = 18 + e * it.maxR;
        ctx.save();
        ctx.strokeStyle = it.color;
        ctx.globalAlpha = (1 - p) * 0.55;
        ctx.lineWidth = Math.max(1, 3.2 * (1 - p));
        ctx.beginPath();
        ctx.arc(it.x, it.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (it.kind === "particle") {
        it.vy += it.gravity * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.rot += it.vrot * dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);
        ctx.fillStyle = it.color;
        if (it.shape === "rect") {
          ctx.fillRect(-it.size / 2, -it.size / 4, it.size, it.size * 0.55);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, it.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    if (items.length > 0 || flash) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
      lastTs = 0;
      ctx.clearRect(0, 0, width, height);
    }
  }

  root.CFFx = { init, centerOf, emitArc, emitBellWave, emitConfetti, emitShredEmbers, emitScreenFlash };
})(typeof globalThis !== "undefined" ? globalThis : this);
