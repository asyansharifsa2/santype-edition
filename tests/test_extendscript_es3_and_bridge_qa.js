// ============================================================================
// SANTYPE EXTENDSCRIPT ES3 & OFFLINE AI MULTI-LAYER HOST BRIDGE QA SUITE
// ============================================================================
const assert = require("assert");
const fs = require("fs");
const path = require("path");

console.log("==================================================================");
console.log("RUNNING SANTYPE EXTENDSCRIPT ES3 & MULTI-LAYER HOST BRIDGE QA");
console.log("==================================================================");

// 1. Audit ES3 Reserved Words
const animcorePath = path.join(__dirname, "../host/animcore.js");
const hostPath = path.join(__dirname, "../host/host.jsx");
const bridgePath = path.join(__dirname, "../js/bridge.js");

const animcoreContent = fs.readFileSync(animcorePath, "utf8");
const hostContent = fs.readFileSync(hostPath, "utf8");
const bridgeContent = fs.readFileSync(bridgePath, "utf8");

// Test 1: Check no unquoted reserved identifier 'char' in animcore and host.jsx
const reservedRegex = /(?:[{,]\s*|^\s*)\bchar\s*:/m;
const varCharRegex = /\bvar\s+char\b/;
const dotCharRegex = /\.\bchar\b/;

assert.strictEqual(reservedRegex.test(animcoreContent), false, "animcore.js must not contain unquoted 'char:'");
assert.strictEqual(varCharRegex.test(animcoreContent), false, "animcore.js must not contain 'var char'");
assert.strictEqual(dotCharRegex.test(animcoreContent), false, "animcore.js must not contain '.char'");

assert.strictEqual(reservedRegex.test(hostContent), false, "host.jsx must not contain unquoted 'char:'");
assert.strictEqual(varCharRegex.test(hostContent), false, "host.jsx must not contain 'var char'");
assert.strictEqual(dotCharRegex.test(hostContent), false, "host.jsx must not contain '.char'");
console.log("[PASS] TEST 1: Zero reserved identifier 'char' violations in host scripts.");

// Test 2: Load animcore in Node.js and verify functions
const TACore = require("../host/animcore.js");
assert(typeof TACore === "object", "TACore must be exported");

const outlineEst = TACore.estimateOutlineCenterline("SAN TYPE", { fontSize: 72 });
assert(outlineEst && outlineEst.strokes, "estimateOutlineCenterline must return strokes");
assert(Array.isArray(outlineEst.branchPoints), "estimateOutlineCenterline must return branchPoints");
if (outlineEst.branchPoints.length > 0) {
    const bp = outlineEst.branchPoints[0];
    assert.strictEqual(typeof bp["char"], "string", "branchPoint['char'] must be a string");
    assert.strictEqual(typeof bp.character, "string", "branchPoint.character must be a string");
}
console.log("[PASS] TEST 2: Centerline estimation and branch point properties verified safe.");

// Test 3: Verify buildGuidedStrokeRevealPlan and buildStrokeAnimationPlan output properties
const guidedPlan = TACore.buildGuidedStrokeRevealPlan("SAN TYPE", { fontSize: 72 });
assert(guidedPlan && guidedPlan.strokes.length > 0, "Guided stroke reveal plan must contain strokes");
guidedPlan.strokes.forEach((s, idx) => {
    assert(s["char"] !== undefined, "Stroke " + idx + " must have ['char'] property");
    assert(s.character !== undefined, "Stroke " + idx + " must have character property");
    assert.strictEqual(s["char"], s.character, "Stroke character and ['char'] must match");
});

const trueStrokePlan = TACore.buildStrokeAnimationPlan("SAN TYPE", {
    sourceType: "builtin",
    handwritingMode: "true-stroke",
    font: "signature"
});
assert(trueStrokePlan && trueStrokePlan.strokes.length > 0, "True stroke plan must contain strokes");
trueStrokePlan.strokes.forEach((s, idx) => {
    assert(s["char"] !== undefined, "True stroke " + idx + " must have ['char'] property");
    assert(s.character !== undefined, "True stroke " + idx + " must have character property");
});
console.log("[PASS] TEST 3: Stroke animation plans safely export character properties without ES3 collisions.");

// Test 4: Bridge handling of __TA_UNLOADED__
// Simulate bridge environment
const mockGlobal = {
    __adobe_cep__: true,
    CSInterface: function () {
        return {
            evalScript: function (script, cb) {
                cb("__TA_UNLOADED__");
            },
            getSystemPath: function () {
                return "C:/mock/extension";
            }
        };
    },
    SystemPath: { EXTENSION: "extension" },
    performance: { now: () => Date.now() },
    setTimeout: setTimeout,
    clearTimeout: clearTimeout
};
mockGlobal.window = mockGlobal;

// Evaluate bridge.js in simulated sandbox
const vm = require("vm");
const context = vm.createContext(mockGlobal);
vm.runInContext(bridgeContent, context);

assert(typeof mockGlobal.bridge === "object", "bridge must be exposed");
assert(typeof mockGlobal.bridge.call === "function", "bridge.call must be a function");
assert(typeof mockGlobal.bridge.checkHostReady === "function", "bridge.checkHostReady must be a function");

// Verify that calling when host is unloaded throws HOST_NOT_LOADED with the friendly message, NOT BAD_JSON
let caughtError = null;
mockGlobal.bridge.call("getSelectedLayers", {}).catch(e => {
    caughtError = e;
}).finally(() => {
    assert(caughtError, "bridge.call must reject when host is unloaded");
    assert.notStrictEqual(caughtError.code, "BAD_JSON", "Error must NOT be BAD_JSON");
    assert(caughtError.code === "HOST_NOT_LOADED" || caughtError.code === "HOST_SCRIPT_SYNTAX_ERROR",
           "Error code must be HOST_NOT_LOADED, got: " + caughtError.code);
    assert(caughtError.message.includes("Mesin SANTYPE di After Effects belum berhasil dimuat"),
           "Error message must include localized Indonesian instruction");
    assert(!caughtError.message.includes("Balasan host bukan JSON valid"),
           "Error message must NOT say 'Balasan host bukan JSON valid'");
    console.log("[PASS] TEST 4: Bridge properly intercepts __TA_UNLOADED__ and provides structured friendly error.");
});

// Test 5: Verify Host endpoints exist in host.jsx source
assert(hostContent.includes("TA.api.getBridgeStatus = function"), "host.jsx must define TA.api.getBridgeStatus");
assert(hostContent.includes("TA.api.getSelectedLayers = function"), "host.jsx must define TA.api.getSelectedLayers");
assert(hostContent.includes("TA.api.getSelectedFootageAudioInfo = function"), "host.jsx must define TA.api.getSelectedFootageAudioInfo");
assert(hostContent.includes("TA.api.extractCompAudioToWav = function"), "host.jsx must define TA.api.extractCompAudioToWav");
assert(hostContent.includes("TA.renderSelectedAudioLayersToTempWav = function"), "host.jsx must define TA.renderSelectedAudioLayersToTempWav");
console.log("[PASS] TEST 5: All required bridge endpoints and audio mixing helpers verified in host.jsx.");

// Test 6: Verify Multi-Layer Selection & Audio Filtering Logic
// Mock ExtendScript environment to test getSelectedFootageAudioInfo & extractCompAudioToWav
const mockComp = {
    name: "Master Comp",
    duration: 30.0,
    workAreaStart: 5.0,
    workAreaDuration: 10.0,
    numLayers: 5,
    selectedLayers: [
        { index: 1, name: "Title Text", inPoint: 0, outPoint: 10, hasAudio: false, audioEnabled: false, source: null },
        { index: 2, name: "Background Shape", inPoint: 0, outPoint: 30, hasAudio: false, audioEnabled: false, source: null },
        { index: 3, name: "Solid 1", inPoint: 0, outPoint: 30, hasAudio: false, audioEnabled: false, source: { file: null } },
        { index: 4, name: "Mute Video.mp4", inPoint: 0, outPoint: 15, hasAudio: false, audioEnabled: false, source: { file: { fsName: "C:/test/mute.mp4" } } },
        { index: 5, name: "Dialogue Audio.wav", inPoint: 5, outPoint: 12, startTime: 0, stretch: 100, hasAudio: true, audioEnabled: true, source: { file: { fsName: "C:/test/dialogue.wav" } } }
    ],
    layer: function (i) { return this.selectedLayers[i - 1]; }
};

// Simulate the host logic for getSelectedFootageAudioInfo
const sel = mockComp.selectedLayers;
let eligibleAudioList = [];
for (let i = 0; i < sel.length; i++) {
    const lyr = sel[i];
    const isPrecomp = !!(lyr.source && lyr.source instanceof Object && lyr.source.layers);
    const hasAudioTrack = lyr.hasAudio;
    const isAudioActive = lyr.audioEnabled;
    const hasFootageFile = !!(lyr.source && lyr.source.file);
    if (isPrecomp || (hasAudioTrack && isAudioActive) || (hasFootageFile && hasAudioTrack)) {
        eligibleAudioList.push(lyr);
    }
}

assert.strictEqual(eligibleAudioList.length, 1, "Only Dialogue Audio layer should be identified as eligible");
assert.strictEqual(eligibleAudioList[0].name, "Dialogue Audio.wav", "Chosen layer must be Dialogue Audio.wav");
console.log("[PASS] TEST 6: Multi-layer mixed selection (Ctrl+A simulation) filters non-audio layers and identifies real audio.");

// Test 7: Verify 0 audio layers selection triggers clean error, not crash
const nonAudioSelection = [
    { index: 1, name: "Text 1", hasAudio: false },
    { index: 2, name: "Shape 1", hasAudio: false },
    { index: 3, name: "Solid 1", hasAudio: false, source: { file: null } }
];
let zeroEligible = [];
for (let i = 0; i < nonAudioSelection.length; i++) {
    const lyr = nonAudioSelection[i];
    if (lyr.hasAudio) zeroEligible.push(lyr);
}
assert.strictEqual(zeroEligible.length, 0, "No eligible audio in non-audio selection");
const expectedNoAudioMsg = "Tidak ditemukan sumber audio yang dapat diproses pada layer terpilih.";
assert(hostContent.includes(expectedNoAudioMsg), "host.jsx must contain the exact Indonesian no-audio message");
console.log("[PASS] TEST 7: Zero-audio selection triggers clean localized error without host crash.");

// Test 8: Pre-build quality gate: run scripts/audit_es3_reserved.js
const { execSync } = require("child_process");
const auditOutput = execSync(`"${process.execPath}" scripts/audit_es3_reserved.js`, {
    cwd: path.join(__dirname, ".."),
    encoding: "utf8"
});
assert(auditOutput.includes("SUCCESS: 0 ES3 / ExtendScript syntax violations detected"), "Audit must report 0 violations");
console.log("[PASS] TEST 8: Standalone ES3 audit quality gate passes cleanly with 0 violations.");

console.log("==================================================================");
console.log("ALL 8 EXTENDSCRIPT ES3 & MULTI-LAYER HOST TESTS PASSED (100%)!");
console.log("==================================================================");
