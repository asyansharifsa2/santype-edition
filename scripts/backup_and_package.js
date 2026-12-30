const fs = require("fs");
const path = require("path");

const dest = "C:\\Users\\ADMIN\\Documents\\Asyan\\Text Animator";
const backupDir = path.join(dest, "backups");
if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
}

["SANTYPE-EDITION-STANDARD.zip", "SANTYPE-EDITION-OFFLINE-AI.zip"].forEach(function (f) {
    const src = path.join(dest, f);
    if (fs.existsSync(src)) {
        const bak = path.join(backupDir, f.replace(".zip", "_backup_pre_reserved_fix.zip"));
        fs.copyFileSync(src, bak);
        console.log("Backed up: " + f + " -> " + bak);
    }
});
