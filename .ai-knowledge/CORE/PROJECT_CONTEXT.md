# SANTYPE Project Context (`PROJECT_CONTEXT.md`)

- **Topic**: Canonical System Metadata, Runtime Environment & 3-Location Deployment Topology
- **Source / Evidence**: `CSXS/manifest.xml`, `js/edition.js`, `scripts/build-editions.js`, [`.santype/PROJECT_CONTEXT.md`](../../.santype/PROJECT_CONTEXT.md)
- **Date**: `2026-11-10`
- **Status**: Active / Verified
- **Confidence**: 100%

---

## 1. Product Identity & Runtime Stack

- **Product Name**: SANTYPE EDITION (`v1.1.2`)
- **CEP Bundle ID**: `com.syan.textanimator`
- **Panel Extension ID**: `com.syan.textanimator.panel`
- **Supported Adobe Hosts**:
  - **Adobe After Effects**: `2022 – 2026+` (`AEFT [22.0, 99.9]`)
  - **Adobe Premiere Pro**: `v14.0 – 2026+` (`PPRO [14.0, 99.9]`)
- **Frontend Runtime**: Chromium CEF (`CEPHtmlEngine 11+`) with mixed-context Node.js (`--enable-nodejs`, `--mixed-context`), pure Vanilla JS (`ES6+` in panel) + `css/style.css`.
- **Host Runtime**: Adobe ExtendScript ES3 VM (`host/json2.js`, `host/animcore.js`, `host/host.jsx`).
- **Offline AI Stack (Offline AI Editions)**: Bundled `bin/whisper/whisper-cli.exe`, `bin/whisper/ffmpeg.exe`, `bin/whisper/ffprobe.exe`, and quantized GGML models (`models/ggml-base-q5_1.bin`, `models/ggml-small-q5_1.bin`, `models/ggml-silero-vad.bin`).

---

## 2. Canonical 3-Location Topology

| Location ID | Role | Path |
| :--- | :--- | :--- |
| **Location 1** | **Workspace Repository (Single Source of Truth)** | `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\` |
| **Location 2** | **Live Installed CEP Extension** | `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator\` |
| **Location 3** | **Distribution Output (4 Official ZIPs + Extracted Folder)** | `C:\Users\ADMIN\Documents\Asyan\Text Animator\` |

---

## 3. Portable Tooling & Quality Gates

- **Portable Git**: `C:\Users\ADMIN\.gemini\antigravity\bin\mingit\cmd\git.exe`
- **Master Regression Suite**: `node tests/regression.cjs` (`42/42 PASS`)
- **Handwriting Unit & Pipeline Suite**: `node tests/test_handwriting_phase1.js` (`9/9 PASS`)
- **ES3 Syntax & Reserved Word Gate**: `node scripts/audit_es3_reserved.js` (`0 violations`)
- **TACore Sync Gate**: `node scripts/sync-core.js --check` (`0% drift`)
- **Full 3-Location Auto-Sync Command**: `node scripts/sync-all-3-locations.js`
