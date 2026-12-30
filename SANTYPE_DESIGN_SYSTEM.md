# SANTYPE_DESIGN_SYSTEM.md

> **SANTYPE EDITION — Unified Design System Specification**
> Implemented in `css/style.css` and `js/ui.js` (`TAKit`).

---

## 1. Color & Surface Tokens

| Token | Dark Theme (`data-theme="dark"`) | Light Theme (`data-theme="light"`) | Role |
| :--- | :--- | :--- | :--- |
| `--bg-main` | `#1D1D1D` | `#F3F5F8` | Primary workspace canvas |
| `--bg-sidebar` | `#161718` | `#E8EDF3` | Left navigation rail |
| `--bg-card` | `#232426` | `#FFFFFF` | Section cards & studio panels |
| `--bg-elevated` | `#2A2B2E` | `#F8FAFC` | Toolbars, pills & elevated groups |
| `--border` | `#2E3033` | `#CDD5E0` | 1px structural dividers |
| `--text-primary` | `#E8E8E8` | `#202938` | Primary headings & labels |
| `--text-secondary` | `#9A9DA1` | `#596779` | Secondary labels & hints |
| `--text-muted` | `#6B7280` | `#738094` | Muted metadata & placeholders |
| `--accent` | `#3B82F6` | `#2563EB` | Primary CTA, focus rings, active states |
| `--success` / `--warning` / `--error` | `#10B981` / `#F59E0B` / `#EF4444` | `#059669` / `#D97706` / `#DC2626` | Semantic feedback badges & toasts |

---

## 2. Spacing, Typography & Motion Scale

- **Spacing Scale**: `--sp-1: 4px`, `--sp-2: 8px`, `--sp-3: 12px`, `--sp-4: 16px`, `--sp-5: 20px`, `--sp-6: 24px`.
- **Typography**: `"Adobe Clean", "Segoe UI", system-ui, sans-serif` (`--fs: 11.5px` base) + `ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace` (`--mono`) with `font-variant-numeric: tabular-nums` enforced on timecodes (`.pv-time`), zoom values (`.zoom-val-btn`), numeric scrubbers (`.num`), and readouts.
- **Motion Tokens**: `--dur-fast: 120ms`, `--dur-med: 180ms`, `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, paired with `@media (prefers-reduced-motion: reduce)` override (`0.01ms`).

---

## 3. Core Interactive Components

- **Split Resizer (`.split-resizer`)**: Draggable vertical divider in active 2-column split mode (`35%`–`68%`, default `55%`, double-click resets to `55/45`).
- **Preview Stage Toolbar (`.pv-stage-toolbar`)**: Unified `Fit | 50% | 100% | 150%` zoom + `Dark | Light | Grid` checkerboard toggle attached via `TAKit.attachPreviewStageTools()`.
- **Accessibility**: High-contrast `:focus-visible` outlines (`2px solid var(--accent)`), ARIA roles on tabs/dialogs/separators, and keyboard-accessible controls.
