# DALAL STREET — Standalone Android APK Project (v1.0.0)

Minimalist CRED-Black / Apple-Card 6-player **Stock Exchange** strategy board game built for landscape Android WebView, ready to build via **GitHub Actions** and later plug straight into **SolverPro** (`com.solver.pro`).

## Quick Test on PC (Zero Setup)
Open `app/src/main/assets/crore_floor/index.html` directly in Chrome or Edge (classic UMD scripts — runs offline on `file://`).

## Build the Final APK via GitHub Actions
1. Create a new GitHub repository and upload **all contents** of this ZIP at the repo root (keeping the hidden `.github/workflows/build-apk.yml` folder at root).
2. Go to **Actions → Build Dalal Street APK** (runs on push to `main`/`master`, or click **Run workflow**).
3. Wait ~2–3 minutes and download **`DalalStreet-debug-apk`** or **`DalalStreet-release-apk`** from **Artifacts**.
   - Package ID: `com.solver.pro.dalalstreet` *(installs side-by-side without overwriting `com.solver.pro`)*
   - SDK & Build: `compileSdk 35` · `targetSdk 35` · `minSdk 26` · JDK 17 · Gradle `8.11.1` · AGP `8.7.3` · Kotlin `2.0.21`
   - Release builds use R8 shrinking and auto-fall back to debug signing unless you add `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` in GitHub Secrets.
   - Only runtime dependency: `androidx.webkit:webkit:1.12.1` (keeps the APK compact).

## Included Rules, Screens & Launcher Icons
- **6 Original Companies:** `CHAI` (ChaiVerse Labs ₹20), `TIFN` (TiffinJet Express ₹35), `JUGA` (Jugaad Motors ₹50), `LADO` (LaddooPay FinTech ₹65), `BLNG` (BlingVault Jewels ₹80), `ASTR` (AstroVibe AI ₹100)
- **Economy:** ₹10,00,000 start cash · 40K pool (2–4P) / 60K pool (5–6P) · 108-card deck (`90` price + `18` action) · 3 trading turns/round · Blitz (6R) / Classic (10R)
- **Classic Core + 7 Custom Rules:** Breaking News Pulse / ₹5 Dividend, 2-for-1 Stock Split at ₹200+ (auto-scales pool caps & thresholds), Insider Audit, Bear Short Ticket (₹2L stake, 2× % drop profit, ₹1L fail fee), Majority Tycoon Bonus (+₹2.50L/stock), 1.5× Final Round Mania (symmetric rounding), Bailout Bond (saves highest-value crashed holding + ₹50K interest) + ₹1.50L Emergency Rescue Loan, plus Promoter Rights, Circuit Freeze, RBI Windfall / Inflation Tax, and Director (25%) / Chairman (50%) Card-Shred Veto.
- **UI & Screens:** Lobby, Top Bar & Turn-Order Chain, 6 Live Market Tiles (sparklines, pool bars, news/locked/short tags, private `INTEL` pill, activity dots), Ticker Ribbon, 4P/6P Round Table with open chip stacks & sleek `BELL` pill hub, 6-Card Fanned Hand with Hover/Tap **Helper Guide** popovers, Single-Slot Right Drawer (**Trade + Candlesticks**, **Table Chat / Floor Tape**, **Opponent Dossier**), Veto / Audit Reveal / Closing Bell modals, **The Dalal Chronicle** victory screen with Wealth Race Chart, Quick Rules, `⚙` QA Test Lab, and 10 packed launcher PNG icons (`mdpi`–`xxxhdpi`, square & round).
