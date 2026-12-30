const fs = require('fs');
const p = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/worker.js';
let w = fs.readFileSync(p, 'utf8');

w = w.replaceAll("Test Ping Berhasil (Gumroad)", "Test Ping Received (Gumroad)");
w = w.replaceAll("Webhook Gumroad terhubung sempurna! Test ping berhasil diterima", "Gumroad webhook connected! Test ping received");
w = w.replaceAll('<html lang="id">', '<html lang="en">');
w = w.replaceAll("License Key berhasil disalin ke clipboard!", "License keys copied to clipboard!");
w = w.replaceAll("Berhasil membuat \\${res.keys.length} lisensi!", "Successfully created \\${res.keys.length} licenses!");

fs.writeFileSync(p, w, 'utf8');
console.log('Cleaned all remaining lines in worker.js.');
