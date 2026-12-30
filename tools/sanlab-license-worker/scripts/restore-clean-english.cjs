const fs = require('fs');
const p = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/worker.js';

let w = fs.readFileSync(p, 'utf8');

// 1. Set default settings in English
w = w.replace(
  "guide_title: 'Panduan Aktivasi SANTYPE di Adobe After Effects',",
  "guide_title: 'Adobe After Effects & Premiere Pro Activation Guide',"
);
w = w.replace(
  "step_1_title: 'Buka Panel SANTYPE di After Effects',",
  "step_1_title: 'Open Extension Panel in After Effects',",
);
w = w.replace(
  "step_1_desc: 'Jalankan Adobe After Effects, lalu buka menu Window > Extensions > SANTYPE.',",
  "step_1_desc: 'Launch Adobe After Effects, then open Window > Extensions > SANTYPE.',",
);
w = w.replace(
  "step_2_title: 'Salin Machine ID Perangkat',",
  "step_2_title: 'Copy Machine Request Code',",
);
w = w.replace(
  "step_2_desc: 'Klik ikon Gembok atau menu Settings di panel, lalu klik [Salin Code] untuk menyalin Machine ID Anda (format: SANT-XXXX-XXXX).',",
  "step_2_desc: 'Click Settings or the Lock icon in the panel, then click [Copy Code] next to your Request Code (format: SAN-HWID-XXXX-XXXX).',",
);
w = w.replace(
  "step_3_title: 'Generate Offline Unlock Code',",
  "step_3_title: 'Generate Offline Unlock Code',",
);
w = w.replace(
  "step_3_desc: 'Masukkan License Key dan Machine ID pada formulir di sebelah kiri, lalu klik Generate Unlock Code.',",
  "step_3_desc: 'Enter your License Key and Machine ID in the form on the left, then click Generate Unlock Code.',",
);
w = w.replace(
  "step_4_title: 'Buka Kunci Panel Tanpa Internet',",
  "step_4_title: 'Unlock Panel Permanently',",
);
w = w.replace(
  "step_4_desc: 'Salin kode UNLK-XXXX-XXXX-XXXX yang muncul dan tempelkan ke panel After Effects. Panel langsung aktif permanen!',",
  "step_4_desc: 'Copy the UNLK-XXXX-XXXX-XXXX code and paste it into the After Effects panel. Your extension activates permanently!',",
);

// 2. Set HTML lang="en"
w = w.replace('<html lang="id">', '<html lang="en">');

// 3. Remove the btnLangToggle button
w = w.replace('<button type="button" class="btn-lang" id="btnLangToggle">EN</button>', '');

// 4. Update the HTML elements directly in English
w = w.replace(
  '<h1 class="card-title" id="txtCardTitle">${ICONS.key} Tukar Kode Lisensi (Self-Service)</h1>',
  '<h1 class="card-title" id="txtCardTitle">${ICONS.key} License Activation Portal</h1>'
);
w = w.replace(
  '<p class="card-subtitle" id="txtCardSub">Generate Offline Unlock Code resmi untuk After Effects Anda. 100% aman untuk mesin tanpa koneksi internet atau firewall-blocked.</p>',
  '<p class="card-subtitle" id="txtCardSub">Generate official offline unlock codes for Adobe After Effects. 100% operational in air-gapped or firewall-restricted studios.</p>'
);
w = w.replace(
  '<label class="form-label" for="inpLicenseKey" id="lblKey">License Key / Kode Pembelian</label>',
  '<label class="form-label" for="inpLicenseKey" id="lblKey">License Key / Purchase Key</label>'
);
w = w.replace(
  '<label class="form-label" for="inpMachineId" id="lblHwid">Machine ID (Request Code dari After Effects)</label>',
  '<label class="form-label" for="inpMachineId" id="lblHwid">Machine ID (Request Code from After Effects)</label>'
);
w = w.replace(
  '<input type="text" id="inpLicenseKey" class="form-input" placeholder="contoh: SAN-XXXX-XXXX atau Gumroad Key" required autocomplete="off" spellcheck="false">',
  '<input type="text" id="inpLicenseKey" class="form-input" placeholder="e.g. SAN-XXXX-XXXX or Gumroad Key" required autocomplete="off" spellcheck="false">'
);
w = w.replace(
  '<input type="text" id="inpMachineId" class="form-input" placeholder="contoh: SANT-9723-A433-A5E95C3F" required autocomplete="off" spellcheck="false">',
  '<input type="text" id="inpMachineId" class="form-input" placeholder="e.g. SAN-HWID-9723A433-A5E95C3F" required autocomplete="off" spellcheck="false">'
);
w = w.replace('<span id="lblPaste1">Tempel</span>', '<span id="lblPaste1">Paste</span>');
w = w.replace('<span id="lblPaste2">Tempel</span>', '<span id="lblPaste2">Paste</span>');
w = w.replace('<span id="copyLabel">Salin Kode</span>', '<span id="copyLabel">Copy Code</span>');
w = w.replace(
  '<div class="stores-title" id="lblOfficialStores">Toko &amp; Distributor Resmi</div>',
  '<div class="stores-title" id="lblOfficialStores">Official Verified Stores</div>'
);

// 5. Update the script section to be pure English without the dual-dictionary toggle bug
const oldScriptStart = "    // Language Dictionary\n    let currentLang = localStorage.getItem('santype_portal_lang') || 'ID';";
const oldScriptEnd = "    applyLang(currentLang);";

const newCleanScript = `    // Pure English Configuration
    try {
      localStorage.removeItem('santype_portal_lang');
    } catch(e) {}`;

const scriptStartIndex = w.indexOf(oldScriptStart);
const scriptEndIndex = w.indexOf(oldScriptEnd);

if (scriptStartIndex !== -1 && scriptEndIndex !== -1) {
  w = w.slice(0, scriptStartIndex) + newCleanScript + w.slice(scriptEndIndex + oldScriptEnd.length);
}

// Update submit handler texts to pure English
w = w.replace("const d = DICT[currentLang];", "");
w = w.replace(
  "btnSubmit.innerHTML = '${ICONS.refresh} <span>' + d.verifying + '</span>';",
  "btnSubmit.innerHTML = '${ICONS.refresh} <span>Verifying...</span>';"
);
w = w.replace(
  "resultHead.innerHTML = d.successHead;\n          resultBody.innerHTML = d.successBody;",
  "resultHead.innerHTML = '${ICONS.check} License Verified & Active';\n          resultBody.innerHTML = 'Your offline unlock certificate has been generated. Copy the code below and paste it into the After Effects panel.';"
);
w = w.replace(
  "resultHead.innerHTML = d.errHead;\n          resultBody.innerHTML = data.error || 'Terjadi kesalahan saat memverifikasi lisensi.';",
  "resultHead.innerHTML = '${ICONS.alertTriangle} Activation Failed';\n          resultBody.innerHTML = data.error || 'The entered License Key or Machine Request Code could not be verified.';"
);
w = w.replace(
  "resultHead.innerHTML = d.netErrHead;\n        resultBody.innerHTML = d.netErrBody;",
  "resultHead.innerHTML = '${ICONS.alertTriangle} Connection Error';\n        resultBody.innerHTML = 'Unable to connect to verification server. Please check your internet connection.';"
);
w = w.replace(
  "btnSubmit.innerHTML = '${ICONS.key} <span>' + d.btnSubmit + '</span>';",
  "btnSubmit.innerHTML = '${ICONS.key} <span>Generate Unlock Code</span>';"
);
w = w.replace(
  "const d = DICT[currentLang];\n      copyLabel.textContent = d.copied;\n      setTimeout(() => { copyLabel.textContent = d.copyBtn; }, 2000);",
  "copyLabel.textContent = 'Copied!';\n      setTimeout(() => { copyLabel.textContent = 'Copy Code'; }, 2000);"
);

// Also update API error responses in /api/activate to English
w = w.replace(
  "error: 'License key dan Machine ID wajib diisi.'",
  "error: 'License Key and Machine ID are required.'"
);
w = w.replace(
  "error: 'License Key tidak ditemukan. Pastikan Anda memasukkan kode yang benar dari email pembelian.'",
  "error: 'License Key not found. Please verify your purchase key from your order confirmation email.'"
);
w = w.replace(
  "error: 'Lisensi ini telah dinonaktifkan (BANNED). Silakan hubungi support @sanlab.studio jika ini adalah kesalahan.'",
  "error: 'This license has been suspended. Please contact @sanlab.studio support for assistance.'"
);
w = w.replace(
  "error: `Batas maksimal ${license.max_devices} perangkat telah tercapai. Hubungi @sanlab.studio di Instagram jika Anda berganti komputer.`",
  "error: `Maximum device limit of ${license.max_devices} reached. Contact @sanlab.studio on Instagram if you upgraded your machine.`"
);

fs.writeFileSync(p, w, 'utf8');
console.log('Restored original layout in clean English!');
