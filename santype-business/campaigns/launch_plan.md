# SANTYPE Product Launch Plan & Run Sheet (`founder-launch`)

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-launch`

---

## 1. Pre-Launch Real-World Validation Gate (`EXP-LAUNCH-01`)

Before spending a single dollar on paid promotion, run the **Founding Cohort #1 + Free Native `.AEP` Validation Gate**:
- **Setup**:
  1. Publish the **$0+ SANTYPE Native Starter Rig (`.aep`)** on Gumroad.
  2. Publish the **SANTYPE EDITION v1.1.2** Flagship Listing ($29 Standard / $49 Pro / $69 Complete Studio Bundle) with discount code **`FOUNDER50`** ($10 Off Pro & Bundle for the first 50 buyers).
- **Success Benchmark (First 14 Days of Organic Reels + Affiliate Seeding)**:
  - `>= 100` downloads of the Free Starter `.aep` (validates hook curiosity & builds Gumroad Discover rating velocity).
  - `>= 15` paid licenses sold (`>= 3.0%` paid page conversion rate).
  - `< 5%` installation support ticket rate.

---

## 2. Launch Countdown Checklist (Critical Path Marked)

### Phase 1: Packaging & Storefront Setup (Days 1–2)
- [x] **[COMPLETED]** Build and verify all 4 official distribution ZIPs (`SANTYPE-EDITION-STANDARD.zip`, `SANTYPE-EDITION-OFFLINE-AI.zip`, `SANTYPE-PREMIERE-PRO-STANDARD.zip`, `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip`) with SHA-256 integrity (`DISTRIBUTION.md`).
- [ ] **[CRITICAL PATH]** Create `Install-Mac.command` (1-click macOS CEP copy + `defaults write com.adobe.CSXS.11/12 PlayerDebugMode 1`) and include alongside `Install-Windows.bat` so macOS buyers have parity with Windows buyers.
- [ ] **[CRITICAL PATH]** Export `SANTYPE_Native_Starter_Sample.aep` (containing 1 Multi-Rule Intro/Outro layer, 1 Dynamic Box, 1 Centerline Handwriting layer, and 1 Hover Reactive Text layer) for the $0+ Lead Magnet listing.
- [ ] **[CRITICAL PATH]** Publish both Gumroad listings using the exact copy in `campaigns/gumroad_listing_copy.md`, configure the 3 Version variants ($29 / $49 / $69), enable PPP (40% max), and create discount code `FOUNDER50` (limit: 50).

### Phase 2: Visual Proof & Affiliate Seeding (Days 3–5)
- [ ] **[CRITICAL PATH]** Record the 6 Gumroad Cover GIFs (`1280x720`, 60fps, Dark Graphite `#101112` background) and the 4 Hero Reels from `campaigns/content_calendar.md`.
- [ ] Set up Instagram profile (`@santype`) using `SANTYPE-RC2/assets/logo/santype-logo-simple-primary.png` (`1080x1080`) and a clean bio pointing to Gumroad.
- [ ] Assemble the `SANTYPE-Partner-Kit/` folder (NFR ZIPs + 5 unwatermarked 60fps B-roll clips) and send Step-1 "Free Pro Gift" DMs to the first 25 After Effects tutorial creators (`campaigns/affiliate_outreach.md`).

### Phase 3: Launch Day Run Sheet (Day 6 — Go Live)
- **09:00**: Run a live $1 test purchase on Gumroad to verify instant ZIP download links, email receipt formatting, and `FOUNDER50` code application.
- **10:00**: Publish **Reel #1 (*Any-Font Centerline Handwriting*)** and pin it to the top of the Instagram profile.
- **11:00**: Publish the 4-minute **YouTube Launch Walkthrough** and embed it on the Gumroad product page.
- **14:00**: Post the technical showcase + Free Native `.AEP` sample in `r/AfterEffects` and motion design Discord communities.
- **19:00**: Send personal launch ping to all creators who claimed the NFR copy during Days 3–5 with their activated 30% Gumroad affiliate link.

---

## 3. First 30-Day Review Cadence (Days 7, 14, and 30)

| Review Milestone | Metrics to Inspect (`SALES_PERFORMANCE.md`) | Diagnostic Trigger & Assigned Skill |
| :--- | :--- | :--- |
| **Day 7 Review** | Gumroad Views, CTR from Reels, Free `.aep` downloads, First Paid Sales, Install Support DMs | If CTR `< 1.5%` -> `content-strategist` tests new 3-second visual hooks. If macOS install questions arise -> `founder-ops` updates Quickstart GIF. |
| **Day 14 Review** | Paid Conversion Rate (`Purchases / Views`), Tier Mix (`$29` vs `$49` vs `$69`), Active Affiliates | If Conversion `< 2.5%` -> `gumroad-conversion-optimizer` updates Slide 1 GIF & FAQ. If `$29` share `> 50%` -> `founder-offer` strengthens `$49` Pro bonus stack. |
| **Day 30 Review** | Net Revenue vs `FINANCIAL_MODEL.md` Month 1 ramp, Affiliate share of sales, Refund rate | `founder-cfo` & `founder-plan` update `FINANCIAL_MODEL.md` with `[ACTUAL]` Month 1 data and unlock Phase 2 expansion. |
