# SANTYPE EDITION — AI Session & Development History Log

> **Purpose:** Chronological memory shared across all AI agents (Antigravity, Claude Code, Codex, Cursor) and all laptops via GitHub.
> **Rule:** Every AI agent MUST append a new entry at the top of this log before committing/pushing changes.

---

## 2026-12-30 — GitHub Multi-Laptop & Multi-AI Sync Setup
- **Summary**: Added `.gitignore` (excluding `models/`, `bin/`, `dist/`, `node_modules/`, `*.zip`, `*.lic`, `.debug`), created universal `CLAUDE.md` bootstrap, created `docs/AI_SESSION_LOG.md`, and updated Mermaid diagrams (`diagrams/`) + `docs/CHANGELOG.md` so any AI agent on any laptop can understand the entire project in 1 prompt.
- **Note for New Laptops**: After `git clone`, copy `models/` and `bin/` from your GitHub Release / backup into the repo root if you need to run Whisper STT locally or build Offline AI Gumroad ZIPs.

## 2026-12-01 — Offline Speech-to-Text: Word Drag & Drop Across Cues
- **Files**: `js/app.js` (`ensureCueWordsArray`, `syncCueBoundsFromWords`, `moveWordBetweenCues`, `renderTranscriptEditor`)
- **Summary**: Added HTML5 drag-and-drop on word timestamp chips inside the STT Cue Editor so words can be reordered within a cue or dragged across cues (e.g. moving the last word of cue #3 to the start of cue #4), automatically recalculating `cue.text`, `start`/`end` bounds, SRT output, and live subtitle preview.
- **Verified**: `node --check js/app.js` OK; synced to `%APPDATA%\Adobe\CEP\extensions\TextAnimator\js\app.js`; `node tests/regression.cjs` -> **49 passed, 0 failed**.

## 2026-11-22 — Hardened Gumroad Release Pipeline (After Effects + Premiere Pro Separated)
- **Files**: `CSXS/manifest.xml`, `Install-Windows.bat`, `Install-Mac.command`, `js/bridge.js`, `js/app.js`, `scripts/harden-release.cjs`
- **Summary**:
  - Updated `CSXS/manifest.xml` (`ExtensionBundleName="SANTYPE"`, `<Menu>SANTYPE</Menu>`) and translated installers to global English (`Window > Extensions > SANTYPE`).
  - Strengthened `verifyRuntimeIntegrity` in `js/bridge.js` + `runHostAction` in `js/app.js` with `_tamperLocked`, stub detection, and SHA-256 verification against `js/integrity.js`.
  - Upgraded `scripts/harden-release.cjs` to produce separated hardened builds for **After Effects (`AEFT`)** and **Premiere Pro (`PPRO`)**, applying High-Security `javascript-obfuscator` (RC4 + control flow flattening + dead code injection + selfDefending + disableConsoleOutput), ES3-safe host stripping, dev-file/button removal (`btnFillFounderKey`), and Gumroad ZIPs (Full ZIPs + <250 MB Core Panel ZIPs + Shared AI Models/Binaries ZIP).
- **Verified**: `node --check` on all obfuscated JS OK; `audit_es3_reserved.js` 0 issues; headless Chrome boot 0 errors (`targetHost: "AEFT"` & `"PPRO"`, `protectedCount: 23`); 1-char tamper & stub simulations blocked with `INTEGRITY_FAILED`; `node tests/regression.cjs` -> **49 passed, 0 failed**.

## 2026-10-27 — v1.1.2 Baseline (Audit R01–R10, Studios, Motion Tools, Licensing)
- **Summary**: Completed Dual-Host AE + Premiere Pro support, Handwriting Animation, Hover Reactive Text, Text Morphing, Typing/Chat Bubble/Extrusion FX Studios, Transitions/Easing/Expressions (`motionToolsUI.js`), and ECDSA `.lic` + Cloudflare Worker licensing (`licenseGuard.js`). See `docs/CHANGELOG.md` for full R01–R10 details.
