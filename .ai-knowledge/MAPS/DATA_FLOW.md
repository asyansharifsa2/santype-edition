# SANTYPE End-to-End Data Flow Map (`DATA_FLOW.md`)

- **Last Verified Timestamp**: `2026-11-10T06:12:00+07:00`
- **Diagram Source**: [`../../diagrams/workflows/santype-workflows.mmd`](../../diagrams/workflows/santype-workflows.mmd)

---

## 1. Handwriting Animation Data Flow (Local Preview vs Host Apply)

```mermaid
sequenceDiagram
    participant U as User / UI (#hwPreviewText & Controls)
    participant APP as js/app.js (buildHandwritingAnimTool)
    participant HWE as js/handwritingEngine.js
    participant PV as js/preview.js (renderHandwritingCanvas)
    participant HOST as host/host.jsx (ExtendScript ES3)

    Note over U,PV: Path 1: 100% Synchronous Local Preview (Never Blocks on AE)
    U->>APP: Opens Tab / Types in #hwPreviewText / Changes Font or Sliders
    APP->>HWE: HWE.buildHandwritingPlan(opts) [Synchronous]
    HWE->>HWE: resolveFontFamily() + rasterize() [Self-Healing Fallback if inkPixels===0]
    HWE->>HWE: thin() -> cleanupCorners() -> traceSkeleton() [Momentum Continuity dot>0.15]
    HWE->>HWE: orderAndOrientStrokes() [Defer t/f crossbars & i/j dots] -> rdp() -> toBezier()
    HWE-->>APP: plan { ok: true, strokes, autoStrokeWidth, bbox }
    APP->>PV: P.renderHandwritingCanvas(pvCanvas, plan, currentPlayTime) [RAF + 33ms Interval]

    Note over U,HOST: Path 2: Apply Handwriting Animation to After Effects
    U->>APP: Clicks "Apply Handwriting Animation"
    APP->>HOST: evalScript("SANT_inspectTextForHandwriting()")
    HOST-->>APP: JSON { ok, text, font, startTime, aeBBox, contours }
    APP->>HWE: HWE.buildHandwritingPlan({ aeContours, aeBBox }) + calibratePlanToAEBBox()
    APP->>HOST: evalScript("SANT_buildHandwriting(payloadJSON)")
    HOST->>HOST: app.beginUndoGroup("SANTYPE Handwriting") -> Shape Layer + Trim Paths + TrackMatte
    HOST-->>APP: "OK"
```

---

## 2. Mandatory 3-Location Auto-Sync Data Flow

```mermaid
flowchart TD
    EDIT["Code Edit in Workspace\n(Location 1: SANTYPE-RC2)"] --> SYNC_CORE["1. node scripts/sync-core.js\n(host/animcore.js -> host/host.jsx)"]
    SYNC_CORE --> ES3_GATE["2. node scripts/audit_es3_reserved.js\n(0 ES3 Violations Gate)"]
    ES3_GATE --> TESTS["3. node tests/regression.cjs (42/42)\n& node tests/test_handwriting_phase1.js (9/9)"]
    TESTS --> SYNC_LIVE["4. node scripts/sync_installed_extension.js\n-> Location 2: %APPDATA%\\Adobe\\CEP\\extensions\\TextAnimator\n-> Location 3 Extracted: Documents\\Asyan\\Text Animator\\SANTYPE-EDITION-OFFLINE-AI"]
    SYNC_LIVE --> BUILD_ZIPS["5. node scripts/build-editions.js\n-> Location 3: 4 Official ZIPs + SHA-256 Verification"]
```
