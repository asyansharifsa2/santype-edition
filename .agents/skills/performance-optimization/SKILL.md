---
name: performance-optimization
description: Optimizes application performance across frontend, backend, queries, and databases, with specialized performance budgets and expression constraints for SANTYPE Adobe CEP & After Effects. Use when performance requirements exist, when tuning 60 FPS panel animations, optimizing AE text expressions, or profiling bottlenecks.
---

# Performance Optimization (General & SANTYPE Specialized)

## Overview

Measure before optimizing. Performance work without measurement is guessing — and guessing leads to premature optimization that adds complexity without improving what matters. Profile first, identify the actual bottleneck, fix it, measure again. Optimize only what measurements prove matters.

---

## 1. SANTYPE CEP & After Effects Performance Rules

### A. Panel Canvas 60 FPS Budget (16.6ms Target)
The interactive preview canvas in `js/preview.js` must sustain **60 FPS** during real-time mouse scrubbing and cursor dragging:
1. **Zero DOM Allocations in Frame Loops**:
   - Never instantiate DOM elements, format HTML strings, or call `K.el()` inside `requestAnimationFrame` loops.
   - Pre-allocate scratch vectors, color strings, and coordinate arrays outside the render function.
2. **Canvas State Optimization**:
   - Minimize `ctx.save()` and `ctx.restore()` calls. Set drawing styles directly.
   - Batch text drawing operations: set `ctx.font` and `ctx.textAlign` once per group of characters.
3. **Lifecycle Frame Loop Management**:
   - Always cancel the animation loop in `onHide()`:
     ```javascript
     onHide: function () {
         if (animReqId) {
             cancelAnimationFrame(animReqId);
             animReqId = null;
         }
     }
     ```
   - Restart loop cleanly in `onShow()`. Never allow orphan background frame loops to run when another tool is active.

### B. After Effects Expression Complexity & Complexity Budgets
Expressions in After Effects execute on the CPU for EVERY character on EVERY frame during preview and export. Heavy expressions drastically degrade composition playback:
1. **Pre-Baked Coordinates (O(1) Lookup)**:
   - Bake character centers `cx[]`, `cy[]` as constant literal arrays in CEP.
   - In the AE expression, character position lookup is instant: `var c = [cx[i], cy[i]];`.
   - Never call `sourceRectAtTime()` inside an expression on a text animator.
2. **Algorithmic Limits for "Make Room" (Dock Magnify)**:
   - Make Room calculates cumulative horizontal displacement across neighbors ($O(n^2)$ worst case).
   - Enforce an automatic character threshold:
     - For texts $\le 60$ characters: full cumulative displacement.
     - For texts $> 60$ characters: display a performance hint and clamp maximum shift calculations to within $3 \times \text{Radius}$.
3. **Trail History Truncation**:
   - In cursor trail calculations, cap trail history samples to a maximum of 8 points.
   - For texts $> 80$ characters, reduce sample count to 4 points to maintain smooth playback.

### C. Local Whisper AI & Subtitle Optimization
When running local speech recognition via `bin/whisper/whisper-cli.exe`:
1. **16kHz 16-bit Mono Conversion**:
   - Downsample input media directly to 16kHz mono WAV using `ffmpeg.exe` with `-ac 1 -ar 16000`.
   - Never pass multichannel or 48kHz high-bitrate files to Whisper.
2. **VAD Pre-Filtering**:
   - Run Voice Activity Detection (VAD) prior to model inference to skip long silence periods and avoid hallucinations.
3. **Model Memory Persistence**:
   - Store loaded ggml models in RAM during active subtitle generation sessions to avoid cold-start disk read overhead on subsequent cue adjustments.

---

## 2. General Web & Backend Optimization Workflow

### Phase 1: Profile and Baseline
1. Measure current performance under realistic conditions.
2. Capture the baseline metric (e.g., LCP, response time, CPU utilization).
3. Identify the hot path — the code where the majority of time is spent.

### Phase 2: Form a Hypothesis
1. "The bottleneck is X because measurements show Y."
2. Predict the impact: "Fixing X will improve the metric by Z%."
3. If you can't state what's slow and why, you're not ready to optimize.

### Phase 3: Apply Targeted Fix
Apply the simplest change that addresses the identified bottleneck:
- **I/O bound:** Add caching, batch requests, stream responses.
- **CPU bound:** Optimize algorithms, move work off the critical path.
- **Network bound:** Reduce payload size, compress, bundle effectively.

### Phase 4: Measure Again
1. Run the same benchmark under the same conditions.
2. Compare to baseline: did the metric improve as predicted?
3. If no improvement: revert the change. Do not keep complex optimizations that don't measurably help.
