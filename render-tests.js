const { execFileSync } = require('child_process');
const fs = require('fs');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

function capture(name, width, height, scriptToInject) {
  const htmlPath = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/index.html';
  let html = fs.readFileSync(htmlPath, 'utf8');
  if (scriptToInject) {
    html = html.replace('</body>', `<script>${scriptToInject}</script></body>`);
  }
  const tmpHtml = `C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/temp-${name}.html`;
  fs.writeFileSync(tmpHtml, html);
  const outPng = `C:/Users/ADMIN/.gemini/antigravity/brain/4fc84da3-84c2-4a17-b636-3a773ab0c440/render-${name}.png`;
  execFileSync(edge, [
    '--headless',
    '--disable-gpu',
    `--window-size=${width},${height}`,
    `--screenshot=${outPng}`,
    `file:///${tmpHtml}`
  ]);
  fs.unlinkSync(tmpHtml);
  console.log(`Rendered ${name}: ${fs.existsSync(outPng)} (${fs.statSync(outPng).size} bytes)`);
}

// 1. Intro Animation with Zoom 1.0 at 1000x700
capture('intro-100', 1000, 700, `
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      const btn = document.querySelector('[data-tool="intro"]');
      if (btn) btn.click();
    }, 150);
  });
`);

// 2. Intro Animation with Zoom 1.3 at 1000x700
capture('intro-130', 1000, 700, `
  localStorage.setItem('santype_ui_zoom', '1.3');
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      const btn = document.querySelector('[data-tool="intro"]');
      if (btn) btn.click();
    }, 150);
  });
`);

// 3. Intro Animation with Zoom 1.3 at 600x700 (narrow)
capture('intro-130-narrow', 600, 700, `
  localStorage.setItem('santype_ui_zoom', '1.3');
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      const btn = document.querySelector('[data-tool="intro"]');
      if (btn) btn.click();
    }, 150);
  });
`);

// 4. Stylize Studio with Zoom 1.2 at 1000x700
capture('stylize-120', 1000, 700, `
  localStorage.setItem('santype_ui_zoom', '1.2');
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      const btn = document.querySelector('[data-tool="stylize"]');
      if (btn) btn.click();
    }, 150);
  });
`);
