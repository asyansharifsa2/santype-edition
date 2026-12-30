# SANTYPE Critical Owner Decisions Log (`OWNER_DECISIONS.md`)

**Audit Date**: `2026-11-10`  
**Purpose**: Consolidate all critical commercial and operational decisions requiring explicit approval from the founder.  
**Rule**: AI agents must never fabricate or finalize these parameters without founder input.

---

## 1. Decision Register

### DECISION 1: Delivery Model — Frictionless DRM-Free vs. Asymmetric License Lock
- **Context**: The 4 official distribution ZIPs are currently **100% DRM-free** (opens instantly without serial keys). An unintegrated offline license generator (`SantypeLicenseAdmin/`) exists on disk but is not wired into the release candidate.
- **Options**:
  - **Option A (Recommended)**: Launch **DRM-Free / Frictionless**. Buyers download the ZIP, run `Install-Windows.bat`, and start animating in 10 seconds. Eliminates 100% of 2:00 AM activation support tickets.
  - **Option B**: Re-integrate `SantypeLicenseAdmin` ECDSA hardware keys into `js/bridge.js`. Prevents raw ZIP sharing, but requires customers to generate a Machine Request Code and wait for signed license delivery.
- **Status**: `[AWAITING_OWNER_DECISION]`

---

### DECISION 2: Launch Pricing & Tier Structure Approval
- **Context**: Van Westendorp pricing analysis (`van_westendorp.py`) determined the optimal market window is **\$24.98 to \$64.97**.
- **Options**:
  - **Option A (Recommended 3-Tier)**:
    - *Standard Edition (AE)*: **\$29 Launch / \$39 Regular**
    - *Pro + Offline AI Edition (AE)*: **\$39 Launch / \$49 Regular** (Hero Best Value)
    - *Complete Dual-Host Studio (AE + Premiere Pro, 5 Seats)*: **\$129 Regular**
  - **Option B (Single Flat Price)**: **\$49 Flat** for everything.
- **Status**: `[AWAITING_OWNER_DECISION]`

---

### DECISION 3: Official Brand Handles, Store URL & Support Inbox
- **Required Inputs**:
  - Live or Planned Gumroad URL: `gumroad.com/______________`
  - Official Instagram Handle: `@______________`
  - Official YouTube / TikTok Handle: `@______________`
  - Customer Support Email: `support@______________`
- **Status**: `[AWAITING_OWNER_DECISION]`

---

### DECISION 4: Production of the 45-Second Hero Demo Video
- **Context**: Visual software cannot be launched without visual proof. The Gumroad listing copy, Instagram campaigns, and affiliate outreach packages are 100% written, but require the 45-second screen capture MP4/GIF.
- **Question**: When can you record the 45-second screen capture of SANTYPE in After Effects?
- **Status**: `[AWAITING_OWNER_DECISION]`

---

### DECISION 5: Affiliate Commission Approval
- **Proposal**: **30% commission** for freelance motion designers (\$12.56 net payout on \$49 sale) and **40% commission** for high-reach YouTube tutorial educators (\$16.75 net payout on \$49 sale).
- **CFO Validation**: Fully sustainable. Delivers **51% to 60% net profit** to SANTYPE with zero advertising risk.
- **Status**: `[AWAITING_OWNER_DECISION]`
