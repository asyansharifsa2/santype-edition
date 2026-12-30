# SANTYPE Business Context & Strategic Architecture

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-board`

---

## 1. Brand & Multi-Product Ecosystem Architecture

- **Umbrella Brand**: **SANTYPE** (Creative Digital Product Brand) `[VERIFIED]`
- **Multi-Product Vision**:
  1. **SANTYPE** — Typography, kinetic text animation, dynamic boxes, offline AI subtitles, centerline handwriting, and proximity hover reactive text for Adobe After Effects and Premiere Pro (`v1.1.2` production-ready prototype & 4 official distribution ZIPs) `[VERIFIED]`.
  2. **SANSHAPE** *(Future Product Line)* — Procedural shape layer rigging, vector morphing, geometric repeaters, and path animation tools for After Effects `[HYPOTHESIS]`.
  3. **Future Creative Software & Plugins** — Modular workflow accelerators built on the shared CEP/UXP + `TACore` mathematical engine `[HYPOTHESIS]`.

> **Architectural Rule**: No business system, brand guideline, funnel, or affiliate relationship in `santype-business/` is restricted to a single script. Every customer email, affiliate partner, and preset buyer acquired through **SANTYPE EDITION** forms the distribution backbone for **SANSHAPE** and future releases.

---

## 2. Initial Go-To-Market & Sales Infrastructure

| Dimension | Current State | Classification | Evidence / Source |
| :--- | :--- | :--- | :--- |
| **Product Readiness** | **SANTYPE EDITION v1.1.2** built, 42/42 regression tests passing, 0 ES3 violations, 4 official ZIPs packaged & SHA-256 verified | `[VERIFIED]` | `SANTYPE-RC2/.santype/DISTRIBUTION.md` |
| **Primary Sales Platform** | **Gumroad** (Global Merchant of Record, handles VAT/GST worldwide; 10%+$0.50 Direct fee, 30% Discover fee) | `[VERIFIED]` | User brief & Gumroad fee schedule (`SRC-007`) |
| **Early Acquisition Channel 1** | **Affiliate Marketing** (Motion designers, AE educators, YouTube/IG tutorial creators) | `[VERIFIED]` | User brief (`AFFILIATE_SYSTEM.md`) |
| **Early Acquisition Channel 2** | **Instagram** (Visual reels, 60fps panel previews, before/after keyframe comparisons; 1:1 logos ready in `assets/logo/`) | `[VERIFIED]` | User brief & `SANTYPE-RC2/assets/logo/` |
| **Secondary Channels** | YouTube search tutorials, TikTok/Shorts, Gumroad Discover (via $0+ Free Starter Rig), motion communities | `[ESTIMATE]` | `MARKETING_STRATEGY.md` |
| **Live Storefront URL & Historical Sales** | Gumroad listing URL and historical sales/pricing not yet connected in workspace | `AWAITING_USER_INPUT` | `SALES_PERFORMANCE.md` |

---

## 3. Initial Business Onboarding Audit (What Exists vs What Is Missing)

### A. Verified Existing Assets (`[VERIFIED]`)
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

### B. Missing Business Information (Requires Founder Confirmation)
1. **Gumroad Account & Live Product URL**: Whether a Gumroad listing is already published or in draft, and the exact handle/URL.
2. **Instagram Handle & Existing Audience Baseline**: Current `@handle`, follower count, and whether any teaser reels have been posted yet.
3. **Final Price Point Confirmation**: Confirmation of our recommended 3-tier ladder (**$29 Standard / $49 Pro Offline AI / $69 Complete Dual-Host Bundle** with a **$19 / $39 / $59 Founding Cohort** launch offer).
4. **macOS `.command` Installer Script**: Currently `Install-Windows.bat` automates Windows installation, while macOS users follow manual copy + `defaults write` terminal commands in `README.md`. Adding a 1-click `Install-Mac.command` will eliminate macOS buyer friction.
5. **Licensing Mode for Launch**: Confirming that keeping `v1.1.2` frictionless (no manual HWID request-code roundtrip via DM) is the desired policy for self-serve global Gumroad sales.
