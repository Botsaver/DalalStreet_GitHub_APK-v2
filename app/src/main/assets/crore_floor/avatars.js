/* Dalal Street v4 - Trader Portraits, 3D Share Plaques, Gold ₹ Bullion Bars & Sculpted Card Map */
(function (root) {
  "use strict";

  function hexToRgba(hex, alpha) {
    const h = String(hex || "#D4AF37").replace("#", "");
    const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const n = parseInt(full, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }

  function shadeHex(hex, amt) {
    const h = String(hex || "#D4AF37").replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return `#${clamp(((n >> 16) & 255) + amt).toString(16).padStart(2, "0")}${clamp(((n >> 8) & 255) + amt).toString(16).padStart(2, "0")}${clamp((n & 255) + amt).toString(16).padStart(2, "0")}`;
  }

  // Maps every Price & Action card in the 108-card deck to its real sculpted WebP art plate + frame alloy
  const CARD_ART = {
    CIRCUIT_FREEZE:  { img: "img/act_freeze.webp",   frame: "platinum", gem: "#7DD3FC", sub: "LOCK 1 STOCK" },
    INSIDER_AUDIT:   { img: "img/act_audit.webp",    frame: "gold",     gem: "#C084FC", sub: "PEEK 2 CARDS" },
    BEAR_SHORT:      { img: "img/act_short.webp",    frame: "crimson",  gem: "#F87171", sub: "2× DROP PROFIT" },
    PROMOTER_RIGHTS: { img: "img/act_rights.webp",   frame: "emerald",  gem: "#34D399", sub: "50% OFF SHARES" },
    BAILOUT_BOND:    { img: "img/act_bond.webp",     frame: "sapphire", gem: "#60A5FA", sub: "CRASH REFUND" },
    RBI_WINDFALL:    { img: "img/act_windfall.webp", frame: "gold",     gem: "#FACC15", sub: "ALL CASH +10%" },
    INFLATION_TAX:   { img: "img/act_tax.webp",      frame: "copper",   gem: "#FB7185", sub: "ALL CASH -10%" },
  };

  const COMPANY_ART = {
    CHAI: { bull: "img/co_chai_bull.webp", bear: "img/co_chai_bear.webp", frameBull: "amber",   gem: "#F59E0B" },
    TIFN: { bull: "img/co_tifn_bull.webp", bear: "img/co_tifn_bull.webp", frameBull: "cyan",    gem: "#22D3EE" },
    JUGA: { bull: "img/co_juga_bull.webp", bear: "img/co_juga_bull.webp", frameBull: "gold",    gem: "#FACC15" },
    LADO: { bull: "img/co_lado_bull.webp", bear: "img/co_lado_bull.webp", frameBull: "emerald", gem: "#34D399" },
    BLNG: { bull: "img/co_blng_bull.webp", bear: "img/co_blng_bull.webp", frameBull: "ruby",    gem: "#FB7185" },
    ASTR: { bull: "img/co_astr_bull.webp", bear: "img/co_astr_bear.webp", frameBull: "violet",  gem: "#A78BFA" },
  };

  function getCardVisual(card) {
    if (!card) return { img: "img/card_back.webp", frame: "gold", gem: "#FACC15", sub: "", isBearTint: false };
    if (card.kind === "ACTION") {
      return { ...(CARD_ART[card.action] || CARD_ART.CIRCUIT_FREEZE), isBearTint: false };
    }
    const co = COMPANY_ART[card.ticker] || COMPANY_ART.CHAI;
    const isNeg = card.delta < 0;
    const img = isNeg ? co.bear : co.bull;
    const isBearTint = isNeg && co.bear === co.bull;
    return {
      img,
      frame: isNeg ? "crimson" : co.frameBull,
      gem: isNeg ? "#EF4444" : co.gem,
      sub: isNeg ? `DROP -₹${Math.abs(card.delta)}` : `SURGE +₹${card.delta}`,
      isBearTint,
    };
  }

  // Stylized vector trader portraits
  function avatarSVG(id, name, accent) {
    const key = String(id || "").toLowerCase();
    const bgA = shadeHex(accent || "#D4AF37", -95);
    const bgB = shadeHex(accent || "#D4AF37", -45);
    const uid = `av_${key}_${(name || "x").replace(/[^a-z0-9]/gi, "").slice(0, 4)}`;

    const presets = {
      p0: { skin: "#D8A37E", hair: "#1B1E28", suit: "#14242F", shirt: "#F1F5F9", tie: "#EAB308", style: "short_slick", beard: true,  glasses: false, woman: false, earring: false },
      p1: { skin: "#C99068", hair: "#181A22", suit: "#292318", shirt: "#F1F5F9", tie: "#F59E0B", style: "side_part",   beard: true,  glasses: true,  woman: false, earring: false },
      p2: { skin: "#D59C76", hair: "#1C1821", suit: "#142925", shirt: "#E2E8F0", tie: "#10B981", style: "long_wave",   beard: false, glasses: false, woman: true,  earring: true  },
      p3: { skin: "#C58962", hair: "#211C28", suit: "#221A31", shirt: "#CBD5E1", tie: "#8B5CF6", style: "messy_top",   beard: true,  glasses: false, woman: false, earring: false },
      p4: { skin: "#DAA580", hair: "#1A1520", suit: "#2C1826", shirt: "#F1F5F9", tie: "#EC4899", style: "sleek_bob",   beard: false, glasses: false, woman: true,  earring: true  },
      p5: { skin: "#D39B74", hair: "#191E2A", suit: "#142333", shirt: "#F8FAFC", tie: "#38BDF8", style: "short_slick", beard: false, glasses: true,  woman: false, earring: false },
    };
    const p = presets[key] || presets.p0;
    const hairBack = p.woman
      ? (p.style === "long_wave"
          ? `<path d="M16 42 C14 20 22 10 32 10 C42 10 50 20 48 42 L51 56 L13 56 Z" fill="${p.hair}"/>`
          : `<path d="M16 39 C15 19 22 11 32 11 C42 11 49 19 48 39 L49 48 L15 48 Z" fill="${p.hair}"/>`)
      : "";
    const hairFront = p.woman
      ? `<path d="M18 30 C19 18 25 14 33 14 C40 14 45 19 46 28 C42 23 36 22 31 24 C25 26 21 25 18 30 Z" fill="${p.hair}"/>`
      : `<path d="M19 28 C19 18 24 13 32 13 C40 13 45 18 45 28 C42 22 37 20 32 20 C27 20 22 22 19 28 Z" fill="${p.hair}"/>`;
    const beard = p.beard
      ? `<path d="M21 34 C22 44 26 47 32 47 C38 47 42 44 43 34 C41 39 37 42 32 42 C27 42 23 39 21 34 Z" fill="${p.hair}" fill-opacity="0.72"/>` +
        `<path d="M27 39.5 Q32 38 37 39.5" stroke="${p.hair}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`
      : "";
    const glasses = p.glasses
      ? `<g fill="none" stroke="#E2E8F0" stroke-width="1.25"><rect x="23" y="29.5" width="7.2" height="4.8" rx="1.6"/><rect x="33.8" y="29.5" width="7.2" height="4.8" rx="1.6"/><path d="M30.2 31.6h3.6"/></g>`
      : "";
    const earrings = p.earring
      ? `<circle cx="19.8" cy="36.2" r="1.4" fill="#FACC15"/><circle cx="44.2" cy="36.2" r="1.4" fill="#FACC15"/>`
      : "";
    const collar = p.woman
      ? `<path d="M10 64 C11 53 19 48 27 47 L32 55 L37 47 C45 48 53 53 54 64 Z" fill="${p.suit}"/>` +
        `<path d="M27 47 L32 57 L37 47 L34.5 46 L32 50 L29.5 46 Z" fill="${p.shirt}"/>` +
        `<circle cx="32" cy="52" r="1.3" fill="#FACC15"/>`
      : `<path d="M9 64 C10 52 19 47 26 46 L32 56 L38 46 C45 47 54 52 55 64 Z" fill="${p.suit}"/>` +
        `<path d="M26 46 L32 57 L38 46 L35 45.5 L32 50.5 L29 45.5 Z" fill="${p.shirt}"/>` +
        `<path d="M30.6 50.5 L33.4 50.5 L34.2 61 L32 63 L29.8 61 Z" fill="${p.tie}"/>`;

    return (
      `<svg viewBox="0 0 64 64" width="64" height="64" class="av-svg" aria-hidden="true">` +
        `<defs><linearGradient id="${uid}_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgB}"/><stop offset="100%" stop-color="${bgA}"/></linearGradient>` +
        `<clipPath id="${uid}_clip"><circle cx="32" cy="32" r="30"/></clipPath></defs>` +
        `<circle cx="32" cy="32" r="31" fill="url(#${uid}_bg)"/>` +
        `<g clip-path="url(#${uid}_clip)">` +
          hairBack +
          `<rect x="27.2" y="42" width="9.6" height="8" rx="4" fill="${shadeHex(p.skin, -18)}"/>` +
          collar +
          `<circle cx="20.2" cy="33.5" r="2.7" fill="${shadeHex(p.skin, -12)}"/><circle cx="43.8" cy="33.5" r="2.7" fill="${shadeHex(p.skin, -12)}"/>` +
          earrings +
          `<ellipse cx="32" cy="32" rx="11.6" ry="13.4" fill="${p.skin}"/>` +
          hairFront +
          `<circle cx="26.7" cy="31.9" r="1.55" fill="#161820"/><circle cx="37.3" cy="31.9" r="1.55" fill="#161820"/>` +
          `<circle cx="27.2" cy="31.3" r="0.45" fill="#FFFFFF"/><circle cx="37.8" cy="31.3" r="0.45" fill="#FFFFFF"/>` +
          beard + glasses +
        `</g>` +
        `<circle cx="32" cy="32" r="30.5" fill="none" stroke="${hexToRgba(accent || "#EAB308", 0.8)}" stroke-width="2"/>` +
      `</svg>`
    );
  }

  // 3D Rounded Ceramic-and-Foil Rectangular Share Plaque Stack (matches Screenshot 329!)
  function sharePlaqueSVG(ticker, qty, color, crownRank) {
    const layers = qty >= 30000 ? 6 : qty >= 20000 ? 5 : qty >= 15000 ? 4 : qty >= 10000 ? 3 : qty >= 5000 ? 2 : 1;
    const step = 3.2;
    const pw = 36;
    const ph = 18;
    const thick = 3.2;
    const W = 44;
    const crownPad = crownRank === "CHAIRMAN" ? 11 : 2;
    const topBaseY = crownPad + (layers - 1) * step;
    const H = topBaseY + ph + thick + 4;

    const sideDark = shadeHex(color, -72);
    const sideEdge = shadeHex(color, -32);
    const topBright = shadeHex(color, 22);
    const borderCol = crownRank === "CHAIRMAN" ? "#FDE047" : shadeHex(color, 55);
    const qtyLbl = qty >= 1000 ? `${(qty / 1000) % 1 === 0 ? qty / 1000 : (qty / 1000).toFixed(1)}K` : String(qty);

    let stack = `<rect x="3" y="${topBaseY + 3}" width="${pw + 2}" height="${ph + thick}" rx="5" fill="rgba(0,0,0,0.62)"/>`;
    for (let i = 0; i < layers; i++) {
      const y = topBaseY - i * step;
      const isTop = i === layers - 1;
      stack +=
        `<rect x="4" y="${y + thick}" width="${pw}" height="${ph}" rx="4.5" fill="${sideDark}" stroke="rgba(0,0,0,0.45)" stroke-width="0.6"/>` +
        `<rect x="4" y="${y}" width="${pw}" height="${ph}" rx="4.5" fill="${isTop ? color : sideEdge}" stroke="${isTop ? borderCol : "rgba(255,255,255,0.16)"}" stroke-width="${isTop ? "1.1" : "0.5"}"/>`;
      if (isTop) {
        stack +=
          `<rect x="6" y="${y + 1.5}" width="${pw - 4}" height="${ph - 3}" rx="3" fill="${topBright}" fill-opacity="0.22" stroke="rgba(255,255,255,0.4)" stroke-width="0.55"/>` +
          `<text x="${4 + pw / 2}" y="${y + 8.3}" text-anchor="middle" font-size="6.8" font-weight="900" fill="#0B0E14" letter-spacing="0.3">${ticker}</text>` +
          `<text x="${4 + pw / 2}" y="${y + 15.2}" text-anchor="middle" font-size="6.4" font-weight="900" fill="#FFFFFF">${qtyLbl}</text>`;
      }
    }

    // Floating gleaming 24k Gold Crown directly above Chairman stack!
    const topY = topBaseY - (layers - 1) * step;
    let crown = "";
    if (crownRank === "CHAIRMAN") {
      crown = `<g transform="translate(14, ${Math.max(0, topY - 11)})"><path d="M1 8.5L2 2l3 3 3-4.5 3 4.5 3-3 1 6.5H1z" fill="#FACC15" stroke="#713F12" stroke-width="0.7"/><rect x="1" y="9" width="14" height="1.8" rx="0.8" fill="#FDE047"/></g>`;
    } else if (crownRank === "DIRECTOR") {
      crown = `<g transform="translate(31, ${Math.max(0, topY - 3)})"><circle cx="5" cy="5" r="5" fill="#0F172A" stroke="#CBD5E1" stroke-width="0.9"/><path d="M5 1.5l1 2.2 2.4.3-1.7 1.7.4 2.4L5 7l-2.1 1.1.4-2.4L1.6 4 4 3.7z" fill="#F8FAFC"/></g>`;
    }

    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${Math.round(H)}" class="plaque-svg" aria-hidden="true">${stack}${crown}</svg>`;
  }

  // Sleek 24k Gold ₹ Bullion Cash Bars (matches Screenshot 329 right on the obsidian bays!)
  function bullionSVG(cash) {
    const count = cash >= 900_000 ? 3 : cash >= 450_000 ? 2 : cash >= 50_000 ? 1 : 0;
    if (count === 0) return "";
    const W = 28;
    const H = 16 + (count - 1) * 4;
    let bars = "";
    for (let i = 0; i < count; i++) {
      const y = H - 12 - i * 4.2;
      bars +=
        `<polygon points="2,${y + 9} 26,${y + 9} 24,${y + 11.5} 4,${y + 11.5}" fill="rgba(0,0,0,0.55)"/>` +
        `<polygon points="4,${y} 24,${y} 26,${y + 9} 2,${y + 9}" fill="#B4831D" stroke="#714D08" stroke-width="0.6"/>` +
        `<polygon points="6,${y + 1.2} 22,${y + 1.2} 23.4,${y + 5.8} 4.6,${y + 5.8}" fill="#F6D365"/>` +
        `<text x="14" y="${y + 5.1}" text-anchor="middle" font-size="4.6" font-weight="900" fill="#713F12">₹</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="bullion-svg" aria-hidden="true">${bars}</svg>`;
  }

  function iconMarkup(kind) {
    if (kind === "crown") return '<svg viewBox="0 0 16 14" width="11" height="9" fill="#FACC15"><path d="M1 11L2 3l3.5 3.5L8 1.5l2.5 5L14 3l1 8H1zm0 1.5h14V14H1z"/></svg>';
    if (kind === "star") return '<svg viewBox="0 0 16 16" width="10" height="10" fill="#E2E8F0"><path d="M8 1l2.1 4.4 4.9.7-3.5 3.4.8 4.9L8 12.1 3.7 14.4l.8-4.9L1 6.1l4.9-.7z"/></svg>';
    if (kind === "card") return '<svg viewBox="0 0 14 16" width="8" height="9" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="1.5" width="10" height="13" rx="2"/><path d="M5 5.5h4M5 8.5h4"/></svg>';
    return "";
  }

  root.CFAssets = { hexToRgba, shadeHex, getCardVisual, avatarSVG, sharePlaqueSVG, bullionSVG, iconMarkup };
})(typeof globalThis !== "undefined" ? globalThis : this);
