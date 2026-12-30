# SANTYPE Technical Research & Open-Source Candidate Evaluation (`RESEARCH.md`)

- **Topic**: Candidate Open-Source Intelligence Tools Evaluation & Adobe CEP/ExtendScript Technical Research
- **Date**: `2026-11-10`
- **Status**: Verified & Implemented
- **Confidence**: 100%

---

## 1. Candidate Open-Source Components Evaluation (2026-11-10)

All 4 candidate repositories were cloned, inspected for license, scripts, runtime dependencies, and compatibility with Windows PowerShell + OpenAI Codex + Google Antigravity:

| Candidate Repository | License | Availability | Technical Findings | Integration Decision |
| :--- | :--- | :--- | :--- | :--- |
| **1. `fockus/skill-memory-bank`** | MIT | Available (`bde42c69`) | Provides `.memory-bank/` lifecycle and 36 `/mb` slash commands backed by POSIX bash scripts (`scripts/mb-*.sh`). Directly executing its `.memory-bank/` bash scripts on Windows PowerShell conflicts with SANTYPE's existing `.santype/` (14 files) and `.ai-knowledge/` architecture. | **Installed as reference skill** in `.agents/skills/memory-bank/`; implemented native Windows-compatible 3-layer memory in `.ai-knowledge/` bridged with `.santype/`. |
| **2. `SylphxAI/repomap`** | MIT | Available (`0195f264`) | Rust CLI / MCP server (`@sylphx/repomap`) for standard ES module import graphs. However, SANTYPE uses global browser IIFEs (`window.TAKit`, `window.TAPreview`, `window.TACore`) and string-serialized `CSInterface.evalScript` RPC calls into ExtendScript `.jsx` (`host/host.jsx`). | **Implemented native SANTYPE mapper** (`scripts/generate-repomap.js`) + `.agents/skills/repomap-intelligence/SKILL.md` that indexes both JS globals and ExtendScript `TA.api.*` / `SANT_*` endpoints. |
| **3. `UnitedDiagram/code-mindmap-skill`** | MIT | Available (`72774ea4`) | Pure Python 3 stdlib scanner & renderer (`scan.py`, `render.py`) for interactive codebase mindmaps. Zero external pip dependencies; works offline. | **Installed** in `.agents/skills/codebase-mindmap/` + generated `.ai-knowledge/MAPS/PROJECT_MINDMAP.md` and `diagrams/mindmaps/santype-project-mindmap.mmd`. |
| **4. `Agents365-ai/drawio-skill`** | MIT | Available (`053600a8`) | MIT-licensed Draw.io Architecture Studio skill (`diagramctl.py`, `validate.py`) supporting editable `.drawio` XML and Mermaid diagrams. | **Installed** in `.agents/skills/drawio-skill/` + authored editable `.drawio` and `.mmd` diagrams in `diagrams/architecture/` and `diagrams/workflows/`. |

---

## 2. Adobe Technical Reference Library (`.santype/references/`)

Do not re-research basic CEP or ExtendScript APIs; consult the local reference guides first:
- [`.santype/references/cep-reference.md`](../../.santype/references/cep-reference.md): `CSInterface.js`, `manifest.xml`, mixed-context Node.js, `.debug` ports, and `appSkinInfo`.
- [`.santype/references/extendscript-ae-reference.md`](../../.santype/references/extendscript-ae-reference.md): After Effects `CompItem`, `TextLayer`, `ShapeLayer`, `sourceRectAtTime`, `ADBE` matchNames, and `KeyframeEase`.
- [`.santype/references/extendscript-ppro-reference.md`](../../.santype/references/extendscript-ppro-reference.md): Premiere Pro `app.project.activeSequence`, QE DOM, MOGRT/Essential Graphics clip components, and `.srt` caption tracks.
- [`.santype/references/uxp-migration-reference.md`](../../.santype/references/uxp-migration-reference.md): Future Adobe UXP hybrid/migration patterns.
