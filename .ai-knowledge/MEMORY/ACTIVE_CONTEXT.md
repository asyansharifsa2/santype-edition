# SANTYPE Active Working Context (`ACTIVE_CONTEXT.md`)

- **Last Updated**: `2026-11-10T06:10:00+07:00`
- **Last Active Agent**: **Google Antigravity**
- **Incoming / Partner Agent**: **OpenAI Codex** / Next Antigravity Session
- **Lock Status**: `UNLOCKED`

---

## 1. Current State & Recently Completed Work

1. **Handwriting Animation Overhaul & Instant Self-Healing Preview (Completed & Synced 2026-11-10)**:
   - **`js/handwritingEngine.js`**:
     - Upgraded `resolveFontFamily(rawFont)` to split CamelCase and strip PostScript suffixes (`-Ita`, `-Italic`, `-Regular`, `-Bold`, `-MT`, `-PS`, `-Roman`, e.g., `"LucidaHandwriting-Ita"` -> `"Lucida Handwriting"` italic).
     - Upgraded `rasterize()` with fallback font chain (`"Lucida Handwriting", "Segoe Script", "Comic Sans MS", cursive, sans-serif`) and **mandatory self-healing fallback** (`alpha > 64` check -> immediate redraw with system script/sans-serif + synthetic vector fallback so `text.trim().length > 0` is 100% guaranteed to produce `inkPixels > 0`).
     - Upgraded `traceSkeleton()` to skip bogus diagonal shortcuts across orthogonal junctions and follow **Momentum Continuity** (`peekBranchDirection` 3px lookahead, `dot > 0.15`) so loops and stems don't fragment at intersections.
     - Upgraded `orderAndOrientStrokes()` and `chainHandwritingStrokes()` (`< 8px` endpoint merging with `cos > 0.15`, Top-to-Bottom vertical stems, Left-to-Right horizontal bars, and deferring both `t`/`f` short crossbars and `i`/`j` dots after main stems).
   - **`js/preview.js` & `js/app.js`**:
     - Added `#hwPreviewText` ID to preview textarea (auto-fills from footer `#statusLayer` or `"Santype"` if empty).
     - Converted `rebuildPlanAndPlay` in `buildHandwritingAnimTool` to **100% synchronous** execution (`HWE.buildHandwritingPlan`) with dual `requestAnimationFrame` + `setInterval(33ms)` playback driver so preview renders and animates immediately even when AE Comp is unfocused or `"No active comp"`.
   - **`host/host.jsx`**:
     - Updated `SANT_collectVectorShapes` in strict ES3 to accumulate `ADBE Vector Transform Group` (`Position - Anchor`) offsets.

2. **3-Location Synchronization & 4 Official Distribution ZIPs (Completed & Verified 2026-11-10)**:
   - Executed `node scripts/sync-core.js`, `node scripts/sync_installed_extension.js`, and `node scripts/build-editions.js`.
   - Created `scripts/sync-all-3-locations.js` and `scripts/generate-repomap.js`.
   - Verified SHA-256 parity across:
     - **Location 1**: `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\`
     - **Location 2**: `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator\`
     - **Location 3**: `C:\Users\ADMIN\Documents\Asyan\Text Animator\` (4 ZIPs + `SANTYPE-EDITION-OFFLINE-AI\`):
       1. `SANTYPE-EDITION-STANDARD.zip` — `504,875 bytes` — SHA-256: `2C0C31B23B2CC0F1084AC7E55A36F948774C90D554B046C37FE913B7A9C17C45`
       2. `SANTYPE-EDITION-OFFLINE-AI.zip` — `312,428,910 bytes` — SHA-256: `D4314ED10C496F50F53F9BFBFC5494538604547771D26A9AAFE35EC9D6159A3A`
       3. `SANTYPE-PREMIERE-PRO-STANDARD.zip` — `504,908 bytes` — SHA-256: `71D635E823278B928B42ECE27CFADB1778BD429EC1B424E8582BC40EB3C800F6`
       4. `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` — `312,428,942 bytes` — SHA-256: `F94A6B3FD3F52BC6C0836D71138480923BABEE63E5111A00D75D8E41F5DA4AFD`

3. **Persistent AI Intelligence System (`.ai-knowledge/` + `.santype/` + `diagrams/`)**:
   - Evaluated and integrated open-source skills (`codebase-mindmap`, `drawio-skill`, `memory-bank`, and custom `repomap-intelligence`) in `.agents/skills/`.
   - Established `.ai-knowledge/` and `diagrams/` cleanly bridged with `.santype/`.
   - Acknowledged OpenAI Codex's `CODEX-ONBOARDING-SYNC` handoff entry in `.santype/HANDOFF.md`.

---

## 2. Current Quality Gate Status
- `node tests/test_handwriting_phase1.js`: **9/9 PASS**
- `node tests/regression.cjs`: **42/42 PASS**
- `node scripts/audit_es3_reserved.js`: **0 violations**
- `node scripts/sync-core.js --check`: **0% drift**

---

## 3. Next Recommended Actions (Backlog)
- **TASK-030**: Hover Reactive Text Phase 3 — Per-Character 3D Transform & multi-line curved path trajectories.
- **TASK-031**: Hover Reactive Text Phase 4 — Preset Library integration with live card scrubbing.
- **TASK-032**: UXP Migration Scaffolding — Decouple DOM from Node.js primitives for Adobe UXP readiness.
