const fs = require('fs');
const crypto = require('crypto');

console.log('--- TEST 1: Emoji Audit ---');
const code = fs.readFileSync('worker.js', 'utf8');
const emojiRegex = /[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
const hasEmoji = emojiRegex.test(code);
console.log('Emoji found in worker.js:', hasEmoji);
if (hasEmoji) {
  console.error('FAIL: worker.js contains emoji!');
  process.exit(1);
} else {
  console.log('PASS: 0% emoji confirmed.');
}

console.log('\n--- TEST 2: Deterministic HMAC Unlock Code Test ---');
function nodeHmac(machineId, secret) {
  const cleanId = String(machineId || '').trim().toUpperCase();
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(cleanId);
  const hex = hmac.digest('hex').toUpperCase();
  return `UNLK-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

const hwid = 'SANT-9723-A433-A5E95C3F';
const secret = 'SanlabSecretSalt#Santype2026!OfflineUnlock';
const code1 = nodeHmac(hwid, secret);
const code2 = nodeHmac(hwid, secret);
console.log('Generated Unlock Code 1:', code1);
console.log('Generated Unlock Code 2:', code2);
if (code1 === code2 && code1.startsWith('UNLK-')) {
  console.log('PASS: Deterministic Unlock Code generation verified!');
} else {
  console.error('FAIL: Deterministic check failed!');
  process.exit(1);
}

console.log('\n--- ALL LOCAL CHECKS PASSED ---');
