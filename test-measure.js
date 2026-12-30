const { execFileSync } = require('child_process');
const fs = require('fs');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const html = `<!DOCTYPE html>
<html>
<head>
<style>
  html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; }
  .shell { width: 100%; height: 100%; display: flex; zoom: 1.25; }
  .side { width: 180px; background: #222; }
  .main { flex: 1; background: #333; }
</style>
</head>
<body>
  <div class="shell" id="s">
    <div class="side">Side</div>
    <div class="main" id="m">Main</div>
  </div>
  <script>
    const s = document.getElementById('s');
    const b = document.body;
    console.log('BODY:', b.clientWidth, b.clientHeight, 'scrollWidth:', b.scrollWidth, 'scrollHeight:', b.scrollHeight);
    console.log('SHELL rect:', s.getBoundingClientRect().width, s.getBoundingClientRect().height);
    console.log('SHELL client:', s.clientWidth, s.clientHeight);
  </script>
</body>
</html>`;

fs.writeFileSync('C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/test-measure.html', html);
const res = execFileSync(edge, [
  '--headless',
  '--disable-gpu',
  '--window-size=800,600',
  '--dump-dom',
  'file:///C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/test-measure.html'
], { encoding: 'utf8' });
console.log('Executed measure test');
