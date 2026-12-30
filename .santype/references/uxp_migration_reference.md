# Adobe UXP Migration Roadmap & Architecture Reference

**Authority Source:**
- Adobe Developer UXP for After Effects: https://developer.adobe.com/after-effects/uxp/

---

## 1. What is UXP?

Unified Extensibility Platform (UXP) is Adobe's modern platform replacing legacy CEP (Chromium + Node.js + ExtendScript).
In UXP:
- The UI engine runs on modern V8 JavaScript (ES2022+).
- Scripting executes directly in modern JS without needing ExtendScript ES3.
- DOM is lightweight and native rather than standard browser DOM.

---

## 2. SANTYPE Architecture Readiness for UXP

SANTYPE is specifically engineered with an abstraction layer that insulates core logic from CEP specifics:

1. **Mathematical Isolation (`host/animcore.js`)**:
   Pure JavaScript, zero DOM or host dependencies. Ready for 100% direct reuse in UXP.
2. **Bridge Abstraction (`js/bridge.js`)**:
   CEP calls `CSInterface.evalScript`. When migrating to UXP, only `bridge.js` needs to be mapped to `require('aftereffects').executeScript()` or direct API bindings.
3. **UI Kit Decoupling (`js/ui.js`)**:
   Standardized UI factory functions (`TAKit`) can be mapped directly to UXP Spectrum Web Components (`<sp-button>`, `<sp-slider>`).
4. **Offline AI Extraction Isolation (`js/speechToText.js`)**:
   External binary execution (`whisper-cli.exe`) via Node `child_process` will use UXP's shell execution permissions or local server endpoint.

---

## 3. Migration Roadmap Checklist
- [ ] Maintain strict separation between UI rendering and Host execution.
- [ ] Keep `animcore.js` free from any host-specific global references.
- [ ] Prepare Spectrum CSS theme mapping for future UI transition.
