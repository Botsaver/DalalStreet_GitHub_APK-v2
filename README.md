# DALAL STREET — 3D Exchange Floor Edition (v2.0.0 / v4)

Full 3D night stock-exchange **6-player round obsidian & gold table** + **curved overhead LED Market Wall** + **15 sculpted metal & enamel collectible cards + Royal CF card back** + **live interactive candlestick charts**, packaged as a standalone landscape Android APK project for GitHub Actions.

## Quick Test on PC (Zero Setup)
Open `app/src/main/assets/crore_floor/index.html` directly in Chrome or Edge (classic UMD scripts, 100% offline — works on `file://`).

## Build the Final APK via GitHub Actions
1. Extract this ZIP and upload **all contents** directly to your GitHub repository root (keep `.github/workflows/build-apk.yml` at root).
2. Push to `main`/`master` (or run **Actions → Build Dalal Street APK → Run workflow**).
3. Download **`DalalStreet-debug-apk`** (for device testing) or **`DalalStreet-release-apk`** from **Artifacts**.
   - Installs completely standalone as **`com.solver.pro.dalalstreet`** (does not touch SolverPro).
   - SDK & Build: `compileSdk 35` · `targetSdk 35` · `minSdk 26` · JDK 17 · Gradle `8.11.1` · AGP `8.7.3` · Kotlin `2.0.21`.

## What's Inside v4 (Matches Your Exact Target Screenshots)
- **3D Obsidian & Gold Exchange Floor (`img/stage.webp`):** 16:9 pixel-locked 33° stage with dark trading-floor monitors, curved smoked-glass overhead bezel, 6-bay veined obsidian & brass table, and gleaming central 24k Brass Exchange Bell.
- **Live Curved 6-Panel LED Market Wall:** `CHAI` (Cloud Tea), `TIFN` (Drone Dabba), `JUGA` (Solar EVs), `LADO` (Gold FinTech), `BLNG` (Diamonds), `ASTR` (Orbit AI) — live prices, sparklines, pool bars, news/dividend/frozen/short/intel pills, round activity dots, emerald/crimson trade flashes, and scrolling `BREAKING / INDEX / LAST` ticker ribbon underneath.
- **6 Radial Open-Holdings Bays:** 3D ceramic-and-foil share plaque stacks (1–6 layers + floating gold `👑` Chairman crown & silver `⭐` Director star), 24k gold `₹` bullion bars, red `SHORT` chips, illustrated trader portraits, live curved golden transfer arcs from the central bell, floating `BUY/SELL` seat pills, and `+1` `TAPE` alerts.
- **Sculpted Metal & Enamel Collectible Cards (`img/*.webp`):** All 15 sculpted relief plates + beveled metallic frames (`gold`, `platinum`, `crimson`, `emerald`, `sapphire`, `copper`, `amber`, `cyan`, `ruby`, `violet`) + corner jewel cabochons + Royal `CF` Bull & Bear Card Back (`img/card_back.webp`) + Hover/Tap **Helper Guide** popover on every card.
- **Interactive Drawers & Complete Rules:** Company Trade Drawer with interactive hover/tap HiDPI Candlestick Chart, Nested `TABLE CHAT / FLOOR TAPE` drawer, Opponent Dossier with Royal `CF` card backs & `Insider Audit` flips, all classic + 7 custom rules, **The Dalal Chronicle** with Wealth Race Chart, and `⚙` QA Test Lab.
