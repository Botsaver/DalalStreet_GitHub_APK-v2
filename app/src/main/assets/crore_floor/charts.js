/* Dalal Street v4 - Crisp HiDPI Sparklines, Interactive Candlestick Charts & Wealth Race Graph */
(function (root) {
  "use strict";

  function sparklineSVG(history, color, w, h) {
    const W = w || 86;
    const H = h || 30;
    const vals = (history || []).map((x) => (typeof x === "number" ? x : x.close));
    if (vals.length === 0) return "";
    if (vals.length === 1) vals.push(vals[0]);

    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = Math.max(5, max - min);
    const padX = 3;
    const padY = 4;
    const pts = vals.map((v, i) => {
      const x = padX + (i / (vals.length - 1)) * (W - padX * 2);
      const y = H - padY - ((v - min) / span) * (H - padY * 2);
      return [x, y];
    });

    const dLine = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const last = pts[pts.length - 1];
    const dArea = `${dLine} L${last[0].toFixed(1)},${H} L${pts[0][0].toFixed(1)},${H} Z`;
    const gid = "sg_" + color.replace(/[^a-zA-Z0-9]/g, "") + "_" + vals.length + "_" + Math.round(vals[vals.length - 1]);

    return (
      `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="cf-spark" aria-hidden="true">` +
      `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${color}" stop-opacity="0.46"/>` +
      `<stop offset="100%" stop-color="${color}" stop-opacity="0.02"/>` +
      `</linearGradient></defs>` +
      `<path d="${dArea}" fill="url(#${gid})"/>` +
      `<path d="${dLine}" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.6" fill="${color}"/>` +
      `</svg>`
    );
  }

  function setupHiDPI(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(root.devicePixelRatio || 1, 2);
    const w = Math.max(120, Math.floor(rect.width || canvas.width || 300));
    const h = Math.max(80, Math.floor(rect.height || canvas.height || 150));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, w, h };
  }

  function drawCandlestickChart(canvas, history, accentColor, hoverIndex) {
    if (!canvas || !history || history.length === 0) return;
    const { c, w, h } = setupHiDPI(canvas);
    c.clearRect(0, 0, w, h);

    const padL = 36;
    const padR = 10;
    const padT = 16;
    const padB = 20;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    let minP = Infinity;
    let maxP = -Infinity;
    for (const pt of history) {
      minP = Math.min(minP, pt.low, pt.open, pt.close);
      maxP = Math.max(maxP, pt.high, pt.open, pt.close);
    }
    minP = Math.max(0, Math.floor((minP - 10) / 10) * 10);
    maxP = Math.ceil((maxP + 15) / 10) * 10;
    const span = Math.max(20, maxP - minP);

    const yOf = (val) => padT + plotH - ((val - minP) / span) * plotH;

    // Subtle gridlines
    c.strokeStyle = "rgba(212, 175, 55, 0.09)";
    c.fillStyle = "rgba(180, 190, 204, 0.78)";
    c.font = "600 9.5px -apple-system, Roboto, sans-serif";
    c.textAlign = "right";
    c.textBaseline = "middle";
    for (let i = 0; i <= 4; i++) {
      const val = minP + (span * i) / 4;
      const y = yOf(val);
      c.beginPath();
      c.moveTo(padL, y);
      c.lineTo(w - padR, y);
      c.stroke();
      c.fillText("₹" + Math.round(val), padL - 5, y);
    }

    const count = history.length;
    const slotW = plotW / Math.max(1, count);

    // Trend curve line
    c.beginPath();
    history.forEach((pt, i) => {
      const x = padL + slotW * (i + 0.5);
      const y = yOf(pt.close);
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    });
    c.strokeStyle = accentColor + "66";
    c.lineWidth = 1.5;
    c.stroke();

    // Candles
    const bodyW = Math.min(20, Math.max(7, slotW * 0.52));
    c.textAlign = "center";
    c.textBaseline = "top";
    history.forEach((pt, i) => {
      const x = padL + slotW * (i + 0.5);
      const isUp = pt.close >= pt.open;
      const col = pt.frozen ? "#38BDF8" : pt.bankrupt ? "#EF4444" : pt.split ? "#FACC15" : isUp ? "#10B981" : "#EF4444";

      if (hoverIndex === i) {
        c.fillStyle = "rgba(250, 204, 21, 0.08)";
        c.fillRect(x - slotW * 0.46, padT, slotW * 0.92, plotH);
      }

      c.strokeStyle = col;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x, yOf(pt.high));
      c.lineTo(x, yOf(pt.low));
      c.stroke();

      const yTop = yOf(Math.max(pt.open, pt.close));
      const yBot = yOf(Math.min(pt.open, pt.close));
      const bh = Math.max(3, yBot - yTop);
      c.fillStyle = col;
      c.fillRect(x - bodyW / 2, yTop, bodyW, bh);

      if (pt.split || pt.bankrupt || pt.frozen) {
        const tag = pt.split ? "2×" : pt.bankrupt ? "B" : "F";
        c.fillStyle = col;
        c.font = "800 9px -apple-system, Roboto, sans-serif";
        c.fillText(tag, x, Math.max(2, yOf(pt.high) - 12));
      }

      c.fillStyle = hoverIndex === i ? "#FACC15" : "rgba(156, 163, 175, 0.78)";
      c.font = "600 8.5px -apple-system, Roboto, sans-serif";
      c.fillText(i === 0 ? "IPO" : `R${pt.round}`, x, h - padB + 5);
    });

    // Crosshair readout pill if hovering/tapping a candle
    if (typeof hoverIndex === "number" && history[hoverIndex]) {
      const pt = history[hoverIndex];
      const lbl = `${pt.round === 0 ? "IPO" : "R" + pt.round}  O:₹${pt.open}  H:₹${pt.high}  L:₹${pt.low}  C:₹${pt.close}`;
      c.font = "700 9px -apple-system, Roboto, sans-serif";
      c.textAlign = "left";
      c.textBaseline = "top";
      c.fillStyle = "rgba(15, 20, 28, 0.92)";
      const tw = c.measureText(lbl).width + 10;
      c.fillRect(padL + 2, 2, tw, 13);
      c.fillStyle = "#FACC15";
      c.fillText(lbl, padL + 7, 4);
    }
  }

  function bindInteractiveCandlestick(canvas, history, accentColor) {
    if (!canvas || !history || history.length === 0) return;
    let activeIdx = null;
    const render = () => drawCandlestickChart(canvas, history, accentColor, activeIdx);
    const pick = (ev) => {
      const r = canvas.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const plotW = Math.max(1, r.width - 46);
      const rel = (x - 36) / plotW;
      if (rel < 0 || rel > 1) return;
      activeIdx = Math.max(0, Math.min(history.length - 1, Math.floor(rel * history.length)));
      render();
    };
    canvas.onpointermove = (ev) => { if (ev.pointerType === "mouse" || ev.buttons > 0) pick(ev); };
    canvas.onpointerdown = (ev) => pick(ev);
    canvas.onpointerleave = () => { activeIdx = null; render(); };
    render();
  }

  function drawWealthRaceChart(canvas, rankings, formatINR) {
    if (!canvas || !rankings || rankings.length === 0) return;
    const { c, w, h } = setupHiDPI(canvas);
    c.clearRect(0, 0, w, h);

    const padL = 52;
    const padR = 16;
    const padT = 16;
    const padB = 22;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    let maxVal = 1_500_000;
    let maxRounds = 1;
    for (const r of rankings) {
      maxRounds = Math.max(maxRounds, r.nwHistory.length - 1);
      for (const v of r.nwHistory) maxVal = Math.max(maxVal, v);
    }
    maxVal = Math.ceil(maxVal / 1_000_000) * 1_000_000;

    const xOf = (i) => padL + (i / Math.max(1, maxRounds)) * plotW;
    const yOf = (v) => padT + plotH - (Math.max(0, v) / maxVal) * plotH;

    c.strokeStyle = "rgba(212, 175, 55, 0.1)";
    c.fillStyle = "rgba(180, 190, 204, 0.85)";
    c.font = "600 9.5px -apple-system, Roboto, sans-serif";
    c.textAlign = "right";
    c.textBaseline = "middle";
    for (let i = 0; i <= 4; i++) {
      const val = (maxVal * i) / 4;
      const y = yOf(val);
      c.beginPath();
      c.moveTo(padL, y);
      c.lineTo(w - padR, y);
      c.stroke();
      c.fillText(formatINR(val), padL - 6, y);
    }

    if (maxVal >= 10_000_000) {
      const yc = yOf(10_000_000);
      c.save();
      c.setLineDash([4, 4]);
      c.strokeStyle = "rgba(250, 204, 21, 0.72)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(padL, yc);
      c.lineTo(w - padR, yc);
      c.stroke();
      c.restore();
      c.fillStyle = "#FACC15";
      c.textAlign = "left";
      c.fillText("₹1 Cr", padL + 4, yc - 8);
    }

    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillStyle = "rgba(156, 163, 175, 0.8)";
    for (let i = 0; i <= maxRounds; i++) {
      c.fillText(i === 0 ? "Start" : `R${i}`, xOf(i), h - padB + 5);
    }

    const ordered = rankings.slice().reverse();
    for (const r of ordered) {
      c.beginPath();
      r.nwHistory.forEach((v, i) => {
        const x = xOf(i);
        const y = yOf(v);
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      });
      c.strokeStyle = r.color || "#38BDF8";
      c.lineWidth = r.rank === 1 ? 3 : 2;
      c.lineJoin = "round";
      c.lineCap = "round";
      c.stroke();

      const lastX = xOf(r.nwHistory.length - 1);
      const lastY = yOf(r.nwHistory[r.nwHistory.length - 1]);
      c.fillStyle = r.color || "#38BDF8";
      c.beginPath();
      c.arc(lastX, lastY, r.rank === 1 ? 4.5 : 3.2, 0, Math.PI * 2);
      c.fill();
    }
  }

  root.CFCharts = { sparklineSVG, drawCandlestickChart, bindInteractiveCandlestick, drawWealthRaceChart };
})(typeof globalThis !== "undefined" ? globalThis : this);
