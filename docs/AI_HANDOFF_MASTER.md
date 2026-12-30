# SANTYPE EDITION v1.1.2 — Master Technical Handoff & Anti-Miscommunication Spec

> **Purpose:** Single, unambiguous reference for any AI agent (Antigravity, Claude Code, Codex, Cursor, Copilot) on any laptop. Read this alongside `AGENTS.md`, `docs/AI_SESSION_LOG.md`, and `diagrams/`.

---

## 1. Repository & Environment Topology (Zero Ambiguity)

| Location / Artifact | Role | Rules |
| :--- | :--- | :--- |
| **Repo Root (`SANTYPE-RC2/`)** | Canonical editable source code | **NEVER** obfuscate or minify files here (`js/`, `host/`, `index.html`). |
| **Local CEP Test Folder** (`%APPDATA%\Adobe\CEP\extensions\TextAnimator\`) | Live panel loaded by After Effects / Premiere Pro on Windows | Sync edited source files here when testing inside AE/PPRO (`node scripts/sync_installed_extension.js` or copy edited files). |
| **Hardened Output (`dist/`)** | Obfuscated, tamper-protected Gumroad release builds | Generated **only** by `node scripts/harden-release.cjs`. Excluded from Git via `.gitignore`. |
| **Offline AI Assets (`bin/`, `models/`)** | Local `whisper.cpp`, `ffmpeg.exe`, `ffprobe.exe`, `ggml-*.bin` (~400 MB) | Excluded from Git (>100 MB GitHub limit). Stored in GitHub Releases (`SANTYPE-AI-MODELS-BINARIES-v1.1.2.zip`). |

---

## 2. Strict Non-Negotiable Engineering Rules

1. **ExtendScript ES3 Only (`host/host.jsx`, `host/animcore.js`, `host/json2.js`)**:
   - After Effects / Premiere Pro ExtendScript runs on **ES3 (JavaScript 1.5)**.
   - **FORBIDDEN**: `let`, `const`, arrow functions `=>`, template literals `` `...` ``, destructuring, spread `...`, `Array.prototype.map/forEach/includes`, or unquoted ES3 reserved words as property names/keys (`.default`, `.catch`, `.class`, `.delete`, `{ default: ... }`).
   - Always run `node scripts/audit_es3_reserved.js` (must report `0` issues).
2. **CEP Chromium Compatibility (`js/*.js`)**:
   - Adobe CEP embeds an older Chromium CEF. Avoid bleeding-edge Canvas/DOM APIs without fallbacks — e.g. **never** call `ctx.roundRect(...)` directly (use manual `quadraticCurveTo` path helpers, as fixed in `js/motionToolsUI.js`, `js/chatBubbleEngine.js`, `js/typingEngine.js`).
3. **Math Parity (`host/animcore.js` ↔ `js/preview.js`)**:
   - Panel canvas preview formulas and AE expression strings must both derive from `TACore` in `host/animcore.js`.
4. **Atomic Undo & Non-Destructive Preview**:
   - Every host mutation in `host/host.jsx` must be wrapped in `app.beginUndoGroup(...)` / `app.endUndoGroup()`.
   - Preview interactions in the panel must never mutate the active After Effects composition until the user explicitly clicks Apply.
5. **Licensing & Integrity Contract (`js/licenseGuard.js` ↔ `js/bridge.js` ↔ `js/app.js`)**:
   - `js/licenseGuard.js` exposes `window.SanlabLicenseGuard` and `window.SantypeLicenseGuard` (ECDSA `.lic` + HWID + Cloudflare Worker `tools/sanlab-license-worker`).
   - `js/bridge.js` enforces `verifyRuntimeIntegrity(guard)` and `_tamperLocked`: in hardened builds (`__SANT_HARDENED__ === true`), any missing/stubbed `isLicensed` or 1-byte SHA-256 mismatch against `js/integrity.js` throws `INTEGRITY_FAILED` and locks all ExtendScript calls.
   - **Never** weaken `licenseGuard.js` or leave test bypasses enabled in `dist/`. Dev button `btnFillFounderKey` is stripped automatically by `scripts/harden-release.cjs`.
6. **Installer Line Endings & Branding**:
   - `CSXS/manifest.xml` uses `ExtensionBundleName="SANTYPE"` and `<Menu>SANTYPE</Menu>`.
   - `Install-Windows.bat` **MUST use CRLF (`\r\n`)** line endings (verified by `INST-01` in `tests/regression.cjs`) and English terminal instructions pointing to `Window > Extensions > SANTYPE`.

---

## 3. Complete Module & Feature Map

| Category | Tools / Features | Frontend Files | Host / Core |
| :--- | :--- | :--- | :--- |
| **Shell & UI Kit** | Sidebar, Home Dashboard, Dual-Language (`EN`/`ID`), Dark Graphite Theme | `index.html`, `css/style.css`, `js/ui.js` (`TAKit`), `js/app.js` | — |
| **Typography & Text Tools** | Create Text, Text Editor, Typography Cleaner, Batch Text Replacer, Split Text, Text to Shapes + Trim, Text on Path + Trim, Text Sequence Builder, Style Transfer, Box & Outline (`Stylize`), Word Styler, Auto Fit Typography | `js/app.js`, `js/preview.js` | `host/host.jsx` (`TA.api.*`) |
| **Animation & Motion** | Intro Animator, Outro Animator, Advanced Animation (3D Cascade, Wave, Glitch, Elastic, Scramble, Typewriter), Transitions/Easing/Expressions | `js/app.js`, `js/motionToolsUI.js`, `js/preview.js` | `host/animcore.js`, `host/host.jsx` |
| **Creative Motion & Studios** | Handwriting Animation (Zhang-Suen + RDP + Catmull-Rom), Hover Reactive Text (Char & Word + Make Room), Text Morphing (De Casteljau), Text Selection & Typing, Chat Bubble Animator, Extrusion FX Studio | `js/handwritingEngine.js`, `js/hoverTextEngine.js`, `js/hoverProps.js`, `js/textMorphEngine.js`, `js/typingEngine.js`, `js/chatBubbleEngine.js`, `js/extrusionEngine.js`, `js/studioBuilders.js` | `host/host.jsx` (`SANT_*`) |
| **Subtitles & Offline AI** | Offline Speech-to-Text (`whisper.cpp` + FFmpeg + Silero VAD), Cue Editor with Word Drag & Drop (`moveWordBetweenCues`), Word Timing Calibration, SRT Generator, Caption Animator / Karaoke | `js/speechToText.js`, `js/app.js`, `js/preview.js` | `host/host.jsx`, `bin/whisper/*`, `models/*` |
| **Licensing & Packaging** | SANTYPE AKTIVATOR modal, `.lic` verification, Hardened AE + PPRO Gumroad ZIP builder | `js/licenseGuard.js`, `js/bridge.js`, `js/edition.js`, `scripts/harden-release.cjs` | `tools/sanlab-license-worker/` |

---

## 4. Mandatory Verification & Release Protocol

### After Any Code Change
1. Syntax check edited JS files: `node --check js/<file>.js`
2. ExtendScript ES3 check: `node scripts/audit_es3_reserved.js` → must report `Total ES3 Audit Issues: 0`
3. Full regression suite: `node tests/regression.cjs` → must report `49 passed, 0 failed`

### Building Gumroad Release Packages
Run:
```bash
node scripts/harden-release.cjs
```
Produces separated hardened builds (with High-Security `javascript-obfuscator`, ES3-safe stripped `host/`, SHA-256 `js/integrity.js` covering 23 core files, and `btnFillFounderKey` stripped):
- `dist/SANTYPE-AE-OFFLINE-AI-v1.1.2.zip` (~301.47 MB) & `dist/SANTYPE-AE-CORE-PANEL-v1.1.2.zip` (~4.01 MB)
- `dist/SANTYPE-PREMIERE-PRO-OFFLINE-AI-v1.1.2.zip` (~301.47 MB) & `dist/SANTYPE-PREMIERE-PRO-CORE-PANEL-v1.1.2.zip` (~4.02 MB)
- `dist/SANTYPE-AI-MODELS-BINARIES-v1.1.2.zip` (~297.45 MB, shared `bin/` + `models/`)

---

## 5. Multi-Laptop Git Workflow (For Every AI Agent)
1. **Start**: `git pull` (when working on a synced clone) → Read `AGENTS.md`, `CLAUDE.md`, `docs/AI_HANDOFF_MASTER.md`, `docs/AI_SESSION_LOG.md`, and `diagrams/`.
2. **Edit**: Modify only clean source files in `SANTYPE-RC2/`.
3. **Verify**: Run `audit_es3_reserved.js` + `regression.cjs`.
4. **Log & Push**: Prepend a dated summary (changes, files, test results) to `docs/AI_SESSION_LOG.md` before `git commit` and `git push`.
