/**
 * SANTYPE EDITION (Offline AI) — Hardened Gumroad Release Builder (AE + Premiere Pro Separated)
 *
 * Strictly leaves all source files untouched and outputs into `dist/`:
 *   - dist/SANTYPE-AE-HARDENED/
 *   - dist/SANTYPE-PREMIERE-PRO-HARDENED/
 *   - dist/SANTYPE-AE-OFFLINE-AI-v<version>.zip
 *   - dist/SANTYPE-PREMIERE-PRO-OFFLINE-AI-v<version>.zip
 *   - (If > 250 MB) Split Gumroad ZIPs:
 *       * dist/SANTYPE-AE-CORE-PANEL-v<version>.zip
 *       * dist/SANTYPE-PREMIERE-PRO-CORE-PANEL-v<version>.zip
 *       * dist/SANTYPE-AI-MODELS-BINARIES-v<version>.zip
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const DIST_ROOT = path.join(ROOT, "dist");
const DIST_AE = path.join(DIST_ROOT, "SANTYPE-AE-HARDENED");
const DIST_PPRO = path.join(DIST_ROOT, "SANTYPE-PREMIERE-PRO-HARDENED");

let VERSION = "1.1.2";
try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
    if (pkg && pkg.version) VERSION = String(pkg.version).trim();
} catch (_) {}

let JavaScriptObfuscator = null;
try {
    JavaScriptObfuscator = require("javascript-obfuscator");
} catch (_) {
    console.error("[FATAL] javascript-obfuscator is required. Run: npm install --save-dev javascript-obfuscator");
    process.exit(1);
}

function ensureDir(dir) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function cleanDir(dir) {
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
}

const EXCLUDE_ROOT_DIRS = new Set([
    ".git", ".agents", ".ai-knowledge", ".santype", "tests", "scripts",
    "node_modules", "dist", "docs", "diagrams", "santype-business", "tools"
]);

const EXCLUDE_FILES = new Set([
    ".debug", "package.json", "package-lock.json", "skills-lock.json",
    "render-tests.js", "Enable-Debug-Mode.bat"
]);

function copyFiltered(srcDir, dstDir, isRoot) {
    ensureDir(dstDir);
    const entries = fs.readdirSync(srcDir, { withFileTypes: true });
    for (const ent of entries) {
        const name = ent.name;
        if (isRoot && EXCLUDE_ROOT_DIRS.has(name)) continue;
        if (EXCLUDE_FILES.has(name) || name.endsWith(".md") || name.endsWith(".patch") || name.startsWith("test-")) {
            continue;
        }
        const s = path.join(srcDir, name);
        const d = path.join(dstDir, name);
        if (ent.isDirectory()) {
            copyFiltered(s, d, false);
        } else if (ent.isFile()) {
            fs.copyFileSync(s, d);
        }
    }
}

function stripHostEs3Safe(code) {
    return code
        .replace(/^[ \t]*\/\/[^\r\n]*\r?\n?/gm, "")
        .replace(/[ \t]+$/gm, "")
        .replace(/\n{2,}/g, "\n");
}

function obfuscateHighSecurity(code, isLargeFile) {
    const opts = {
        compact: true,
        controlFlowFlattening: true,
        controlFlowFlatteningThreshold: isLargeFile ? 0.4 : 0.65,
        deadCodeInjection: true,
        deadCodeInjectionThreshold: isLargeFile ? 0.1 : 0.2,
        disableConsoleOutput: true,
        identifierNamesGenerator: "hexadecimal",
        selfDefending: true,
        stringArray: true,
        stringArrayEncoding: ["rc4"],
        stringArrayThreshold: isLargeFile ? 0.75 : 0.85,
        unicodeEscapeSequence: false
    };
    return JavaScriptObfuscator.obfuscate(code, opts).getObfuscatedCode();
}

function sha256File(filePath) {
    return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function createZipFromDir(sourceDir, outZipPath) {
    if (fs.existsSync(outZipPath)) fs.unlinkSync(outZipPath);
    const psCmd = [
        "Add-Type -AssemblyName System.IO.Compression.FileSystem;",
        `[System.IO.Compression.ZipFile]::CreateFromDirectory('${sourceDir.replace(/'/g, "''")}', '${outZipPath.replace(/'/g, "''")}', [System.IO.Compression.CompressionLevel]::Optimal, $true)`
    ].join(" ");
    cp.execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", psCmd], { stdio: "inherit" });
}

function formatMB(bytes) {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function writeEditionConfig(targetDir, cfg) {
    const content = [
        "(function (root) {",
        '    "use strict";',
        "    root.SANTYPE_EDITION = " + JSON.stringify(cfg, null, 4) + ";",
        '})(typeof window !== "undefined" ? window : this);',
        ""
    ].join("\n");
    const edPath = path.join(targetDir, "js", "edition.js");
    fs.writeFileSync(edPath, obfuscateHighSecurity(content, false), "utf8");
    cp.execFileSync(process.execPath, ["--check", edPath]);
}

function configureManifestHost(targetDir, hostType) {
    const manifestPath = path.join(targetDir, "CSXS", "manifest.xml");
    let xml = fs.readFileSync(manifestPath, "utf8");
    const hostLine = hostType === "PPRO"
        ? '      <Host Name="PPRO" Version="[14.0,99.9]" />'
        : '      <Host Name="AEFT" Version="[22.0,99.9]" />';
    xml = xml.replace(/<HostList>[\s\S]*?<\/HostList>/i, `<HostList>\n${hostLine}\n    </HostList>`);
    fs.writeFileSync(manifestPath, xml, "utf8");
}

function writeIntegrityManifest(targetDir) {
    const jsDir = path.join(targetDir, "js");
    const hostDir = path.join(targetDir, "host");
    const protectedRelPaths = ["index.html", "CSXS/manifest.xml"];
    for (const fname of fs.readdirSync(jsDir).sort()) {
        if (fname.endsWith(".js") && fname !== "integrity.js") {
            protectedRelPaths.push("js/" + fname);
        }
    }
    for (const hname of fs.readdirSync(hostDir).sort()) {
        const hp = path.join(hostDir, hname);
        if (fs.statSync(hp).isFile()) {
            protectedRelPaths.push("host/" + hname);
        }
    }
    const manifest = {};
    for (const rel of protectedRelPaths) {
        const fp = path.join(targetDir, rel);
        if (fs.existsSync(fp)) {
            manifest[rel] = sha256File(fp);
        }
    }
    const integrityPath = path.join(jsDir, "integrity.js");
    const rawInt = "(function(g){g.__SANT_HARDENED__=true;g.__SANT_INTEGRITY__=" + JSON.stringify(manifest) + ";})(typeof window!=='undefined'?window:global);\n";
    fs.writeFileSync(integrityPath, obfuscateHighSecurity(rawInt, false), "utf8");
    cp.execFileSync(process.execPath, ["--check", integrityPath]);
    return Object.keys(manifest).length;
}

function createCoreOnlyZip(sourceDistDir, outZipPath) {
    const stage = path.join(DIST_ROOT, "_stage_core_tmp");
    cleanDir(stage);
    for (const ent of fs.readdirSync(sourceDistDir, { withFileTypes: true })) {
        if (ent.name === "bin" || ent.name === "models") continue;
        fs.cpSync(path.join(sourceDistDir, ent.name), path.join(stage, ent.name), { recursive: true });
    }
    createZipFromDir(stage, outZipPath);
    fs.rmSync(stage, { recursive: true, force: true });
}

console.log("=== Building Hardened SANTYPE EDITION (Offline AI) v" + VERSION + " [AE + PPRO Separated] ===");
ensureDir(DIST_ROOT);
// Clean previous zip/dist outputs cleanly
for (const entry of fs.readdirSync(DIST_ROOT)) {
    if (entry.endsWith(".zip") || entry === "SANTYPE-EDITION-HARDENED" || entry === "SANTYPE-AE-HARDENED" || entry === "SANTYPE-PREMIERE-PRO-HARDENED") {
        fs.rmSync(path.join(DIST_ROOT, entry), { recursive: true, force: true });
    }
}

cleanDir(DIST_AE);
copyFiltered(ROOT, DIST_AE, true);

// 1. Strip Developer Key button & inject integrity.js into dist/index.html
const idxPath = path.join(DIST_AE, "index.html");
let html = fs.readFileSync(idxPath, "utf8");
html = html.replace(/<button[^>]*id="btnFillFounderKey"[^>]*>[\s\S]*?<\/button>/gi, "");
html = html.replace(
    /(<script\s+src="js\/bridge\.js[^"]*"><\/script>)/i,
    '<script src="js/integrity.js"></script>\n  $1'
);
fs.writeFileSync(idxPath, html, "utf8");

// 2. Bake hardened flag into dist/js/bridge.js before obfuscation
const bridgePath = path.join(DIST_AE, "js", "bridge.js");
if (fs.existsSync(bridgePath)) {
    const bSrc = fs.readFileSync(bridgePath, "utf8");
    fs.writeFileSync(bridgePath, "window.__SANT_HARDENED__=true;\n" + bSrc, "utf8");
}

// 3. Obfuscate shared JS files once in DIST_AE (skip CSInterface.js and edition.js)
const jsDir = path.join(DIST_AE, "js");
const jsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith(".js") && f !== "CSInterface.js" && f !== "edition.js");
for (const fname of jsFiles) {
    const fpath = path.join(jsDir, fname);
    const raw = fs.readFileSync(fpath, "utf8");
    const isLarge = raw.length > 250 * 1024;
    console.log("  Obfuscating (HIGH):", fname, isLarge ? "[large-tuned]" : "");
    fs.writeFileSync(fpath, obfuscateHighSecurity(raw, isLarge), "utf8");
    cp.execFileSync(process.execPath, ["--check", fpath]);
}

// 4. Protect host/ scripts (ES3-safe comment/whitespace strip)
const hostDir = path.join(DIST_AE, "host");
for (const hname of fs.readdirSync(hostDir)) {
    const hpath = path.join(hostDir, hname);
    if (!fs.statSync(hpath).isFile()) continue;
    if (hname.endsWith(".jsx") || hname.endsWith(".js")) {
        const cleaned = stripHostEs3Safe(fs.readFileSync(hpath, "utf8"));
        fs.writeFileSync(hpath, cleaned, "utf8");
        console.log("  Host ES3-safe stripped:", hname);
    }
}

// 5. Clone hardened base to DIST_PPRO before writing host-specific manifest, edition.js & integrity.js
console.log("  Cloning hardened base for Premiere Pro...");
cleanDir(DIST_PPRO);
fs.cpSync(DIST_AE, DIST_PPRO, { recursive: true });

// 6. Finalize After Effects Edition
configureManifestHost(DIST_AE, "AEFT");
writeEditionConfig(DIST_AE, {
    name: "ae-offline-ai",
    code: "AE_OFFLINE_AI",
    targetHost: "AEFT",
    version: VERSION,
    label: "SANTYPE AFTER EFFECTS — OFFLINE AI",
    labelId: "SANTYPE AFTER EFFECTS — Offline AI",
    labelEn: "SANTYPE AFTER EFFECTS — Offline AI",
    offlineSpeech: true
});
const aeProtectedCount = writeIntegrityManifest(DIST_AE);

// 7. Finalize Premiere Pro Edition
configureManifestHost(DIST_PPRO, "PPRO");
writeEditionConfig(DIST_PPRO, {
    name: "premiere-offline-ai",
    code: "PPRO_OFFLINE_AI",
    targetHost: "PPRO",
    version: VERSION,
    label: "SANTYPE PREMIERE PRO — OFFLINE AI",
    labelId: "SANTYPE PREMIERE PRO — Offline AI",
    labelEn: "SANTYPE PREMIERE PRO — Offline AI",
    offlineSpeech: true
});
const pproProtectedCount = writeIntegrityManifest(DIST_PPRO);

// 8. Compress Full ZIPs + Split Core ZIPs + Shared AI Assets ZIP
const aeFullZip = path.join(DIST_ROOT, `SANTYPE-AE-OFFLINE-AI-v${VERSION}.zip`);
const pproFullZip = path.join(DIST_ROOT, `SANTYPE-PREMIERE-PRO-OFFLINE-AI-v${VERSION}.zip`);

console.log("  Creating AE Full ZIP:", aeFullZip);
createZipFromDir(DIST_AE, aeFullZip);
console.log("  Creating Premiere Pro Full ZIP:", pproFullZip);
createZipFromDir(DIST_PPRO, pproFullZip);

const aeFullBytes = fs.statSync(aeFullZip).size;
const pproFullBytes = fs.statSync(pproFullZip).size;
console.log("  AE Full ZIP:", formatMB(aeFullBytes));
console.log("  Premiere Pro Full ZIP:", formatMB(pproFullBytes));

const GUMROAD_LIMIT_BYTES = 250 * 1024 * 1024;
if (aeFullBytes > GUMROAD_LIMIT_BYTES || pproFullBytes > GUMROAD_LIMIT_BYTES) {
    console.log("  Full ZIP exceeds 250 MB — creating split Gumroad packages (AE Core + PPRO Core + Shared AI Models/Binaries)...");
    const aeCoreZip = path.join(DIST_ROOT, `SANTYPE-AE-CORE-PANEL-v${VERSION}.zip`);
    const pproCoreZip = path.join(DIST_ROOT, `SANTYPE-PREMIERE-PRO-CORE-PANEL-v${VERSION}.zip`);
    const sharedAiZip = path.join(DIST_ROOT, `SANTYPE-AI-MODELS-BINARIES-v${VERSION}.zip`);

    createCoreOnlyZip(DIST_AE, aeCoreZip);
    createCoreOnlyZip(DIST_PPRO, pproCoreZip);

    const aiStage = path.join(DIST_ROOT, "_stage_ai_assets");
    cleanDir(aiStage);
    fs.cpSync(path.join(DIST_AE, "bin"), path.join(aiStage, "bin"), { recursive: true });
    fs.cpSync(path.join(DIST_AE, "models"), path.join(aiStage, "models"), { recursive: true });
    createZipFromDir(aiStage, sharedAiZip);
    fs.rmSync(aiStage, { recursive: true, force: true });

    console.log("  AE Core Panel ZIP:", aeCoreZip, "(" + formatMB(fs.statSync(aeCoreZip).size) + ")");
    console.log("  Premiere Pro Core Panel ZIP:", pproCoreZip, "(" + formatMB(fs.statSync(pproCoreZip).size) + ")");
    console.log("  Shared AI Models & Binaries ZIP:", sharedAiZip, "(" + formatMB(fs.statSync(sharedAiZip).size) + ")");
}

console.log("=== Hardened AE & Premiere Pro Release Complete ===");
console.log("AE Output:", DIST_AE, "| Protected files:", aeProtectedCount);
console.log("PPRO Output:", DIST_PPRO, "| Protected files:", pproProtectedCount);
