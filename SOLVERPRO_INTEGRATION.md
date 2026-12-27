# Dropping DALAL STREET Into SolverPro (`com.solver.pro`)

The game inside `app/src/main/assets/crore_floor/` is self-contained and talks to Android through `window.CroreFloorHost`.

## 2-Step Integration
1. Copy `app/src/main/assets/crore_floor/` into `<SolverPro>/app/src/main/assets/crore_floor/` (or deliver it via GitHub Releases dynamic payload zip and load from `filesDir`).
2. Copy `MainActivity.kt` as `CroreFloorActivity.kt`, register it in SolverPro's `AndroidManifest.xml` with `android:screenOrientation="sensorLandscape"`, ensure `androidx.webkit:webkit:1.12.1` is in `app/build.gradle.kts`, and merge `app/proguard-rules.pro`.

## Live Voice-Room Multiplayer (Cloudflare Durable Objects)
`engine.js` is pure UMD (works in Browser, Android WebView, Node.js, and Cloudflare Workers).
1. Run `CFEngine.createMatch` / `applyAction` / `proceedNextRound` inside the `VoiceRoom` Durable Object.
2. Broadcast `CFEngine.getSanitizedView(state, playerId)` per player WebSocket so hidden hands and Insider Audits remain private.
3. Swap `CFTransport.LocalBotTransport` in `transport.js` for a WebSocket transport without changing the UI, charts, audio, or animations.
