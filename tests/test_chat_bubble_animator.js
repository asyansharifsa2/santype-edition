/**
 * SANTYPE EDITION — Chat Bubble Animator Automated Test Suite
 * File: tests/test_chat_bubble_animator.js
 */

const assert = require('assert');
const path = require('path');
const CBE = require('../js/chatBubbleEngine.js');

console.log('==================================================================');
console.log('  TEST SUITE: Chat Bubble Animator');
console.log('==================================================================');

// 1. Preset Catalog Integrity
console.log('\n--- 1. Preset Catalog Integrity ---');
const presets = CBE.getPresets();
console.log('Loaded preset count:', presets.length);
assert(presets.length >= 15, 'Should have at least 15 chat presets');

const categories = {};
presets.forEach(p => {
    assert(p.id, 'Preset must have an id');
    assert(p.name, 'Preset must have a name');
    assert(p.category, 'Preset must have a category');
    assert(p.outgoingBg, 'Preset must have outgoing bubble color');
    assert(p.incomingBg, 'Preset must have incoming bubble color');
    categories[p.category] = (categories[p.category] || 0) + 1;
});
console.log('Categories detected:', categories);
assert(categories['WhatsApp'] >= 5, 'Must have at least 5 WhatsApp presets');
assert(categories['iMessage / iPhone'] >= 5, 'Must have at least 5 iMessage presets');
assert(categories['Android'] >= 4, 'Must have at least 4 Android presets');
assert(categories['Other'] >= 5, 'Must have at least 5 Other presets');
console.log('✓ All chat presets verified successfully!');

// 2. Automatic Text Wrapping Engine
console.log('\n--- 2. Automatic Text Wrapping Engine ---');
const longText = 'SANTYPE Chat Bubble Animator automatically wraps long text so that words never overflow the bubble boundaries.';
const wrapped = CBE.wrapText(longText, 300, 28, 'Segoe UI, sans-serif');
console.log('Line count after wrapping:', wrapped.lineCount, 'Max line width:', wrapped.maxLineWidth);
assert(wrapped.lineCount > 1, 'Long text must be wrapped into multiple lines');
assert(wrapped.maxLineWidth <= 300, 'Wrapped lines must never exceed maxWidth (300px)');
console.log('✓ Automatic text wrapping prevents horizontal overflow');

// 3. Dynamic Bubble Sizing
console.log('\n--- 3. Dynamic Bubble Sizing ---');
const shortMsg = { sender: 'outgoing', text: 'OK!', time: '10:42 AM' };
const multiMsg = { sender: 'incoming', text: 'This is a multi-line message\nwith line breaks included\nfor complete realistic testing.', time: '10:43 AM' };

const shortDims = CBE.computeBubbleDimensions(shortMsg, CBE.CHAT_PRESETS['wa_dark'], 1080);
const multiDims = CBE.computeBubbleDimensions(multiMsg, CBE.CHAT_PRESETS['wa_dark'], 1080);

console.log('Short bubble:', shortDims.bubbleWidth + 'x' + shortDims.bubbleHeight);
console.log('Multi bubble:', multiDims.bubbleWidth + 'x' + multiDims.bubbleHeight);

assert(shortDims.bubbleWidth > 50 && shortDims.bubbleHeight > 30, 'Short bubble must have valid positive dimensions');
assert(multiDims.bubbleHeight > shortDims.bubbleHeight, 'Multi-line bubble must be taller than short bubble');
assert(multiDims.bubbleWidth > shortDims.bubbleWidth, 'Multi-line bubble must be wider than short bubble');
assert(shortDims.bubbleWidth !== 1 && shortDims.bubbleHeight !== 1, 'Never generate 1x1 bug shape');
console.log('✓ Dynamic bubble dimensions verified (no 1x1 shapes, bounds adapt accurately)');

// 4. Special Message Types: Typing Indicator & Date Pill
console.log('\n--- 4. Special Message Types: Typing Indicator & Date Pill ---');
const typingMsg = { sender: 'incoming', type: 'typing', time: '10:44 AM' };
const dateMsg = { sender: 'incoming', type: 'date', text: 'Today, November 13', time: '' };

const typingDims = CBE.computeBubbleDimensions(typingMsg, CBE.CHAT_PRESETS['wa_dark'], 1080);
const dateDims = CBE.computeBubbleDimensions(dateMsg, CBE.CHAT_PRESETS['wa_dark'], 1080);

assert.strictEqual(typingDims.isTyping, true);
assert(typingDims.bubbleWidth >= 70 && typingDims.bubbleHeight >= 40, 'Typing bubble must comfortably house 3 dots');
assert.strictEqual(dateDims.isPill, true);
console.log('✓ Typing indicator and Date pill dimensions verified');

// 5. Conversation Layout & Positioning
console.log('\n--- 5. Conversation Layout & Positioning ---');
const testConversation = [
    { sender: 'incoming', text: 'First incoming message', time: '10:40 AM' },
    { sender: 'outgoing', text: 'First outgoing reply', time: '10:41 AM', status: 'read' },
    { sender: 'incoming', text: 'Second incoming follow-up', time: '10:42 AM' }
];

const layout = CBE.layoutConversation(testConversation, CBE.CHAT_PRESETS['wa_dark'], { width: 1080, height: 1920 });
console.log('Total conversation height:', layout.totalContentHeight, 'Max scroll:', layout.maxScrollY);

assert.strictEqual(layout.messages.length, 3);
// Outgoing message must be aligned right
assert(layout.messages[1].x > layout.messages[0].x, 'Outgoing message must be positioned to the right of incoming message');
// Messages must not overlap vertically
assert(layout.messages[1].y >= layout.messages[0].y + layout.messages[0].height, 'Message 2 must be below Message 1');
assert(layout.messages[2].y >= layout.messages[1].y + layout.messages[1].height, 'Message 3 must be below Message 2');
console.log('✓ Messages are aligned correctly without vertical overlap');

// 6. Viewport Timeline Evaluation & Auto-Scroll
console.log('\n--- 6. Viewport Timeline Evaluation & Auto-Scroll ---');
// Evaluate at time 0.1 (only message 1 visible)
const evalEarly = CBE.evaluateConversationAtTime(layout, 0.1);
assert.strictEqual(evalEarly.messages[0].visible, true);
assert.strictEqual(evalEarly.messages[1].visible, false);

// Evaluate at time 3.0 (all messages visible)
const evalLate = CBE.evaluateConversationAtTime(layout, 3.0);
assert.strictEqual(evalLate.messages[0].visible, true);
assert.strictEqual(evalLate.messages[1].visible, true);
assert.strictEqual(evalLate.messages[2].visible, true);
assert(evalLate.messages[1].scale >= 1.0, 'Animated message must be at full scale');
console.log('✓ Sequential entrance animations and timeline progression verified');

// 7. ExtendScript Payload Generation
console.log('\n--- 7. ExtendScript Payload Generation ---');
const payload = CBE.buildExtendScriptPayload('imessage_blue', { messages: testConversation });
assert.strictEqual(payload.presetId, 'imessage_blue');
assert.strictEqual(payload.platform, 'imessage');
assert.strictEqual(payload.messages.length, 3);
assert(payload.messages[0].textLines.length > 0, 'Must include pre-wrapped text lines');
console.log('ExtendScript payload verified for iMessage blue bubble preset.');

console.log('\n==================================================================');
console.log('  ALL 7 TESTS IN CHAT BUBBLE ANIMATOR PASSED!');
console.log('==================================================================');
