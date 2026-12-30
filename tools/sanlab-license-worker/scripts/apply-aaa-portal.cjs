const fs = require('fs');

const workerPath = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/worker.js';
const newPortalPath = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/scripts/new-customer-portal.js';

let workerContent = fs.readFileSync(workerPath, 'utf8');
const newPortalCode = fs.readFileSync(newPortalPath, 'utf8');

const startIndex = workerContent.indexOf('// SECTION A: CUSTOMER ACTIVATOR');
const sectionAStart = workerContent.lastIndexOf('// =====', startIndex);
const sectionBIndex = workerContent.indexOf('// SECTION B: CLIENT & WEB ACTIVATION API');
const sectionBStart = workerContent.lastIndexOf('// =====', sectionBIndex);

if (sectionAStart === -1 || sectionBStart === -1) {
  throw new Error('Could not find markers in worker.js');
}

workerContent = workerContent.slice(0, sectionAStart) + newPortalCode + '\n\n' + workerContent.slice(sectionBStart);
fs.writeFileSync(workerPath, workerContent, 'utf8');

console.log('Successfully upgraded worker.js with AAA Studio Gateway interface!');
