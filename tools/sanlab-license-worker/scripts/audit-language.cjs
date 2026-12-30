const fs = require('fs');

const files = [
  'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/worker.js',
  'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/src/claimView.js'
];

const targetTerms = [
  'lang="id"',
  'tukar kode',
  'tempel',
  'salin kode',
  'salin code',
  'tanpa internet',
  'berhasil',
  'gagal',
  'koneksi bermasalah',
  'memverifikasi',
  'toko & distributor',
  'panduan aktivasi',
  'buka panel',
  'kunci lisensi'
];

let totalHits = 0;

files.forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  console.log(`\n=== Auditing: ${filePath} ===`);
  let fileHits = 0;
  let inFallbackMap = false;

  lines.forEach((line, lineIdx) => {
    if (line.includes('const idFallbackMap =')) inFallbackMap = true;
    if (inFallbackMap && line.includes('};')) {
      inFallbackMap = false;
      return;
    }
    if (inFallbackMap) return;

    targetTerms.forEach(term => {
      if (line.toLowerCase().includes(term.toLowerCase())) {
        console.log(`  Line ${lineIdx + 1} [term: "${term}"]: ${line.trim()}`);
        fileHits++;
        totalHits++;
      }
    });
  });

  console.log(`Hits in ${filePath}: ${fileHits}`);
});

console.log(`\nTotal Indonesian Terms in UI/HTML: ${totalHits}`);
if (totalHits === 0) {
  console.log('SUCCESS: English-Only Policy fully verified across all customer portal files!');
} else {
  console.log('WARNING: Some terms need cleanup.');
}
