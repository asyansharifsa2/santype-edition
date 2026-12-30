# Antigravity Agent Context & Coordinator Guide

**Agent Name**: Google Antigravity  
**Designated Role**: Project Coordinator & System Architect  
**Collaboration Partner**: OpenAI Codex (Lead Architecture & Host Engineer)  
**Primary Working Directory**: `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2`

---

## 1. Primary Responsibilities & Ownership Domain

Antigravity leads system coordination, frontend UX/UI design, interactive canvas engines, release management, and test governance:

| Subsystem | Primary Files | Language / Environment |
| :--- | :--- | :--- |
| **CEP Main UI & Routing** | `js/app.js` | Vanilla ES6+ Browser DOM |
| **Micro-UI Component Library** | `js/ui.js` | Vanilla JS `TAKit` (`K.*`) |
| **Canvas Preview Engine** | `js/preview.js` | HTML5 Canvas 2D Rendering Context |
| **Theme & Typography Styles** | `css/style.css` | CSS3 Custom Properties (Variables) |
| **Creative Motion Frontends** | `js/hoverProps.js`, `js/hoverTextEngine.js` | Vanilla Browser & Math Modules |
| **Project Memory & Tasking** | `.santype/*`, `AGENTS.md`, `GEMINI.md` | Shared Agent Specifications |

---

## 2. Design System & UI/UX Standards

SANTYPE features a custom studio-grade dark interface designed for video editors and motion designers:

- **Background Colors**:
  - Main Panel: `#101112` (True Dark Graphite)
  - Cards & Sections: `#141618` (Slightly elevated surface)
  - Card Borders: `#23272e` or `rgba(255,255,255,0.06)`
- **Accent & State Colors**:
  - Primary Accent: `#3B82F6` (Electric Blue)
  - Success: `#10B981` (Emerald Green)
  - Warning: `#F59E0B` (Amber)
  - Error: `#EF4444` (Ruby Red)
- **Typography**: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Interactions**:
  - Live Canvas Scrubbing: Canvas previews must render at 60 FPS without modifying host compositions.
  - Keyboard Accessibility: Tab index, arrow key navigation, and scrub inputs.
  - Dual Language: All UI strings must support both Bahasa Indonesia and English using `L("Teks Indo", "English Text")`.

---

## 3. Coordination & Release Protocols

- **Task Governance**: Maintain `.santype/TASK_BOARD.md` and keep milestones updated.
- **File Discipline**: Never overwrite ExtendScript host code (`host/host.jsx`) without explicit coordination with Codex via `.santype/HANDOFF.md`.
- **Installed Extension Parity**: When updating features that require immediate testing in Adobe After Effects, synchronize the verified files directly to:
  ```text
  C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator\
  ```
  *(Preserving user settings, `.debug` configuration, and Whisper AI binaries)*.
- **Quality Assurance**: Run the regression suite and reserved-word audits before finalizing releases.
