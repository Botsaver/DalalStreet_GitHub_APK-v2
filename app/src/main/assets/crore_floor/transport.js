/* Dalal Street - Pluggable Match Transport (Local Bots v1 -> Cloudflare Room v2) */
(function (root) {
  "use strict";

  class LocalBotTransport {
    constructor(engine, bots) {
      this.engine = engine;
      this.bots = bots;
      this.state = null;
    }

    start(config) {
      const { state, events } = this.engine.createMatch(config);
      this.state = state;
      return events;
    }

    dispatch(playerId, action) {
      return this.engine.applyAction(this.state, playerId, action);
    }

    computeBotAction(botId) {
      return this.bots.chooseBotAction(this.state, botId);
    }

    nextRound() {
      return this.engine.proceedNextRound(this.state);
    }

    getView(viewerId, opts) {
      return this.engine.getSanitizedView(this.state, viewerId, opts);
    }

    getRawState() {
      return this.state;
    }
  }

  // Drop-in contract note for SolverPro voice-room integration:
  // class CloudflareRoomTransport implements start/dispatch/nextRound/getView over WebSocket.
  root.CFTransport = { LocalBotTransport };
})(typeof globalThis !== "undefined" ? globalThis : this);
