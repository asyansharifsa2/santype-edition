// Restores js/app.js from git or clean backup and injects clean buildHandwritingFxTool
const fs = require('fs');
const path = require('path');

const rawToolCode = fs.readFileSync(path.join(__dirname, 'integrate_app_handwriting_v2.js'), 'utf8');

// Extract strictly from "function buildHandwritingFxTool" to line 812 "}"
const realToolCode = rawToolCode.substring(
    rawToolCode.indexOf('function buildHandwritingFxTool'),
    rawToolCode.indexOf('mount.appendChild(page);\n            refreshGuideStrokes();\n            updateUI();\n        }') + 'mount.appendChild(page);\n            refreshGuideStrokes();\n            updateUI();\n        }'.length
);

console.log("Extracted clean tool code length:", realToolCode.length);

// Check brace balance of realToolCode
let openB = 0;
for (let c of realToolCode) {
    if (c === '{') openB++;
    else if (c === '}') openB--;
}
console.log("Clean tool code brace balance:", openB);

// Now apply to js/app.js
const appPath = path.join(__dirname, '../js/app.js');
let appCode = fs.readFileSync(appPath, 'utf8');

const startMarker = '        function buildHandwritingFxTool(mount) {';
const endMarker = '        // 2. Text Morph Tool Builder (12 methods)';

const startIdx = appCode.indexOf(startMarker);
const endIdx = appCode.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
    console.error("Could not find markers in js/app.js");
    process.exit(1);
}

appCode = appCode.substring(0, startIdx) + "        " + realToolCode + "\n\n" + appCode.substring(endIdx);
fs.writeFileSync(appPath, appCode, 'utf8');
console.log("Applied clean tool to js/app.js");
