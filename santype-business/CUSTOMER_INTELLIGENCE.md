# SANTYPE Customer Intelligence & Segment Prioritization

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-consumer`

> **Strict Evidence Notice**: Buyer segments below are evaluated using verified market pricing (`COMPETITOR_DATABASE.md`) and verified product capabilities (`PRODUCT_MASTER.md`). Simulated buyer panel data (`research/panel/results.md`) is classified as `[SIMULATED PANEL - HYPOTHESIS]` and must **NEVER** be presented as real customer reviews or testimonials.

---

## 1. Evaluation & Ranking of the 7 Candidate Customer Segments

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

### Why Segments #6 and #7 Are De-Prioritized at Launch:
1. **Solo Content Creators (#6)** increasingly use mobile/web apps (CapCut, Canva) rather than desktop Adobe After Effects, have lower willingness to pay ($10–$19 ceiling), and generate disproportionate support tickets around CEP installation (`PlayerDebugMode`).
2. **Large Enterprise Studios (#7)** have strict IT policies requiring EV/commercial code-signed `.zxp` packages and multi-week procurement.
3. **Freelance Motion Designers (#1), After Effects Hybrid Editors (#2), and Boutique Agencies (#3)** live inside After Effects and Premiere Pro daily, bill clients $40–$150+/hr (so saving 2 hours pays for a $49 plugin immediately), hang out on Instagram Reels and YouTube tutorials, and buy tools on Gumroad with a personal or studio card in 30 seconds.

---

## 2. Core Buyer Personas (`[HYPOTHESIS - GROUNDED IN WORKFLOW ANALYSIS]`)

### Persona 1: "Deadline Dan" — Freelance Motion Designer & AE Generalist (40% of Target Market)
- **Tools**: After Effects 2024/2025 (80%), Premiere Pro (20%), Illustrator.
- **Core Bleeding-Neck Pain**: Wastes 45–90 minutes per project setting up multi-word text animators, fixing broken `sourceRectAtTime` boxes when clients change copy, or manually tracing cursive fonts with Pen tool masks for write-on titles.
- **Primary Buying Trigger**: Seeing the **True Centerline Handwriting** and **Multi-Rule Chip Selector** with **60fps panel preview** in a 15-second Instagram Reel, plus knowing the `.aep` uses **100% native AE output** so agency clients can open his files without installing any plugin.
- **Target Edition**: *SANTYPE Pro Offline AI ($49)* or *Complete Dual-Host Bundle ($69)*.

### Persona 2: "Retainer Maya" — Hybrid Short-Form & Commercial Editor (30% of Target Market)
- **Tools**: Premiere Pro (60%) + After Effects (40%) for hero hooks and kinetic captions.
- **Core Bleeding-Neck Pain**: Paying $15–$20/mo for cloud subtitle plugins or spending hours syncing SRTs and animating lower-third boxes across 20 client reels a week.
- **Primary Buying Trigger**: **100% Offline Whisper AI Speech-to-Text** + **One-Click Animated Captions & Dynamic Boxes** working in **both After Effects and Premiere Pro** for a one-time payment instead of a monthly subscription.
- **Target Edition**: *SANTYPE Complete Dual-Host Bundle ($69)*.

### Persona 3: "Studio Lead Leo" — Boutique Motion Studio / Agency Lead (15% of Target Market)
- **Tools**: 3 to 8 seats of After Effects & Premiere Pro across freelance contractors.
- **Core Bleeding-Neck Pain**: Inconsistent typography easing across junior animators and "Missing Plugin" popups when contractors hand off `.aep` files.
- **Primary Buying Trigger**: **JSON Preset Import/Export** (standardizing studio typography styles) + **100% Native AE Expressions** + Commercial Studio Bundle pricing.
- **Target Edition**: *SANTYPE Complete Studio Bundle ($69 / Team License)*.

---

## 3. Top 6 Purchasing Objections & Exact Evidence-Based Answers

| # | Buyer Objection | Root Cause | Verified SANTYPE Counter-Evidence (`PRODUCT_MASTER.md`) |
| :--- | :--- | :--- | :--- |
| 1 | *"I already have TextEvo 2 (free) for basic text delay."* | Commodity perception if pitched only as a basic text delay script. | Lead with what TextEvo 2 **cannot** do: **60fps in-panel live canvas preview**, **Any-Font Centerline Handwriting**, **Hover Reactive Proximity Text**, **Auto-Sizing Dynamic Boxes**, and **100% Offline Whisper AI Subtitles**. |
| 2 | *"If I send my `.aep` to a client or render farm, will it break without SANTYPE?"* | Fear of proprietary plugin lock-in during client handoff. | **100% Native After Effects Output (`[VERIFIED]`)**: SANTYPE compiles standard `Text Animator`, `Expression Selector`, `Shape Layer`, and `Trim Paths`. Any machine can open and render the `.aep` without SANTYPE installed. |
| 3 | *"Does the Handwriting tool really work on my custom font, or only 10 built-in fonts?"* | Skepticism from burned buyers of template font packs (`Write-On Typefaces`). | **Font-Agnostic Zhang-Suen Centerline Engine (`[VERIFIED]`)**: Rasterizes or vector-extracts *any* installed font, prunes spurs, chains cursive loops, defers `i/j` dots, and builds smooth Bezier Trim Paths automatically. |
| 4 | *"Unsigned CEP extensions are a headache to install (`PlayerDebugMode`)."* | Technical onboarding friction on Windows & macOS. | Includes 1-click `Install-Windows.bat` (atomic staging & backup) and `Enable-Debug-Mode.bat` (`CSXS.9`–`CSXS.24`) + copy-paste macOS command + 60-second setup video. |
| 5 | *"Will live previewing animations slow down my heavy After Effects comp?"* | Fear of ExtendScript lag and Undo history clutter. | **Zero-Footprint HTML5 `<canvas>` Preview (`[VERIFIED]`)**: All preview scrubbing happens at 60fps inside the panel's Chromium engine (`TACore`). After Effects is untouched until you click **Apply**. |
| 6 | *"Is there a sample `.aep` I can inspect before buying?"* | Zero reviews on a brand-new Gumroad listing. | Provide a **Free ($0+) SANTYPE Native Starter Rig (`.aep`)** on Gumroad so skeptical buyers can inspect the clean native expressions and test 3 live rigs in AE before upgrading. |

---

## 4. Customer Feedback & Validation Ledger

### Table A: Verified Customer & Beta Evidence (`[VERIFIED CUSTOMER FEEDBACK]`)
| Date | Source | Segment | Feedback / Observation | Action Taken |
| :--- | :--- | :--- | :--- | :--- |
| `2026-11-10` | Internal QA / Pre-Launch Audit | Engineering & Creator Workflow | Manual HWID request-code exchange (`SantypeLicenseAdmin`) adds wait time for global buyers; `v1.1.2` ships with direct `index.html` launch for zero-friction onboarding. | Keep `v1.1.2` instant-use enabled for Gumroad launch (`DEC-002`). |
| *Pending* | Gumroad / Instagram DMs | Post-Launch Buyers | `AWAITING_DATA_INPUT` — Log real buyer reviews, DMs, and support requests here via `customer-feedback-analyst`. | — |

### Table B: Simulated Buyer Panel Findings (`[SIMULATED PANEL - HYPOTHESIS]`)
*(Populated automatically via `skills/founder-consumer/panel.py` — see `research/panel/results.md`)*
