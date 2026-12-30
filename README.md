# SANTYPE EDITION (v1.1.2) — Adobe After Effects & Premiere Pro CEP Extension

**SANTYPE EDITION** is a unified Typography, Motion Design, Subtitle & Offline AI Speech-to-Text CEP extension for **Adobe After Effects (2022–2026)** and **Adobe Premiere Pro (v14.0–2026)**.

---

## Core Modules & Features
- **Typography & Text Tools**: Create Text, Text Editor, Typography Cleaner, Batch Text Replacer (Regex), Split Text, Text to Shapes + Trim Paths, Text on Path + Trim Paths, Text Sequence Builder, Style Transfer, Box & Outline (`Stylize`), Word Styler, Auto Fit Typography.
- **Animation & Motion Tools**: Multi-Rule Intro & Outro Animators (`TACore`), Advanced Animation (Cascade, Wave, Glitch, Elastic, Scramble, Typewriter), Transitions / Easing / Expressions (`js/motionToolsUI.js`).
- **Creative Motion & Studios**: Handwriting Animation (`handwritingEngine.js`), Hover Reactive Text (`hoverTextEngine.js`), Text Morphing (`textMorphEngine.js`), Text Selection & Typing (`typingEngine.js`), Chat Bubble Animator (`chatBubbleEngine.js`), Extrusion FX Studio (`extrusionEngine.js`).
- **Subtitles & Offline AI (`whisper.cpp`)**: Local Speech-to-Text (`speechToText.js`) with FFmpeg 16kHz WAV extraction, Silero VAD, Cue Editor with **Word Drag & Drop**, Word Timing Calibration, SRT Subtitle Generator, and Caption Animator / Karaoke.
- **Licensing & Hardened Distribution**: ECDSA `.lic` + Cloudflare Worker verification (`js/licenseGuard.js` + `tools/sanlab-license-worker`), SHA-256 runtime integrity (`js/bridge.js` + `js/integrity.js`), and separated AE/Premiere Pro Gumroad packager (`scripts/harden-release.cjs`).

---

## Project File Map (Quick Reference for AI Agents)

| Path | Responsibility |
| :--- | :--- |
| `index.html`, `css/style.css` | Panel UI shell, sidebar navigation, dark graphite theme |
| `CSXS/manifest.xml` | CEP manifest (`ExtensionBundleName="SANTYPE"`, `AEFT` + `PPRO`) |
| `js/app.js` | Tool registry, state management, STT Cue & Word Drag & Drop editor |
| `js/ui.js` | `TAKit` reusable UI components (sliders, scrubbers, color fields, etc.) |
| `js/preview.js` | `TAPreview` 60fps in-memory canvas preview sandbox |
| `js/bridge.js` | Promise-based `evalScript` RPC + SHA-256 runtime integrity & tamper lock |
| `js/licenseGuard.js` | `SanlabLicenseGuard` / `SantypeLicenseGuard` ECDSA `.lic` + modal |
| `js/motionToolsUI.js` | Transitions, Keyframe Easing & No-Code Expressions UI |
| `js/studioBuilders.js` | UI builders for Typing, Chat Bubble, and Extrusion FX studios |
| `js/*Engine.js` | Dedicated engines (`handwriting`, `hoverText`, `textMorph`, `typing`, `chatBubble`, `extrusion`) |
| `js/speechToText.js` | Local `whisper.cpp` + `ffmpeg` subprocess pipeline, caching, VAD, SRT |
| `host/animcore.js` | `TACore` pure ES3 math core shared between panel preview & AE expressions |
| `host/host.jsx` | ExtendScript ES3 host API (`TA.api.*`, `SANT_*`, atomic undo groups) |
| `scripts/harden-release.cjs` | Builds obfuscated, tamper-protected AE & PPRO Gumroad ZIPs in `dist/` |
| `scripts/audit_es3_reserved.js` | Audits `host/` for strict ExtendScript ES3 compatibility |
| `tests/regression.cjs` | Unified 49-test regression suite |

---

## AI Handoff & Project Memory (Multi-Laptop / Multi-AI)
Every AI agent (Antigravity, Claude Code, Codex, Cursor) should read these files first:
- **Master Technical Spec (Anti-Miskom)**: [`docs/AI_HANDOFF_MASTER.md`](./docs/AI_HANDOFF_MASTER.md)
- **Rules & Invariants**: [`AGENTS.md`](./AGENTS.md) and [`CLAUDE.md`](./CLAUDE.md)
- **Session History Log**: [`docs/AI_SESSION_LOG.md`](./docs/AI_SESSION_LOG.md)
- **Architecture & Changelog**: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) and [`docs/CHANGELOG.md`](./docs/CHANGELOG.md)
- **Mermaid Diagrams & Mindmap**:
  - [`diagrams/architecture/santype-architecture.mmd`](./diagrams/architecture/santype-architecture.mmd)
  - [`diagrams/mindmaps/santype-project-mindmap.mmd`](./diagrams/mindmaps/santype-project-mindmap.mmd)
  - [`diagrams/workflows/santype-workflows.mmd`](./diagrams/workflows/santype-workflows.mmd)

---

## Development, Testing & Release Commands
- **Install dev dependencies** (for obfuscated release builds):
  ```bash
  npm install
  ```
- **Run ExtendScript ES3 Audit** (must report 0 issues):
  ```bash
  node scripts/audit_es3_reserved.js
  ```
- **Run Regression Test Suite** (49 tests):
  ```bash
  node tests/regression.cjs
  ```
- **Build Hardened Gumroad Release ZIPs (AE + Premiere Pro separated)** into `dist/`:
  ```bash
  node scripts/harden-release.cjs
  ```
  *(Source files in `js/`, `host/`, and `index.html` are never modified or obfuscated.)*
- **Note on Offline AI Binaries**: `models/` and `bin/` are excluded from Git (`.gitignore`) due to GitHub's 100 MB file limit. Download `SANTYPE-AI-MODELS-BINARIES-v1.1.2.zip` from GitHub Releases and extract into the repo root when testing Offline Speech-to-Text or building Offline AI ZIPs.
