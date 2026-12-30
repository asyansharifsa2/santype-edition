# SANTYPE Sales Funnel & Gumroad Conversion Architecture

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `sales-funnel-architect`

---

## 1. End-to-End Funnel Architecture (Reducing Discovery-to-Purchase Friction)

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

## 2. Five Critical Friction Points Eliminated

| # | Funnel Friction Point | Why Buyers Drop Off | SANTYPE Solution Implemented |
| :--- | :--- | :--- | :--- |
| **1** | **The Mobile-to-Desktop Gap** | 80%+ of Instagram Reels are watched on mobile, but After Effects runs on desktop. Viewers think *"I'll check this on my PC later"* and forget. | **Two-Pronged Mobile Capture**: (1) Enable Apple Pay / Google Pay on Gumroad so mobile users can buy in 1 tap and receive the desktop download link in their email inbox; (2) Offer the **$0+ Free Starter `.aep`** so mobile scrollers enter their email in 5 seconds and open the link on their workstation. |
| **2** | **The 4-ZIP Confusion Trap** | Showing 4 raw files (`AE Standard`, `AE Offline AI`, `PPRO Standard`, `PPRO Offline AI`) without guidance confuses buyers at checkout. | Map the 4 ZIPs into **3 clean Gumroad Version Cards**: **Standard ($29)**, **Pro + Offline AI ($49 — Most Popular)**, and **Complete Dual-Host Bundle ($69 — Best Value)**. |
| **3** | **The "Zero Reviews on Day 1" Cold-Start Problem** | Buyers hesitate when a new Gumroad page has `0 ratings`. | Launch the **$0+ Free Native Starter Rig** alongside the paid product and seed NFR copies to 20 motion designers in week 1. Verified $0+ downloads and NFR reviews build immediate 5-star social proof and unlock **Gumroad Discover**. |
| **4** | **The Manual License Activation Bottleneck** | Requiring buyers to copy a hardware ID, DM it on Instagram, and wait hours for a `.lic` file causes instant buyer remorse and refund requests across global time zones. | Keep `SANTYPE EDITION v1.1.2`'s **direct-launch frictionless mode** (`<MainPath>./index.html</MainPath>`) active for Gumroad self-serve buyers so the extension works the second they install it. |
| **5** | **The Unsigned CEP `PlayerDebugMode` Wall** | If a buyer installs the folder manually without `PlayerDebugMode=1`, AE shows an unsigned extension error. | Bundle `Install-Windows.bat` (with `--enable-debug` / `Enable-Debug-Mode.bat`) and `Install-Mac.command` at the root of every ZIP + place a 45-second GIF install guide on the Gumroad Thank-You page. |

---

## 3. Retargeting & Email Recovery System (Zero Ad Spend Required)

1. **Gumroad Abandoned Cart & Free-Downloader Workflows**:
   - **Email #1 (Immediate after $0+ Starter Download)**: *"Your SANTYPE Native Starter `.aep` is inside (+ how to open the 60fps panel)"* — Delivers immediate value and proves 100% native AE output.
   - **Email #2 (48 Hours Later)**: *"How we turned a custom calligraphy font into a centerline write-on in 4 seconds (no Pen tool masks)"* — Embeds 60fps GIF of `#page-handwriting-anim` + link to **SANTYPE Pro**.
   - **Email #3 (96 Hours Later)**: *"Stop paying $15/mo for caption plugins: Run Whisper AI 100% offline in After Effects & Premiere Pro"* — Includes a time-sensitive `$10 Off` upgrade code (`UPGRADE10`).
2. **Instagram Broadcast Channel & Highlight Pin Funnel**:
   - Create 4 permanent Story Highlights on Instagram: `1. WATCH DEMO`, `2. FREE .AEP`, `3. HANDWRITING`, `4. INSTALL (60s)`.

---

## 4. Sales Execution Initiative Block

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
