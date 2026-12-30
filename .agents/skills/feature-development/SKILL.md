---
name: feature-development
description: End-to-end lifecycle and engineering workflow for developing new features and tools in SANTYPE EDITION. Use when planning, scaffolding, implementing, or integrating a new motion tool, preset generator, or panel view.
---

# Feature Development Skill (SANTYPE EDITION)

This skill guides the end-to-end implementation lifecycle for adding new tools and features to SANTYPE while strictly safeguarding existing features and architectural integrity.

---

## 1. Feature Development Lifecycle

Every new SANTYPE feature must progress through 6 disciplined phases:

```
[Phase 1: Spec & Math] -> [Phase 2: animcore.js] -> [Phase 3: Host JSX] -> [Phase 4: UI & Canvas] -> [Phase 5: Shell Registry] -> [Phase 6: QA & Regression]
```

### Phase 1: Technical Specification & Verification
1. Define the mathematical model and data schema (inputs, outputs, units, coordinate systems).
2. For AE text features, verify all required `matchName` strings against `host/host.jsx` or test probes before writing code.
3. Determine execution modes (e.g., Mode A: 1 Text Layer Animator vs Mode B: Per-Character Layers).

### Phase 2: Core Engine Implementation (`host/animcore.js`)
1. Implement pure motion formulas, curve evaluators, and coordinate calculators in `TACore`.
2. Ensure math is stateless, deterministic, and free of browser or After Effects dependencies.
3. Synchronize `host/animcore.js` into `host/host.jsx` using `node scripts/sync-core.js`.

### Phase 3: Host ExtendScript (`host/host.jsx`)
1. Implement host routines with strict `SANT_` prefix in pure ES3 syntax.
2. Wrap all layer/comp alterations in `app.beginUndoGroup(name)` and `app.endUndoGroup()`.
3. Return serialized JSON results (`JSON.stringify({ ok: true, data: ... })`).
4. Audit for ES3 reserved word compliance: `node scripts/audit_es3_reserved.js`.

### Phase 4: UI & Canvas Preview
1. Build interactive panel canvas preview in `js/preview.js` consuming the exact same math as the AE expression.
2. Build UI section cards using `TAKit` (`K.el`, `K.slider`, `K.check`, `K.segmented`, `K.select`).
3. Wire mouse/scrubber interactions with 60 FPS requestAnimationFrame loops.
4. Implement persistent state in `store` (`store.get(key, defaultVal)` / `store.set(key, val)`).

### Phase 5: Shell Registration (`js/app.js`)
Register the tool in `TOOL_REGISTRY`:
```javascript
{
    id: "my-feature",
    category: "CREATIVE MOTION",
    title: "My Feature",
    titleId: "Fitur Saya",
    titleEn: "My Feature",
    description: "Brief English description.",
    descId: "Deskripsi singkat bahasa Indonesia.",
    icon: '<svg ...></svg>',
    status: "ready", // "ready" or "planned"
    init: function (mount) { buildMyFeatureTool(mount); },
    onShow: function () { if (myFeatureRefs && myFeatureRefs.onShow) myFeatureRefs.onShow(); },
    onHide: function () { if (myFeatureRefs && myFeatureRefs.onHide) myFeatureRefs.onHide(); }
}
```

### Phase 6: Automated Testing & Quality Gate
1. Write isolated unit tests in `tests/test_my_feature.js`.
2. Register integration test in `tests/regression.cjs`.
3. Run complete verification: `node tests/regression.cjs`. All 42+ tests must pass.

---

## 2. Protected Legacy Systems Checklist

When implementing new features, NEVER modify or degrade these protected systems:
- **Intro & Outro Animation**: 26 kinetic presets, stagger inline controls, reverse timing.
- **Text Box & Outline**: Dynamic auto-sizing bounding box, composition-width box, corner pinning.
- **Offline AI Subtitles**: Faster-Whisper / Whisper.cpp local transcription, direct audio extraction.
- **Preset Library**: Multi-category filter, card density toggle, JSON import/export, user presets.
- **Handwriting Animation**: Skeleton extraction, centerline stroke reveals, custom font fallbacks.
- **Hover Reactive Text**: Distance-based cursor null proximity, dock magnify, stretch, repel, make room.
