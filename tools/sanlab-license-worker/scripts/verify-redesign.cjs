const fs = require('fs');
const p = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/worker.js';
const content = fs.readFileSync(p, 'utf8');

const checks = [
  '<html lang="en">',
  'SANTYPE — License Activation Portal',
  'Activate License',
  'Offline Capable',
  'inpLicenseKey',
  'inpMachineId',
  'btnSubmit',
  'resultBox',
  'outUnlockCode',
  'btnCopyCode',
  'btnDownloadLic',
  'Adobe After Effects & Premiere Pro Activation Guide',
  'role="status"',
  'aria-live="polite"',
  '@sanlab.studio'
];

let allPassed = true;
checks.forEach(c => {
  const found = content.includes(c);
  console.log((found ? '✓ PASS: ' : '✗ FAIL: ') + c);
  if (!found) allPassed = false;
});

if (allPassed) {
  console.log('\nAll 15 design & accessibility checkpoints successfully verified!');
} else {
  console.log('\nSome checkpoints failed.');
  process.exit(1);
}
