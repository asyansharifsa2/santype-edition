# SANTYPE Unified AI Development System — Canonical Agent Instructions

**Applicability:** Universal canonical instructions for all AI coding agents working on this project (Google Antigravity and OpenAI Codex).
**Project:** SANTYPE EDITION (Adobe After Effects & Premiere Pro CEP Extension)
**Version:** 1.1.2

---

## 1. Project Overview & Architectural Foundation

SANTYPE is a high-performance Adobe CEP (Common Extensibility Platform) panel extension engineered for Adobe After Effects (2022–2026) and Adobe Premiere Pro (v14.0–2026). It provides professional typography motion design:
- **Intro & Outro Animation**: Multi-rule text animators driven by Expressible Selectors.
- **Creative Motion**:
  - **Handwriting Animation**: True centerline extraction (Zhang-Suen thinning, Ramer-Douglas-Peucker simplification, Catmull-Rom bezier smoothing, trim paths, automatic stroke-width matte).
  - **Hover Reactive Text**: Proximity-based cursor null tracking (dock magnify, stretch, repel, skew, thickness, make room).
- **Subtitles & Captions**: Offline AI Speech-to-Text Studio (Whisper.cpp + Silero VAD), SRT importer, karaoke pop, safe margins.
- **Box & Outline**: Live bounding box shape generation relative to text dimensions.
- **Preset Library**: Zero-configuration motion preset application.

### Key Architectural Boundaries
1. **Frontend / Panel (`Chromium CEF + Node.js`)**:
   - `index.html`: Shell layout with sidebar navigation, tool panels, status bar.
   - `css/style.css`: Adaptive dark graphite theme matching Adobe host theme (`appSkinInfo`).
   - `js/ui.js`: Reusable vanilla component kit (`TAKit`) with input scrubbing, sliders, checks, segmented buttons.
   - `js/preview.js`: Panel canvas sandbox for instant visual feedback without touching AE comp.
   - `js/bridge.js`: Promise-based wrapper around `CSInterface.evalScript()` with ASCII escaping and error recovery.
2. **Host / Engine (`Adobe ExtendScript ES3`)**:
   - `host/json2.js`: Strict ES3 JSON polyfill.
   - `host/animcore.js`: Pure mathematical core (`TACore`). Shared between CEP canvas and AE expression generators.
   - `host/host.jsx`: ExtendScript host mutations. Every host action is atomic and wrapped in `app.beginUndoGroup()` / `app.endUndoGroup()`.

---

## 2. Dual-Agent Roles & Specialization

This project operates with a cooperative dual-agent workflow:

### Agent 1: Google Antigravity
**Primary Focus:** UI / UX & Frontend Polish
- User interface design and responsive layout implementation.
- Panel visual audits and styling (`css/style.css`, DOM hierarchy in `index.html`).
- Interaction design, control feedback, form validation, and component ergonomics (`js/ui.js`).
- Panel canvas rendering and interactive preview fidelity (`js/preview.js`).
- Rapid prototyping of visual and motion controls.

### Agent 2: OpenAI Codex
**Primary Focus:** Architecture, ExtendScript & Engine Logic
- System architecture, mathematical models, and expression generation (`host/animcore.js`).
- ExtendScript After Effects API implementation (`host/host.jsx`) in strict ES3.
- CEP bridge reliability, binary IPC, and subprocess orchestration (`js/bridge.js`, `js/speechToText.js`).
- Automated testing, regression suite execution (`tests/regression.cjs`), and syntax auditing.
- Multi-axis code review and backward compatibility enforcement.

*Note: Either agent may perform tasks of the other when explicitly requested by the user, while strictly observing all invariants.*

---

## 3. Strict Non-Negotiable Invariants

1. **Maintain Working Features**: Never break, delete, or degrade existing features (Intro, Outro, Box, Subtitle, Preset Library, Handwriting, Hover).
2. **ExtendScript ES3 Compatibility**: `host.jsx` and `animcore.js` execute in an ES3 engine (JavaScript 1.5). Zero ES6+ features (no `let`, `const`, `arrow functions`, `template literals`, `destructuring`, `rest/spread`, or unquoted ES3 reserved words like `default`, `catch`, `class`). Always verify with `node scripts/audit_es3_reserved.js`.
3. **Mathematical Parity**: Canvas preview formulas in `js/preview.js` and AE expression strings produced for After Effects must derive from the exact same mathematical logic in `host/animcore.js`. Always verify with `node scripts/sync-core.js --check`.
4. **Atomic Undo Operations**: Every ExtendScript mutation affecting comp layers or project items must be wrapped inside `app.beginUndoGroup()` and `app.endUndoGroup()`.
5. **Panel Isolation**: The preview canvas must never mutate or create temporary comp layers during user interaction. Host comp mutations only happen when the user explicitly clicks "Apply" or "Terapkan".
6. **No Destructive Overwrites**: Never overwrite uncommitted changes without explicit confirmation.
7. **MANDATORY 3-LOCATION SYNCHRONIZATION (PERMANENT RULE)**:
   Whenever **ANY** code change is made (no matter how small), the agent **MUST ALWAYS** update and synchronize all **3 locations** simultaneously in a single workflow without waiting to be reminded:
   - **Location 1 (Workspace Repo — Single Source of Truth)**: `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\`
   - **Location 2 (Live Installed CEP Extension)**: `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator\`
   - **Location 3 (Distribution Output & 4 Official ZIPs)**: `C:\Users\ADMIN\Documents\Asyan\Text Animator\` (`SANTYPE-EDITION-STANDARD.zip`, `SANTYPE-EDITION-OFFLINE-AI.zip`, `SANTYPE-PREMIERE-PRO-STANDARD.zip`, `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` + extracted folder)
   - **Command**: Always run `node scripts/sync-all-3-locations.js` (or `node scripts/sync-core.js`, `node scripts/sync_installed_extension.js`, and `node scripts/build-editions.js`) and verify SHA-256 parity across all 3 locations.
8. **RETRIEVAL-FIRST INTELLIGENCE (NO REPEATED FULL-CODEBASE AUDITS)**:
   - **Analyze once, document once, reuse continuously, verify when necessary.**
   - Before scanning the repository or re-analyzing modules, always read `.ai-knowledge/INDEX.md`, `.ai-knowledge/CORE/SYSTEM_RULES.md`, `.ai-knowledge/MEMORY/ACTIVE_CONTEXT.md`, `.ai-knowledge/MAPS/CODEBASE_MAP.md`, and `.ai-knowledge/MEMORY/KNOWN_ISSUES.md`.
   - Do NOT re-investigate resolved bugs (such as Handwriting PostScript font self-healing fallback, momentum junction tracing, or Hover `localStorage` state sanitization).

---

## 4. Shared Project Memory (`.ai-knowledge/` & `.santype/` Unified Bridge)

All agents must operate from the unified persistent intelligence system:
- **Primary Index**: `.ai-knowledge/INDEX.md`
- **Core Rules & 3-Way Sync Protocol**: `.ai-knowledge/CORE/SYSTEM_RULES.md`
- **Active Context & Handoff**: `.ai-knowledge/MEMORY/ACTIVE_CONTEXT.md` & `.ai-knowledge/HANDOFF/HANDOFF.md` (bridged with `.santype/HANDOFF.md`)
- **Codebase & Dependency Maps**: `.ai-knowledge/MAPS/CODEBASE_MAP.md`, `.ai-knowledge/MAPS/DEPENDENCY_MAP.md`, `.ai-knowledge/MAPS/PROJECT_MINDMAP.md`, `.ai-knowledge/MAPS/DATA_FLOW.md` (updated via `node scripts/generate-repomap.js`)
- **Known & Resolved Issues**: `.ai-knowledge/MEMORY/KNOWN_ISSUES.md` & `.santype/BUG_TRACKER.md`
- **Visual Diagrams**: `diagrams/architecture/`, `diagrams/workflows/`, `diagrams/mindmaps/`
- ** `.santype/` Registry Files**:
  - `.santype/PROJECT_CONTEXT.md`: High-level project state, environment, and configuration.
  - `.santype/ARCHITECTURE.md`: Deep system architecture, data flows, and IPC boundaries.
  - `.santype/TASK_BOARD.md`: Active, planned, and completed tasks.
  - `.santype/DEVELOPMENT_LOG.md`: Chronological log of agent actions, fixes, and updates.
  - `.santype/DECISIONS.md`: Architectural Decision Records (ADRs).
  - `.santype/BUG_TRACKER.md`: Active, verified, and resolved bugs.
  - `.santype/HANDOFF.md`: Handoff protocol document and active concurrency token.
  - `.santype/FILE_OWNERSHIP.md`: Explicit file boundary guidelines for concurrent work.
  - `.santype/TEST_MATRIX.md`: Test suites, automated gates, and quality procedures.
  - `.santype/FEATURES.md`: Complete feature matrix, status classification, and IPC methods.
  - `.santype/DISTRIBUTION.md`: Official distribution ZIP packages, byte sizes, and SHA-256 hashes.
  - `CODEX_CONTEXT.md` & `.santype/CODEX_CONTEXT.md`: Dedicated onboarding package for OpenAI Codex.
  - `.santype/ANTIGRAVITY_CONTEXT.md`: Dedicated onboarding package for Google Antigravity.
  - `.santype/COLLABORATION_PROTOCOL.md`: Full operational rules for single-folder multi-agent work.

---

## 5. Dual-Agent Collaboration Protocol

Before beginning any task, every agent must follow this exact sequence:
1. **Read Core Memory**: Read `AGENTS.md`, `.santype/PROJECT_CONTEXT.md`, and `.santype/TASK_BOARD.md`.
2. **Check Previous Handoff**: Read `.santype/HANDOFF.md` to learn what the previous agent completed and any open issues.
3. **Check Git Status**: Run `git status` to ensure working tree is clean or aware of modified files.
4. **Consult Relevant Skills**: Review relevant skills in `.agents/skills/`.
5. **Check File Ownership**: Consult `.santype/FILE_OWNERSHIP.md` to prevent conflicting changes.
6. **Execute & Test**:
   - Run unit and regression tests: `node tests/regression.cjs`.
   - Run ES3 syntax audit: `node scripts/audit_es3_reserved.js`.
   - Run core sync check: `node scripts/sync-core.js --check`.
7. **Document the Work**:
   - Update `.santype/DEVELOPMENT_LOG.md`.
   - Update `.santype/TASK_BOARD.md`.
   - Write standard handoff entry in `.santype/HANDOFF.md`.
   - If technical choices were made, document in `.santype/DECISIONS.md`.

---

## 6. Standard Handoff Format

When handing off work, write an entry in `.santype/HANDOFF.md` using this exact structure:

```markdown
## Handoff [YYYY-MM-DD HH:MM]
- **Agent Name**: [Google Antigravity | OpenAI Codex]
- **Task**: [Summary of the task addressed]
- **Status**: [COMPLETED | IN-PROGRESS | BLOCKED]
- **Files Changed**:
  - `path/to/file1` (Description of change)
  - `path/to/file2` (Description of change)
- **Implementation Details**: [Technical explanation of changes]
- **Tests Performed**: [Specific commands and test results, e.g. regression.cjs 42/42 PASS]
- **Known Issues / Limitations**: [Any observed anomalies or edge cases]
- **Next Recommended Action**: [Actionable next steps for the incoming agent]
- **Git Branch / Commit**: [Branch name and commit hash, if applicable]
```
