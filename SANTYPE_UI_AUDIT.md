# SANTYPE_UI_AUDIT.md

> **SANTYPE EDITION — Full Frontend UI/UX Audit**
> Audited files: `index.html`, `css/style.css`, `js/ui.js`, `js/preview.js`, `js/app.js`, `js/licenseGuard.js`.

---

## 1. Executive Summary of Findings

The existing SANTYPE EDITION frontend (`UI v5`) already has a strong dark/light Spectrum-inspired base, `TAKit` component primitives, `TAKit.UIScale` zoom-aware `ResizeObserver`, and a functional sidebar registry (`TOOL_REGISTRY`). However, several systemic UI/UX gaps prevent it from feeling like a cohesive, modern, responsive studio-grade plugin:

1. **Split Layout & Column Proportion Gaps (`css/style.css`, `js/ui.js`)**:
   - `TAKit.UIScale.updateSplit()` currently triggers `data-split="1"` at `#workspaceBody.clientWidth >= 450px` (`js/ui.js:857`), which squeezes two columns into ~215px each on medium panels (`450px–759px`).
   - `.tool-split-layout` uses `1fr 1.15fr` (46.5% Preview / 53.5% Controls) instead of a Preview-dominant **~55% Left / ~45% Right** studio split with a user-resizable divider.
   - Studios 1–3 (`buildTextTypingStudio`, `buildChatBubbleStudio`, `buildExtrusionStudio`) wrap their columns in `.tool-preview-column` and `.tool-controls-column`, which lack dedicated rules in `css/style.css` (the CSS selectors only targeted `> .tool-preview-sticky` directly).
   - Preview canvases inside `.tool-split-layout` have a hardcoded `max-height: 220px !important` (`css/style.css:3705`), wasting vertical space on wide (`960px` / `1200px`) panels.

2. **Preview & Timeline Ergonomics**:
   - Preview controls lack a dedicated **-1f / +1f Frame Stepper**, **Preview Zoom (`Fit`, `50%`, `100%`, `200%`)**, and **Fit Width / Fit Height** stage modes.
   - Timecode readouts (`0.00 / 3.00d` in `index.html:203`) use Indonesian suffix `d` (`detik`) instead of `s`.

3. **Settings & Progressive Disclosure**:
   - Dense studios (Text Selection & Typing Studio, Chat Bubble Animator, Extrusion FX, Settings) show all controls at once without **Simple / Advanced mode** filtering, **Settings Search**, **Modified/Override indicators**, or **Reset Section** actions.

4. **Mixed-Language UI Copy**:
   - `index.html` contains hardcoded Indonesian labels/tooltips (`Belum dicek`, `Perkecil UI`, `Tutup`, `Terapkan Intro`, `Hapus`, `Salin JSON`, `Impor JSON`, `Latar preview`, `Kurva & Timeline Detail`, etc.).
   - `js/app.js` contains mixed Indonesian/English strings in `L(id, en)` calls, fallback labels, toast messages, and `state.lang` switching.

5. **Design System & Micro-Polish**:
   - `css/style.css` mixes legacy token aliases (`--s1..--s5`, `--r`, `--fs`) with ad-hoc inline styles in `js/app.js` (`style="padding: 14px 16px;"`, inline card margins/gaps).
   - Sidebar & workspace transitions, focus-visible rings, and custom scrollbars can be unified under strict `4/8/12/16/20/24px` spacing tokens and consistent `150ms–200ms` cubic-bezier transitions.

---

## 2. Read-Only / Protected Systems

- **Existing Intro Module** (`panel-intro`, `introMount`, `renderWordBoxTimeline` / `wtl-*`, `TACore` intro expression compiler): Strictly **READ-ONLY**. Global shell styling and responsive wrapper updates must preserve Intro layout, presets, timing, and keyframe outputs with zero regressions.
- **Licensing Engine** (`js/licenseGuard.js`, `js/edition.js`): ECDSA verification, `.lic` parsing, and activation gates remain untouched; only UI presentation and English copy are refined.
