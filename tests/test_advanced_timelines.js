const assert = require('assert');
const fs = require('fs');
const path = require('path');

const TL = require('../js/timelineCore.js');
const CBE = require('../js/chatBubbleEngine.js');
const TE = require('../js/typingEngine.js');

console.log('==================================================================');
console.log('  TEST SUITE: Advanced Timeline System V2 (Chat + Text Selection)');
console.log('==================================================================');

// 1. Shared Timeline Core
console.log('\n--- 1. Shared Timeline Core & Conflict Resolution ---');
assert.strictEqual(TL.snapToFrame(0.3333, 30), 0.3333333333333333);
assert.strictEqual(TL.snapToFrame(0.5, 24), 0.5);

const seqRes = TL.resolveTrackSchedule([
    { id: 't1', duration: 0.5, delay: 0.1, targetProperty: 'opacity' },
    { id: 't2', duration: 0.4, delay: 0.2, targetProperty: 'opacity' }
], { fps: 30, timingMode: 'auto_sequential' });
assert.strictEqual(seqRes.byId.t1.start, 0.1);
assert.strictEqual(seqRes.byId.t1.end, 0.6);
assert.strictEqual(seqRes.byId.t2.start, 0.8);

const relRes = TL.resolveTrackSchedule([
    { id: 'a', timingMode: 'manual_absolute', startTime: 0.5, duration: 0.5, targetProperty: 'scale' },
    { id: 'b', timingMode: 'manual_relative', relativeTo: 'a', relativeAnchor: 'end', delay: 0.2, duration: 0.5, targetProperty: 'scale' }
], { fps: 30 });
assert.strictEqual(relRes.byId.b.start, 1.2);

const confRes = TL.resolveTrackSchedule([
    { id: 'c1', timingMode: 'manual_absolute', startTime: 0, duration: 1.0, targetProperty: 'pos' },
    { id: 'c2', timingMode: 'manual_absolute', startTime: 0.5, duration: 1.0, targetProperty: 'pos', conflictPolicy: 'clamp_before_next' }
], { fps: 30 });
assert.strictEqual(confRes.conflicts.length, 1);
assert.strictEqual(confRes.byId.c1.end, 0.5);

const ser = TL.serializeTimelinePreset('Test TL', { tracks: seqRes.tracks });
const deser = TL.deserializeTimelinePreset(ser);
assert.strictEqual(deser.name, 'Test TL');
console.log('✓ Shared Timeline Core, modes, frame snapping & conflict resolution verified');

// 2. Chat Bubble Animator: Composer Typing, Geometry Modes, Highlights, Auto-Scroll & Update Existing
console.log('\n--- 2. Chat Bubble Animator V2 Timeline & Geometry ---');
const chatMsgs = [
    { sender: 'incoming', type: 'typing', time: '10:40 AM' },
    {
        sender: 'outgoing',
        text: 'Typing before sending works cleanly!',
        time: '10:41 AM',
        status: 'read',
        composerTyping: { enabled: true, speedCps: 20, typingHold: 0.1, sendDuration: 0.2 },
        highlights: [{ id: 'h1', rangeQuery: 'cleanly', startTime: 2.5, duration: 0.4, hold: 0.8, color: '#facc15' }],
        timeline: { intro: { preset: 'pop', duration: 0.4 }, outro: { enabled: true, preset: 'fade', startTime: 4.5, duration: 0.3 } }
    }
];

const layPortrait = CBE.layoutConversation(chatMsgs, CBE.getPreset('wa_dark'), { width: 1080, height: 1920 }, {
    fps: 60,
    geometry: { widthMode: 'compact', cornerRadius: 18 },
    scrollConfig: { mode: 'manual', startTime: 1.0, duration: 0.5 }
});
assert.strictEqual(layPortrait.fps, 60);
assert(layPortrait.messages[1].timeline.stages.composerTyping.enabled);
assert(layPortrait.messages[1].width >= 44 && layPortrait.messages[1].height >= 28, 'Must never produce 1x1 bubble shapes');

// Evaluate mid-composer typing (after incoming typing bubble, while outgoing is typing in composer)
const compStart = layPortrait.messages[1].timeline.stages.composerTyping.start;
const evalTyping = CBE.evaluateConversationAtTime(layPortrait, compStart + 0.3);
assert.strictEqual(evalTyping.composer.visible, true, 'Composer input bar must be visible while typing before send');
assert(evalTyping.composer.text.length > 0 && evalTyping.composer.text.length < chatMsgs[1].text.length);

// Evaluate active highlight
const evalHl = CBE.evaluateConversationAtTime(layPortrait, 2.7);
assert.strictEqual(evalHl.messages[1].activeHighlights.length, 1);

// Test width modes & aspect ratios
const dimsCompact = CBE.computeBubbleDimensions({ sender: 'outgoing', text: 'A long message that should wrap differently across modes' }, CBE.getPreset('wa_dark'), 1920, { geometry: { widthMode: 'compact' } });
const dimsWide = CBE.computeBubbleDimensions({ sender: 'outgoing', text: 'A long message that should wrap differently across modes' }, CBE.getPreset('wa_dark'), 1920, { geometry: { widthMode: 'wide' } });
assert(dimsCompact.bubbleWidth <= dimsWide.bubbleWidth, 'Compact mode must be <= Wide mode');
assert(dimsCompact.textLines.length >= dimsWide.textLines.length, 'Compact mode must rewrap text into >= lines');

const chatPayload = CBE.buildExtendScriptPayload('wa_dark', {
    instanceId: 'sant_chat_123',
    updateExisting: true,
    messages: chatMsgs
}, { width: 1920, height: 1080 });
assert.strictEqual(chatPayload.instanceId, 'sant_chat_123');
assert.strictEqual(chatPayload.updateExisting, true);
console.log('✓ Chat Bubble 9-stage timeline, composer typing, geometry modes & Update Existing verified');

// 3. Text Selection & Typing Studio: 12-Track Timeline, Typing Pauses & Non-Destructive Existing Text
console.log('\n--- 3. Text Selection 12-Track Timeline & Existing Text ---');
assert.strictEqual(TE.TWELVE_TRACK_DEFS.length, 12, 'Must define all 12 selection/typing tracks');
const selPayload = TE.buildExtendScriptPayload('win11_select', {
    inputMode: 'existing_text',
    initialText: 'CREATE SOMETHING AMAZING',
    rangeSpec: { mode: 'phrase', query: 'SOMETHING' },
    animationMode: 'selection_hold_outro',
    outroPreset: 'fade_out',
    pauseBetweenWords: 0.15,
    pauseAfterPunctuation: 0.25,
    timingLayout: 'manual_absolute'
});
assert.strictEqual(selPayload.targetRange.matchedText, 'SOMETHING');
assert.strictEqual(selPayload.keyframeTimeline.length, 0, 'Existing text selection must NOT emit typing keyframes');
assert.strictEqual(selPayload.twelveTracks.tracks.length, 12);
assert(selPayload.twelveTracks.tracks.some(t => t.id === 'selection_highlight' && t.enabled));
assert(selPayload.twelveTracks.tracks.some(t => t.id === 'text_outro' && t.enabled));
console.log('✓ 12-Track Text Selection timeline, pauses & Existing Text preservation verified');

// 4. Read-Only Intro Integrity Check
console.log('\n--- 4. Read-Only Intro Integrity Check ---');
const appJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
assert(appJs.includes('function renderWordBoxTimeline()'), 'Intro renderWordBoxTimeline must remain intact');
assert(appJs.includes('function updateTimelinePlayheadDOM(relSec)'), 'Intro updateTimelinePlayheadDOM must remain intact');
assert(!appJs.includes('SANT_TimelineCore') || appJs.indexOf('SANT_TimelineCore') > appJs.indexOf('buildTextTypingStudio'), 'Intro code must NOT depend on SANT_TimelineCore');
console.log('✓ Intro module verified untouched and independent');

console.log('\n==================================================================');
console.log('  ALL ADVANCED TIMELINE SYSTEM V2 TESTS PASSED!');
console.log('==================================================================');
