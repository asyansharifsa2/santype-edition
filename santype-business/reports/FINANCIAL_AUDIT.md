# SANTYPE Financial & Unit Economics Audit (Phase 8)

**Audit Date**: `2026-11-10`  
**Auditor**: Chief Financial Officer & SaaS/Digital Product Financial Analyst  
**Focus**: Fee Schedules, Contribution Margins, 3 Sales Scenarios, Cash Flow & Financial Risks

---

## 1. Verified Platform Fee Schedules & Channel Unit Economics

### Gumroad Fee Structure (`SRC-007` & `founder-cfo/unit_economics.py`):
1. **Direct Sales (Traffic brought by SANTYPE/Instagram/YouTube)**:
   - Gumroad Platform Cut: `10% + $0.50`
   - Payment Processor (Stripe/PayPal): `~2.9% + $0.30`
   - Total Effective Fee on \$49 Sale: **\$7.12 (14.5%)**
   - **Net Payout to SANTYPE**: **\$41.88 (85.5% margin)**
2. **Affiliate Sales (Creator traffic via Gumroad affiliate link at 30% commission)**:
   - Platform & Processing Fee: **\$7.12**
   - Affiliate Commission (30% on remaining net): **\$12.56**
   - **Net Payout to SANTYPE**: **\$29.32 (59.8% margin)**
3. **Gumroad Discover Sales (Organic marketplace discovery)**:
   - Gumroad Flat Marketplace Fee: `30% flat` (all-in including processing)
   - Total Fee on \$49 Sale: **\$14.70 (30.0%)**
   - **Net Payout to SANTYPE**: **\$34.30 (70.0% margin)**

---

## 2. 12-Month Financial Projections Across Three Scenarios

### Fixed Monthly Operating Costs (`$39.00/month`):
- Custom Domain & Link-in-Bio / Email Tooling: \$29.00/mo
- Cloud Backup & Secure Storage: \$10.00/mo
- Software development & licensing infrastructure: \$0.00 (Offline local runtime, zero cloud database bills).
- **Startup Capital Required**: **\$350.00** (Domain, graphic assets, pre-launch seeding).

---

### Scenario A: Conservative (Slow Organic Traction)
- Traffic: 1,500 monthly pageviews.
- Conversion Rate: 1.0% (15 sales/month = ~0.5 units/day).
- Blended AOV: \$42.00 (Higher share of \$29 Standard tier).
- Blended Net Margin: 72% (\$30.24 net per sale).
- Monthly Net Revenue: **\$453.60**
- Monthly Fixed Costs: **-\$39.00**
- **Monthly Net Profit**: **\$414.60**
- **Annual Net Profit (Year 1)**: **\$4,975.20**

---

### Scenario B: Base Case (Planned 3-Channel Strategy — IG + Affiliates + Discover)
- Traffic: 5,000 monthly pageviews ramped across Month 1–12.
- Conversion Rate: 1.8% (~90 sales/month = ~3 units/day by Month 7).
- Blended AOV: **\$49.00** (\$35.25 net per unit after 3% refund reserve).
- Channel Mix: 50% Direct, 35% Affiliate, 15% Discover.
- **Year 1 Gross Sales Volume**: **1,008 Units**
- **Year 1 Gross Revenue**: **\$49,392.00**
- Platform Fees & Processor: -\$7,177.00
- Affiliate Commissions Paid: -\$4,431.00
- Refund Reserve (3%): -\$1,482.00
- Fixed Operating Costs: -\$468.00
- Startup Capital Amortization: -\$350.00
- **Year 1 Operating Net Profit**: **\$34,661.00**
- **Break-Even Point**: **1 sale per day** (Payback achieved in **Month 1**).

---

### Scenario C: Optimistic (Viral Educational Content & Top-Tier Affiliate Seeding)
- Traffic: 15,000+ monthly pageviews (driven by viral handwriting reels and 3 major AE YouTube educators).
- Conversion Rate: 2.5% (375 sales/month = ~12.5 units/day).
- Blended AOV: **\$54.00** (High uptake of \$69 Dual-Host & Studio bundles).
- **Year 1 Gross Revenue**: **\$243,000.00**
- **Year 1 Operating Net Profit**: **\$158,000.00+**

---

## 3. Financial Risk Analysis & Sensitivity Matrix

| Risk Factor | Probability | Impact | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **Excessive Discover Dependency** | Medium | Medium | If Discover share grows from 15% to 50%, net margin drops from 72% to 64%. Still highly profitable, but prioritize direct link traffic via Link-in-Bio to keep 85% margin. |
| **High Refund Requests** | Low | High | CEP installation confusion (`PlayerDebugMode`) could trigger refunds. Mitigated by `Install-Windows.bat` 1-click installer and step-by-step video setup guide. |
| **Affiliate Over-Commissioning** | Low | Medium | Even at 40% VIP commission, SANTYPE takes home **\$25.13 net (51% margin)** with zero ad spend risk. Never pay affiliate commissions out of gross revenue; always pay on post-Gumroad net. |
| **Fixed Cost Spikes** | Very Low | Low | Because the AI engine runs locally via Whisper.cpp, server costs do not scale with customer volume. Fixed costs remain under \$50/month indefinitely. |
