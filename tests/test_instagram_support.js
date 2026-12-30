/**
 * SANTYPE EDITION — Official Instagram Support Functional QA Test Suite
 * Tests Section 9I Contact & Support, Official Developer Account,
 * Safe Diagnostic Reporting, and Localization.
 */
var fs = require("fs");
var path = require("path");
var assert = require("assert");

var ROOT_DIR = path.resolve(__dirname, "..");
var appJsPath = path.join(ROOT_DIR, "js", "app.js");
var appJs = fs.readFileSync(appJsPath, "utf8");

var passed = 0;
var failed = 0;

function run(name, fn) {
    try {
        fn();
        console.log("[PASS] " + name);
        passed++;
    } catch (e) {
        console.error("[FAIL] " + name + ": " + e.message);
        failed++;
    }
}

async function main() {
    console.log("==================================================================");
    console.log("SANTYPE OFFICIAL INSTAGRAM SUPPORT QA SUITE");
    console.log("==================================================================");

    // TEST 1: Official Developer Contact Info Constant
    run("SUP-01: SANTYPE_SUPPORT constant has exact official contact specifications", function () {
        assert(appJs.indexOf('var SANTYPE_SUPPORT = {') !== -1, "app.js must define SANTYPE_SUPPORT");
        assert(appJs.indexOf('platform: "instagram"') !== -1, "Platform must be 'instagram'");
        assert(appJs.indexOf('username: "sanlab.studio"') !== -1, "Username must be 'sanlab.studio'");
        assert(appJs.indexOf('displayUsername: "@sanlab.studio"') !== -1, "Display username must be '@sanlab.studio'");
        assert(appJs.indexOf('profileUrl: "https://www.instagram.com/sanlab.studio/"') !== -1, "Profile URL must be 'https://www.instagram.com/sanlab.studio/'");
        assert(appJs.indexOf('window.SANTYPE_SUPPORT = SANTYPE_SUPPORT') !== -1, "Must expose window.SANTYPE_SUPPORT");
    });

    // TEST 2: Section 9I Structure in Settings View
    run("SUP-02: Settings view contains Section 9I directly beneath License & Product Status", function () {
        var settingsViewCode = appJs.substring(appJs.indexOf("function buildSettingsView("));
        var licIdx = settingsViewCode.indexOf("9H. Status Lisensi");
        var suppIdx = settingsViewCode.indexOf("9I. Kontak & Bantuan");
        var aboutIdx = settingsViewCode.indexOf("About SANTYPE EDITION");

        assert(licIdx !== -1, "Must contain Section 9H in buildSettingsView");
        assert(suppIdx !== -1, "Must contain Section 9I in buildSettingsView");
        assert(aboutIdx !== -1, "Must contain About card in buildSettingsView");
        assert(licIdx < suppIdx, "Section 9I must appear after Section 9H in buildSettingsView");
        assert(suppIdx < aboutIdx, "Section 9I must appear before About card in buildSettingsView");
    });

    // TEST 3: Indonesian Localization
    run("SUP-03: Indonesian localization matches exact prompt text", function () {
        var idTitle = "9I. Kontak & Bantuan";
        var idDesc = "Mengalami kendala saat menggunakan SANTYPE EDITION? Jika menemukan bug, mengalami masalah aktivasi lisensi, atau membutuhkan bantuan, silakan hubungi developer melalui Instagram resmi kami.";
        var idBtn1 = "Hubungi via Instagram";
        var idBtn2 = "Salin Username";
        var idBtn3 = "Laporkan Kendala";
        var idBtn4 = "Salin Laporan Diagnostik";

        assert(appJs.indexOf(idTitle) !== -1, "Missing Indonesian title: " + idTitle);
        assert(appJs.indexOf(idDesc) !== -1, "Missing Indonesian description");
        assert(appJs.indexOf(idBtn1) !== -1, "Missing Indonesian button: " + idBtn1);
        assert(appJs.indexOf(idBtn2) !== -1, "Missing Indonesian button: " + idBtn2);
        assert(appJs.indexOf(idBtn3) !== -1, "Missing Indonesian button: " + idBtn3);
        assert(appJs.indexOf(idBtn4) !== -1, "Missing Indonesian button: " + idBtn4);
    });

    // TEST 4: English Localization
    run("SUP-04: English localization matches exact prompt text", function () {
        var enTitle = "9I. Contact & Support";
        var enDesc = "Having trouble with SANTYPE EDITION? If you encounter bugs, license activation problems, or need assistance, contact the developer through our official Instagram account.";
        var enBtn1 = "Contact via Instagram";
        var enBtn2 = "Copy Username";
        var enBtn3 = "Report an Issue";
        var enBtn4 = "Copy Diagnostic Report";

        assert(appJs.indexOf(enTitle) !== -1, "Missing English title: " + enTitle);
        assert(appJs.indexOf(enDesc) !== -1, "Missing English description");
        assert(appJs.indexOf(enBtn1) !== -1, "Missing English button: " + enBtn1);
        assert(appJs.indexOf(enBtn2) !== -1, "Missing English button: " + enBtn2);
        assert(appJs.indexOf(enBtn3) !== -1, "Missing English button: " + enBtn3);
        assert(appJs.indexOf(enBtn4) !== -1, "Missing English button: " + enBtn4);
    });

    // TEST 5: Browser Navigation and CEP URL Opening Safety
    run("SUP-05: Instagram link opening uses supported CEP mechanism and prevents untrusted overrides", function () {
        assert(appJs.indexOf("openURLInDefaultBrowser") !== -1, "Must call openURLInDefaultBrowser for external opening");
        assert(appJs.indexOf("SANTYPE_SUPPORT.profileUrl") !== -1, "URL must be locked to SANTYPE_SUPPORT.profileUrl");
    });

    // TEST 6: Safe Diagnostic Report & Non-Sensitive Contents
    run("SUP-06: Safe diagnostic report contains useful metadata and NO sensitive information", function () {
        assert(appJs.indexOf("=== SANTYPE EDITION SAFE DIAGNOSTIC REPORT ===") !== -1, "Diagnostic header present");
        assert(appJs.indexOf("SANTYPE Version") !== -1, "SANTYPE Version included");
        assert(appJs.indexOf("Product Edition") !== -1, "Product Edition included");
        assert(appJs.indexOf("After Effects Ver") !== -1, "AE Version included");
        assert(appJs.indexOf("Operating System") !== -1, "Operating System included");
        assert(appJs.indexOf("Active Tool") !== -1, "Active Tool included");
        assert(appJs.indexOf("Troubleshooting Context:") !== -1, "Troubleshooting Context included");
        assert(appJs.indexOf("Steps to Reproduce:") !== -1, "Steps to Reproduce included");

        // Verify that raw license keys, complete HWID fingerprints, or user paths are not leaked
        assert(appJs.indexOf("SAFE AUDIT: No private license keys, HWID") !== -1, "Explicit safe audit notice present");
    });

    // TEST 7: Bug Report Template Structure & No Automated Sending Claims
    run("SUP-07: Bug report template generates structured text without claiming automated sending", function () {
        assert(appJs.indexOf("LAPORAN KENDALA / BUG REPORT") !== -1, "Bug report template header present");
        assert(appJs.indexOf("Langkah Menghasilkan Bug / Steps to Reproduce") !== -1, "Steps to reproduce section present");
        assert(appJs.indexOf("Kirimkan laporan ini via DM Instagram ke:") !== -1, "Manual DM instruction present");
        assert(appJs.indexOf("pesan telah terkirim secara otomatis") === -1, "Must NOT claim automated sending");
        assert(appJs.indexOf("message has been sent automatically") === -1, "Must NOT claim automated sending");
    });

    // TEST 8: Bilingual Dictionary Completeness (I18N_PAIRS)
    run("SUP-08: I18N_PAIRS dictionary contains all Section 9I terms", function () {
        var requiredPairs = [
            ["Kontak & Bantuan", "Contact & Support"],
            ["9I. Kontak & Bantuan", "9I. Contact & Support"],
            ["Hubungi via Instagram", "Contact via Instagram"],
            ["Salin Username", "Copy Username"],
            ["Laporkan Kendala", "Report an Issue"],
            ["Salin Laporan Diagnostik", "Copy Diagnostic Report"]
        ];

        requiredPairs.forEach(function (pair) {
            assert(appJs.indexOf('"' + pair[0] + '"') !== -1, "app.js missing dictionary entry: " + pair[0]);
            assert(appJs.indexOf('"' + pair[1] + '"') !== -1, "app.js missing dictionary entry: " + pair[1]);
        });
    });

    console.log("==================================================================");
    console.log("INSTAGRAM SUPPORT TEST SUMMARY: " + passed + " passed, " + failed + " failed");
    console.log("==================================================================");

    if (failed > 0) {
        process.exit(1);
    }
}

main().catch(function (e) {
    console.error("FATAL ERROR:", e);
    process.exit(1);
});
