/*
  SANTYPE EDITION v1.1.0 — Native After Effects Creative FX & 100 Presets QA Suite
  File: tests/ae_creative_fx_native_suite.jsx

  How to execute in Adobe After Effects:
    Method 1: File > Scripts > Run Script File... -> select tests/ae_creative_fx_native_suite.jsx
    Method 2: CLI (when AE interactive desktop session is open):
              AfterFX.exe -r "C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\tests\ae_creative_fx_native_suite.jsx"

  Outputs structured execution log to:
    tests/ae_creative_fx_results.json
*/
(function () {
    var scriptFile = new File($.fileName);
    var testsDir = scriptFile.parent;
    var rootDir = testsDir.parent;
    var hostFile = new File(rootDir.fsName + "/host/host.jsx");
    var outFile = new File(testsDir.fsName + "/ae_creative_fx_results.json");

    var results = {
        timestamp: (new Date()).toUTCString(),
        aeVersion: (typeof app !== "undefined" && app.version) ? String(app.version) : "unknown",
        os: String($.os),
        hostLoaded: false,
        totalTests: 0,
        passed: 0,
        failed: 0,
        tests: [],
        presetResults: {
            total: 0,
            passed: 0,
            failed: 0,
            details: []
        }
    };

    function record(id, name, ok, detail) {
        results.totalTests++;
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

        // ===================================================================
        // 1. TOOL 1: handwriting-fx (Honest Fallback, Trim Paths, Glow)
        // ===================================================================
        try {
            var compHw = makeTestComp("QA_Handwriting_FX", 1920, 1080, 5);
            var tlHw = compHw.layers.addText("SAN TYPE");
            selectOnly(compHw, [tlHw]);

            var hwRes = TA.api.applyHandwritingFX({
                mode: "signature",
                params: { speed: 1.2, strokeWidth: 3, glow: true }
            });
            var shapeLyr = compHw.numLayers > 1 ? compHw.layer(1) : null;
            var hasTrim = false;
            if (shapeLyr && shapeLyr.property("ADBE Root Vectors Group")) {
                var vGroup = shapeLyr.property("ADBE Root Vectors Group");
                for (var vi = 1; vi <= vGroup.numProperties; vi++) {
                    if (vGroup.property(vi).matchName === "ADBE Vector Filter - Trim") {
                        hasTrim = true;
                        break;
                    }
                }
            }
            var textHidden = (tlHw.enabled === false);
            var okHw = (hwRes.successCount === 1 && hasTrim && textHidden && hwRes.technique === "outline-draw");
            record("CFX-01-Handwriting", "Tool 1: handwriting-fx Create, Trim Paths & Fallback Labeling", okHw, "created=" + hwRes.successCount + " trim=" + hasTrim + " technique=" + hwRes.technique);
        } catch (eHw) {
            record("CFX-01-Handwriting", "Tool 1: handwriting-fx", false, String(eHw));
        }

        // ===================================================================
        // 2. TOOL 2: text-morph (Scramble, Keyframed Swap, Easing)
        // ===================================================================
        try {
            var compMorph = makeTestComp("QA_Text_Morph", 1920, 1080, 5);
            var tlMorph = compMorph.layers.addText("ALPHA");
            selectOnly(compMorph, [tlMorph]);

            var morphRes = TA.api.applyTextMorph({
                method: "scramble",
                textB: "OMEGA",
                params: { duration: 1.4 }
            });
            var tProp = tlMorph.property("ADBE Text Properties");
            var stProp = TA.textDocProp(tlMorph);
            var numKeys = stProp.numKeys;
            var okMorph = (morphRes.successCount === 1 && numKeys >= 1);
            record("CFX-02-Morph", "Tool 2: text-morph Scramble & Mid-Swap Keyframe", okMorph, "success=" + morphRes.successCount + " keys=" + numKeys);
        } catch (eMorph) {
            record("CFX-02-Morph", "Tool 2: text-morph", false, String(eMorph));
        }

        // ===================================================================
        // 3. TOOL 3: text-geometry (3D Cube 6 Faces, Cylinder, Sphere, Helix)
        // ===================================================================
        try {
            var compGeo = makeTestComp("QA_Text_Geometry", 1920, 1080, 5);
            var geoRes = TA.api.applyTextGeometry({
                mode: "cube",
                text: "SAN TYPE",
                params: { cubeSize: 400, autoRotate: true, orbitSpeed: 20 }
            });

            var ctrl = compGeo.layer("SANTYPE_Geo_Control_cube");
            var face1 = compGeo.layer("SANTYPE_cube_1_Front");
            var face2 = compGeo.layer("SANTYPE_cube_2_Back");
            var rotYExpr = ctrl ? ctrl.property("ADBE Transform Group").property("ADBE Rotate Y").expression : "";
            var exprErr = ctrl ? ctrl.property("ADBE Transform Group").property("ADBE Rotate Y").expressionError : "no-ctrl";

            var okCube = (geoRes.successCount === 6 && ctrl !== null && face1 !== null && face2 !== null && exprErr === "");
            record("CFX-03-Geometry-Cube", "Tool 3: text-geometry 3D Cube 6 Faces & Orbit Controller", okCube, "faces=" + geoRes.successCount + " exprErr=" + exprErr);

            // Test 0 and 1 instance clamping in AE
            var geoZero = TACore.computeGeometryInstances("cube", 0);
            var geoOne = TACore.computeGeometryInstances("cube", 1);
            var okClamping = (geoZero.length === 0 && geoOne.length === 1);
            record("CFX-03-Geometry-Clamping", "Tool 3: text-geometry 0 and 1 Instance Clamp", okClamping, "c0=" + geoZero.length + " c1=" + geoOne.length);
        } catch (eGeo) {
            record("CFX-03-Geometry", "Tool 3: text-geometry", false, String(eGeo));
        }

        // ===================================================================
        // 4. TOOL 4: glow-fx (Glow Studio Multi-pass, Bloom, Flicker Expression)
        // ===================================================================
        try {
            var compGlow = makeTestComp("QA_Glow_Studio", 1920, 1080, 5);
            var tlGlow = compGlow.layers.addText("SAN TYPE GLOW");
            selectOnly(compGlow, [tlGlow]);

            var glowRes = TA.api.applyGlowStudio({
                mode: "dark-neon",
                params: { radius: 35, intensity: 2.2, colorA: "#00ffff", colorB: "#ff007f", flicker: true, seed: 42 }
            });

            var fxGroup = tlGlow.property("ADBE Effect Parade");
            var numFx = fxGroup ? fxGroup.numProperties : 0;
            var glow1 = fxGroup ? fxGroup.property("SANTYPE_Glow_1") : null;
            var shadow = fxGroup ? fxGroup.property("SANTYPE_Glow_Shadow") : null;
            var okGlow = (glowRes.successCount === 1 && numFx >= 2 && glow1 !== null && shadow !== null);
            record("CFX-04-GlowStudio", "Tool 4: glow-fx Multi-pass ADBE Glo2 + Drop Shadow Backing", okGlow, "fxCount=" + numFx + " glow1=" + (glow1 !== null) + " shadow=" + (shadow !== null));

            // Test removal
            selectOnly(compGlow, [tlGlow]);
            var rmRes = TA.api.removeGlowStudio({});
            var fxAfterRm = tlGlow.property("ADBE Effect Parade").numProperties;
            var okRm = (rmRes.successCount === 1 && fxAfterRm === 0);
            record("CFX-04-GlowStudio-Remove", "Tool 4: glow-fx Clean Removal", okRm, "remainingFx=" + fxAfterRm);
        } catch (eGlow) {
            record("CFX-04-GlowStudio", "Tool 4: glow-fx", false, String(eGlow));
        }

        // ===================================================================
        // 5. TOOLS 5-10: Kinetic, Trail, Path, Scribble, Disintegration, Texture
        // ===================================================================
        var otherTools = [
            { toolId: "kinetic-fx", mode: "elastic", desc: "Tool 5: kinetic-fx Elastic Rubber Pop" },
            { toolId: "text-trail", mode: "cascade3d", desc: "Tool 6: text-trail 3D Cascade Echoes" },
            { toolId: "path-flow", mode: "wave", desc: "Tool 7: path-flow Wave Flow" },
            { toolId: "scribble-fx", mode: "glitch", desc: "Tool 8: scribble-fx Jitter Outline" },
            { toolId: "text-disintegration", mode: "glitch", desc: "Tool 9: text-disintegration Particle Dispersion" },
            { toolId: "texture-fx", mode: "classic-neon", desc: "Tool 10: texture-fx Stylize Overlay" }
        ];

        for (var oti = 0; oti < otherTools.length; oti++) {
            var ot = otherTools[oti];
            try {
                var compOt = makeTestComp("QA_" + ot.toolId, 1920, 1080, 5);
                var tlOt = compOt.layers.addText("SAN TYPE");
                selectOnly(compOt, [tlOt]);

                var resOt = TA.api.applyCreativeFX({
                    toolId: ot.toolId,
                    mode: ot.mode,
                    params: { duration: 1.5, glow: false }
                });

                var okOt = (resOt && resOt.successCount === 1);
                record("CFX-" + ot.toolId, ot.desc, okOt, "successCount=" + (resOt ? resOt.successCount : 0));
            } catch (eOt) {
                record("CFX-" + ot.toolId, ot.desc, false, String(eOt));
            }
        }

        // ===================================================================
        // 6. 100 PRESETS BATCH COMPILATION & EXECUTION AUDIT
        // ===================================================================
        var allPresets = TACore.CREATIVE_FX_PRESETS || [];
        results.presetResults.total = allPresets.length;

        var compPreset = makeTestComp("QA_100_Presets_Batch", 1920, 1080, 5);
        var tlPreset = compPreset.layers.addText("SAN TYPE");

        for (var pi = 0; pi < allPresets.length; pi++) {
            var pItem = allPresets[pi];
            try {
                selectOnly(compPreset, [tlPreset]);
                var pPlan = TACore.buildCreativeFXPlan({
                    toolId: pItem.toolId,
                    mode: pItem.mode,
                    previewText: "SAN TYPE",
                    params: pItem.params
                });

                // Apply preset via master dispatcher
                var applyPRes = TA.api.applyCreativeFX({
                    toolId: pItem.toolId,
                    mode: pItem.mode,
                    params: pItem.params,
                    layerIds: [TA.layerId(tlPreset)]
                });

                var okP = (applyPRes && applyPRes.successCount >= 1);
                if (okP) {
                    results.presetResults.passed++;
                } else {
                    results.presetResults.failed++;
                }

                results.presetResults.details.push({
                    id: pItem.id,
                    toolId: pItem.toolId,
                    nameEn: pItem.nameEn,
                    status: okP ? "PASS" : "FAIL"
                });

                // Clean up effects/animators between presets to maintain test isolation
                try {
                    TA.api.removeCreativeFX({ layerIds: [TA.layerId(tlPreset)] });
                } catch (eRmP) {}

            } catch (ePresetApply) {
                results.presetResults.failed++;
                results.presetResults.details.push({
                    id: pItem.id,
                    toolId: pItem.toolId,
                    nameEn: pItem.nameEn,
                    status: "FAIL",
                    error: String(ePresetApply)
                });
            }
        }

        record("PRESET-100-AUDIT", "100 Presets Batch Execution in AE", results.presetResults.failed === 0, "Passed: " + results.presetResults.passed + "/" + results.presetResults.total);

        // ===================================================================
        // 7. USER LAYER PRESERVATION & RESOURCE HYGIENE
        // ===================================================================
        try {
            var compSafe = makeTestComp("QA_Layer_Preservation", 1920, 1080, 5);
            var userBg = compSafe.layers.addSolid([0.1, 0.1, 0.1], "User Background Solid", 1920, 1080, 1);
            userBg.comment = "DO NOT DELETE: Crucial Client Background";

            var userText = compSafe.layers.addText("SAN TYPE HEADER");
            userText.comment = "Client Note: Approved by Producer";
            selectOnly(compSafe, [userText]);

            // Apply Creative FX
            TA.api.applyCreativeFX({ toolId: "glow-fx", mode: "classic-neon", params: { radius: 40 } });

            // Remove Creative FX
            selectOnly(compSafe, [userText]);
            TA.api.removeCreativeFX({});

            // Verify user solid and original text comments remain 100% untouched
            var bgStillExists = (compSafe.layer("User Background Solid") !== null);
            var bgComment = bgStillExists ? compSafe.layer("User Background Solid").comment : "";
            var textComment = userText.comment;

            var okSafe = (bgStillExists && bgComment === "DO NOT DELETE: Crucial Client Background" && textComment.indexOf("Client Note: Approved by Producer") !== -1);
            record("SAFETY-Hygiene", "User Layer & Comment Preservation across Apply/Remove", okSafe, "bgPreserved=" + bgStillExists);
        } catch (eSafe) {
            record("SAFETY-Hygiene", "User Layer Preservation", false, String(eSafe));
        }

    } catch (eFatal) {
        record("FATAL", "Unhandled exception in ae_creative_fx_native_suite.jsx", false, String(eFatal));
    } finally {
        for (var ci = createdComps.length - 1; ci >= 0; ci--) {
            try { createdComps[ci].remove(); } catch (eRm) {}
        }
        try { app.suppressDialogs = prevSuppress; } catch (eSup2) {}
        writeReport();
    }
})();
