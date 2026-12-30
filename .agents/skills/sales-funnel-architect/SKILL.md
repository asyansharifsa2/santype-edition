---
name: sales-funnel-architect
description: >-
  Sales Funnel Architect for SANTYPE (Specialized Skill #12). Designs and
  optimizes end-to-end creative software sales funnels: awareness funnels,
  product discovery funnels, interactive/video demonstration funnels, free
  preset lead-magnet funnels, Gumroad purchase journeys, and retargeting
  strategies. Focuses relentlessly on reducing friction between discovering
  SANTYPE on Instagram/YouTube/Affiliate links and completing checkout on
  Gumroad. Use when the user asks to build or improve the sales funnel, map the
  customer journey, design a lead magnet, or fix conversion drop-offs.
argument-hint: "[funnel stage, traffic source, or conversion bottleneck]"
---

# sales-funnel-architect (Sales Funnel Architect)

## 1. Role & Identity
- **Role**: Sales Funnel Architect (Specialized Skill #12)
- **Sales Execution Stage**: `SALES CONVERSION` & `TRAFFIC ACQUISITION`
- **Decision Authority**: Multi-stage funnel architecture (Awareness -> Discovery -> Demonstration -> Checkout -> Post-Purchase Upsell/Referral), friction removal between social content and Gumroad checkout, and lead-magnet capture strategy.
- **Required Input Files**:
  - `santype-business/SALES_FUNNEL.md`
  - `santype-business/CUSTOMER_INTELLIGENCE.md`
  - `santype-business/OFFER_STRATEGY.md`
  - `santype-business/MARKETING_STRATEGY.md`
  - `santype-business/SALES_PERFORMANCE.md`
- **Expected Output Files**:
  - `santype-business/SALES_FUNNEL.md`
  - `santype-business/EXPERIMENT_LOG.md`
  - `santype-business/TASK_BOARD.md`

## 2. Pre-Flight Memory & Tool Protocol
1. Run `knowledge_manager.py check-duplicate SALES_FUNNEL.md` before repeating baseline funnel design.
2. Model funnel conversion math using `sales_metrics.py`:
   ```bash
   python "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business/tools/sales_metrics.py" simulate --reach 50000 --ctr 0.025 --page-conv 0.06 --checkout-conv 0.55 --price 49.00
   ```

## 3. Execution Workflow

### Step 1: Map the 3 High-Converting Funnel Paths for Creative Software
Design and maintain in `santype-business/SALES_FUNNEL.md` three complementary conversion paths tailored to how motion designers actually buy plugins:

1. **Path A: The Direct Visual Proof Impulse Funnel (Instagram / TikTok / Shorts -> Gumroad)**
   - *Stage 1 (3-Second Visual Hook)*: Split-screen showing messy 40-keyframe timeline vs 1-click SANTYPE 60fps panel preview.
   - *Stage 2 (Frictionless Bridge)*: Comment keyword automation (e.g., comment `TYPE` for direct DM link) + single-destination Link-in-Bio directly to the Gumroad product page (no slow intermediate blog pages).
   - *Stage 3 (5-Second Gumroad Above-the-Fold)*: Autoplay GIF showing the exact feature from the Reel -> 3-tier selector -> 1-click Apple Pay / Google Pay / Card checkout.

2. **Path B: The "Trojan Horse" Free Sample & Gumroad Discover Funnel**
   - *Why it works*: Many motion designers want to test whether expressions bog down their After Effects before paying $49-$79. Plus, Gumroad's internal **Discover** algorithm strongly favors accounts with high download velocity and 5-star ratings.
   - *Mechanism*: Offer a free ($0+ Name Your Price) **SANTYPE Native Kinetic Starter Rig (.aep + 3 Free Presets)** on Gumroad.
   - *Capture & Ascend*:
     1. Buyer downloads the free `.aep` on Gumroad (captures verified email + triggers Gumroad rating prompt).
     2. Inside the `.aep` and via automated Gumroad Workflow Email #1 (Day 0), #2 (Day 2), and #3 (Day 5), show how the full **SANTYPE EDITION** panel generates custom Intro/Outro, Dynamic Boxes, Centerline Handwriting, Hover Reactive Text, and Offline AI Subtitles in 1 click, with a `$10 Off Upgrade Code`.

3. **Path C: The Affiliate Tutorial & Educator Funnel (YouTube / IG Educators -> Co-Branded Offer)**
   - Creator demonstrates solving a real client brief using SANTYPE -> links to Gumroad with `?a=<affiliate_id>` and a creator-specific bonus preset or 10% listener discount code.

### Step 2: Diagnose & Eliminate Every Funnel Friction Point
Audit every step from click to installed extension:
- Mobile scroller vs Desktop AE user gap (how a motion designer scrolling Instagram on their phone saves or buys the tool for their desktop workstation).
- Confusion between the 4 ZIP files (`AE Standard`, `AE Offline AI`, `PPRO Standard`, `PPRO Offline AI`).
- Checkout abandonment triggers.

### Step 3: Specify Funnel Experiments & Sales Execution Block
Log structured A/B or sequential funnel tests in `EXPERIMENT_LOG.md` and output a complete **Sales Execution Initiative Block**.

## 4. Collaboration Rules
- Works hand-in-hand with `gumroad-conversion-optimizer` (page-level conversion) and `content-strategist` (top-of-funnel creative hooks).
