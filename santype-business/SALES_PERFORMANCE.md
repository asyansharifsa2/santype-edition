# SANTYPE Sales Performance & Metrics Ledger

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `customer-feedback-analyst`

> **Strict Data Integrity Rule**: Never fabricate missing metrics. Metrics requiring live Gumroad or Instagram analytics are explicitly marked `AWAITING_DATA_INPUT` until a Gumroad CSV or screenshot is supplied. Modeled benchmarks from `tools/sales_metrics.py` are marked `[ESTIMATE]`.

---

## 1. Measurement Framework & Current Baseline vs Target

### Pillar A: Acquisition Metrics
| Metric | Current Actual (`[ACTUAL]`) | Month 1 Target (`[ESTIMATE]`) | Month 3 Target (`[ESTIMATE]`) | Data Source / Integration Method |
| :--- | :---: | :---: | :---: | :--- |
| **Instagram / Shorts Reach** | `AWAITING_DATA_INPUT` | `25,000` views | `100,000` views | Manual input from IG Professional Dashboard |
| **Outbound Link Click-Through Rate (CTR)** | `AWAITING_DATA_INPUT` | `2.0%` | `2.5%` | Gumroad Analytics / Link-in-Bio counter |
| **Gumroad Product Page Visits (Paid Listing)** | `AWAITING_DATA_INPUT` | `800` unique views | `2,700` unique views | Gumroad Analytics tab (`Traffic`) |
| **Free Starter `.AEP` Downloads ($0+ Lead Magnet)** | `AWAITING_DATA_INPUT` | `150` downloads | `500` downloads | Gumroad Sales CSV export |
| **Affiliate Referral Traffic Share** | `AWAITING_DATA_INPUT` | `25%` of visits | `35%` of visits | Gumroad Affiliates tab |

### Pillar B: Conversion Metrics
| Metric | Current Actual (`[ACTUAL]`) | Month 1 Target (`[ESTIMATE]`) | Month 3 Target (`[ESTIMATE]`) | Data Source / Integration Method |
| :--- | :--- | :--- | :--- | :--- |
| **Product Page-to-Checkout Rate** | `AWAITING_DATA_INPUT` | `5.5%` | `6.5%` | Gumroad Analytics |
| **Checkout Completion Rate** | `AWAITING_DATA_INPUT` | `55.0%` | `60.0%` | Gumroad Analytics |
| **Overall Product Page Conversion Rate** | `AWAITING_DATA_INPUT` | `3.0%` (`24` sales / `800` views) | `3.3%` (`90` sales / `2,700` views) | `Purchases / Unique Views` |
| **Free-to-Paid Sample Upgrade Rate** | `AWAITING_DATA_INPUT` | `8.0%` | `10.0%` | `UPGRADE10` discount code tracking |
| **Affiliate Traffic Conversion Rate** | `AWAITING_DATA_INPUT` | `4.5%` | `5.0%` | Gumroad Affiliates tab |

### Pillar C: Revenue Metrics
| Metric | Current Actual (`[ACTUAL]`) | Month 1 Target (`[ESTIMATE]`) | Month 6 Run-Rate (`[ESTIMATE]`) | Year 1 Total (`[ESTIMATE]`) |
| :--- | :---: | :---: | :---: | :---: |
| **Completed Paid Licenses** | `AWAITING_DATA_INPUT` | `24` licenses (`0.8/day`) | `84` licenses/mo (`2.8/day`) | `858` licenses |
| **Average Order Value (AOV)** | `AWAITING_DATA_INPUT` | `$40.25` *(Founding Cohort)* | `$49.00` *(Blended Regular)* | `$49.00` |
| **Gross Revenue** | `AWAITING_DATA_INPUT` | `$1,176.00` *(at $49 base)* | `$4,116.00 / mo` | `$42,042.00` |
| **Gumroad + Processor Fees** | `AWAITING_DATA_INPUT` | `-$170.88` | `-$598.08 / mo` | `-$6,108.70` |
| **Affiliate Commissions + Discover** | `AWAITING_DATA_INPUT` | `-$133.44` | `-$467.04 / mo` | `-$4,770.48` |
| **Refund Allowance (target `< 3.0%`)** | `AWAITING_DATA_INPUT` | `-$35.28` | `-$123.48 / mo` | `-$1,261.26` |
| **Net Operating Profit (After Fixed Costs)** | `AWAITING_DATA_INPUT` | **`$797.40`** | **`$2,888.40 / mo`** | **`$29,433.56`** |

### Pillar D: Growth Metrics
| Metric | Current Actual (`[ACTUAL]`) | Target Benchmark (`[ESTIMATE]`) | How to Calculate |
| :--- | :---: | :---: | :--- |
| **Effective CAC (Blended across Organic + Affiliate)** | `AWAITING_DATA_INPUT` | **`$4.40 / buyer`** (`$0` on organic, `$12.56` on affiliate sales) | `(Ad Spend + Affiliate Payouts) / Total Buyers` |
| **Active Referring Affiliates** | `AWAITING_DATA_INPUT` | `10` in Month 1 -> `35` in Month 6 | Gumroad Affiliates dashboard |
| **Net Margin %** | `AWAITING_DATA_INPUT` | **`>= 68.0%`** blended net margin | `Net Operating Profit / Gross Revenue` |

---

## 2. How to Import Real Gumroad Data Into This System

Whenever you export your sales CSV from Gumroad (`Sales -> Export CSV`), run:
```powershell
python "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business/tools/sales_metrics.py" csv "path/to/gumroad_sales.csv"
```
Then invoke `customer-feedback-analyst` to update the `Current Actual ([ACTUAL])` column above and log any buyer objections or refund reasons.
