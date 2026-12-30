const fs = require('fs');
const path = require('path');
const https = require('https');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchUrl(res.headers.location).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error('HTTP ' + res.statusCode + ' for ' + url));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

async function install() {
  const baseSkillsDir = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/.agents/skills';
  if (!fs.existsSync(baseSkillsDir)) fs.mkdirSync(baseSkillsDir, { recursive: true });

  console.log('[1] Installing anthropics/skills -> frontend-design...');
  const feDesignMd = await fetchUrl('https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md');
  const feDir = path.join(baseSkillsDir, 'frontend-design');
  if (!fs.existsSync(feDir)) fs.mkdirSync(feDir, { recursive: true });
  fs.writeFileSync(path.join(feDir, 'SKILL.md'), feDesignMd, 'utf8');
  console.log('✓ frontend-design installed (' + feDesignMd.length + ' bytes)');

  console.log('[2] Installing emilkowalski/skills -> emil-design-eng...');
  const emilMd = await fetchUrl('https://raw.githubusercontent.com/emilkowalski/skills/main/skills/emil-design-eng/SKILL.md');
  const emilDir = path.join(baseSkillsDir, 'emil-design-eng');
  if (!fs.existsSync(emilDir)) fs.mkdirSync(emilDir, { recursive: true });
  fs.writeFileSync(path.join(emilDir, 'SKILL.md'), emilMd, 'utf8');
  console.log('✓ emil-design-eng installed (' + emilMd.length + ' bytes)');

  console.log('[3] Installing vercel-labs/agent-skills -> web-design-guidelines...');
  const vercelMd = await fetchUrl('https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/web-design-guidelines/SKILL.md');
  const vercelDir = path.join(baseSkillsDir, 'web-design-guidelines');
  if (!fs.existsSync(vercelDir)) fs.mkdirSync(vercelDir, { recursive: true });
  fs.writeFileSync(path.join(vercelDir, 'SKILL.md'), vercelMd, 'utf8');
  console.log('✓ web-design-guidelines installed (' + vercelMd.length + ' bytes)');

  console.log('[4] Installing Leonxlnx/taste-skill -> taste-skill & design-taste-frontend...');
  const tasteMd = await fetchUrl('https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/SKILL.md');
  
  // Taste Frontend Design
  const tasteDir = path.join(baseSkillsDir, 'design-taste-frontend');
  if (!fs.existsSync(tasteDir)) fs.mkdirSync(tasteDir, { recursive: true });
  fs.writeFileSync(path.join(tasteDir, 'SKILL.md'), tasteMd, 'utf8');

  // Redesign Existing Projects
  const redesignDir = path.join(baseSkillsDir, 'redesign-existing-projects');
  if (!fs.existsSync(redesignDir)) fs.mkdirSync(redesignDir, { recursive: true });
  const redesignHeader = '---\nname: redesign-existing-projects\ndescription: Taste Skill framework for auditing and redesigning existing web projects to eliminate AI slop, establish strong typographic hierarchy, and craft premium SaaS interfaces.\n---\n\n# Redesign Existing Projects (Taste Skill Protocol)\n\n';
  fs.writeFileSync(path.join(redesignDir, 'SKILL.md'), redesignHeader + tasteMd, 'utf8');
  console.log('✓ taste skills installed (' + tasteMd.length + ' bytes)');

  // Also duplicate to SANTYPE-RC2/.agents/skills so both directories have complete skill access
  const rc2Agents = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/.agents';
  fs.cpSync('C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/.agents', rc2Agents, { recursive: true });
  console.log('✓ Synchronized all skills to SANTYPE-RC2/.agents/skills');
}

install().then(() => console.log('ALL SKILLS INSTALLED SUCCESSFULLY')).catch(console.error);
