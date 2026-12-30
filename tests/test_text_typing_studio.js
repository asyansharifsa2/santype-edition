const assert = require('assert');
const TE = require('../js/typingEngine.js');

console.log('==================================================================');
console.log('  TEST SUITE: Text Selection & Typing Studio V2');
console.log('==================================================================');

// 1. Preset Catalog Integrity (28 Presets Preserved)
console.log('\n--- 1. Preset Catalog Integrity ---');
const presets = TE.getPresets();
assert.strictEqual(presets.length, 28, 'Must preserve all 28 platform presets');

const categories = {};
presets.forEach(p => {
    assert(p.id, 'Preset must have ID');
    assert(p.name, 'Preset must have Name');
    assert(p.category, 'Preset must have Category');
    assert(p.fontFamily, 'Preset must have fontFamily');
    assert(p.highlightColor, 'Preset must have highlightColor');
    assert(p.boundaryMode, 'Preset must have boundaryMode');
    categories[p.category] = (categories[p.category] || 0) + 1;
});
console.log('Loaded preset count:', presets.length);
console.log('Categories detected:', categories);
console.log('✓ All 28 platform presets verified successfully!');

// 2. Grapheme Indexing & Occurrence-Aware Range Resolution
console.log('\n--- 2. Grapheme Indexing & Range Resolution ---');
const emojiStr = 'Go 🚀 Fast';
const graphemes = TE.splitGraphemes(emojiStr);
assert.strictEqual(graphemes.length, 9, 'Rocket emoji must be 1 grapheme cluster, not 2 code units');

const occText = 'Create something amazing and amazing things';
const firstOcc = TE.resolveTextRange(occText, { mode: 'word', query: 'amazing', occurrence: 'first' });
const secondOcc = TE.resolveTextRange(occText, { mode: 'word', query: 'amazing', occurrence: 'second' });
const lastOcc = TE.resolveTextRange(occText, { mode: 'word', query: 'amazing', occurrence: 'last' });
assert.strictEqual(firstOcc.matchedText, 'amazing');
assert.strictEqual(firstOcc.occurrenceCount, 2);
assert(secondOcc.start > firstOcc.end, 'Second occurrence must follow first occurrence');
assert.strictEqual(secondOcc.start, lastOcc.start);
console.log('✓ Grapheme safety and occurrence-aware targeting verified');

// 3. Text Geometry Engine (Proportional, Kerning, Alignment, Multiline)
console.log('\n--- 3. Text Geometry & Kerning Accuracy ---');
const testStrings = ['HELLO WORLD', 'Minimum', 'AVATAR', 'WWW iii', 'Build Your Business'];
testStrings.forEach(s => {
    const g = TE.measureTextGeometry(s, { fontSize: 48, fontFamily: 'Inter, sans-serif' });
    assert(g.totalWidth > 0, 'Measured width must be positive for ' + s);
    assert.strictEqual(g.lines[0].chars.length, s.length);
});
const wideGeo = TE.measureTextGeometry('WWW', { fontSize: 48, fontFamily: 'sans-serif' });
const narrowGeo = TE.measureTextGeometry('iii', { fontSize: 48, fontFamily: 'sans-serif' });
assert(wideGeo.totalWidth > narrowGeo.totalWidth * 2, 'Proportional fonts must not use fixed-width assumptions');

const centerGeo = TE.measureTextGeometry('Short\nMuch Longer Line', { fontSize: 48, alignment: 'center' });
assert(centerGeo.lines[0].startX > 0, 'Centered shorter line must have positive startX offset');
console.log('✓ Proportional kerning, width differentiation, and alignment verified');

// 4. Anchor/Focus Model & All 12 Selection Directions
console.log('\n--- 4. Anchor/Focus & Selection Directions ---');
const dirText = 'Build Your Business';
const dirs = Object.keys(TE.SELECTION_DIRECTIONS);
assert.strictEqual(dirs.length, 12, 'Must implement all 12 selection directions');
dirs.forEach(d => {
    const midState = TE.evaluateSelectionDirection(d, 6, 19, 0.5, { text: dirText });
    assert(typeof midState.anchor === 'number' && typeof midState.focus === 'number', 'Direction ' + d + ' must return numeric anchor/focus');
});

const centerOutStart = TE.evaluateSelectionDirection('center_outward', 0, 10, 0, { text: '0123456789' });
const centerOutEnd = TE.evaluateSelectionDirection('center_outward', 0, 10, 1, { text: '0123456789' });
assert.strictEqual(centerOutStart.anchor, 5);
assert.strictEqual(centerOutStart.focus, 5);
assert.strictEqual(centerOutEnd.anchor, 0);
assert.strictEqual(centerOutEnd.focus, 10);

const revStart = TE.evaluateSelectionDirection('reverse', 0, 10, 0.44, { text: '0123456789' });
const revEnd = TE.evaluateSelectionDirection('reverse', 0, 10, 1.0, { text: '0123456789' });
assert(revStart.focus > revStart.anchor, 'Reverse selection first expands forward');
assert(revEnd.focus < revEnd.anchor, 'Reverse selection crosses anchor smoothly');
console.log('✓ Anchor/Focus crossing & all 12 selection directions verified');

// 5. Boundary Modes A-H & Multiline Highlighting
console.log('\n--- 5. Boundary Modes & Multiline Highlighting ---');
assert.strictEqual(Object.keys(TE.BOUNDARY_MODES).length, 8, 'Must implement Modes A through H');
const multiGeo = TE.measureTextGeometry('SANTYPE\nEDITION\nSTUDIO', { fontSize: 48 });
const multiBounds = TE.computeSelectionBounds(multiGeo, 3, 18);
assert.strictEqual(multiBounds.highlightBoxes.length, 3, '3-line selection must produce 3 per-line highlight segments');
assert(multiBounds.startBoundary.lineIndex === 0 && multiBounds.endBoundary.lineIndex === 2, 'Boundaries must sit on start and end lines');
console.log('✓ 8 Boundary Modes and per-line multiline geometry verified');

// 6. Flexible Animation Modes (14 Modes) & Existing Text Selection-Only
console.log('\n--- 6. Animation Modes & Existing Text Selection-Only ---');
assert.strictEqual(Object.keys(TE.ANIMATION_MODES).length, 14, 'Must implement all 14 animation modes');

const existingPayload = TE.buildExtendScriptPayload('win11_select', {
    inputMode: 'use_selected',
    animationMode: 'selection_only',
    initialText: 'Build Your Business',
    rangeSpec: { mode: 'phrase', query: 'Your Business' },
    boundaryMode: 'single_end',
    selectionDirection: 'l2r',
    timing: { selection: { duration: 0.6 } }
});
assert.strictEqual(existingPayload.inputMode, 'use_selected');
assert.strictEqual(existingPayload.keyframeTimeline.length, 0, 'Selection Only must NOT emit typing keyframes');
assert(existingPayload.selectionTimeline.length > 0, 'Selection Only must emit selectionTimeline');
assert.strictEqual(existingPayload.targetRange.matchedText, 'Your Business');

const introOnlyPayload = TE.buildExtendScriptPayload('minimal_typing', {
    animationMode: 'intro_only',
    introPreset: 'fade_in'
});
assert.strictEqual(introOnlyPayload.stages.intro, true);
assert.strictEqual(introOnlyPayload.stages.selection, false);
assert.strictEqual(introOnlyPayload.stages.outro, false);
assert.strictEqual(introOnlyPayload.selectionTimeline.length, 0, 'Intro Only must NOT force selection keyframes');
console.log('✓ 14 Animation Modes and non-destructive Existing Text payload verified');

// 7. Mobile Handles, Context Menu & Outro Retraction
console.log('\n--- 7. Mobile Handles, Context Menu & Outro Retraction ---');
const iosPayload = TE.buildExtendScriptPayload('ios_select', {
    initialText: 'SANTYPE MOBILE',
    fontSize: 52,
    animationMode: 'selection_hold_outro',
    outroPreset: 'retract_both_sides'
});
assert.strictEqual(iosPayload.presetId, 'ios_select');
assert.strictEqual(iosPayload.handles, true);
assert.strictEqual(iosPayload.contextMenu, true);
assert(iosPayload.outroTimeline.length > 0, 'Retracting outro must generate outroTimeline');
console.log('✓ Mobile handles, context menu, and outro retraction verified');

// 8. V2.5 Architecture: Settings V3, Provenance, Calibration, Corner Rules, Teardrop & Auto-Flip
console.log('\n--- 8. V2.5 Settings V3, Provenance, Metrics & Platform Specs ---');
assert(TE.SettingsEngine && TE.V3_SCHEMA_VERSION === 3, 'SettingsEngine V3 must be exported');

const migrated = TE.SettingsEngine.migrateConfigToV3({
    id: 'win11_select',
    highlightColor: '#ABC',
    highlightOpacity: 0.45,
    caretWidth: 999,
    fontSize: 'not-a-number'
});
assert.strictEqual(migrated.version, 3);
assert.strictEqual(migrated.highlight.color, '#aabbcc');
assert.strictEqual(migrated.highlight.opacity, 45);
assert.strictEqual(migrated.caret.width, 40, 'Caret width must clamp to max 40');
assert.strictEqual(migrated.text.fontSize, 48, 'Invalid NaN fontSize must fallback to 48');

const resolved = TE.SettingsEngine.resolveConfigV3({
    presetId: 'ios_select',
    recipeId: 'mobile_long_press_handle_drag',
    userOverrides: { highlightColor: '#123456' }
});
assert.strictEqual(resolved.provenance['highlight.color'], 'USER_OVERRIDES');
assert(resolved.overriddenKeys.includes('highlight.color'));
assert.strictEqual(resolved.config.pointer.type, 'touch_ripple');

// Export & Import round-trip
const exportedJson = TE.SettingsEngine.exportPresetJson('My Test Preset', resolved.config);
const imported = TE.SettingsEngine.importPresetJson(exportedJson);
assert.strictEqual(imported.name, 'My Test Preset');
assert.strictEqual(imported.config.highlight.color, '#123456');

// TextMetricsEngine caretStops & cache
TE.clearGeometryCache();
TE.registerFontCalibration('TestDisplay', { ascenderRatio: 0.8, sideBearingBias: 0.05 });
assert.strictEqual(TE.getFontCalibration('TestDisplay').ascenderRatio, 0.8);
const geoV25 = TE.measureTextGeometry('Alpha\nBeta', { fontSize: 40, fontFamily: 'Inter' });
assert.strictEqual(geoV25.lines[0].caretStops.length, 6, 'Line 0 caretStops must equal chars.length + 1');
assert(typeof geoV25.lines[0].baselineY === 'number');

// SelectionStateEngine cornerRule & newlineBehavior
const multiBoundsV25 = TE.computeSelectionBounds(geoV25, 0, 10, {
    cornerRule: 'outer_only',
    newlineBehavior: 'extend_space',
    highlightStyle: 'solid'
});
assert.strictEqual(multiBoundsV25.highlightBoxes.length, 2);
assert.deepStrictEqual(multiBoundsV25.highlightBoxes[0].corners, { tl: true, tr: true, br: false, bl: false });
assert.deepStrictEqual(multiBoundsV25.highlightBoxes[1].corners, { tl: false, tr: false, br: true, bl: true });

// PlatformAppearanceEngine teardrop vs lollipop & Context Menu auto-flip
const tdSpec = TE.PlatformAppearanceEngine.getHandleGeometrySpec('Android', 'android_teardrop', 'left', 7, 16);
assert.strictEqual(tdSpec.shape, 'android_teardrop');
assert.strictEqual(tdSpec.bezier.vertices.length, 4);
const menuFlip = TE.PlatformAppearanceEngine.getContextMenuSpec(resolved.config, [{ x: 100, y: 4, width: 120, height: 40 }], { width: 1920, height: 1080 });
assert.strictEqual(menuFlip.flipped, true, 'Menu near top edge must auto-flip below selection');

// Full V3 payload integration
const v25Payload = TE.buildExtendScriptPayload('win11_select', {
    highlightStyle: 'underline',
    selectedTextColorEnabled: true,
    selectedTextColor: '#ffffff',
    pointerType: 'mouse_ibeam'
});
assert.strictEqual(v25Payload.v3.version, 3);
assert.strictEqual(v25Payload.highlightStyle, 'underline');
assert.strictEqual(v25Payload.selectedTextColorEnabled, true);
assert.strictEqual(v25Payload.pointer.enabled, true);
console.log('✓ V2.5 Settings V3, Provenance, Metrics, Corner Rules, Teardrop & Auto-Flip verified');

console.log('\n==================================================================');
console.log('  ALL 8 V2.5 TEST SUITES IN TEXT SELECTION & TYPING STUDIO PASSED!');
console.log('==================================================================');
