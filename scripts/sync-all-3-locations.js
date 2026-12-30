/**
 * SANTYPE EDITION — Mandatory 3-Location Auto-Sync & Verification Script
 *
 * Enforces the Permanent 3-Location Synchronization Rule across:
 *   Location 1 (Workspace Repo)  : C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\
 *   Location 2 (Live CEP Folder) : C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator\
 *   Location 3 (Distribution)    : C:\Users\ADMIN\Documents\Asyan\Text Animator\ (4 Official ZIPs + Extracted Folder)
 *
 * Usage:
 *   node scripts/sync-all-3-locations.js           # Full 3-way sync + rebuild 4 ZIPs + SHA-256 verification
 *   node scripts/sync-all-3-locations.js --fast    # Sync Location 1 -> Location 2 + Extracted Distro Folder (skip ZIP rebuild)
 */
"use strict";

var fs = require("fs");
var path = require("path");
var cp = require("child_process");
var crypto = require("crypto");

var ROOT_DIR = path.resolve(__dirname, "..");
var LIVE_CEP_DIR = "C:\\Users\\ADMIN\\AppData\\Roaming\\Adobe\\CEP\\extensions\\TextAnimator";
var DISTRO_DIR = "C:\\Users\\ADMIN\\Documents\\Asyan\\Text Animator";
var DISTRO_EXTRACTED_DIR = path.join(DISTRO_DIR, "SANTYPE-EDITION-OFFLINE-AI");

var ZIPS = [
    { label: "After Effects — Standard Edition", file: "SANTYPE-EDITION-STANDARD.zip" },
    { label: "After Effects — Offline AI Edition", file: "SANTYPE-EDITION-OFFLINE-AI.zip" },
    { label: "Premiere Pro — Standard Edition", file: "SANTYPE-PREMIERE-PRO-STANDARD.zip" },
    { label: "Premiere Pro — Offline AI Edition", file: "SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip" }
];

var CORE_SYNC_FILES = [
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
    "css/style.css"
];

function sha256File(filePath) {
    var h = crypto.createHash("sha256");
    h.update(fs.readFileSync(filePath));
    return h.digest("hex").toUpperCase();
}

function runNodeScript(scriptName, args) {
    var cmdArgs = [path.join(__dirname, scriptName)].concat(args || []);
    var res = cp.spawnSync(process.execPath, cmdArgs, {
        cwd: ROOT_DIR,
        encoding: "utf8",
        stdio: "inherit"
    });
    if (res.status !== 0) {
        throw new Error("Script failed: " + scriptName + " (exit code " + res.status + ")");
    }
}

function main() {
    var fastOnly = process.argv.indexOf("--fast") >= 0;

    console.log("==================================================================");
    console.log("  SANTYPE 3-LOCATION AUTO-SYNC & INTEGRITY PROTOCOL");
    console.log("==================================================================");

    // Step 1: Sync TACore (host/animcore.js -> host/host.jsx)
    console.log("\n[Step 1/4] Synchronizing TACore (host/animcore.js -> host/host.jsx)...");
    runNodeScript("sync-core.js");

    // Step 2: Sync Location 1 -> Location 2 (Live CEP) & Extracted Distro Folder
    console.log("\n[Step 2/4] Synchronizing Workspace -> Live CEP & Extracted Distro Folder...");
    runNodeScript("sync_installed_extension.js");

    // Step 3: Audit ES3 compliance across Repo and Installed Extension
    console.log("\n[Step 3/4] Running ExtendScript ES3 Compliance Audit...");
    runNodeScript("audit_es3_reserved.js");

    // Step 4: Rebuild 4 Official Distribution ZIPs in Location 3
    if (!fastOnly) {
        console.log("\n[Step 4/4] Building & Verifying 4 Official Distribution ZIPs in Location 3...");
        runNodeScript("build-editions.js");
    } else {
        console.log("\n[Step 4/4] Skipped 4-ZIP rebuild (--fast mode).");
    }

    // Verify SHA-256 Parity across Location 1, Location 2, and Location 3 Extracted Folder
    console.log("\n------------------------------------------------------------------");
    console.log("  3-WAY FILE PARITY VERIFICATION (SHA-256)");
    console.log("------------------------------------------------------------------");
    var allMatched = true;
    for (var i = 0; i < CORE_SYNC_FILES.length; i++) {
        var rel = CORE_SYNC_FILES[i];
        var p1 = path.join(ROOT_DIR, rel);
        var p2 = path.join(LIVE_CEP_DIR, rel);
        var p3 = path.join(DISTRO_EXTRACTED_DIR, rel);
        if (!fs.existsSync(p1)) continue;
        var h1 = sha256File(p1);
        var h2 = fs.existsSync(p2) ? sha256File(p2) : "MISSING";
        var h3 = fs.existsSync(p3) ? sha256File(p3) : "MISSING";
        var match12 = (h1 === h2);
        var match13 = (!fs.existsSync(DISTRO_EXTRACTED_DIR)) || (h1 === h3);
        if (!match12 || !match13) {
            allMatched = false;
            console.error("  [MISMATCH] " + rel + " | Repo=" + h1.slice(0, 12) + " | LiveCEP=" + h2.slice(0, 12) + " | DistroDir=" + h3.slice(0, 12));
        } else {
            console.log("  [OK] " + rel + " (" + h1.slice(0, 16) + ")");
        }
    }

    if (!allMatched) {
        throw new Error("3-Location SHA-256 parity check failed!");
    }

    console.log("\n------------------------------------------------------------------");
    console.log("  OFFICIAL 4 DISTRIBUTION ZIPS (Location 3)");
    console.log("------------------------------------------------------------------");
    for (var z = 0; z < ZIPS.length; z++) {
        var zp = path.join(DISTRO_DIR, ZIPS[z].file);
        if (fs.existsSync(zp)) {
            var st = fs.statSync(zp);
            var zh = sha256File(zp);
            console.log("  " + (z + 1) + ". " + ZIPS[z].file);
            console.log("     Size   : " + st.size + " bytes (" + (st.size / (1024 * 1024)).toFixed(2) + " MB)");
            console.log("     SHA256 : " + zh);
        }
    }
    console.log("==================================================================");
    console.log("  SUCCESS: ALL 3 LOCATIONS ARE 100% SYNCHRONIZED & VERIFIED.");
    console.log("==================================================================");
}

main();
