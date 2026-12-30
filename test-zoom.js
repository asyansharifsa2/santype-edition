const { execFileSync } = require('child_process');
const fs = require('fs');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const html = `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; }
  .shell { width: 100%; height: 100%; display: flex; zoom: 1.25; }
  .side { width: 180px; background: #222; color: #fff; padding: 10px; }
  .main { flex: 1; background: #333; color: #fff; padding: 10px; overflow-y: auto; }
  .card { background: #444; padding: 15px; margin-bottom: 10px; }
</style>
</head>
<body>
  <div class="shell">
    <div class="side">Sidebar Menu</div>
    <div class="main">
      <div class="card">Card 1 Content with Text</div>
      <div class="card">Card 2 Content with Text</div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync('C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/test-zoom-test.html', html);
const out = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/test-zoom-test.png';
execFileSync(edge, [
  '--headless',
  '--disable-gpu',
  '--window-size=800,600',
  '--screenshot=' + out,
  'file:///C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/test-zoom-test.html'
]);
console.log('Test zoom on shell created:', fs.existsSync(out), fs.statSync(out).size);
