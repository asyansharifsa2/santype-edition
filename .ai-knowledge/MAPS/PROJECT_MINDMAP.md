# SANTYPE Project Mind Map (`PROJECT_MINDMAP.md`)

- **Last Verified Timestamp**: `2026-11-10T06:12:00+07:00`
- **Mermaid Source**: [`../../diagrams/mindmaps/santype-project-mindmap.mmd`](../../diagrams/mindmaps/santype-project-mindmap.mmd)

---

## 1. Visual Architecture Mind Map

```mermaid
flowchart LR
    ROOT["SANTYPE EDITION v1.1.2\n(AE 2022–2026 & PPRO 14–2026)"]

    ROOT --> MOTION["Motion Engine\n(Intro / Outro / Advanced)"]
    MOTION --> M1["Intro Animation (26 Presets + Custom Rules)"]
    MOTION --> M2["Outro Animation (Reverse / Simultaneous / Stagger)"]
    MOTION --> M3["Advanced Animation (3D Cascade, Wave, Glitch, Decoder)"]
    MOTION --> M4["Dual-Engine Math Core (host/animcore.js TACore)"]

    ROOT --> CREATIVE["Creative Motion\n(Handwriting & Hover Text)"]
    CREATIVE --> C1["Handwriting Animation (js/handwritingEngine.js)"]
    C1 --> C1A["PostScript Font Resolver & Self-Healing Rasterizer"]
    C1 --> C1B["Zhang-Suen Thinning + Momentum Continuity Junction Tracing"]
    C1 --> C1C["Synchronous Local Canvas Preview (#hwPreviewText)"]
    C1 --> C1D["SANT_buildHandwriting (Trim Paths + Alpha Matte / Stroke)"]
    CREATIVE --> C2["Hover Reactive Text (js/hoverTextEngine.js)"]
    C2 --> C2A["Character Coordinate Baker (cx[], cy[])"]
    C2 --> C2B["Mode A (Expression Selector) & Mode B (Split Layers)"]
    C2 --> C2C["Dock Magnify Make Room + 7 Deformation Vectors"]

    ROOT --> SUBS["Subtitles & Offline AI\n(Whisper.cpp + SRT + Karaoke)"]
    SUBS --> S1["Offline Speech-to-Text Studio (js/speechToText.js)"]
    S1 --> S1A["Bundled ffmpeg.exe (16kHz WAV) + whisper-cli.exe"]
    S1 --> S1B["GGML Base/Small Models + Silero VAD + LRU Cache"]
    SUBS --> S2["Subtitle Generator (WYSIWYG Safe Margins + SRT)"]
    SUBS --> S3["Caption Animator (Word Highlight Pop / Pill Box)"]

    ROOT --> BOX["Box, Styling & Productivity"]
    BOX --> B1["Text Box & Outline (Dynamic sourceRectAtTime)"]
    BOX --> B2["Preset Library (Built-in + Custom Effect Stack Capture)"]
    BOX --> B3["Split Text, Sequence Builder, Word Styler, Auto-Fit, Batch Replacer"]

    ROOT --> SYNC["3-Location Auto-Sync & AI Memory"]
    SYNC --> Y1["Location 1: SANTYPE-RC2 (Workspace Source of Truth)"]
    SYNC --> Y2["Location 2: %APPDATA%\\Adobe\\CEP\\extensions\\TextAnimator"]
    SYNC --> Y3["Location 3: Documents\\Asyan\\Text Animator (4 Official ZIPs)"]
    SYNC --> Y4["Shared Intelligence (.ai-knowledge/ + .santype/ + .agents/skills/)"]
```
