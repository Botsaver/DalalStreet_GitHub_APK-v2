/* Dalal Street - Pure Deterministic Rules Engine (UMD: Browser / WebView / Node / Worker) */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CFEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const START_CASH = 1_000_000;       // ₹10,00,000 (₹10.00L)
  const HAND_SIZE = 6;
  const TURNS_PER_ROUND = 3;
  const SHORT_STAKE = 200_000;        // ₹2.00L
  const SHORT_FAIL_FEE = 100_000;     // ₹1.00L
  const BOND_INTEREST = 50_000;       // ₹0.50L
  const MAJORITY_BONUS = 250_000;     // ₹2.50L
  const EMERGENCY_LOAN = 150_000;     // ₹1.50L
  const SPLIT_PRICE = 200;

  const PHASE = Object.freeze({
    TRADING: "TRADING",
    VETO: "VETO",
    SETTLED: "SETTLED",
    GAME_OVER: "GAME_OVER",
  });

  const COMPANIES = Object.freeze([
    { ticker: "CHAI", name: "ChaiVerse Labs",    shortName: "ChaiVerse",  sector: "Cloud Tea & Tech",       desc: "Hyper-caffeinated cloud tea chain & micro-café tech.",   ipo: 20,  color: "#F59E0B", risk: "High Risk",  icon: "chai" },
    { ticker: "TIFN", name: "TiffinJet Express", shortName: "TiffinJet",  sector: "Drone Dabba Logistics",  desc: "3-minute autonomous rooftop dabba & meal drone network.", ipo: 35,  color: "#06B6D4", risk: "Volatile",   icon: "tifn" },
    { ticker: "JUGA", name: "Jugaad Motors",     shortName: "Jugaad EV",  sector: "Solar Flying EVs",       desc: "Smart solar street autos & modular electric commuter pods.", ipo: 50, color: "#EAB308", risk: "Mid-Cap",    icon: "juga" },
    { ticker: "LADO", name: "LaddooPay FinTech", shortName: "LaddooPay",  sector: "Digital Gold & UPI",     desc: "Luxury instant payments, festive vaults & digital bullion.", ipo: 65, color: "#10B981", risk: "Steady",     icon: "lado" },
    { ticker: "BLNG", name: "BlingVault Jewels", shortName: "BlingVault", sector: "Lab Diamonds & Bullion", desc: "Royal lab-grown solitaire diamonds & tokenized gold.",    ipo: 80,  color: "#EF4444", risk: "Momentum",   icon: "blng" },
    { ticker: "ASTR", name: "AstroVibe AI",      shortName: "AstroVibe",  sector: "Orbit Satellites & AI",  desc: "Low-orbit satellite cloud mesh & neural media models.",    ipo: 100, color: "#8B5CF6", risk: "Blue-Chip",  icon: "astr" },
  ]);

  const COMPANY_MAP = Object.fromEntries(COMPANIES.map((c) => [c.ticker, c]));

  const ACTION_META = Object.freeze({
    PROMOTER_RIGHTS: {
      code: "RIGHTS",
      shortTitle: "RIGHTS",
      title: "Promoter Rights",
      badge: "ACTION",
      accent: "#10B981",
      when: "On Your Turn",
      summary: "Buy up to 50% extra shares of 1 company you already own at 50% discount.",
      tip: "Needs at least 1,000 shares owned, enough cash, and available pool shares.",
      needsTarget: "OWNED_STOCK",
      cta: "Pick Stock →",
    },
    CIRCUIT_FREEZE: {
      code: "FREEZE",
      shortTitle: "FREEZE",
      title: "Circuit Freeze",
      badge: "ACTION",
      accent: "#38BDF8",
      when: "On Your Turn",
      summary: "Locks 1 stock price for this entire round. Cancels all + / - cards and news on it at Closing Bell.",
      tip: "Trades still execute at the locked price — save your holdings or block a rival's pump.",
      needsTarget: "STOCK",
      cta: "Use Card →",
    },
    BAILOUT_BOND: {
      code: "BOND",
      shortTitle: "BOND",
      title: "Bailout Bond",
      badge: "PASSIVE",
      accent: "#60A5FA",
      when: "Hold in Hand",
      summary: "If any stock you own crashes to ₹0 (Bankrupt), auto-refunds 100% of your highest-value crashed holding at open price.",
      tip: "Unused bonds pay ₹50K interest automatically at Closing Bell.",
      needsTarget: "NONE",
      cta: null,
    },
    RBI_WINDFALL: {
      code: "RBI",
      shortTitle: "+10% ₹",
      title: "RBI Windfall",
      badge: "MACRO",
      accent: "#34D399",
      when: "Auto at Bell",
      summary: "Adds +10% bonus to every player's liquid cash at Closing Bell.",
      tip: "Keep spare cash liquid this round to gain more than rivals. Cancels with Inflation Tax.",
      needsTarget: "NONE",
      cta: null,
    },
    INFLATION_TAX: {
      code: "TAX",
      shortTitle: "-10% ₹",
      title: "Inflation Tax",
      badge: "MACRO",
      accent: "#FB7185",
      when: "Auto at Bell",
      summary: "Removes -10% from every player's uninvested liquid cash at Closing Bell. Shares stay untouched.",
      tip: "Park idle cash inside safe stocks before Turn 3 ends. Cancels with RBI Windfall.",
      needsTarget: "NONE",
      cta: null,
    },
    INSIDER_AUDIT: {
      code: "AUDIT",
      shortTitle: "AUDIT",
      title: "Insider Audit",
      badge: "ACTION",
      accent: "#A78BFA",
      when: "On Your Turn",
      summary: "Secretly peek at 2 random cards inside any opponent's hand right now.",
      tip: "Only you can see the flipped cards inside their seat dossier for the rest of the round.",
      needsTarget: "PLAYER",
      cta: "Audit Rival →",
    },
    BEAR_SHORT: {
      code: "SHORT",
      shortTitle: "SHORT",
      title: "Bear Short Ticket",
      badge: "ACTION",
      accent: "#F87171",
      when: "On Your Turn",
      summary: "Stake ₹2.00L betting 1 stock drops at Closing Bell. Earn 2× the % drop in cash profit; lose ₹1.00L fee if flat or up.",
      tip: "Refunds full ₹2.00L if the stock is frozen. Deadly when holding -20 or -25 cards.",
      needsTarget: "STOCK",
      cta: "Pick Target →",
    },
  });

  function roundTo5(val) {
    const sign = val < 0 ? -1 : 1;
    const r = sign * Math.round(Math.abs(val) / 5) * 5;
    return r === 0 ? 0 : r;
  }

  function formatINR(amount, compact = true) {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? "-" : "";
    if (!compact) {
      return sign + "₹" + Math.round(abs).toLocaleString("en-IN");
    }
    if (abs >= 10_000_000) {
      return sign + "₹" + (abs / 10_000_000).toFixed(2) + " Cr";
    }
    if (abs >= 100_000) {
      const l = abs / 100_000;
      return sign + "₹" + (l >= 100 ? l.toFixed(0) : l.toFixed(2).replace(/\.00$/, "")) + "L";
    }
    if (abs >= 1_000) {
      return sign + "₹" + (abs / 1_000).toFixed(abs % 1_000 === 0 ? 0 : 1) + "K";
    }
    return sign + "₹" + Math.round(abs);
  }

  function formatQty(qty) {
    if (qty >= 1000) {
      const k = qty / 1000;
      return (k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)) + "K";
    }
    return String(qty);
  }

  function getThresholds(state, ticker) {
    const cap = state.poolCaps[ticker] || state.basePool;
    return {
      cap,
      director: Math.round(cap * 0.25),
      chairman: Math.round(cap * 0.50),
      majorityMin: Math.round(cap * 0.125),
    };
  }

  function getCardHelper(card, currentPrice, isFinalRound) {
    if (!card) return null;
    if (card.kind === "ACTION") {
      const m = ACTION_META[card.action];
      return {
        ...m,
        impact: null,
        targetTicker: null,
      };
    }
    const co = COMPANY_MAP[card.ticker];
    const sign = card.delta >= 0 ? "+" : "";
    const eff = isFinalRound ? roundTo5(card.delta * 1.5) : card.delta;
    const effSign = eff >= 0 ? "+" : "";
    const base = typeof currentPrice === "number" ? currentPrice : co.ipo;
    const proj = base + eff;
    let outcomeNote = `Alone: ₹${base} → ₹${Math.max(0, proj)}`;
    if (proj <= 0) outcomeNote += " (Bankrupt Risk!)";
    else if (proj >= SPLIT_PRICE) outcomeNote += " (Split Zone!)";

    const maniaText = isFinalRound ? ` (${effSign}₹${eff} with 1.5× Final Mania!)` : "";
    return {
      title: `${co.shortName} ${sign}${card.delta}`,
      badge: card.delta >= 0 ? "BULL INTEL" : "BEAR INTEL",
      accent: co.color,
      when: "Secret Intel",
      summary: `Shifts ${card.ticker} by ${sign}₹${card.delta}${maniaText} when revealed at Closing Bell. ${outcomeNote}.`,
      tip: card.delta >= 0
        ? `Buy ${card.ticker} quietly before rivals catch on — or steal Chairman to protect upside.`
        : `Dump ${card.ticker}, lock it with Freeze, or bet against it with Bear Short.`,
      needsTarget: "QUICK_TRADE",
      targetTicker: card.ticker,
      impact: eff,
      cta: `Trade ${card.ticker} →`,
    };
  }

  function buildDeck() {
    const deck = [];
    let seq = 1;
    // 90 price cards (15 per company: slight natural bull drift)
    const priceDeltas = [25, 20, 20, 15, 15, 10, 10, 5, -5, -10, -10, -15, -15, -20, -25];
    for (const co of COMPANIES) {
      for (const delta of priceDeltas) {
        deck.push({ id: `c_${seq++}`, kind: "PRICE", ticker: co.ticker, delta });
      }
    }
    // 18 action cards
    const actions = [
      ["PROMOTER_RIGHTS", 3],
      ["CIRCUIT_FREEZE", 3],
      ["BAILOUT_BOND", 3],
      ["RBI_WINDFALL", 2],
      ["INFLATION_TAX", 2],
      ["INSIDER_AUDIT", 3],
      ["BEAR_SHORT", 2],
    ];
    for (const [action, count] of actions) {
      for (let i = 0; i < count; i++) {
        deck.push({ id: `c_${seq++}`, kind: "ACTION", action });
      }
    }
    return deck; // 108 total
  }

  function shuffle(arr, rng) {
    const copy = arr.slice();
    const r = rng || Math.random;
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getPlayer(state, playerId) {
    return state.players.find((p) => p.id === playerId) || null;
  }

  function getNetWorth(state, player) {
    let total = player.cash - player.loan;
    for (const co of COMPANIES) {
      total += player.shares[co.ticker] * state.prices[co.ticker];
    }
    return total;
  }

  function getMyIntelMap(state, playerId) {
    const player = getPlayer(state, playerId);
    const intel = {};
    for (const co of COMPANIES) intel[co.ticker] = 0;
    if (state.news && state.news.type === "DELTA") {
      intel[state.news.ticker] += state.news.value;
    }
    if (player) {
      for (const c of player.hand) {
        if (c.kind === "PRICE") intel[c.ticker] += c.delta;
      }
    }
    return intel;
  }

  function updateBoardroomTimestamps(state, ticker, player) {
    const thr = getThresholds(state, ticker);
    const qty = player.shares[ticker];
    const dirMap = state.reachedDirAt[ticker];
    const chairMap = state.reachedChairAt[ticker];

    if (qty >= thr.director) {
      if (!dirMap[player.id]) dirMap[player.id] = state.orderSeq++;
    } else {
      delete dirMap[player.id];
    }

    if (qty >= thr.chairman) {
      if (!chairMap[player.id]) chairMap[player.id] = state.orderSeq++;
    } else {
      delete chairMap[player.id];
    }
  }

  function getBoardroomController(state, ticker) {
    const thr = getThresholds(state, ticker);
    const chairs = state.players.filter((p) => p.shares[ticker] >= thr.chairman);
    if (chairs.length === 1) return { playerId: chairs[0].id, rank: "CHAIRMAN" };
    if (chairs.length >= 2) return null; // 50/50 stalemate

    const dirs = state.players.filter((p) => p.shares[ticker] >= thr.director);
    if (dirs.length === 0) return null;
    if (dirs.length === 1) return { playerId: dirs[0].id, rank: "DIRECTOR" };

    dirs.sort(
      (a, b) =>
        (state.reachedDirAt[ticker][a.id] || Infinity) -
        (state.reachedDirAt[ticker][b.id] || Infinity)
    );
    return { playerId: dirs[0].id, rank: "DIRECTOR" };
  }

  function getActiveActorId(state) {
    if (state.phase === PHASE.TRADING) return state.turnOrder[state.orderIndex];
    if (state.phase === PHASE.VETO) return state.pendingVetoes[0] ? state.pendingVetoes[0].playerId : null;
    return null;
  }

  function logTape(state, entry) {
    const rec = {
      id: state.orderSeq++,
      round: state.round,
      turn: Math.min(TURNS_PER_ROUND, state.turnIndex + 1),
      ts: Date.now(),
      ...entry,
    };
    state.tape.unshift(rec);
    if (state.tape.length > 80) state.tape.length = 80;
    return rec;
  }

  function createMatch(options) {
    const opts = options || {};
    const playerDefs = opts.players || [
      { id: "p0", name: "You",    isBot: false, avatar: "Y", color: "#06B6D4" },
      { id: "p1", name: "Vikram", isBot: true,  persona: "SHARK",      avatar: "V", color: "#F59E0B" },
      { id: "p2", name: "Meera",  isBot: true,  persona: "STRATEGIST", avatar: "M", color: "#10B981" },
      { id: "p3", name: "Kabir",  isBot: true,  persona: "BLUFFER",    avatar: "K", color: "#8B5CF6" },
    ];
    if (playerDefs.length < 2 || playerDefs.length > 6) {
      throw new Error("DALAL STREET supports 2 to 6 players.");
    }

    const totalRounds = opts.totalRounds || 10;
    const finalMania = opts.finalMania !== undefined ? Boolean(opts.finalMania) : true;
    const rng = opts.rng || Math.random;
    const basePool = playerDefs.length <= 4 ? 40_000 : 60_000;

    const prices = {};
    const openPrices = {};
    const pools = {};
    const poolCaps = {};
    const history = {};
    const reachedDirAt = {};
    const reachedChairAt = {};
    const roundActivity = {};

    for (const co of COMPANIES) {
      prices[co.ticker] = co.ipo;
      openPrices[co.ticker] = co.ipo;
      pools[co.ticker] = basePool;
      poolCaps[co.ticker] = basePool;
      history[co.ticker] = [{ round: 0, open: co.ipo, high: co.ipo, low: co.ipo, close: co.ipo }];
      reachedDirAt[co.ticker] = {};
      reachedChairAt[co.ticker] = {};
      roundActivity[co.ticker] = [];
    }

    const state = {
      round: 1,
      totalRounds,
      finalMania,
      phase: PHASE.TRADING,
      basePool,
      orderSeq: 1,
      turnOrder: playerDefs.map((p) => p.id),
      turnIndex: 0,
      orderIndex: 0,
      prices,
      openPrices,
      pools,
      poolCaps,
      history,
      reachedDirAt,
      reachedChairAt,
      roundActivity,
      frozen: [],
      shorts: [],
      news: null,
      tape: [],
      pendingVetoes: [],
      lastSettlement: null,
      audits: {},
      chat: [],
      players: playerDefs.map((p) => {
        const shares = {};
        const avgCost = {};
        for (const co of COMPANIES) {
          shares[co.ticker] = 0;
          avgCost[co.ticker] = 0;
        }
        return {
          id: p.id,
          name: p.name,
          isBot: Boolean(p.isBot),
          persona: p.persona || null,
          avatar: p.avatar || (p.name ? p.name[0].toUpperCase() : "T"),
          color: p.color || "#38BDF8",
          cash: START_CASH,
          loan: 0,
          shares,
          avgCost,
          hand: [],
          lastMove: null,
          nwHistory: [START_CASH],
          stats: {
            splitsRidden: 0,
            crashesHit: 0,
            bestCrashLoss: 0,
            bestCrashTicker: null,
            bestSingleGainPct: 0,
            bestSingleGainTicker: null,
            bestSabotageProfit: 0,
            bestSabotageDesc: null,
            dividendsEarned: 0,
            actionsPlayed: 0,
            vetoesUsed: 0,
          },
        };
      }),
      finalSummary: null,
    };

    const events = startRound(state, rng);
    return { state, events };
  }

  function startRound(state, rng) {
    const r = rng || Math.random;
    const events = [];
    state.phase = PHASE.TRADING;
    state.turnIndex = 0;
    state.orderIndex = 0;
    state.frozen = [];
    state.shorts = [];
    state.pendingVetoes = [];
    state.lastSettlement = null;
    state.audits = {};
    state.openPrices = { ...state.prices };

    for (const co of COMPANIES) {
      state.roundActivity[co.ticker] = [];
    }

    if (state.round > 1) {
      const first = state.turnOrder.shift();
      state.turnOrder.push(first);
    }

    const newsCo = COMPANIES[Math.floor(r() * COMPANIES.length)];
    const isDiv = r() < 0.25;
    if (isDiv) {
      state.news = {
        ticker: newsCo.ticker,
        type: "DIV",
        value: 5,
        headline: `${newsCo.shortName} declares ₹5/share cash dividend!`,
      };
    } else {
      const choices = [10, 15, -10, -15];
      const value = choices[Math.floor(r() * choices.length)];
      const verbsPos = ["order boom", "mega contract", "EV subsidy"];
      const verbsNeg = ["supply crunch", "regulatory probe", "delay alert"];
      const pool = value > 0 ? verbsPos : verbsNeg;
      const phrase = pool[Math.floor(r() * pool.length)];
      state.news = {
        ticker: newsCo.ticker,
        type: "DELTA",
        value,
        headline: `${newsCo.shortName} ${phrase}: ${value > 0 ? "+" : ""}₹${value} public swing`,
      };
    }

    const deck = shuffle(buildDeck(), r);
    for (const p of state.players) {
      p.hand = deck.splice(0, HAND_SIZE);
      p.lastMove = null;
      state.audits[p.id] = {};
    }

    const isFinal = state.round === state.totalRounds && state.finalMania;
    const tape = logTape(state, {
      playerId: "SYS",
      name: "EXCHANGE",
      kind: "NEWS",
      ticker: state.news.ticker,
      text: isFinal ? `FINAL ROUND 1.5× • ${state.news.headline}` : `NEWS: ${state.news.headline}`,
    });

    events.push({
      type: "ROUND_START",
      round: state.round,
      isFinalRound: isFinal,
      news: state.news,
      turnOrder: state.turnOrder.slice(),
      tape,
    });
    return events;
  }

  function applyAction(state, playerId, action, rng) {
    const r = rng || Math.random;
    if (state.phase === PHASE.VETO) {
      return applyVeto(state, playerId, action && action.cardId ? action.cardId : null);
    }
    if (state.phase !== PHASE.TRADING) {
      return { ok: false, error: "Trading floor is closed." };
    }
    const activeId = getActiveActorId(state);
    if (playerId !== activeId) {
      return { ok: false, error: "Not your turn." };
    }

    const p = getPlayer(state, playerId);
    if (!p) return { ok: false, error: "Unknown player." };
    const events = [];

    if (action.type === "PASS") {
      p.lastMove = { kind: "PASS", label: "PASS" };
      const tape = logTape(state, { playerId, name: p.name, kind: "PASS", text: "passed turn" });
      events.push({ type: "PASS", playerId, tape });
    } else if (action.type === "BUY") {
      const ticker = action.ticker;
      const qty = Math.floor(action.qty || 0);
      if (!COMPANY_MAP[ticker]) return { ok: false, error: "Unknown stock." };
      if (qty <= 0 || qty % 500 !== 0) return { ok: false, error: "Choose a valid lot (multiple of 500)." };
      if (state.pools[ticker] < qty) return { ok: false, error: `Only ${formatQty(state.pools[ticker])} left in pool.` };

      const price = state.prices[ticker];
      const total = price * qty;
      if (p.cash < total) return { ok: false, error: `Need ${formatINR(total)} cash.` };

      const prevCtrl = getBoardroomController(state, ticker);
      const prevShares = p.shares[ticker];
      const newCostBasis = prevShares * p.avgCost[ticker] + total;

      p.cash -= total;
      p.shares[ticker] += qty;
      p.avgCost[ticker] = newCostBasis / p.shares[ticker];
      state.pools[ticker] -= qty;
      updateBoardroomTimestamps(state, ticker, p);
      const newCtrl = getBoardroomController(state, ticker);

      state.roundActivity[ticker].push({ playerId, name: p.name, color: p.color, side: "BUY", qty });

      const crowned =
        newCtrl && newCtrl.playerId === playerId && (!prevCtrl || prevCtrl.playerId !== playerId || prevCtrl.rank !== newCtrl.rank)
          ? newCtrl.rank
          : null;

      p.lastMove = {
        kind: "BUY",
        ticker,
        qty,
        price,
        total,
        crowned,
        label: `BUY +${formatQty(qty)} ${ticker}`,
      };
      const tape = logTape(state, {
        playerId,
        name: p.name,
        kind: "BUY",
        ticker,
        qty,
        price,
        total,
        badge: crowned,
        text: `BUY ${formatQty(qty)} ${ticker} @ ₹${price}${crowned ? " • " + crowned : ""}`,
      });

      events.push({
        type: "ORDER_FILLED",
        side: "BUY",
        playerId,
        ticker,
        qty,
        price,
        total,
        poolLeft: state.pools[ticker],
        crowned,
        tape,
      });
    } else if (action.type === "SELL") {
      const ticker = action.ticker;
      const qty = Math.floor(action.qty || 0);
      if (!COMPANY_MAP[ticker]) return { ok: false, error: "Unknown stock." };
      if (qty <= 0 || qty > p.shares[ticker]) return { ok: false, error: "Not enough shares owned." };
      if (qty % 500 !== 0 && qty !== p.shares[ticker]) {
        return { ok: false, error: "Sell in multiples of 500 or sell all." };
      }

      const price = state.prices[ticker];
      const total = price * qty;
      const costBase = p.avgCost[ticker] || price;
      const pctGain = costBase > 0 ? ((price - costBase) / costBase) * 100 : 0;
      if (pctGain > p.stats.bestSingleGainPct) {
        p.stats.bestSingleGainPct = Math.round(pctGain);
        p.stats.bestSingleGainTicker = ticker;
      }

      p.cash += total;
      p.shares[ticker] -= qty;
      if (p.shares[ticker] === 0) p.avgCost[ticker] = 0;
      state.pools[ticker] += qty;
      updateBoardroomTimestamps(state, ticker, p);

      state.roundActivity[ticker].push({ playerId, name: p.name, color: p.color, side: "SELL", qty });

      p.lastMove = {
        kind: "SELL",
        ticker,
        qty,
        price,
        total,
        label: `SELL -${formatQty(qty)} ${ticker}`,
      };
      const tape = logTape(state, {
        playerId,
        name: p.name,
        kind: "SELL",
        ticker,
        qty,
        price,
        total,
        text: `SELL ${formatQty(qty)} ${ticker} @ ₹${price}`,
      });
      events.push({
        type: "ORDER_FILLED",
        side: "SELL",
        playerId,
        ticker,
        qty,
        price,
        total,
        poolLeft: state.pools[ticker],
        tape,
      });
    } else if (action.type === "PLAY_CARD") {
      const idx = p.hand.findIndex((c) => c.id === action.cardId);
      if (idx === -1) return { ok: false, error: "Card not in hand." };
      const card = p.hand[idx];
      if (card.kind !== "ACTION") return { ok: false, error: "Only Action cards are played on your turn." };

      if (card.action === "CIRCUIT_FREEZE") {
        const ticker = action.ticker;
        if (!COMPANY_MAP[ticker]) return { ok: false, error: "Select a valid company." };
        if (state.frozen.includes(ticker)) return { ok: false, error: `${ticker} is already frozen.` };
        state.frozen.push(ticker);
        p.hand.splice(idx, 1);
        p.stats.actionsPlayed++;
        p.lastMove = { kind: "ACTION", ticker, label: `FREEZE ${ticker}` };
        const tape = logTape(state, {
          playerId,
          name: p.name,
          kind: "ACTION",
          ticker,
          badge: "FREEZE",
          text: `FREEZE ${ticker} @ ₹${state.prices[ticker]}`,
        });
        events.push({ type: "CIRCUIT_FREEZE", playerId, ticker, tape });
      } else if (card.action === "BEAR_SHORT") {
        const ticker = action.ticker;
        if (!COMPANY_MAP[ticker]) return { ok: false, error: "Select a valid company." };
        if (p.cash < SHORT_STAKE) return { ok: false, error: "Need ₹2.00L liquid cash to open a Short." };
        p.cash -= SHORT_STAKE;
        state.shorts.push({ playerId, ticker, stake: SHORT_STAKE });
        p.hand.splice(idx, 1);
        p.stats.actionsPlayed++;
        p.lastMove = { kind: "ACTION", ticker, label: `SHORT ${ticker}` };
        const tape = logTape(state, {
          playerId,
          name: p.name,
          kind: "ACTION",
          ticker,
          badge: "SHORT",
          text: `SHORT ${ticker} (₹2.00L stake)`,
        });
        events.push({ type: "BEAR_SHORT", playerId, ticker, stake: SHORT_STAKE, tape });
      } else if (card.action === "PROMOTER_RIGHTS") {
        const ticker = action.ticker;
        if (!COMPANY_MAP[ticker] || p.shares[ticker] < 1000) {
          return { ok: false, error: "Own at least 1,000 shares of that stock." };
        }
        const halfPrice = Math.max(5, roundTo5(state.prices[ticker] * 0.5));
        const maxExtra = Math.floor(p.shares[ticker] / 2 / 500) * 500;
        const afford = Math.floor(p.cash / (halfPrice * 500)) * 500;
        const poolAvail = Math.floor(state.pools[ticker] / 500) * 500;
        const qty = Math.min(maxExtra, afford, poolAvail);
        if (qty < 500) return { ok: false, error: "Insufficient cash or bank pool for Promoter Rights." };

        const prevCtrl = getBoardroomController(state, ticker);
        const cost = qty * halfPrice;
        const newBasis = p.shares[ticker] * p.avgCost[ticker] + cost;
        p.cash -= cost;
        p.shares[ticker] += qty;
        p.avgCost[ticker] = newBasis / p.shares[ticker];
        state.pools[ticker] -= qty;
        updateBoardroomTimestamps(state, ticker, p);
        const newCtrl = getBoardroomController(state, ticker);
        const crowned =
          newCtrl && newCtrl.playerId === playerId && (!prevCtrl || prevCtrl.playerId !== playerId || prevCtrl.rank !== newCtrl.rank)
            ? newCtrl.rank
            : null;

        state.roundActivity[ticker].push({ playerId, name: p.name, color: p.color, side: "BUY", qty });
        p.hand.splice(idx, 1);
        p.stats.actionsPlayed++;
        p.lastMove = { kind: "ACTION", ticker, label: `RIGHTS +${formatQty(qty)} ${ticker}` };
        const tape = logTape(state, {
          playerId,
          name: p.name,
          kind: "ACTION",
          ticker,
          badge: crowned || "RIGHTS",
          text: `RIGHTS +${formatQty(qty)} ${ticker} @ ₹${halfPrice} (50% OFF)`,
        });
        events.push({ type: "PROMOTER_RIGHTS", playerId, ticker, qty, halfPrice, cost, crowned, tape });
      } else if (card.action === "INSIDER_AUDIT") {
        const target = getPlayer(state, action.targetPlayerId);
        if (!target || target.id === playerId) return { ok: false, error: "Pick another trader to audit." };
        const peek = shuffle(target.hand, r).slice(0, 2);
        state.audits[playerId][target.id] = peek.map((c) => ({ ...c }));
        p.hand.splice(idx, 1);
        p.stats.actionsPlayed++;
        p.lastMove = { kind: "ACTION", label: `AUDIT → ${target.name}` };
        const tape = logTape(state, {
          playerId,
          name: p.name,
          kind: "ACTION",
          targetPlayerId: target.id,
          badge: "AUDIT",
          text: `AUDIT → ${target.name}`,
        });
        events.push({
          type: "INSIDER_AUDIT",
          playerId,
          targetPlayerId: target.id,
          revealedCards: peek.map((c) => ({ ...c })),
          tape,
        });
      } else {
        return { ok: false, error: "This card activates automatically — hold it in your hand." };
      }
    } else {
      return { ok: false, error: `Unknown action: ${action.type}` };
    }

    // Advance turn pointer
    state.orderIndex++;
    if (state.orderIndex >= state.turnOrder.length) {
      state.orderIndex = 0;
      state.turnIndex++;
    }

    if (state.turnIndex >= TURNS_PER_ROUND) {
      events.push(...enterVetoOrSettle(state));
    }

    return { ok: true, events };
  }

  function enterVetoOrSettle(state) {
    const vetoes = [];
    for (const co of COMPANIES) {
      if (state.frozen.includes(co.ticker)) continue;
      const ctrl = getBoardroomController(state, co.ticker);
      if (!ctrl) continue;
      const owner = getPlayer(state, ctrl.playerId);
      const hasMatching = owner.hand.some((c) => c.kind === "PRICE" && c.ticker === co.ticker);
      if (hasMatching) {
        vetoes.push({ ticker: co.ticker, playerId: ctrl.playerId, rank: ctrl.rank });
      }
    }

    if (vetoes.length > 0) {
      state.phase = PHASE.VETO;
      state.pendingVetoes = vetoes;
      return [{ type: "VETO_WINDOW", queue: vetoes.map((v) => ({ ...v })) }];
    }
    return settleRound(state);
  }

  function applyVeto(state, playerId, cardId) {
    const current = state.pendingVetoes[0];
    if (!current || current.playerId !== playerId) {
      return { ok: false, error: "No veto waiting for you." };
    }
    const p = getPlayer(state, playerId);
    const events = [];

    if (cardId) {
      const idx = p.hand.findIndex(
        (c) => c.id === cardId && c.kind === "PRICE" && c.ticker === current.ticker
      );
      if (idx === -1) return { ok: false, error: `Choose a ${current.ticker} card to shred.` };
      const [shredded] = p.hand.splice(idx, 1);
      p.stats.vetoesUsed++;
      if (shredded.delta < 0) {
        const saved = Math.abs(shredded.delta) * p.shares[current.ticker];
        if (saved > p.stats.bestSabotageProfit) {
          p.stats.bestSabotageProfit = saved;
          p.stats.bestSabotageDesc = `${current.rank} vetoed ${current.ticker} ${shredded.delta}`;
        }
      }
      const tape = logTape(state, {
        playerId,
        name: p.name,
        kind: "ACTION",
        ticker: current.ticker,
        badge: "VETO",
        text: `${current.rank} shredded a ${current.ticker} card`,
      });
      events.push({ type: "VETO_SHRED", playerId, ticker: current.ticker, rank: current.rank, card: shredded, tape });
    } else {
      events.push({ type: "VETO_SKIP", playerId, ticker: current.ticker });
    }

    state.pendingVetoes.shift();
    if (state.pendingVetoes.length === 0) {
      events.push(...settleRound(state));
    }
    return { ok: true, events };
  }

  function settleRound(state) {
    const events = [];
    const isFinalMania = state.round === state.totalRounds && state.finalMania;
    const mult = isFinalMania ? 1.5 : 1.0;
    const openPrices = { ...state.prices };
    const deltas = {};
    for (const co of COMPANIES) deltas[co.ticker] = 0;

    if (state.news && state.news.type === "DELTA") {
      deltas[state.news.ticker] += state.news.value;
    }

    const revealedCards = [];
    let rbiCount = 0;
    let infCount = 0;
    const bondHolders = [];

    for (const p of state.players) {
      for (const c of p.hand) {
        revealedCards.push({ playerId: p.id, name: p.name, card: { ...c } });
        if (c.kind === "PRICE") {
          deltas[c.ticker] += c.delta;
        } else if (c.action === "RBI_WINDFALL") {
          rbiCount++;
        } else if (c.action === "INFLATION_TAX") {
          infCount++;
        } else if (c.action === "BAILOUT_BOND") {
          bondHolders.push({ player: p, used: false });
        }
      }
    }

    // Track sabotage savings for frozen stocks
    for (const t of state.frozen) {
      const fDelta = roundTo5(deltas[t] * mult);
      if (fDelta < 0) {
        const freezer = state.tape.find((x) => x.round === state.round && x.badge === "FREEZE" && x.ticker === t);
        if (freezer) {
          const fp = getPlayer(state, freezer.playerId);
          if (fp) {
            const saved = Math.abs(fDelta) * fp.shares[t];
            if (saved > fp.stats.bestSabotageProfit) {
              fp.stats.bestSabotageProfit = saved;
              fp.stats.bestSabotageDesc = `Froze ${t} avoiding ${fDelta}`;
            }
          }
        }
      }
    }

    // Pre-compute bankrupt tickers so Bailout Bond saves the HIGHEST-VALUE crashed holding per holder!
    const bankruptTickers = [];
    for (const co of COMPANIES) {
      const t = co.ticker;
      if (state.frozen.includes(t)) continue;
      const finalDelta = roundTo5(deltas[t] * mult);
      if (openPrices[t] + finalDelta <= 0) bankruptTickers.push(t);
    }

    const rescuedMap = {};
    for (const b of bondHolders) {
      if (bankruptTickers.length === 0) continue;
      let bestTicker = null;
      let bestVal = 0;
      for (const t of bankruptTickers) {
        const val = b.player.shares[t] * openPrices[t];
        if (val > bestVal) {
          bestVal = val;
          bestTicker = t;
        }
      }
      if (bestTicker && bestVal > 0) {
        b.player.cash += bestVal;
        b.player.shares[bestTicker] = 0;
        b.used = true;
        if (!rescuedMap[bestTicker]) rescuedMap[bestTicker] = [];
        rescuedMap[bestTicker].push({ playerId: b.player.id, name: b.player.name, refund: bestVal });
      }
    }

    const companyResults = [];

    for (const co of COMPANIES) {
      const t = co.ticker;
      const prev = openPrices[t];
      const rawDelta = deltas[t];

      if (state.frozen.includes(t)) {
        state.history[t].push({ round: state.round, open: prev, high: prev, low: prev, close: prev, frozen: true });
        companyResults.push({
          ticker: t,
          prev,
          rawDelta,
          delta: 0,
          close: prev,
          status: "FROZEN",
          rescued: [],
        });
        continue;
      }

      const finalDelta = roundTo5(rawDelta * mult);
      const nextPrice = prev + finalDelta;

      if (nextPrice <= 0) {
        for (const p of state.players) {
          if (p.shares[t] > 0) {
            const lost = p.shares[t] * prev;
            p.stats.crashesHit++;
            if (lost > p.stats.bestCrashLoss) {
              p.stats.bestCrashLoss = lost;
              p.stats.bestCrashTicker = t;
            }
          }
          p.shares[t] = 0;
          p.avgCost[t] = 0;
          updateBoardroomTimestamps(state, t, p);
        }
        state.prices[t] = co.ipo;
        state.pools[t] = state.basePool;
        state.poolCaps[t] = state.basePool;
        state.history[t].push({ round: state.round, open: prev, high: prev, low: 0, close: co.ipo, bankrupt: true });
        logTape(state, {
          playerId: "SYS",
          name: "EXCHANGE",
          kind: "CRASH",
          ticker: t,
          text: `${t} BANKRUPT (₹${prev}→₹0)! Re-IPOs @ ₹${co.ipo}`,
        });
        companyResults.push({
          ticker: t,
          prev,
          rawDelta,
          delta: finalDelta,
          close: co.ipo,
          status: "BANKRUPT",
          rescued: rescuedMap[t] || [],
        });
      } else if (nextPrice >= SPLIT_PRICE) {
        const splitClose = Math.max(5, roundTo5(nextPrice / 2));
        for (const p of state.players) {
          if (p.shares[t] > 0) {
            const gainPct = p.avgCost[t] > 0 ? ((nextPrice - p.avgCost[t]) / p.avgCost[t]) * 100 : 100;
            if (gainPct > p.stats.bestSingleGainPct) {
              p.stats.bestSingleGainPct = Math.round(gainPct);
              p.stats.bestSingleGainTicker = t;
            }
            p.shares[t] *= 2;
            p.avgCost[t] = p.avgCost[t] / 2;
            p.stats.splitsRidden++;
          }
        }
        state.pools[t] *= 2;
        state.poolCaps[t] *= 2;
        for (const p of state.players) updateBoardroomTimestamps(state, t, p);
        state.prices[t] = splitClose;
        state.history[t].push({ round: state.round, open: prev, high: nextPrice, low: prev, close: splitClose, split: true });
        logTape(state, {
          playerId: "SYS",
          name: "EXCHANGE",
          kind: "SPLIT",
          ticker: t,
          text: `${t} 2-FOR-1 SPLIT! ₹${nextPrice}→₹${splitClose} (Shares 2×)`,
        });
        companyResults.push({
          ticker: t,
          prev,
          rawDelta,
          delta: finalDelta,
          preSplit: nextPrice,
          close: splitClose,
          status: "SPLIT",
          rescued: [],
        });
      } else {
        state.prices[t] = nextPrice;
        for (const p of state.players) {
          if (p.shares[t] > 0 && p.avgCost[t] > 0) {
            const gainPct = ((nextPrice - p.avgCost[t]) / p.avgCost[t]) * 100;
            if (gainPct > p.stats.bestSingleGainPct) {
              p.stats.bestSingleGainPct = Math.round(gainPct);
              p.stats.bestSingleGainTicker = t;
            }
          }
        }
        state.history[t].push({
          round: state.round,
          open: prev,
          high: Math.max(prev, nextPrice),
          low: Math.min(prev, nextPrice),
          close: nextPrice,
        });
        companyResults.push({
          ticker: t,
          prev,
          rawDelta,
          delta: finalDelta,
          close: nextPrice,
          status: "NORMAL",
          rescued: [],
        });
      }
    }

    // Dividends
    const dividends = [];
    if (state.news && state.news.type === "DIV" && !state.frozen.includes(state.news.ticker)) {
      const t = state.news.ticker;
      for (const p of state.players) {
        if (p.shares[t] > 0) {
          const pay = p.shares[t] * state.news.value;
          p.cash += pay;
          p.stats.dividendsEarned += pay;
          dividends.push({ playerId: p.id, name: p.name, ticker: t, pay });
        }
      }
    }

    // Bear Short Tickets settle
    const shortResults = [];
    for (const s of state.shorts) {
      const p = getPlayer(state, s.playerId);
      if (state.frozen.includes(s.ticker)) {
        p.cash += s.stake;
        shortResults.push({ ...s, name: p.name, outcome: "REFUND", profit: 0 });
      } else {
        const res = companyResults.find((r) => r.ticker === s.ticker);
        const effClose = res.status === "BANKRUPT" ? 0 : res.status === "SPLIT" ? res.preSplit : res.close;
        const drop = openPrices[s.ticker] - effClose;
        if (drop > 0) {
          const pct = drop / Math.max(1, openPrices[s.ticker]);
          const profit = Math.round(s.stake * pct * 2);
          p.cash += s.stake + profit;
          if (profit > p.stats.bestSabotageProfit) {
            p.stats.bestSabotageProfit = profit;
            p.stats.bestSabotageDesc = `Shorted ${s.ticker} (-${Math.round(pct * 100)}%)`;
          }
          shortResults.push({ ...s, name: p.name, outcome: "WIN", profit, dropPct: Math.round(pct * 100) });
        } else {
          p.cash += s.stake - SHORT_FAIL_FEE;
          shortResults.push({ ...s, name: p.name, outcome: "LOSS", profit: -SHORT_FAIL_FEE, dropPct: 0 });
        }
      }
    }

    // Unused Bailout Bonds pay ₹50K interest
    const bondInterest = [];
    for (const b of bondHolders) {
      if (!b.used) {
        b.player.cash += BOND_INTEREST;
        bondInterest.push({ playerId: b.player.id, name: b.player.name, amount: BOND_INTEREST });
      }
    }

    // Macro cash cards (RBI Windfall vs Inflation Tax)
    const rawMacro = (rbiCount - infCount) * 0.10;
    const netMacro = Math.max(-0.5, rawMacro);
    const macroChanges = [];
    if (rbiCount > 0 || infCount > 0) {
      if (netMacro !== 0) {
        for (const p of state.players) {
          const deltaCash = Math.round(p.cash * netMacro);
          p.cash = Math.max(0, p.cash + deltaCash);
          macroChanges.push({ playerId: p.id, name: p.name, deltaCash });
        }
      }
    }

    // Emergency Loan safety net
    const loans = [];
    for (const p of state.players) {
      const totalShares = COMPANIES.reduce((acc, c) => acc + p.shares[c.ticker], 0);
      if (p.cash === 0 && totalShares === 0) {
        p.cash += EMERGENCY_LOAN;
        p.loan += EMERGENCY_LOAN;
        loans.push({ playerId: p.id, name: p.name, amount: EMERGENCY_LOAN });
      }
      p.nwHistory.push(getNetWorth(state, p));
    }

    state.lastSettlement = {
      round: state.round,
      multiplier: mult,
      isFinalMania,
      news: state.news,
      revealedCards,
      companyResults,
      dividends,
      shortResults,
      bondInterest,
      rbiCount,
      infCount,
      netMacro,
      macroChanges,
      loans,
    };

    if (state.round >= state.totalRounds) {
      finalizeMatch(state);
      events.push({ type: "CLOSING_BELL", settlement: state.lastSettlement });
      events.push({ type: "GAME_OVER", summary: state.finalSummary });
    } else {
      state.phase = PHASE.SETTLED;
      events.push({ type: "CLOSING_BELL", settlement: state.lastSettlement });
    }
    return events;
  }

  function proceedNextRound(state, rng) {
    if (state.phase !== PHASE.SETTLED) return { ok: false, error: "Round not settled yet." };
    state.round++;
    return { ok: true, events: startRound(state, rng) };
  }

  function pickTitle(p, rank, nw) {
    if (rank === 1 && nw >= 10_000_000) return "Crorepati Legend";
    if (rank === 1) return "Dalal Floor Boss";
    if (p.stats.bestSabotageProfit >= 150_000) return "Bear Assassin";
    if (p.stats.splitsRidden >= 2) return "Split Rider";
    if (p.stats.dividendsEarned >= 100_000) return "Dividend Queen";
    if (p.stats.actionsPlayed >= 3) return "Syndicate Operator";
    if (p.stats.crashesHit >= 2) return "Crash Survivor";
    return "Diamond Hands";
  }

  function finalizeMatch(state) {
    const bonuses = {};
    for (const p of state.players) bonuses[p.id] = 0;
    const majorityWinners = [];

    for (const co of COMPANIES) {
      const t = co.ticker;
      const thr = getThresholds(state, t);
      const maxS = Math.max(...state.players.map((p) => p.shares[t]));
      if (maxS >= thr.majorityMin) {
        const winners = state.players.filter((p) => p.shares[t] === maxS);
        const split = Math.floor(MAJORITY_BONUS / winners.length);
        for (const w of winners) {
          w.cash += split;
          bonuses[w.id] += split;
        }
        majorityWinners.push({
          ticker: t,
          shares: maxS,
          winners: winners.map((w) => ({ id: w.id, name: w.name })),
          bonusEach: split,
        });
      }
    }

    // Sync final nwHistory snapshot after Majority Tycoon bonuses are added
    for (const p of state.players) {
      if (p.nwHistory.length > 0) {
        p.nwHistory[p.nwHistory.length - 1] = getNetWorth(state, p);
      }
    }

    const rankings = state.players
      .map((p) => ({
        id: p.id,
        name: p.name,
        color: p.color,
        avatar: p.avatar,
        netWorth: getNetWorth(state, p),
        cash: p.cash,
        loan: p.loan,
        majorityBonus: bonuses[p.id],
        nwHistory: p.nwHistory.slice(),
        stats: { ...p.stats },
      }))
      .sort((a, b) => b.netWorth - a.netWorth)
      .map((r, i) => ({
        ...r,
        rank: i + 1,
        title: pickTitle(getPlayer(state, r.id), i + 1, r.netWorth),
      }));

    // Dynamic chronicle awards
    const multibagger = rankings.slice().sort((a, b) => b.stats.bestSingleGainPct - a.stats.bestSingleGainPct)[0];
    const sabotage = rankings.slice().sort((a, b) => b.stats.bestSabotageProfit - a.stats.bestSabotageProfit)[0];
    const wipeout = rankings.slice().sort((a, b) => b.stats.bestCrashLoss - a.stats.bestCrashLoss)[0];

    const awards = [];
    if (multibagger && multibagger.stats.bestSingleGainPct > 0) {
      awards.push({
        label: "BIGGEST MULTIBAGGER",
        player: multibagger.name,
        detail: `+${multibagger.stats.bestSingleGainPct}% on ${multibagger.stats.bestSingleGainTicker}`,
      });
    }
    if (sabotage && sabotage.stats.bestSabotageProfit > 0) {
      awards.push({
        label: "COLDEST SABOTAGE",
        player: sabotage.name,
        detail: `${sabotage.stats.bestSabotageDesc} (${formatINR(sabotage.stats.bestSabotageProfit)})`,
      });
    }
    if (wipeout && wipeout.stats.bestCrashLoss > 0) {
      awards.push({
        label: "WORST WIPEOUT",
        player: wipeout.name,
        detail: `Lost ${formatINR(wipeout.stats.bestCrashLoss)} in ${wipeout.stats.bestCrashTicker} crash`,
      });
    }

    state.phase = PHASE.GAME_OVER;
    state.finalSummary = { rankings, majorityWinners, awards };
  }

  // Zero-leak snapshot for UI and future multiplayer clients
  function getSanitizedView(state, viewerId, options) {
    const peekAll = options && options.peekAll;
    const controllers = {};
    const thresholds = {};
    for (const co of COMPANIES) {
      controllers[co.ticker] = getBoardroomController(state, co.ticker);
      thresholds[co.ticker] = getThresholds(state, co.ticker);
    }

    const rankings = state.players
      .map((p) => ({ id: p.id, nw: getNetWorth(state, p) }))
      .sort((a, b) => b.nw - a.nw);
    const rankMap = {};
    rankings.forEach((r, idx) => { rankMap[r.id] = idx + 1; });

    return {
      round: state.round,
      totalRounds: state.totalRounds,
      finalMania: state.finalMania,
      isFinalRound: state.round === state.totalRounds && state.finalMania,
      phase: state.phase,
      turnIndex: state.turnIndex,
      activeActorId: getActiveActorId(state),
      turnOrder: state.turnOrder.slice(),
      prices: { ...state.prices },
      openPrices: { ...state.openPrices },
      pools: { ...state.pools },
      poolCaps: { ...state.poolCaps },
      thresholds,
      controllers,
      roundActivity: state.roundActivity,
      frozen: state.frozen.slice(),
      shorts: state.shorts.map((s) => ({ ...s })),
      news: state.news ? { ...state.news } : null,
      history: state.history,
      tape: state.tape.slice(0, 40),
      pendingVetoes: state.pendingVetoes.map((v) => ({ ...v })),
      lastSettlement: state.lastSettlement,
      finalSummary: state.finalSummary,
      myIntel: getMyIntelMap(state, viewerId),
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        persona: p.persona,
        avatar: p.avatar,
        color: p.color,
        cash: p.cash,
        loan: p.loan,
        shares: { ...p.shares },
        avgCost: { ...p.avgCost },
        netWorth: getNetWorth(state, p),
        rank: rankMap[p.id],
        lastMove: p.lastMove ? { ...p.lastMove } : null,
        cardCount: p.hand.length,
        hand: p.id === viewerId || peekAll ? p.hand.map((c) => ({ ...c })) : undefined,
        auditedCards: (state.audits[viewerId] && state.audits[viewerId][p.id]) || [],
        nwHistory: p.nwHistory.slice(),
      })),
    };
  }

  // QA Test Lab helpers (for single-device testing only)
  function qaForceSplit(state, ticker) {
    const t = ticker || "ASTR";
    const p0 = state.players[0];
    if (p0.shares[t] < 2000) {
      const add = Math.min(2000, state.pools[t]);
      p0.shares[t] += add;
      p0.avgCost[t] = state.prices[t];
      state.pools[t] -= add;
    }
    state.prices[t] = 190;
    state.news = { ticker: t, type: "DELTA", value: 20, headline: `[QA] ${t} rocket incoming (+20)` };
    return true;
  }

  function qaForceBankrupt(state, ticker) {
    const t = ticker || "CHAI";
    const p0 = state.players[0];
    if (p0.shares[t] < 2000) {
      const add = Math.min(2000, state.pools[t]);
      p0.shares[t] += add;
      p0.avgCost[t] = state.prices[t];
      state.pools[t] -= add;
    }
    state.prices[t] = 15;
    state.news = { ticker: t, type: "DELTA", value: -25, headline: `[QA] ${t} crash test (-25)` };
    return true;
  }

  function qaDealAllActions(state, playerId) {
    const p = getPlayer(state, playerId);
    if (!p) return false;
    p.hand = [
      { id: `qa_1_${state.orderSeq++}`, kind: "ACTION", action: "CIRCUIT_FREEZE" },
      { id: `qa_2_${state.orderSeq++}`, kind: "ACTION", action: "INSIDER_AUDIT" },
      { id: `qa_3_${state.orderSeq++}`, kind: "ACTION", action: "BEAR_SHORT" },
      { id: `qa_4_${state.orderSeq++}`, kind: "ACTION", action: "PROMOTER_RIGHTS" },
      { id: `qa_5_${state.orderSeq++}`, kind: "ACTION", action: "BAILOUT_BOND" },
      { id: `qa_6_${state.orderSeq++}`, kind: "ACTION", action: "RBI_WINDFALL" },
    ];
    return true;
  }

  function qaJumpFinalRound(state) {
    state.round = state.totalRounds;
    state.turnIndex = 0;
    state.orderIndex = 0;
    return true;
  }

  return {
    START_CASH,
    HAND_SIZE,
    TURNS_PER_ROUND,
    SHORT_STAKE,
    SHORT_FAIL_FEE,
    BOND_INTEREST,
    MAJORITY_BONUS,
    EMERGENCY_LOAN,
    SPLIT_PRICE,
    PHASE,
    COMPANIES,
    COMPANY_MAP,
    ACTION_META,
    roundTo5,
    formatINR,
    formatQty,
    getThresholds,
    getCardHelper,
    buildDeck,
    createMatch,
    getPlayer,
    getNetWorth,
    getMyIntelMap,
    getBoardroomController,
    getActiveActorId,
    applyAction,
    proceedNextRound,
    getSanitizedView,
    qaForceSplit,
    qaForceBankrupt,
    qaDealAllActions,
    qaJumpFinalRound,
  };
});
