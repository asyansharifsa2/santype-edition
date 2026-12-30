const fs = require("fs");
const path = require("path");

const repoDir = path.resolve(__dirname, "..");
const installedDir = "C:\\Users\\ADMIN\\AppData\\Roaming\\Adobe\\CEP\\extensions\\TextAnimator";
const distroExtractedDir = "C:\\Users\\ADMIN\\Documents\\Asyan\\Text Animator\\SANTYPE-EDITION-OFFLINE-AI";

if (!fs.existsSync(installedDir)) {
    console.error("Installed extension directory does not exist: " + installedDir);
    process.exit(1);
}

const filesToSync = [
    ".debug",
    "CSXS/manifest.xml",
    "index.html",
    "Install-Windows.bat",
    "Install-Mac.command",
    "host/host.jsx",
    "host/animcore.js",
    "js/bridge.js",
    "js/edition.js",
    "js/speechToText.js",
    "js/handwritingEngine.js",
    "js/hoverProps.js",
    "js/hoverTextEngine.js",
    "js/textMorphEngine.js",
    "js/ui.js",
    "js/app.js",
    "js/preview.js",
    "js/licenseGuard.js",
    "css/style.css",
    "test-hover-phase1.html",
    "test-handwriting-phase1.html"
];

const obsoleteLicensePaths = [
    "activation.html",
    "css/activation.css",
    "js/activation.js",
    "js/security"
];

obsoleteLicensePaths.forEach(function (relPath) {
    const dest = path.join(installedDir, relPath);
    if (fs.existsSync(dest)) {
        fs.rmSync(dest, { recursive: true, force: true });
        console.log("Removed obsolete license path from installed extension: " + relPath);
    }
});

filesToSync.forEach(function (relPath) {
    const src = path.join(repoDir, relPath);
    const dest = path.join(installedDir, relPath);
    if (fs.existsSync(src)) {
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(src, dest);
        console.log("Synchronized installed file: " + relPath);
        if (fs.existsSync(distroExtractedDir)) {
            const distroDest = path.join(distroExtractedDir, relPath);
            fs.mkdirSync(path.dirname(distroDest), { recursive: true });
            fs.copyFileSync(src, distroDest);
            console.log("Synchronized distro extracted file: " + relPath);
        }
    } else {
        console.warn("File not found in repo: " + src);
    }
});

console.log("Installed extension and extracted distribution folder synchronized successfully.");
