const fs = require('fs');
const path = require('path');
const vm = require('vm');

const HOST_PATH = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/host/host.jsx';
let content = fs.readFileSync(HOST_PATH, 'utf8');

console.log('=== Adding 3 Advanced Animation Studios to host.jsx ===');

// Check if already injected
if (content.includes('TA.api.applyTextTypingStudio')) {
  console.log('Already injected, skipping.');
  process.exit(0);
}

const targetMarker = 'TA.api.inspectTextForMorph = function (args) {';
const markerIndex = content.indexOf(targetMarker);
if (markerIndex === -1) {
  console.error('FATAL: Could not find targetMarker in host.jsx');
  process.exit(1);
}

const studiosCode = `// =========================================================================
// SANTYPE ADVANCED STUDIOS (Text Typing, Chat Bubble, Extrusion FX)
// =========================================================================

// --- 1. TEXT SELECTION & TYPING STUDIO ---
TA.api.applyTextTypingStudio = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var presetName = o.presetName || "Windows 11 Text Selection";
    var text = String(o.initialText || (o.keyframeTimeline && o.keyframeTimeline[0] && o.keyframeTimeline[0].text) || "Welcome to SANTYPE");
    var fontSize = Math.max(12, Number(o.fontSize || 48));
    var textColor = o.textColor ? TACore.hexToRgb01(o.textColor) : [1, 1, 1];
    var highlightColor = o.highlightColor ? TACore.hexToRgb01(o.highlightColor) : [0, 0.4, 0.85];
    var caretColor = o.caretColor ? TACore.hexToRgb01(o.caretColor) : [0.22, 0.74, 0.97];
    var highlightOpacity = Number(o.highlightOpacity !== undefined ? o.highlightOpacity * 100 : 55);
    var caretWidth = Math.max(1, Number(o.caretWidth || 2.5));
    var showCaret = o.showCaret !== false;
    var handles = !!o.handles;
    var handleColor = o.handleColor ? TACore.hexToRgb01(o.handleColor) : highlightColor;
    var handleRadius = Number(o.handleRadius || 7);

    var createdLayers = [];
    var controller = null;

    TA.withUndo("SANTYPE Text Selection & Typing (" + presetName + ")", function () {
        // 1. Controller Null
        controller = comp.layers.addNull();
        controller.name = "SANTYPE_Typing_Control";
        controller.position.setValue([comp.width / 2, comp.height / 2]);
        SANT_addSlider(controller, "Highlight Opacity", highlightOpacity);
        SANT_addSlider(controller, "Caret Width", caretWidth);
        SANT_addSlider(controller, "Caret Opacity", 100);
        SANT_addCheckbox(controller, "Caret Blink", o.blinkIdle ? 1 : 0);
        SANT_addSlider(controller, "Blink Frequency", Number(o.blinkFreq || 1.8));
        controller.comment = JSON.stringify({
            santype: "typing-controller",
            presetId: o.presetId,
            presetName: presetName
        });
        createdLayers.push(controller);

        // 2. Text Layer
        var textLayer = null;
        var sel = comp.selectedLayers;
        if (sel && sel.length > 0 && sel[0] instanceof TextLayer) {
            textLayer = sel[0];
        } else {
            textLayer = comp.layers.addText(text);
            textLayer.position.setValue([comp.width / 2 - 200, comp.height / 2]);
        }
        textLayer.name = "SANTYPE_Typing_Text";
        try {
            var tp = TA.textDocProp(textLayer);
            var doc = tp.value;
            doc.fontSize = fontSize;
            doc.fillColor = textColor;
            doc.applyFill = true;
            doc.applyStroke = false;
            tp.setValue(doc);
        } catch (eDoc) {}
        textLayer.parent = controller;
        createdLayers.push(textLayer);

        // Animate Source Text Keyframes if timeline provided
        var kfs = o.keyframeTimeline || [];
        if (kfs.length > 0) {
            var sTextProp = textLayer.property("ADBE Text Properties").property("ADBE Text Document");
            for (var k = 0; k < kfs.length; k++) {
                var kf = kfs[k];
                try {
                    var docK = tp.value;
                    docK.text = kf.text;
                    docK.fontSize = fontSize;
                    docK.fillColor = textColor;
                    sTextProp.setValueAtTime(comp.time + kf.time, docK);
                } catch (eKf) {}
            }
        }

        // 3. Selection Highlight Shape Layer (placed directly underneath textLayer)
        var highlightLayer = comp.layers.addShape();
        highlightLayer.name = "SANTYPE_Select_Highlight";
        highlightLayer.moveAfter(textLayer);
        highlightLayer.parent = textLayer;
        highlightLayer.position.setValue([0, 0]);

        var hContents = highlightLayer.property("ADBE Root Vectors Group");
        var hGroup = hContents.addProperty("ADBE Vector Group");
        hGroup.name = "Highlight_Box";
        var hRect = hGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
        var hFill = hGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
        hFill.property("ADBE Vector Fill Color").setValue(highlightColor);

        // Link highlight opacity to controller slider
        hFill.property("ADBE Vector Fill Opacity").expression =
            'try { thisComp.layer("SANTYPE_Typing_Control").effect("Highlight Opacity")(1); } catch(e) { ' + highlightOpacity + '; }';

        hRect.property("ADBE Vector Rect Size").setValue([200, fontSize * 1.25]);
        hRect.property("ADBE Vector Rect Position").setValue([100, -fontSize * 0.35]);
        createdLayers.push(highlightLayer);

        // 4. Selection Caret Layer (Vertical moving line at active selection edge)
        if (showCaret) {
            var caretLayer = comp.layers.addShape();
            caretLayer.name = "SANTYPE_Select_Caret";
            caretLayer.parent = textLayer;
            caretLayer.position.setValue([0, 0]);

            var cContents = caretLayer.property("ADBE Root Vectors Group");
            var cGroup = cContents.addProperty("ADBE Vector Group");
            cGroup.name = "Caret_Line";
            var cRect = cGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
            var cFill = cGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
            cFill.property("ADBE Vector Fill Color").setValue(caretColor);

            cRect.property("ADBE Vector Rect Size").setValue([caretWidth, fontSize * 1.2]);
            cRect.property("ADBE Vector Rect Position").setValue([0, -fontSize * 0.35]);

            caretLayer.property("ADBE Transform Group").property("ADBE Opacity").expression =
                'var ctrl = thisComp.layer("SANTYPE_Typing_Control");\\n' +
                'var op = ctrl.effect("Caret Opacity")(1);\\n' +
                'var blink = ctrl.effect("Caret Blink")(1);\\n' +
                'var freq = ctrl.effect("Blink Frequency")(1);\\n' +
                'if (blink == 1) {\\n' +
                '  (Math.sin(time * Math.PI * freq) > 0) ? op : 0;\\n' +
                '} else { op; }';

            createdLayers.push(caretLayer);
        }

        // 5. Mobile Selection Handles (iOS / Android Pins)
        if (handles) {
            var handlesLayer = comp.layers.addShape();
            handlesLayer.name = "SANTYPE_Select_Handles";
            handlesLayer.parent = textLayer;
            handlesLayer.position.setValue([0, 0]);

            var hanContents = handlesLayer.property("ADBE Root Vectors Group");
            var sPinGroup = hanContents.addProperty("ADBE Vector Group");
            sPinGroup.name = "Start_Pin";
            var sPinCircle = sPinGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
            sPinCircle.property("ADBE Vector Ellipse Size").setValue([handleRadius * 2, handleRadius * 2]);
            sPinCircle.property("ADBE Vector Ellipse Position").setValue([0, -fontSize * 0.95]);
            var sPinFill = sPinGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
            sPinFill.property("ADBE Vector Fill Color").setValue(handleColor);

            var ePinGroup = hanContents.addProperty("ADBE Vector Group");
            ePinGroup.name = "End_Pin";
            var ePinCircle = ePinGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
            ePinCircle.property("ADBE Vector Ellipse Size").setValue([handleRadius * 2, handleRadius * 2]);
            ePinCircle.property("ADBE Vector Ellipse Position").setValue([200, fontSize * 0.35]);
            var ePinFill = ePinGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
            ePinFill.property("ADBE Vector Fill Color").setValue(handleColor);

            createdLayers.push(handlesLayer);
        }

        for (var si = 1; si <= comp.numLayers; si++) {
            try { comp.layer(si).selected = false; } catch (eDesel) {}
        }
        controller.selected = true;
    });

    return {
        status: "OK",
        controllerName: controller ? controller.name : "",
        layersCount: createdLayers.length,
        preset: presetName
    };
};

TA.api.updateTextTypingStudio = function (args) {
    return TA.api.applyTextTypingStudio(args);
};

// --- 2. CHAT BUBBLE ANIMATOR STUDIO ---
TA.api.applyChatBubbleStudio = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var presetName = o.presetName || "WhatsApp Dark";
    var messages = o.messages || [];
    var viewport = o.viewport || { width: 1080, height: 1920 };
    var incomingBg = o.incomingBg ? TACore.hexToRgb01(o.incomingBg) : [0.12, 0.17, 0.20];
    var outgoingBg = o.outgoingBg ? TACore.hexToRgb01(o.outgoingBg) : [0.0, 0.36, 0.29];
    var incomingText = o.incomingText ? TACore.hexToRgb01(o.incomingText) : [0.91, 0.93, 0.94];
    var outgoingText = o.outgoingText ? TACore.hexToRgb01(o.outgoingText) : [0.91, 0.93, 0.94];
    var cornerRadius = Number(o.cornerRadius || 14);
    var fontSize = Math.max(14, Number(o.fontSize || 28));

    var chatComp = null;
    var controller = null;

    TA.withUndo("SANTYPE Chat Bubble Animator (" + presetName + ")", function () {
        var compName = "SANTYPE_Chat_" + Math.round(Math.random() * 8999 + 1000);
        var dur = Math.max(5, Number(o.totalDuration || 6));
        chatComp = app.project.items.addComp(compName, viewport.width, viewport.height, 1, dur, comp.frameRate || 30);

        if (o.bgCompColor && o.bgCompColor !== "transparent") {
            var bgCol = TACore.hexToRgb01(o.bgCompColor);
            var bgSolid = chatComp.layers.addSolid(bgCol, "Chat_Wallpaper", viewport.width, viewport.height, 1);
            bgSolid.locked = true;
        }

        controller = chatComp.layers.addNull();
        controller.name = "SANTYPE_Chat_Control";
        controller.position.setValue([viewport.width / 2, viewport.height / 2]);
        SANT_addSlider(controller, "Scroll Y", 0);
        SANT_addSlider(controller, "Bubble Scale", 100);
        SANT_addSlider(controller, "Global Opacity", 100);
        controller.comment = JSON.stringify({
            santype: "chat-controller",
            presetId: o.presetId,
            presetName: presetName,
            messageCount: messages.length
        });

        if (o.maxScrollY && o.maxScrollY > 0) {
            var scrollProp = controller.property("ADBE Effect Parade").property("Scroll Y").property(1);
            scrollProp.setValueAtTime(0, 0);
            scrollProp.setValueAtTime(dur * 0.7, o.maxScrollY);
        }

        for (var m = 0; m < messages.length; m++) {
            var msg = messages[m];
            var isOut = msg.sender === "outgoing";
            var isTyping = msg.type === "typing";
            var bubbleW = Math.max(40, Number(msg.width || 200));
            var bubbleH = Math.max(30, Number(msg.height || 60));
            var bX = Number(msg.x || 100);
            var bY = Number(msg.y || 100);
            var startTime = Number(msg.startTime || m * 1.2);
            var animDur = Number(msg.animDuration || 0.45);

            var bubbleLayer = chatComp.layers.addShape();
            bubbleLayer.name = "Bubble_" + (m + 1) + "_" + (isOut ? "Out" : "In");
            bubbleLayer.parent = controller;

            bubbleLayer.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0]);
            var posProp = bubbleLayer.property("ADBE Transform Group").property("ADBE Position");
            posProp.setValue([bX, bY]);
            posProp.expression =
                'var sy = thisComp.layer("SANTYPE_Chat_Control").effect("Scroll Y")(1);\\n' +
                '[value[0], value[1] - sy];';

            var bContents = bubbleLayer.property("ADBE Root Vectors Group");
            var bGroup = bContents.addProperty("ADBE Vector Group");
            bGroup.name = "Bubble_Shape";
            var bRect = bGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
            bRect.property("ADBE Vector Rect Size").setValue([bubbleW, bubbleH]);
            bRect.property("ADBE Vector Rect Position").setValue([bubbleW / 2, bubbleH / 2]);
            bRect.property("ADBE Vector Rect Roundness").setValue(cornerRadius);

            var bFill = bGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
            bFill.property("ADBE Vector Fill Color").setValue(isOut ? outgoingBg : incomingBg);

            var scaleProp = bubbleLayer.property("ADBE Transform Group").property("ADBE Scale");
            scaleProp.setValueAtTime(startTime, [0, 0]);
            scaleProp.setValueAtTime(startTime + animDur * 0.7, [106, 106]);
            scaleProp.setValueAtTime(startTime + animDur, [100, 100]);

            var opProp = bubbleLayer.property("ADBE Transform Group").property("ADBE Opacity");
            opProp.setValueAtTime(startTime, 0);
            opProp.setValueAtTime(startTime + animDur * 0.4, 100);

            if (!isTyping && msg.text) {
                var txtStr = (msg.textLines && msg.textLines.length > 0) ? msg.textLines.join("\\n") : msg.text;
                var textLayer = chatComp.layers.addText(txtStr);
                textLayer.name = "Text_" + (m + 1);
                textLayer.parent = bubbleLayer;
                textLayer.property("ADBE Transform Group").property("ADBE Position").setValue([16, 12]);

                try {
                    var tProp = TA.textDocProp(textLayer);
                    var tDoc = tProp.value;
                    tDoc.fontSize = fontSize;
                    tDoc.fillColor = isOut ? outgoingText : incomingText;
                    tDoc.applyFill = true;
                    tDoc.applyStroke = false;
                    tProp.setValue(tDoc);
                } catch (eTDoc) {}

                var tOp = textLayer.property("ADBE Transform Group").property("ADBE Opacity");
                tOp.setValueAtTime(startTime, 0);
                tOp.setValueAtTime(startTime + animDur * 0.5, 100);
            }

            if (isTyping) {
                for (var d = 0; d < 3; d++) {
                    var dotLayer = chatComp.layers.addShape();
                    dotLayer.name = "TypingDot_" + (m + 1) + "_" + (d + 1);
                    dotLayer.parent = bubbleLayer;
                    dotLayer.property("ADBE Transform Group").property("ADBE Position").setValue([24 + d * 15, bubbleH / 2]);

                    var dotC = dotLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
                    dotC.property("ADBE Vector Ellipse Size").setValue([7, 7]);
                    var dotF = dotLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Graphic - Fill");
                    dotF.property("ADBE Vector Fill Color").setValue([0.6, 0.65, 0.68]);

                    dotLayer.property("ADBE Transform Group").property("ADBE Position").expression =
                        'var dY = Math.sin((time - ' + startTime + ') * 6 + ' + (d * 0.8) + ') * 4;\\n' +
                        '[value[0], value[1] + dY];';
                }
            }
        }

        var compLayer = comp.layers.add(chatComp);
        compLayer.name = "SANTYPE_Chat_Interface";
        compLayer.position.setValue([comp.width / 2, comp.height / 2]);
    });

    return {
        status: "OK",
        compName: chatComp ? chatComp.name : "",
        messageCount: messages.length,
        preset: presetName
    };
};

TA.api.updateChatBubbleStudio = function (args) {
    return TA.api.applyChatBubbleStudio(args);
};

// --- 3. EXTRUSION FX STUDIO ---
TA.api.applyExtrusionStudio = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var presetName = o.presetName || "Deep Extrusion";
    var mode = String(o.mode || "2.5D");
    var depth = Math.max(1, Number(o.depth || 60));
    var angleDeg = Number(o.angle || 45);
    var steps = Math.min(40, Math.max(6, Number(o.steps || 20)));
    var frontColor = o.frontColor ? TACore.hexToRgb01(o.frontColor) : [1, 1, 1];
    var sideColor = o.sideColor ? TACore.hexToRgb01(o.sideColor) : [0.01, 0.52, 0.78];
    var backColor = o.backColor ? TACore.hexToRgb01(o.backColor) : [0.03, 0.18, 0.29];
    var growthDur = Math.max(0.2, Number(o.growthDuration || 0.8));
    var animIn = String(o.animIn || "grow");

    var targetLayer = null;
    var sel = comp.selectedLayers;
    if (sel && sel.length > 0) {
        targetLayer = sel[0];
    }

    var createdLayers = [];
    var controller = null;

    TA.withUndo("SANTYPE Extrusion FX (" + presetName + ")", function () {
        if (!targetLayer) {
            targetLayer = comp.layers.addText(o.text || "SANTYPE");
            targetLayer.position.setValue([comp.width / 2, comp.height / 2]);
            try {
                var tp = TA.textDocProp(targetLayer);
                var doc = tp.value;
                doc.fontSize = 72;
                doc.fillColor = frontColor;
                doc.justification = ParagraphJustification.CENTER_JUSTIFY;
                tp.setValue(doc);
            } catch (eD) {}
        }

        // Native 3D Extrusion
        if (mode === "native3D") {
            targetLayer.threeDLayer = true;
            try {
                var geo = targetLayer.property("ADBE Geometry Options Group");
                if (geo) {
                    var extProp = geo.property("ADBE Extrusion Depth");
                    if (extProp) {
                        extProp.setValueAtTime(comp.time, 0);
                        extProp.setValueAtTime(comp.time + growthDur, depth);
                    }
                    var bevelProp = geo.property("ADBE Bevel Depth");
                    if (bevelProp) { bevelProp.setValue(Number(o.bevelDepth || 4)); }
                }
            } catch (eNative) {}

            targetLayer.comment = JSON.stringify({
                santype: "extrusion-native3d",
                presetName: presetName,
                depth: depth
            });
            createdLayers.push(targetLayer);
            return;
        }

        // Fast 2.5D Extrusion
        controller = comp.layers.addNull();
        controller.name = "SANTYPE_Extrude_Control";
        controller.position.setValue(targetLayer.position.value);
        controller.threeDLayer = false;

        SANT_addSlider(controller, "Extrusion Depth", depth);
        SANT_addSlider(controller, "Extrusion Angle", angleDeg);
        SANT_addSlider(controller, "Perspective", Number(o.perspective || 0.08) * 100);

        var depthProp = controller.property("ADBE Effect Parade").property("Extrusion Depth").property(1);
        depthProp.setValueAtTime(comp.time, 0);
        if (animIn === "grow_elastic") {
            depthProp.setValueAtTime(comp.time + growthDur * 0.7, depth * 1.3);
            depthProp.setValueAtTime(comp.time + growthDur, depth);
        } else {
            depthProp.setValueAtTime(comp.time + growthDur, depth);
        }

        controller.comment = JSON.stringify({
            santype: "extrusion-controller",
            presetName: presetName,
            slicesCount: steps
        });
        createdLayers.push(controller);

        targetLayer.name = targetLayer.name + "_FrontFace";
        targetLayer.parent = controller;
        targetLayer.position.setValue([0, 0]);

        for (var s = steps; s >= 1; s--) {
            var slice = targetLayer.duplicate();
            slice.name = "Extrude_Slice_" + s;
            slice.parent = controller;
            slice.moveAfter(targetLayer);

            var ratio = s / steps;
            slice.property("ADBE Transform Group").property("ADBE Position").expression =
                'var ctrl = thisComp.layer("SANTYPE_Extrude_Control");\\n' +
                'var d = ctrl.effect("Extrusion Depth")(1);\\n' +
                'var a = ctrl.effect("Extrusion Angle")(1);\\n' +
                'var dist = d * ' + ratio.toFixed(4) + ';\\n' +
                'var rad = a * Math.PI / 180;\\n' +
                '[dist * Math.cos(rad), dist * Math.sin(rad)];';

            slice.property("ADBE Transform Group").property("ADBE Scale").expression =
                'var ctrl = thisComp.layer("SANTYPE_Extrude_Control");\\n' +
                'var p = ctrl.effect("Perspective")(1) / 100;\\n' +
                'var sc = 100 * (1 - (' + ratio.toFixed(4) + ' * p));\\n' +
                '[sc, sc];';

            try {
                var fxFill = slice.property("ADBE Effect Parade").addProperty("ADBE Fill");
                fxFill.name = "Slice Color";
                var col = ratio <= 0.5 ?
                    [sideColor[0] * (ratio * 2) + frontColor[0] * (1 - ratio * 2),
                     sideColor[1] * (ratio * 2) + frontColor[1] * (1 - ratio * 2),
                     sideColor[2] * (ratio * 2) + frontColor[2] * (1 - ratio * 2)] :
                    [backColor[0] * ((ratio - 0.5) * 2) + sideColor[0] * (1 - (ratio - 0.5) * 2),
                     backColor[1] * ((ratio - 0.5) * 2) + sideColor[1] * (1 - (ratio - 0.5) * 2),
                     backColor[2] * ((ratio - 0.5) * 2) + sideColor[2] * (1 - (ratio - 0.5) * 2)];
                fxFill.property("ADBE Fill-0002").setValue(col);
            } catch (eFill) {}

            slice.comment = JSON.stringify({ santype: "extrusion-slice", sliceIndex: s });
            createdLayers.push(slice);
        }

        for (var si = 1; si <= comp.numLayers; si++) {
            try { comp.layer(si).selected = false; } catch (eDes) {}
        }
        controller.selected = true;
    });

    return {
        status: "OK",
        mode: mode,
        slicesCount: steps,
        preset: presetName
    };
};

TA.api.removeExtrusionStudio = function (args) {
    var comp = TA.requireActiveComp();
    var removedCount = 0;
    TA.withUndo("Remove SANTYPE Extrusion FX", function () {
        for (var i = comp.numLayers; i >= 1; i--) {
            var lyr = comp.layer(i);
            if (lyr.name.indexOf("Extrude_Slice_") === 0 || lyr.name === "SANTYPE_Extrude_Control") {
                lyr.remove();
                removedCount++;
            }
        }
    });
    return { status: "OK", removedCount: removedCount };
};

`;

const updatedContent = content.slice(0, markerIndex) + studiosCode + content.slice(markerIndex);
fs.writeFileSync(HOST_PATH, updatedContent, 'utf8');
console.log('✓ host.jsx successfully updated with 3 studios.');
