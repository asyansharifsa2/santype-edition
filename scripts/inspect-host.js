const fs = require('fs');
const host = fs.readFileSync('C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/host/host.jsx', 'utf8');
const lines = host.split('\n');
console.log('host.jsx line count:', lines.length);

lines.forEach((l, idx) => {
  if (l.includes('TA.call =') || l.includes('function call(') || l.includes('switch (name)') || l.includes('switch (cmd)')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
