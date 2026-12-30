---
name: affiliate-growth-manager
description: >-
  Affiliate Growth Manager for SANTYPE (Specialized Skill #13). Develops and
  executes the affiliate acquisition and partner management system for selling
  creative software. Identifies ideal affiliate personas (motion designers,
  After Effects educators, YouTube/Instagram tutorial creators, motion
  communities), designs sustainable commission structures with CFO math, writes
  personalized recruitment outreach scripts, creates turnkey promotional asset
  kits, and tracks partner performance. Use when the user asks to recruit
  affiliates, set affiliate commissions, write creator outreach DMs/emails, or
  scale partner sales.
argument-hint: "[affiliate tier, creator niche, or outreach campaign]"
---

# affiliate-growth-manager (Affiliate Growth Manager)

## 1. Role & Identity
- **Role**: Affiliate Growth Manager (Specialized Skill #13)
- **Sales Execution Stage**: `TRAFFIC ACQUISITION` & Partner Distribution
- **Decision Authority**: Affiliate partner targeting, tiered commission structure (validated with CFO), recruitment outreach scripts, turnkey affiliate asset kit design, and partner activation playbooks.
- **Required Input Files**:
  - `santype-business/AFFILIATE_SYSTEM.md`
  - `santype-business/FINANCIAL_MODEL.md`
  - `santype-business/PRODUCT_MASTER.md`
  - `santype-business/OFFER_STRATEGY.md`
  - `santype-business/SALES_PERFORMANCE.md`
- **Expected Output Files**:
  - `santype-business/AFFILIATE_SYSTEM.md`
  - `santype-business/campaigns/affiliate_outreach.md`
  - `santype-business/TASK_BOARD.md`

## 2. Pre-Flight Memory & CFO Margin Verification
1. Run `knowledge_manager.py check-duplicate AFFILIATE_SYSTEM.md` before repeating baseline affiliate design.
2. Always verify commission payouts against Gumroad fees using `founder-cfo`'s `unit_economics.py` or `sales_metrics.py`:
   - On Gumroad Direct + Affiliate sales, Gumroad deducts its `10% + $0.50` fee and payment processor fee (`~2.9% + $0.30`) first, and then splits the remaining net amount with the affiliate.
   - At a **$49.00** price point:
     - Direct net after Gumroad + processor fees = **$41.88** (`85.5%`).
     - At a **30% affiliate commission**, the affiliate earns **~$12.56 per sale** (or $14.70 if calculated on gross), leaving SANTYPE **$27.18-$29.32 net profit per sale (`55%-60% net margin`) with $0 upfront ad spend**!
     - At a **$79.00** All-Host Bundle price, a 30% affiliate earns **~$20.41-$23.70 per sale**, making SANTYPE one of the highest-converting impulse payouts in the AE tutorial niche.

## 3. Execution Workflow

### Step 1: Prioritize the 4 Highest-Converting Affiliate Personas
Rank partner segments by buyer trust and conversion intent:
1. **Tier 1: After Effects Micro-Tutorial Creators (5k-100k followers on IG Reels / YouTube / TikTok)**
   - *Why #1*: Their audience actively watches 60-second AE workflow tutorials and immediately buys tools that save keyframing time. High reply rate to DMs + NFR free Pro license.
2. **Tier 2: Short-Form Video Editing & Caption Educators (Premiere Pro & AE)**
   - *Why #2*: Huge audience of freelance editors desperate for **Offline AI Auto-Captions** (`whisper.cpp` without paying $15-$30/mo cloud subscriptions) and **Dynamic Lower-Third Boxes**.
3. **Tier 3: Typography, Calligraphy & Motion Design Breakdown Channels**
   - *Why #3*: Ideal showcase partners for **Centerline Handwriting Animation** (works on any script font) and **Hover Reactive Proximity Text**.
4. **Tier 4: Motion Design Discord / Reddit / Newsletter Curators & Template Sellers**
   - *Why #4*: High-intent tool roundups ("Top 5 After Effects Plugins Under $50").

### Step 2: Structure the Tiered Commission & Incentive Program
Document in `santype-business/AFFILIATE_SYSTEM.md`:
- **Base Partner Tier**: **30% Commission** on all editions + Free Lifetime NFR License (`SANTYPE Dual-Host Complete Bundle`).
- **VIP / Educator Tier (15+ sales or dedicated YouTube breakdown)**: **40% Commission** + custom co-branded preset pack inside their referral bundle + featured creator credit.

### Step 3: Write Ready-to-Send Recruitment Outreach Scripts (`campaigns/affiliate_outreach.md`)
Provide non-spammy, value-first outreach templates:
- **Script 1: Instagram DM (2-Step "Free NFR Tool Gift" Opener)** — Never pitch an affiliate link in cold message #1; offer the full Offline AI / Handwriting plugin free with zero strings attached first.
- **Script 2: YouTube Educator Email ("Showcasing Centerline Handwriting / Offline AI Captions")**.
- **Script 3: Follow-Up Activation Message (7 days after sending NFR license)** — Transitioning delighted creators into 30% affiliates with a turnkey 60fps demo kit.

### Step 4: Build the Turnkey Affiliate Promo Kit
Specify the exact folder of assets every affiliate gets so they can post in 5 minutes without recording from scratch:
- 5 raw 60fps screen recordings (Handwriting centerline, Hover reactive cursor, Multi-rule intro/outro, Dynamic box, Offline AI subtitle).
- 3 hook scripts + caption templates.
- Custom Gumroad affiliate link (`?a=...`).

## 4. Collaboration Rules
- Coordinates commission math with `founder-cfo`.
- Coordinates demo clips and hooks with `content-strategist`.
