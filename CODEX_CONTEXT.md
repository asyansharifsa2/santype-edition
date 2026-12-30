# Codex Agent Context & Onboarding Guide

**Agent Name**: OpenAI Codex  
**Designated Role**: Lead Architecture & Host Engineer  
**Collaboration Partner**: Google Antigravity (Project Coordinator & System Architect)  
**Primary Working Directory**: `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2`

---

## 1. Primary Responsibilities & Ownership Domain

Codex leads the architecture, ExtendScript host execution, and mathematical parity engine:

| Subsystem | Primary Files | Language / Environment |
| :--- | :--- | :--- |
| **ExtendScript Host Bridge** | `host/host.jsx` | Adobe ExtendScript (ECMAScript 3 - ES3) |
| **Core Animation Engine** | `host/animcore.js` | Dual ES3/ES6 Universal Module |
| **CEP Communication RPC** | `js/bridge.js` | CEP CSInterface Async Promise Wrapper |
| **JSON Serialization** | `host/json2.js` | ES3 Douglas Crockford JSON Parser |
| **AE Binary MatchNames** | `host/host.jsx`, `js/hoverProps.js` | Adobe C++ Engine Internals (`BEE.dll`) |

---

## 2. ExtendScript ES3 Strict Execution Rules

> [!CAUTION]
> Adobe After Effects' ExtendScript engine is strictly ECMAScript 3 (1999). Any modern JavaScript syntax will throw an uncatchable syntax error that crashes panel communication.

1. **No ES6 variable declarations**: Never use `let` or `const`. Always use `var`.
2. **No arrow functions**: Use `function () { ... }` exclusively.
3. **No template literals**: Use string concatenation (`"Hello " + name`).
4. **No modern Array methods**: Avoid `forEach`, `map`, `filter`, `find`, `includes` unless polyfilled. Use standard `for (var i = 0; i < len; i++)` loops.
5. **No ES3 reserved words as unquoted object keys or properties**:
   - Forbidden: `obj.default`, `obj.catch`, `obj.class`, `obj.delete`, `obj.in`.
   - Required: `obj["default"]`, `obj["catch"]`, `obj["class"]`.
   - Run verification script before committing:
     ```bash
     node scripts/audit_es3_reserved.js
     ```
6. **No trailing commas**: Trailing commas in array or object literals cause fatal syntax errors in ExtendScript.
7. **Safe JSON handling**: ExtendScript lacks a native `JSON` global. Always rely on `host/json2.js` and wrap JSON calls in try/catch.

---

## 3. Dual-Engine & Mandatory 3-Location Synchronization Protocol

SANTYPE maintains identical mathematical animation behavior between the CEP browser canvas preview and the final After Effects composition, and enforces **Mandatory 3-Location Synchronization** on every code change:

1. **Single Source of Truth (`TACore`)**: `host/animcore.js` -> synced into `host/host.jsx` via `node scripts/sync-core.js`.
2. **Permanent 3-Location Sync Rule**:
   Whenever ANY code change is made, always synchronize all 3 locations simultaneously via `node scripts/sync-all-3-locations.js`:
   - **Location 1 (Workspace Repo)**: `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\`
   - **Location 2 (Live Installed CEP Extension)**: `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator\`
   - **Location 3 (Distribution & 4 Official ZIPs)**: `C:\Users\ADMIN\Documents\Asyan\Text Animator\` (`SANTYPE-EDITION-STANDARD.zip`, `SANTYPE-EDITION-OFFLINE-AI.zip`, `SANTYPE-PREMIERE-PRO-STANDARD.zip`, `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` + extracted folder)
3. **Retrieval-First Intelligence**:
   Read `.ai-knowledge/INDEX.md`, `.ai-knowledge/CORE/SYSTEM_RULES.md`, `.ai-knowledge/MEMORY/ACTIVE_CONTEXT.md`, `.ai-knowledge/MAPS/CODEBASE_MAP.md`, and `.ai-knowledge/MEMORY/KNOWN_ISSUES.md` before scanning the codebase. Do not re-analyze unchanged modules or re-investigate resolved bugs.
4. **Verification**: Run the 42-case regression test suite (`node tests/regression.cjs`) and handwriting suite (`node tests/test_handwriting_phase1.js` — 9/9) to ensure 0 divergence.

---

## 4. Codex Onboarding Checklist

When taking over a task:
- [ ] Check `.santype/HANDOFF.md` for active lock and current task status.
- [ ] Read `.santype/TASK_BOARD.md` to see current sprint priorities.
- [ ] Verify you do not edit Antigravity's primary frontend files (`js/app.js`, `js/ui.js`, `css/style.css`) without coordinating in `.santype/HANDOFF.md`.
- [ ] Ensure all JSX functions are prefixed with `SANT_` to avoid namespace collisions in user scripts.
- [ ] Log completed milestones in `.santype/DEVELOPMENT_LOG.md`.


---

## Codex onboarding audit — 2026-11-09 (Asia/Jakarta)

### Product and runtime

SANTYPE EDITION 1.1.2 (Text Animator) is a Windows-oriented CEP panel for creating, styling and animating typography, producing subtitles, and applying motion inside Adobe hosts. The verified shared Git root is `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2`. The Asyan Text Animator directory holds distribution artifacts. The installed CEP extension lives under `%APPDATA%\Adobe\CEP\extensions\TextAnimator`.

`CSXS/manifest.xml` registers AEFT 22.0–99.9 and PPRO 14.0–99.9 with a CSXS 9.0 minimum. These are registration ranges. Each Adobe host supplies its actual CEP/CEF and Node versions. The panel starts in `index.html` and loads vanilla JS and `css/style.css`. `js/app.js` owns the bilingual tool registry, lazy mounts, lifecycle, localStorage preferences and drafts, host selection and Apply actions. `js/ui.js` exposes TAKit components and `js/preview.js` renders interactive canvas previews. `js/edition.js` provides build feature flags. `js/CSInterface.js` is the vendor CEP adapter.

`js/bridge.js` sends ASCII-escaped JSON through `CSInterface.evalScript` to version-checked `TA.call` in `host/host.jsx`. Responses carry data or an error code. The bridge has timeouts and a reload/retry path. `host/json2.js` provides ES3 JSON support. `host/animcore.js` exposes TACore to the panel and is embedded in the host. AE expressions run separately from the JSX that installs them. The manifest enables Node mixed context in the panel. `js/speechToText.js` uses Node file and process APIs and passes argument arrays to bundled executables with shell disabled. Node used for scripts/tests (26.13.0 in this audit) is separate from Node in Adobe CEP.

### Source-backed feature inventory

All listed UI entry points are in `js/app.js` and the host actions are in `host/host.jsx` unless specified. These are implemented routes seen in the checkout. Native Adobe GUI behavior and the full advertised host/version range still need interactive verification.

| Tool | Implementation and boundary |
| --- | --- |
| Home, settings and system | Dashboard navigation, language and theme preferences, diagnostics and host status. Browser state persists locally. CEP and a responsive host are required for host diagnostics. |
| Intro and Outro | Shared animation workspace and rule editor expose presets, start/duration/stagger/easing, target chips and word timing. TACore compiles all-sentence, line, word and character-per-word rules. Canvas simulates timing. AE `applyToLayers` creates native animators and expression selectors. PPro overrides clip handling and keys supported clip properties. |
| Text Box & Outline and Stylize | Box workspace and styling stack edit fill, stroke and shape background. `makeBox`, `applyOutline`, `applyStyleStack` use AE text/shape properties, including text bounds for dynamic backgrounds. |
| Preset Library | Catalog browser, custom presets, JSON interchange, effect stack capture and application. `captureLayerEffectStack`, `applyCustomPreset`, `renderNativePresetPreview` depend on the host and installed effects for native workflows. Canvas and native preview are distinct routes. Legacy Creative FX catalog is empty by design, as asserted by regression. |
| Create Text, Text Editor, Typography Cleaner and Batch Text Replacer | Form controls and selection tools send `createText`, `updateText`, `cleanText`, `scanBatchText` and `batchReplaceText` to host text and project APIs. Batch scope can extend from the active comp to the project. |
| Split Text, Text Sequence Builder | Unit selection and timeline controls call `splitText` and `buildTextSequence` for splitting and staggering layers. Layout and layer behavior depend on host text metrics and selection. |
| Text to Shapes, Text on Path | `textToShapes`, `applyTextOnPath` and vector path acquisition use native AE shape/path operations. Text-to-shapes conversion depends on AE viewer context. |
| Style Transfer, Word Styler, Auto Fit Typography | `transferStyle`, `applyWordStyler`, `applyAutoFitTypography` apply selected text styles, word/range styles and bounds-driven typography. Preview metrics and exact native typography can differ. |
| Advanced Animation | Dedicated controls and `applyAdvancedAnimation`/remove route install procedural motion in AE. |
| Subtitle Generator and Caption Animator | SRT and cue editing, style/safe-margin preview, and karaoke effects. TACore handles cue parsing/layout helpers. AE `resolveSubtitleLayoutPlan`, `importSubtitles` and `applyCaptionKaraoke` create text and animation. Premiere writes and imports an SRT file and attempts `createCaptionTrack` if available, with a project-bin/manual placement path. |
| Offline AI Speech-to-Text | Edition-gated studio handles audio selection, transcription, cue editing and export/application. Host inspects selected footage/audio and can render audio-only when policy permits. Node and ffmpeg/ffprobe handle direct audio, Whisper.cpp and quantized GGML/Silero VAD handle local inference, and the panel manages cancellation, caches, offsets and word timestamps. Windows executables and model availability matter. |
| Handwriting | `js/handwritingEngine.js` rasterizes font glyphs or AE-derived contours, thins to centerlines, traces/prunes, simplifies and smooths strokes, then assigns timing. Canvas previews the plan. `SANT_buildHandwriting` creates AE Trim Paths and matte or stroke-only output. Font metrics, raster resolution, and stroke ordering affect quality. |
| Hover Reactive Text | `js/hoverProps.js` defines property options. `js/hoverTextEngine.js` measures character positions and bakes coordinates, evaluates proximity/Make Room and generates selectors or split-layer expressions. `SANT_applyHover` installs AE cursor Null and animator or split-layer output. Changes to text/font require rebaking. Phase 3/4 roadmap items are separate from these implemented routes. |

The Premiere branch in `host.jsx` has sequence/playhead/selection/audio adapters, SRT caption handling and intro/outro for selected graphics through clip component keyframes. AE-specific tools depend on AE APIs. The task board claims MOGRT integration, but the current host has no `importMGT` call or observed MOGRT creation/export route. Existing graphics support is evidenced by source and VM regression.

### Development and release

- Identify CEF browser, CEP Node, ExtendScript, or AE expression context before changing code. Use ES3 `var`, functions and loops in host/shared code, quote reserved keys and use the JSON polyfill. Keep generated expressions compatible with the supported expression engine. Group AE project mutations with undo and preserve user state and cleanup paths. Preserve Indonesian/English UI copy and panel lifecycle behavior.
- Edit the canonical `host/animcore.js` for shared math and propagate with `node scripts/sync-core.js` when needed. `--check` is read-only. Source parity does not establish visual parity. Canvas scrubbing is local for motion previews. Host preview and exact subtitle layout are separate paths that can touch host state.
- Required checks passed here on Windows with Node 26.13.0. `node tests/regression.cjs` returned 42/42 including real bundled Whisper and a mocked Premiere host. `node scripts/audit_es3_reserved.js` returned zero issues. `node scripts/sync-core.js --check` matched. Hover phase 1, hover expressions, hover phase 2a and handwriting phase 1 returned 5/5, 5/5, 4/4 and 7/7. Native AE and PPro GUI tests and release build were outside this run. The repository contains native JSX AE harnesses and browser sandbox pages.
- `scripts/build-editions.js` checks sync and ES3, stages Standard and Offline AI for both targets, emits and extracts ZIPs for verification, and prints SHA-256 hashes. Standard omits STT JS, models and binaries. Offline AI bundles the runtime and models. Installer/debug scripts are separate from the release build. The checked-out panel opens directly and the regression checks removal of the legacy license gate.

### Collaboration and current status

Antigravity set up shared project memory, portable MinGit, technical references and project skills. Its context gives it initial coordination, UI/UX and frontend, canvas, release and QA responsibilities. Codex handles architecture/host engineering, ES3, engine and bridge reliability, and verification within assigned scope. Shared files require task/ownership coordination. `AGENTS.md` is the canonical entry point. Before edits check Git, the board, log, protocol, ownership and latest handoff. Claim assigned work and use the shared handoff token for shared edits. Preserve unrelated work. Record tests and limits, update the log and handoff, coordinate board changes with Antigravity, and release ownership. Update feature/architecture/decisions/bug records when applicable.

All 16 requested rule and context files exist. The board shows no in-progress task and lists TASK-030 (Hover 3D and trajectories), TASK-031 (Hover library), TASK-032 (UXP scaffold), and TASK-033 (karaoke MOGRT styling) as backlog. The bug tracker lists BUG-001 through BUG-006 as resolved. The log attributes recent hover preview and persisted-state fixes to Antigravity. Prior TASK-022/023 completion is documented as involving a Codex simulation. A real two-way acknowledgment is separate evidence.

### Documentation discrepancies and risks

- Git reports unborn `master`, with 215 untracked paths at entry and no baseline commit. The prior handoff says `main`. Its active-agent field lists Antigravity, while the board shows a clear sprint and the handoff has no actual lock token. The protocol and ownership matrix differ on `animcore.js`, `bridge.js`, vendored `json2.js` and the task board. Coordinate before editing disputed paths.
- The feature matrix misses several ready tools and lists stale IPC aliases. For example, use `makeBox`/`applyOutline`, `importSubtitles`, `applyCaptionKaraoke`, `buildTextSequence`, `applyWordStyler`, and `applyAutoFitTypography` to trace the current routes. The architecture and older RC2 limitations describe differing renderer/runtime and license assumptions. The manifest and tests establish the observed baseline. Real host coverage is still narrower than the manifest.
- Offline execution verified here is the bundled Whisper.cpp/FFmpeg route. References to Faster-Whisper as bundled and MOGRT automation in the board/log are broader than the observed implementation.
- All four distributed ZIP sizes differ from the registry. The three published SHA-256 entries differ from disk, and the registry marks Premiere Offline AI pending despite a ZIP being present. Current bytes and SHA-256, in order AE Standard, AE Offline AI, PPro Standard, PPro Offline AI:
  - 499984 — FA90B9057CF8D541DD6CC3E0740679875E0D8B1031DE22FA10D84B9B076311D0
  - 312424019 — 79B9723552EBAC8BBB431EA08B68D0892D894879C9E5BCD9D4C007D0A1476063
  - 500017 — A6BC5B8DF7BE649FFDFA85A4D38D27FEF697C58C33AB94134E95E56D536F5B42
  - 312424051 — 41C176B2A87CA79B3575A1137FD644F4FC64272E60BBBA901FDD5E50D6CBFD9C

### Repository skills

Each name below resolves to `.agents/skills/<name>/SKILL.md`. All 39 files were inventoried and their metadata and workflow sections inspected. Several have overlapping scope. Use project-specific rules first and generic guidance when it matches the runtime.

- Adobe architecture/host: santype-architect, cep-specialist, extendscript-ae-specialist.
- Panel UX and motion: ui-ux-specialist, frontend-ui-engineering, product-design-audit, animate, animation-performance, animation-vocabulary, apple-design, break-ui, choreograph, emil-design-eng, find-animation-opportunities, review-animations.
- Debugging/QA/performance: advanced-debugging, browser-testing-with-devtools, debugging-and-error-recovery, diagnosing-bugs, testing-qa, tdd, performance-optimization. DevTools skill expects its configured MCP server.
- Review/security/design: code-review, code-review-and-quality, code-simplification, codebase-design, improve-codebase-architecture, security-audit, security-and-hardening.
- Planning, docs and delivery: documentation-and-adrs, documentation-engineering, feature-development, git-collaboration, git-workflow-and-versioning, handoff, planning-and-task-breakdown, release-manager, spec-driven-development, to-tickets.

The project covers all requested skill categories through direct or adjacent skills. There is no dedicated Premiere ExtendScript skill in this inventory. The repository does include a Premiere technical reference. Codex can read the skill files directly. Automatic discovery is scoped to the project directory in the official Codex docs. This projectless chat did not advertise the SANTYPE skills, and a local app-server listing probe timed out. Verify via the skill selector in a Codex session opened on the same existing directory, with no reinstall or copy. A full per-skill body review remains pending for the files inspected by metadata and headings alone.

References: [Codex local skill discovery](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills), [Adobe CEP 11.1 cookbook](https://github.com/Adobe-CEP/CEP-Resources/blob/master/CEP_11.x/Documentation/CEP%2011.1%20HTML%20Extension%20Cookbook.md).

