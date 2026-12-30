# Architectural Decision Records (ADRs)

**Canonical Architectural Choices and Technical Trade-Offs for SANTYPE**

---

## ADR-001: Strict ExtendScript ES3 Adherence & Automated AST Audit
- **Date**: 2026-10-25
- **Status**: Accepted (Non-negotiable)
- **Context**: Adobe After Effects and Premiere Pro evaluate `host/host.jsx` using an embedded ES3 virtual machine. Any ES5/ES6 syntax (`let`, `const`, arrows, template strings) or unquoted ES3 reserved words (`rule.default`) crashes host execution.
- **Decision**: All ExtendScript code must remain strict ES3. An automated script (`scripts/audit_es3_reserved.js`) gates all commits and pull requests.
- **Consequences**:
  - Positive: Zero ExtendScript runtime crashes across AE 2022–2026.
  - Trade-off: Developers cannot use modern JS conveniences in host scripts.

---

## ADR-002: Dual-Engine Mathematical Parity via `host/animcore.js`
- **Date**: 2026-10-25
- **Status**: Accepted
- **Context**: Discrepancies between panel canvas animation preview and After Effects timeline render confuse users and damage product trust.
- **Decision**: Centralize all motion formulas, easing functions, and coordinate math in `host/animcore.js` (`TACore`). Synchronize byte-for-byte with `host/host.jsx` via `scripts/sync-core.js`.
- **Consequences**:
  - Positive: Guaranteed visual parity between canvas sandbox and exported AE renders.
  - Trade-off: Changes to math must be validated across both browser and ExtendScript engines.

---

## ADR-003: Coordinate Pre-Baking for Text Animator Expressions
- **Date**: 2026-11-06
- **Status**: Accepted
- **Context**: After Effects Expression Selectors provide `textIndex` and `textTotal` but do not expose spatial character coordinates. Calling `sourceRectAtTime()` inside an active animator expression causes circular dependency loops and severe preview stutter.
- **Decision**: Measure character positions in CEP using canvas `measureText` with kerning and font tracking, bake coordinates into `cx[]` and `cy[]` literal constant arrays, and write them directly into the expression string.
- **Consequences**:
  - Positive: Instant $O(1)$ coordinate lookup per character; zero circular dependencies; smooth 60 FPS playback.
  - Trade-off: If the user changes text content or font family in AE, they must click "Re-bake Character Centers" in the panel.

---

## ADR-004: Bundled Offline AI Inference over Cloud APIs
- **Date**: 2026-10-26
- **Status**: Accepted
- **Context**: Motion designers frequently work under strict NDAs and air-gapped studio networks where uploading audio or client scripts to cloud APIs is prohibited.
- **Decision**: Bundle local Faster-Whisper / Whisper.cpp binaries (`bin/whisper/`) and quantized GGML models (`models/`). Extract 16kHz mono audio directly via embedded `ffmpeg.exe`.
- **Consequences**:
  - Positive: 100% private, zero subscription cost, works offline, compliant with enterprise studio NDAs.
  - Trade-off: Extension bundle size is larger (~250MB).

---

## ADR-005: Single-Panel Unified UI Shell with TAKit
- **Date**: 2026-10-27
- **Status**: Accepted
- **Context**: Managing multiple floating CEP windows in After Effects causes window focus conflicts, docking issues, and duplicate state management.
- **Decision**: Standardize on a single responsive CEP panel (`index.html`) using a lightweight vanilla UI library (`js/ui.js` - `TAKit`) and a dynamic tool registry (`TOOL_REGISTRY`).
- **Consequences**:
  - Positive: Seamless docking, instant tab switching, shared comp/layer status, zero framework bloat (no React/Vue runtime overhead).
  - Trade-off: Complex custom components must be maintained in vanilla JS.

---

## ADR-006: Shared Multi-Agent Development System (Antigravity & Codex)
- **Date**: 2026-11-09
- **Status**: Accepted
- **Context**: Development is shared by Google Antigravity and OpenAI Codex. Divergent instructions or isolated task lists cause race conditions and broken conventions.
- **Decision**: Establish `AGENTS.md` as the canonical instruction file, `GEMINI.md` as the Antigravity role definition, `.agents/skills/` as the shared capability repository, and `.santype/` as persistent project memory.
- **Consequences**:
  - Positive: Unified coding standards, shared task boards, flawless handoffs between agents.
  - Trade-off: Agents must strictly update `.santype/` records at every milestone.

---

## ADR-007: Unconditional Browser + CommonJS Export in Adobe CEP `--mixed-context`
- **Date**: 2026-11-10
- **Status**: Accepted (Non-negotiable)
- **Context**: In `CSXS/manifest.xml`, SANTYPE runs with `--enable-nodejs` and `--mixed-context`. In this mode, both `window` and `module.exports` exist globally when `<script src="js/...">` tags execute in `index.html`. A standard UMD wrapper using `if (typeof module === 'object' && module.exports) { module.exports = api; } else { root.MyModule = api; }` takes the `if` branch and skips the `else` branch, leaving `window.MyModule === undefined` in the CEP panel!
- **Decision**: Every dual-environment JS module (`js/handwritingEngine.js`, `js/hoverTextEngine.js`, `js/hoverProps.js`, `host/animcore.js`) MUST assign its API to `window`, `self`, `globalThis`, AND `module.exports` unconditionally (never inside an `else` of `module.exports`).
- **Consequences**:
  - Positive: Modules load reliably both via `<script>` tags in Adobe CEP mixed-context and via `require()` in Node.js test suites.
  - Trade-off: None.
