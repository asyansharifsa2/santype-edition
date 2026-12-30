/**
 * SANTYPE EDITION — Extrusion FX Studio Automated Test Suite
 * File: tests/test_extrusion_fx_studio.js
 */

const assert = require('assert');
const path = require('path');
const EE = require('../js/extrusionEngine.js');

console.log('==================================================================');
console.log('  TEST SUITE: Extrusion FX Studio');
console.log('==================================================================');

// 1. Preset Catalog Integrity
console.log('\n--- 1. Preset Catalog Integrity ---');
const presets = EE.getPresets();
console.log('Loaded preset count:', presets.length);
assert.strictEqual(presets.length, 12, 'Must have exactly 12 Extrusion presets');

const expectedPresetIds = [
    'deep_extrusion',
    'retro_3d',
    'chrome_depth',
    'neon_extrusion',
    'infinite_trail',
    'elastic_extrusion',
    'directional_push',
    'extruded_logo',
    'layered_shadow',
    'cinematic_3d',
    'color_stack',
    'extrusion_pulse'
];

expectedPresetIds.forEach(id => {
    const p = EE.getPreset(id);
    assert(p, 'Preset ' + id + ' must exist in catalog');
    assert(p.name, 'Preset ' + id + ' must have a name');
    assert(p.frontColor, 'Preset ' + id + ' must have frontColor');
    assert(p.sideColor, 'Preset ' + id + ' must have sideColor');
});
console.log('✓ All 12 Extrusion presets verified successfully!');

// 2. 2.5D Multi-Slice Directional Math
console.log('\n--- 2. 2.5D Multi-Slice Directional Math ---');
const deepCfg = EE.EXTRUSION_PRESETS['deep_extrusion'];
const slices = EE.computeExtrusionSlices(deepCfg, 80);

console.log('Generated slice count:', slices.length);
assert(slices.length === deepCfg.steps + 1, 'Slice count must match steps + 1');

// Front face is at index 0 of generated output
const frontSlice = slices[slices.length - 1]; // progress = 0
const backSlice = slices[0]; // progress = 1 (deepest)

console.log('Front slice offset:', frontSlice.offsetX, frontSlice.offsetY, 'scale:', frontSlice.scale);
console.log('Back slice offset:', backSlice.offsetX, backSlice.offsetY, 'scale:', backSlice.scale);

assert.strictEqual(frontSlice.offsetX, 0);
assert.strictEqual(frontSlice.offsetY, 0);
assert.strictEqual(frontSlice.scale, 1.0);

assert(backSlice.offsetX > 0 && backSlice.offsetY > 0, 'Back slice must be offset along angle 45°');
assert(backSlice.scale < 1.0, 'Back slice scale must be smaller due to perspective vanishing');
console.log('✓ Directional offsets and faux perspective scale verified');

// 3. Shading & Color Gradient Interpolation
console.log('\n--- 3. Shading & Color Gradient Interpolation ---');
console.log('Front slice color:', frontSlice.color);
console.log('Mid slice color:', slices[Math.floor(slices.length / 2)].color);
console.log('Deep back slice color:', backSlice.color);

assert(frontSlice.color.indexOf('255,255,255') !== -1, 'Front slice must use frontColor (white)');
assert(backSlice.color.indexOf('8,47,73') !== -1, 'Back slice must use backColor (#082f49)');
console.log('✓ Color interpolation smoothly transitions front -> side -> back');

// 4. Animated Growth, Elasticity & Pulse
console.log('\n--- 4. Animated Growth, Elasticity & Pulse ---');
// A. Smooth Grow
const growAt0 = EE.evaluateExtrusionAtTime(deepCfg, 0.0);
const growAtHalf = EE.evaluateExtrusionAtTime(deepCfg, 0.4);
const growAtFull = EE.evaluateExtrusionAtTime(deepCfg, 1.0);

console.log('Grow depth at t=0:', growAt0.depth);
console.log('Grow depth at t=0.4s:', growAtHalf.depth);
console.log('Grow depth at t=1.0s:', growAtFull.depth);

assert.strictEqual(growAt0.depth, 0, 'Depth at t=0 must be 0');
assert(growAtHalf.depth > 0 && growAtHalf.depth < deepCfg.depth, 'Depth at midpoint must be partially grown');
assert.strictEqual(growAtFull.depth, deepCfg.depth, 'Depth at t=full must reach configured max depth');

// B. Elastic Overshoot
const elasticCfg = EE.EXTRUSION_PRESETS['elastic_extrusion'];
const elasticOvershoot = EE.evaluateExtrusionAtTime(elasticCfg, 0.85 * 0.7); // at 70% duration
console.log('Elastic overshoot depth:', elasticOvershoot.depth, 'vs max:', elasticCfg.depth);
assert(elasticOvershoot.depth > elasticCfg.depth, 'Elastic animation must overshoot max depth');

// C. Extrusion Pulse
const pulseCfg = EE.EXTRUSION_PRESETS['extrusion_pulse'];
const pulse1 = EE.evaluateExtrusionAtTime(pulseCfg, 0.25);
const pulse2 = EE.evaluateExtrusionAtTime(pulseCfg, 0.75);
console.log('Pulse depth at t=0.25:', pulse1.depth, 'at t=0.75:', pulse2.depth);
assert(pulse1.depth !== pulse2.depth, 'Pulse must oscillate over time');
console.log('✓ All animation curves (smooth grow, elastic overshoot, pulse) verified');

// 5. Native 3D Mode Compatibility
console.log('\n--- 5. Native 3D Mode Compatibility ---');
const cineCfg = EE.EXTRUSION_PRESETS['cinematic_3d'];
assert.strictEqual(cineCfg.mode, 'native3D');
assert(cineCfg.bevelDepth > 0, 'Native 3D preset must configure bevelDepth');
assert(cineCfg.bevelStyle, 'Native 3D preset must configure bevelStyle');
console.log('✓ Native 3D preset metadata verified');

// 6. ExtendScript Payload Generation
console.log('\n--- 6. ExtendScript Payload Generation ---');
const payload = EE.buildExtendScriptPayload('deep_extrusion', {
    text: 'SANTYPE 3D',
    depth: 95,
    angle: 60
});
assert.strictEqual(payload.presetId, 'deep_extrusion');
assert.strictEqual(payload.depth, 95);
assert.strictEqual(payload.angle, 60);
assert.strictEqual(payload.text, 'SANTYPE 3D');
console.log('ExtendScript payload verified for Extrusion Studio.');

console.log('\n==================================================================');
console.log('  ALL 6 TESTS IN EXTRUSION FX STUDIO PASSED!');
console.log('==================================================================');
