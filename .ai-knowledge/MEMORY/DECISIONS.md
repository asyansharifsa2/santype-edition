# SANTYPE Architectural Decision Records (`DECISIONS.md`)

Bridged with [`.santype/DECISIONS.md`](../../.santype/DECISIONS.md). All entries follow the structured Memory Quality Rules.

---

## Summary of Active ADRs (`ADR-001` – `ADR-008`)

| ADR ID | Title | Date | Status | Key Files | Confidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ADR-001** | Strict ExtendScript ES3 Adherence & Automated AST Audit | `2026-10-25` | Accepted | `host/host.jsx`, `host/animcore.js`, `scripts/audit_es3_reserved.js` | 100% |
| **ADR-002** | Dual-Engine Mathematical Parity via `host/animcore.js` | `2026-10-25` | Accepted | `host/animcore.js`, `host/host.jsx`, `scripts/sync-core.js` | 100% |
| **ADR-003** | Coordinate Pre-Baking (`cx[]`, `cy[]`) for Hover Text Expressions | `2026-11-06` | Accepted | `js/hoverTextEngine.js`, `host/host.jsx` | 100% |
| **ADR-004** | Bundled Offline AI Inference (`whisper-cli.exe` + `ffmpeg.exe`) | `2026-10-26` | Accepted | `js/speechToText.js`, `bin/whisper/*`, `models/*` | 100% |
| **ADR-005** | Single-Panel Unified UI Shell with `TAKit` (`js/ui.js`) | `2026-10-27` | Accepted | `index.html`, `js/ui.js`, `js/app.js` | 100% |
| **ADR-006** | Shared Multi-Agent Development System (Antigravity & Codex) | `2026-11-09` | Accepted | `AGENTS.md`, `GEMINI.md`, `CODEX_CONTEXT.md`, `.santype/*` | 100% |
| **ADR-007** | Synchronous Self-Healing Handwriting Preview & Momentum Junction Tracing | `2026-11-10` | Accepted | `js/handwritingEngine.js`, `js/preview.js`, `js/app.js`, `host/host.jsx` | 100% |
| **ADR-008** | Permanent 3-Location Auto-Sync & Unified `.ai-knowledge/` Bridge | `2026-11-10` | Accepted | `scripts/sync-all-3-locations.js`, `scripts/generate-repomap.js`, `.ai-knowledge/*` | 100% |

---

## Detailed New Records (`ADR-007` & `ADR-008`)

### ADR-007: Synchronous Self-Healing Handwriting Preview & Momentum Junction Tracing
- **Topic**: Fail-safe local handwriting preview and continuous stroke extraction across letter junctions
- **Description**:
  - Replaced async `requestAnimationFrame`-gated plan building (`buildHandwritingPlanAsync`) in `js/app.js` with synchronous `HWE.buildHandwritingPlan` and a dual `requestAnimationFrame` + `setInterval(33ms)` playback driver.
  - Added multi-stage self-healing fallback in `rasterize()` so PostScript font names (`LucidaHandwriting-Ita`, etc.) never result in `0 Strokes`.
  - Added diagonal-shortcut filtering and 3-pixel lookahead Momentum Continuity (`dot > 0.15`) in `traceSkeleton()`, plus `t`/`f` crossbar and `i`/`j` dot deferral in `orderAndOrientStrokes()`.
- **Source / Evidence**: `tests/test_handwriting_phase1.js` (`9/9 PASS`), `tests/regression.cjs` (`42/42 PASS`)
- **Date**: `2026-11-10`
- **Status**: Accepted
- **Relevant Files**: `js/handwritingEngine.js`, `js/preview.js`, `js/app.js`, `host/host.jsx`
- **Confidence**: 100%

### ADR-008: Permanent 3-Location Auto-Sync & Unified `.ai-knowledge/` Bridge
- **Topic**: Eliminating drift across Workspace, Live CEP Extension, and 4 Distribution ZIPs
- **Description**:
  - Every code edit must be synchronized across Location 1 (`SANTYPE-RC2`), Location 2 (`%APPDATA%\Adobe\CEP\extensions\TextAnimator`), and Location 3 (`Documents\Asyan\Text Animator` 4 ZIPs + extracted folder) via `node scripts/sync-all-3-locations.js`.
  - `.ai-knowledge/` and `.santype/` are bridged so both Antigravity and Codex operate with retrieval-first context without repeating full-repository scans.
- **Source / Evidence**: `scripts/sync-all-3-locations.js`, `.ai-knowledge/CORE/SYSTEM_RULES.md`
- **Date**: `2026-11-10`
- **Status**: Accepted (Permanent Rule)
- **Relevant Files**: `scripts/sync-all-3-locations.js`, `AGENTS.md`, `CODEX_CONTEXT.md`, `.ai-knowledge/CORE/SYSTEM_RULES.md`
- **Confidence**: 100%
