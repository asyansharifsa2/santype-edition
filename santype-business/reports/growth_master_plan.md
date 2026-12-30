# SANTYPE Growth & Sales Intelligence · Business plan

**Verdict: Profitable**

- ✓ Each license earns $34.85 before fixed costs (71% contribution).
- ✓ Year 1 operating profit: $34,661.
- ✓ Break-even is 1 licenses a day against a capacity of 500.
- ✓ 12 of 20 simulated buyers buy (60%, the bar is 25%).

| key number | |
| --- | ---: |
| Price | $49.00 a license |
| Profit margin at plan | 70% per license |
| Break-even | 1 licenses a day |
| Year 1 operating profit | $34,661 |
| Startup spend | $350 |
| Cash needed before it pays for itself | $350 |
| Startup money earned back | month 1 |
| Buyer panel | 12 buy · 8 pass |

## Business Context

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-board`

---

### 1. Brand & Multi-Product Ecosystem Architecture

- **Umbrella Brand**: **SANTYPE** (Creative Digital Product Brand) `[VERIFIED]`
- **Multi-Product Vision**:
  1. **SANTYPE** — Typography, kinetic text animation, dynamic boxes, offline AI subtitles, centerline handwriting, and proximity hover reactive text for Adobe After Effects and Premiere Pro (`v1.1.2` production-ready prototype & 4 official distribution ZIPs) `[VERIFIED]`.
  2. **SANSHAPE** *(Future Product Line)* — Procedural shape layer rigging, vector morphing, geometric repeaters, and path animation tools for After Effects `[HYPOTHESIS]`.
  3. **Future Creative Software & Plugins** — Modular workflow accelerators built on the shared CEP/UXP + `TACore` mathematical engine `[HYPOTHESIS]`.

> **Architectural Rule**: No business system, brand guideline, funnel, or affiliate relationship in `santype-business/` is restricted to a single script. Every customer email, affiliate partner, and preset buyer acquired through **SANTYPE EDITION** forms the distribution backbone for **SANSHAPE** and future releases.

---

### 2. Initial Go-To-Market & Sales Infrastructure

| Dimension | Current State | Classification | Evidence / Source |
| :--- | :--- | :--- | :--- |
| **Product Readiness** | **SANTYPE EDITION v1.1.2** built, 42/42 regression tests passing, 0 ES3 violations, 4 official ZIPs packaged & SHA-256 verified | `[VERIFIED]` | `SANTYPE-RC2/.santype/DISTRIBUTION.md` |
| **Primary Sales Platform** | **Gumroad** (Global Merchant of Record, handles VAT/GST worldwide; 10%+$0.50 Direct fee, 30% Discover fee) | `[VERIFIED]` | User brief & Gumroad fee schedule (`SRC-007`) |
| **Early Acquisition Channel 1** | **Affiliate Marketing** (Motion designers, AE educators, YouTube/IG tutorial creators) | `[VERIFIED]` | User brief (`AFFILIATE_SYSTEM.md`) |
| **Early Acquisition Channel 2** | **Instagram** (Visual reels, 60fps panel previews, before/after keyframe comparisons; 1:1 logos ready in `assets/logo/`) | `[VERIFIED]` | User brief & `SANTYPE-RC2/assets/logo/` |
| **Secondary Channels** | YouTube search tutorials, TikTok/Shorts, Gumroad Discover (via $0+ Free Starter Rig), motion communities | `[ESTIMATE]` | `MARKETING_STRATEGY.md` |
| **Live Storefront URL & Historical Sales** | Gumroad listing URL and historical sales/pricing not yet connected in workspace | `AWAITING_USER_INPUT` | `SALES_PERFORMANCE.md` |

---

### 3. Initial Business Onboarding Audit (What Exists vs What Is Missing)

#### A. Verified Existing Assets (`[VERIFIED]`)
1. **Production-Ready Dual-Host Plugin (`SANTYPE-RC2` v1.1.2)**:
   - Supports **Adobe After Effects (2022–2026)** AND **Adobe Premiere Pro (14.0–2026)**.
   - Bilingual UI (English & Bahasa Indonesia) in *True Dark Graphite* (`#101112`) + Light Mode.
2. **4 Official Distribution Packages Built & Checksummed (`Documents/Asyan/Text Animator/`)**:
   - `SANTYPE-EDITION-STANDARD.zip` (`509,798 bytes` / ~0.50 MB)
   - `SANTYPE-EDITION-OFFLINE-AI.zip` (`312,433,834 bytes` / ~298 MB, includes `whisper-cli.exe`, `ffmpeg.exe`, GGML models)
   - `SANTYPE-PREMIERE-PRO-STANDARD.zip` (`509,831 bytes` / ~0.50 MB)
   - `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` (`312,433,866 bytes` / ~298 MB)
3. **Installer & Licensing Infrastructure**:
   - Safe staging `Install-Windows.bat` and `Enable-Debug-Mode.bat`.
   - Current `v1.1.2` build has activation gates disabled (`index.html` direct entry) so buyers experience zero activation friction after install, while an offline ECDSA P-256 hardware license generator (`SantypeLicenseAdmin/`) is available in reserve.
4. **Brand & Audio Creative Assets**:
   - 11 production-ready Instagram 1:1 logo files (`.svg`, `.png`, `.jpg` in `SANTYPE-RC2/assets/logo/`).
   - Extensive local sound effects library (`Documents/Asyan/1000+UR.FASTEDITOR SFX`) and video QA pipeline (`scratch/interview_reel/`) ready for producing high-retention Instagram Reels.

#### B. Missing Business Information (Requires Founder Confirmation)
1. **Gumroad Account & Live Product URL**: Whether a Gumroad listing is already published or in draft, and the exact handle/URL.
2. **Instagram Handle & Existing Audience Baseline**: Current `@handle`, follower count, and whether any teaser reels have been posted yet.
3. **Final Price Point Confirmation**: Confirmation of our recommended 3-tier ladder (**$29 Standard / $49 Pro Offline AI / $69 Complete Dual-Host Bundle** with a **$19 / $39 / $59 Founding Cohort** launch offer).
4. **macOS `.command` Installer Script**: Currently `Install-Windows.bat` automates Windows installation, while macOS users follow manual copy + `defaults write` terminal commands in `README.md`. Adding a 1-click `Install-Mac.command` will eliminate macOS buyer friction.
5. **Licensing Mode for Launch**: Confirming that keeping `v1.1.2` frictionless (no manual HWID request-code roundtrip via DM) is the desired policy for self-serve global Gumroad sales.

## Product Capabilities & Readiness

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-board`  
**Source of Truth**: Inspected directly from `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2` (`v1.1.2`) and `C:\Users\ADMIN\Documents\Asyan\Text Animator\`.

> **Strict Integrity Rule**: Every capability listed below is `[VERIFIED]` in the actual SANTYPE source code and regression suite (`42/42` passing tests). Marketing, offers, and Gumroad copy must NEVER claim features outside this verified master specification.

---

### 1. Product Identity & Host Compatibility

- **Official Product Name**: **SANTYPE EDITION** (`com.syan.textanimator` / `com.textanimator.panel`) `[VERIFIED]`
- **Current Version**: `1.1.2` `[VERIFIED]`
- **Supported Host Applications**:
  1. **Adobe After Effects**: CC 2022 – 2026+ (`[22.0, 99.9]`, CSXS 9–12) — Primary Host `[VERIFIED]`
  2. **Adobe Premiere Pro**: CC 2020 (v14.0) – 2026+ (`[14.0, 99.9]`) — Secondary Host `[VERIFIED]`
- **Interface Languages**: Bilingual — **English** & **Bahasa Indonesia** toggleable in UI `[VERIFIED]`
- **Visual Theme**: *True Dark Graphite* (`#101112` base, `#3B82F6` blue accent) + full **Light Mode** support `[VERIFIED]`

---

### 2. Complete Verified Feature Inventory (16 Subsystems Across 4 Pillars)

#### Pillar 1: Core Motion Engine (`host/animcore.js` + `host/host.jsx`)
1. **Multi-Rule Intro Animation (`tab-intro`)** `[VERIFIED]`:
   - Animates text appearance by **Character**, **Word**, **Word (Per Character)**, **Line**, or **Whole Sentence**.
   - **Multi-Rule Targeting**: Stack multiple rules on a single text layer targeting specific word/line ranges (`"1"`, `"2-3"`, `"1,3"`) via interactive clickable chips (supports Shift-click range & Ctrl/Cmd-click multi-select).
   - **Properties**: 4-way directional pad (Up, Down, Left, Right + diagonal combinations), Distance (`px`), Opacity (`%`), Scale (`%`), Rotation (`deg`), Blur (`px`), Tracking, and Color Fill/Stroke/Pulse.
   - **Timing & Physics**: Duration, Delay, Group size, Stagger, Bounce (`0–100`) & frequency, Order (`Normal`, `Reverse`, `Deterministic Random` seed `42`, `Center-Out`), and Easing curves (`cubic`, `quad`, `expo`, `linear`).
2. **Symmetric Outro Animation (`tab-outro`)** `[VERIFIED]`:
   - Non-destructively animates text exit prior to layer `outPoint` without breaking or overlapping existing Intro animators on the same layer (`B11` verified).
3. **Dynamic Text Box & Outline Studio (`tab-box`)** `[VERIFIED]`:
   - Generates a live auto-sizing `ShapeLayer` background box (`<LayerName> [Box]`) driven by `sourceRectAtTime()` and relative layer indexing (`thisComp.layer(thisLayer.index - 1)`) so renaming the text layer never breaks the expression.
   - Modes: **Follow Text Width** or **Full Composition Width (Lower-Third Bar)** with customizable Fill, Stroke/Border, Padding X/Y, Corner Roundness, and Box Intro/Outro animations.
   - Direct `TextDocument` Outline/Stroke styling (`Stroke Over Fill`).
4. **Unified Preset & Style Library (`#page-preset-library`)** `[VERIFIED]`:
   - 26+ built-in kinetic presets + full Style Templates (Intro + Outro + Outline + Box combined).
   - Live hover-to-preview, search, category filter, card density toggle (`compact`, `medium`, `large`), Save Current as Preset, and **JSON Import/Export** for sharing preset packs.

#### Pillar 2: Creative Motion Subsystems (High-Differentiation Visual Hooks)
5. **True Centerline Handwriting Animation (`#page-handwriting-anim`)** `[VERIFIED]`:
   - Converts **any font** (especially Script, Cursive, Calligraphy, and Handwriting fonts, with PostScript self-healing fallback) into a true **centerline stroke write-on animation** (not a hollow outline contour).
   - **Technical Pipeline**: HTML5 `<canvas>` rasterization (or native AE `Create Shapes from Text` vector fallback) -> **Zhang-Suen Skeletonization** -> Corner cleanup & spur pruning -> **3px Lookahead Momentum Continuity & Cursive Stroke Chaining** (prevents broken loops at intersections) -> Deferred `i`/`j` dots and `t`/`f` crossbars -> **Ramer-Douglas-Peucker (RDP)** simplification + **Catmull-Rom to Bezier** smoothing -> **2D Chamfer Distance Transform** (90th percentile automatic stroke width) -> Native AE `ShapeLayer` + `Trim Paths`.
   - Modes: **Matte on Text** (Alpha Matte revealing original typography), **Stroke Only** (direct vector pen), and **Connected** (word-level cursive bridges).
6. **Hover Reactive Proximity Text (`#page-hover-text`)** `[VERIFIED]`:
   - Interactive distance-based text deformation driven by a movable Null control cursor (`SANT Hover 1`) with `Radius`, `Softness`, `Trail`, and visual guide circle.
   - **Mode A (Single-Layer Animator)**: Bakes exact character center coordinates (`cx[]`, `cy[]`) into an `Expression Selector` with zero circular dependency.
   - **Mode B (Per-Character Split Layers)**: Splits text into individual character layers with direct proximity expressions and *Swap Character on Hover*.
   - **7 Deformation Vectors + macOS Dock "Make Room"**: Scale/Stretch, Rotate (away/toward), Skew/Lean, Extra Stroke Thickness, Push (Radial/Lift Y), Opacity, Blur, Jitter, and cumulative neighbor shift (`Make Room`).
   - Built-in **Auto Motion** (`None`, `Sweep`, `Wiggle`) and `Re-bake` button.

#### Pillar 3: Offline AI Subtitle & Caption Studio
7. **100% Offline AI Speech-to-Text (`#page-speech-to-text`)** `[VERIFIED]`:
   - Extracts audio directly from selected timeline video/audio layers via bundled `ffmpeg.exe` (16kHz mono WAV) and runs local transcription via `whisper-cli.exe` (`whisper.cpp` + `ggml-base-q5_1.bin`, `ggml-small-q5_1.bin`, `ggml-silero-vad.bin`).
   - Runs **100% offline on the user's machine** — zero cloud fees, zero monthly limits, zero API keys, complete client NDA privacy.
8. **SRT Importer, Editor & Caption Animator (`tab-subtitle` & `#page-caption-anim`)** `[VERIFIED]`:
   - Paste or load `.srt` files or plain line lists, edit timecodes, configure max words per line, and generate multi-layer animated captions with safe margins and karaoke word highlights.

#### Pillar 4: Typography Productivity & Layout Utilities
9. **Batch Text Replacer (`#page-batch-replacer`)** `[VERIFIED]`: Find and replace text across multiple composition layers simultaneously.
10. **Sequence Builder (`#page-seq-builder`)** `[VERIFIED]`: Automatically sequence and stagger multiple text layers with custom overlap/gap timing in one Undo group.
11. **Word Styler (`#page-word-styler`)** `[VERIFIED]`: Apply targeted typographic emphasis (color, weight, scale) to specific words.
12. **Auto-Fit Text (`#page-auto-fit`)** `[VERIFIED]`: Automatically scale text layers to fit composition safe bounds.
13. **Split Text & Number Counter (`split-text`, `counter`)** `[VERIFIED]`: Split text layers by character/word/line while preserving exact visual coordinates; build animated number/currency/percentage counters.

---

### 3. Three Killer Technical Selling Points (Why Motion Designers Buy)

1. **Zero-Footprint 60fps Live Canvas Preview** `[VERIFIED]`:
   - Powered by a shared mathematical core (`TACore` in `host/animcore.js`), the CEP panel previews exact easing curves, bounce physics, handwriting paths, and hover deformations at 60fps inside an HTML5 `<canvas>` **without touching the After Effects composition or polluting the Undo History** until the user clicks **Apply**.
2. **100% Native After Effects Output (Zero Client Plugin Dependency)** `[VERIFIED]`:
   - Every animation applied to the timeline uses pure built-in After Effects primitives (`ADBE Text Animator`, `Expression Selector`, `Shape Layer`, `Trim Paths`, `Slider Control`). Motion designers can send `.aep` files to clients, agencies, or render farms **without the recipient needing SANTYPE installed**.
3. **Pay Once, 100% Offline (Anti-Subscription Positioning)** `[VERIFIED]`:
   - Unlike cloud caption tools ($15/mo) or preset subscriptions ($198/yr), both the animation engine and the Offline AI Whisper Speech-to-Text studio run locally with zero recurring fees.

---

### 4. Official Distribution Packages (`Documents/Asyan/Text Animator/`)

| # | Package File Name | Host Target | File Size | SHA-256 (Verified `2026-11-10`) | Key Contents |
| :--- | :--- | :--- | ---: | :--- | :--- |
| 1 | `SANTYPE-EDITION-STANDARD.zip` | After Effects (2022–2026) | `509,798 B` (~0.50 MB) | `2C0C31B2...A9C17C45` | Full AE CEP Panel, Motion Engine, Box, Handwriting, Hover, Utilities (No Whisper binaries) |
| 2 | `SANTYPE-EDITION-OFFLINE-AI.zip` | After Effects (2022–2026) | `312,433,834 B` (~298 MB) | `D4314ED1...9D6159A3A` | Full AE Standard + Bundled Offline Whisper AI (`whisper-cli.exe`, `ffmpeg.exe`, GGML models) |
| 3 | `SANTYPE-PREMIERE-PRO-STANDARD.zip` | Premiere Pro (v14.0–2026) | `509,831 B` (~0.50 MB) | `71D635E8...8C800F6` | Premiere Pro CEP Panel, Graphic Clip Intro/Outro, SRT Caption Track Bridge |
| 4 | `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` | Premiere Pro (v14.0–2026) | `312,433,866 B` (~298 MB) | `F94A6B3F...5DA4AFD` | Premiere Pro Standard + Bundled Offline Whisper AI Transcription Stack |

## Brand Strategy & Guidelines

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-brand`

---

### 1. Brand Positioning & One-Line Promise

- **Category**: Professional Motion Typography & Offline AI Caption Suite for Adobe After Effects & Premiere Pro.
- **One-Line Brand Promise**:
  > **"Studio-grade kinetic typography, centerline handwriting, interactive hover text, and offline AI captions in one click — 60fps live preview, 100% native After Effects output, zero subscriptions."**
- **Tagline Options**:
  1. *(Recommended Primary)*: **"Stop Keyframing Text. Start Directing Motion."**
  2. *(Technical / Pro)*: **"Four Plugins in One Panel. 100% Native After Effects. Zero Subscriptions."**
  3. *(Short / Social Bio)*: **"Next-Gen Typography & Offline AI Studio for After Effects + Premiere Pro."**

---

### 2. Multi-Product Naming Architecture (`SAN*` Ecosystem)

To support long-term expansion into a full creative software suite without rebranding:

| Level | Name | Scope & Purpose | Status |
| :--- | :--- | :--- | :--- |
| **Master Brand** | **SANTYPE** *(by SAN Creative Studio)* | Flagship creative tooling brand recognized by motion designers | `[VERIFIED]` |
| **Product Line 1** | **SANTYPE EDITION** | Typography, Text Animation, Dynamic Boxes, Centerline Handwriting, Hover Reactive Text, & Offline AI Captions | `[VERIFIED - v1.1.2]` |
| **Edition Tier 1** | **SANTYPE Standard** | Core lightweight extension (~510 KB) for After Effects or Premiere Pro | `[VERIFIED]` |
| **Edition Tier 2** | **SANTYPE Pro (Offline AI Edition)** | Complete extension + bundled local Whisper AI speech-to-text engine (~298 MB) | `[VERIFIED]` |
| **Edition Tier 3** | **SANTYPE Complete Studio Bundle** | All 4 official editions (AE + Premiere Pro, Standard + Offline AI) + Bonus Preset Packs | `[RECOMMENDED OFFER]` |
| **Product Line 2** | **SANSHAPE** | Future shape-layer rigging, procedural repeaters, vector morphing, and path dynamics plugin | `[PLANNED EXPANSION]` |
| **Product Line 3** | **SANFLOW / SANRIG** | Future curve/timing assistant and modular layout rigging tools | `[PLANNED EXPANSION]` |

---

### 3. Visual Identity & Design Tokens (`[VERIFIED]` from `SANTYPE-RC2/css/style.css` & `assets/logo/`)

| Element | Token / Value | Usage Rule |
| :--- | :--- | :--- |
| **Primary Background** | `#101112` (*True Dark Graphite*) | Gumroad cover backgrounds, Reel split-screen frames, documentation headers (matches AE dark workspace) |
| **Elevated Card Surface** | `#181A1C` / `#1E2024` | Feature callout cards, comparison tables, UI frames |
| **Primary Accent** | `#3B82F6` (*Precision Electric Blue*) | Primary CTAs, active chips, curve highlights, key metric badges |
| **Secondary / Highlight Accent** | `#F59E0B` (*Kinetic Amber*) / `#10B981` (*Verified Emerald*) | Before/After speed badges ("45 min -> 4 sec"), "100% Offline" badges |
| **Primary Text** | `#F3F4F6` (High-contrast off-white) | Headlines and primary copy on `#101112` backgrounds (WCAG AAA contrast) |
| **Muted Technical Text** | `#9CA3AF` | Secondary labels, timecodes, expression annotations |
| **Official Logo Assets** | `SANTYPE-RC2/assets/logo/santype-logo-simple-primary.svg` (and `.png`, `1080x1080`) | Minimalist geometric `S` ribbon mark (clean version without top-right dot, verified in `MASTER_HANDOFF_NEW_ACCOUNT.md`) |

---

### 4. Brand Voice & Messaging Rules

1. **Show the Timeline, Not Adjectives**:
   - *Don't write*: "SANTYPE is a revolutionary, game-changing text plugin that boosts creativity."
   - *Do write*: "Animate Word 1 from the left, Word 3 with an elastic bounce, add an auto-sizing lower-third box, or trace any calligraphy font along its true centerline — previewed at 60fps before a single keyframe touches your timeline."
2. **Respect the Motion Designer's Craft**:
   - Position SANTYPE as eliminating **repetitive expression wiring and manual mask tracing** so animators can spend their energy on art direction, timing, and storytelling.
3. **Radical Technical Honesty**:
   - Always state exact host versions (`After Effects 2022–2026`, `Premiere Pro 14.0–2026`), file sizes (`510 KB` Standard vs `298 MB` Offline AI), and native `.aep` compatibility.

---

### 5. Trademark, Domain, & Handle Verification Checklist

*(Informational checklist only — not legal advice; confirm registration with an IP professional)*
- **USPTO (US)**: Search Class 009 / Class 042 (Downloadable computer software for video editing and motion graphics) at `https://tmsearch.uspto.gov/`.
- **EUIPO (EU)**: Search eSearch plus at `https://euipo.europa.eu/eSearch/`.
- **DJKI (Indonesia)**: Search Pangkalan Data Kekayaan Intelektual at `https://pdki-indonesia.dgip.go.id/` under Class 9.
- **Social & Storefront Handles to Secure**:
  - Gumroad: `santype.gumroad.com`
  - Instagram: `@santype.studio` / `@santype.ae` / `@get.santype`
  - YouTube: `@santypestudio`

## Customer Intelligence & Segments

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-consumer`

> **Strict Evidence Notice**: Buyer segments below are evaluated using verified market pricing (`COMPETITOR_DATABASE.md`) and verified product capabilities (`PRODUCT_MASTER.md`). Simulated buyer panel data (`research/panel/results.md`) is classified as `[SIMULATED PANEL - HYPOTHESIS]` and must **NEVER** be presented as real customer reviews or testimonials.

---

### 1. Evaluation & Ranking of the 7 Candidate Customer Segments

We evaluated all 7 candidate segments from the business brief across 5 weighted commercial criteria (`Pain Frequency`, `Willingness to Pay`, `Instagram/Affiliate Reachability`, `Checkout Speed`, and `Product Fit with SANTYPE v1.1.2`):

| Rank | Customer Segment | Pain Severity (1-10) | Willingness to Pay (1-10) | IG / Affiliate Reachability (1-10) | Self-Serve Checkout Speed | Composite Score | Strategic Tier |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **#1** | **Freelance Animators & Motion Designers** | **9.5** | **9.0** | **9.5** | Instant (1-click Gumroad) | **9.3 / 10** | **TIER 1: Primary Beachhead** |
| **#2** | **After Effects Editors (Hybrid AE + Premiere)** | **9.0** | **8.5** | **9.0** | Instant (1-click Gumroad) | **8.8 / 10** | **TIER 1: Primary Beachhead** |
| **#3** | **Boutique Creative Agencies & Motion Studios** | **8.5** | **9.5** | **7.5** | Fast (Studio Bundle card) | **8.5 / 10** | **TIER 2: High-AOV Bundle Buyer** |
| **#4** | **Video Editors (Premiere Pro Primary)** | **8.0** | **7.5** | **8.5** | Fast | **8.0 / 10** | **TIER 2: Offline AI Caption Buyer** |
| **#5** | **Motion Design Educators & Tutorial Creators** | **7.5** | **7.0** *(High Affiliate Value)* | **9.5** | Instant (NFR -> Partner) | **8.0 / 10** | **TIER 2: Multiplier / Affiliate** |
| **#6** | **Solo Content Creators (Non-Professional Editors)** | **6.0** | **4.5** | **8.0** | High support friction | **6.1 / 10** | **TIER 3: De-Prioritize Initially** |
| **#7** | **Large Enterprise Broadcast Studios** | **7.0** | **9.0** | **3.5** | Slow (IT security & `.zxp` certs) | **6.0 / 10** | **TIER 3: Defer Until Signed `.zxp`** |

#### Why Segments #6 and #7 Are De-Prioritized at Launch:
1. **Solo Content Creators (#6)** increasingly use mobile/web apps (CapCut, Canva) rather than desktop Adobe After Effects, have lower willingness to pay ($10–$19 ceiling), and generate disproportionate support tickets around CEP installation (`PlayerDebugMode`).
2. **Large Enterprise Studios (#7)** have strict IT policies requiring EV/commercial code-signed `.zxp` packages and multi-week procurement.
3. **Freelance Motion Designers (#1), After Effects Hybrid Editors (#2), and Boutique Agencies (#3)** live inside After Effects and Premiere Pro daily, bill clients $40–$150+/hr (so saving 2 hours pays for a $49 plugin immediately), hang out on Instagram Reels and YouTube tutorials, and buy tools on Gumroad with a personal or studio card in 30 seconds.

---

### 2. Core Buyer Personas (`[HYPOTHESIS - GROUNDED IN WORKFLOW ANALYSIS]`)

#### Persona 1: "Deadline Dan" — Freelance Motion Designer & AE Generalist (40% of Target Market)
- **Tools**: After Effects 2024/2025 (80%), Premiere Pro (20%), Illustrator.
- **Core Bleeding-Neck Pain**: Wastes 45–90 minutes per project setting up multi-word text animators, fixing broken `sourceRectAtTime` boxes when clients change copy, or manually tracing cursive fonts with Pen tool masks for write-on titles.
- **Primary Buying Trigger**: Seeing the **True Centerline Handwriting** and **Multi-Rule Chip Selector** with **60fps panel preview** in a 15-second Instagram Reel, plus knowing the `.aep` uses **100% native AE output** so agency clients can open his files without installing any plugin.
- **Target Edition**: *SANTYPE Pro Offline AI ($49)* or *Complete Dual-Host Bundle ($69)*.

#### Persona 2: "Retainer Maya" — Hybrid Short-Form & Commercial Editor (30% of Target Market)
- **Tools**: Premiere Pro (60%) + After Effects (40%) for hero hooks and kinetic captions.
- **Core Bleeding-Neck Pain**: Paying $15–$20/mo for cloud subtitle plugins or spending hours syncing SRTs and animating lower-third boxes across 20 client reels a week.
- **Primary Buying Trigger**: **100% Offline Whisper AI Speech-to-Text** + **One-Click Animated Captions & Dynamic Boxes** working in **both After Effects and Premiere Pro** for a one-time payment instead of a monthly subscription.
- **Target Edition**: *SANTYPE Complete Dual-Host Bundle ($69)*.

#### Persona 3: "Studio Lead Leo" — Boutique Motion Studio / Agency Lead (15% of Target Market)
- **Tools**: 3 to 8 seats of After Effects & Premiere Pro across freelance contractors.
- **Core Bleeding-Neck Pain**: Inconsistent typography easing across junior animators and "Missing Plugin" popups when contractors hand off `.aep` files.
- **Primary Buying Trigger**: **JSON Preset Import/Export** (standardizing studio typography styles) + **100% Native AE Expressions** + Commercial Studio Bundle pricing.
- **Target Edition**: *SANTYPE Complete Studio Bundle ($69 / Team License)*.

---

### 3. Top 6 Purchasing Objections & Exact Evidence-Based Answers

| # | Buyer Objection | Root Cause | Verified SANTYPE Counter-Evidence (`PRODUCT_MASTER.md`) |
| :--- | :--- | :--- | :--- |
| 1 | *"I already have TextEvo 2 (free) for basic text delay."* | Commodity perception if pitched only as a basic text delay script. | Lead with what TextEvo 2 **cannot** do: **60fps in-panel live canvas preview**, **Any-Font Centerline Handwriting**, **Hover Reactive Proximity Text**, **Auto-Sizing Dynamic Boxes**, and **100% Offline Whisper AI Subtitles**. |
| 2 | *"If I send my `.aep` to a client or render farm, will it break without SANTYPE?"* | Fear of proprietary plugin lock-in during client handoff. | **100% Native After Effects Output (`[VERIFIED]`)**: SANTYPE compiles standard `Text Animator`, `Expression Selector`, `Shape Layer`, and `Trim Paths`. Any machine can open and render the `.aep` without SANTYPE installed. |
| 3 | *"Does the Handwriting tool really work on my custom font, or only 10 built-in fonts?"* | Skepticism from burned buyers of template font packs (`Write-On Typefaces`). | **Font-Agnostic Zhang-Suen Centerline Engine (`[VERIFIED]`)**: Rasterizes or vector-extracts *any* installed font, prunes spurs, chains cursive loops, defers `i/j` dots, and builds smooth Bezier Trim Paths automatically. |
| 4 | *"Unsigned CEP extensions are a headache to install (`PlayerDebugMode`)."* | Technical onboarding friction on Windows & macOS. | Includes 1-click `Install-Windows.bat` (atomic staging & backup) and `Enable-Debug-Mode.bat` (`CSXS.9`–`CSXS.24`) + copy-paste macOS command + 60-second setup video. |
| 5 | *"Will live previewing animations slow down my heavy After Effects comp?"* | Fear of ExtendScript lag and Undo history clutter. | **Zero-Footprint HTML5 `<canvas>` Preview (`[VERIFIED]`)**: All preview scrubbing happens at 60fps inside the panel's Chromium engine (`TACore`). After Effects is untouched until you click **Apply**. |
| 6 | *"Is there a sample `.aep` I can inspect before buying?"* | Zero reviews on a brand-new Gumroad listing. | Provide a **Free ($0+) SANTYPE Native Starter Rig (`.aep`)** on Gumroad so skeptical buyers can inspect the clean native expressions and test 3 live rigs in AE before upgrading. |

---

### 4. Customer Feedback & Validation Ledger

#### Table A: Verified Customer & Beta Evidence (`[VERIFIED CUSTOMER FEEDBACK]`)
| Date | Source | Segment | Feedback / Observation | Action Taken |
| :--- | :--- | :--- | :--- | :--- |
| `2026-11-10` | Internal QA / Pre-Launch Audit | Engineering & Creator Workflow | Manual HWID request-code exchange (`SantypeLicenseAdmin`) adds wait time for global buyers; `v1.1.2` ships with direct `index.html` launch for zero-friction onboarding. | Keep `v1.1.2` instant-use enabled for Gumroad launch (`DEC-002`). |
| *Pending* | Gumroad / Instagram DMs | Post-Launch Buyers | `AWAITING_DATA_INPUT` — Log real buyer reviews, DMs, and support requests here via `customer-feedback-analyst`. | — |

#### Table B: Simulated Buyer Panel Findings (`[SIMULATED PANEL - HYPOTHESIS]`)
*(Populated automatically via `skills/founder-consumer/panel.py` — see `research/panel/results.md`)*

## Competitor Intelligence & Market Gaps

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-competitors`

---

### 1. Executive Market Landscape Summary

Every motion designer and video editor currently solves typography animation through a **fragmented patchwork of 4–5 separate tools** or **expensive recurring subscriptions**.

- **Price Range of Comparable Single Tools (`[VERIFIED]`)**:
  - **Lowest**: `$0.00` (*TextEvo 2* NYOP basic delay script) `[VERIFIED: SRC-008]`
  - **Median Single-Purpose Utility**: `$49.00` (*Type* on aescripts) to `$89.99` (*TypeMonkey*) `[VERIFIED: SRC-009, SRC-011]`
  - **AI Subtitle / Caption Plugins**: `$150.00` lifetime or `$8–$15/month` (*Captioneer*, *SubMachine*) `[VERIFIED: SRC-012, SRC-013]`
  - **Preset Subscriptions**: `$198.00/year` (`$19.90/month`, *Mister Horse Animation Composer*) `[VERIFIED: SRC-010]`
  - **Total Replacement Cost to Replicate SANTYPE's Suite Separately**: **$268.98+ one-time** (or **$198–$378/year** in subscriptions) `[VERIFIED CALCULATION]`.

---

### 2. Feature & Pricing Comparison Matrix (`[VERIFIED]`)

| Capability / Metric | **SANTYPE EDITION v1.1.2** | **Type** (aescripts) | **TextEvo 2** (aescripts) | **Mister Horse AC3** | **Captioneer** (aescripts) | **Write-On Typefaces** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Price Model** | **One-Time ($29 / $49 / $69 rec.)** `[ESTIMATE]` | **$49.00** One-Time `[VERIFIED]` | **NYOP ($0+)** `[VERIFIED]` | **$198/yr ($19.90/mo)** `[VERIFIED]` | **$150 Lifetime / $15/mo** `[VERIFIED]` | **$34.99** One-Time `[VERIFIED]` |
| **Hosts Supported** | **After Effects + Premiere Pro** `[VERIFIED]` | After Effects only `[VERIFIED]` | After Effects only `[VERIFIED]` | After Effects + Premiere `[VERIFIED]` | Premiere + After Effects `[VERIFIED]` | After Effects only `[VERIFIED]` |
| **60fps In-Panel Canvas Preview** | **Yes (Zero Comp Footprint)** `[VERIFIED]` | No (Applies directly) `[VERIFIED]` | No (Applies directly) `[VERIFIED]` | Preset thumbnail preview `[VERIFIED]` | Preset preview `[VERIFIED]` | No `[VERIFIED]` |
| **Multi-Rule Word/Char Targeting** | **Yes (Interactive Chips + Ranges)** `[VERIFIED]` | Tag-based typing `[VERIFIED]` | Stackable delay effect `[VERIFIED]` | Fixed preset templates `[VERIFIED]` | Word-by-word captions `[VERIFIED]` | No `[VERIFIED]` |
| **Dynamic Auto-Sizing Text Box** | **Yes (Relative Index + Animated)** `[VERIFIED]` | Yes `[VERIFIED]` | No `[VERIFIED]` | Via preset boxes `[VERIFIED]` | Caption background `[VERIFIED]` | No `[VERIFIED]` |
| **True Centerline Handwriting** | **Yes — Works on ANY Font (Zhang-Suen Skeleton)** `[VERIFIED]` | No `[VERIFIED]` | No `[VERIFIED]` | Pre-baked animated fonts `[VERIFIED]` | No `[VERIFIED]` | **Locked to 10 fonts only** `[VERIFIED]` |
| **Hover Reactive Proximity Text** | **Yes (Null Cursor + macOS Dock Make Room)** `[VERIFIED]` | No `[VERIFIED]` | No `[VERIFIED]` | No `[VERIFIED]` | No `[VERIFIED]` | No `[VERIFIED]` |
| **100% Offline AI Speech-to-Text** | **Yes (Bundled Whisper.cpp + FFmpeg)** `[VERIFIED]` | No `[VERIFIED]` | No `[VERIFIED]` | No `[VERIFIED]` | Yes ($150 / $15 mo) `[VERIFIED]` | No `[VERIFIED]` |
| **100% Native `.aep` Output** | **Yes (Zero plugin needed to open)** `[VERIFIED]` | Yes `[VERIFIED]` | Uses Pseudo-Effect `[VERIFIED]` | Uses Mister Horse plugin `[VERIFIED]` | Uses MOGRT / Plugin `[VERIFIED]` | Pre-comp templates `[VERIFIED]` |

---

### 3. Text Positioning Map (Value Density vs Pricing Model)

```text
                      HIGH WORKFLOW SCOPE (Multi-Tool Suite)
                                       |
      [Mister Horse: $198/yr]          |      ★ [SANTYPE EDITION: $29-$69 One-Time]
      (Subscription Lock-in)           |      (Animator + Box + AI Subtitles +
                                       |       Any-Font Handwriting + Hover Text)
RECURRING -----------------------------+----------------------------- ONE-TIME
SUBSCRIPTION                           |                              PERPETUAL
      [Captioneer: $15/mo]             |        [TypeMonkey: $89.99]
      [SubMachine: $8/mo]              |        [Type: $49.00]
                                       |        [Write-On 10 Fonts: $34.99]
                                       |        [TextEvo 2: NYOP]
                                       |
                      NARROW SCOPE (Single Feature / Utility)
```

---

### 4. Top Customer Complaints About Existing Alternatives (`[VERIFIED]` Themes)

1. **Subscription Fatigue (`Mister Horse`, Cloud Caption Apps)**:
   - Freelance motion designers and editors resent paying `$16.50–$19.90/mo` ($198/yr) indefinitely just to access text presets or `$15/mo` for subtitle generation. When a freelancer has a slow month, recurring plugin subscriptions eat directly into their income.
2. **Handwriting "Fake Write-On" Frustration (`Write-On Typefaces` & Manual Trim Paths)**:
   - Existing write-on packs force designers to use 5–10 generic pre-made fonts. If a client brand guide mandates a specific script or calligraphy font, the designer is forced to spend 30–60 minutes manually drawing Pen Tool masks and keyframing Stroke/Trim Paths over every letter intersection.
3. **Timeline Clutter & Undo History Pollution**:
   - Most scripts immediately inject dozens of layers, pseudo-effects, or expressions into the active composition just to test how an animation looks. If the designer dislikes it, they have to hit `Ctrl+Z` 15 times.
4. **"Missing Plugin" Errors When Sending `.aep` Files to Clients**:
   - Plugins that rely on custom C++ effects or proprietary pseudo-effects trigger warnings when an agency or client opens the `.aep` file on a machine without the plugin installed.

---

### 5. The Strategic Market Gap SANTYPE Owns

**SANTYPE's Unfair Wedge**:
1. **Visual Hook Features That Stop the Scroll on Instagram**:
   - **Any-Font True Centerline Handwriting** and **Hover Reactive Proximity Text (macOS Dock Magnify)** are visually arresting in a 5-second Instagram Reel — unlike basic fade-up text presets that viewers have seen 1,000 times.
2. **Economic Hook That Closes the Sale on Gumroad**:
   - Buyers come for the "magic" Handwriting / Hover / Multi-Rule Animator reel, and discover they ALSO get **100% Offline AI Subtitles (Whisper.cpp)** and **Dynamic Lower-Third Boxes** for **After Effects AND Premiere Pro** at a one-time price ($49 Pro / $69 Complete) — saving them $150–$198/year.

---

### 6. Sales Execution Initiative Block

- **Objective**: Deploy the *"4 Plugins in 1 Panel ($268 Value for $49)"* comparison matrix on the Gumroad product page and in the first 3 Instagram comparison Reels.
- **Target Audience**: Freelance motion designers and AE/Premiere editors currently using free scripts (*TextEvo 2*) or paying monthly for caption/preset tools.
- **Required Resources**: `COMPETITOR_DATABASE.md` table, 15-second screen recording comparing manual Pen-tool mask tracing vs 1-click SANTYPE Handwriting.
- **Execution Steps**:
  1. Embed the Replacement Cost Table in the Gumroad listing (`campaigns/gumroad_listing_copy.md`).
  2. Record Reel #1 (*"Stop tracing script fonts by hand in After Effects"*).
  3. Record Reel #2 (*"Why pay $15/mo for AI subtitles when Whisper runs 100% offline inside After Effects?"*).
- **Expected Business Impact**: Lifts perceived offer value from a "$25 utility script" to a "$150+ professional motion studio suite," supporting a **$49–$69** AOV `[ESTIMATE]`.
- **Success Metrics**: Gumroad page-to-checkout rate `>= 5.0%`, Average Order Value `>= $45.00`.
- **Priority**: `P0`
- **Validation Method**: Measure tier selection split (`Standard` vs `Pro Offline AI` vs `Complete Bundle`) across the first 50 Gumroad checkouts.

## Pricing & Tier Strategy

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-pricing`

---

### 1. Strategic Pricing Triangulation

Our pricing architecture is anchored on three verified inputs:
1. **Verified Competitor Price Anchors (`COMPETITOR_DATABASE.md`)**:
   - *Type* (aescripts — text utility without AI subtitles, handwriting, or hover): **$49.00** `[VERIFIED: SRC-009]`
   - *Write-On Animated Typefaces* (aescripts — 10 fonts only): **$34.99** `[VERIFIED: SRC-014]`
   - *TypeMonkey* (aescripts): **$89.99** `[VERIFIED: SRC-011]`
   - *Captioneer / SubMachine* (offline/MOGRT subtitles): **$150.00 lifetime** or **$8–$15/mo** `[VERIFIED: SRC-012, SRC-013]`
   - *Mister Horse Animation Composer*: **$198.00/year** subscription `[VERIFIED: SRC-010]`
2. **SANTYPE's 4 Official Built Distribution Packages (`PRODUCT_MASTER.md`)**:
   - `SANTYPE-EDITION-STANDARD.zip` (AE Standard, ~510 KB)
   - `SANTYPE-EDITION-OFFLINE-AI.zip` (AE + Local Whisper AI, ~298 MB)
   - `SANTYPE-PREMIERE-PRO-STANDARD.zip` (Premiere Pro Standard, ~510 KB)
   - `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` (Premiere Pro + Local Whisper AI, ~298 MB)
3. **Van Westendorp Price Sensitivity (`research/pricing-curve.md`) & Gumroad Fee Math (`FINANCIAL_MODEL.md`)**:
   - Ensures high net take-home after Gumroad Direct (`10% + $0.50` + `2.9% + $0.30`), Gumroad Discover (`30%`), and Affiliate commissions (`30%`).

---

### 2. Recommended 3-Tier Good / Better / Best Product Ladder (Gumroad Variants)

Instead of selling a single flat ZIP file or confusing buyers with 4 separate unranked listings, configure **one flagship Gumroad product listing** with **3 clear Version Variants** (plus a separate **$0+ Free Starter Rig** listing to feed Gumroad Discover):

| Tier | Gumroad Variant Name | Regular Price | Founding Launch Price (First 50 Buyers) | Included Official ZIP Packages | Target Buyer Segment | Expected Sales Mix `[ESTIMATE]` |
| :--- | :--- | :---: | :---: | :--- | :--- | :---: |
| **Tier 0 (Lead Magnet)** | **SANTYPE Free Native Starter Sample (`.aep` + 3 Presets)** | **$0+** *(Name Your Price)* | **$0+** | Sample `.aep` rig (Intro + Box + Hover + Handwriting preview) + $10 Upgrade Code | Skeptics, Free-Script Users, Gumroad Discover Algorithm | Lead Gen Funnel |
| **Tier 1 (GOOD)** | **SANTYPE Standard Edition (After Effects)** | **$29.00** | **$24.00** | `SANTYPE-EDITION-STANDARD.zip` (~510 KB: Multi-Rule Animator, Box, Handwriting, Hover, Presets, Utilities) | Motion designers who don't need AI speech-to-text captions | **25%** |
| **Tier 2 (BETTER — HERO)** | **SANTYPE Pro + Offline AI Studio (After Effects)** | **$49.00** | **$39.00** | `SANTYPE-EDITION-OFFLINE-AI.zip` (~298 MB) + `SANTYPE-EDITION-STANDARD.zip` + 26 Built-In Presets | Freelance Motion Designers & AE Animators (Matches *Type* at $49 while adding Offline AI + Handwriting + Hover) | **50%** |
| **Tier 3 (BEST — ANCHOR)** | **SANTYPE Complete Dual-Host Studio Bundle (AE + Premiere Pro)** | **$69.00** | **$59.00** | **All 4 Official ZIPs** (`AE Standard`, `AE Offline AI`, `PPRO Standard`, `PPRO Offline AI`) + Commercial Multi-Machine Rights (2 Seats) + Bonus Preset Pack | Hybrid AE + Premiere Editors, Boutique Agencies, High-Volume Freelancers | **25%** |

- **Blended Regular Average Order Value (AOV)**: `($29 * 0.25) + ($49 * 0.50) + ($69 * 0.25)` = **$49.00** `[ESTIMATE]`.
- **Blended Founding Launch AOV**: `($24 * 0.25) + ($39 * 0.50) + ($59 * 0.25)` = **$40.25** `[ESTIMATE]`.

---

### 3. Why This 3-Tier Architecture Maximizes Revenue

1. **Solves the 510 KB vs 298 MB Packaging Split Naturally**:
   - You already built both `STANDARD` (510 KB) and `OFFLINE-AI` (298 MB) editions for AE and Premiere Pro (`DISTRIBUTION.md`). Turning those exact 4 ZIPs into a Good ($29) / Better ($49) / Best ($69) value ladder turns an engineering build artifact into a **$20–$40 upsell engine**!
2. **Undercuts Subscription Competitors by 75%+ in Year 1**:
   - At **$49.00** (Pro) or **$69.00** (Complete Dual-Host Bundle), a buyer pays **once** what they would pay for just **2.5 to 3.5 months** of *Mister Horse* ($19.90/mo) or *Captioneer* ($15/mo), and less than half of *Captioneer*'s $150 lifetime license.
3. **High Affiliate Payouts Attract Top Creators**:
   - At $49–$69, a 30% affiliate earns **~$12.56 to $17.81 per sale**, which is 2x–3x higher than typical $15–$20 preset packs, motivating AE YouTubers and Instagram creators to promote SANTYPE.

---

### 4. Global Purchasing Power Parity (PPP) & Discount Policy

1. **Gumroad Purchasing Power Parity (PPP)**:
   - Enable Gumroad's built-in PPP toggle capped at **40% maximum discount** for Tier-2/3 developing economies (Southeast Asia/Indonesia, India, Brazil, LATAM, Eastern Europe, MENA).
   - *Why*: Motion design communities in Indonesia, India, and Brazil are massive on Instagram, and SANTYPE already features native **Bilingual English + Bahasa Indonesia UI (`[VERIFIED]`)**! A 40% PPP price (~$29 Pro / ~$17 Standard) converts local motion designers instead of losing them to piracy, while keeping full $49 / $69 pricing in US/UK/EU/AU/CA.
2. **Launch Cohort Discount (No Fake Evergreen Sales)**:
   - Use a real, quantity-capped **Founding Cohort #1 (First 50 Licenses: $10 Off Pro & Complete Bundle)** via a Gumroad discount code `FOUNDER50` (limited to 50 uses in Gumroad settings). Once 50 uses are claimed, the code automatically expires.

---

### 5. Price Validation & Experiment Plan

- **Experiment `EXP-PRICE-01`**: Compare conversion rate and revenue per 1,000 Gumroad page views between Founding Price ($39 Pro / $59 Bundle) on Cohort #1 (first 50 buyers) and Full Price ($49 Pro / $69 Bundle) on Cohort #2.
- **Success Metric**: Revenue per 1,000 Gumroad visitors (`RPV`).

## Offer Architecture

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-offer`

> **Integrity Rule**: Every element in this offer stack is 100% deliverable from verified code and assets in `SANTYPE-RC2` and `Documents/Asyan/Text Animator/`. Zero invented features, zero fake scarcity, zero fabricated testimonials.

---

### 1. The Value Equation Diagnosis (Hormozi Framework Applied to SANTYPE)

$$\text{Perceived Value} = \frac{\text{Dream Outcome} \times \text{Perceived Likelihood of Achievement}}{\text{Time Delay} \times \text{Effort \& Sacrifice}}$$

| Dimension | Baseline (Selling a Raw `.zip` Plugin) | Score Before | Optimized SANTYPE Offer Stack | Score After |
| :--- | :--- | :---: | :--- | :---: |
| **1. Dream Outcome** | "A CEP panel that animates text in After Effects." | 6/10 | **"Replace 4 separate plugins ($268+ value) and finish studio-grade kinetic titles, calligraphy write-ons, hover text, and offline AI captions 10x faster — with zero monthly subscriptions."** | **9.5/10** |
| **2. Perceived Likelihood** | Buyer worries: *"Will it lag AE? Will it work on my font? Will clients need the plugin to open my `.aep`?"* | 5/10 | **100% Native `.aep` Output Proof + Free Downloadable Starter `.aep` Sample + 60fps Uncut Split-Screen Demo Videos + 42/42 Verified Test Badge.** | **9.0/10** |
| **3. Time Delay** | Buyer has to figure out CEP installation and dial sliders from scratch. | 5/10 | **60-Second 1-Click Installer (`Install-Windows.bat` + `Enable-Debug-Mode.bat` + Mac script) + 26 Built-In Presets = First Animation in < 90 Seconds.** | **9.0/10** |
| **4. Effort & Sacrifice** | Manual keyframing, manual Pen-tool mask tracing, or debugging `sourceRectAtTime` expressions. | 6/10 | **Zero-Footprint 60fps Panel Preview (test before touching your comp) + Multi-Rule Clickable Word Chips + 1-Click Offline Whisper Transcription.** | **9.5/10** |

---

### 2. The Complete "Grand Slam" Offer Stack (For $49 Pro & $69 Complete Bundle)

#### Core Product Deliverable
- **SANTYPE EDITION v1.1.2** (After Effects 2022–2026 & Premiere Pro 14.0–2026, English & Bahasa Indonesia UI):
  1. **Multi-Rule Intro & Outro Motion Engine** (Character / Word / Line targeting with clickable chips, bounce/elastic physics, 4-way pad, blur, tracking, color).
  2. **Dynamic Auto-Sizing Text Box & Lower-Third Studio** (Relative `thisLayer.index - 1` `sourceRectAtTime` rig that never breaks on layer rename).
  3. **Any-Font True Centerline Handwriting Engine** (Zhang-Suen skeletonization + Bezier Trim Paths + automatic stroke width).
  4. **Hover Reactive Proximity Text Engine** (Null cursor interactive repel, macOS Dock "Make Room" magnify, 7 deformation vectors).
  5. **100% Offline AI Speech-to-Text Subtitle Studio** (Bundled local `whisper.cpp` + `ffmpeg` + Silero VAD — zero cloud costs forever).
  6. **Productivity Toolkit** (Batch Text Replacer, Sequence Builder, Word Styler, Auto-Fit, Split Text, Number Counter).

#### Zero-Marginal-Cost Digital Bonuses (Eliminating the Top 4 Buyer Objections)
- **BONUS #1: The 26+ Studio Kinetic & Subtitle Preset Pack (`.json` Import Ready)**
  - *Kills Objection*: "I don't have time to dial settings from scratch on a tight client deadline."
  - *Deliverable*: Already built into `js/app.js` and exportable as `.json` templates (Intro + Outro + Outline + Box styles).
- **BONUS #2: The "Client-Safe Native `.AEP`" Demo & Inspection Project**
  - *Kills Objection*: "Will my agency client get 'Missing Plugin' errors when I send them the `.aep`?"
  - *Deliverable*: A clean After Effects project file showcasing all 5 core rigs so buyers (and their clients) can see firsthand that 100% of the output is pure native AE `Text Animator`, `Expression Selector`, and `Shape Layer` math.
- **BONUS #3: The 60-Second Zero-Friction Setup Kit (Windows `.bat` + macOS `.command` + Quickstart Guide)**
  - *Kills Objection*: "CEP extensions are hard to install or show 'not properly signed' in After Effects."
  - *Deliverable*: Bundled `Install-Windows.bat` (atomic backup & staging), `Enable-Debug-Mode.bat`, and macOS 1-click terminal installer + visual README.
- **BONUS #4 (Complete Bundle Exclusive): Dual-Host Premiere Pro + After Effects License & Free `v1.x` Updates**
  - *Kills Objection*: "I edit rough cuts in Premiere Pro and polish titles in After Effects — do I have to buy two separate plugins?"
  - *Deliverable*: Includes both `SANTYPE-EDITION-OFFLINE-AI.zip` (AE) and `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` (Premiere Pro) in one bundle.

---

### 3. Ethical Risk Reversal & Purchase Confidence Policy

Never invent an unconditional guarantee that exposes a downloadable ZIP file to serial refund abuse without founder approval. Instead, deploy a **2-Layer Ethical Confidence Policy**:
1. **Pre-Purchase Risk Reversal ("Try the Native Rig Free First")**:
   - Offer the **Free ($0+) SANTYPE Native Starter Sample** on Gumroad so any motion designer can test native expression performance in their exact version of After Effects before spending a dollar.
2. **14-Day Technical Compatibility Guarantee**:
   - *"Verified on After Effects 2022–2026 and Premiere Pro 14.0–2026. If SANTYPE fails to load or run on a supported Adobe host version and our support team cannot resolve it within 48 hours, you receive a 100% full refund."* (Protects the buyer from technical incompatibility while protecting SANTYPE from "downloaded and kept the ZIP" refund abuse).

## Sales Funnel & Gumroad Conversion

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `sales-funnel-architect`

---

### 1. End-to-End Funnel Architecture (Reducing Discovery-to-Purchase Friction)

Motion designers and video editors discover plugins visually (while scrolling Instagram Reels or watching YouTube tutorials), evaluate technical trust quickly ("Will it lag AE? Will it break client `.aep` files?"), and buy impulsively when the price is a one-time payment under $70.

```mermaid
flowchart TD
    A["Top of Funnel: Visual Discovery<br/>1. Instagram Reels (Split-Screen Before/After)<br/>2. Affiliate Creator Tutorials (YouTube/IG)<br/>3. YouTube Search ('Handwriting font AE', 'Offline Captions AE')"] --> B{"Viewer Intent & Device"}
    
    B -->|"High Intent (Desktop / Ready Now)"| C["Direct Gumroad Product Page<br/>(60fps Hero GIF + 3-Tier Version Selector)"]
    B -->|"Skeptical / Mobile Scroller"| D["Trojan Horse Free Lead Magnet ($0+)<br/>'SANTYPE Native Kinetic Starter Rig (.aep)'"]
    
    D -->|"Instant Download on Gumroad<br/>(Captures Verified Email + 5-Star Rating)"| E["Gumroad Automated 3-Email Sequence<br/>Day 0: Setup & Native Expression Proof<br/>Day 2: Handwriting & Hover Workflow<br/>Day 5: $10 Off Pro/Bundle Upgrade Code"]
    E --> C
    
    C --> F["1-Click Gumroad Checkout<br/>(Apple Pay / Google Pay / Card / PayPal + Automatic PPP)"]
    F --> G["Frictionless Delivery & 60s Install<br/>(Install-Windows.bat / Mac Script + Instant Panel Access)"]
    G --> H["Post-Purchase Flywheel<br/>1. 5-Star Review Prompt (Boosts Gumroad Discover)<br/>2. 30% Affiliate Invite ('Earn $15-$20 per referral')"]
```

---

### 2. Five Critical Friction Points Eliminated

| # | Funnel Friction Point | Why Buyers Drop Off | SANTYPE Solution Implemented |
| :--- | :--- | :--- | :--- |
| **1** | **The Mobile-to-Desktop Gap** | 80%+ of Instagram Reels are watched on mobile, but After Effects runs on desktop. Viewers think *"I'll check this on my PC later"* and forget. | **Two-Pronged Mobile Capture**: (1) Enable Apple Pay / Google Pay on Gumroad so mobile users can buy in 1 tap and receive the desktop download link in their email inbox; (2) Offer the **$0+ Free Starter `.aep`** so mobile scrollers enter their email in 5 seconds and open the link on their workstation. |
| **2** | **The 4-ZIP Confusion Trap** | Showing 4 raw files (`AE Standard`, `AE Offline AI`, `PPRO Standard`, `PPRO Offline AI`) without guidance confuses buyers at checkout. | Map the 4 ZIPs into **3 clean Gumroad Version Cards**: **Standard ($29)**, **Pro + Offline AI ($49 — Most Popular)**, and **Complete Dual-Host Bundle ($69 — Best Value)**. |
| **3** | **The "Zero Reviews on Day 1" Cold-Start Problem** | Buyers hesitate when a new Gumroad page has `0 ratings`. | Launch the **$0+ Free Native Starter Rig** alongside the paid product and seed NFR copies to 20 motion designers in week 1. Verified $0+ downloads and NFR reviews build immediate 5-star social proof and unlock **Gumroad Discover**. |
| **4** | **The Manual License Activation Bottleneck** | Requiring buyers to copy a hardware ID, DM it on Instagram, and wait hours for a `.lic` file causes instant buyer remorse and refund requests across global time zones. | Keep `SANTYPE EDITION v1.1.2`'s **direct-launch frictionless mode** (`<MainPath>./index.html</MainPath>`) active for Gumroad self-serve buyers so the extension works the second they install it. |
| **5** | **The Unsigned CEP `PlayerDebugMode` Wall** | If a buyer installs the folder manually without `PlayerDebugMode=1`, AE shows an unsigned extension error. | Bundle `Install-Windows.bat` (with `--enable-debug` / `Enable-Debug-Mode.bat`) and `Install-Mac.command` at the root of every ZIP + place a 45-second GIF install guide on the Gumroad Thank-You page. |

---

### 3. Retargeting & Email Recovery System (Zero Ad Spend Required)

1. **Gumroad Abandoned Cart & Free-Downloader Workflows**:
   - **Email #1 (Immediate after $0+ Starter Download)**: *"Your SANTYPE Native Starter `.aep` is inside (+ how to open the 60fps panel)"* — Delivers immediate value and proves 100% native AE output.
   - **Email #2 (48 Hours Later)**: *"How we turned a custom calligraphy font into a centerline write-on in 4 seconds (no Pen tool masks)"* — Embeds 60fps GIF of `#page-handwriting-anim` + link to **SANTYPE Pro**.
   - **Email #3 (96 Hours Later)**: *"Stop paying $15/mo for caption plugins: Run Whisper AI 100% offline in After Effects & Premiere Pro"* — Includes a time-sensitive `$10 Off` upgrade code (`UPGRADE10`).
2. **Instagram Broadcast Channel & Highlight Pin Funnel**:
   - Create 4 permanent Story Highlights on Instagram: `1. WATCH DEMO`, `2. FREE .AEP`, `3. HANDWRITING`, `4. INSTALL (60s)`.

---

### 4. Sales Execution Initiative Block

- **Objective**: Launch the dual-listing Gumroad funnel (Flagship 3-Tier Paid Listing + $0+ Free Native Starter Rig Lead Magnet) with automated 3-email upgrade workflow.
- **Target Audience**: Freelance Motion Designers (#1) and Hybrid AE/Premiere Editors (#2).
- **Required Resources**: Ready-to-paste copy in `campaigns/gumroad_listing_copy.md`, 4 verified ZIP packages in `Documents/Asyan/Text Animator/`, 1 sample `.aep` file.
- **Execution Steps**:
  1. Create the Flagship Gumroad product using `campaigns/gumroad_listing_copy.md` with 3 Version tiers ($29 / $49 / $69) and `FOUNDER50` ($10 off first 50 buyers).
  2. Create the companion $0+ Free Starter `.aep` Gumroad listing and configure the 3-email Gumroad Workflow sequence.
  3. Set up the single-click Link-in-Bio pointing directly to the Flagship Gumroad page (with a secondary button for the Free Sample `.aep`).
- **Expected Business Impact**: Increases overall visitor-to-lead capture from `~2%` to `12–18%` and lifts paid checkout conversion to `3.0–4.5%` `[ESTIMATE]`.
- **Success Metrics**: Free-to-Paid upgrade rate `>= 8%`, Paid page conversion rate `>= 3.3%`, Checkout completion rate `>= 55%`.
- **Priority**: `P0`
- **Validation Method**: Track Gumroad funnel metrics across the first 500 product page views using `tools/sales_metrics.py`.

## Affiliate Growth System

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `affiliate-growth-manager`

---

### 1. Why Affiliate Marketing Is SANTYPE's Highest-Leverage Early Channel

1. **Zero Upfront Customer Acquisition Cost ($0 Risk)**:
   - Unlike paid Meta/YouTube ads where cash is spent before conversion is proven, Gumroad Affiliates are paid **only when a verified sale occurs**.
2. **Instant Trust Transfer in the After Effects Community**:
   - Motion designers strongly trust workflow recommendations from the YouTube and Instagram tutorial creators they watch weekly.
3. **Highly Attractive Creator Economics (`[VERIFIED]` via `unit_economics.py`)**:
   - Gumroad handles affiliate tracking cookies (30-day window), tax compliance, and direct partner payouts automatically!
   - At SANTYPE's **$49 Pro** and **$69 Complete Studio Bundle** prices, a **30%–40% commission** pays the creator **$12.56 to $23.50+ per sale** — making a single 60-second Instagram Reel or YouTube integration worth **$250–$1,000+** to a mid-sized motion design creator.

---

### 2. Affiliate Commission & Tier Structure (CFO-Validated)

| Partner Tier | Commission Rate | Qualification Criteria | Partner Perks | SANTYPE Net Take-Home (at $49 Pro / $69 Bundle) |
| :--- | :---: | :--- | :--- | :--- |
| **Tier 1: Official Creator Partner** | **30% of Net Sale** | Approved motion designer, editor, or tutorial creator | Free NFR `SANTYPE Complete Studio Bundle` ($69 value) + Turnkey 60fps B-Roll Kit | **$29.32** (Pro) / **$41.58** (Bundle) (`~60% Net Margin`) |
| **Tier 2: VIP Educator Partner** | **40% of Net Sale** | Unlocks automatically after **15+ referred sales** OR publishing a dedicated YouTube tutorial (>3 mins) | Custom 10% audience discount code (e.g., `CREATOR10`) + Co-branded preset pack | **$25.13** (Pro) / **$35.64** (Bundle) (`~51% Net Margin`) |

---

### 3. Target Affiliate Personas (Prioritized Recruitment Order)

#### Persona A: The "60-Second AE Workflow Tip" Creator (Instagram Reels & TikTok — 5k to 150k Followers)
- **Content Style**: Posts "Stop doing X in After Effects, do this instead" reels.
- **Why They Love SANTYPE**: They are constantly hunting for visually satisfying tools that make their reels go viral. Showing **Any-Font Centerline Handwriting** or **Hover Reactive macOS Dock Text** guarantees high saves and shares for their channel!
- **Hook Feature to Pitch**: Centerline Handwriting + Hover Reactive Text.

#### Persona B: The YouTube After Effects & Premiere Pro Educator (3k to 250k Subscribers)
- **Content Style**: 5-to-12 minute tutorials on kinetic typography, lower-thirds, and faster editing workflows, plus "Top 5 After Effects Plugins" videos.
- **Why They Love SANTYPE**: High conversion rate from YouTube description links; loves the **"100% Native AE Output + Zero Subscription"** angle because their audience complains about subscriptions in the comments.
- **Hook Feature to Pitch**: Full 6-in-1 Suite + 100% Offline Whisper AI Subtitles.

#### Persona C: Indonesian & Southeast Asian Motion Design Creators (Bilingual Advantage)
- **Content Style**: AE/Premiere tutorial creators on Instagram, TikTok, and YouTube in Indonesia/SEA.
- **Why They Love SANTYPE**: **SANTYPE has a native Bahasa Indonesia + English UI (`[VERIFIED]`)** and supports Gumroad PPP pricing! Local creators rarely see pro-grade AE extensions built with first-class Bahasa Indonesia support.
- **Hook Feature to Pitch**: Bilingual UI + Offline AI Subtitle Studio + Local Creator Pride.

#### Persona D: Motion Design Community Curators (Discord, Reddit `r/AfterEffects`, Behance, Newsletters)
- **Content Style**: Curates weekly tool roundups, preset drops, or Discord resource channels.

---

### 4. Turnkey Affiliate Asset Kit (What Every Partner Receives)

Before messaging any creator, assemble a single Google Drive / Dropbox folder (`SANTYPE-Partner-Kit/`) containing:
1. **NFR Copy**: `SANTYPE-EDITION-OFFLINE-AI.zip` + `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` + 60-second setup guide.
2. **5 Unwatermarked 60fps Raw Screen Recordings (1080x1920 Vertical & 1920x1080 Horizontal)**:
   - Clip 1: *Any-Font Centerline Handwriting* (typing a script font -> 1-click write-on path).
   - Clip 2: *Hover Reactive Text* (dragging the `SANT Hover 1` Null cursor across text with macOS Dock magnification).
   - Clip 3: *Multi-Rule Word Chip Animator* (selecting Word 1 & Word 3 with different bounce/color rules + 60fps panel preview).
   - Clip 4: *Dynamic Auto-Sizing Lower-Third Box* (typing live text and watching the rounded box resize automatically).
   - Clip 5: *100% Offline Whisper AI Subtitles* (extracting audio from timeline -> instant animated captions without internet).
3. **3 Ready-to-Read 25-Second Reel Scripts** & **Comparison Talking Points** ("Replaces $270+ of plugins, 100% native `.aep` output, $0 subscriptions").

---

### 5. Weekly Recruitment Cadence & Pipeline Targets

- **Target Outreach Volume**: **5 personalized creator DMs/emails per day** (35/week) using the 2-step "No-Strings NFR Gift" script in `campaigns/affiliate_outreach.md`.
- **Expected Conversion Funnel `[ESTIMATE]`**:
  - 35 Creator Outreaches/week -> 12 Replies (~34% reply rate to free NFR tool offer) -> 8 Installed & Tested -> 4 Active Posting Affiliates/week.
  - 16 Active Affiliates in Month 1 averaging 3 sales/month each = **48 Affiliate Sales/month (~$2,352 Gross / ~$1,407 Net Profit at $0 ad spend)**.

## Content Strategy

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `content-strategist`

---

### 1. Core Content Philosophy: "Show the Timeline Miracle in 3 Seconds"

Motion designers and video editors scroll past generic "promo trailers." They stop scrolling when they see **an unmistakable workflow miracle inside the actual After Effects interface** — specifically a tedious 45-minute task collapsing into a 4-second click.

Every piece of SANTYPE content must showcase **actual verified capabilities from `PRODUCT_MASTER.md`** (`SANTYPE-RC2` v1.1.2) and follow the **4-Part Visual Conversion Formula**:
1. **0–3s (The Visual Pain Hook)**: Show the painful manual way (40 messy keyframes, broken `sourceRectAtTime` code, or 15 manual Pen-tool masks on a script font) OR a jaw-dropping interactive result (Hover Reactive Dock Text / Centerline Handwriting).
2. **3–12s (The 60fps Panel Proof)**: Zoom in on the *True Dark Graphite* (`#101112`) SANTYPE panel -> click the word chips or mode button -> scrub the **60fps live canvas preview** -> click **Apply**.
3. **12–20s (The Native Output Payoff)**: Reveal the clean After Effects composition playing smoothly and point out: *"100% Native AE Output — clients don't even need the plugin to open your `.aep`."*
4. **20–25s (Frictionless Dual CTA)**: *"Comment **`TYPE`** and I'll DM you the Gumroad link (plus a free native `.aep` sample rig to test in your AE right now)."*

---

### 2. Channel Roles & Posting Cadence

| Platform | Primary Strategic Role | Format & Specs | Cadence | Primary CTA Mechanism |
| :--- | :--- | :--- | :--- | :--- |
| **Instagram (`@santype`)** | Primary Brand Showroom, Visual Proof & DM Funnel | 9:16 Reels (15–30s, 60fps) + 6-Slide Educational Carousels (`1080x1350`) | 4 Reels + 1 Carousel / week | Comment keyword (`TYPE`, `WRITE`, `HOVER`, `AI`) -> DM Link + Link-in-Bio |
| **TikTok & YouTube Shorts** | Zero-Follower Algorithmic Reach to Freelance Editors | Cross-post the 4 weekly 9:16 Reels with native hook captions | 4 Shorts / week | Pinned comment + Bio link to Gumroad |
| **YouTube Long-Form** | High-Intent Search SEO & Affiliate Proof Anchor | 3–6 min deep workflow tutorials (`1920x1080`, 60fps) | 1 Video / week | First line of description -> Gumroad Flagship + Free `.aep` Sample |
| **Pinterest & Behance** | Evergreen Visual Search for Kinetic Typography Inspiration | Looping 60fps GIFs of Preset Cards, Hover Text, & Handwriting | 5 Pins / week (repurposed from Reels) | Direct outbound URL on every Pin to `santype.gumroad.com` |
| **Reddit (`r/AfterEffects`) & Discord** | Technical Credibility & Early Adopter Feedback | "Workflow Breakdown / Free Native `.aep` Rig" showcase posts | 1 value post / week | Link to Free Starter `.aep` on Gumroad |

---

### 3. The 5 High-Converting Content Pillars

1. **Pillar 1: "Stop Masking Script Fonts by Hand" (Any-Font Centerline Handwriting — 30% of Content)**
   - Visual: Side-by-side timer comparing manual Pen Tool mask tracing on a cursive font (25 minutes) vs SANTYPE Zhang-Suen Centerline Handwriting (4 seconds, automatic `i/j` dot deferral).
2. **Pillar 2: "Interactive Proximity Text Without Keyframes" (Hover Reactive Text — 25% of Content)**
   - Visual: Dragging the `SANT Hover 1` Null cursor across a typography layout to trigger macOS Dock "Make Room" magnification, radial repel, skew, and stroke thickness.
3. **Pillar 3: "Fire Your $15/mo Caption Subscription" (100% Offline Whisper AI Studio — 20% of Content)**
   - Visual: Turning off Wi-Fi on the computer -> selecting a talking-head layer in After Effects or Premiere Pro -> running SANTYPE's bundled local `whisper.cpp` -> generating styled, animated word-by-word captions in 1 click for $0/mo.
4. **Pillar 4: "Multi-Rule Typography & Unbreakable Boxes" (Core Animator & Box Studio — 15% of Content)**
   - Visual: Using clickable Word Chips (`Shift-click` Word 1–2 slide up, `Ctrl-click` Word 3 elastic bounce + yellow highlight) on a single text layer + auto-sizing lower-third box that never breaks when renaming layers.
5. **Pillar 5: "Saveable AE Cheat Sheets" (6-Slide Carousels — 10% of Content)**
   - Visual: Educational carousels (e.g., *"5 Easing Curves Every Motion Designer Should Know"*, *"How `sourceRectAtTime` Boxes Actually Work"*) where the final slide shows how SANTYPE automates the entire workflow in 1 click.

---

### 4. Production Workflow Using Existing Local Workspace Assets

You already have high-leverage production assets on this machine (`[VERIFIED]`):
- **Logos**: `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\assets\logo\santype-logo-simple-primary.svg` (and `1080x1080` PNGs).
- **Interactive Browser Sandboxes for Ultra-Crisp 60fps Captures**:
  - `SANTYPE-RC2/index.html` (can be recorded live inside AE or at 2x Retina zoom in Chromium).
  - `SANTYPE-RC2/test-handwriting-phase1.html` & `test-hover-phase1.html`.
- **Sound Design Library**: `C:\Users\ADMIN\Documents\Asyan\1000+UR.FASTEDITOR SFX\` (whooshes, clicks, risers, UI pops to make the first 3 seconds of every Instagram Reel tactile and high-retention).

## Global Marketing Strategy

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-marketing`

---

### 1. Canonical Product Positioning Statement

> **For** freelance motion designers, After Effects animators, and hybrid AE/Premiere video editors **who** waste hours keyframing multi-word text animations, manually tracing script fonts, or paying $180–$198/year for separate caption and preset subscriptions,  
> **SANTYPE EDITION** is the **all-in-one native typography, centerline handwriting, proximity hover, and offline AI caption extension** that **previews at 60fps inside the panel and outputs 100% plugin-free native After Effects rigs for a single one-time payment**,  
> **unlike** *TextEvo 2* (no preview, boxes, handwriting, hover, or AI captions), *Write-On Typefaces* (locked to 10 fonts), or *Mister Horse / Captioneer* (expensive recurring subscriptions).

---

### 2. Channel Selection & Capital Allocation Strategy

We prioritize channels by **Buyer Intent × Zero Upfront CAC**:

| Priority | Channel | Target Segment | Role in Funnel | Upfront Cost | Expected Share of Early Sales `[ESTIMATE]` |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **1** | **Instagram Reels & Carousels (`@santype`)** | Motion Designers (#1) & Hybrid Editors (#2) | Visual scroll-stopper + Comment-to-DM link delivery | $0 (Organic) | **35%** |
| **2** | **Affiliate Creator & Educator Network** | Followers of AE/Premiere YouTube & IG tutorials | High-trust 3rd-party workflow proof (30%–40% rev share) | $0 upfront (30% of net sale) | **35%** |
| **3** | **Gumroad Discover (via $0+ Free Starter `.aep`)** | Active Gumroad motion design & editing buyers | Organic marketplace recommendations + 3-email upgrade sequence | $0 upfront (30% Discover fee) | **15%** |
| **4** | **YouTube Search Tutorials & Shorts** | Designers searching specific AE problems ("handwriting font AE", "offline subtitles AE") | Evergreen high-intent search conversion | $0 (Organic) | **15%** |

#### What We Explicitly Do NOT Do in Phase 1 (And Why):
- **No Cold Paid Meta/Google Ads before 50 Organic Sales**: Running paid ads before validating the Gumroad page's baseline organic conversion rate (`>= 3.0%`) wastes capital. Paid retargeting only unlocks after organic + affiliate sales pass 50 units.
- **No Generic "Brand Awareness" Posts**: Every single post must demonstrate a concrete After Effects / Premiere Pro workflow problem solved in clicks and drive to either the Flagship Gumroad listing or the $0+ Free Starter `.aep`.

---

### 3. The 10 Objection-Killing Campaign Hooks

Each hook directly answers a verified buyer pain point or objection from `CUSTOMER_INTELLIGENCE.md`:

1. **Hook #1 (Handwriting vs Pen Tool Pain)**: *"Stop tracing script fonts with the Pen Tool in After Effects. Watch this centerline engine trace any font in 4 seconds."*
2. **Hook #2 (Subscription Fatigue)**: *"Why are we still paying $198/year to rent text presets and $15/mo for captions? Here's the 100% offline, pay-once replacement."*
3. **Hook #3 (Hover Reactive "How Did They Do That?")**: *"I built the macOS Dock magnification effect for After Effects text layers — and it takes literally one click."*
4. **Hook #4 (Multi-Rule Word Chips)**: *"Animate Word 1 from the left, Word 3 with an elastic bounce, and add a color pop — on a SINGLE text layer with zero keyframes."*
5. **Hook #5 (100% Offline Whisper AI)**: *"I turned off my Wi-Fi and generated word-accurate animated subtitles directly inside After Effects using local Whisper AI."*
6. **Hook #6 (Unbreakable Dynamic Box)**: *"Tired of `sourceRectAtTime` text boxes breaking every time you rename a layer? This 1-click box rig uses relative indexing so it never breaks."*
7. **Hook #7 (Client Handoff Proof)**: *"The #1 question motion designers ask before buying a plugin: 'Will my client get a Missing Plugin error?' Watch me open a SANTYPE `.aep` on a clean machine."*
8. **Hook #8 (Zero-Footprint 60fps Preview)**: *"Stop cluttering your Undo history just to test a text preset. Preview easing, bounce, and handwriting at 60fps inside the panel BEFORE touching your comp."*
9. **Hook #9 ($274 Stack Comparison)**: *"To do all of this in After Effects yesterday, you needed 4 separate plugins costing $274. Today it's inside one Dark Graphite panel."*
10. **Hook #10 (Free `.AEP` Lead Magnet)**: *"Want to inspect the native expression math yourself? Grab our free SANTYPE Starter `.aep` rig on Gumroad and test it in your After Effects in 60 seconds."*

---

### 4. Maximum Affordable Customer Acquisition Cost (CAC Guardrails)

From `FINANCIAL_MODEL.md` (`unit_economics.py`):
- **Base Hero Price (Tier 2 Pro / Blended AOV)**: **$49.00**
- **Direct Sale Net Contribution (after 10%+$0.50 Gumroad + 2.9%+$0.30 Processor)**: **$41.88 (`85.5%`)**
- **Max CAC to Maintain a 70% Net Profit Margin on Direct Sales**: **$12.56 per buyer**
- **Affiliate Commission at 30% of Net**: **$12.56 per buyer** (Leaves **$29.32 net profit per sale**, or **60% net margin**, with **zero risk** of wasted ad spend).

---

### 5. Weekly Numbers to Watch & Kill/Scale Triggers

1. **Gumroad Product Page Conversion Rate** (`Purchases / Unique Gumroad Views`):
   - *Target*: `>= 3.0%` on cold traffic, `>= 5.0%` on warm/tutorial traffic.
   - *Trigger*: If `< 2.0%` after 300 views, run `gumroad-conversion-optimizer` to replace the #1 cover GIF and test the $39 vs $49 price point.
2. **Instagram Reel Outbound Click / DM Keyword Rate**:
   - *Target*: `>= 1.5%` of Reel views trigger a comment keyword or profile link click.
   - *Trigger*: If `< 0.8%`, shift 80% of Reels to Pillar 1 (*Centerline Handwriting*) and Pillar 2 (*Hover Reactive Dock Text*).
3. **Free-to-Paid Sample Upgrade Rate**:
   - *Target*: `>= 8.0%` of $0+ Starter `.aep` downloaders upgrade to Pro ($39/$49) or Bundle ($59/$69) within 7 days.

## Financial Model & Unit Economics

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-cfo`

> **Financial Integrity Note**: Gumroad platform fees (`10% + $0.50` Direct, `30%` Discover) and standard Stripe/PayPal payment processing fees (`2.9% + $0.30`) are `[VERIFIED]` from official schedules (`SRC-007`). Sales volumes, channel mix (`50% Direct / 35% Affiliate / 15% Discover`), and monthly ramp figures are modeled projections classified as `[ESTIMATE]`. Actual historical sales will be recorded in `SALES_PERFORMANCE.md` as `[ACTUAL]` once Gumroad exports are provided.

---

### 1. CFO Executive Summary

- **Blended Unit Contribution**: At the **$49.00** Hero price (and **$49.00** blended AOV across the `$29 / $49 / $69` ladder), each license generates **$34.85 to $35.25 in net contribution (`71%–72%` net margin)** after Gumroad fees, payment processing, a 35% share of 30%-commission affiliate sales, a 15% share of Gumroad Discover sales, and a 3% refund reserve.
- **Break-Even Threshold**: With lean digital fixed costs (`$39/mo` `[ESTIMATE]`), SANTYPE breaks even at **just 1.2 licenses per month (`< 0.04 licenses/day`, rounded up to `1 license/day` in daily integer reporting)**. Essentially, **every single sale after the 2nd sale of the month is pure net contribution**.
- **The Line to Watch**: Average Order Value (AOV) and Affiliate Activation. Shifting 25% of buyers to the **$69 Complete Dual-Host Bundle** keeps blended AOV at **$49.00** even when 25% choose the $29 Standard tier.
- **Three Concrete Ways to Improve Net Margin** (verified via `unit_economics.py` what-if runs):
  1. **Increase Direct Instagram/YouTube Share from 50% to 65%**: Raises net take-home per $49 sale from `$35.25` to **`$37.80`** (`+7.2%` profit per unit).
  2. **Upsell 15% More Buyers from $49 Pro to $69 Complete Studio Bundle**: Lifts blended AOV from `$49.00` to **`$52.00`**, adding **`+$2,350`** to Year 1 net profit at the exact same traffic volume.
  3. **Use Gumroad Direct Links inside Free Starter `.AEP` Upgrade Emails**: Avoids the 30% Gumroad Discover fee on returning free-sample downloaders, saving **`$7.58 per $49 order`** (`10%+$0.50` vs `30%`).

---

### 2. Computed Unit Economics Report (`unit_economics.py`)

#### One license

| line | per license |
| --- | ---: |
| Price | $49.00 |
| Gumroad Direct Platform Fee (10% + $0.50) `[VERIFIED]` | -$5.40 |
| Payment Processor Fee (2.9% + $0.30 Stripe/PayPal) `[VERIFIED]` | -$1.72 |
| Blended Affiliate & Gumroad Discover Fee Adjustment (35% Aff @ 30% net + 15% Discover) `[ESTIMATE]` | -$5.56 |
| Refund Allowance Reserve (3.0% of Gross) `[ESTIMATE]` | -$1.47 |
| **Contribution** (what each license leaves to pay the fixed costs) | **$34.85** (71%) |

#### Channel & Affiliate Margin Breakdown (Gumroad Model)

| Acquisition Channel | Traffic Mix | Platform & Processor Fee | Affiliate Commission | Net Take-Home | Net Margin |
| --- | ---: | ---: | ---: | ---: | ---: |
| Direct (IG / YouTube / Direct Link) | 50% | -$7.12 | $0.00 | **$41.88** | 85% |
| Affiliate Partner (30% of net) | 35% | -$7.12 | -$12.56 | **$29.32** | 60% |
| Gumroad Discover (30% all-in) | 15% | -$14.70 | $0.00 | **$34.30** | 70% |

- **Blended Net Take-Home (after 3.0% refund allowance): $35.25 per license (72% net margin).**

#### Product Edition Tier Ladder

| Edition / Tier | Price | Expected Mix | Blended Net Take-Home | Positioning Note |
| --- | ---: | ---: | ---: | --- |
| Tier 1: SANTYPE Standard Edition (AE) | $29.00 | 25% | $20.63 | 510KB lightweight installer (Animator + Box + Handwriting + Hover) |
| Tier 2: SANTYPE Pro + Offline AI Studio (AE) | $49.00 | 50% | $35.25 | Hero tier: Full AE suite + bundled local Whisper.cpp AI captions (298MB) |
| Tier 3: SANTYPE Complete Dual-Host Studio Bundle (AE + PPRO) | $69.00 | 25% | $49.88 | All 4 official ZIPs (AE + Premiere Pro, Standard + Offline AI) + 2-Seat Commercial License |

- **Blended Average Order Value (AOV): $49.00**

#### Year 1 Monthly Forecast (`[ESTIMATE]`)

| month | licenses a day | licenses a month | gross revenue | net operating profit | cumulative (after $350 startup) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0.8 | 24 | $1,176 | $797 | $447 |
| 2 | 1.2 | 36 | $1,764 | $1,216 | $1,663 |
| 3 | 1.6 | 48 | $2,352 | $1,634 | $3,297 |
| 4 | 2.0 | 60 | $2,940 | $2,052 | $5,349 |
| 5 | 2.4 | 72 | $3,528 | $2,470 | $7,819 |
| 6 | 2.8 | 84 | $4,116 | $2,888 | $10,707 |
| 7 | 3.0 | 90 | $4,410 | $3,098 | $13,805 |
| 8 | 3.3 | 99 | $4,851 | $3,411 | $17,216 |
| 9 | 3.6 | 108 | $5,292 | $3,725 | $20,941 |
| 10 | 4.0 | 120 | $5,880 | $4,143 | $25,084 |
| 11 | 4.3 | 129 | $6,321 | $4,457 | $29,540 |
| 12 | 4.6 | 138 | $6,762 | $4,770 | $34,311 |

- **Year 1 Operating Profit**: **$34,661** on **$49,392** of gross revenue (`1,008` total licenses across Year 1).
- **After $350 Startup Spend**: **$34,311**.
- **Startup Payback Period**: **Month 1** (Earned back after the first 11 licenses sold).

#### Sensitivity Analysis ("What-If" Stress Tests)

| Scenario | Margin at Plan | Break-Even / Day | Year 1 Operating Profit |
| --- | ---: | ---: | ---: |
| **Base Plan ($49 AOV, 3/day plan)** | 70% | 1 | **$34,661** |
| **Price -10% ($44.10 AOV / Founding Cohort)** | 67% | 1 | **$29,722** |
| **Volume -20% (Conservative Ramp)** | 70% | 1 | **$27,635** |
| **Unit Costs +15% (Higher Affiliate/Discover Share)** | 66% | 1 | **$32,521** |

## Sales Performance & Metrics

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `customer-feedback-analyst`

> **Strict Data Integrity Rule**: Never fabricate missing metrics. Metrics requiring live Gumroad or Instagram analytics are explicitly marked `AWAITING_DATA_INPUT` until a Gumroad CSV or screenshot is supplied. Modeled benchmarks from `tools/sales_metrics.py` are marked `[ESTIMATE]`.

---

### 1. Measurement Framework & Current Baseline vs Target

#### Pillar A: Acquisition Metrics
| Metric | Current Actual (`[ACTUAL]`) | Month 1 Target (`[ESTIMATE]`) | Month 3 Target (`[ESTIMATE]`) | Data Source / Integration Method |
| :--- | :---: | :---: | :---: | :--- |
| **Instagram / Shorts Reach** | `AWAITING_DATA_INPUT` | `25,000` views | `100,000` views | Manual input from IG Professional Dashboard |
| **Outbound Link Click-Through Rate (CTR)** | `AWAITING_DATA_INPUT` | `2.0%` | `2.5%` | Gumroad Analytics / Link-in-Bio counter |
| **Gumroad Product Page Visits (Paid Listing)** | `AWAITING_DATA_INPUT` | `800` unique views | `2,700` unique views | Gumroad Analytics tab (`Traffic`) |
| **Free Starter `.AEP` Downloads ($0+ Lead Magnet)** | `AWAITING_DATA_INPUT` | `150` downloads | `500` downloads | Gumroad Sales CSV export |
| **Affiliate Referral Traffic Share** | `AWAITING_DATA_INPUT` | `25%` of visits | `35%` of visits | Gumroad Affiliates tab |

#### Pillar B: Conversion Metrics
| Metric | Current Actual (`[ACTUAL]`) | Month 1 Target (`[ESTIMATE]`) | Month 3 Target (`[ESTIMATE]`) | Data Source / Integration Method |
| :--- | :--- | :--- | :--- | :--- |
| **Product Page-to-Checkout Rate** | `AWAITING_DATA_INPUT` | `5.5%` | `6.5%` | Gumroad Analytics |
| **Checkout Completion Rate** | `AWAITING_DATA_INPUT` | `55.0%` | `60.0%` | Gumroad Analytics |
| **Overall Product Page Conversion Rate** | `AWAITING_DATA_INPUT` | `3.0%` (`24` sales / `800` views) | `3.3%` (`90` sales / `2,700` views) | `Purchases / Unique Views` |
| **Free-to-Paid Sample Upgrade Rate** | `AWAITING_DATA_INPUT` | `8.0%` | `10.0%` | `UPGRADE10` discount code tracking |
| **Affiliate Traffic Conversion Rate** | `AWAITING_DATA_INPUT` | `4.5%` | `5.0%` | Gumroad Affiliates tab |

#### Pillar C: Revenue Metrics
| Metric | Current Actual (`[ACTUAL]`) | Month 1 Target (`[ESTIMATE]`) | Month 6 Run-Rate (`[ESTIMATE]`) | Year 1 Total (`[ESTIMATE]`) |
| :--- | :---: | :---: | :---: | :---: |
| **Completed Paid Licenses** | `AWAITING_DATA_INPUT` | `24` licenses (`0.8/day`) | `84` licenses/mo (`2.8/day`) | `858` licenses |
| **Average Order Value (AOV)** | `AWAITING_DATA_INPUT` | `$40.25` *(Founding Cohort)* | `$49.00` *(Blended Regular)* | `$49.00` |
| **Gross Revenue** | `AWAITING_DATA_INPUT` | `$1,176.00` *(at $49 base)* | `$4,116.00 / mo` | `$42,042.00` |
| **Gumroad + Processor Fees** | `AWAITING_DATA_INPUT` | `-$170.88` | `-$598.08 / mo` | `-$6,108.70` |
| **Affiliate Commissions + Discover** | `AWAITING_DATA_INPUT` | `-$133.44` | `-$467.04 / mo` | `-$4,770.48` |
| **Refund Allowance (target `< 3.0%`)** | `AWAITING_DATA_INPUT` | `-$35.28` | `-$123.48 / mo` | `-$1,261.26` |
| **Net Operating Profit (After Fixed Costs)** | `AWAITING_DATA_INPUT` | **`$797.40`** | **`$2,888.40 / mo`** | **`$29,433.56`** |

#### Pillar D: Growth Metrics
| Metric | Current Actual (`[ACTUAL]`) | Target Benchmark (`[ESTIMATE]`) | How to Calculate |
| :--- | :---: | :---: | :--- |
| **Effective CAC (Blended across Organic + Affiliate)** | `AWAITING_DATA_INPUT` | **`$4.40 / buyer`** (`$0` on organic, `$12.56` on affiliate sales) | `(Ad Spend + Affiliate Payouts) / Total Buyers` |
| **Active Referring Affiliates** | `AWAITING_DATA_INPUT` | `10` in Month 1 -> `35` in Month 6 | Gumroad Affiliates dashboard |
| **Net Margin %** | `AWAITING_DATA_INPUT` | **`>= 68.0%`** blended net margin | `Net Operating Profit / Gross Revenue` |

---

### 2. How to Import Real Gumroad Data Into This System

Whenever you export your sales CSV from Gumroad (`Sales -> Export CSV`), run:
```powershell
python "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business/tools/sales_metrics.py" csv "path/to/gumroad_sales.csv"
```
Then invoke `customer-feedback-analyst` to update the `Current Actual ([ACTUAL])` column above and log any buyer objections or refund reasons.

## Strategic Decision Log

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-board`

> Every strategic decision recorded here preserves its reasoning, supporting evidence, expected outcome, risks, date, and explicit review condition so agents never re-litigate settled decisions without new evidence.

---

#### [2026-11-10] DEC-001: 3-Tier Good / Better / Best Packaging of the 4 Official Distribution ZIPs
- **Decision**: Structure the Gumroad flagship listing into 3 Version tiers: **Tier 1 Standard ($29 — AE 510KB)**, **Tier 2 Pro + Offline AI ($49 Hero — AE 298MB + Standard)**, and **Tier 3 Complete Dual-Host Studio Bundle ($69 — All 4 AE + Premiere Pro ZIPs + 2-Seat Commercial License)**, paired with a **$0+ Free Native Starter `.AEP`** lead magnet listing.
- **Reason**: Directly monetizes the existing 4 verified build packages (`SANTYPE-RC2/.santype/DISTRIBUTION.md`), anchors against *Type* ($49 on aescripts) while offering 4x the capabilities, and uses the $69 Dual-Host Bundle to lift blended AOV to ~$49.
- **Supporting Evidence**: `SRC-001`, `SRC-002`, `SRC-009` (*Type* at $49), `SRC-012` (*Captioneer* at $150), and `unit_economics.py` margin verification (`71%` blended contribution margin after Gumroad, processor, affiliate, and Discover fees).
- **Expected Outcome**: Blended AOV of `$45–$49` and `>= 65%` of buyers choosing Tier 2 ($49) or Tier 3 ($69).
- **Risks**: Buyers may be unsure whether they need Standard or Offline AI; mitigated by clear Version card bullets in `campaigns/gumroad_listing_copy.md`.
- **Date**: `2026-11-10`
- **Review Condition**: Revisit after the first 50 paid Gumroad checkouts (`EXP-PRICE-01`).

#### [2026-11-10] DEC-002: Keep Frictionless Instant-Use Mode (`v1.1.2`) Enabled for Global Self-Serve Gumroad Launch
- **Decision**: Ship the Gumroad ZIP packages with `<MainPath>./index.html</MainPath>` active (no mandatory manual HWID `.lic` request-code DM roundtrip required before first use), reserving `SantypeLicenseAdmin` for custom enterprise/educational time-limited seats.
- **Reason**: Global motion designers purchasing on Gumroad across US/EU/ASIA time zones expect instant use within 60 seconds of checkout. Forcing a manual hardware-ID DM exchange creates multi-hour onboarding delays, support bottlenecks, and refund requests.
- **Supporting Evidence**: `SRC-001` (`SANTYPE_PLUGIN_FULL_OVERVIEW.md` section 1), `SRC-005` (`README-ADMIN.md`).
- **Expected Outcome**: Zero activation wait-time refunds; `< 90 seconds` time-to-first-animation for every buyer worldwide.
- **Risks**: Potential unauthorized ZIP sharing; mitigated by Gumroad buyer email records, frequent preset/feature updates (`Hover Phase 3/4`), and PPP pricing in emerging markets.
- **Date**: `2026-11-10`
- **Review Condition**: Re-evaluate only if piracy materially impacts sales or when automated Gumroad License Key API verification is added.

#### [2026-11-10] DEC-003: Lead Top-of-Funnel Creative with Centerline Handwriting & Hover Reactive Text, Close on Full 6-in-1 Value Stack
- **Decision**: Dedicate 55% of top-of-funnel Instagram Reels and Affiliate B-roll clips to **Any-Font Centerline Handwriting** and **Hover Reactive Proximity Text (macOS Dock Magnify)**, while positioning the Gumroad landing page around the complete **6-in-1 Suite + 100% Offline Whisper AI Subtitles**.
- **Reason**: Basic text fade/slide presets are visually commoditized on social media (*TextEvo 2* is free; *Mister Horse* has 1,000+ free presets). Centerline Handwriting on any font and Hover Reactive Dock Text are visually novel scroll-stoppers that generate curiosity clicks, while Offline AI Subtitles and Dynamic Boxes justify the $49–$69 price point at checkout.
- **Supporting Evidence**: `COMPETITOR_DATABASE.md` (`SRC-008` through `SRC-015`) and `PRODUCT_MASTER.md`.
- **Expected Outcome**: Higher Instagram Reel save/share rates and `>= 2.0%` outbound click-through rate to Gumroad.
- **Risks**: Viewers might think SANTYPE is *only* a handwriting or hover script if the Reel doesn't mention the full suite; mitigated by the 18–22s Reel payoff showing the full panel and native output.
- **Date**: `2026-11-10`
- **Review Condition**: Review after the first 10 published Reels (`campaigns/content_calendar.md`).

#### [2026-11-10] DEC-004: Set Affiliate Commission at 30% Base / 40% VIP Educator Tier
- **Decision**: Offer approved motion design affiliates **30% of net sale** (~$12.56 on Pro, ~$17.81 on Bundle) and **40% of net sale** for VIP Educators (15+ sales or dedicated YouTube tutorial), seeded via a 2-step no-strings-attached NFR Pro gift.
- **Reason**: Preserves a `55%–60%` net profit margin for SANTYPE on affiliate-driven sales while paying creators 2x–3x more per conversion than low-ticket preset packs.
- **Supporting Evidence**: `FINANCIAL_MODEL.md` (`unit_economics.py` channel analysis) and `AFFILIATE_SYSTEM.md`.
- **Expected Outcome**: 15+ active creator partners recruited in the first 30 days with $0 upfront ad spend.
- **Risks**: Cold affiliate DMs get ignored if pitched as a transactional promo; mitigated by the 2-step "Free NFR Tool Gift" script in `campaigns/affiliate_outreach.md`.
- **Date**: `2026-11-10`
- **Review Condition**: Review after the first 100 creator outreach messages.

## Prioritized Growth Task Board

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-plan`

---

### 1. Phase 1: Immediate Revenue Foundation (`P0` — Days 1 to 3)

| Task ID | Priority | Owner Skill | Task Description | Deliverable / File | Status |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `GROWTH-001` | `P0` | `founder-plan` | Build and verify the complete 16-skill SANTYPE Growth & Sales Intelligence System and `santype-business/` shared knowledge architecture. | `santype-business/*`, `.agents/skills/*`, Global Plugin | `COMPLETED` |
| `GROWTH-002` | `P0` | `founder-competitors` & `founder-cfo` | Complete verified competitor pricing audit (`aescripts`, `Mister Horse`, `Captioneer`) and Gumroad/Affiliate unit economics model. | `COMPETITOR_DATABASE.md`, `FINANCIAL_MODEL.md` | `COMPLETED` |
| `GROWTH-003` | `P0` | `gumroad-conversion-optimizer` | Publish Flagship Gumroad Product Listing with 3 Version Tiers (**$29 Standard / $49 Pro Offline AI / $69 Complete Dual-Host Bundle**), PPP (40% max), and `FOUNDER50` code ($10 off first 50). | Live Gumroad page from `campaigns/gumroad_listing_copy.md` | `NOT_STARTED` |
| `GROWTH-004` | `P0` | `sales-funnel-architect` | Export `SANTYPE_Native_Starter_Sample.aep` and publish the **$0+ Free Starter Lead Magnet** on Gumroad with the 3-email automated upgrade sequence (`UPGRADE10`). | Live $0+ Gumroad listing + 3-Email Workflow | `NOT_STARTED` |
| `GROWTH-005` | `P0` | `founder-ops` | Add 1-click `Install-Mac.command` alongside `Install-Windows.bat` and record a 60-second Windows/macOS installation walkthrough video. | Updated ZIPs + 60s Setup Video | `NOT_STARTED` |

---

### 2. Phase 2: Visual Proof & Creator Affiliate Ignition (`P1` — Days 4 to 14)

| Task ID | Priority | Owner Skill | Task Description | Deliverable / File | Status |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `GROWTH-006` | `P1` | `content-strategist` | Record and publish the 6 Gumroad Cover GIFs (`1280x720`, 60fps) and the first 4 Hero Reels (*Handwriting `WRITE`*, *Hover `HOVER`*, *Offline AI `OFFLINE`*, *Multi-Rule `TYPE`*). | 6 Cover GIFs + 4 Reels from `campaigns/content_calendar.md` | `NOT_STARTED` |
| `GROWTH-007` | `P1` | `affiliate-growth-manager` | Assemble `SANTYPE-Partner-Kit/` (NFR Bundle + 5 raw 60fps B-roll clips) and send 50 personalized 2-step NFR gift outreaches to AE/Premiere tutorial creators (EN + ID). | 10–15 Active 30% Gumroad Affiliates | `NOT_STARTED` |
| `GROWTH-008` | `P1` | `founder-launch` | Execute Launch Day Run Sheet across Instagram, YouTube (4-min full walkthrough), and `r/AfterEffects` (free native `.aep` showcase). | First 25 Founding Cohort Sales (`EXP-PRICE-01`) | `NOT_STARTED` |

---

### 3. Phase 3: Conversion Optimization & Ecosystem Scale (`P2` — Days 15 to 60)

| Task ID | Priority | Owner Skill | Task Description | Deliverable / File | Status |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `GROWTH-009` | `P2` | `customer-feedback-analyst` | Import Day-14 Gumroad CSV export via `tools/sales_metrics.py csv`, analyze tier split & buyer DMs, and optimize Gumroad FAQ and hooks. | Updated `SALES_PERFORMANCE.md` (`[ACTUAL]`) | `NOT_STARTED` |
| `GROWTH-010` | `P2` | `founder-pricing` | Transition from Founding Cohort #1 (`FOUNDER50`) to full `$29 / $49 / $69` pricing once the first 50 licenses sell out; evaluate RPV lift. | Updated `PRICING_STRATEGY.md` | `NOT_STARTED` |
| `GROWTH-011` | `P2` | `founder-board` & `founder-brand` | Ship Hover Reactive Text Phase 3/4 Preset Pack as a free value-add update to existing buyers and scope **SANSHAPE** pre-launch waitlist to the SANTYPE customer email list. | `BUSINESS_CONTEXT.md` & `DECISION_LOG.md` | `NOT_STARTED` |

_The panel is simulated buyers and the numbers are projections from your inputs. Confirm demand with real customers and costs with real quotes before you spend. Not financial, legal or tax advice._
