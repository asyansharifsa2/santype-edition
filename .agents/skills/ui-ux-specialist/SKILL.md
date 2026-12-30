---
name: ui-ux-specialist
description: Design system, UI component architecture, and responsive UX ergonomics for SANTYPE CEP panel. Use when styling views, building controls with TAKit, managing color themes, scrubbing interactions, or refining typography and feedback in index.html, style.css, ui.js, and app.js.
---

# UI/UX Specialist Skill (SANTYPE EDITION)

This skill governs the user interface architecture, aesthetic design system, interactive component ergonomics, and tactile feedback patterns of the SANTYPE panel.

---

## 1. Visual Design Language & Color Tokens

SANTYPE adopts a **True Dark Graphite** studio aesthetic engineered to integrate seamlessly into Adobe After Effects and Premiere Pro:

### Color Palette
| Token / Role | Hex / CSS Value | Description |
|---|---|---|
| Deep Dark Base | `#0b0c0e` | Canvas backgrounds, deep contrast wells |
| Surface Background | `#101112` | Panel body, primary canvas frame |
| Card Surface | `#141618` | Section cards, component containers |
| Card Elevated | `#1a1d21` | Hover states, segmented active wells |
| Subtle Border | `#23272e` | Default card borders, dividers, dividers |
| Border Strong | `rgba(255,255,255,0.12)` | Focused controls, active borders |
| Accent Primary | `#3b82f6` | SANTYPE Electric Blue — action buttons, active pills |
| Accent Soft | `rgba(59,130,246,0.12)`| Highlight backgrounds, active badges |
| Text Primary | `#f3f4f6` | Headings, active label values |
| Text Muted | `#9ca3af` | Secondary labels, hints, unit suffixes |
| Danger Red | `#ef4444` | Reset buttons, destructive alerts, error logs |
| Success Green | `#10b981` | Connected status dot, success toasts |

### CSS Variables
Always reference design tokens via CSS variables defined on `:root`:
`var(--bg)`, `var(--surface)`, `var(--surface-2)`, `var(--border)`, `var(--accent)`, `var(--text)`, `var(--text-muted)`.

---

## 2. TAKit Component Library (`js/ui.js`)

All interactive UI elements in SANTYPE are built with **TAKit** (`window.TAKit` / `K`), a lightweight vanilla JavaScript component toolkit with zero external dependencies.

### Key TAKit Components:

1. **`K.el(tag, props, ...children)`**:
   - Universal DOM builder.
   - Automatically unwraps component objects containing an `.el` property (e.g., slider wrappers, segmented groups).
   - Supports shorthand `text`, `class`, `on: { event: handler }`, and direct child nodes.

2. **`K.sliderRow(options)` / `K.slider(label, min, max, val, step, unit, onChange)`**:
   - Integrated range track + numeric input field + scrubbable label.
   - Returns `{ el, get(), set(v), setDisabled(d) }`.

3. **`K.check(options)` / `K.toggle(options)`**:
   - Accessible toggle switch with label.
   - Returns `{ el, get(), set(v), input }`.

4. **`K.segmented(options, value, onChange)`**:
   - Radio group pill selector. Accepts option arrays `[{ value, label }]` or `{ id, label }`.
   - Returns `{ el, get(), set(v) }`.

5. **`K.select(options, value, onChange)`**:
   - Styled native `<select>` dropdown.
   - Returns `{ el, get(), set(v), fill(opts, v) }`.

6. **`K.btn(text, options)`**:
   - Styled button (`primary`, `secondary`, `ghost`, `danger`, `small`, `large`).
   - Returns native `HTMLButtonElement`.

---

## 3. Scrubbing Ergonomics & Keyboard Interaction

All number fields and slider labels must support standard Adobe scrubbing conventions:
- **Click + Drag**: Horizontal drag scrubbing on labels or numeric fields.
- **Modifier Keys**:
  - Normal drag/arrow: Step size `1x` (or configured step).
  - `Shift` held: Multiplier `10x` for large leaps.
  - `Alt` / `Option` held: Multiplier `0.1x` for precision micro-adjustments.
- **Mouse Wheel**: Scrolling over number fields increments or decrements value.
- **Direct Input**: Double-click or click inside input allows raw numeric entry with auto-clamp.

---

## 4. Feedback & Status Architecture

1. **Context Status Bar (`#contextStatusBar`)**:
   - Located at panel footer. Must update dynamically:
     - Left: Status Dot (green `connected`, yellow `checking`, grey `offline`) + Comp Name & Resolution + Active Layer Name.
     - Right: Operation status (e.g., `Ready`, `Applying Hover...`, `Extracting Audio...`).

2. **Toasts (`toast.*`)**:
   - `toast.info(msg)`
   - `toast.success(msg)`
   - `toast.warn(msg)`
   - `toast.error(msg)`
   - Never use blocking `alert()` or `window.prompt()` for routine feedback.

3. **Tool Initialization Error Boundary**:
   - If a tool fails inside `init(mount)`, `renderToolInitError` displays a non-destructive error card with open technical details, reload button, and state reset button without breaking the rest of SANTYPE.
