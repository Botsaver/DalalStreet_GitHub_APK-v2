/* Dalal Street - Main Game Controller (Minimalist CRED-Black Round Table UI) */
(function () {
  "use strict";

  const E = window.CFEngine;
  const B = window.CFBots;
  const A = window.CFAudio;
  const C = window.CFCharts;
  const FX = window.CFFx;
  const T = window.CFTransport;

  const ICONS = {
    chai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a3 3 0 0 1 0 6h-1"/><path d="M3 8h14v7a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v3M10 2v3M14 2v3"/></svg>',
    tifn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="7" r="2.2"/><circle cx="19" cy="7" r="2.2"/><path d="M7.2 7h9.6M12 7v4"/><rect x="8.5" y="11" width="7" height="9" rx="1.5"/><path d="M8.5 14h7M8.5 17h7"/></svg>',
    juga: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16l2-6h10l2 6"/><rect x="3" y="13" width="18" height="5" rx="2"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/><path d="M12 3v3M9 4l1.5 2M15 4l-1.5 2"/></svg>',
    lado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M9 8h6M9 11h6M13.5 8a3 3 0 0 1-3 3H9l4.5 5"/></svg>',
    blng: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12l4 5-10 12L2 9Z"/><path d="M2 9h20M12 21L8 9l4-5 4 5Z"/></svg>',
    astr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 7l4 4-6 6-4-4Z"/><path d="M4 10l4-4 3 3-4 4Z"/><path d="M13 13l3 3 4-4-3-3Z"/><path d="M4 20l3-3"/></svg>',
    CIRCUIT_FREEZE: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/><circle cx="12" cy="16" r="1.3"/></svg>',
    INSIDER_AUDIT: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3.2"/></svg>',
    BEAR_SHORT: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l6 6 4-4 8 8"/><path d="M21 11v6h-6"/></svg>',
    PROMOTER_RIGHTS: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2"/></svg>',
    BAILOUT_BOND: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3.5v6c0 5-3.4 9.1-8 10.5-4.6-1.4-8-5.5-8-10.5v-6Z"/><path d="M9 12l2 2 4-4"/></svg>',
    RBI_WINDFALL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M17 7c0-1.7-2.2-3-5-3S7 5.3 7 7s2.2 3 5 3 5 1.3 5 3-2.2 3-5 3-5-1.3-5-3"/></svg>',
    INFLATION_TAX: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12M6 22h12M7 2c0 5 5 6 5 10s-5 5-5 10M17 2c0 5-5 6-5 10s5 5 5 10"/></svg>',
  };

  const SEAT_LAYOUTS = {
    4: [
      { badge: [50, 91], stacks: [50, 73] }, // You
      { badge: [8, 50],  stacks: [27, 50] }, // Vikram
      { badge: [50, 9],  stacks: [50, 27] }, // Meera
      { badge: [92, 50], stacks: [73, 50] }, // Kabir
    ],
    6: [
      { badge: [50, 91], stacks: [50, 73] }, // You
      { badge: [11, 23], stacks: [30, 31] }, // Vikram
      { badge: [50, 9],  stacks: [50, 26] }, // Meera
      { badge: [10, 67], stacks: [29, 64] }, // Kabir
      { badge: [89, 23], stacks: [70, 31] }, // Ananya
      { badge: [90, 67], stacks: [71, 64] }, // Rohan
    ],
  };

  // App state
  const transport = new T.LocalBotTransport(E, B);
  let cfg = { playerCount: 6, totalRounds: 10, finalMania: true, coach: true, speed: 1 };
  let career = loadCareer();
  let matchStarted = false;
  let botTimer = null;
  let peekAll = false;
  let chatUnread = 0;
  let tapeUnread = 0;
  let chatToastTimer = null;
  let toastTimer = null;
  let floatingBadges = {};   // { [playerId]: { text, cls, id } }
  let activeDrawer = null;   // null | { kind: "TRADE", ticker, side, qty } | { kind: "CHAT", tab: "CHAT"|"TAPE" } | { kind: "DOSSIER", playerId }
  let selectedCardId = null;
  let targetingCardId = null;
  let lastTradeBanner = null;
  let prevTickerPrices = {};
  let coachDismissed = false;
  let modalMode = null;      // null | "VETO" | "AUDIT" | "SETTLE" | "CHRONICLE" | "RULES" | "MENU"
  let isHoverCard = false;

  const $ = (id) => document.getElementById(id);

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
      chatToastTimer = setTimeout(() => ct.classList.add("hidden"), 4500);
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
    $("opt-mania").textContent = `1.5× Final Round Mania: ${cfg.finalMania ? "ON" : "OFF"}`;
    $("opt-coach").classList.toggle("active", cfg.coach);
    $("opt-coach").textContent = `Round-1 Coach: ${cfg.coach ? "ON" : "OFF"}`;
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
    chatUnread = 0;
    tapeUnread = 0;
    lastTradeBanner = null;
    coachDismissed = !cfg.coach;
    prevTickerPrices = {};
    for (const co of E.COMPANIES) prevTickerPrices[co.ticker] = co.ipo;

    closeDrawer();
    closeModal();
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
    const pill = $("pill-round");
    const turnNum = Math.min(E.TURNS_PER_ROUND, view.turnIndex + 1);
    const isFinalTurn = view.phase === E.PHASE.TRADING && turnNum === E.TURNS_PER_ROUND;
    let txt = `RND ${view.round}/${view.totalRounds} · T${turnNum}/3`;
    if (view.isFinalRound) txt += " · 1.5×";
    if (view.phase === E.PHASE.VETO) txt = `RND ${view.round} · VETO`;
    if (view.phase === E.PHASE.SETTLED) txt = `RND ${view.round} · CLOSED`;
    $("round-text").textContent = txt;

    pill.classList.toggle("final-call", isFinalTurn && !view.isFinalRound);
    pill.classList.toggle("final-mania", view.isFinalRound);

    const tc = $("turn-chain");
    tc.innerHTML = view.turnOrder
      .map((pid, idx) => {
        const p = view.players.find((x) => x.id === pid);
        const cur = pid === view.activeActorId ? " current" : "";
        const you = pid === "p0" ? " you" : "";
        const arrow = idx < view.turnOrder.length - 1 ? "<span>›</span>" : "";
        return `<span class="tc-node${cur}${you}">${escapeHtml(p.name.slice(0, 3).toUpperCase())}</span>${arrow}`;
      })
      .join("");

    $("btn-speed").textContent = `${cfg.speed}×`;
    $("btn-speed").classList.toggle("active", cfg.speed === 2);
    $("btn-sound").textContent = A.isMuted() ? "🔇" : "🔊";
    $("btn-chat").classList.toggle("active", activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "CHAT");
    $("btn-tape").classList.toggle("active", activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "TAPE");
  }

  function renderMarketStrip(view) {
    const strip = $("market-strip");
    strip.innerHTML = E.COMPANIES.map((co) => {
      const price = view.prices[co.ticker];
      const open = view.openPrices[co.ticker] || co.ipo;
      const pct = Math.round(((price - open) / Math.max(1, open)) * 100);
      const pool = view.pools[co.ticker];
      const cap = view.poolCaps[co.ticker];
      const poolPct = Math.max(0, Math.min(100, (pool / Math.max(1, cap)) * 100));
      const isFrozen = view.frozen.includes(co.ticker);
      const isSel = activeDrawer && activeDrawer.kind === "TRADE" && activeDrawer.ticker === co.ticker;
      const intel = view.myIntel[co.ticker] || 0;

      let statusTag = "";
      if (isFrozen) {
        statusTag = `<span class="tiny-tag frozen">LOCKED</span>`;
      } else if (view.news && view.news.ticker === co.ticker) {
        statusTag = view.news.type === "DIV"
          ? `<span class="tiny-tag div">DIV ₹5</span>`
          : `<span class="tiny-tag ${view.news.value > 0 ? "news-pos" : "news-neg"}">${view.news.value > 0 ? "+" : ""}${view.news.value}</span>`;
      } else if (pct !== 0) {
        statusTag = `<span class="tiny-tag ${pct > 0 ? "news-pos" : "news-neg"}">${pct > 0 ? "+" : ""}${pct}%</span>`;
      }
      if (view.shorts.some((s) => s.ticker === co.ticker && s.playerId === "p0")) {
        statusTag += `<span class="tiny-tag news-neg">SHORT</span>`;
      }

      const intelTag = intel !== 0
        ? `<span class="m-intel ${intel > 0 ? "pos" : "neg"}">INTEL ${intel > 0 ? "+" : ""}${intel}</span>`
        : `<span class="m-sub">${E.formatQty(pool)}/${E.formatQty(cap)}</span>`;

      const acts = (view.roundActivity[co.ticker] || []).slice(-4);
      const dots = acts.map((a) => `<span class="act-dot ${a.side === "BUY" ? "buy" : "sell"}" title="${escapeHtml(a.name)} ${a.side} ${E.formatQty(a.qty)}"></span>`).join("");

      const spark = C.sparklineSVG(view.history[co.ticker], isFrozen ? "#38BDF8" : co.color, 74, 24);

      return (
        `<button class="m-tile${isSel ? " selected" : ""}${isFrozen ? " is-frozen" : ""}" data-ticker="${co.ticker}" id="mtile-${co.ticker}" style="--accent:${co.color}">` +
          `<div class="m-top">` +
            `<span class="m-ticker"><span class="m-dot"></span>${co.ticker}</span>` +
            `<div class="m-badges">${statusTag}</div>` +
          `</div>` +
          `<div class="m-mid">` +
            `<div class="m-price-col">` +
              `<span class="m-price tabular">₹${price}</span>` +
              `<div class="m-sub">${intelTag}</div>` +
            `</div>` +
            spark +
          `</div>` +
          `<div class="m-foot-row">` +
            `<span class="m-pool-txt">${E.formatQty(pool)} left</span>` +
            `<span class="m-activity">${dots}</span>` +
          `</div>` +
          `<div class="m-pool-bar"><div class="m-pool-fill" style="width:${poolPct}%"></div></div>` +
        `</button>`
      );
    }).join("");

    strip.querySelectorAll(".m-tile").forEach((el) => {
      el.addEventListener("click", () => {
        A.play.tick();
        openTradeDrawer(el.dataset.ticker);
      });
    });
  }

  function renderTickerRibbon(view) {
    if (view.news) {
      $("ticker-news").innerHTML = `<span class="lbl">${view.isFinalRound ? "FINAL 1.5×" : "NEWS"}:</span>${escapeHtml(view.news.headline)}`;
    }
    const lastEl = $("ticker-last");
    if (lastTradeBanner) {
      lastEl.textContent = lastTradeBanner.text;
      lastEl.className = "ticker-last " + (lastTradeBanner.cls || "");
    } else {
      lastEl.textContent = "";
    }
    const idxSum = E.COMPANIES.reduce((s, c) => s + view.prices[c.ticker], 0);
    const baseSum = E.COMPANIES.reduce((s, c) => s + c.ipo, 0);
    const idxPct = (((idxSum - baseSum) / baseSum) * 100).toFixed(1);
    $("ticker-index").innerHTML = `INDEX <strong>₹${idxSum}</strong> <span style="color:${idxSum >= baseSum ? "#34D399" : "#F87171"}">${idxSum >= baseSum ? "▲" : "▼"}${idxPct}%</span>`;
  }

  function renderTable(view) {
    const layout = SEAT_LAYOUTS[view.players.length] || SEAT_LAYOUTS[6];
    const spokes = $("table-spokes");
    spokes.innerHTML = layout
      .map((pos) => {
        const tx = (pos.badge[0] / 100) * 800;
        const ty = (pos.badge[1] / 100) * 400;
        return `<line x1="400" y1="200" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>`;
      })
      .join("");

    // Bell stamp
    const activeP = view.players.find((p) => p.id === view.activeActorId);
    if (view.phase === E.PHASE.TRADING && activeP) {
      $("bell-label").textContent = view.turnIndex === 2 ? "FINAL" : "BELL";
      $("bell-stamp").textContent = activeP.id === "p0" ? "YOUR TURN" : `${activeP.name.toUpperCase()}...`;
    } else if (view.phase === E.PHASE.VETO) {
      $("bell-label").textContent = "VETO";
      $("bell-stamp").textContent = "BOARDROOM";
    } else if (view.phase === E.PHASE.SETTLED) {
      $("bell-label").textContent = "CLOSED";
      $("bell-stamp").textContent = "ROUND END";
    }

    const layer = $("seats-layer");
    const html = view.players.map((p, i) => {
      const pos = layout[i] || layout[0];
      const isYou = p.id === "p0";
      const isAct = p.id === view.activeActorId && view.phase === E.PHASE.TRADING;
      const gainPct = Math.round(((p.netWorth - E.START_CASH) / E.START_CASH) * 100);
      const floatMsg = floatingBadges[p.id];

      const stacksHtml = E.COMPANIES.filter((co) => p.shares[co.ticker] > 0)
        .map((co) => {
          const ctrl = view.controllers[co.ticker];
          const crown = ctrl && ctrl.playerId === p.id ? (ctrl.rank === "CHAIRMAN" ? "👑" : "⭐") : "";
          return (
            `<button class="chip-stack" data-ticker="${co.ticker}" style="--c:${co.color}" title="${escapeHtml(p.name)} owns ${E.formatQty(p.shares[co.ticker])} ${co.ticker}">` +
              `<span class="chip-disc"></span>` +
              `<span>${co.ticker} ${E.formatQty(p.shares[co.ticker])}</span>` +
              (crown ? `<span class="chip-crown">${crown}</span>` : "") +
            `</button>`
          );
        })
        .join("");

      const myShorts = view.shorts.filter((s) => s.playerId === p.id);
      const shortsHtml = myShorts
        .map((s) => `<span class="short-chip">SHORT ${s.ticker}</span>`)
        .join("");

      return (
        `<div class="seat-group${pos.badge[1] <= 15 ? " is-top" : ""}" id="seat-${p.id}" style="left:${pos.badge[0]}%;top:${pos.badge[1]}%;">` +
          `<button class="seat-badge${isYou ? " is-you" : ""}${isAct ? " is-active" : ""}" data-pid="${p.id}">` +
            (floatMsg ? `<span class="seat-float-msg ${floatMsg.cls}" id="fmsg-${floatMsg.id}">${escapeHtml(floatMsg.text)}</span>` : "") +
            `<span class="seat-avatar" style="background:${p.color}">${escapeHtml(p.avatar)}</span>` +
            `<span class="seat-meta">` +
              `<span class="seat-name-row">` +
                `<span>${escapeHtml(p.name)}</span>` +
                `<span class="seat-rank">#${p.rank}</span>` +
                `<span class="seat-cards">🃏${p.cardCount}</span>` +
              `</span>` +
              `<span class="seat-money tabular">` +
                `${E.formatINR(p.cash)} · <span class="nw">${E.formatINR(p.netWorth)}</span>` +
                (isYou ? ` <span style="color:${gainPct >= 0 ? "#34D399" : "#F87171"}">(${gainPct >= 0 ? "+" : ""}${gainPct}%)</span>` : "") +
              `</span>` +
            `</span>` +
          `</button>` +
        `</div>` +
        `<div class="seat-stacks" id="stacks-${p.id}" style="left:${pos.stacks[0]}%;top:${pos.stacks[1]}%;">` +
          stacksHtml + shortsHtml +
        `</div>`
      );
    }).join("");

    layer.innerHTML = html;

    layer.querySelectorAll(".seat-badge").forEach((btn) => {
      btn.addEventListener("click", () => {
        A.play.tick();
        const pid = btn.dataset.pid;
        if (pid === "p0") openDossierDrawer("p0");
        else openDossierDrawer(pid);
      });
    });

    layer.querySelectorAll(".chip-stack").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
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
        const rot = offset * 3.8;
        const ty = Math.abs(offset) * 3.2;
        const isSel = selectedCardId === c.id;
        let accent = "#EAB308";
        let topTag = "";
        let icon = "";
        let valHtml = "";
        let cls = "game-card";

        if (c.kind === "PRICE") {
          const co = E.COMPANY_MAP[c.ticker];
          accent = c.delta >= 0 ? co.color : "#EF4444";
          topTag = c.ticker;
          icon = ICONS[co.icon] || ICONS.chai;
          valHtml = `<span class="c-val ${c.delta >= 0 ? "pos" : "neg"}">${c.delta >= 0 ? "+" : ""}${c.delta}</span>`;
          if (c.delta < 0) cls += " is-neg";
        } else {
          const meta = E.ACTION_META[c.action];
          accent = meta.accent;
          topTag = meta.badge === "ACTION" ? "ACTION" : meta.badge;
          icon = ICONS[c.action] || ICONS.CIRCUIT_FREEZE;
          valHtml = `<span class="c-val act">${meta.shortTitle}</span>`;
          cls += " is-action";
        }

        if (isSel) cls += " selected";

        return (
          `<button class="${cls}" data-cid="${c.id}" style="--accent:${accent};--rot:${rot}deg;--ty:${ty}px">` +
            `<span class="c-top-tag">${topTag}</span>` +
            `<span class="c-icon">${icon}</span>` +
            valHtml +
          `</button>`
        );
      })
      .join("");

    fan.querySelectorAll(".game-card").forEach((btn) => {
      const cid = btn.dataset.cid;
      btn.addEventListener("pointerenter", (ev) => {
        if (ev.pointerType === "mouse") {
          isHoverCard = true;
          selectedCardId = cid;
          btn.classList.add("selected");
          A.play.cardHover();
          showCardHelper(cid, btn);
        }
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
          // Slight delay so mouse can move onto the Helper popover CTA!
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
    const top = Math.max(44, cr.top - br.height - 12);
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;

    const arrowX = Math.max(18, Math.min(br.width - 28, cr.left + cr.width / 2 - left - 5));
    $("ch-arrow").style.left = `${arrowX}px`;

    // Link card hover/tap directly to its matching live market tile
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

    bar.querySelector(".tb-cancel").onclick = () => {
      A.play.tick();
      hideTargetBar();
    };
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
        ? `Tip: Your cards show +${bestEntry.v} on ${bestEntry.t}. Tap it to buy!`
        : `Tip: Tap any card below for its Helper Guide.`;
    } else if (view.turnIndex === 1) {
      $("coach-text").textContent = `Tip: Watch TAPE & stacks — rivals reveal cards by buying!`;
    } else {
      $("coach-text").textContent = `FINAL CALL: Last move before Closing Bell reveals all cards.`;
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
    $("right-drawer").classList.remove("hidden");
    renderTopBar(view);
    renderMarketStrip(view);
  }

  function openChatDrawer(tab) {
    hideCardHelper();
    activeDrawer = { kind: "CHAT", tab: tab || "CHAT" };
    if (activeDrawer.tab === "CHAT") chatUnread = 0;
    if (activeDrawer.tab === "TAPE") tapeUnread = 0;
    $("chat-toast").classList.add("hidden");
    updateUnreadBadges();
    renderDrawer();
    $("right-drawer").classList.remove("hidden");
    renderTopBar(getView());
  }

  function openDossierDrawer(playerId) {
    hideCardHelper();
    activeDrawer = { kind: "DOSSIER", playerId };
    renderDrawer();
    $("right-drawer").classList.remove("hidden");
  }

  function closeDrawer() {
    activeDrawer = null;
    $("right-drawer").classList.add("hidden");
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

      // Clamp selected lot
      const maxBuy = Math.min(Math.floor(me.cash / (price * 500)) * 500, Math.floor(poolLeft / 500) * 500);
      const maxSell = myShares;
      const maxAllowed = activeDrawer.side === "BUY" ? maxBuy : maxSell;
      let effQty = activeDrawer.qty === "MAX" ? maxAllowed : Math.min(activeDrawer.qty, maxAllowed);
      if (activeDrawer.side === "BUY" && effQty % 500 !== 0) effQty = Math.floor(effQty / 500) * 500;

      head.innerHTML =
        `<div style="min-width:0">` +
          `<div style="font-size:13px;font-weight:900;display:flex;align-items:center;gap:6px;">` +
            `<span style="width:9px;height:9px;border-radius:50%;background:${co.color}"></span>` +
            `${co.ticker} · ${escapeHtml(co.shortName)}` +
          `</div>` +
          `<div style="font-size:9.5px;color:var(--muted);">${escapeHtml(co.sector)}</div>` +
        `</div>` +
        `<button class="drawer-close" id="d-close">×</button>`;

      // Ownership segments
      const segs = view.players
        .filter((p) => p.shares[t] > 0)
        .map((p) => ({ name: p.name, color: p.color, qty: p.shares[t], pct: (p.shares[t] / thr.cap) * 100 }));
      const ctrl = view.controllers[t];
      let targetHint = "";
      if (ctrl && ctrl.playerId === "p0") {
        targetHint = ctrl.rank === "CHAIRMAN"
          ? "You hold 👑 Chairman Veto."
          : `${E.formatQty(Math.max(0, thr.chairman - myShares))} more for 👑 Chairman.`;
      } else if (myShares < thr.director) {
        targetHint = `${E.formatQty(thr.director - myShares)} more for ⭐ Director Veto.`;
      } else {
        targetHint = `${E.formatQty(Math.max(0, thr.chairman - myShares))} more for 👑 Chairman.`;
      }

      const orderTotal = effQty * price;
      const cashAfter = activeDrawer.side === "BUY" ? me.cash - orderTotal : me.cash + orderTotal;
      const canExec = myTurn && effQty > 0 && (activeDrawer.side === "BUY" ? me.cash >= orderTotal && poolLeft >= effQty : myShares >= effQty);

      body.innerHTML =
        `<div class="co-switcher">` +
          E.COMPANIES.map((c) => `<button class="co-sw-btn${c.ticker === t ? " active" : ""}" data-sw="${c.ticker}" style="--c:${c.color}">${c.ticker}</button>`).join("") +
        `</div>` +
        `<div class="co-desc">${escapeHtml(co.desc)}</div>` +
        `<div class="co-pills">` +
          `<span class="tiny-tag" style="background:rgba(255,255,255,0.08);color:#E2E8F0">${co.risk}</span>` +
          (isFrozen ? `<span class="tiny-tag frozen">🔒 FROZEN AT BELL</span>` : "") +
          (intel !== 0 ? `<span class="m-intel ${intel > 0 ? "pos" : "neg"}">YOUR INTEL: ${intel > 0 ? "+" : ""}${intel}</span>` : "") +
        `</div>` +
        `<div class="co-price-row">` +
          `<span class="co-big-price tabular">₹${price}</span>` +
          `<span style="font-size:10.5px;color:var(--muted)">You own <strong style="color:#fff">${E.formatQty(myShares)}</strong></span>` +
        `</div>` +
        `<div class="chart-box"><canvas id="candle-canvas"></canvas></div>` +
        `<div>` +
          `<div style="display:flex;justify-content:space-between;font-size:9.5px;color:var(--dim);margin-bottom:4px;font-weight:700;">` +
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
          `<div style="font-size:9.5px;color:var(--gold-bright);margin-top:4px;">${targetHint}</div>` +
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
          `<div class="os-row"><span>TOTAL</span><strong>${E.formatINR(orderTotal)}</strong></div>` +
          `<div class="os-row"><span>CASH AFTER</span><strong>${E.formatINR(cashAfter)}</strong></div>` +
        `</div>` +
        `<button class="btn-confirm${activeDrawer.side === "SELL" ? " sell" : ""}" id="btn-confirm-order"${canExec ? "" : " disabled"}>` +
          (!myTurn ? "WAITING FOR YOUR TURN" : effQty <= 0 ? (activeDrawer.side === "BUY" ? "INSUFFICIENT CASH / POOL" : "NO SHARES TO SELL") : `CONFIRM ${activeDrawer.side} ${E.formatQty(effQty)} ${t}`) +
        `</button>`;

      // Wire events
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
        requestAnimationFrame(() => C.drawCandlestickChart(cv, view.history[t], co.color));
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
          ? `<div style="font-size:11px;color:var(--dim);text-align:center;margin-top:20px;">Say hello or bluff the table!</div>`
          : `<div class="chat-list">` +
              msgs.map((m) =>
                `<div class="chat-row">` +
                  `<span class="chat-row-av" style="background:${m.color}">${escapeHtml(m.avatar)}</span>` +
                  `<div>` +
                    `<div class="chat-row-head"><span>${escapeHtml(m.name)}</span><span>${m.ts}</span></div>` +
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

        foot.querySelectorAll("[data-qc]").forEach((b) => {
          b.onclick = () => sendText(b.dataset.qc);
        });
        $("chat-send-btn").onclick = () => {
          const inp = $("chat-msg-in");
          sendText(inp.value);
          inp.value = "";
        };
        $("chat-msg-in").onkeydown = (ev) => {
          if (ev.key === "Enter") {
            sendText(ev.target.value);
            ev.target.value = "";
          }
        };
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
          `<span class="seat-avatar" style="background:${p.color};width:28px;height:28px">${escapeHtml(p.avatar)}</span>` +
          `<div>` +
            `<div style="font-size:13px;font-weight:900;">${escapeHtml(p.name)} · #${p.rank}</div>` +
            `<div style="font-size:9.5px;color:var(--muted);">${isYou ? "Your Portfolio" : (p.persona || "Trader") + " Bot"}</div>` +
          `</div>` +
        `</div>` +
        `<button class="drawer-close" id="d-close">×</button>`;
      $("d-close").onclick = closeDrawer;

      // Cards panel: own hand OR peekAll (QA) OR audited cards + face-down backs!
      let cardsHtml = "";
      if (p.hand) {
        cardsHtml = p.hand.map((c) => {
          const txt = c.kind === "PRICE" ? `${c.ticker} ${c.delta >= 0 ? "+" : ""}${c.delta}` : E.ACTION_META[c.action].shortTitle;
          return `<div class="mini-card revealed">${txt}</div>`;
        }).join("");
      } else {
        const revealed = p.auditedCards || [];
        const slots = [];
        for (let i = 0; i < p.cardCount; i++) {
          if (i < revealed.length) {
            const c = revealed[i];
            const txt = c.kind === "PRICE" ? `${c.ticker} ${c.delta >= 0 ? "+" : ""}${c.delta}` : E.ACTION_META[c.action].shortTitle;
            slots.push(`<div class="mini-card revealed">${txt}</div>`);
          } else {
            slots.push(`<div class="mini-card hidden-card">CF</div>`);
          }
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
              const mark = ctrl && ctrl.playerId === p.id ? (ctrl.rank === "CHAIRMAN" ? " 👑" : " ⭐") : "";
              return `<div class="os-row"><span style="color:${co.color};font-weight:800">${co.ticker}${mark}</span><strong>${q > 0 ? `${E.formatQty(q)} (${E.formatINR(q * view.prices[co.ticker])})` : "—"}</strong></div>`;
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

  // ====== ACTION DISPATCH & CHOREOGRAPHY ======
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
    const fid = Date.now() + Math.floor(Math.random() * 1000);
    floatingBadges[playerId] = { text, cls: cls || "", id: fid };
    setTimeout(() => {
      if (floatingBadges[playerId] && floatingBadges[playerId].id === fid) {
        delete floatingBadges[playerId];
      }
    }, 2400);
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
        FX.emitBellWave(bellEl, ev.isFinalRound ? "#EF4444" : "#EAB308");
        lastTradeBanner = { text: ev.isFinalRound ? "FINAL ROUND · 1.5× SWINGS!" : `ROUND ${ev.round} OPEN`, cls: "action" };
        for (let i = 0; i < 6; i++) setTimeout(() => A.play.cardDeal(), i * 70);
      } else if (ev.type === "ORDER_FILLED") {
        const seatEl = $("seat-" + ev.playerId);
        const co = E.COMPANY_MAP[ev.ticker];
        const p = view.players.find((x) => x.id === ev.playerId);
        const qtyTxt = E.formatQty(ev.qty);
        tapeUnread++;

        if (ev.side === "BUY") {
          A.play.orderBuy();
          FX.emitArc(bellEl, seatEl, co.color, `+${qtyTxt} ${ev.ticker}`);
          floatOnSeat(ev.playerId, `BUY +${qtyTxt} ${ev.ticker} @₹${ev.price}`, "");
          lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} BUY ${qtyTxt} ${ev.ticker} @₹${ev.price}`, cls: "" };
        } else {
          A.play.orderSell();
          FX.emitArc(seatEl, bellEl, "#EF4444", `-${qtyTxt} ${ev.ticker}`);
          floatOnSeat(ev.playerId, `SELL -${qtyTxt} ${ev.ticker} @₹${ev.price}`, "sell");
          lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} SELL ${qtyTxt} ${ev.ticker} @₹${ev.price}`, cls: "sell" };
        }
        if (ev.crowned) {
          setTimeout(() => {
            A.play.crown();
            FX.emitScreenFlash("#EAB308", 0.16);
          }, 220);
          toast(`${p.name} became ${ev.crowned === "CHAIRMAN" ? "👑 CHAIRMAN" : "⭐ DIRECTOR"} of ${ev.ticker}!`);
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
        tapeUnread++;
        if (p && p.isBot) { const l = B.getBanter(p, ev); if (l) pushChat(p, l); }
      } else if (ev.type === "BEAR_SHORT") {
        const p = view.players.find((x) => x.id === ev.playerId);
        A.play.short();
        FX.emitScreenFlash("#EF4444", 0.16);
        floatOnSeat(ev.playerId, `SHORT ${ev.ticker}`, "sell");
        lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} SHORTED ${ev.ticker}`, cls: "sell" };
        tapeUnread++;
        if (p && p.isBot) { const l = B.getBanter(p, ev); if (l) pushChat(p, l); }
      } else if (ev.type === "PROMOTER_RIGHTS") {
        const p = view.players.find((x) => x.id === ev.playerId);
        A.play.orderBuy();
        FX.emitArc(bellEl, $("seat-" + ev.playerId), "#10B981", `RIGHTS +${E.formatQty(ev.qty)}`);
        floatOnSeat(ev.playerId, `RIGHTS +${E.formatQty(ev.qty)} ${ev.ticker}`, "action");
        lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} RIGHTS ${ev.ticker} @₹${ev.halfPrice}`, cls: "action" };
        tapeUnread++;
        if (p && p.isBot) { const l = B.getBanter(p, ev); if (l) pushChat(p, l); }
      } else if (ev.type === "INSIDER_AUDIT") {
        const p = view.players.find((x) => x.id === ev.playerId);
        const tgt = view.players.find((x) => x.id === ev.targetPlayerId);
        A.play.audit();
        floatOnSeat(ev.playerId, `AUDIT → ${tgt.name}`, "action");
        lastTradeBanner = { text: `LAST: ${p.name.toUpperCase()} AUDITED ${tgt.name.toUpperCase()}`, cls: "action" };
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
        FX.emitBellWave(bellEl, "#EAB308");
        const hasSplit = ev.settlement.companyResults.some((r) => r.status === "SPLIT");
        const hasCrash = ev.settlement.companyResults.some((r) => r.status === "BANKRUPT");
        if (hasSplit) {
          setTimeout(() => {
            A.play.split();
            FX.emitConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 58);
            FX.emitScreenFlash("#EAB308", 0.28);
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
        if (view.phase === E.PHASE.VETO) showVetoModal(view.pendingVetoes[0]);
        return;
      }
      const delay = cfg.speed === 2 ? 420 : 950;
      botTimer = setTimeout(() => {
        if (modalMode || !matchStarted) return;
        const action = transport.computeBotAction(actorId);
        const res = transport.dispatch(actorId, action);
        if (res.ok) handleEvents(res.events);
        else {
          // Safeguard fallback so bots can never stall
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

  function closeModal() {
    modalMode = null;
    $("modal-generic").classList.add("hidden");
    scheduleNextStep();
  }

  function showAuditModal(target, cards, afterClose) {
    const html =
      `<div style="font-size:12px;color:var(--muted)">Secretly peeked inside <strong style="color:#fff">${escapeHtml(target.name)}'s</strong> hand! Only you can see these cards inside their seat dossier this round.</div>` +
      `<div style="display:flex;gap:12px;justify-content:center;padding:8px 0;">` +
        cards.map((c) => {
          const isP = c.kind === "PRICE";
          const co = isP ? E.COMPANY_MAP[c.ticker] : null;
          const m = !isP ? E.ACTION_META[c.action] : null;
          const acc = isP ? co.color : m.accent;
          const title = isP ? `${c.ticker}` : m.shortTitle;
          const sub = isP ? `${c.delta >= 0 ? "+" : ""}${c.delta}` : m.badge;
          return `<div class="game-card selected" style="--accent:${acc};transform:none;width:110px;height:130px;margin:0;cursor:default;">` +
            `<span class="c-top-tag">${escapeHtml(title)}</span>` +
            `<span class="c-icon" style="width:32px;height:32px">${isP ? ICONS[co.icon] : ICONS[c.action]}</span>` +
            `<span class="c-val ${isP ? (c.delta >= 0 ? "pos" : "neg") : "act"}" style="font-size:${isP ? "22px" : "13px"}">${sub}</span>` +
          `</div>`;
        }).join("") +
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
    const view = getView();
    const me = view.players.find((p) => p.id === "p0");
    const matching = me.hand.filter((c) => c.kind === "PRICE" && c.ticker === vetoInfo.ticker);
    const co = E.COMPANY_MAP[vetoInfo.ticker];

    const html =
      `<div style="font-size:12px;color:var(--muted)">You hold <strong style="color:var(--gold-bright)">${vetoInfo.rank === "CHAIRMAN" ? "👑 CHAIRMAN" : "⭐ DIRECTOR"}</strong> control of <strong style="color:${co.color}">${co.name}</strong>! Shred 1 matching card from your hand before Closing Bell (or keep all).</div>` +
      `<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding:8px 0;">` +
        matching.map((c) =>
          `<button class="game-card" data-shred="${c.id}" style="--accent:${c.delta >= 0 ? co.color : "#EF4444"};transform:none;width:98px;height:118px;margin:0;">` +
            `<span class="c-top-tag">${c.ticker}</span>` +
            `<span class="c-icon">${ICONS[co.icon]}</span>` +
            `<span class="c-val ${c.delta >= 0 ? "pos" : "neg"}">${c.delta >= 0 ? "+" : ""}${c.delta}</span>` +
          `</button>`
        ).join("") +
      `</div>`;

    openModal(
      "VETO",
      `BOARDROOM VETO · ${vetoInfo.ticker}`,
      html,
      `<button class="btn-pass" id="m-veto-skip">KEEP ALL</button>`,
      () => {
        closeModal();
        const res = transport.dispatch("p0", { type: "VETO", cardId: null });
        if (res.ok) handleEvents(res.events);
      }
    );
    $("modal-body").querySelectorAll("[data-shred]").forEach((btn) => {
      btn.onclick = () => {
        const cid = btn.dataset.shred;
        closeModal();
        const res = transport.dispatch("p0", { type: "VETO", cardId: cid });
        if (res.ok) handleEvents(res.events);
      };
    });
    $("m-veto-skip").onclick = () => {
      closeModal();
      const res = transport.dispatch("p0", { type: "VETO", cardId: null });
      if (res.ok) handleEvents(res.events);
    };
  }

  function showSettlementModal(s, isGameOver) {
    const byTicker = {};
    for (const co of E.COMPANIES) byTicker[co.ticker] = [];
    for (const rc of s.revealedCards) {
      if (rc.card.kind === "PRICE") {
        byTicker[rc.card.ticker].push(`${rc.card.delta >= 0 ? "+" : ""}${rc.card.delta}`);
      }
    }

    const tiles = s.companyResults.map((r) => {
      const co = E.COMPANY_MAP[r.ticker];
      const cls = r.status === "SPLIT" ? "split" : r.status === "BANKRUPT" ? "bankrupt" : r.status === "FROZEN" ? "frozen" : "";
      let badge = "";
      if (r.status === "SPLIT") badge = `<span class="st-tag" style="color:var(--gold-bright)">2-FOR-1 SPLIT!</span>`;
      else if (r.status === "BANKRUPT") badge = `<span class="st-tag" style="color:var(--red-bright)">BANKRUPT → RE-IPO</span>`;
      else if (r.status === "FROZEN") badge = `<span class="st-tag" style="color:var(--ice)">🔒 FROZEN</span>`;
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

    const notes = [];
    if (s.isFinalMania) notes.push(`🔥 1.5× Final Round Mania applied!`);
    for (const r of s.companyResults) {
      for (const res of r.rescued || []) {
        notes.push(`🛡️ ${res.name} Bailout Bond refunded ${E.formatINR(res.refund)} on ${r.ticker}!`);
      }
    }
    for (const d of s.dividends) notes.push(`💰 ${d.name} +${E.formatINR(d.pay)} (${d.ticker} dividend)`);
    for (const sh of s.shortResults) {
      if (sh.outcome === "WIN") notes.push(`📉 ${sh.name} SHORT ${sh.ticker} WON +${E.formatINR(sh.profit)}!`);
      else if (sh.outcome === "REFUND") notes.push(`🧊 ${sh.name} SHORT ${sh.ticker} refunded (frozen)`);
      else notes.push(`❌ ${sh.name} SHORT ${sh.ticker} lost ₹1.00L fee`);
    }
    for (const bi of s.bondInterest) notes.push(`🏦 ${bi.name} Bailout Bond interest +₹50K`);
    if (s.rbiCount > 0 || s.infCount > 0) {
      if (s.netMacro === 0) notes.push(`⚖️ RBI Windfall & Inflation Tax cancelled (0%)`);
      else notes.push(`${s.netMacro > 0 ? "📈 RBI Windfall" : "📉 Inflation Tax"}: ${s.netMacro > 0 ? "+" : ""}${Math.round(s.netMacro * 100)}% liquid cash`);
    }
    for (const ln of s.loans) notes.push(`🆘 ${ln.name} received ₹1.50L rescue loan`);

    const html =
      `<div class="settle-grid">${tiles}</div>` +
      (notes.length > 0
        ? `<div><span class="field-lbl">BELL SETTLEMENTS</span><div class="note-list">${notes.map((n) => `<span class="note-chip">${escapeHtml(n)}</span>`).join("")}</div></div>`
        : "");

    const proceed = () => {
      if (isGameOver) {
        const v = getView();
        showChronicleModal(v.finalSummary);
      } else {
        closeModal();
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
        `<td><strong style="color:${r.rank === 1 ? "var(--gold-bright)" : "#fff"}">#${r.rank}</strong></td>` +
        `<td><span style="color:${r.color};font-weight:800">${escapeHtml(r.name)}</span></td>` +
        `<td><span style="color:var(--muted);font-size:9.5px">${escapeHtml(r.title)}</span></td>` +
        `<td class="tabular">${r.majorityBonus > 0 ? "+" + E.formatINR(r.majorityBonus) : "—"}</td>` +
        `<td class="tabular"><strong style="color:${r.netWorth >= 10_000_000 ? "var(--gold-bright)" : "var(--green-bright)"}">${E.formatINR(r.netWorth)}</strong></td>` +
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
      closeModal();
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
        `<div class="os-row"><span>3. Boardroom Veto</span><strong>25% ⭐ Director / 50% 👑 Chairman shreds 1 card</strong></div>` +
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
    $("m-rules-ok").onclick = closeModal;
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
      `<div style="font-size:10px;color:var(--dim);line-height:1.35;">QA Lab helpers let you verify every animation &amp; rule on one device before shipping to SolverPro. Bots never cheat — turn on Peek to verify!</div>`;
    openModal("MENU", "SETTINGS & QA TEST LAB", html, `<button class="btn-trade" id="m-menu-ok">DONE</button>`);
    $("m-menu-ok").onclick = closeModal;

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
      toast("6 Action cards dealt to your hand!");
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
      closeModal();
      clearTimeout(botTimer);
      matchStarted = false;
      renderLobby();
      $("modal-lobby").classList.remove("hidden");
    };
  }

  // Android Hardware Back hook
  function handleHardwareBack() {
    if (!$("card-helper").classList.contains("hidden")) { hideCardHelper(); selectedCardId = null; renderHand(getView()); return true; }
    if (!$("target-bar").classList.contains("hidden")) { hideTargetBar(); return true; }
    if (activeDrawer) { closeDrawer(); return true; }
    if (modalMode === "RULES" || modalMode === "MENU" || modalMode === "AUDIT") { closeModal(); return true; }
    if (modalMode === "CHRONICLE") { closeModal(); matchStarted = false; renderLobby(); $("modal-lobby").classList.remove("hidden"); return true; }
    return false;
  }

  // ====== WIRE STATIC CONTROLS ======
  function init() {
    FX.init($("fx-canvas"));

    // Lobby controls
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

    // Topbar
    $("btn-speed").addEventListener("click", () => { A.play.tick(); cfg.speed = cfg.speed === 1 ? 2 : 1; $("btn-speed").textContent = `${cfg.speed}×`; $("btn-speed").classList.toggle("active", cfg.speed === 2); });
    $("btn-sound").addEventListener("click", () => { A.toggleMute(); $("btn-sound").textContent = A.isMuted() ? "🔇" : "🔊"; });
    $("btn-rules").addEventListener("click", () => { A.play.tick(); showRulesModal(); });
    $("btn-chat").addEventListener("click", () => {
      A.play.tick();
      if (activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "CHAT") closeDrawer();
      else openChatDrawer("CHAT");
    });
    $("btn-tape").addEventListener("click", () => {
      A.play.tick();
      if (activeDrawer && activeDrawer.kind === "CHAT" && activeDrawer.tab === "TAPE") closeDrawer();
      else openChatDrawer("TAPE");
    });
    $("btn-menu").addEventListener("click", () => { A.play.tick(); showMenuModal(); });

    // Center Bell click -> show News & status
    $("bell-hub").addEventListener("click", () => {
      const v = getView();
      if (!v) return;
      A.play.bell();
      FX.emitBellWave($("bell-hub"), "#EAB308");
      toast(v.news ? v.news.headline : "Floor is open!");
    });

    // Bottom Dock
    $("btn-pass").addEventListener("click", () => submitHumanAction({ type: "PASS" }));
    $("btn-trade").addEventListener("click", () => {
      A.play.tick();
      const v = getView();
      if (!v) return;
      // Smart default: open highest positive intel stock!
      const best = E.COMPANIES.map((c) => ({ t: c.ticker, v: v.myIntel[c.ticker] }))
        .sort((a, b) => b.v - a.v)[0];
      openTradeDrawer(best ? best.t : "CHAI");
    });
    $("coach-skip").addEventListener("click", () => {
      coachDismissed = true;
      $("coach-pill").classList.add("hidden");
    });
    $("chat-toast").addEventListener("click", () => openChatDrawer("CHAT"));

    // Dismiss card helper on tap outside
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

    // Hide hover helper when leaving popover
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

    // Keyboard Escape support on PC testing
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") handleHardwareBack();
    });

    // Keep helper card anchored cleanly on resize / rotate
    window.addEventListener("resize", () => {
      hideCardHelper();
      if (activeDrawer && activeDrawer.kind === "TRADE") {
        const cv = $("candle-canvas");
        const v = getView();
        if (cv && v) C.drawCandlestickChart(cv, v.history[activeDrawer.ticker], E.COMPANY_MAP[activeDrawer.ticker].color);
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
