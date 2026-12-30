/**
 * SANTYPE EDITION — Native Codebase & IPC Intelligence Mapper
 *
 * Scans SANTYPE source files (js/*.js, host/*.js, host/*.jsx, scripts/*.js, tests/*.js)
 * and incrementally updates:
 *   - .ai-knowledge/MAPS/CODEBASE_MAP.md
 *   - .ai-knowledge/MAPS/DEPENDENCY_MAP.md
 *   - .ai-knowledge/MAPS/PROJECT_MINDMAP.md
 */
"use strict";

var fs = require("fs");
var path = require("path");
var crypto = require("crypto");

var ROOT = path.resolve(__dirname, "..");
var MAPS_DIR = path.join(ROOT, ".ai-knowledge", "MAPS");

var KEY_FILES = [
    { rel: "CSXS/manifest.xml", layer: "CEP Manifest", owner: "Antigravity", desc: "Registers AEFT 22.0–99.9 & PPRO 14.0–99.9 with CSXS 9.0+ and mixed-context Node.js." },
    { rel: "index.html", layer: "UI Shell", owner: "Shared", desc: "Single-panel DOM layout, sidebar navigation, tool containers, and script loading order." },
    { rel: "css/style.css", layer: "Theme & Styling", owner: "Antigravity", desc: "Adaptive dark graphite/light theme variables (`appSkinInfo`), responsive grid cards, TAKit styles." },
    { rel: "js/edition.js", layer: "Edition Config", owner: "Shared", desc: "Build-time feature flags (`STANDARD` vs `OFFLINE_AI`, `AEFT` vs `PPRO`)." },
    { rel: "js/bridge.js", layer: "IPC Bridge", owner: "Shared", desc: "Promise-based `CSInterface.evalScript` RPC wrapper with ASCII escaping, timeout, and reload recovery." },
    { rel: "js/ui.js", layer: "UI Component Kit", owner: "Antigravity", desc: "`window.TAKit` (`K`) component factory: sliders, scrubbers, toggles, segmented controls, cards." },
    { rel: "js/preview.js", layer: "Canvas Sandbox", owner: "Antigravity", desc: "`window.TAPreview` (`P`): 60 FPS local canvas previews (Intro/Outro, Box, Subtitle, Handwriting, Hover)." },
    { rel: "js/handwritingEngine.js", layer: "Creative Motion", owner: "Shared", desc: "`window.SANT_HandwritingEngine`: PostScript font self-healing rasterizer, Zhang-Suen thinning, momentum junction tracing, RDP + Catmull-Rom Bezier, AE contour calibration." },
    { rel: "js/hoverProps.js", layer: "Creative Motion", owner: "Shared", desc: "`window.SANT_HoverProps`: Hover property registry, falloff curves, and 5 default presets." },
    { rel: "js/hoverTextEngine.js", layer: "Creative Motion", owner: "Shared", desc: "`window.SANT_HoverTextEngine`: Character center coordinate baker (`cx[]`, `cy[]`), Make Room shift, AE expression generator." },
    { rel: "js/speechToText.js", layer: "Local AI Studio", owner: "Codex", desc: "`window.TASpeech`: Offline Whisper.cpp + FFmpeg 16kHz WAV extractor, Silero VAD, SHA-256 model verifier, LRU audio cache." },
    { rel: "js/app.js", layer: "Application Controller", owner: "Antigravity", desc: "Main controller: `TOOL_REGISTRY`, lazy tool mounting, state persistence (`store`), preset library, and host Apply orchestration." },
    { rel: "host/json2.js", layer: "ExtendScript Polyfill", owner: "Read-Only", desc: "Strict ES3 JSON parser and serializer for Adobe ExtendScript VM." },
    { rel: "host/animcore.js", layer: "Dual-Engine Math Core", owner: "Shared (50/50)", desc: "`TACore`: Canonical motion math, easing curves, rule compiler, and SRT/color utilities shared between browser and host." },
    { rel: "host/host.jsx", layer: "ExtendScript Host", owner: "Codex", desc: "Strict ES3 host engine (`TA.api.*` + `SANT_*`) for After Effects & Premiere Pro with atomic undo groups." },
    { rel: "scripts/sync-core.js", layer: "Build & Sync", owner: "Codex", desc: "Synchronizes `host/animcore.js` into embedded `TACore` block in `host/host.jsx` (0% drift gate)." },
    { rel: "scripts/audit_es3_reserved.js", layer: "Quality Gate", owner: "Codex", desc: "Audits `host/animcore.js`, `host/host.jsx`, and `host/json2.js` for ES3 syntax and unquoted reserved words." },
    { rel: "scripts/sync_installed_extension.js", layer: "Build & Sync", owner: "Shared", desc: "Syncs Workspace (`SANTYPE-RC2`) -> Live CEP (`%APPDATA%\\Adobe\\CEP\\extensions\\TextAnimator`) and extracted distro folder." },
    { rel: "scripts/build-editions.js", layer: "Release Packaging", owner: "Shared", desc: "Stages, builds, extracts, and verifies all 4 official distribution ZIPs in `C:\\Users\\ADMIN\\Documents\\Asyan\\Text Animator`." },
    { rel: "scripts/sync-all-3-locations.js", layer: "Build & Sync", owner: "Shared", desc: "Single-command orchestrator enforcing the Mandatory 3-Location Auto-Sync Rule + SHA-256 verification." },
    { rel: "tests/regression.cjs", layer: "Automated QA", owner: "Shared", desc: "42-case master regression suite covering TACore, Subtitle/SRT, Whisper STT, Premiere VM, Handwriting, and Hover Text." },
    { rel: "tests/test_handwriting_phase1.js", layer: "Automated QA", owner: "Shared", desc: "9-case unit & pipeline test suite for `js/handwritingEngine.js` (PostScript fallback, thinning, momentum tracing, crossbar/dot deferral)." }
];

function ensureDir(d) {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

function getFileStats(relPath) {
    var full = path.join(ROOT, relPath);
    if (!fs.existsSync(full)) return { exists: false, lines: 0, bytes: 0, hash: "MISSING" };
    var buf = fs.readFileSync(full);
    var txt = buf.toString("utf8");
    var lines = txt.split(/\r\n|\r|\n/).length;
    var h = crypto.createHash("sha256").update(buf).digest("hex").toUpperCase().slice(0, 16);
    return { exists: true, lines: lines, bytes: buf.length, hash: h, text: txt };
}

function extractRegexMatches(text, regex, maxCount) {
    var out = [];
    var seen = {};
    var m;
    while ((m = regex.exec(text)) !== null) {
        var name = m[1];
        if (!seen[name]) {
            seen[name] = true;
            out.push({ name: name, line: text.slice(0, m.index).split(/\r\n|\r|\n/).length });
            if (maxCount && out.length >= maxCount) break;
        }
    }
    return out;
}

function main() {
    ensureDir(MAPS_DIR);
    var nowIso = new Date().toISOString();

    var fileInfos = KEY_FILES.map(function (item) {
        var st = getFileStats(item.rel);
        return Object.assign({}, item, st);
    });

    // Extract key symbols from major modules
    var appSt = getFileStats("js/app.js");
    var appTools = appSt.exists
        ? extractRegexMatches(appSt.text, /function\s+(build[A-Za-z0-9_]+Tool|init[A-Za-z0-9_]+)\s*\(/g, 40)
        : [];

    var hwSt = getFileStats("js/handwritingEngine.js");
    var hwFuncs = hwSt.exists
        ? extractRegexMatches(hwSt.text, /function\s+([A-Za-z0-9_]+)\s*\(/g, 40)
        : [];

    var hoverSt = getFileStats("js/hoverTextEngine.js");
    var hoverFuncs = hoverSt.exists
        ? extractRegexMatches(hoverSt.text, /function\s+([A-Za-z0-9_]+)\s*\(/g, 40)
        : [];

    var coreSt = getFileStats("host/animcore.js");
    var coreFuncs = coreSt.exists
        ? extractRegexMatches(coreSt.text, /TACore\.([A-Za-z0-9_]+)\s*=\s*function/g, 60)
        : [];

    var hostSt = getFileStats("host/host.jsx");
    var hostApiFuncs = hostSt.exists
        ? extractRegexMatches(hostSt.text, /TA\.api\.([A-Za-z0-9_]+)\s*=\s*function/g, 60)
        : [];
    var hostSantFuncs = hostSt.exists
        ? extractRegexMatches(hostSt.text, /function\s+(SANT_[A-Za-z0-9_]+)\s*\(/g, 40)
        : [];

    // 1. Write CODEBASE_MAP.md
    var cbLines = [
        "# SANTYPE Codebase Intelligence Map (`CODEBASE_MAP.md`)",
        "",
        "- **Last Verified Timestamp**: `" + nowIso + "`",
        "- **Generator**: `node scripts/generate-repomap.js`",
        "- **Retrieval Rule**: Check file SHA-256 prefix below before re-reading large files (`js/app.js`, `host/host.jsx`). If unchanged, use the indexed line numbers directly.",
        "",
        "---",
        "",
        "## 1. Canonical File Inventory & Integrity Digests",
        "",
        "| File Path | Architectural Layer | Primary Owner | Lines | Size (Bytes) | SHA-256 (16-char) | Purpose |",
        "| :--- | :--- | :--- | ---: | ---: | :--- | :--- |"
    ];

    fileInfos.forEach(function (f) {
        cbLines.push("| `" + f.rel + "` | " + f.layer + " | " + f.owner + " | " + f.lines + " | " + f.bytes + " | `" + f.hash + "` | " + f.desc + " |");
    });

    cbLines.push(
        "",
        "---",
        "",
        "## 2. UI Tool Builders in `js/app.js`",
        "",
        "| Builder Function | Line in `js/app.js` |",
        "| :--- | ---: |"
    );
    appTools.forEach(function (fn) {
        cbLines.push("| `" + fn.name + "()` | `L" + fn.line + "` |");
    });

    cbLines.push(
        "",
        "---",
        "",
        "## 3. Handwriting Engine Functions (`js/handwritingEngine.js`)",
        "",
        "| Function | Line in `js/handwritingEngine.js` |",
        "| :--- | ---: |"
    );
    hwFuncs.forEach(function (fn) {
        cbLines.push("| `" + fn.name + "()` | `L" + fn.line + "` |");
    });

    cbLines.push(
        "",
        "---",
        "",
        "## 4. Hover Reactive Text Engine Functions (`js/hoverTextEngine.js`)",
        "",
        "| Function | Line in `js/hoverTextEngine.js` |",
        "| :--- | ---: |"
    );
    hoverFuncs.forEach(function (fn) {
        cbLines.push("| `" + fn.name + "()` | `L" + fn.line + "` |");
    });

    cbLines.push(
        "",
        "---",
        "",
        "## 5. Dual-Engine Mathematical Core (`host/animcore.js` — `TACore.*`)",
        "",
        "| Method | Line in `host/animcore.js` |",
        "| :--- | ---: |"
    );
    coreFuncs.forEach(function (fn) {
        cbLines.push("| `TACore." + fn.name + "()` | `L" + fn.line + "` |");
    });

    cbLines.push(
        "",
        "---",
        "",
        "## 6. ExtendScript Host RPC Endpoints (`host/host.jsx`)",
        "",
        "### A. `TA.api.*` RPC Methods (Called via `bridge.call(method, payload)`)",
        "",
        "| Endpoint | Line in `host/host.jsx` |",
        "| :--- | ---: |"
    );
    hostApiFuncs.forEach(function (fn) {
        cbLines.push("| `TA.api." + fn.name + "` | `L" + fn.line + "` |");
    });

    cbLines.push(
        "",
        "### B. `SANT_*` Direct ExtendScript Entrypoints (Handwriting & Hover Reactive Text)",
        "",
        "| Function | Line in `host/host.jsx` |",
        "| :--- | ---: |"
    );
    hostSantFuncs.forEach(function (fn) {
        cbLines.push("| `" + fn.name + "()` | `L" + fn.line + "` |");
    });

    fs.writeFileSync(path.join(MAPS_DIR, "CODEBASE_MAP.md"), cbLines.join("\n") + "\n", "utf8");
    console.log("[repomap] Updated .ai-knowledge/MAPS/CODEBASE_MAP.md");
}

main();
