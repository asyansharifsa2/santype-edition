# SANTYPE EDITION — OFFLINE AI (v1.1.1)
## Optimization Handoff & Technical Architecture Dossier

---

### 1. Executive Summary & System Overview

SANTYPE EDITION — OFFLINE AI is an advanced Adobe After Effects CEP extension for automated speech-to-text transcription, word-level caption synchronization, dynamic typographic styling, and native ExtendScript subtitle layer generation.

- **Extension ID**: `com.syan.textanimator`
- **Current Version**: `1.1.1` (Baseline Upgrade from 1.1.0)
- **Host Application**: Adobe After Effects 2024 (v24.6.2) on Windows (64-bit)
- **CEP Environment**: CSXS 11.0 runtime (Chromium + Node.js integration)
- **Testing & Tooling Environment**: Node.js 24 (`v24.22.1`)
- **Developer Support Contact**: Instagram `@asyan_sharif.s.a`

---

### 2. Baseline 1.1.1 Architectural Guarantees & Invariants

The following core behaviors are strictly guaranteed and must be preserved across all optimizations:

1. **Transcript Persistence & Auto-Draft Recovery**:
   - Switching UI language (Indonesian <-> English) does NOT erase the active transcript, loaded cues, or ongoing transcription results.
   - Panel state automatically persists an emergency draft (`santype_stt_draft_cues`, `santype_stt_draft_lang`).
   - When the panel is reloaded or reopened, the previous session transcript and recognized timings are restored seamlessly.

2. **Full Subtitle Style & Transformation Persistence**:
   - Subtitle styles are fully persisted in `state.sub` and local storage, covering:
     - Typography: `font`, `fontSize`, `color`, `align`, `transform` (`none`, `uppercase`, `lowercase`, `capitalize`), `letterSpacing`.
     - Word Animation: `wordMode` (`karaoke`, `all`), `karaoke` (`style`, `highlightColor`, `baseColor`, `scalePop`).
     - Dynamic Background Box: `useBox`, `box` (`width`, `fillColor`, `fillOpacity`, `borderColor`, `borderWidth`, `padX`, `padY`, `radius`).
     - Outline / Stroke: `useOutline`, `outline` (`color`, `width`).
     - Drop Shadow: `useShadow`, `shadow` (`color`, `blur`, `on`).
     - Glow Studio: `useGlow`, `glow` (`color`, `radius`, `on`).
     - Layout: `marginBottom`, `marginSide`.

3. **Unified Single-Token Cancellation**:
   - A single unified cancellation token manages the entire transcription pipeline.
   - When cancelled, child processes (`ffmpeg.exe`, `whisper-cli.exe`) are killed via process tree cleanup.
   - Event listeners and stream handlers on completed or aborted processes are detached to prevent memory leaks and zombie execution.
   - Cancellation prevents subsequent pipeline stages, subsequent audio layers, or AE render calls from triggering.

4. **Audio Extraction Cache & Direct WAV Pass-Through**:
   - If input audio is already a 16 kHz mono 16-bit PCM WAV with 0 offset and full duration, FFmpeg conversion is completely bypassed (`direct-wav-copy`).
   - Audio extraction cache operates transparently even when the Cancel token / button is registered (fixing previous bug where passing `onCancelRegister` inadvertently bypassed cache lookup and direct WAV copy).

5. **Preview Layout Reuse & Deterministic Rebuild**:
   - During video/timeline playback and scrubbing, the subtitle layout plan is reused across frames.
   - Layout is rebuilt only when the document text, cue timestamps, composition dimensions, or style properties mutate (`planRevision` counter).

6. **Export Verification & Status Safety**:
   - File export operations (`exportSRT`, `exportSantypeProject`) verify disk write results and byte length before confirming success.
   - Placeholder text or `"UNLOADED"` states are never misinterpreted as valid host composition statuses.

7. **Canonical Karaoke Project Schema & Zero-Value Preservation**:
   - Impor and ekspor of `.santype.json` project files use canonical fields.
   - Numeric zero values (e.g., `letterSpacing: 0`, `marginBottom: 0`, `borderWidth: 0`, `padX: 0`) are preserved and not coerced to defaults through loose falsy checks (`||`).

---

### 3. Model Downloader Architecture & Hash Integrity

#### Model Hash Audit & Verification
A critical discrepancy was identified in the legacy catalog where `base-q5_1` was listed with an invalid SHA256 checksum (`9BDBFE6F...`).
Inspection of the official HuggingFace repository (`https://huggingface.co/ggerganov/whisper.cpp`) confirms the authoritative Git LFS OIDs:

| Model ID | File Name | Exact Size (Bytes) | Authoritative SHA256 Checksum |
| :--- | :--- | :--- | :--- |
| `base-q5_1` | `ggml-base-q5_1.bin` | 59,707,625 | `422F1AE452ADE6F30A004D7E5C6A43195E4433BC370BF23FAC9CC591F01A8898` |
| `small-q5_1` | `ggml-small-q5_1.bin` | 190,085,487 | `AE85E4A935D7A567BD102FE55AFC16BB595BDB618E11B2FC7591BC08120411BB` |
| `tiny-q5_1` | `ggml-tiny-q5_1.bin` | 32,152,673 | `818710568DA3CA15689E31A743197B520007872FF9576237BDA97BD1B469C3D7` |
| `base-f16` | `ggml-base.bin` | 147,951,465 | `60ED5BC3DD14EEA856493D334349B405782DDCAF0028D4B5DF4088345FBA2EFE` |
| `medium-q5_0` | `ggml-medium-q5_0.bin` | 539,212,467 | `19FEA4B380C3A618EC4723C3EEF2EB785FFBA0D0538CF43F8F235E7B3B34220F` |

#### Robust Downloader Design:
- **Streaming Hash Calculation**: Computes `crypto.createHash('sha256')` incrementally on incoming chunks.
- **Content-Length & Byte Bounds**: Ensures received bytes match expected length before concluding.
- **Stall & Timeout Detection**: 30-second socket inactivity timeout with abort recovery.
- **Premature Close Detection**: Rejects if response stream terminates prematurely.
- **Atomic Swap & Fallback Safety**:
  - Downloads to `.part` or `.download` temporary file.
  - Verifies file integrity, byte size, and SHA256 checksum.
  - Atomically replaces target file only upon verification success.
  - Preserves previous valid model if download or validation fails.
  - Cleans up temporary artifacts on cancel or error.

---

### 4. Audio Extraction Cache Engine

- **Comprehensive Cache Key**: `SHA1(canonicalPath + "::" + offsetSec + "::" + durationSec + "::" + mtimeMs + "::" + sizeBytes + "::" + sampleRate + "::" + channels)`
- **Cache Eviction**:
  - Maximum total cache size: 500 MB (LRU eviction).
  - Maximum cache age: 7 days (TTL eviction).
- **Atomic File Writing**: Extracts to unique temporary file `.tmp`, validates RIFF/WAV header (16 kHz, 16-bit, mono PCM, non-zero duration), then atomically renames to `cache_<key>.wav`.
- **Integrity Guard**: Validates existing cache files on hit. Corrupted or truncated files are automatically purged.
- **Concurrency Guard**: Simultaneous extractions with the same cache key share an in-flight promise to eliminate race conditions.
- **Self-Overwrite Protection**: When `path.resolve(inputPath) === path.resolve(outputWavPath)`, extraction avoids self-destructive overwrites.

---

### 5. UI Lifecycle & Startup Optimization

- **Lazy Tool Initialization**: Tools are initialized only when first navigated to, reducing startup cost from O(30 tools) to O(1 active tool).
- **Standardized Lifecycle Hooks**: Each tool defines `init`, `onShow`, `onHide`, and optional `destroy`.
- **Resource Management**: Animation frames (`requestAnimationFrame`), timers (`setInterval`), and observers are paused or unobserved when a tool is hidden.
- **Non-Destructive Language Change**: UI headers, titles, and labels are updated dynamically without wiping active workspace state or cancelling active background tasks.

---

### 6. Active Cue Interval Index

- Replaces per-frame linear scanning (`cues.filter(...)`) with an Interval Tree / Sorted Bounds Index.
- **Index Construction**: Built only when cue array is modified (`add`, `delete`, `split`, `merge`, `retime`).
- **Query Complexity**: Sub-linear query time `O(log N + K)` where `K` is the number of active overlapping cues.
- **Overlap Support**: Seamlessly returns all concurrent cues when subtitles overlap in time.

---

### 7. ExtendScript & Host Parity

- **Strict ES3 Compliance**: ExtendScript code in `host/` strictly adheres to ECMAScript 3 (no `const`, `let`, arrow functions, trailing commas, modern reserved words).
- **Core Synchronization**: Code in `host/animcore.js` is automatically mirrored 100% to the embedded `TACore` block in `host/host.jsx` via `scripts/sync-core.js`.
