# SANTYPE Comprehensive Business Risk Register

**Audit Date**: `2026-11-10`  
**Auditor**: Multidisciplinary Risk Assessment Team  
**Review Frequency**: Monthly or upon major product release

---

## 1. Master Risk Matrix

| Risk ID | Risk Category | Risk Event / Threat | Probability | Impact | Severity Score | Mitigation & Action Plan | Early Warning Indicator |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **RSK-01** | **Commercial** | **Lack of Visual Demo Assets Causes Poor Conversion** | `HIGH` | `CRITICAL` | **CRITICAL (16)** | Do not launch until 45-sec hero demo and 5 carousel PNGs are created and embedded in the Gumroad listing. | Gumroad conversion rate < 0.8% on first 500 visitors. |
| **RSK-02** | **Technical / Support** | **CEP Installation Failure on Non-Standard Machines** | `MEDIUM` | `HIGH` | **HIGH (12)** | Ship `Install-Windows.bat` with automated registry repair; provide `Install-Mac.sh`; record visual installation video. | Support tickets mentioning "Extension not appearing in Window menu". |
| **RSK-03** | **Product / DRM** | **Piracy & Unauthorized ZIP Sharing** | `HIGH` | `LOW` | **MEDIUM (8)** | Accept DRM-free frictionless delivery for launch traction. Market to legitimate freelancers and studios who value updates, support, and business compliance. | Re-evaluate if piracy materially impairs revenue past Month 3. |
| **RSK-04** | **Financial** | **Discover Fee Cannibalization (30% vs 14.5%)** | `MEDIUM` | `MEDIUM` | **MEDIUM (8)** | Drive all social bio links to direct product URLs (`?affiliate=` or direct handle) rather than generic Gumroad Discover search. | Discover share exceeding 40% of gross volume. |
| **RSK-05** | **Channel / Platform** | **Single Platform Dependency (Gumroad Deplatforming)** | `LOW` | `HIGH` | **MEDIUM (6)** | Always capture customer emails via Gumroad CSV export. Plan secondary distribution on aescripts + aeplugins by Month 6. | Gumroad payout delays or terms changes. |
| **RSK-06** | **Operational** | **Solo Founder Burnout Across Code + Marketing** | `HIGH` | `MEDIUM` | **HIGH (10)** | Use pre-written campaigns (`content_calendar.md`, `affiliate_outreach.md`) and automate Gumroad fulfillment. | Missing content publishing schedule >7 consecutive days. |
