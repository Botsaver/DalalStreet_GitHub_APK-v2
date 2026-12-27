/* Dalal Street - Non-Cheating AI Traders & Contextual Banter (UMD) */
(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./engine.js") : root.CFEngine);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CFBots = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (E) {
  "use strict";

  const BOT_ROSTER = [
    { id: "p1", name: "Vikram", isBot: true, persona: "SHARK",      avatar: "V", color: "#F59E0B" },
    { id: "p2", name: "Meera",  isBot: true, persona: "STRATEGIST", avatar: "M", color: "#10B981" },
    { id: "p3", name: "Kabir",  isBot: true, persona: "BLUFFER",    avatar: "K", color: "#8B5CF6" },
    { id: "p4", name: "Ananya", isBot: true, persona: "STRATEGIST", avatar: "A", color: "#EC4899" },
    { id: "p5", name: "Rohan",  isBot: true, persona: "SHARK",      avatar: "R", color: "#38BDF8" },
  ];

  function chooseBotAction(state, botId, rng) {
    const r = rng || Math.random;
    const view = E.getSanitizedView(state, botId);
    const me = view.players.find((p) => p.id === botId);
    if (!me || !me.hand) return { type: "PASS" };

    // Boardroom Veto decision
    if (view.phase === E.PHASE.VETO) {
      const v = view.pendingVetoes[0];
      if (!v) return { type: "VETO", cardId: null };
      const negs = me.hand
        .filter((c) => c.kind === "PRICE" && c.ticker === v.ticker && c.delta < 0)
        .sort((a, b) => a.delta - b.delta);
      if (negs.length > 0) {
        return { type: "VETO", cardId: negs[0].id };
      }
      return { type: "VETO", cardId: null };
    }

    const persona = me.persona || "STRATEGIST";
    const intel = { ...view.myIntel };
    for (const opp of view.players) {
      for (const c of opp.auditedCards || []) {
        if (c.kind === "PRICE") intel[c.ticker] += c.delta;
      }
    }

    // 1. Tactical Action Cards
    for (const card of me.hand) {
      if (card.kind !== "ACTION") continue;

      if (card.action === "CIRCUIT_FREEZE" && view.turnIndex >= 1) {
        const threat = E.COMPANIES
          .map((c) => ({ t: c.ticker, risk: intel[c.ticker] * Math.max(1, me.shares[c.ticker]) }))
          .filter((x) => !view.frozen.includes(x.t) && intel[x.t] <= -10 && me.shares[x.t] >= 4000)
          .sort((a, b) => a.risk - b.risk)[0];
        if (threat) return { type: "PLAY_CARD", cardId: card.id, ticker: threat.t };
      }

      if (card.action === "BEAR_SHORT" && me.cash >= E.SHORT_STAKE && view.turnIndex >= 1) {
        const tgt = E.COMPANIES
          .map((c) => ({ t: c.ticker, roi: intel[c.ticker] / Math.max(5, view.prices[c.ticker]) }))
          .filter((x) => !view.frozen.includes(x.t) && intel[x.t] <= -15)
          .sort((a, b) => a.roi - b.roi)[0];
        if (tgt) return { type: "PLAY_CARD", cardId: card.id, ticker: tgt.t };
      }

      if (card.action === "PROMOTER_RIGHTS" && view.turnIndex >= 1) {
        const tgt = E.COMPANIES
          .map((c) => {
            const half = Math.max(5, E.roundTo5(view.prices[c.ticker] * 0.5));
            return { t: c.ticker, half, roi: intel[c.ticker] / Math.max(5, view.prices[c.ticker]) };
          })
          .filter((x) => me.shares[x.t] >= 1000 && view.pools[x.t] >= 500 && me.cash >= x.half * 500 && intel[x.t] >= 0)
          .sort((a, b) => b.roi - a.roi)[0];
        if (tgt) return { type: "PLAY_CARD", cardId: card.id, ticker: tgt.t };
      }

      if (card.action === "INSIDER_AUDIT" && persona !== "STRATEGIST" && view.turnIndex === 0) {
        const rivals = view.players
          .filter((p) => p.id !== botId && (p.auditedCards || []).length === 0)
          .sort((a, b) => b.netWorth - a.netWorth);
        if (rivals.length > 0) {
          return { type: "PLAY_CARD", cardId: card.id, targetPlayerId: rivals[0].id };
        }
      }
    }

    // 2. Bluffer occasional Turn-1 decoy buy
    if (persona === "BLUFFER" && view.turnIndex === 0 && r() < 0.22 && me.cash >= 100_000) {
      const bait = E.COMPANIES.find(
        (c) =>
          !view.frozen.includes(c.ticker) &&
          intel[c.ticker] <= -15 &&
          view.pools[c.ticker] >= 1000 &&
          me.cash >= view.prices[c.ticker] * 1000
      );
      if (bait) return { type: "BUY", ticker: bait.ticker, qty: 1000 };
    }

    // 3. Sell clear losers before Closing Bell
    const dump = E.COMPANIES
      .map((c) => ({
        t: c.ticker,
        qty: me.shares[c.ticker],
        roi: intel[c.ticker] / Math.max(5, view.prices[c.ticker]),
      }))
      .filter(
        (x) =>
          x.qty > 0 &&
          !view.frozen.includes(x.t) &&
          (intel[x.t] <= -10 || view.prices[x.t] + intel[x.t] <= 5)
      )
      .sort((a, b) => a.roi - b.roi)[0];

    if (dump) return { type: "SELL", ticker: dump.t, qty: dump.qty };

    // 4. Buy highest expected % ROI stock
    const buys = E.COMPANIES
      .map((c) => {
        const t = c.ticker;
        const price = view.prices[t];
        const safety = persona === "STRATEGIST" && price <= 25 && intel[t] < 15 ? 0.5 : 1.0;
        return { t, price, score: (intel[t] / Math.max(5, price)) * safety };
      })
      .filter((x) => !view.frozen.includes(x.t) && view.pools[x.t] >= 1000 && x.score > 0)
      .sort((a, b) => b.score - a.score);

    if (buys.length > 0) {
      const pick = buys[0];
      const aggr = persona === "SHARK" ? 0.65 : persona === "BLUFFER" ? 0.5 : 0.42;
      let lot = Math.floor((me.cash * aggr) / (pick.price * 1000)) * 1000;
      lot = Math.min(lot, view.pools[pick.t]);
      lot = Math.floor(lot / 500) * 500;
      if (lot === 0 && me.cash >= pick.price * 1000 && view.pools[pick.t] >= 1000) lot = 1000;
      if (lot >= 500) return { type: "BUY", ticker: pick.t, qty: lot };
    }

    return { type: "PASS" };
  }

  function getBanter(bot, event) {
    if (!bot || !event) return null;
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    if (event.type === "ORDER_FILLED" && event.crowned) {
      return event.crowned === "CHAIRMAN"
        ? pick([`Chairman locked on ${event.ticker}.`, `Try taking my ${event.ticker} crown.`])
        : pick([`Director seat secured on ${event.ticker}.`, `Quietly climbing ${event.ticker}...`]);
    }
    if (event.type === "CIRCUIT_FREEZE") {
      return pick([`Freezing ${event.ticker}! Nice try.`, `Circuit locked on ${event.ticker}.`]);
    }
    if (event.type === "BEAR_SHORT") {
      return pick([`Shorting ${event.ticker}. Hope you hedged!`, `Bears are eating ${event.ticker} tonight.`]);
    }
    if (event.type === "INSIDER_AUDIT") {
      return pick([`Just checking your poker face...`, `Interesting hand you got there.`]);
    }
    if (event.type === "PROMOTER_RIGHTS") {
      return pick([`50% off ${event.ticker}? Yes please.`, `Rights issued. Loading up!`]);
    }
    if (event.type === "ORDER_FILLED" && event.side === "SELL" && event.qty >= 5000 && Math.random() < 0.45) {
      return pick([`Booking profit on ${event.ticker}.`, `Good luck holding ${event.ticker}!`]);
    }
    return null;
  }

  function getReplyToUser(userText, bot) {
    const low = (userText || "").toLowerCase();
    if (low.includes("bluff")) return `${bot.name}: Who, me? Watch the Closing Bell.`;
    if (low.includes("bull")) return `${bot.name}: Green candles only if you picked right!`;
    if (low.includes("audit")) return `${bot.name}: Bring the monocle — nothing to hide.`;
    if (low.includes("gg") || low.includes("good")) return `${bot.name}: May the smartest trader hit ₹1 Cr.`;
    const generic = [
      `Bold talk. Let's see the shares back it up.`,
      `Keep watching the tape 👀`,
      `I'm just here for the Chairman bonus.`,
    ];
    return generic[Math.floor(Math.random() * generic.length)];
  }

  return {
    BOT_ROSTER,
    chooseBotAction,
    getBanter,
    getReplyToUser,
  };
});
