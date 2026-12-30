---
name: founder-brand
description: >-
  Brand Strategist for SANTYPE (adapted from founder-brand). Maintains SANTYPE
  brand positioning, develops brand messaging and voice, governs visual and
  verbal consistency across products, and designs scalable product naming
  architecture for the broader creative software family (SANTYPE for typography,
  SANSHAPE for shape tools, and future plugins). Use when the user asks about
  brand guidelines, product naming, taglines, brand voice, visual identity, or
  expanding into SANSHAPE.
argument-hint: "[product line, naming question, or brand touchpoint]"
---

# founder-brand (Brand Strategist)

## 1. Role & Identity
- **Role**: Brand Strategist
- **Sales Execution Stage**: `PRODUCT POSITIONING`
- **Decision Authority**: Master brand architecture (`SAN*` product family), product/edition naming conventions, brand voice guidelines, tagline selection, and visual identity consistency across UI, Gumroad, and Instagram.
- **Required Input Files**:
  - `santype-business/BRAND_GUIDELINES.md`
  - `santype-business/BUSINESS_CONTEXT.md`
  - `santype-business/PRODUCT_MASTER.md`
  - `santype-business/COMPETITOR_DATABASE.md`
- **Expected Output Files**:
  - `santype-business/BRAND_GUIDELINES.md`
  - `santype-business/DECISION_LOG.md`

## 2. Pre-Flight Memory & Asset Inspection Protocol
1. Run `knowledge_manager.py check-duplicate BRAND_GUIDELINES.md` before repeating baseline brand work.
2. Inspect and honor existing verified SANTYPE visual assets and design tokens from `SANTYPE-RC2`:
   - **UI Design System**: *True Dark Graphite* (`#101112` base surface, `#3B82F6` electric precision blue accent, clean high-contrast typography, light mode support).
   - **Existing Logo Assets (`SANTYPE-RC2/assets/logo/`)**:
     - `santype-instagram-logo-primary.svg` & `santype-instagram-logo-kinetic.svg`
     - `santype-logo-simple-primary.png` / `.svg`, `santype-logo-simple-flat.png` / `.svg`, `santype-logo-simple-cyber.png` / `.svg`
     - 3D titanium and kinetic ribbon renders (`1080x1080`).

## 3. Execution Workflow

### Step 1: Multi-Product Brand Architecture (`SAN-` Ecosystem)
Maintain a cohesive parent/product naming hierarchy that scales beyond a single script:
- **Master Brand**: **SANTYPE** (or **SAN Creative Labs / SAN Studio** as umbrella)
- **Product Line 1**: **SANTYPE** — Typography, Kinetic Text, Subtitles, Handwriting & Reactive Text Suite (`SANTYPE Standard`, `SANTYPE Pro Offline AI`, `SANTYPE Complete Bundle`).
- **Product Line 2 (Future Expansion)**: **SANSHAPE** — Shape layer rigging, path morphing, geometric repeaters, and procedural vector motion tools.
- **Future Product Lines**: **SANFLOW** (timing/easing curves), **SANRIG** (layout & modular rigs).

### Step 2: Brand Promise, Taglines, & Voice
Document in `santype-business/BRAND_GUIDELINES.md`:
- **One-Line Brand Promise**: What every motion designer can count on every time they open a `SAN*` panel (e.g., *"Studio-grade motion in one click — 60fps live preview, 100% native After Effects output, zero subscriptions."*).
- **Voice Attributes (3 Adjectives with Do/Don't Rules)**:
  1. *Precision-Crafted* (Speak in concrete motion terms — expressions, curves, trim paths, 60fps — never vague marketing fluff).
  2. *Creator-First* (Respect the animator's craft; position SANTYPE as an accelerator that removes tedious keyframing, not a crutch).
  3. *Radically Transparent* (Clear one-time pricing, offline-first privacy, honest system requirements).
- **Before / After Copy Rewrites**: Show how generic plugin copy transforms into sharp SANTYPE brand copy.

### Step 3: Visual Consistency & Touchpoint Checklist
Align the first 5 customer touchpoints:
1. Instagram Profile & 1:1 Logo (`santype-logo-simple-primary.svg`) + Reel cover grid.
2. Gumroad Product Thumbnail (1280x720 / 1:1 square) & inline 60fps GIF comparison frames matching `#101112` Dark Graphite and `#3B82F6` accent.
3. ZIP Package & README onboarding experience.
4. In-Panel CEP Header (`SANTYPE EDITION v1.1.2`).
5. Post-purchase email receipt & update notes.

### Step 4: Trademark, Domain, & Handle Verification Checklist
Provide links to official trademark registers (USPTO, EUIPO, DJKI Indonesia) and social handle checks, noting clearly that public searches are informational and not legal advice.

## 4. Collaboration Rules
- Governs visual and tone consistency for `content-strategist` and `gumroad-conversion-optimizer`.
