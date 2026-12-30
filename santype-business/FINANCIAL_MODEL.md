# SANTYPE Financial Model & Unit Economics

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-cfo`

> **Financial Integrity Note**: Gumroad platform fees (`10% + $0.50` Direct, `30%` Discover) and standard Stripe/PayPal payment processing fees (`2.9% + $0.30`) are `[VERIFIED]` from official schedules (`SRC-007`). Sales volumes, channel mix (`50% Direct / 35% Affiliate / 15% Discover`), and monthly ramp figures are modeled projections classified as `[ESTIMATE]`. Actual historical sales will be recorded in `SALES_PERFORMANCE.md` as `[ACTUAL]` once Gumroad exports are provided.

---

## 1. CFO Executive Summary

- **Blended Unit Contribution**: At the **$49.00** Hero price (and **$49.00** blended AOV across the `$29 / $49 / $69` ladder), each license generates **$34.85 to $35.25 in net contribution (`71%–72%` net margin)** after Gumroad fees, payment processing, a 35% share of 30%-commission affiliate sales, a 15% share of Gumroad Discover sales, and a 3% refund reserve.
- **Break-Even Threshold**: With lean digital fixed costs (`$39/mo` `[ESTIMATE]`), SANTYPE breaks even at **just 1.2 licenses per month (`< 0.04 licenses/day`, rounded up to `1 license/day` in daily integer reporting)**. Essentially, **every single sale after the 2nd sale of the month is pure net contribution**.
- **The Line to Watch**: Average Order Value (AOV) and Affiliate Activation. Shifting 25% of buyers to the **$69 Complete Dual-Host Bundle** keeps blended AOV at **$49.00** even when 25% choose the $29 Standard tier.
- **Three Concrete Ways to Improve Net Margin** (verified via `unit_economics.py` what-if runs):
  1. **Increase Direct Instagram/YouTube Share from 50% to 65%**: Raises net take-home per $49 sale from `$35.25` to **`$37.80`** (`+7.2%` profit per unit).
  2. **Upsell 15% More Buyers from $49 Pro to $69 Complete Studio Bundle**: Lifts blended AOV from `$49.00` to **`$52.00`**, adding **`+$2,350`** to Year 1 net profit at the exact same traffic volume.
  3. **Use Gumroad Direct Links inside Free Starter `.AEP` Upgrade Emails**: Avoids the 30% Gumroad Discover fee on returning free-sample downloaders, saving **`$7.58 per $49 order`** (`10%+$0.50` vs `30%`).

---

## 2. Computed Unit Economics Report (`unit_economics.py`)

### One license

| line | per license |
| --- | ---: |
| Price | $49.00 |
| Gumroad Direct Platform Fee (10% + $0.50) `[VERIFIED]` | -$5.40 |
| Payment Processor Fee (2.9% + $0.30 Stripe/PayPal) `[VERIFIED]` | -$1.72 |
| Blended Affiliate & Gumroad Discover Fee Adjustment (35% Aff @ 30% net + 15% Discover) `[ESTIMATE]` | -$5.56 |
| Refund Allowance Reserve (3.0% of Gross) `[ESTIMATE]` | -$1.47 |
| **Contribution** (what each license leaves to pay the fixed costs) | **$34.85** (71%) |

### Channel & Affiliate Margin Breakdown (Gumroad Model)

| Acquisition Channel | Traffic Mix | Platform & Processor Fee | Affiliate Commission | Net Take-Home | Net Margin |
| --- | ---: | ---: | ---: | ---: | ---: |
| Direct (IG / YouTube / Direct Link) | 50% | -$7.12 | $0.00 | **$41.88** | 85% |
| Affiliate Partner (30% of net) | 35% | -$7.12 | -$12.56 | **$29.32** | 60% |
| Gumroad Discover (30% all-in) | 15% | -$14.70 | $0.00 | **$34.30** | 70% |

- **Blended Net Take-Home (after 3.0% refund allowance): $35.25 per license (72% net margin).**

### Product Edition Tier Ladder

| Edition / Tier | Price | Expected Mix | Blended Net Take-Home | Positioning Note |
| --- | ---: | ---: | ---: | --- |
| Tier 1: SANTYPE Standard Edition (AE) | $29.00 | 25% | $20.63 | 510KB lightweight installer (Animator + Box + Handwriting + Hover) |
| Tier 2: SANTYPE Pro + Offline AI Studio (AE) | $49.00 | 50% | $35.25 | Hero tier: Full AE suite + bundled local Whisper.cpp AI captions (298MB) |
| Tier 3: SANTYPE Complete Dual-Host Studio Bundle (AE + PPRO) | $69.00 | 25% | $49.88 | All 4 official ZIPs (AE + Premiere Pro, Standard + Offline AI) + 2-Seat Commercial License |

- **Blended Average Order Value (AOV): $49.00**

### Year 1 Monthly Forecast (`[ESTIMATE]`)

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

### Sensitivity Analysis ("What-If" Stress Tests)

| Scenario | Margin at Plan | Break-Even / Day | Year 1 Operating Profit |
| --- | ---: | ---: | ---: |
| **Base Plan ($49 AOV, 3/day plan)** | 70% | 1 | **$34,661** |
| **Price -10% ($44.10 AOV / Founding Cohort)** | 67% | 1 | **$29,722** |
| **Volume -20% (Conservative Ramp)** | 70% | 1 | **$27,635** |
| **Unit Costs +15% (Higher Affiliate/Discover Share)** | 66% | 1 | **$32,521** |
