# SANTYPE EDITION — Typography Workflow Toolkit
## User Guide & Workflow Manual

Welcome to **SANTYPE EDITION: Typography Workflow Toolkit**, the all-in-one typography and text animation extension for Adobe After Effects.

---

## 1. Quick Overview

SANTYPE EDITION evolves the extension from a simple text animator into a comprehensive typography workstation:
- **Application Shell**: Modern 3-panel layout (Collapsible Icon Sidebar, Scrollable Tool Workspace, Contextual Status Bar).
- **Home Dashboard**: Quick action launchers, recent tools, and direct access to workflows.
- **Core Typography Tools**:
  - **Create Text**: Instant centered/aligned text layer creation with font size, color, and canvas positioning.
  - **Split Text**: Non-destructive splitting by Word, Character, Line, Sentence, or Paragraph with visual layout preservation.
  - **Text to Shapes**: Converts text layers into native After Effects vector Shape Layers with editable Bezier paths and compound hole preservation (letters O, A, B, P, etc.).
  - **Text on Path**: Generates native Bezier masks (Circle, Arc, Wave, Spiral) linked to `ADBE Text Path Options` with reverse path, perpendicular orientation, force alignment, and First Margin controls.
  - **Typography Cleaner**: Strips double spaces, normalizes smart quotes/ellipses/em-dashes, fixes line endings, and converts casing.
  - **Text Editor**: Batch search-and-replace, append/prepend prefixes and suffixes across multiple text layers.
  - **Style Transfer**: Copies font, size, fill color, stroke width, tracking, leading, and justification between layers.
- **TitleKit-Inspired Preset Library**:
  - Full-page library view with 2-column layout.
  - Filter by category (Semua, Favorit, Text Motion, Apple Motion, Color Anim, Subtitles).
  - Search by title or tag.
  - Card size controls (Small, Medium, Large).
  - Live animated preview canvases on every card.
  - One-click favorite bookmarking and direct AE timeline application.
- **Integrated Animation Engines (Intro, Outro, Box, Subtitle)**:
  - 100% preserved multi-rule animator, expression selectors, bounce/easing math, dual-engine HTML5 canvas preview parity.
  - SRT subtitle importer with real-time preview, multi-aspect ratio stages (16:9, 9:16, 1:1, 4:5), and auto-staggering.

---

## 2. Navigating the Extension

### 2.1 The Sidebar Rail
- **Expand / Collapse**: Click the SANTYPE logo or edge toggle to switch between the 180px labeled sidebar and the compact 48px icon rail. Tooltips display full names when collapsed.
- **Categories**:
  - **HOME**: Home Dashboard.
  - **TYPOGRAPHY**: Create Text, Text Editor, Typography Cleaner, Batch Text Rename.
  - **TEXT TOOLS**: Split Text, Text to Shapes, Text on Path, Sequence Builder.
  - **TEXT DESIGN**: Style Transfer, Word Styler, Auto Fit Typography.
  - **ANIMATION**: Intro Animation, Outro Animation, Text Box, Subtitles (SRT).
  - **LOWER DOCK**: Settings (Dark/Light theme toggle, ID/EN language toggle, host diagnostic utilities).

### 2.2 Status Bar
Located at the bottom of the extension panel:
- **Host Status Dot**: Green (Connected to AE), Amber (Checking/Outside AE), Red (Host error).
- **Active Composition**: Displays the active composition name.
- **Selected Layers**: Displays the number and type of selected layers in After Effects.
- **Operation State**: Displays feedback when applying animations, splitting text, or creating shapes.

---

## 3. Step-by-Step Tool Instructions

### 3.1 Split Text
1. Select one or more text layers in the After Effects timeline.
2. In SANTYPE EDITION, click **Split Text** in the sidebar.
3. Choose the split mode: **Kata (Word)**, **Karakter (Character)**, or **Baris (Line)**.
4. Set source layer preservation:
   - Check *Pertahankan layer teks sumber* to ensure non-destructive workflow.
   - Check *Sembunyikan layer sumber* to hide the original layer without deleting it.
5. Click **Pecah Teks (Split Text)**. All child layers are created in a single Undo step (`Undo Split Text`).

### 3.2 Text on Path
1. Select a text layer in your active composition.
2. Navigate to **Text on Path**.
3. Choose a path preset: **Lingkaran (Circle)**, **Busur (Arc)**, **Gelombang (Wave)**, or **Spiral**.
4. Adjust Radius, Amplitude, or Frequency sliders.
5. Optionally toggle *Balik Arah Jalur (Reverse Path)* or adjust *First Margin*.
6. Click **Terapkan Teks pada Jalur**. The extension creates a native AE Mask Path and connects it to the text layer's Path Options.

### 3.3 Text to Shapes
1. Select the text layer(s) you wish to vectorize.
2. Navigate to **Text to Shapes**.
3. Click **Konversi ke Shape Layer**. A native vector shape layer with Bezier paths is created.

### 3.4 Preset Library
1. Select a text layer in After Effects.
2. Navigate to **Preset Library**.
3. Hover over any preset card to view the real-time canvas animation.
4. Click **Terapkan** to apply the preset directly to the selected text layer in AE.

---

## 4. Undo and Safety Guarantee

Every single action performed in After Effects by SANTYPE EDITION is executed inside an atomic `app.beginUndoGroup()` / `app.endUndoGroup()` block:
- Pressing `Ctrl+Z` (Windows) or `Cmd+Z` (macOS) in After Effects completely rolls back the operation in a single step.
- No partial layer modifications or orphaned masks are left behind if an error occurs.
