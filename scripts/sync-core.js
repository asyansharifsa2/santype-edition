/**
 * SANTYPE EDITION — Automated TACore Bundle Synchronizer & Drift Guard (B19)
 *
 * Ensures `host/animcore.js` (single source of truth) and the embedded `TACore`
 * block inside `host/host.jsx` are byte-for-byte identical.
 *
 * Usage:
 *   node scripts/sync-core.js          # Syncs host/animcore.js -> host/host.jsx
 *   node scripts/sync-core.js --check  # Verifies zero drift (exits 1 if out of sync)
 */

var fs = require("fs");
var path = require("path");

var rootDir = path.resolve(__dirname, "..");
var corePath = path.join(rootDir, "host", "animcore.js");
var hostPath = path.join(rootDir, "host", "host.jsx");

var coreSrc = fs.readFileSync(corePath, "utf8").replace(/\r\n/g, "\n").trim();
var hostSrc = fs.readFileSync(hostPath, "utf8").replace(/\r\n/g, "\n");

var startMarker = "/*\n  animcore.js - logika murni Text Animator";
var endMarker = "\nvar TA = {};";

var startIdx = hostSrc.indexOf(startMarker);
var endIdx = hostSrc.indexOf(endMarker);

if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx) {
    console.error("[sync-core] ERROR: Could not locate TACore boundaries in host/host.jsx");
    process.exit(1);
}

var embeddedCore = hostSrc.substring(startIdx, endIdx).trim();
var checkOnly = process.argv.indexOf("--check") >= 0;

if (checkOnly) {
    if (embeddedCore !== coreSrc) {
        console.error("[sync-core] DRIFT DETECTED: Embedded TACore in host/host.jsx differs from host/animcore.js!");
        process.exit(1);
    }
    console.log("[sync-core] OK: host/animcore.js and host/host.jsx TACore block are 100% identical.");
    process.exit(0);
}

var updatedHost = hostSrc.substring(0, startIdx) + coreSrc + "\n\n" + hostSrc.substring(endIdx + 1);
fs.writeFileSync(hostPath, updatedHost, "utf8");
console.log("[sync-core] Synced host/animcore.js (" + coreSrc.length + " bytes) into host/host.jsx.");
