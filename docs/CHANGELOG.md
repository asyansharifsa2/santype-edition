# SANTYPE EDITION — Changelog

All notable changes to the "Text Animator — SANTYPE EDITION" extension are documented here.

## [1.1.2] - 2026-10-27
### Fixed & Resolved (Audit 1.1.1 Findings R01–R10)
- **R01 — Subtitle Preview Cache Invalidation**: Fixed preview layout caching by ensuring `markSubPlanDirty()` and `state.sub.planRevision` increment upon every font size change, font family selection, alignment change, box toggle/resizing, outline toggle/width change, shadow/glow toggle, margin update, cue text edit, time split/merge, and SRT rebuild. Timeline playback tick preserves and reuses `cachedStudioPlan` at 60 fps without recalculating geometry.
- **R02 — Transcript Cache Normalized Local Coordinates**: Resolved double timeline offset on cache hits. Transcript cache now stores raw, unshifted cues and word timings (anchored at `0.0s`). Upon cache retrieval, `formatTranscriptOutput` applies `timelineStartSec` once on cloned cues and generates a synchronized SRT text matching the exact composition offset. Cache keys comprehensively lock all 11+ parameters including `includeWordTimestamps`.
- **R03 — Snapshot & Preset Karaoke Selector Alignment**: Aligned `snapshotCurrentSubStyle` and `applyStyleObjectToStudio` with DOM IDs `selKaraokeMode` and `lblKaraokeScalePopVal`, while retaining transparent backwards-compatible aliases for legacy `selKaraokeStyle` and `lblKaraokeScaleVal`. Dual-mapped `mode` and `style` canonically and preserved numeric zero values (`scalePop: 0`).
- **R04 — Safe Tool Navigation During Active Preview Playback**: Implemented `pauseStudioPlayback()` and updated `speechToTextRefs.onHide` to pause playback, clear interval/RAF timers, and reset play button state cleanly, preventing `ReferenceError: togglePlayPause`.
- **R05 — End-to-End Unified Cancellation Across All Pipeline Stages**: Extended cancellation tokens to FFprobe probe, audio conversion, validation, single-pass Whisper inference, and multi-layer batch processing (`transcribeMultiLayerMedia` and `mixAudioWavFiles`). Cancellation at any stage cleanly kills child processes, unlinks temporary files, and rejects downstream execution immediately with code `CANCELLED`.
- **R06 — Subtitle Style Full State Persistence & Auto-Draft Document Recovery**: Restored full 9-field subtitle style state persistence (`useShadow`, `shadow`, `useGlow`, `glow`, `useKaraoke`, `karaoke`, `transform`/`textTransform`, `box`, `outline`, `letterSpacing`, `wordMode`) in both local settings and project serialization. Implemented `persistSpeechDraft()` and `restoreSpeechDraft()` with `santype_stt_draft_doc`, allowing complete transcript, timing, and styling restoration after panel close, language switch, or reload.
- **R07 — SRT Export Verification & Native Dialog Safety**: Hardened `studioSaveFile` to verify `writeRes.err === 0` (or `window.cep.fs.NO_ERROR`) and ensure target file exists on disk. Differentiates user cancellation from I/O failure and prevents fallback to browser Blob download inside Adobe CEP.
- **R08 — Bridge Host Unloaded Sentinel Exact Match**: Replaced substring check with strict exact match for `__TA_UNLOADED__`. Valid JSON responses containing text `"UNLOADED"` are no longer misidentified as `HOST_NOT_LOADED`.
- **R09 — In-Flight Concurrent Audio Extraction Deduplication**: Pre-registered in-flight extraction promises in `activeAudioExtractions` before asynchronous FFprobe stream probing, ensuring simultaneous extraction requests for identical source files share a single FFmpeg conversion process and prevent duplicate background execution.
- **R10 — Word Timestamps Checkbox Integration**: Connected `chkWordTimestamps` UI control directly to both `STT.transcribeLocalMedia` and `STT.transcribeMultiLayerMedia`. When unchecked (`wordTimestamps: false`), word-level timestamp objects are stripped from cues and root words array on both cold runs and cache hits.

### Quality & Packaging
- **Expanded Unified Regression Suite**: 22 automated tests in `tests/regression.cjs` covering all 7 baseline invariants, 8 optimization modules, and dedicated regression tests for R01 through R10.
- **All 27 Logic Tests Passing**: Verified full suite in `tests/logic-tests.js`.
- **0% ExtendScript Drift & 100% Strict ES3**: Verified byte-for-byte synchronization between `host/animcore.js` and embedded TACore in `host/host.jsx`, with 0 reserved keyword or syntax violations across 20,000+ lines.
- **Synchronized Version 1.1.2**: Updated `CSXS/manifest.xml`, `host/animcore.js`, `host/host.jsx`, `js/bridge.js`, `js/edition.js`, `js/app.js`, `Install-Windows.bat`, and `scripts/build-editions.js`.
- **Dual Production Distribution Packages**: Built and verified `SANTYPE-EDITION-STANDARD.zip` (0.46 MB) and `SANTYPE-EDITION-OFFLINE-AI.zip` (297.94 MB).

## [1.1.1] - 2026-10-27
### Added
- **Unified Regression Test Suite (`tests/regression.cjs`)**: 12 comprehensive automated tests covering all 7 baseline invariants, model downloader checksum integrity, 500 MB / 7-day LRU+TTL audio cache eviction, lazy tool lifecycle hooks, Whisper overhead measurements, and universal color code pasting.
- **Active Cue Interval Indexing (`C.buildCueIntervalIndex`, `C.queryCueIntervalIndex`)**: Sub-linear `O(1 + K)` active cue lookup replacing per-frame full array scans, with complete support for overlapping subtitles and ES3 compatibility.
- **Universal Color Code Pasting**: Enhanced `K.colorField` allowing users to paste hex (`#38bdf8`, `38bdf8`), shorthand (`#fff`), integer hex (`0xffd60a`), `rgb(r, g, b)`, and `rgba(r, g, b, a)` directly into either the color box (via click/paste or Ctrl+V keydown) or the hex input field.
- **Whisper In-Memory Transcript Caching**: Automatic caching of transcription results keyed by footage path, mtime, size, offset, duration, model, language, and VAD parameters, returning duplicate requests in 0ms (100% overhead reduction).

### Changed & Optimized
- **Model Downloader Overhaul**: Integrated streaming SHA256 hashing, exact byte verification, 30-second socket timeout, premature close detection, cancel token cleanup, and atomic backup/restore replacement. Fixed base-q5_1 model catalog hash to authoritative HuggingFace value `422F1AE452ADE6F30A004D7E5C6A43195E4433BC370BF23FAC9CC591F01A8898`.
- **Audio Extraction Cache Overhaul**: Added 500 MB cache size cap, 7-day TTL eviction, LRU pruning (`cleanAudioCache`), comprehensive 9-parameter hash key locking, truncated/corrupted file eviction, in-flight promise deduplication, and self-overwrite protection.
- **Panel Startup Cost Reduction**: Switched shell tool mounting to lazy on-demand initialization. Only the active tool mounts on startup, reducing initial boot overhead from O(30 tools) to O(1 tool).
- **Non-Destructive Language Switching**: Replaced destructive `tool.init(mount)` loops on language change with dynamic header, sidebar, and DOM string updates (`applyLanguageToDOM`), ensuring active transcripts, drafts, and user form inputs are never wiped.
- **Preview Layout Reuse**: Live Subtitle Studio preview reuses `cachedStudioPlan` during timeline playback and scrubbing at 60 fps, rebuilding only upon explicit style, cue, or dimension mutations.
- **Strict Zero-Value Preservation**: Replaced loose falsy `||` fallbacks with zero-safe extraction in `snapshotCurrentSubStyle` and `applyStyleObjectToStudio`, strictly preserving `letterSpacing: 0`, `marginBottom: 0`, `marginSide: 0`, `padX: 0`, `padY: 0`, `radius: 0`, `borderWidth: 0`, `outline.width: 0`, `shadow.blur: 0`, and `glow.radius: 0`.
- **Version Synchronization**: Synchronized version numbers to `1.1.1` across `CSXS/manifest.xml`, `host/host.jsx`, `host/animcore.js`, `js/bridge.js`, `js/app.js`, and `scripts/build-editions.js`.

## [2.0.2] - 2026-10-18
### Added
- **Text Along Path + Trim Paths Animated Write-on**: Added native After Effects companion vector Shape Layer with Bezier curve path and `ADBE Vector Filter - Trim`. Supports customizable stroke color, width, trim duration, and synchronization modes (`reveal` range selector or `follow` First Margin flow).
- **Text to Shapes + Trim Paths**: Added self-writing letter outline animation to `text-to-shapes` tool (`ADBE Vector Filter - Trim` applied to converted Shape Layer).
- **Universal Dual-Language Engine**: 100% elimination of Indonesian text leaks when switching to English mode. Re-mounts tool forms dynamically, updates category headers, page titles, descriptions, placeholders, and tooltips across the single-panel shell.

## [2.0.1] - 2026-10-18
### Changed
- **Adaptive Text-Focused Preview Framing (Intro & Outro)**: Replaced rigid 16:9 composition aspect-ratio framing with adaptive text-bounding box framing plus margin, dramatically improving text clarity and size.
- **Comp Style & Typography Parity**: Text in preview accurately reflects After Effects layer properties: font family, proportional font size, line-spacing (leading) ratio, letter-spacing (tracking), alignment, fill color, and stroke outline.
- **ExtendScript Host Extraction**: Added extraction of `leading`, `tracking`, and `sourceRect` in `TA.api.getSelectedLayerInfo`.

## [2.0.0-phase1] - 2026-10-18
### Added
- **Application Shell Architecture**: Left sidebar navigation with collapsible icon rail, main workspace area, and compact contextual status bar.
- **Tool Registry**: Lightweight lifecycle (`init`, `onShow`, `onHide`, `status`) preventing listener duplication and memory leaks.
- **Home Dashboard**: Quick actions, composition status indicators, featured tools, recent tool history, and preset shortcuts.
- **True Dark Graphite Design System**: CSS design tokens (`--bg-main: #101112`, `--bg-sidebar: #141619`, `--bg-card: #181A1D`, `--border: #2B3036`, `--accent: #3B82F6`, `--text-primary: #F3F4F6`), replacing hardcoded cyan and purple values.
- **TitleKit-Inspired Preset Library**: Search field, S/M/L card density toggle, category filtering (All, Motion, Apple, Color, Subtitle), favorite/recent filters, and safe thumbnail previews without accidental layer modification.
- **Documentation Suite**: `docs/ARCHITECTURE_AUDIT.md`, `docs/ARCHITECTURE.md`, `docs/RISKS_AND_FINDINGS.md`, `docs/FEATURES.md`, `docs/TEST_REPORT.md`, `docs/CHANGELOG.md`.

### Preserved
- 100% functionality of Intro & Outro multi-rule animators.
- Outro timeline anchored to the right side of layer duration.
- Box & Outline generation with relative index (`thisComp.layer(thisLayer.index - 1)`).
- Subtitle & SRT import engine with safe-margin placement and auto-wrapping.
- Dual-engine preview parity in `host/animcore.js` and `js/preview.js`.
