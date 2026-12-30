# SANTYPE Pricing & Tier Strategy

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-pricing`

---

## 1. Strategic Pricing Triangulation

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

## 2. Recommended 3-Tier Good / Better / Best Product Ladder (Gumroad Variants)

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

## 3. Why This 3-Tier Architecture Maximizes Revenue

1. **Solves the 510 KB vs 298 MB Packaging Split Naturally**:
   - You already built both `STANDARD` (510 KB) and `OFFLINE-AI` (298 MB) editions for AE and Premiere Pro (`DISTRIBUTION.md`). Turning those exact 4 ZIPs into a Good ($29) / Better ($49) / Best ($69) value ladder turns an engineering build artifact into a **$20–$40 upsell engine**!
2. **Undercuts Subscription Competitors by 75%+ in Year 1**:
   - At **$49.00** (Pro) or **$69.00** (Complete Dual-Host Bundle), a buyer pays **once** what they would pay for just **2.5 to 3.5 months** of *Mister Horse* ($19.90/mo) or *Captioneer* ($15/mo), and less than half of *Captioneer*'s $150 lifetime license.
3. **High Affiliate Payouts Attract Top Creators**:
   - At $49–$69, a 30% affiliate earns **~$12.56 to $17.81 per sale**, which is 2x–3x higher than typical $15–$20 preset packs, motivating AE YouTubers and Instagram creators to promote SANTYPE.

---

## 4. Global Purchasing Power Parity (PPP) & Discount Policy

1. **Gumroad Purchasing Power Parity (PPP)**:
   - Enable Gumroad's built-in PPP toggle capped at **40% maximum discount** for Tier-2/3 developing economies (Southeast Asia/Indonesia, India, Brazil, LATAM, Eastern Europe, MENA).
   - *Why*: Motion design communities in Indonesia, India, and Brazil are massive on Instagram, and SANTYPE already features native **Bilingual English + Bahasa Indonesia UI (`[VERIFIED]`)**! A 40% PPP price (~$29 Pro / ~$17 Standard) converts local motion designers instead of losing them to piracy, while keeping full $49 / $69 pricing in US/UK/EU/AU/CA.
2. **Launch Cohort Discount (No Fake Evergreen Sales)**:
   - Use a real, quantity-capped **Founding Cohort #1 (First 50 Licenses: $10 Off Pro & Complete Bundle)** via a Gumroad discount code `FOUNDER50` (limited to 50 uses in Gumroad settings). Once 50 uses are claimed, the code automatically expires.

---

## 5. Price Validation & Experiment Plan

- **Experiment `EXP-PRICE-01`**: Compare conversion rate and revenue per 1,000 Gumroad page views between Founding Price ($39 Pro / $59 Bundle) on Cohort #1 (first 50 buyers) and Full Price ($49 Pro / $69 Bundle) on Cohort #2.
- **Success Metric**: Revenue per 1,000 Gumroad visitors (`RPV`).
