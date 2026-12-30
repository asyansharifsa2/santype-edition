const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const logoDir = 'C:\\Users\\ADMIN\\.gemini\\antigravity\\scratch\\SANTYPE-RC2\\assets\\logo';
const brainDir = 'C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\4fc84da3-84c2-4a17-b636-3a773ab0c440';

const targets = [
    { svg: 'santype-logo-simple-primary.svg', png: 'santype-logo-simple-primary.png' },
    { svg: 'santype-logo-simple-cyber.svg', png: 'santype-logo-simple-cyber.png' },
    { svg: 'santype-logo-simple-flat.svg', png: 'santype-logo-simple-flat.png' }
];

async function run() {
    for (const item of targets) {
        const svgPath = path.join(logoDir, item.svg);
        const pngPath = path.join(logoDir, item.png);
        const url = 'file:///' + svgPath.replace(/\\/g, '/');

        // Create an HTML wrapper to ensure 1080x1080 viewport without margins
        const htmlContent = `<!DOCTYPE html>
<html>
<head>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1080px; height: 1080px; overflow: hidden; background: #000; }
  img { width: 1080px; height: 1080px; display: block; }
</style>
</head>
<body>
<img src="${url}">
</body>
</html>`;
        const tempHtml = path.join(logoDir, '_temp_' + item.png.replace('.png', '.html'));
        fs.writeFileSync(tempHtml, htmlContent, 'utf8');
        const tempUrl = 'file:///' + tempHtml.replace(/\\/g, '/');

        await new Promise((resolve) => {
            const args = [
                '--headless',
                '--disable-gpu',
                '--hide-scrollbars',
                '--window-size=1080,1080',
                `--screenshot=${pngPath}`,
                tempUrl
            ];
            execFile(edgePath, args, (err, stdout, stderr) => {
                if (err) console.error('Error rendering ' + item.png + ':', err);
                else console.log('Successfully rendered: ' + pngPath);
                try { fs.unlinkSync(tempHtml); } catch (e) {}
                resolve();
            });
        });

        // Also copy to brain dir for markdown viewing
        const brainPng = path.join(brainDir, item.png);
        if (fs.existsSync(pngPath)) {
            fs.copyFileSync(pngPath, brainPng);
            console.log('Copied to brain: ' + brainPng);
        }
        const brainSvg = path.join(brainDir, item.svg);
        if (fs.existsSync(svgPath)) {
            fs.copyFileSync(svgPath, brainSvg);
        }
    }
}

run();
