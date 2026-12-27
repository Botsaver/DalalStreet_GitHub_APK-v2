/* Dalal Street v4 - 3D Obsidian & Gold Exchange Floor + Sculpted Cards Controller */
(function () {
  "use strict";

  const E = window.CFEngine;
  const B = window.CFBots;
  const V = window.CFAssets;
  const A = window.CFAudio;
  const C = window.CFCharts;
  const FX = window.CFFx;
  const T = window.CFTransport;

  const SOUND_ON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>';
  const SOUND_OFF = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  const SHORT_SECTORS = {
    CHAI: "Cloud Tea",
    TIFN: "Drone Dabba",
    JUGA: "Solar EVs",
    LADO: "Gold FinTech",
    BLNG: "Diamonds",
    ASTR: "Orbit AI",
  };

  // Exact % coordinates locked onto the 6 radial obsidian bays of img/stage.webp (16:9 stage-frame!)
  const SEAT_LAYOUTS = {
    4: [
      { badge: [50, 76.5], stacks: [50, 66.5], edge: "bottom" }, // You (foreground bay)
      { badge: [18, 52.0], stacks: [30, 52.0], edge: "left"   }, // Vikram
      { badge: [50, 33.8], stacks: [50, 39.8], edge: "top"    }, // Meera
      { badge: [82, 52.0], stacks: [70, 52.0], edge: "right"  }, // Kabir
    ],
    6: [
      { badge: [50.0, 76.5], stacks: [50.0, 66.8], edge: "bottom" }, // You (front bay)
      { badge: [20.5, 42.0], stacks: [31.5, 44.5], edge: "left"   }, // Vikram (upper-left bay)
      { badge: [50.0, 34.0], stacks: [50.0, 39.8], edge: "top"    }, // Meera (top-center bay)
      { badge: [15.5, 61.5], stacks: [28.5, 59.5], edge: "left"   }, // Kabir (lower-left bay)
      { badge: [79.5, 42.0], stacks: [68.5, 44.5], edge: "right"  }, // Ananya (upper-right bay)
      { badge: [84.5, 61.5], stacks: [71.5, 59.5], edge: "right"  }, // Rohan (lower-right bay)
    ],
  };

  const transport = new T.LocalBotTransport(E, B);
  let cfg = { playerCount: 6, totalRounds: 10, finalMania: true, coach: true, speed: 1 };
  let career = loadCareer();
  let matchStarted = false;
  let botTimer = null;
  let peekAll = false;
  let chatUnread = 0;
  let tapeUnread = 0;
  let chatToastTimer = null;
  let tapeToastTimer = null;
  let toastTimer = null;
  let floatingBadges = {};
  let animatedBadgeIds = new Set();
  let activeDrawer = null;
  let selectedCardId = null;
  let targetingCardId = null;
  let lastTradeBanner = null;
  let coachDismissed = false;
  let modalMode = null;
  let isHoverCard = false;

  const $ = (id) => document.getElementById(id);

  // Keep #stage-frame mathematically 16:9 centered inside the viewport on every phone/tablet/PC
  function fitStage() {
    const sf = $("stage-frame");
    if (!sf) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const targetRatio = 16 / 9;
    let w, h;
    if (vw / vh >= targetRatio) {
      h = vh;
      w = Math.round(vh * targetRatio);
    } else {
      w = vw;
      h = Math.round(vw / targetRatio);
    }
    sf.style.width = `${w}px`;
    sf.style.height = `${h}px`;
  }

  function loadCareer() {
    const def = { name: "You", matches: 0, wins: 0, bestNW: 0, splits: 0 };
    try {
      if (window.CroreFloorHost && typeof window.CroreFloorHost.loadCareer === "function") {
        const raw = window.CroreFloorHost.loadCareer();
        if (raw) return { ...def, ...JSON.parse(raw) };
      }
      const ls = localStorage.getItem("cf_career");
      if (ls) return { ...def, ...JSON.parse(ls) };
    } catch (_) {}
    return def;
  }

  function saveCareer() {
    try {
      const json = JSON.stringify(career);
      if (window.CroreFloorHost && typeof window.CroreFloorHost.saveCareer === "function") {
        window.CroreFloorHost.saveCareer(json);
      }
      localStorage.setItem("cf_career", json);
    } catch (_) {}
  }

  function careerRank() {
    if (career.bestNW >= 10_000_000) return "Crorepati Legend";
    if (career.wins >= 5 || career.bestNW >= 8_000_000) return "Dalal Shark";
    if (career.wins >= 3 || career.bestNW >= 5_000_000) return "Syndicate Boss";
    if (career.wins >= 1 || career.bestNW >= 2_500_000) return "Junior Broker";
    return "Floor Intern";
  }

  function toast(msg, isError) {
    const el = $("toast-msg");
    el.textContent = msg;
    el.className = "toast-msg" + (isError ? " error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2300);
  }

  function flashTapeToast(text, cls) {
    const el = $("tape-toast");
    if (!el) return;
    el.textContent = text;
    el.className = "tape-toast" + (cls ? " " + cls : "");
    clearTimeout(tapeToastTimer);
    tapeToastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  function pushChat(player, text) {
    const state = transport.getRawState();
    if (!state) return;
    const msg = {
      id: Date.now() + Math.random(),
      playerId: player.id,
      name: player.name,
      avatar: player.avatar || player.name[0],
      color: player.color || "#38BDF8",
      text,
      ts: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
    };
    state.chat.unshift(msg);
    if (state.chat.length > 40) state.chat.length = 40;

    if (activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "CHAT") {
      const inp = $("chat-msg-in");
      const draft = inp ? inp.value : "";
      const hadFocus = inp && document.activeElement === inp;
      renderDrawer();
      const inp2 = $("chat-msg-in");
      if (inp2 && draft) inp2.value = draft;
      if (inp2 && hadFocus) inp2.focus();
    } else {
      chatUnread++;
      updateUnreadBadges();
      const ct = $("chat-toast");
      ct.innerHTML = `<strong>${escapeHtml(player.name)}:</strong> ${escapeHtml(text)}`;
      ct.classList.remove("hidden");
      clearTimeout(chatToastTimer);
      chatToastTimer = setTimeout(() => ct.classList.add("hidden"), 4800);
    }
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function updateUnreadBadges() {
    const cu = $("chat-unread");
    if (chatUnread > 0) { cu.textContent = chatUnread > 9 ? "9+" : chatUnread; cu.classList.remove("hidden"); }
    else cu.classList.add("hidden");

    const tu = $("tape-count");
    if (tapeUnread > 0) { tu.textContent = tapeUnread > 9 ? "9+" : tapeUnread; tu.classList.remove("hidden"); }
    else tu.classList.add("hidden");
  }

  function renderSoundIcon() {
    $("btn-sound").innerHTML = A.isMuted() ? SOUND_OFF : SOUND_ON;
  }

  // Reusable Sculpted Collectible Card HTML builder (Screenshots 330 & 331!)
  function buildSculptedCardHtml(c, opts) {
    const o = opts || {};
    const vis = V.getCardVisual(c);
    const isP = c.kind === "PRICE";
    const isNeg = isP && c.delta < 0;
    const title = isP ? `${c.ticker} ${c.delta >= 0 ? "+" : ""}${c.delta}` : E.ACTION_META[c.action].title.toUpperCase();
    const sealHtml = isP
      ? `<span class="gc-delta-seal${isNeg ? " neg" : ""}">${c.delta >= 0 ? "+" : ""}${c.delta}</span>`
      : "";
    const extraCls = [
      "game-card",
      `frame-${vis.frame}`,
      isNeg ? "is-neg" : "",
      o.selected ? "selected" : "",
      o.extraClass || "",
    ].filter(Boolean).join(" ");
    const style = `--gem:${vis.gem};--rot:${o.rot || 0}deg;--ty:${o.ty || 0}px;` + (o.inlineStyle || "");
    const tag = o.asDiv ? "div" : "button";
    const dataAttr = o.dataAttr || `data-cid="${c.id}"`;

    return (
      `<${tag} class="${extraCls}" ${dataAttr} style="${style}">` +
        `<div class="gc-inner">` +
          `<span class="gc-gem tl"></span><span class="gc-gem tr"></span><span class="gc-gem bl"></span><span class="gc-gem br"></span>` +
          `<div class="gc-head"><span class="gc-title">${escapeHtml(title)}</span></div>` +
          `<div class="gc-art-wrap">` +
            `<img src="${vis.img}" alt="" class="gc-art${vis.isBearTint ? " bear-tint" : ""}" draggable="false" />` +
            (vis.isBearTint ? `<span class="gc-bear-wash"></span>` : "") +
            sealHtml +
          `</div>` +
          `<div class="gc-foot">${escapeHtml(vis.sub)}</div>` +
        `</div>` +
      `</${tag}>`
    );
  }

  // Live 3D Trading Floor visible behind the translucent Lobby card
  function renderPreviewBackdrop() {
    const previewPlayers = [
      { id: "p0", name: career.name || "You", isBot: false, avatar: "Y", color: "#06B6D4" },
      ...B.BOT_ROSTER.slice(0, cfg.playerCount - 1),
    ];
    const tmp = new T.LocalBotTransport(E, B);
    tmp.start({ players: previewPlayers, totalRounds: cfg.totalRounds, finalMania: cfg.finalMania });
    const raw = tmp.getRawState();
    if (raw.players[0]) { raw.players[0].shares.TIFN = 10000; raw.players[0].shares.CHAI = 5000; raw.players[0].shares.JUGA = 5000; raw.players[0].cash = 550000; }
    if (raw.players[1]) { raw.players[1].shares.JUGA = 30000; raw.players[1].shares.TIFN = 5000; raw.players[1].cash = 625000; }
    if (raw.players[2]) { raw.players[2].shares.BLNG = 15000; raw.players[2].shares.ASTR = 15000; raw.players[2].cash = 840000; }
    if (raw.players[3]) { raw.players[3].shares.CHAI = 15000; raw.players[3].shares.LADO = 5000; raw.players[3].cash = 715000; }
    if (raw.players[4]) { raw.players[4].shares.LADO = 15000; raw.players[4].cash = 925000; raw.shorts.push({ playerId: "p4", ticker: "BLNG", stake: 200000 }); }
    if (raw.players[5]) { raw.players[5].shares.TIFN = 15000; raw.players[5].shares.BLNG = 5000; raw.players[5].cash = 575000; }
    const view = tmp.getView("p0");
    renderTopBar(view);
    renderMarketStrip(view);
    renderTickerRibbon(view);
    renderTable(view);
    renderHand(view);
  }

  // ====== LOBBY & START ======
  function renderLobby() {
    $("input-name").value = career.name || "You";
    $("career-strip").innerHTML =
      `<span>Rank: <strong>${escapeHtml(careerRank())}</strong></span>` +
      `<span>Wins: <strong>${career.wins}/${career.matches}</strong></span>` +
      `<span>Best: <strong>${career.bestNW > 0 ? E.formatINR(career.bestNW) : "—"}</strong></span>`;

    document.querySelectorAll("[data-players]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.players) === cfg.playerCount);
    });
    document.querySelectorAll("[data-rounds]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.rounds) === cfg.totalRounds);
    });
    $("opt-mania").classList.toggle("active", cfg.finalMania);
    $("opt-mania").textContent = `1.5× Final Mania: ${cfg.finalMania ? "ON" : "OFF"}`;
    $("opt-coach").classList.toggle("active", cfg.coach);
    $("opt-coach").textContent = `Round-1 Coach: ${cfg.coach ? "ON" : "OFF"}`;
    if (!matchStarted) renderPreviewBackdrop();
  }

  function startNewMatch() {
    A.unlock();
    clearTimeout(botTimer);
    botTimer = null;
    const rawName = ($("input-name").value || "You").trim().slice(0, 14) || "You";
    career.name = rawName;
    saveCareer();

    const players = [
      { id: "p0", name: rawName, isBot: false, avatar: rawName[0].toUpperCase(), color: "#06B6D4" },
      ...B.BOT_ROSTER.slice(0, cfg.playerCount - 1),
    ];

    selectedCardId = null;
    targetingCardId = null;
    activeDrawer = null;
    modalMode = null;
    floatingBadges = {};
    animatedBadgeIds.clear();
    chatUnread = 0;
    tapeUnread = 0;
    lastTradeBanner = null;
    coachDismissed = !cfg.coach;

    closeDrawer();
    closeModal(true);
    hideCardHelper();
    hideTargetBar();
    $("modal-lobby").classList.add("hidden");
    matchStarted = true;

    const events = transport.start({
      players,
      totalRounds: cfg.totalRounds,
      finalMania: cfg.finalMania,
    });
    renderAll();
    handleEvents(events);
  }

  // ====== RENDER ENGINE ======
  function getView() {
    if (!matchStarted) return null;
    return transport.getView("p0", { peekAll });
  }

  function renderAll() {
    const view = getView();
    if (!view) return;
    renderTopBar(view);
    renderMarketStrip(view);
    renderTickerRibbon(view);
    renderTable(view);
    renderHand(view);
    renderActionButtons(view);
    renderCoach(view);
    updateUnreadBadges();
    if (activeDrawer) renderDrawer();
  }

  function renderTopBar(view) {
    if (!view) return;
    const brandPill = document.querySelector(".pill-brand");
    const turnNum = Math.min(E.TURNS_PER_ROUND, view.turnIndex + 1);
    const isFinalTurn = view.phase === E.PHASE.TRADING && turnNum === E.TURNS_PER_ROUND;
    $("brand-mode").textContent = `${view.players.length}P`;
    let txt = `RND ${view.round}/${view.totalRounds} · TURN ${turnNum}/3`;
    if (view.isFinalRound) txt += " · 1.5×";
    if (view.phase === E.PHASE.VETO) txt = `RND ${view.round} · BOARDROOM VETO`;
    if (view.phase === E.PHASE.SETTLED) txt = `RND ${view.round} · CLOSED`;
    $("round-text").textContent = txt;

    if (brandPill) {
      brandPill.classList.toggle("final-call", isFinalTurn && !view.isFinalRound);
      brandPill.classList.toggle("final-mania", view.isFinalRound);
    }

    const tc = $("turn-chain");
    tc.innerHTML = view.turnOrder
      .map((pid, idx) => {
        const p = view.players.find((x) => x.id === pid);
        const cur = pid === view.activeActorId ? " current" : "";
        const you = pid === "p0" ? " you" : "";
        const arrow = idx < view.turnOrder.length - 1 ? "<span>→</span>" : "";
        return `<span class="tc-node${cur}${you}">${escapeHtml(p.name.slice(0, 3).toUpperCase())}</span>${arrow}`;
      })
      .join("");

    $("btn-speed").textContent = `${cfg.speed}×`;
    $("btn-speed").classList.toggle("active", cfg.speed === 2);
    renderSoundIcon();
    $("btn-chat").classList.toggle("active", Boolean(activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "CHAT"));
    $("btn-tape").classList.toggle("active", Boolean(activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "TAPE"));
  }

  function renderMarketStrip(view) {
    const strip = $("market-strip");
    strip.innerHTML = E.COMPANIES.map((co) => {
      const price = view.prices[co.ticker];
      const pool = view.pools[co.ticker];
      const cap = view.poolCaps[co.ticker];
      const poolPct = Math.max(0, Math.min(100, (pool / Math.max(1, cap)) * 100));
      const isFrozen = view.frozen.includes(co.ticker);
      const isSel = Boolean(activeDrawer && activeDrawer.kind === "TRADE" && activeDrawer.ticker === co.ticker);
      const intel = view.myIntel[co.ticker] || 0;
      const myShort = view.shorts.some((s) => s.ticker === co.ticker && s.playerId === "p0");

      let botPill = `<span class="m-status-pill">HOLD</span>`;
      if (isFrozen) {
        botPill = `<span class="m-status-pill frozen">FROZEN</span>`;
      } else if (view.news && view.news.ticker === co.ticker && view.news.type === "DIV") {
        botPill = `<span class="m-status-pill div">DIV ₹5${intel !== 0 ? ` · ${intel > 0 ? "+" : ""}${intel}` : ""}</span>`;
      } else if (view.news && view.news.ticker === co.ticker && view.news.type === "DELTA") {
        const cls = intel >= 0 ? "pos" : "neg";
        botPill = `<span class="m-status-pill ${cls}">NEWS ${view.news.value > 0 ? "+" : ""}${view.news.value} · INTEL ${intel > 0 ? "+" : ""}${intel}</span>`;
      } else if (intel !== 0) {
        botPill = `<span class="m-status-pill ${intel > 0 ? "pos" : "neg"}">INTEL ${intel > 0 ? "+" : ""}${intel}</span>`;
      }

      const shortBadge = myShort ? `<span class="tiny-tag news-neg">SHORT</span>` : "";
      const acts = (view.roundActivity[co.ticker] || []).slice(-4);
      const dots = acts.map((a) => `<span class="act-dot ${a.side === "BUY" ? "buy" : "sell"}"></span>`).join("");

      const spark = C.sparklineSVG(view.history[co.ticker], isFrozen ? "#38BDF8" : co.color, 72, 24);
      const tint = V.hexToRgba(co.color, 0.16);
      const soft = V.hexToRgba(co.color, 0.56);
      const glow = V.hexToRgba(co.color, 0.36);

      return (
        `<button class="m-tile${isSel ? " selected" : ""}${isFrozen ? " is-frozen" : ""}" data-ticker="${co.ticker}" id="mtile-${co.ticker}" style="--accent:${co.color};--accent-tint:${tint};--accent-soft:${soft};--accent-glow:${glow}">` +
          `<div class="m-top">` +
            `<span class="m-ticker-wrap"><span class="m-ticker">${co.ticker}</span><span class="m-sector">· ${SHORT_SECTORS[co.ticker]}</span></span>` +
            `<span class="m-badges">${shortBadge}</span>` +
          `</div>` +
          `<div class="m-mid">` +
            `<span class="m-price tabular">₹${price}</span>` +
            spark +
          `</div>` +
          `<div class="m-pool-row">` +
            `<span class="m-pool-track"><span class="m-pool-fill" style="width:${poolPct}%"></span></span>` +
            `<span class="m-pool-txt">${E.formatQty(pool)}/${E.formatQty(cap)}</span>` +
          `</div>` +
          `<div class="m-bot-row">${botPill}<span class="m-activity">${dots}</span></div>` +
        `</button>`
      );
    }).join("");

    strip.querySelectorAll(".m-tile").forEach((el) => {
      el.addEventListener("click", () => {
        if (!matchStarted) return;
        A.play.tick();
        openTradeDrawer(el.dataset.ticker);
      });
    });
  }

  function renderTickerRibbon(view) {
    if (view.news) {
      $("ticker-news").innerHTML = `<span class="lbl">${view.isFinalRound ? "FINAL 1.5×" : "BREAKING"}:</span>${escapeHtml(view.news.headline)}`;
    }
    const lastEl = $("ticker-last");
    const sepEl = $("ticker-last-sep");
    if (lastTradeBanner && lastTradeBanner.text) {
      lastEl.textContent = lastTradeBanner.text;
      lastEl.className = "ticker-last " + (lastTradeBanner.cls || "");
      sepEl.classList.remove("hidden");
    } else {
      lastEl.textContent = "";
      sepEl.classList.add("hidden");
    }
    const idxSum = E.COMPANIES.reduce((s, c) => s + view.prices[c.ticker], 0);
    const baseSum = E.COMPANIES.reduce((s, c) => s + c.ipo, 0);
    const idxPct = (((idxSum - baseSum) / baseSum) * 100).toFixed(1);
    $("ticker-index").innerHTML = `INDEX <strong>₹${idxSum}</strong> <span style="color:${idxSum >= baseSum ? "#34D399" : "#F87171"}">${idxSum >= baseSum ? "▲" : "▼"}${idxPct}%</span>`;
  }

  function renderTable(view) {
    const layout = SEAT_LAYOUTS[view.players.length] || SEAT_LAYOUTS[6];

    // Central Brass Bell pill readout
    const activeP = view.players.find((p) => p.id === view.activeActorId);
    if (view.phase === E.PHASE.TRADING && activeP) {
      $("bell-stamp").textContent = activeP.id === "p0" ? "YOUR TURN" : `${activeP.name.toUpperCase()}...`;
    } else if (view.phase === E.PHASE.VETO) {
      $("bell-stamp").textContent = "VETO WINDOW";
    } else if (view.phase === E.PHASE.SETTLED) {
      $("bell-stamp").textContent = "CLOSED";
    }

    const seatsLayer = $("seats-layer");
    const stacksLayer = $("stacks-layer");
    const cardSvg = V.iconMarkup("card");

    let seatsHtml = "";
    let stacksHtmlAll = "";

    view.players.forEach((p, i) => {
      const pos = layout[i] || layout[0];
      const isYou = p.id === "p0";
      const isAct = p.id === view.activeActorId && view.phase === E.PHASE.TRADING;
      const gainPct = Math.round(((p.netWorth - E.START_CASH) / E.START_CASH) * 100);
      const floatMsg = floatingBadges[p.id];
      let animCls = "";
      if (floatMsg && !animatedBadgeIds.has(floatMsg.id)) {
        animatedBadgeIds.add(floatMsg.id);
        animCls = " animate-in";
      }

      // 3D Ceramic-and-Foil Share Plaque Stacks + 24k Gold ₹ Bullion Cash Bars + SHORT Chips!
      const plaques = E.COMPANIES.filter((co) => p.shares[co.ticker] > 0)
        .map((co) => {
          const qty = p.shares[co.ticker];
          const ctrl = view.controllers[co.ticker];
          const rank = ctrl && ctrl.playerId === p.id ? ctrl.rank : null;
          return (
            `<button class="plaque-btn" data-ticker="${co.ticker}" title="${escapeHtml(p.name)} owns ${E.formatQty(qty)} ${co.ticker}${rank ? " (" + rank + ")" : ""}">` +
              V.sharePlaqueSVG(co.ticker, qty, co.color, rank) +
            `</button>`
          );
        })
        .join("");

      const bullion = V.bullionSVG(p.cash);
      const myShorts = view.shorts.filter((s) => s.playerId === p.id);
      const shortsHtml = myShorts
        .map((s) => `<span class="short-chip">SHORT ${s.ticker}</span>`)
        .join("");

      const bayOrder = isYou ? `${bullion}${plaques}${shortsHtml}` : `${plaques}${shortsHtml}${bullion}`;
      stacksHtmlAll +=
        `<div class="seat-stacks${isYou ? " is-you-bay" : ""}" id="stacks-${p.id}" style="left:${pos.stacks[0]}%;top:${pos.stacks[1]}%;">` +
          bayOrder +
        `</div>`;

      const edgeCls = pos.edge === "top" ? " is-top" : pos.edge === "bottom" ? " is-bottom" : "";
      seatsHtml +=
        `<div class="seat-group${edgeCls}" id="seat-${p.id}" style="left:${pos.badge[0]}%;top:${pos.badge[1]}%;">` +
          `<button class="seat-badge${isYou ? " is-you" : ""}${isAct ? " is-active" : ""}" data-pid="${p.id}">` +
            (floatMsg ? `<span class="seat-float-msg ${floatMsg.cls}${animCls}" id="fmsg-${floatMsg.id}">${escapeHtml(floatMsg.text)}</span>` : "") +
            `<span class="seat-avatar">${V.avatarSVG(p.id, p.name, p.color)}</span>` +
            `<span class="seat-meta">` +
              `<span class="seat-name-row">` +
                `<span>${escapeHtml(p.name.toUpperCase())}</span>` +
                `<span class="seat-rank">#${p.rank}</span>` +
                `<span class="seat-cards">${cardSvg}${p.cardCount}</span>` +
              `</span>` +
              `<span class="seat-money tabular">` +
                `${E.formatINR(p.cash)} · <span class="nw">NET ${E.formatINR(p.netWorth)}</span>` +
                (isYou ? ` <span style="color:${gainPct >= 0 ? "#34D399" : "#F87171"}">(${gainPct >= 0 ? "+" : ""}${gainPct}%)</span>` : "") +
              `</span>` +
            `</span>` +
          `</button>` +
        `</div>`;
    });

    seatsLayer.innerHTML = seatsHtml;
    stacksLayer.innerHTML = stacksHtmlAll;

    seatsLayer.querySelectorAll(".seat-badge").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!matchStarted) return;
        A.play.tick();
        openDossierDrawer(btn.dataset.pid);
      });
    });

    stacksLayer.querySelectorAll(".plaque-btn").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (!matchStarted) return;
        A.play.tick();
        openTradeDrawer(btn.dataset.ticker);
      });
    });
  }

  function renderHand(view) {
    const me = view.players.find((p) => p.id === "p0");
    const fan = $("hand-fan");
    fan.classList.toggle("my-turn", view.phase === E.PHASE.TRADING && view.activeActorId === "p0");
    if (!me || !me.hand) {
      fan.innerHTML = "";
      return;
    }

    const n = me.hand.length;
    const mid = (n - 1) / 2;

    fan.innerHTML = me.hand
      .map((c, idx) => {
        const offset = idx - mid;
        return buildSculptedCardHtml(c, {
          rot: (offset * 3.4).toFixed(1),
          ty: (Math.abs(offset) * 3.0).toFixed(1),
          selected: selectedCardId === c.id,
        });
      })
      .join("");

    fan.querySelectorAll(".game-card").forEach((btn) => {
      const cid = btn.dataset.cid;
      btn.addEventListener("pointerenter", (ev) => {
        if (!matchStarted || ev.pointerType !== "mouse") return;
        isHoverCard = true;
        selectedCardId = cid;
        btn.classList.add("selected");
        A.play.cardHover();
        showCardHelper(cid, btn);
      });
      btn.addEventListener("pointermove", (ev) => {
        if (ev.pointerType !== "mouse") return;
        const r = btn.getBoundingClientRect();
        const px = (ev.clientX - r.left) / r.width - 0.5;
        const py = (ev.clientY - r.top) / r.height - 0.5;
        btn.style.setProperty("--ry", `${(px * 18).toFixed(1)}deg`);
        btn.style.setProperty("--rx", `${(-py * 14).toFixed(1)}deg`);
      });
      btn.addEventListener("pointerleave", (ev) => {
        btn.style.setProperty("--rx", "0deg");
        btn.style.setProperty("--ry", "0deg");
        if (ev.pointerType === "mouse" && isHoverCard && !targetingCardId) {
          setTimeout(() => {
            if (!$("card-helper").matches(":hover") && !$("hand-fan").matches(":hover")) {
              isHoverCard = false;
              btn.classList.remove("selected");
              if (selectedCardId === cid) {
                selectedCardId = null;
                hideCardHelper();
              }
            }
          }, 120);
        }
      });
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (!matchStarted) return;
        isHoverCard = false;
        A.play.tick();
        if (selectedCardId === cid && !$("card-helper").classList.contains("hidden")) {
          selectedCardId = null;
          hideCardHelper();
          renderHand(getView());
        } else {
          selectedCardId = cid;
          renderHand(getView());
          const freshBtn = fan.querySelector(`[data-cid="${cid}"]`);
          if (freshBtn) showCardHelper(cid, freshBtn);
        }
      });
    });
  }

  function showCardHelper(cardId, cardEl) {
    const view = getView();
    if (!view) return;
    const me = view.players.find((p) => p.id === "p0");
    const card = me && me.hand ? me.hand.find((c) => c.id === cardId) : null;
    if (!card) return;

    const currentPrice = card.kind === "PRICE" ? view.prices[card.ticker] : null;
    const helper = E.getCardHelper(card, currentPrice, view.isFinalRound);
    if (!helper) return;

    const box = $("card-helper");
    $("ch-title").textContent = helper.title;
    $("ch-badge").textContent = helper.badge;
    $("ch-badge").style.color = helper.accent;
    $("ch-badge").style.background = V.hexToRgba(helper.accent, 0.22);
    $("ch-summary").textContent = helper.summary;
    $("ch-tip").textContent = helper.tip;

    const cta = $("ch-cta");
    const myTurn = view.phase === E.PHASE.TRADING && view.activeActorId === "p0";
    if (helper.cta) {
      cta.textContent = helper.cta;
      cta.classList.remove("hidden");
      cta.disabled = !myTurn && helper.needsTarget !== "QUICK_TRADE";
      cta.onclick = () => {
        A.play.tick();
        hideCardHelper();
        if (helper.needsTarget === "QUICK_TRADE") {
          openTradeDrawer(helper.targetTicker);
        } else {
          if (!myTurn) { toast("Wait for your turn to play Action cards.", true); return; }
          openTargetBar(card);
        }
      };
    } else {
      cta.classList.add("hidden");
    }

    box.classList.remove("hidden");
    const cr = cardEl.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const left = Math.max(10, Math.min(window.innerWidth - br.width - 10, cr.left + cr.width / 2 - br.width / 2));
    const top = Math.max(40, cr.top - br.height - 12);
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;

    const arrowX = Math.max(18, Math.min(br.width - 28, cr.left + cr.width / 2 - left - 5));
    $("ch-arrow").style.left = `${arrowX}px`;

    document.querySelectorAll(".m-tile.card-focus").forEach((el) => el.classList.remove("card-focus"));
    if (card.kind === "PRICE") {
      const tile = $("mtile-" + card.ticker);
      if (tile) tile.classList.add("card-focus");
    }
  }

  function hideCardHelper() {
    $("card-helper").classList.add("hidden");
    document.querySelectorAll(".m-tile.card-focus").forEach((el) => el.classList.remove("card-focus"));
  }

  function openTargetBar(card) {
    const view = getView();
    const me = view.players.find((p) => p.id === "p0");
    if (!view || !me) return;
    targetingCardId = card.id;
    const bar = $("target-bar");

    if (card.action === "INSIDER_AUDIT") {
      const rivals = view.players.filter((p) => p.id !== "p0");
      bar.innerHTML =
        `<span class="tb-lbl">AUDIT WHO?</span>` +
        rivals.map((r) => `<button class="tb-btn" data-pid="${r.id}">${escapeHtml(r.name)} (#${r.rank})</button>`).join("") +
        `<button class="tb-cancel">Cancel</button>`;
      bar.querySelectorAll("[data-pid]").forEach((btn) => {
        btn.onclick = () => {
          const pid = btn.dataset.pid;
          hideTargetBar();
          submitHumanAction({ type: "PLAY_CARD", cardId: card.id, targetPlayerId: pid });
        };
      });
    } else {
      const lbl = card.action === "CIRCUIT_FREEZE"
        ? "FREEZE WHICH STOCK?"
        : card.action === "BEAR_SHORT"
          ? "SHORT WHICH STOCK? (₹2L)"
          : "RIGHTS ISSUE (50% OFF):";
      bar.innerHTML =
        `<span class="tb-lbl">${lbl}</span>` +
        E.COMPANIES.map((co) => {
          const t = co.ticker;
          let dis = false;
          let extra = "";
          if (card.action === "CIRCUIT_FREEZE") {
            dis = view.frozen.includes(t);
            if (dis) extra = " (Locked)";
          } else if (card.action === "BEAR_SHORT") {
            dis = me.cash < E.SHORT_STAKE;
            extra = ` ₹${view.prices[t]}`;
          } else if (card.action === "PROMOTER_RIGHTS") {
            const half = Math.max(5, E.roundTo5(view.prices[t] * 0.5));
            dis = me.shares[t] < 1000 || view.pools[t] < 500 || me.cash < half * 500;
            extra = ` @₹${half}`;
          }
          return `<button class="tb-btn" data-ticker="${t}"${dis ? " disabled" : ""}>${t}${extra}</button>`;
        }).join("") +
        `<button class="tb-cancel">Cancel</button>`;
      bar.querySelectorAll("[data-ticker]").forEach((btn) => {
        btn.onclick = () => {
          const t = btn.dataset.ticker;
          hideTargetBar();
          submitHumanAction({ type: "PLAY_CARD", cardId: card.id, ticker: t });
        };
      });
    }

    bar.querySelector(".tb-cancel").onclick = () => { A.play.tick(); hideTargetBar(); };
    bar.classList.remove("hidden");
  }

  function hideTargetBar() {
    targetingCardId = null;
    $("target-bar").classList.add("hidden");
  }

  function renderActionButtons(view) {
    const myTurn = view.phase === E.PHASE.TRADING && view.activeActorId === "p0";
    $("btn-pass").disabled = !myTurn;
    $("btn-trade").disabled = !myTurn;
  }

  function renderCoach(view) {
    const pill = $("coach-pill");
    if (coachDismissed || view.round !== 1 || view.phase !== E.PHASE.TRADING) {
      pill.classList.add("hidden");
      return;
    }
    const bestEntry = E.COMPANIES.map((c) => ({ t: c.ticker, v: view.myIntel[c.ticker] }))
      .sort((a, b) => b.v - a.v)[0];
    if (view.turnIndex === 0) {
      $("coach-text").textContent = bestEntry && bestEntry.v > 0
        ? `Tip: Your cards show +${bestEntry.v} on ${bestEntry.t}. Tap its LED screen to buy!`
        : `Tip: Tap any sculpted card below for its Helper Guide.`;
    } else if (view.turnIndex === 1) {
      $("coach-text").textContent = `Tip: Watch TAPE & open stacks — rivals reveal cards by buying!`;
    } else {
      $("coach-text").textContent = `FINAL CALL: Last turn before Closing Bell reveals all cards.`;
    }
    pill.classList.remove("hidden");
  }

  // ====== SINGLE-SLOT RIGHT DRAWERS ======
  function openTradeDrawer(ticker) {
    const view = getView();
    if (!view) return;
    hideCardHelper();
    const prevQty = activeDrawer && activeDrawer.kind === "TRADE" ? activeDrawer.qty : 5000;
    activeDrawer = { kind: "TRADE", ticker: ticker || "CHAI", side: "BUY", qty: prevQty };
    renderDrawer();
    $("right-drawer").classList.add("full-height");
    $("right-drawer").classList.remove("hidden");
    $("stage-frame").classList.add("drawer-shifted");
    renderTopBar(view);
    renderMarketStrip(view);
  }

  function openChatDrawer(tab) {
    if (!matchStarted) return;
    hideCardHelper();
    activeDrawer = { kind: "CHAT", tab: tab || "CHAT" };
    if (activeDrawer.tab === "CHAT") chatUnread = 0;
    if (activeDrawer.tab === "TAPE") tapeUnread = 0;
    $("chat-toast").classList.add("hidden");
    updateUnreadBadges();
    renderDrawer();
    $("right-drawer").classList.remove("full-height");
    $("right-drawer").classList.remove("hidden");
    $("stage-frame").classList.add("drawer-shifted");
    renderTopBar(getView());
  }

  function openDossierDrawer(playerId) {
    if (!matchStarted) return;
    hideCardHelper();
    activeDrawer = { kind: "DOSSIER", playerId };
    renderDrawer();
    $("right-drawer").classList.remove("full-height");
    $("right-drawer").classList.remove("hidden");
    $("stage-frame").classList.add("drawer-shifted");
  }

  function closeDrawer() {
    activeDrawer = null;
    $("right-drawer").classList.add("hidden");
    $("stage-frame").classList.remove("drawer-shifted");
    const v = getView();
    if (v) {
      renderTopBar(v);
      renderMarketStrip(v);
    }
  }

  function renderDrawer() {
    const view = getView();
    if (!view || !activeDrawer) return;
    const head = $("drawer-head");
    const body = $("drawer-body");
    const foot = $("drawer-foot");
    foot.innerHTML = "";

    if (activeDrawer.kind === "TRADE") {
      const t = activeDrawer.ticker;
      const co = E.COMPANY_MAP[t];
      const price = view.prices[t];
      const me = view.players.find((p) => p.id === "p0");
      const myShares = me.shares[t];
      const poolLeft = view.pools[t];
      const thr = view.thresholds[t];
      const intel = view.myIntel[t] || 0;
      const isFrozen = view.frozen.includes(t);
      const myTurn = view.phase === E.PHASE.TRADING && view.activeActorId === "p0";

      const maxBuy = Math.min(Math.floor(me.cash / (price * 500)) * 500, Math.floor(poolLeft / 500) * 500);
      const maxSell = myShares;
      const maxAllowed = activeDrawer.side === "BUY" ? maxBuy : maxSell;
      let effQty = activeDrawer.qty === "MAX" ? maxAllowed : Math.min(activeDrawer.qty, maxAllowed);
      if (activeDrawer.side === "BUY" && effQty % 500 !== 0) effQty = Math.floor(effQty / 500) * 500;

      head.innerHTML =
        `<div style="min-width:0">` +
          `<div style="font-size:13px;font-weight:900;display:flex;align-items:center;gap:6px;color:#FEF08A;">` +
            `<span style="width:9px;height:9px;border-radius:50%;background:${co.color};box-shadow:0 0 8px ${co.color}"></span>` +
            `${co.ticker} · ${escapeHtml(co.name)}` +
          `</div>` +
          `<div style="font-size:9.5px;color:var(--muted);">${escapeHtml(co.sector)}</div>` +
        `</div>` +
        `<button class="drawer-close" id="d-close">×</button>`;

      const segs = view.players
        .filter((p) => p.shares[t] > 0)
        .map((p) => ({ name: p.name, color: p.color, qty: p.shares[t], pct: (p.shares[t] / thr.cap) * 100 }));
      const ctrl = view.controllers[t];
      let targetHint = "";
      if (ctrl && ctrl.playerId === "p0") {
        targetHint = ctrl.rank === "CHAIRMAN"
          ? "You hold Chairman Veto (50%)."
          : `${E.formatQty(Math.max(0, thr.chairman - myShares))} more for Chairman Veto.`;
      } else if (myShares < thr.director) {
        targetHint = `${E.formatQty(thr.director - myShares)} more for Director Veto (25%).`;
      } else {
        targetHint = `${E.formatQty(Math.max(0, thr.chairman - myShares))} more for Chairman Veto (50%).`;
      }

      const orderTotal = effQty * price;
      const cashAfter = activeDrawer.side === "BUY" ? me.cash - orderTotal : me.cash + orderTotal;
      const canExec = myTurn && effQty > 0 && (activeDrawer.side === "BUY" ? me.cash >= orderTotal && poolLeft >= effQty : myShares >= effQty);

      body.innerHTML =
        `<div class="co-switcher">` +
          E.COMPANIES.map((c) => `<button class="co-sw-btn${c.ticker === t ? " active" : ""}" data-sw="${c.ticker}" style="--c:${c.color};--c-soft:${V.hexToRgba(c.color, 0.24)}">${c.ticker}</button>`).join("") +
        `</div>` +
        `<div class="co-desc">${escapeHtml(co.desc)}</div>` +
        `<div class="co-pills">` +
          `<span class="tiny-tag" style="background:rgba(255,255,255,0.08);color:#E2E8F0">${co.risk}</span>` +
          (isFrozen ? `<span class="tiny-tag frozen">FROZEN AT BELL</span>` : "") +
          (intel !== 0 ? `<span class="m-status-pill ${intel > 0 ? "pos" : "neg"}">YOUR INTEL: ${intel > 0 ? "+" : ""}${intel}</span>` : "") +
        `</div>` +
        `<div class="co-price-row">` +
          `<span class="co-big-price tabular">₹${price}</span>` +
          `<span style="font-size:10.5px;color:var(--muted)">You own <strong style="color:#fff">${E.formatQty(myShares)}</strong></span>` +
        `</div>` +
        `<div class="chart-box" title="Tap or drag to inspect candle OHLC"><canvas id="candle-canvas"></canvas></div>` +
        `<div>` +
          `<div style="display:flex;justify-content:space-between;font-size:9.5px;color:#D4AF37;margin-bottom:4px;font-weight:800;">` +
            `<span>OWNERSHIP (${E.formatQty(thr.cap)} POOL)</span>` +
            `<span>${E.formatQty(poolLeft)} left</span>` +
          `</div>` +
          `<div class="own-bar">` +
            segs.map((s) => `<div class="own-seg" style="width:${s.pct}%;background:${s.color}" title="${escapeHtml(s.name)}: ${E.formatQty(s.qty)}"></div>`).join("") +
          `</div>` +
          `<div class="own-legend" style="margin-top:5px;">` +
            segs.map((s) => `<span class="own-item"><span class="own-swatch" style="background:${s.color}"></span>${escapeHtml(s.name)} ${E.formatQty(s.qty)}</span>`).join("") +
            `<span class="own-item">Bank ${E.formatQty(poolLeft)}</span>` +
          `</div>` +
          `<div style="font-size:9.5px;color:#F6D365;margin-top:4px;">${targetHint}</div>` +
        `</div>` +
        `<div class="side-toggle">` +
          `<button class="side-btn buy${activeDrawer.side === "BUY" ? " active" : ""}" data-side="BUY">BUY</button>` +
          `<button class="side-btn sell${activeDrawer.side === "SELL" ? " active" : ""}" data-side="SELL">SELL</button>` +
        `</div>` +
        `<div class="lot-grid">` +
          [1000, 2500, 5000, "MAX"].map((l) => `<button class="lot-btn${activeDrawer.qty === l ? " active" : ""}" data-lot="${l}">${l === "MAX" ? "MAX" : E.formatQty(l)}</button>`).join("") +
        `</div>` +
        `<div class="order-summary">` +
          `<div class="os-row"><span>${activeDrawer.side} LOT</span><strong>${E.formatQty(effQty)} ${t}</strong></div>` +
          `<div class="os-row"><span>ORDER TOTAL</span><strong>${E.formatINR(orderTotal)}</strong></div>` +
          `<div class="os-row"><span>CASH AFTER</span><strong>${E.formatINR(cashAfter)} (from ${E.formatINR(me.cash)})</strong></div>` +
        `</div>`;

      foot.innerHTML =
        `<button class="btn-confirm${activeDrawer.side === "SELL" ? " sell" : ""}" id="btn-confirm-order"${canExec ? "" : " disabled"}>` +
          (!myTurn ? "WAITING FOR YOUR TURN" : effQty <= 0 ? (activeDrawer.side === "BUY" ? "INSUFFICIENT CASH / POOL" : "NO SHARES TO SELL") : `CONFIRM ${activeDrawer.side} ${E.formatQty(effQty)} ${t}`) +
        `</button>`;

      $("d-close").onclick = closeDrawer;
      body.querySelectorAll("[data-sw]").forEach((btn) => {
        btn.onclick = () => { A.play.tick(); activeDrawer.ticker = btn.dataset.sw; renderDrawer(); renderMarketStrip(getView()); };
      });
      body.querySelectorAll("[data-side]").forEach((btn) => {
        btn.onclick = () => { A.play.tick(); activeDrawer.side = btn.dataset.side; renderDrawer(); };
      });
      body.querySelectorAll("[data-lot]").forEach((btn) => {
        btn.onclick = () => {
          A.play.tick();
          activeDrawer.qty = btn.dataset.lot === "MAX" ? "MAX" : Number(btn.dataset.lot);
          renderDrawer();
        };
      });
      $("btn-confirm-order").onclick = () => {
        if (!canExec) return;
        const side = activeDrawer.side;
        closeDrawer();
        submitHumanAction({ type: side, ticker: t, qty: effQty });
      };

      const cv = $("candle-canvas");
      if (cv) {
        requestAnimationFrame(() => C.bindInteractiveCandlestick(cv, view.history[t], co.color));
      }
    } else if (activeDrawer.kind === "CHAT") {
      const state = transport.getRawState();
      const tab = activeDrawer.tab;

      head.innerHTML =
        `<div class="drawer-tabs">` +
          `<button class="dtab${tab === "CHAT" ? " active" : ""}" data-tab="CHAT">TABLE CHAT</button>` +
          `<button class="dtab${tab === "TAPE" ? " active" : ""}" data-tab="TAPE">FLOOR TAPE</button>` +
        `</div>` +
        `<button class="drawer-close" id="d-close">×</button>`;
      $("d-close").onclick = closeDrawer;
      head.querySelectorAll("[data-tab]").forEach((b) => {
        b.onclick = () => {
          A.play.tick();
          activeDrawer.tab = b.dataset.tab;
          if (activeDrawer.tab === "CHAT") chatUnread = 0;
          if (activeDrawer.tab === "TAPE") tapeUnread = 0;
          updateUnreadBadges();
          renderDrawer();
          renderTopBar(getView());
        };
      });

      if (tab === "CHAT") {
        const msgs = state.chat || [];
        body.innerHTML = msgs.length === 0
          ? `<div style="font-size:11px;color:var(--dim);text-align:center;margin-top:20px;">Say hello or bluff the trading pit!</div>`
          : `<div class="chat-list">` +
              msgs.map((m) =>
                `<div class="chat-row">` +
                  `<span class="chat-row-av">${V.avatarSVG(m.playerId, m.name, m.color)}</span>` +
                  `<div>` +
                    `<div class="chat-row-head"><span>${escapeHtml(m.name)}</span><span class="chat-row-ts">${m.ts}</span></div>` +
                    `<div class="chat-row-text">${escapeHtml(m.text)}</div>` +
                  `</div>` +
                `</div>`
              ).join("") +
            `</div>`;

        foot.innerHTML =
          `<div class="quick-chat">` +
            ["Bullish 🚀", "Bluff! 🤨", "Audit Me", "Good Game"].map((q) => `<button class="qc-btn" data-qc="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("") +
          `</div>` +
          `<div class="chat-input-bar">` +
            `<input id="chat-msg-in" class="chat-input" placeholder="Message table..." maxlength="80" />` +
            `<button id="chat-send-btn" class="chat-send">Send</button>` +
          `</div>`;

        const sendText = (text) => {
          const clean = (text || "").trim();
          if (!clean) return;
          const me = view.players.find((p) => p.id === "p0");
          pushChat(me, clean);
          A.play.tick();
          const bots = view.players.filter((p) => p.isBot);
          if (bots.length > 0 && Math.random() < 0.78) {
            const responder = bots[Math.floor(Math.random() * bots.length)];
            setTimeout(() => {
              if (matchStarted) pushChat(responder, B.getReplyToUser(clean, responder));
            }, 900 + Math.random() * 900);
          }
        };

        foot.querySelectorAll("[data-qc]").forEach((b) => { b.onclick = () => sendText(b.dataset.qc); });
        $("chat-send-btn").onclick = () => { const inp = $("chat-msg-in"); sendText(inp.value); inp.value = ""; };
        $("chat-msg-in").onkeydown = (ev) => { if (ev.key === "Enter") { sendText(ev.target.value); ev.target.value = ""; } };
      } else {
        const tape = view.tape || [];
        body.innerHTML = `<div class="tape-list">` +
          tape.map((r) => {
            const cls = r.kind === "BUY" ? "buy" : r.kind === "SELL" ? "sell" : r.kind === "SPLIT" ? "split" : r.kind === "CRASH" ? "crash" : r.kind === "NEWS" ? "news" : "action";
            return (
              `<div class="tape-row ${cls}">` +
                `<span><strong>${escapeHtml(r.name)}:</strong> ${escapeHtml(r.text)}</span>` +
                `<span class="tape-meta">R${r.round}·T${r.turn}</span>` +
              `</div>`
            );
          }).join("") +
        `</div>`;
      }
    } else if (activeDrawer.kind === "DOSSIER") {
      const p = view.players.find((x) => x.id === activeDrawer.playerId);
      if (!p) { closeDrawer(); return; }
      const isYou = p.id === "p0";
      const sharesVal = E.COMPANIES.reduce((s, c) => s + p.shares[c.ticker] * view.prices[c.ticker], 0);
      const myShorts = view.shorts.filter((s) => s.playerId === p.id);
      const myLog = view.tape.filter((x) => x.playerId === p.id).slice(0, 12);

      head.innerHTML =
        `<div style="display:flex;align-items:center;gap:8px;">` +
          `<span class="seat-avatar" style="width:32px;height:32px">${V.avatarSVG(p.id, p.name, p.color)}</span>` +
          `<div>` +
            `<div style="font-size:13px;font-weight:900;color:#FEF08A;">${escapeHtml(p.name)} · #${p.rank}</div>` +
            `<div style="font-size:9.5px;color:var(--muted);">${isYou ? "Your Portfolio" : (p.persona || "Trader") + " Bot"}</div>` +
          `</div>` +
        `</div>` +
        `<button class="drawer-close" id="d-close">×</button>`;
      $("d-close").onclick = closeDrawer;

      // Real Royal CF Card Backs for hidden opponent cards, sculpted mini plates for revealed / own cards!
      let cardsHtml = "";
      const makeRevCard = (c) => {
        const vis = V.getCardVisual(c);
        const lbl = c.kind === "PRICE" ? `${c.ticker} ${c.delta >= 0 ? "+" : ""}${c.delta}` : E.ACTION_META[c.action].shortTitle;
        return `<div class="dossier-card-rev"><div class="dcr-in"><img src="${vis.img}" alt="" /><span>${escapeHtml(lbl)}</span></div></div>`;
      };
      if (p.hand) {
        cardsHtml = p.hand.map(makeRevCard).join("");
      } else {
        const revealed = p.auditedCards || [];
        const slots = [];
        for (let i = 0; i < p.cardCount; i++) {
          if (i < revealed.length) slots.push(makeRevCard(revealed[i]));
          else slots.push(`<div class="dossier-card-back"><img src="img/card_back.webp" alt="Hidden card" /></div>`);
        }
        cardsHtml = slots.join("");
      }

      body.innerHTML =
        `<div class="order-summary">` +
          `<div class="os-row"><span>LIQUID CASH</span><strong>${E.formatINR(p.cash)}</strong></div>` +
          `<div class="os-row"><span>STOCK VALUE</span><strong>${E.formatINR(sharesVal)}</strong></div>` +
          (p.loan > 0 ? `<div class="os-row"><span>RESCUE LOAN</span><strong style="color:var(--red-bright)">-${E.formatINR(p.loan)}</strong></div>` : "") +
          `<div class="os-row"><span>NET WORTH</span><strong style="color:var(--green-bright)">${E.formatINR(p.netWorth)}</strong></div>` +
        `</div>` +
        `<div>` +
          `<span class="field-lbl">PUBLIC HOLDINGS</span>` +
          `<div class="order-summary">` +
            E.COMPANIES.map((co) => {
              const q = p.shares[co.ticker];
              const ctrl = view.controllers[co.ticker];
              const mark = ctrl && ctrl.playerId === p.id ? (ctrl.rank === "CHAIRMAN" ? " " + V.iconMarkup("crown") : " " + V.iconMarkup("star")) : "";
              return `<div class="os-row"><span style="color:${co.color};font-weight:800;display:inline-flex;align-items:center;gap:3px;">${co.ticker}${mark}</span><strong>${q > 0 ? `${E.formatQty(q)} (${E.formatINR(q * view.prices[co.ticker])})` : "—"}</strong></div>`;
            }).join("") +
          `</div>` +
        `</div>` +
        (myShorts.length > 0
          ? `<div><span class="field-lbl">ACTIVE SHORTS</span><div class="note-list">${myShorts.map((s) => `<span class="short-chip">SHORT ${s.ticker} (₹2L)</span>`).join("")}</div></div>`
          : "") +
        `<div>` +
          `<span class="field-lbl">${isYou || peekAll ? "HAND CARDS" : `SECRET HAND (${(p.auditedCards || []).length} AUDITED)`}</span>` +
          `<div class="audit-grid">${cardsHtml}</div>` +
        `</div>` +
        `<div>` +
          `<span class="field-lbl">RECENT MOVES</span>` +
          `<div class="tape-list">` +
            (myLog.length === 0
              ? `<span style="font-size:10px;color:var(--dim)">No trades yet.</span>`
              : myLog.map((r) => `<div class="tape-row ${r.kind.toLowerCase()}"><span>${escapeHtml(r.text)}</span><span class="tape-meta">R${r.round}</span></div>`).join("")) +
          `</div>` +
        `</div>`;
    }
  }

  // ====== ACTION DISPATCH & 6-CUE CHOREOGRAPHY ======
  function submitHumanAction(action) {
    const res = transport.dispatch("p0", action);
    if (!res.ok) {
      A.play.error();
      toast(res.error || "Invalid move.", true);
      return;
    }
    selectedCardId = null;
    hideCardHelper();
    handleEvents(res.events);
  }

  function floatOnSeat(playerId, text, cls) {
    const fid = Date.now() + Math.floor(Math.random() * 10000);
    floatingBadges[playerId] = { text, cls: cls || "", id: fid };
    setTimeout(() => {
      if (floatingBadges[playerId] && floatingBadges[playerId].id === fid) {
        delete floatingBadges[playerId];
        const domPill = $("fmsg-" + fid);
        if (domPill) domPill.remove();
      }
    }, 2600);
  }

  function flashMarketTile(ticker, cls) {
    const el = $("mtile-" + ticker);
    if (!el) return;
    el.classList.remove("flash-buy", "flash-sell");
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function handleEvents(events) {
    const view = getView();
    if (!view) return;
    const bellEl = $("bell-hub");
    let holdForModal = false;

    for (const ev of events) {
      if (ev.type === "ROUND_START") {
        A.play.bell();
        bellEl.classList.remove("ringing");
        void bellEl.offsetWidth;
        bellEl.classList.add("ringing");
        FX.emitBellWave(bellEl, ev.isFinalRound ? "#EF4444" : "#F6D365");
        lastTradeBanner = { text: ev.isFinalRound ? "FINAL ROUND · 1.5× SWINGS!" : `ROUND ${ev.round} OPEN`, cls: "action" };
        for (let i = 0; i < 6; i++) setTimeout(() => A.play.cardDeal(), i * 70);
      } else if (ev.type === "ORDER_FILLED") {
        const stackEl = $("stacks-" + ev.playerId) || $("seat-" + ev.playerId);
        const p = view.players.find((x) => x.id === ev.playerId);
        const qtyTxt = E.formatQty(ev.qty);
        const totTxt = E.formatINR(ev.total);
        tapeUnread++;

        if (ev.side === "BUY") {
          A.play.orderBuy();
          // Golden arc from Central Brass Bell into buyer's 3D bay stack!
          FX.emitArc(bellEl, stackEl, "#F6D365", `+${qtyTxt} ${ev.ticker}`);
          floatOnSeat(ev.playerId, `BUY +${qtyTxt} ${ev.ticker} @ ₹${ev.price} (-${totTxt})`, "");
          const crownSuffix = ev.crowned ? ` · NOW ${ev.crowned}` : "";
          lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} BUY ${qtyTxt} ${ev.ticker} @ ₹${ev.price}${crownSuffix}`, cls: "" };
          flashTapeToast(`+1 ${p.name.toUpperCase()} · BUY ${qtyTxt} ${ev.ticker}`, "");
        } else {
          A.play.orderSell();
          FX.emitArc(stackEl, bellEl, "#EF4444", `-${qtyTxt} ${ev.ticker}`);
          floatOnSeat(ev.playerId, `SELL -${qtyTxt} ${ev.ticker} @ ₹${ev.price} (+${totTxt})`, "sell");
          lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} SELL ${qtyTxt} ${ev.ticker} @ ₹${ev.price}`, cls: "sell" };
          flashTapeToast(`+1 ${p.name.toUpperCase()} · SELL ${qtyTxt} ${ev.ticker}`, "sell");
        }
        if (ev.crowned) {
          setTimeout(() => {
            A.play.crown();
            FX.emitScreenFlash("#F6D365", 0.18);
          }, 220);
          toast(`${p.name} became ${ev.crowned} of ${ev.ticker}!`);
        }
        if (p && p.isBot) {
          const line = B.getBanter(p, ev);
          if (line) pushChat(p, line);
        }
        setTimeout(() => flashMarketTile(ev.ticker, ev.side === "BUY" ? "flash-buy" : "flash-sell"), 60);
      } else if (ev.type === "PASS") {
        A.play.tick();
        floatOnSeat(ev.playerId, "PASS", "pass");
      } else if (ev.type === "CIRCUIT_FREEZE") {
        const p = view.players.find((x) => x.id === ev.playerId);
        A.play.freeze();
        FX.emitBellWave($("mtile-" + ev.ticker), "#38BDF8");
        FX.emitScreenFlash("#38BDF8", 0.22);
        floatOnSeat(ev.playerId, `FREEZE ${ev.ticker}`, "action");
        lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} FROZE ${ev.ticker}`, cls: "action" };
        flashTapeToast(`+1 ${p.name.toUpperCase()} · FREEZE ${ev.ticker}`, "action");
        tapeUnread++;
        if (p && p.isBot) { const l = B.getBanter(p, ev); if (l) pushChat(p, l); }
      } else if (ev.type === "BEAR_SHORT") {
        const p = view.players.find((x) => x.id === ev.playerId);
        A.play.short();
        FX.emitScreenFlash("#EF4444", 0.18);
        floatOnSeat(ev.playerId, `SHORT ${ev.ticker} (₹2L)`, "sell");
        lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} SHORTED ${ev.ticker}`, cls: "sell" };
        flashTapeToast(`+1 ${p.name.toUpperCase()} · SHORT ${ev.ticker}`, "sell");
        tapeUnread++;
        if (p && p.isBot) { const l = B.getBanter(p, ev); if (l) pushChat(p, l); }
      } else if (ev.type === "PROMOTER_RIGHTS") {
        const p = view.players.find((x) => x.id === ev.playerId);
        A.play.orderBuy();
        FX.emitArc(bellEl, $("stacks-" + ev.playerId), "#10B981", `RIGHTS +${E.formatQty(ev.qty)}`);
        floatOnSeat(ev.playerId, `RIGHTS +${E.formatQty(ev.qty)} ${ev.ticker}`, "action");
        lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} RIGHTS ${ev.ticker} @ ₹${ev.halfPrice}`, cls: "action" };
        flashTapeToast(`+1 ${p.name.toUpperCase()} · RIGHTS ${ev.ticker}`, "action");
        tapeUnread++;
        if (p && p.isBot) { const l = B.getBanter(p, ev); if (l) pushChat(p, l); }
      } else if (ev.type === "INSIDER_AUDIT") {
        const p = view.players.find((x) => x.id === ev.playerId);
        const tgt = view.players.find((x) => x.id === ev.targetPlayerId);
        A.play.audit();
        floatOnSeat(ev.playerId, `AUDIT → ${tgt.name}`, "action");
        lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} AUDITED ${tgt.name.toUpperCase()}`, cls: "action" };
        flashTapeToast(`+1 ${p.name.toUpperCase()} · AUDIT → ${tgt.name.toUpperCase()}`, "action");
        tapeUnread++;
        if (ev.playerId === "p0") {
          const pendingBell = events.find((x) => x.type === "CLOSING_BELL");
          const pendingEnd = events.some((x) => x.type === "GAME_OVER");
          showAuditModal(tgt, ev.revealedCards, pendingBell ? () => {
            showSettlementModal(pendingBell.settlement, pendingEnd);
          } : null);
          holdForModal = true;
        } else if (p && p.isBot) {
          const l = B.getBanter(p, ev); if (l) pushChat(p, l);
        }
      } else if (ev.type === "VETO_WINDOW") {
        toast("Boardroom Veto Window Open!");
      } else if (ev.type === "VETO_SHRED") {
        const p = view.players.find((x) => x.id === ev.playerId);
        A.play.shred();
        FX.emitShredEmbers(window.innerWidth / 2, window.innerHeight * 0.45, E.COMPANY_MAP[ev.ticker].color);
        toast(`${p.name} (${ev.rank}) shredded a ${ev.ticker} card!`);
        tapeUnread++;
      } else if (ev.type === "CLOSING_BELL") {
        const chainedAfterAudit = events.some((x) => x.type === "INSIDER_AUDIT" && x.playerId === "p0");
        A.play.bell();
        FX.emitBellWave(bellEl, "#F6D365");
        const hasSplit = ev.settlement.companyResults.some((r) => r.status === "SPLIT");
        const hasCrash = ev.settlement.companyResults.some((r) => r.status === "BANKRUPT");
        if (hasSplit) {
          setTimeout(() => {
            A.play.split();
            FX.emitConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 58);
            FX.emitScreenFlash("#F6D365", 0.28);
          }, 300);
        }
        if (hasCrash) {
          setTimeout(() => {
            A.play.crash();
            FX.emitScreenFlash("#EF4444", 0.32);
            $("app").classList.remove("shake");
            void $("app").offsetWidth;
            $("app").classList.add("shake");
          }, hasSplit ? 700 : 250);
        }
        const gameOver = events.some((x) => x.type === "GAME_OVER");
        if (!chainedAfterAudit) {
          showSettlementModal(ev.settlement, gameOver);
        }
        holdForModal = true;
      } else if (ev.type === "GAME_OVER") {
        recordCareerResult(ev.summary);
      }
    }

    renderAll();

    if (!holdForModal) {
      scheduleNextStep();
    }
  }

  function scheduleNextStep() {
    clearTimeout(botTimer);
    const view = getView();
    if (!view || modalMode) return;

    if (view.phase === E.PHASE.TRADING || view.phase === E.PHASE.VETO) {
      const actorId = view.activeActorId;
      if (!actorId) return;
      if (actorId === "p0") {
        if (view.phase === E.PHASE.VETO && view.pendingVetoes[0]) {
          showVetoModal(view.pendingVetoes[0]);
        }
        return;
      }
      const delay = cfg.speed === 2 ? 450 : 1050;
      botTimer = setTimeout(() => {
        if (modalMode || !matchStarted) return;
        const action = transport.computeBotAction(actorId);
        const res = transport.dispatch(actorId, action);
        if (res.ok) handleEvents(res.events);
        else {
          const passRes = transport.dispatch(actorId, { type: view.phase === E.PHASE.VETO ? "VETO" : "PASS", cardId: null });
          if (passRes.ok) handleEvents(passRes.events);
        }
      }, delay);
    }
  }

  // ====== MODALS ======
  function openModal(mode, title, bodyHtml, footHtml, onClose) {
    modalMode = mode;
    clearTimeout(botTimer);
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = bodyHtml;
    $("modal-foot").innerHTML = footHtml || "";
    $("modal-close").onclick = () => {
      if (onClose) onClose();
      else closeModal();
    };
    $("modal-generic").classList.remove("hidden");
  }

  function closeModal(skipSchedule) {
    modalMode = null;
    $("modal-generic").classList.add("hidden");
    if (!skipSchedule) scheduleNextStep();
  }

  function showAuditModal(target, cards, afterClose) {
    const html =
      `<div style="font-size:12px;color:var(--muted)">Secretly peeked inside <strong style="color:#FEF08A">${escapeHtml(target.name)}'s</strong> hand! Only you can see these cards inside their seat dossier this round.</div>` +
      `<div style="display:flex;gap:14px;justify-content:center;padding:8px 0;">` +
        cards.map((c) => buildSculptedCardHtml(c, {
          asDiv: true,
          selected: true,
          inlineStyle: "transform:none;width:116px;height:152px;margin:0;cursor:default;",
        })).join("") +
      `</div>`;
    const done = () => {
      if (afterClose) afterClose();
      else closeModal();
    };
    openModal(
      "AUDIT",
      "INSIDER AUDIT REVEAL",
      html,
      `<button class="btn-trade" id="m-audit-ok">${afterClose ? "TO CLOSING BELL →" : "GOT IT"}</button>`,
      done
    );
    $("m-audit-ok").onclick = done;
  }

  function showVetoModal(vetoInfo) {
    if (!vetoInfo) return;
    const view = getView();
    const me = view.players.find((p) => p.id === "p0");
    const matching = me.hand.filter((c) => c.kind === "PRICE" && c.ticker === vetoInfo.ticker);
    const co = E.COMPANY_MAP[vetoInfo.ticker];

    const submitVeto = (cardId) => {
      closeModal(true);
      const res = transport.dispatch("p0", { type: "VETO", cardId: cardId || null });
      if (res.ok) handleEvents(res.events);
      else scheduleNextStep();
    };

    const html =
      `<div style="font-size:12px;color:var(--muted)">You hold <strong style="color:#F6D365">${vetoInfo.rank}</strong> control of <strong style="color:${co.color}">${co.name}</strong>! Shred 1 matching card from your hand before Closing Bell (or keep all).</div>` +
      `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;padding:8px 0;">` +
        matching.map((c) => buildSculptedCardHtml(c, {
          dataAttr: `data-shred="${c.id}"`,
          inlineStyle: "transform:none;width:106px;height:138px;margin:0;",
        })).join("") +
      `</div>`;

    openModal(
      "VETO",
      `BOARDROOM VETO · ${vetoInfo.ticker}`,
      html,
      `<button class="btn-pass" id="m-veto-skip">KEEP ALL</button>`,
      () => submitVeto(null)
    );
    $("modal-body").querySelectorAll("[data-shred]").forEach((btn) => {
      btn.onclick = () => submitVeto(btn.dataset.shred);
    });
    $("m-veto-skip").onclick = () => submitVeto(null);
  }

  function showSettlementModal(s, isGameOver) {
    const byTicker = {};
    for (const co of E.COMPANIES) byTicker[co.ticker] = [];
    const byPlayer = {};
    for (const rc of s.revealedCards) {
      if (!byPlayer[rc.name]) byPlayer[rc.name] = [];
      byPlayer[rc.name].push(rc.card);
      if (rc.card.kind === "PRICE") {
        byTicker[rc.card.ticker].push(`${rc.card.delta >= 0 ? "+" : ""}${rc.card.delta}`);
      }
    }

    const tiles = s.companyResults.map((r) => {
      const co = E.COMPANY_MAP[r.ticker];
      const cls = r.status === "SPLIT" ? "split" : r.status === "BANKRUPT" ? "bankrupt" : r.status === "FROZEN" ? "frozen" : "";
      let badge = "";
      if (r.status === "SPLIT") badge = `<span class="st-tag" style="color:#F6D365">2-FOR-1 SPLIT!</span>`;
      else if (r.status === "BANKRUPT") badge = `<span class="st-tag" style="color:#F87171">BANKRUPT → RE-IPO</span>`;
      else if (r.status === "FROZEN") badge = `<span class="st-tag" style="color:#38BDF8">FROZEN</span>`;
      else badge = `<span class="st-tag" style="color:${r.delta >= 0 ? "#34D399" : "#F87171"}">${r.delta >= 0 ? "+" : ""}${r.delta}</span>`;

      const newsNote = s.news && s.news.type === "DELTA" && s.news.ticker === r.ticker
        ? `News ${s.news.value > 0 ? "+" : ""}${s.news.value}` : "";
      const cardTxt = [...(newsNote ? [newsNote] : []), ...byTicker[r.ticker]].join(" · ") || "No cards";
      const priceStr = r.status === "SPLIT"
        ? `₹${r.prev} → ₹${r.preSplit} → ₹${r.close}`
        : r.status === "BANKRUPT"
          ? `₹${r.prev} → ₹0 → ₹${r.close}`
          : `₹${r.prev} → ₹${r.close}`;

      return `<div class="settle-tile ${cls}">` +
        `<div class="st-top"><span style="color:${co.color}">${r.ticker}</span>${badge}</div>` +
        `<div class="st-prices tabular">${priceStr}</div>` +
        `<div class="st-cards">${cardTxt}</div>` +
      `</div>`;
    }).join("");

    const revealRows = Object.entries(byPlayer).map(([pname, cards]) => {
      const pills = cards.map((c) => {
        if (c.kind === "PRICE") {
          const cls = c.delta >= 0 ? "pos" : "neg";
          return `<span class="rc-pill ${cls}">${c.ticker} ${c.delta >= 0 ? "+" : ""}${c.delta}</span>`;
        }
        return `<span class="rc-pill act">${E.ACTION_META[c.action].shortTitle}</span>`;
      }).join("");
      return `<div class="reveal-player"><div class="reveal-player-hd">${escapeHtml(pname)}</div><div class="reveal-cards-row">${pills}</div></div>`;
    }).join("");

    const notes = [];
    if (s.isFinalMania) notes.push(`1.5× Final Round Mania applied!`);
    for (const r of s.companyResults) {
      for (const res of r.rescued || []) {
        notes.push(`${res.name} Bailout Bond refunded ${E.formatINR(res.refund)} on ${r.ticker}!`);
      }
    }
    for (const d of s.dividends) notes.push(`${d.name} +${E.formatINR(d.pay)} (${d.ticker} dividend)`);
    for (const sh of s.shortResults) {
      if (sh.outcome === "WIN") notes.push(`${sh.name} SHORT ${sh.ticker} WON +${E.formatINR(sh.profit)}!`);
      else if (sh.outcome === "REFUND") notes.push(`${sh.name} SHORT ${sh.ticker} refunded (frozen)`);
      else notes.push(`${sh.name} SHORT ${sh.ticker} lost ₹1.00L fee`);
    }
    for (const bi of s.bondInterest) notes.push(`${bi.name} Bailout Bond interest +₹50K`);
    if (s.rbiCount > 0 || s.infCount > 0) {
      if (s.netMacro === 0) notes.push(`RBI Windfall & Inflation Tax cancelled (0%)`);
      else notes.push(`${s.netMacro > 0 ? "RBI Windfall" : "Inflation Tax"}: ${s.netMacro > 0 ? "+" : ""}${Math.round(s.netMacro * 100)}% liquid cash`);
    }
    for (const ln of s.loans) notes.push(`${ln.name} received ₹1.50L rescue loan`);

    const html =
      `<div class="settle-grid">${tiles}</div>` +
      (revealRows ? `<div><span class="field-lbl">REVEALED HANDS</span><div class="reveal-strip">${revealRows}</div></div>` : "") +
      (notes.length > 0
        ? `<div><span class="field-lbl">BELL SETTLEMENTS</span><div class="note-list">${notes.map((n) => `<span class="note-chip">${escapeHtml(n)}</span>`).join("")}</div></div>`
        : "");

    const proceed = () => {
      if (isGameOver) {
        const v = getView();
        showChronicleModal(v.finalSummary);
      } else {
        closeModal(true);
        const res = transport.nextRound();
        if (res.ok) handleEvents(res.events);
      }
    };

    openModal(
      "SETTLE",
      `CLOSING BELL · ROUND ${s.round}${s.isFinalMania ? " (1.5× MANIA)" : ""}`,
      html,
      `<button class="btn-trade" id="m-next-rnd">${isGameOver ? "VIEW THE DALAL CHRONICLE →" : `START ROUND ${s.round + 1} →`}</button>`,
      proceed
    );
    $("m-next-rnd").onclick = proceed;
  }

  function recordCareerResult(summary) {
    const me = summary.rankings.find((r) => r.id === "p0");
    if (!me) return;
    career.matches++;
    if (me.rank === 1) career.wins++;
    if (me.netWorth > career.bestNW) career.bestNW = me.netWorth;
    career.splits += me.stats.splitsRidden || 0;
    saveCareer();
  }

  function showChronicleModal(summary) {
    A.play.win();
    FX.emitConfetti(window.innerWidth / 2, window.innerHeight * 0.28, 70);
    const champ = summary.rankings[0];

    const majChips = summary.majorityWinners.map((m) =>
      `<span class="note-chip">${m.ticker}: ${m.winners.map((w) => escapeHtml(w.name)).join(" & ")} (+${E.formatINR(m.bonusEach)})</span>`
    ).join("");

    const rows = summary.rankings.map((r) =>
      `<tr>` +
        `<td><strong style="color:${r.rank === 1 ? "#F6D365" : "#fff"}">#${r.rank}</strong></td>` +
        `<td><span style="color:${r.color};font-weight:800">${escapeHtml(r.name)}</span></td>` +
        `<td><span style="color:var(--muted);font-size:9.5px">${escapeHtml(r.title)}</span></td>` +
        `<td class="tabular">${r.majorityBonus > 0 ? "+" + E.formatINR(r.majorityBonus) : "—"}</td>` +
        `<td class="tabular"><strong style="color:${r.netWorth >= 10_000_000 ? "#F6D365" : "#34D399"}">${E.formatINR(r.netWorth)}</strong></td>` +
      `</tr>`
    ).join("");

    const awardsHtml = summary.awards.length > 0
      ? `<div class="awards-row">${summary.awards.map((a) => `<div class="award-box"><div class="al">${a.label}</div><div class="ap">${escapeHtml(a.player)}</div><div class="ad">${escapeHtml(a.detail)}</div></div>`).join("")}</div>`
      : "";

    const html =
      `<div class="chronicle-banner">` +
        `<div class="chronicle-kicker">THE DALAL CHRONICLE · FINAL EDITION</div>` +
        `<div class="chronicle-headline">${escapeHtml(champ.name.toUpperCase())} ${champ.netWorth >= 10_000_000 ? "BREAKS ₹1 CRORE" : "WINS THE FLOOR"} — ${E.formatINR(champ.netWorth)}</div>` +
      `</div>` +
      `<div class="race-box"><canvas id="race-canvas"></canvas></div>` +
      `<table class="rank-table">` +
        `<thead><tr><th>#</th><th>TRADER</th><th>TITLE</th><th>MAJORITY</th><th>NET WORTH</th></tr></thead>` +
        `<tbody>${rows}</tbody>` +
      `</table>` +
      (majChips ? `<div><span class="field-lbl">MAJORITY TYCOON BONUSES (₹2.50L / STOCK)</span><div class="note-list">${majChips}</div></div>` : "") +
      awardsHtml;

    const goLobby = () => {
      closeModal(true);
      matchStarted = false;
      renderLobby();
      $("modal-lobby").classList.remove("hidden");
    };

    openModal(
      "CHRONICLE",
      "FINAL RESULTS",
      html,
      `<button class="btn-pass" id="m-share">COPY SUMMARY</button>` +
      `<button class="btn-pass" id="m-lobby">LOBBY</button>` +
      `<button class="btn-trade" id="m-again">PLAY AGAIN</button>`,
      goLobby
    );

    requestAnimationFrame(() => C.drawWealthRaceChart($("race-canvas"), summary.rankings, E.formatINR));

    $("m-share").onclick = () => {
      const txt = `DALAL STREET — ${summary.rankings.map((r) => `#${r.rank} ${r.name}: ${E.formatINR(r.netWorth)}`).join(" | ")}`;
      if (window.CroreFloorHost && typeof window.CroreFloorHost.copyText === "function") {
        window.CroreFloorHost.copyText(txt);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => toast("Summary copied!")).catch(() => toast(txt));
      } else {
        toast("Ready: " + txt);
      }
    };
    $("m-lobby").onclick = goLobby;
    $("m-again").onclick = startNewMatch;
  }

  function showRulesModal() {
    const html =
      `<div style="font-size:11.5px;color:#CBD5E1;line-height:1.45;">` +
        `<strong>Goal:</strong> Start with <strong>₹10.00L</strong>. Buy stocks you believe will rise and dump/short stocks that will crash across 6 or 10 rounds. Highest Net Worth wins!` +
      `</div>` +
      `<div class="order-summary">` +
        `<div class="os-row"><span>1. Breaking News</span><strong>1 public headline or ₹5 Dividend/round</strong></div>` +
        `<div class="os-row"><span>2. 3 Trading Turns</span><strong>Buy / Sell / Play Action / Pass</strong></div>` +
        `<div class="os-row"><span>3. Boardroom Veto</span><strong>25% Director / 50% Chairman shreds 1 card</strong></div>` +
        `<div class="os-row"><span>4. Closing Bell</span><strong>All hands reveal → prices move live</strong></div>` +
        `<div class="os-row"><span>2-for-1 Split</span><strong>Price ≥ ₹200 doubles shares, halves price</strong></div>` +
        `<div class="os-row"><span>Bankruptcy</span><strong>Price ≤ ₹0 wipes shares, re-IPOs next round</strong></div>` +
        `<div class="os-row"><span>Majority Bonus</span><strong>#1 holder/stock wins +₹2.50L at game end</strong></div>` +
        `<div class="os-row"><span>Final Mania</span><strong>Last round swings hit at 1.5× volatility</strong></div>` +
      `</div>` +
      `<div><span class="field-lbl">7 TACTICAL CARDS (TAP ANY CARD IN-GAME FOR HELPER)</span>` +
        `<div class="note-list">` +
          Object.values(E.ACTION_META).map((m) => `<span class="note-chip"><strong style="color:${m.accent}">${m.title}:</strong> ${escapeHtml(m.summary.split(".")[0])}.</span>`).join("") +
        `</div>` +
      `</div>`;
    openModal("RULES", "QUICK RULES · 1-MIN GUIDE", html, `<button class="btn-trade" id="m-rules-ok">CLOSE</button>`);
    $("m-rules-ok").onclick = () => closeModal();
  }

  function showMenuModal() {
    const html =
      `<div class="seg-row">` +
        `<button class="btn-pass" style="flex:1" id="qa-peek">Peek Bot Hands: ${peekAll ? "ON" : "OFF"}</button>` +
        `<button class="btn-pass" style="flex:1" id="qa-actions">Give All Action Cards</button>` +
      `</div>` +
      `<div class="seg-row">` +
        `<button class="btn-pass" style="flex:1" id="qa-split">Setup Split (ASTR)</button>` +
        `<button class="btn-pass" style="flex:1" id="qa-crash">Setup Crash (CHAI)</button>` +
      `</div>` +
      `<div class="seg-row">` +
        `<button class="btn-pass" style="flex:1" id="qa-final">Jump Final Round</button>` +
        `<button class="btn-pass" style="flex:1" id="qa-restart">Restart / Lobby</button>` +
      `</div>` +
      `<div style="font-size:10px;color:var(--dim);line-height:1.35;">QA Lab helpers let you verify every animation, candlestick chart, and rule on one device. Bots never cheat — turn on Peek to inspect!</div>`;
    openModal("MENU", "SETTINGS & QA TEST LAB", html, `<button class="btn-trade" id="m-menu-ok">DONE</button>`);
    $("m-menu-ok").onclick = () => closeModal();

    const raw = transport.getRawState();
    $("qa-peek").onclick = () => {
      peekAll = !peekAll;
      $("qa-peek").textContent = `Peek Bot Hands: ${peekAll ? "ON" : "OFF"}`;
      toast(`Bot hand peek ${peekAll ? "ON" : "OFF"} — tap any seat to inspect.`);
    };
    $("qa-actions").onclick = () => {
      if (!raw) return;
      E.qaDealAllActions(raw, "p0");
      closeModal();
      renderAll();
      toast("6 Sculpted Action cards dealt to your hand!");
    };
    $("qa-split").onclick = () => {
      if (!raw) return;
      E.qaForceSplit(raw, "ASTR");
      closeModal();
      renderAll();
      toast("ASTR set to ₹190 with +20 News — finish round to watch 2-for-1 Split!");
    };
    $("qa-crash").onclick = () => {
      if (!raw) return;
      E.qaForceBankrupt(raw, "CHAI");
      closeModal();
      renderAll();
      toast("CHAI set to ₹15 with -25 News — finish round to watch Bankruptcy!");
    };
    $("qa-final").onclick = () => {
      if (!raw) return;
      E.qaJumpFinalRound(raw);
      closeModal();
      renderAll();
      toast("Jumped to Final Round (1.5× Mania)!");
    };
    $("qa-restart").onclick = () => {
      closeModal(true);
      clearTimeout(botTimer);
      matchStarted = false;
      renderLobby();
      $("modal-lobby").classList.remove("hidden");
    };
  }

  function handleHardwareBack() {
    if (!$("card-helper").classList.contains("hidden")) { hideCardHelper(); selectedCardId = null; const v = getView(); if (v) renderHand(v); return true; }
    if (!$("target-bar").classList.contains("hidden")) { hideTargetBar(); return true; }
    if (activeDrawer) { closeDrawer(); return true; }
    if (modalMode === "RULES" || modalMode === "MENU" || modalMode === "AUDIT") { closeModal(); return true; }
    if (modalMode === "CHRONICLE") { closeModal(true); matchStarted = false; renderLobby(); $("modal-lobby").classList.remove("hidden"); return true; }
    return false;
  }

  function init() {
    fitStage();
    FX.init($("fx-canvas"));
    renderSoundIcon();

    document.querySelectorAll("[data-players]").forEach((btn) => {
      btn.addEventListener("click", () => { A.play.tick(); cfg.playerCount = Number(btn.dataset.players); renderLobby(); });
    });
    document.querySelectorAll("[data-rounds]").forEach((btn) => {
      btn.addEventListener("click", () => { A.play.tick(); cfg.totalRounds = Number(btn.dataset.rounds); renderLobby(); });
    });
    $("opt-mania").addEventListener("click", () => { A.play.tick(); cfg.finalMania = !cfg.finalMania; renderLobby(); });
    $("opt-coach").addEventListener("click", () => { A.play.tick(); cfg.coach = !cfg.coach; renderLobby(); });
    $("lobby-rules-btn").addEventListener("click", () => { A.play.tick(); showRulesModal(); });
    $("btn-start-match").addEventListener("click", startNewMatch);

    $("btn-speed").addEventListener("click", () => {
      A.play.tick();
      cfg.speed = cfg.speed === 1 ? 2 : 1;
      $("btn-speed").textContent = `${cfg.speed}×`;
      $("btn-speed").classList.toggle("active", cfg.speed === 2);
    });
    $("btn-sound").addEventListener("click", () => { A.toggleMute(); renderSoundIcon(); });
    $("btn-rules").addEventListener("click", () => { A.play.tick(); showRulesModal(); });
    $("btn-chat").addEventListener("click", () => {
      if (!matchStarted) return;
      A.play.tick();
      if (activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "CHAT") closeDrawer();
      else openChatDrawer("CHAT");
    });
    $("btn-tape").addEventListener("click", () => {
      if (!matchStarted) return;
      A.play.tick();
      if (activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "TAPE") closeDrawer();
      else openChatDrawer("TAPE");
    });
    $("btn-menu").addEventListener("click", () => { A.play.tick(); showMenuModal(); });

    $("bell-hub").addEventListener("click", () => {
      const v = getView();
      if (!v) return;
      A.play.bell();
      FX.emitBellWave($("bell-hub"), "#F6D365");
      toast(v.news ? v.news.headline : "Floor is open!");
    });

    $("btn-pass").addEventListener("click", () => submitHumanAction({ type: "PASS" }));
    $("btn-trade").addEventListener("click", () => {
      A.play.tick();
      const v = getView();
      if (!v) return;
      const best = E.COMPANIES.map((c) => ({ t: c.ticker, v: v.myIntel[c.ticker] }))
        .sort((a, b) => b.v - a.v)[0];
      openTradeDrawer(best ? best.t : "CHAI");
    });
    $("coach-skip").addEventListener("click", () => {
      coachDismissed = true;
      $("coach-pill").classList.add("hidden");
    });
    $("chat-toast").addEventListener("click", () => openChatDrawer("CHAT"));

    document.addEventListener("click", (ev) => {
      if (!ev.target.closest("#card-helper") && !ev.target.closest(".game-card")) {
        if (!$("card-helper").classList.contains("hidden")) {
          hideCardHelper();
          selectedCardId = null;
          const v = getView();
          if (v) renderHand(v);
        }
      }
    });

    $("card-helper").addEventListener("pointerleave", (ev) => {
      if (ev.pointerType === "mouse" && isHoverCard && !targetingCardId) {
        setTimeout(() => {
          if (!$("card-helper").matches(":hover") && !$("hand-fan").matches(":hover")) {
            isHoverCard = false;
            selectedCardId = null;
            hideCardHelper();
            const v = getView();
            if (v) renderHand(v);
          }
        }, 120);
      }
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") handleHardwareBack();
    });

    window.addEventListener("resize", () => {
      fitStage();
      hideCardHelper();
      if (activeDrawer && activeDrawer.kind === "TRADE") {
        const cv = $("candle-canvas");
        const v = getView();
        if (cv && v) C.bindInteractiveCandlestick(cv, v.history[activeDrawer.ticker], E.COMPANY_MAP[activeDrawer.ticker].color);
      }
    });

    renderLobby();
    window.CFApp = { handleHardwareBack, startNewMatch, openTradeDrawer, openChatDrawer };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
