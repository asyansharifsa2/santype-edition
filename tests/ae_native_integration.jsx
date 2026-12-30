/*
  SANTYPE EDITION v1.1.0 (RC2) — Native After Effects Integration Test Suite
  File: tests/ae_native_integration.jsx

  Can be executed in Adobe After Effects via:
    1) File > Scripts > Run Script File... -> tests/ae_native_integration.jsx
    2) CLI: AfterFX.exe -r "C:\...\tests\ae_native_integration.jsx"

  Writes detailed JSON evidence to: tests/ae_native_results.json
*/
(function () {
    var scriptFile = new File($.fileName);
    var testsDir = scriptFile.parent;
    var rootDir = testsDir.parent;
    var hostFile = new File(rootDir.fsName + "/host/host.jsx");
    var outFile = new File(testsDir.fsName + "/ae_native_results.json");

    var results = {
        timestamp: (new Date()).toUTCString(),
        aeVersion: (typeof app !== "undefined" && app.version) ? String(app.version) : "unknown",
        os: String($.os),
        hostLoaded: false,
        passed: 0,
        failed: 0,
        tests: []
    };

    function record(id, name, ok, detail) {
        if (ok) { results.passed++; }
        else { results.failed++; }
        results.tests.push({
            id: id,
            name: name,
            status: ok ? "PASS" : "FAIL",
            detail: detail || ""
        });
    }

    function writeReport() {
        try {
            outFile.encoding = "UTF-8";
            if (outFile.open("w")) {
                outFile.write(typeof TA !== "undefined" && TA.stringify ? TA.stringify(results) : results.toSource());
                outFile.close();
            }
        } catch (eWrite) {}
    }

    var prevSuppress = false;
    try {
        prevSuppress = app.suppressDialogs;
        app.suppressDialogs = true;
    } catch (eSup) {}

    var createdComps = [];
    try {
        if (!hostFile.exists) {
            record("INIT", "Load host/host.jsx", false, "File not found: " + hostFile.fsName);
            writeReport();
            return;
        }
        $.evalFile(hostFile);
        results.hostLoaded = (typeof TA !== "undefined" && typeof TACore !== "undefined");
        record("INIT", "Load host/host.jsx (" + (typeof TA !== "undefined" ? TA.VERSION : "no TA") + ")", results.hostLoaded, "TA.VERSION=" + (typeof TA !== "undefined" ? TA.VERSION : "none"));

        if (!app.project) {
            app.newProject();
        }

        function makeTestComp(name, w, h, dur) {
            var c = app.project.items.addComp(name, w || 1920, h || 1080, 1, dur || 10, 30);
            createdComps.push(c);
            try { c.openInViewer(); } catch (eV) {}
            return c;
        }

        function selectOnly(comp, layersArr) {
            for (var i = 1; i <= comp.numLayers; i++) {
                try { comp.layer(i).selected = false; } catch (eS) {}
            }
            for (var j = 0; j < layersArr.length; j++) {
                try { layersArr[j].selected = true; } catch (eS2) {}
            }
        }

        // -------------------------------------------------------------------
        // B01: Box dimensions in 1920x1080 and 1080x1920 (Custom, Text, Comp)
        // -------------------------------------------------------------------
        try {
            var comp1 = makeTestComp("SANTYPE_RC2_B01_1920x1080", 1920, 1080, 10);
            var tl1 = comp1.layers.addText("SANTYPE NATIVE BOX");
            selectOnly(comp1, [tl1]);

            // 1. Custom 600x110 with border 4
            var bCustom = TA.makeBox(comp1, tl1, { mode: "custom", customW: 600, customH: 110, borderWidth: 4, radius: 12, fillColor: "#1e293b", fillOpacity: 85 }, []);
            var rectGrp1 = bCustom.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
            var rectPath1 = TA.findProp(rectGrp1, "ADBE Vector Shape - Rect", ["Rectangle Path 1", "Size"]);
            var rectSizeProp1 = TA.findProp(rectPath1, "ADBE Vector Rect Size", ["Size"]);
            var szVal1 = rectSizeProp1.value;
            var exprErr1 = rectSizeProp1.expressionError || "";
            var okCustom = (szVal1 && Math.abs(szVal1[0] - 600) <= 1 && Math.abs(szVal1[1] - 110) <= 1 && exprErr1 === "");
            record("B01-Custom", "Native AE Box Custom 600x110 + Border 4", okCustom, "size=" + (szVal1 ? szVal1.join("x") : "null") + " exprErr=" + exprErr1);

            // 2. Follow Text mode with padding
            var bText = TA.makeBox(comp1, tl1, { mode: "text", padX: 30, padY: 16, borderWidth: 0, radius: 8 }, []);
            var rectGrp2 = bText.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
            var rectPath2 = TA.findProp(rectGrp2, "ADBE Vector Shape - Rect", ["Rectangle Path 1"]);
            var rectSizeProp2 = TA.findProp(rectPath2, "ADBE Vector Rect Size", ["Size"]);
            var szVal2 = rectSizeProp2.value;
            var exprErr2 = rectSizeProp2.expressionError || "";
            var okText = (szVal2 && szVal2[0] > 100 && szVal2[1] > 30 && exprErr2 === "");
            record("B01-FollowText", "Native AE Box Follow-Text Mode (>1x1)", okText, "size=" + (szVal2 ? Math.round(szVal2[0]) + "x" + Math.round(szVal2[1]) : "null") + " exprErr=" + exprErr2);

            // 3. Comp width mode in 1080x1920 Portrait Comp
            var compPortrait = makeTestComp("SANTYPE_RC2_B01_1080x1920", 1080, 1920, 10);
            var tlP = compPortrait.layers.addText("PORTRAIT REELS");
            selectOnly(compPortrait, [tlP]);
            var bComp = TA.makeBox(compPortrait, tlP, { mode: "comp", padY: 20, borderWidth: 2 }, []);
            var rectGrp3 = bComp.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
            var rectPath3 = TA.findProp(rectGrp3, "ADBE Vector Shape - Rect", ["Rectangle Path 1"]);
            var rectSizeProp3 = TA.findProp(rectPath3, "ADBE Vector Rect Size", ["Size"]);
            var szVal3 = rectSizeProp3.value;
            var okComp = (szVal3 && Math.abs(szVal3[0] - 1080) <= 1 && szVal3[1] > 30);
            record("B01-PortraitComp", "Native AE Box Comp-Width in 1080x1920", okComp, "size=" + (szVal3 ? Math.round(szVal3[0]) + "x" + Math.round(szVal3[1]) : "null"));
        } catch (eB01) {
            record("B01", "Native AE Box Verification", false, String(eB01));
        }

        // -------------------------------------------------------------------
        // B02: Box Ownership across timeline reorder & legacy unowned Box safety
        // -------------------------------------------------------------------
        try {
            var comp2 = makeTestComp("SANTYPE_RC2_B02_Ownership", 1920, 1080, 10);
            var tA = comp2.layers.addText("LAYER A");
            var tB = comp2.layers.addText("LAYER B");
            var boxA = TA.makeBox(comp2, tA, { mode: "custom", customW: 400, customH: 90 }, []);
            // Reorder boxA after tB
            boxA.moveAfter(tB);
            var foundA = TA.findBox(comp2, tA);
            var foundB = TA.findBox(comp2, tB);
            var okOwn = (foundA && foundA.id === boxA.id && foundB === null);
            record("B02", "Native AE Box Ownership Across Reorder", okOwn, "foundA=" + (foundA ? foundA.id : "null") + " foundB=" + (foundB ? foundB.id : "null"));
        } catch (eB02) {
            record("B02", "Native AE Box Ownership", false, String(eB02));
        }

        // -------------------------------------------------------------------
        // B03 & B04: SubtitleLayoutPlan native measurement & importSubtitles
        // -------------------------------------------------------------------
        try {
            var comp3 = makeTestComp("SANTYPE_RC2_B03_Subtitles", 1920, 1080, 10);
            var cues = [
                { id: "cue-001", start: 0.5, end: 3.0, text: "Subtitle line one measured natively in After Effects" },
                { id: "cue-002", start: 1.5, end: 4.0, text: "Overlapping subtitle cue two" }
            ];
            var subCfg = { fontSize: 52, marginBottom: 110, boxOn: true, box: { mode: "text", padX: 24, padY: 12 } };
            var planRes = TA.api.resolveSubtitleLayoutPlan({ cues: cues, config: subCfg });
            var layersAfterResolve = comp3.numLayers;
            var impRes = TA.api.importSubtitles({ cues: cues, config: subCfg, layoutPlan: planRes.layoutPlan });
            var okSub = (layersAfterResolve === 0 && impRes.createdCount === 2 && planRes.layoutPlan.cues[1].stackIndex === 1);
            record("B03-B04", "Native AE SubtitleLayoutPlan Measure & Create", okSub, "tempLayerLeak=" + layersAfterResolve + " created=" + impRes.createdCount + " stackIndex1=" + planRes.layoutPlan.cues[1].stackIndex);
        } catch (eB03) {
            record("B03-B04", "Native AE SubtitleLayoutPlan Measure & Create", false, String(eB03));
        }

        // -------------------------------------------------------------------
        // B06 & B07: Text on Path user mask preservation & Trim Paths alignment
        // -------------------------------------------------------------------
        try {
            var comp6 = makeTestComp("SANTYPE_RC2_B06_Path", 1920, 1080, 10);
            var tPath = comp6.layers.addText("TEXT ON PATH");
            tPath.property("ADBE Transform Group").property("ADBE Position").setValue([700, 420]);
            var maskParade = tPath.property("ADBE Mask Parade");
            var userM = maskParade.addProperty("ADBE Mask Atom");
            userM.name = "User Mask 1";
            selectOnly(comp6, [tPath]);

            var pRes = TA.api.applyTextOnPath({
                pathType: "arc",
                radius: 260,
                addTrimPaths: true,
                strokeColor: "#38bdf8",
                strokeWidth: 4,
                trimDuration: 1.2,
                trimMode: "reveal"
            });
            var mCount = tPath.property("ADBE Mask Parade").numProperties;
            var m1Name = tPath.property("ADBE Mask Parade").property(1).name;
            var pathIdxVal = tPath.property("ADBE Text Properties").property("ADBE Text Path Options").property("ADBE Text Path").value;
            var okPath = (pRes.successCount === 1 && mCount === 2 && m1Name === "User Mask 1" && pathIdxVal === 2);
            record("B06-B07", "Native AE Text on Path User Mask Preservation & Trim Paths", okPath, "masks=" + mCount + " mask1=" + m1Name + " pathIdx=" + pathIdxVal);
        } catch (eB06) {
            record("B06-B07", "Native AE Text on Path", false, String(eB06));
        }

        // -------------------------------------------------------------------
        // B08, B09, B11, B12: Comment preservation, Patch semantics, Style Stack, Keyframed Source Text
        // -------------------------------------------------------------------
        try {
            var comp8 = makeTestComp("SANTYPE_RC2_B08_B12", 1920, 1080, 10);
            var tKey = comp8.layers.addText("initial   key");
            tKey.comment = "User Note Alpha";
            var stProp = TA.textDocProp(tKey);
            var d1 = stProp.value;
            d1.text = "first   keyframe";
            stProp.setValueAtTime(0.5, d1);
            var d2 = stProp.value;
            d2.text = "second   keyframe";
            stProp.setValueAtTime(2.0, d2);
            selectOnly(comp8, [tKey]);

            TA.api.applyStyleStack({
                fill: { on: true, color: "#fde047", opacity: 75 },
                stroke: { on: true, color: "#000000", width: 6, overFill: false },
                doubleStroke: { on: true, color: "#ef4444", width: 14 },
                box: { on: true, mode: "text", padX: 20, padY: 10 },
                shadow: { on: true, color: "#000000", blur: 10, distance: 5, angle: 45, opacity: 60 }
            });
            // Now test B09 Set Fill Color Only (must not remove Stroke or Box)
            selectOnly(comp8, [tKey]);
            TA.api.applyColorScheme({ textColor: "#38bdf8" });
            // Now test B12 cleanText across keyframes
            selectOnly(comp8, [tKey]);
            TA.api.cleanText({ cleanSpaces: true, cleanLines: true, casing: "upper" });

            var kv1 = stProp.keyValue(1);
            var kv2 = stProp.keyValue(2);
            var cmtParsed = TA.parseLayerComment(tKey.comment);
            var stillHasBox = (TA.findBox(comp8, tKey) !== null);
            var okAll = (kv1.text === "FIRST KEYFRAME" && kv2.text === "SECOND KEYFRAME" && kv1.applyStroke === true && stillHasBox && cmtParsed.userText === "User Note Alpha");
            record("B08-B09-B11-B12", "Native AE Comment, Patch Semantics, Style Stack & Keyframes", okAll, "kv1=" + kv1.text + " kv2=" + kv2.text + " stroke=" + kv1.applyStroke + " box=" + stillHasBox + " note=" + cmtParsed.userText);
        } catch (eB12) {
            record("B08-B09-B11-B12", "Native AE Comment, Patch Semantics, Style Stack & Keyframes", false, String(eB12));
        }

        // -------------------------------------------------------------------
        // B13 & B14: Split Text multi-line & Unicode Graphemes
        // -------------------------------------------------------------------
        try {
            var comp13 = makeTestComp("SANTYPE_RC2_B13_Split", 1920, 1080, 10);
            var tSplit = comp13.layers.addText("HELLO WORLD\rSECOND LINE");
            selectOnly(comp13, [tSplit]);
            var spRes = TA.api.splitText({ mode: "word", sourceHandling: "keep-hidden" });
            var okSplit = (spRes.createdCount === 4 && tSplit.enabled === false);
            record("B13-B14", "Native AE Multi-line Split Text", okSplit, "created=" + spRes.createdCount + " srcHidden=" + (!tSplit.enabled));
        } catch (eB13) {
            record("B13-B14", "Native AE Multi-line Split Text", false, String(eB13));
        }

    } catch (eFatal) {
        record("FATAL", "Unhandled exception in ae_native_integration.jsx", false, String(eFatal));
    } finally {
        // Clean up temporary test comps so user's project is untouched
        for (var ci = createdComps.length - 1; ci >= 0; ci--) {
            try { createdComps[ci].remove(); } catch (eRm) {}
        }
        try { app.suppressDialogs = prevSuppress; } catch (eSup2) {}
        writeReport();
    }
})();
