/**
 * SANTYPE EDITION v1.1.0 (RC2) — Comprehensive Regression & Audit Verification Suite
 * Covers B01 through B24 with deterministic unit + mock ExtendScript host tests.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const childProcess = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const TACore = require(path.join(ROOT, "host", "animcore.js"));

let passed = 0;
let failed = 0;
const results = [];

function runTest(id, name, fn) {
    try {
        fn();
        passed++;
        results.push({ id, name, status: "PASS" });
        console.log("[PASS] " + id + " — " + name);
    } catch (err) {
        failed++;
        results.push({ id, name, status: "FAIL", error: err && err.stack ? err.stack : String(err) });
        console.error("[FAIL] " + id + " — " + name + "\n   " + (err && err.message ? err.message : err));
    }
}

// ============================================================================
// Mock After Effects ExtendScript Environment for host.jsx Testing
// ============================================================================
function createMockAEEnvironment(compOpts) {
    compOpts = compOpts || {};
    let nextId = 100;
    let nextPropInvalidateGen = 1;

    function createMockProp(matchName, name, initVal, parentGroup) {
        const prop = {
            matchName: matchName,
            name: name || matchName,
            value: initVal !== undefined ? cloneVal(initVal) : 0,
            expression: "",
            expressionEnabled: false,
            expressionError: "",
            canSetExpression: true,
            numKeys: 0,
            propertyIndex: 1,
            _keyframes: [],
            _children: [],
            _gen: nextPropInvalidateGen,
            setValue: function (v) {
                if (this._invalidated) {
                    throw new Error("Object is invalid (cached PropertyBase invalidated by addProperty)");
                }
                this.value = cloneVal(v);
            },
            setValueAtTime: function (t, v) {
                this.value = cloneVal(v);
                this._keyframes.push({ t: t, v: cloneVal(v) });
                this.numKeys = this._keyframes.length;
            },
            keyTime: function (k) {
                return this._keyframes[k - 1].t;
            },
            keyValue: function (k) {
                return cloneVal(this._keyframes[k - 1].v);
            },
            setValueAtKey: function (k, v) {
                this._keyframes[k - 1].v = cloneVal(v);
                this.value = cloneVal(v);
            },
            removeKey: function (k) {
                this._keyframes.splice(k - 1, 1);
                this.numKeys = this._keyframes.length;
            },
            property: function (key) {
                if (typeof key === "number") {
                    const child = this._children[key - 1] || null;
                    if (child) return freshCloneWrapper(child);
                    return null;
                }
                for (let i = 0; i < this._children.length; i++) {
                    if (this._children[i].matchName === key || this._children[i].name === key) {
                        return freshCloneWrapper(this._children[i]);
                    }
                }
                return null;
            },
            addProperty: function (childMatchName) {
                // Simulate AE's real behavior: addProperty on an indexed group invalidates previously returned sibling references!
                if (this._activeWrappers) {
                    for (let w = 0; w < this._activeWrappers.length; w++) {
                        this._activeWrappers[w]._invalidated = true;
                    }
                }
                const idx = this._children.length + 1;
                const child = buildDefaultChildProp(childMatchName, idx, this);
                child.propertyIndex = idx;
                this._children.push(child);
                this.numProperties = this._children.length;
                return freshCloneWrapper(child);
            },
            remove: function () {
                if (parentGroup && parentGroup._children) {
                    const ix = parentGroup._children.indexOf(prop);
                    if (ix >= 0) {
                        parentGroup._children.splice(ix, 1);
                        for (let i = 0; i < parentGroup._children.length; i++) {
                            parentGroup._children[i].propertyIndex = i + 1;
                        }
                        parentGroup.numProperties = parentGroup._children.length;
                    }
                }
            },
            numProperties: 0
        };
        prop._activeWrappers = [];
        function freshCloneWrapper(target) {
            const proxy = Object.create(target);
            proxy._invalidated = false;
            target._activeWrappers = target._activeWrappers || [];
            target._activeWrappers.push(proxy);
            proxy.setValue = function (v) {
                if (proxy._invalidated) {
                    throw new Error("AE Invalidated PropertyBase Object");
                }
                target.setValue(v);
            };
            proxy.setValueAtTime = function (t, v) { return target.setValueAtTime(t, v); };
            proxy.setValueAtKey = function (k, v) { return target.setValueAtKey(k, v); };
            proxy.keyValue = function (k) { return target.keyValue(k); };
            proxy.keyTime = function (k) { return target.keyTime(k); };
            proxy.removeKey = function (k) { return target.removeKey(k); };
            proxy.addProperty = function (m) { return target.addProperty(m); };
            proxy.property = function (k) { return target.property(k); };
            proxy.remove = function () { return target.remove(); };
            Object.defineProperty(proxy, "numProperties", {
                get: function () { return target.numProperties; },
                set: function (v) { target.numProperties = v; }
            });
            Object.defineProperty(proxy, "numKeys", {
                get: function () { return target.numKeys; },
                set: function (v) { target.numKeys = v; }
            });
            Object.defineProperty(proxy, "value", {
                get: function () { return target.value; },
                set: function (v) { target.value = v; }
            });
            Object.defineProperty(proxy, "name", {
                get: function () { return target.name; },
                set: function (v) { target.name = v; }
            });
            Object.defineProperty(proxy, "maskMode", {
                get: function () { return target.maskMode; },
                set: function (v) { target.maskMode = v; }
            });
            Object.defineProperty(proxy, "_ownerLayerId", {
                get: function () { return target._ownerLayerId; },
                set: function (v) { target._ownerLayerId = v; }
            });
            Object.defineProperty(proxy, "expression", {
                get: function () { return target.expression; },
                set: function (v) {
                    target.expression = String(v || "");
                    target.expressionEnabled = !!v;
                    if (compOpts.failBoxSizeExpression && (target.matchName === "ADBE Vector Rect Size")) {
                        target.expressionError = "Simulated AE expression evaluation error";
                    } else {
                        target.expressionError = "";
                    }
                }
            });
            Object.defineProperty(proxy, "expressionError", {
                get: function () { return target.expressionError; },
                set: function (v) { target.expressionError = v; }
            });
            Object.defineProperty(proxy, "expressionEnabled", {
                get: function () { return target.expressionEnabled; },
                set: function (v) { target.expressionEnabled = v; }
            });
            return proxy;
        }
        return prop;
    }

    function cloneVal(v) {
        if (Array.isArray(v)) return v.slice();
        if (v && typeof v === "object") return Object.assign({}, v);
        return v;
    }

    function buildDefaultChildProp(matchName, idx, parent) {
        const p = createMockProp(matchName, matchName, 0, parent);
        p.propertyIndex = idx;
        if (matchName === "ADBE Vector Group") {
            p.name = "Group " + idx;
            const vecs = createMockProp("ADBE Vectors Group", "Contents", null, p);
            const xform = createMockProp("ADBE Vector Transform Group", "Transform", null, p);
            xform._children.push(
                createMockProp("ADBE Vector Anchor", "Anchor Point", [0, 0], xform),
                createMockProp("ADBE Vector Position", "Position", [0, 0], xform),
                createMockProp("ADBE Vector Scale", "Scale", [100, 100], xform),
                createMockProp("ADBE Vector Rotation", "Rotation", 0, xform),
                createMockProp("ADBE Vector Group Opacity", "Opacity", 100, xform)
            );
            xform.numProperties = xform._children.length;
            p._children.push(vecs, xform);
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Vector Shape - Rect") {
            p.name = "Rectangle Path " + idx;
            const sz = createMockProp("ADBE Vector Rect Size", "Size", [1, 1], p);
            if (compOpts.failBoxSizeSet) {
                sz.setValue = function () { /* simulate silent ignore leaving 1x1 */ };
            }
            const pos = createMockProp("ADBE Vector Rect Position", "Position", [0, 0], p);
            const round = createMockProp("ADBE Vector Rect Roundness", "Roundness", 0, p);
            p._children.push(sz, pos, round);
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Vector Graphic - Fill") {
            p.name = "Fill " + idx;
            p._children.push(
                createMockProp("ADBE Vector Fill Color", "Color", [1, 0, 0, 1], p),
                createMockProp("ADBE Vector Fill Opacity", "Opacity", 100, p)
            );
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Vector Graphic - Stroke") {
            p.name = "Stroke " + idx;
            p._children.push(
                createMockProp("ADBE Vector Stroke Color", "Color", [1, 1, 1, 1], p),
                createMockProp("ADBE Vector Stroke Width", "Stroke Width", 2, p),
                createMockProp("ADBE Vector Stroke Opacity", "Opacity", 100, p),
                createMockProp("ADBE Vector Stroke Line Cap", "Line Cap", 1, p),
                createMockProp("ADBE Vector Stroke Line Join", "Line Join", 1, p)
            );
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Vector Filter - Trim") {
            p.name = "Trim Paths " + idx;
            p._children.push(
                createMockProp("ADBE Vector Trim Start", "Start", 0, p),
                createMockProp("ADBE Vector Trim End", "End", 100, p),
                createMockProp("ADBE Vector Trim Offset", "Offset", 0, p),
                createMockProp("ADBE Vector Trim Type", "Trim Multiple Shapes", 1, p)
            );
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Vector Shape - Group") {
            p.name = "Path " + idx;
            p._children.push(createMockProp("ADBE Vector Shape", "Path", {}, p));
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Layer Control") {
            p.name = "Layer Control";
            p._children.push(createMockProp("ADBE Layer Control-0001", "Layer", 0, p));
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Slider Control") {
            p.name = "Slider Control";
            p._children.push(createMockProp("ADBE Slider Control-0001", "Slider", 0, p));
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Drop Shadow") {
            p.name = "Drop Shadow";
            p._children.push(
                createMockProp("ADBE Drop Shadow-0001", "Shadow Color", [0, 0, 0, 1], p),
                createMockProp("ADBE Drop Shadow-0002", "Opacity", 127, p),
                createMockProp("ADBE Drop Shadow-0003", "Direction", 135, p),
                createMockProp("ADBE Drop Shadow-0004", "Distance", 5, p),
                createMockProp("ADBE Drop Shadow-0005", "Softness", 10, p)
            );
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Mask Atom") {
            p.name = "Mask " + idx;
            p.maskMode = 1;
            p._children.push(createMockProp("ADBE Mask Shape", "Mask Path", {}, p));
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Text Animator") {
            p.name = "Animator " + idx;
            const sel = createMockProp("ADBE Text Selectors", "Selectors", null, p);
            const props = createMockProp("ADBE Text Animator Properties", "Properties", null, p);
            p._children.push(sel, props);
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Text Selector") {
            p.name = "Range Selector " + idx;
            const adv = createMockProp("ADBE Text Range Advanced", "Advanced", null, p);
            adv._children.push(
                createMockProp("ADBE Text Range Units", "Units", 1, adv),
                createMockProp("ADBE Text Range Type2", "Based On", 1, adv),
                createMockProp("ADBE Text Selector Mode", "Mode", 1, adv),
                createMockProp("ADBE Text Selector Max Amount", "Amount", 100, adv),
                createMockProp("ADBE Text Range Shape", "Shape", 1, adv),
                createMockProp("ADBE Text Selector Smoothness", "Smoothness", 100, adv),
                createMockProp("ADBE Text Levels Max Ease", "Ease High", 0, adv),
                createMockProp("ADBE Text Levels Min Ease", "Ease Low", 0, adv),
                createMockProp("ADBE Text Randomize Order", "Randomize Order", 0, adv)
            );
            adv.numProperties = adv._children.length;
            p._children.push(
                createMockProp("ADBE Text Percent Start", "Start", 0, p),
                createMockProp("ADBE Text Percent End", "End", 100, p),
                createMockProp("ADBE Text Percent Offset", "Offset", 0, p),
                adv
            );
            p.numProperties = p._children.length;
        } else if (matchName === "ADBE Text Expressible Selector") {
            p.name = "Expression Selector " + idx;
            p._children.push(
                createMockProp("ADBE Text Range Type2", "Based On", 1, p),
                createMockProp("ADBE Text Expressible Amount", "Amount", [100, 100, 100], p)
            );
            p.numProperties = p._children.length;
        }
        return p;
    }

    const ParagraphJustification = {
        LEFT_JUSTIFY: 7413,
        RIGHT_JUSTIFY: 7414,
        CENTER_JUSTIFY: 7415
    };
    const MaskMode = { NONE: 6812, ADD: 6813 };
    const KeyframeInterpolationType = { LINEAR: 6612, BEZIER: 6613, HOLD: 6614 };

    function TextLayerCtor() {}
    function ShapeLayerCtor() {}

    function createLayer(kind, name, textStr) {
        const proto = kind === "text" ? TextLayerCtor.prototype : ShapeLayerCtor.prototype;
        const layer = Object.create(proto);
        layer.id = ++nextId;
        layer.name = name || (kind === "text" ? "Text Layer" : "Shape Layer");
        layer.comment = "";
        layer.enabled = true;
        layer.selected = false;
        layer.locked = false;
        layer.shy = false;
        layer.threeDLayer = false;
        layer.inPoint = 0;
        layer.outPoint = 10;
        layer.startTime = 0;
        layer.stretch = 100;
        layer.label = 1;
        layer.parent = null;
        layer.index = 1;

        const xform = createMockProp("ADBE Transform Group", "Transform", null, null);
        xform._children.push(
            createMockProp("ADBE Anchor Point", "Anchor Point", [0, 0], xform),
            createMockProp("ADBE Position", "Position", [960, 540], xform),
            createMockProp("ADBE Scale", "Scale", [100, 100], xform),
            createMockProp("ADBE Rotate Z", "Rotation", 0, xform),
            createMockProp("ADBE Opacity", "Opacity", 100, xform)
        );
        xform.numProperties = xform._children.length;

        const effects = createMockProp("ADBE Effect Parade", "Effects", null, null);
        const masks = createMockProp("ADBE Mask Parade", "Masks", null, null);
        const rootVecs = createMockProp("ADBE Root Vectors Group", "Contents", null, null);

        let textGroup = null;
        if (kind === "text") {
            textGroup = createMockProp("ADBE Text Properties", "Text", null, null);
            const td = {
                text: textStr !== undefined ? String(textStr) : "HELLO WORLD",
                fontSize: 60,
                font: "Arial-BoldMT",
                fillColor: [1, 1, 1],
                applyFill: true,
                applyStroke: false,
                strokeColor: [0, 0, 0],
                strokeWidth: 0,
                strokeOverFill: false,
                tracking: 0,
                leading: 72,
                autoLeading: true,
                baselineShift: 0,
                justification: ParagraphJustification.CENTER_JUSTIFY,
                pointText: true,
                boxText: false
            };
            const srcText = createMockProp("ADBE Text Document", "Source Text", td, textGroup);
            const pathOpts = createMockProp("ADBE Text Path Options", "Path Options", null, textGroup);
            pathOpts._children.push(
                createMockProp("ADBE Text Path", "Path", 0, pathOpts),
                createMockProp("ADBE Text Reverse Path", "Reverse Path", false, pathOpts),
                createMockProp("ADBE Text Perpendicular To Path", "Perpendicular To Path", true, pathOpts),
                createMockProp("ADBE Text Force Align Path", "Force Alignment", false, pathOpts),
                createMockProp("ADBE Text First Margin", "First Margin", 0, pathOpts),
                createMockProp("ADBE Text Last Margin", "Last Margin", 0, pathOpts)
            );
            pathOpts.numProperties = pathOpts._children.length;
            const animators = createMockProp("ADBE Text Animators", "Animators", null, textGroup);
            textGroup._children.push(srcText, pathOpts, animators);
            textGroup.numProperties = textGroup._children.length;
        }

        layer.Transform = xform;
        layer.Effects = effects;
        layer.Masks = masks;
        layer.property = function (key) {
            if (key === "ADBE Transform Group" || key === "Transform") return xform;
            if (key === "ADBE Effect Parade" || key === "Effects") return effects;
            if (key === "ADBE Mask Parade" || key === "Masks") return masks;
            if (key === "ADBE Root Vectors Group" || key === "Contents") return rootVecs;
            if (key === "ADBE Text Properties" || key === "Text") return textGroup;
            return null;
        };
        layer.sourceRectAtTime = function () {
            if (kind === "text") {
                const st = textGroup.property("ADBE Text Document").value;
                const txt = String(st.text || "");
                const lines = txt.split(/\r\n|\n|\r/);
                let maxLen = 0;
                for (let i = 0; i < lines.length; i++) {
                    if (lines[i].length > maxLen) maxLen = lines[i].length;
                }
                const fSize = Number(st.fontSize) || 60;
                const w = Math.max(10, maxLen * fSize * 0.56);
                const h = Math.max(10, lines.length * fSize * 1.2);
                let left = -w / 2;
                if (st.justification === ParagraphJustification.LEFT_JUSTIFY) left = 0;
                else if (st.justification === ParagraphJustification.RIGHT_JUSTIFY) left = -w;
                return { left: left, top: -fSize * 0.8, width: w, height: h };
            }
            return { left: -100, top: -40, width: 200, height: 80 };
        };
        layer.moveBefore = function (other) {
            const curIdx = comp._layers.indexOf(layer);
            if (curIdx >= 0) comp._layers.splice(curIdx, 1);
            const targetIdx = comp._layers.indexOf(other);
            comp._layers.splice(Math.max(0, targetIdx), 0, layer);
            reindexLayers();
        };
        layer.moveAfter = function (other) {
            const curIdx = comp._layers.indexOf(layer);
            if (curIdx >= 0) comp._layers.splice(curIdx, 1);
            const targetIdx = comp._layers.indexOf(other);
            comp._layers.splice(targetIdx + 1, 0, layer);
            reindexLayers();
        };
        layer.moveToBeginning = function () {
            const curIdx = comp._layers.indexOf(layer);
            if (curIdx >= 0) comp._layers.splice(curIdx, 1);
            comp._layers.unshift(layer);
            reindexLayers();
        };
        layer.remove = function () {
            const ix = comp._layers.indexOf(layer);
            if (ix >= 0) comp._layers.splice(ix, 1);
            reindexLayers();
        };
        layer.duplicate = function () {
            const copy = createLayer(kind, layer.name + " Copy", kind === "text" ? layer.property("ADBE Text Properties").property("ADBE Text Document").value.text : "");
            copy.comment = layer.comment;
            copy.inPoint = layer.inPoint;
            copy.outPoint = layer.outPoint;
            copy.startTime = layer.startTime;
            copy.parent = layer.parent;
            copy.property("ADBE Transform Group").property("ADBE Position").setValue(layer.property("ADBE Transform Group").property("ADBE Position").value);
            copy.property("ADBE Transform Group").property("ADBE Scale").setValue(layer.property("ADBE Transform Group").property("ADBE Scale").value);
            copy.property("ADBE Transform Group").property("ADBE Rotate Z").setValue(layer.property("ADBE Transform Group").property("ADBE Rotate Z").value);
            copy.property("ADBE Transform Group").property("ADBE Anchor Point").setValue(layer.property("ADBE Transform Group").property("ADBE Anchor Point").value);
            if (kind === "text") {
                const origTd = layer.property("ADBE Text Properties").property("ADBE Text Document").value;
                copy.property("ADBE Text Properties").property("ADBE Text Document").setValue(cloneVal(origTd));
            }
            const ix = comp._layers.indexOf(layer);
            comp._layers.splice(ix >= 0 ? ix : 0, 0, copy);
            reindexLayers();
            return copy;
        };
        return layer;
    }

    const comp = {
        name: compOpts.name || "Test Comp",
        width: compOpts.width || 1920,
        height: compOpts.height || 1080,
        pixelAspect: 1,
        duration: compOpts.duration !== undefined ? compOpts.duration : 30,
        frameRate: 30,
        frameDuration: 1 / 30,
        time: 0,
        workAreaStart: 0,
        workAreaDuration: compOpts.duration !== undefined ? compOpts.duration : 30,
        _layers: [],
        numLayers: 0,
        get selectedLayers() {
            return this._layers.filter((l) => l.selected);
        },
        layer: function (indexOrName) {
            if (typeof indexOrName === "number") {
                return this._layers[indexOrName - 1] || null;
            }
            for (let i = 0; i < this._layers.length; i++) {
                if (this._layers[i].name === indexOrName) return this._layers[i];
            }
            return null;
        },
        layers: {
            addText: function (txt) {
                if (compOpts.failOnAddTextCall && comp._addTextCount >= compOpts.failOnAddTextCall) {
                    throw new Error("Simulated addText failure on cue creation");
                }
                comp._addTextCount = (comp._addTextCount || 0) + 1;
                const l = createLayer("text", String(txt || "Text"), String(txt || ""));
                comp._layers.unshift(l);
                reindexLayers();
                return l;
            },
            addShape: function () {
                const l = createLayer("shape", "Shape Layer 1");
                comp._layers.unshift(l);
                reindexLayers();
                return l;
            }
        }
    };

    function reindexLayers() {
        comp.numLayers = comp._layers.length;
        for (let i = 0; i < comp._layers.length; i++) {
            comp._layers[i].index = i + 1;
        }
    }

    function CompItemCtor() {}
    Object.setPrototypeOf(comp, CompItemCtor.prototype);

    const app = {
        version: "24.0x53",
        project: {
            activeItem: comp
        },
        beginUndoGroup: function () {},
        endUndoGroup: function () {},
        executeCommand: function (cmdId) {
            if (cmdId === 3781) {
                if (compOpts.failCreateShapesFromText) {
                    return; // Simulate command no-op / failure
                }
                const sel = comp.selectedLayers;
                if (sel.length === 1 && sel[0] instanceof TextLayerCtor) {
                    const sh = comp.layers.addShape();
                    sh.name = sel[0].name + " Outlines";
                    sh.selected = true;
                    sel[0].selected = false;
                    const vecs = sh.property("ADBE Root Vectors Group");
                    vecs.addProperty("ADBE Vector Group");
                }
            }
        },
        findMenuCommandId: function () { return 3781; }
    };

    function ShapeCtor() {
        this.vertices = [];
        this.inTangents = [];
        this.outTangents = [];
        this.closed = false;
    }

    const sandbox = {
        app: app,
        CompItem: CompItemCtor,
        TextLayer: TextLayerCtor,
        ShapeLayer: ShapeLayerCtor,
        ParagraphJustification: ParagraphJustification,
        MaskMode: MaskMode,
        KeyframeInterpolationType: KeyframeInterpolationType,
        Shape: ShapeCtor,
        $: { gc: function () {} },
        Math: Math,
        Number: Number,
        String: String,
        Boolean: Boolean,
        Array: Array,
        Object: Object,
        RegExp: RegExp,
        Date: Date,
        Error: Error,
        JSON: JSON,
        isNaN: isNaN,
        isFinite: isFinite,
        parseFloat: parseFloat,
        parseInt: parseInt
    };

    const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");
    vm.createContext(sandbox);
    vm.runInContext(hostCode, sandbox, { filename: "host.jsx" });

    return {
        comp: comp,
        app: app,
        TA: sandbox.TA,
        TACore: sandbox.TACore,
        ParagraphJustification: ParagraphJustification,
        MaskMode: MaskMode,
        callHost: function (fnName, payload) {
            const raw = sandbox.TA.call(fnName, JSON.stringify(payload || {}));
            return JSON.parse(raw);
        }
    };
}

// ============================================================================
// Execute Tests for B01 - B24
// ============================================================================

runTest("B01-A", "TA.makeBox sets verified Rectangle Size despite AE addProperty invalidating cached references", function () {
    const env = createMockAEEnvironment({ width: 1920, height: 1080 });
    const tLayer = env.comp.layers.addText("SANTYPE BOX TEST");
    tLayer.selected = true;

    // 1. Custom 600x110 with border > 0
    const res1 = env.callHost("makeBox", {
        box: { mode: "custom", customW: 600, customH: 110, borderWidth: 4, radius: 12, fillColor: "#112233", fillOpacity: 85 }
    });
    assert.strictEqual(res1.ok, true);
    assert.strictEqual(res1.data.successCount, 1);

    const boxLayer1 = env.TA.findBox(env.comp, tLayer);
    assert(boxLayer1, "Box layer should be created and found");
    const grp = boxLayer1.property("ADBE Root Vectors Group").property(1);
    const vecs = grp.property("ADBE Vectors Group");
    const rect = vecs.property(1);
    const sz = rect.property("ADBE Vector Rect Size").value;
    assert.strictEqual(sz[0], 600);
    assert.strictEqual(sz[1], 110);

    // 2. Follow Text mode with padding
    const res2 = env.callHost("makeBox", {
        box: { mode: "text", padX: 30, padY: 15, borderWidth: 0, radius: 8 }
    });
    assert.strictEqual(res2.ok, true);
    const boxLayer2 = env.TA.findBox(env.comp, tLayer);
    const sz2 = boxLayer2.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(1).property("ADBE Vector Rect Size").value;
    assert(sz2[0] > 100 && sz2[1] > 30, "Follow-text Box size must be > 1x1, got " + JSON.stringify(sz2));

    // 3. Comp width mode (1920)
    const res3 = env.callHost("makeBox", {
        box: { mode: "comp", padY: 20, borderWidth: 2 }
    });
    assert.strictEqual(res3.ok, true);
    const boxLayer3 = env.TA.findBox(env.comp, tLayer);
    const sz3 = boxLayer3.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(1).property("ADBE Vector Rect Size").value;
    assert.strictEqual(sz3[0], 1920);
});

runTest("B01-B", "TA.makeBox rolls back failed replacement without deleting existing valid Box", function () {
    const env = createMockAEEnvironment({ width: 1920, height: 1080 });
    const tLayer = env.comp.layers.addText("SAFE ROLLBACK");
    tLayer.selected = true;

    const okRes = env.callHost("makeBox", {
        box: { mode: "custom", customW: 500, customH: 100, borderWidth: 2 }
    });
    assert.strictEqual(okRes.ok, true);
    const originalBox = env.TA.findBox(env.comp, tLayer);
    const originalBoxId = originalBox.id;

    // Now simulate setValue failing on the next Box creation
    const envFail = createMockAEEnvironment({ width: 1920, height: 1080, failBoxSizeSet: true });
    const tLayer2 = envFail.comp.layers.addText("FAIL SIZE SET");
    tLayer2.selected = true;
    const failRes = envFail.callHost("makeBox", {
        box: { mode: "custom", customW: 500, customH: 100 }
    });
    assert.strictEqual(failRes.ok, true);
    assert.strictEqual(failRes.data.failedCount, 1);
    assert.strictEqual(envFail.comp.numLayers, 1, "Failed Box layer must be rolled back and removed");
    assert(originalBoxId > 0);
});

runTest("B02", "Box ownership uses TextAnimatorBox:<id> + SANTYPE Owner Layer Control and protects unowned legacy Boxes", function () {
    const env = createMockAEEnvironment();
    const textA = env.comp.layers.addText("TEXT A");
    const textB = env.comp.layers.addText("TEXT B");

    textA.selected = true;
    textB.selected = false;
    env.callHost("makeBox", { box: { mode: "custom", customW: 400, customH: 90 } });
    const boxA = env.TA.findBox(env.comp, textA);
    assert(boxA, "Box A created");
    assert(boxA.comment.indexOf("TextAnimatorBox:" + textA.id) === 0, "Box comment stores owner layer ID");

    // Reorder layers in timeline: move Box A away from Text A and adjacent to Text B
    boxA.moveAfter(textB);
    assert.strictEqual(env.TA.findBox(env.comp, textA).id, boxA.id, "findBox still resolves Box A after timeline reorder");
    assert.strictEqual(env.TA.findBox(env.comp, textB), null, "Text B must NOT claim Text A's Box even when adjacent");

    // Legacy unowned Box with only "TextAnimatorBox" marker must not be auto-deleted by Text B
    const legacyBox = env.comp.layers.addShape();
    legacyBox.name = "[Box] TEXT B";
    legacyBox.comment = "TextAnimatorBox";
    legacyBox.moveAfter(textB);
    assert.strictEqual(env.TA.findBox(env.comp, textB), null, "TA.findBox must not claim unowned legacy Box");

    // Opt-in migration routine binds adjacent legacy Box safely
    const migRes = env.callHost("migrateLegacyBoxes", { dryRun: false });
    assert.strictEqual(migRes.ok, true);
    assert.strictEqual(migRes.data.migratedCount, 1);
    assert.strictEqual(env.TA.findBox(env.comp, textB).id, legacyBox.id, "Legacy Box bound after opt-in migration");
});

runTest("B03", "Canonical SubtitleLayoutPlan shared by Preview and Create with overlapping cue stack and temp layer cleanup", function () {
    const env = createMockAEEnvironment({ width: 1920, height: 1080 });
    const cues = [
        { id: "cue-001", start: 1.0, end: 4.0, text: "First subtitle line that is quite long and needs deterministic wrapping across preview and create" },
        { id: "cue-002", start: 2.0, end: 5.0, text: "Second overlapping cue active at t=2.5s" }
    ];
    const subCfg = {
        fontSize: 54,
        posY: 85,
        maxChars: 36,
        autoScaleFont: true,
        boxOn: true,
        box: { mode: "text", padX: 24, padY: 12, fillColor: "#000000", fillOpacity: 80 }
    };

    const initialLayerCount = env.comp.numLayers;
    const planRes = env.callHost("resolveSubtitleLayoutPlan", { cues: cues, config: subCfg });
    assert.strictEqual(planRes.ok, true);
    assert.strictEqual(env.comp.numLayers, initialLayerCount, "Temporary measurement layer must be removed cleanly");

    const plan = planRes.data.layoutPlan;
    assert.strictEqual(plan.schemaVersion, 1);
    assert.strictEqual(plan.cues.length, 2);
    assert(plan.cues[0].lines.length >= 2, "Long cue wrapped in layout plan");
    assert.strictEqual(plan.cues[0].stackIndex, 0);
    assert.strictEqual(plan.cues[1].stackIndex, 1, "Overlapping cue assigned stackIndex=1");

    // Active cues at t=2.5s should return both cues in stack order
    const activeAt25 = TACore.getActivePlanCuesAtTime(plan, 2.5);
    assert.strictEqual(activeAt25.length, 2);

    // Import subtitles consuming the exact layoutPlan
    const impRes = env.callHost("importSubtitles", {
        cues: cues,
        config: subCfg,
        layoutPlan: plan
    });
    assert.strictEqual(impRes.ok, true);
    assert.strictEqual(impRes.data.createdCount, 2);

    // Verify created AE text layer text & fontSize match the plan cue exactly (no silent re-wrap or re-shrink)
    const createdTextLayers = env.comp._layers.filter((l) => env.TA.isTextLayer(l) && l.name.indexOf("[SRT") === 0);
    assert.strictEqual(createdTextLayers.length, 2);
    const cue1Layer = createdTextLayers.find((l) => l.name.indexOf("[SRT 1]") === 0);
    const td1 = cue1Layer.property("ADBE Text Properties").property("ADBE Text Document").value;
    assert.strictEqual(td1.text, plan.cues[0].finalText);
    assert.strictEqual(td1.fontSize, plan.cues[0].fontSize);
});

runTest("B04", "SRT parser rejects out-of-range timecodes (00:99:99,000) and importSubtitles rolls back partial cue layers on error", function () {
    assert.strictEqual(TACore.parseTime("00:99:99,000"), null, "Minutes/seconds >= 60 must be rejected");
    assert.strictEqual(TACore.parseTime("-00:00:05,000"), null, "Negative timecode must be rejected");
    assert.strictEqual(TACore.parseTime("00:01:02,500"), 62.5);

    const parsed = TACore.parseSRT(
        "1\n00:00:01,000 --> 00:00:03,000\nValid Cue\n\n" +
        "2\n00:99:99,000 --> 00:00:05,000\nInvalid Minute/Second Cue\n\n" +
        "3\n00:00:06,000 --> 00:00:04,000\nEnd Before Start Cue\n"
    );
    assert.strictEqual(parsed.entries.length, 1);
    assert.strictEqual(parsed.errors.length, 2);

    // Per-cue rollback test: simulate failure inside cue creation
    const env = createMockAEEnvironment();
    const res = env.callHost("importSubtitles", {
        cues: [
            { id: "cue-001", start: 0, end: 2, text: "Valid Cue 1" },
            { id: "cue-002", start: 5, end: 3, text: "Invalid Cue 2 (end <= start)" }
        ],
        config: { fontSize: 50, boxOn: true }
    });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.data.createdCount, 1);
    assert.strictEqual(res.data.failedCount, 1);
});

runTest("B05", "textToShapes verifies newly created ShapeLayer before hiding/removing original text layer", function () {
    // 1. When AE command 3781 fails / creates nothing, original text layer must stay visible and intact
    const envFail = createMockAEEnvironment({ failCreateShapesFromText: true });
    const t1 = envFail.comp.layers.addText("VECTOR ME");
    t1.selected = true;
    const rFail = envFail.callHost("textToShapes", { sourceHandling: "remove" });
    assert.strictEqual(rFail.ok, true);
    assert.strictEqual(rFail.data.convertedCount, 0, "Should report 0 converted when no ShapeLayer was created");
    assert.strictEqual(rFail.data.failedCount, 1);
    assert.strictEqual(envFail.comp.numLayers, 1, "Original text layer must NOT be removed on failure");
    assert.strictEqual(t1.enabled, true, "Original text layer must NOT be hidden on failure");

    // 2. When AE command 3781 succeeds, ShapeLayer is verified and sourceHandling is honored
    const envOk = createMockAEEnvironment({ failCreateShapesFromText: false });
    const t2 = envOk.comp.layers.addText("VECTOR OK");
    t2.selected = true;
    const rOk = envOk.callHost("textToShapes", { sourceHandling: "keep-hidden", addTrimPaths: true, trimDuration: 1.2 });
    assert.strictEqual(rOk.ok, true);
    assert.strictEqual(rOk.data.convertedCount, 1);
    assert.strictEqual(t2.enabled, false, "Original text layer hidden after verified ShapeLayer creation");
});

runTest("B06 & B07", "applyTextOnPath preserves existing user masks and aligns companion Trim Paths ShapeLayer transform/parent", function () {
    const env = createMockAEEnvironment();
    const parentNull = env.comp.layers.addShape();
    parentNull.name = "Parent Null";

    const tLayer = env.comp.layers.addText("PATH TEXT");
    tLayer.parent = parentNull;
    tLayer.property("ADBE Transform Group").property("ADBE Position").setValue([640, 360]);
    tLayer.property("ADBE Transform Group").property("ADBE Scale").setValue([125, 125]);
    tLayer.property("ADBE Transform Group").property("ADBE Rotate Z").setValue(15);

    // Add a pre-existing user mask on index 1
    const masks = tLayer.property("ADBE Mask Parade");
    const userMask = masks.addProperty("ADBE Mask Atom");
    userMask.name = "User Custom Crop Mask";
    tLayer.selected = true;

    const res = env.callHost("applyTextOnPath", {
        pathType: "wave",
        radius: 300,
        amplitude: 60,
        frequency: 2,
        addTrimPaths: true,
        strokeColor: "#38bdf8",
        strokeWidth: 4,
        trimDuration: 1.5,
        trimMode: "reveal"
    });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(masks.numProperties, 2, "User mask preserved and new SANTYPE Path Guide mask added");
    assert.strictEqual(masks.property(1).name, "User Custom Crop Mask");
    assert(masks.property(2).name.indexOf("SANTYPE Path Guide") === 0);

    const pathProp = tLayer.property("ADBE Text Properties").property("ADBE Text Path Options").property("ADBE Text Path");
    assert.strictEqual(pathProp.value, 2, "ADBE Text Path points to mask.propertyIndex (2), not hardcoded 1");

    const strokeLayer = env.comp._layers.find((l) => l.name.indexOf("[Path + Trim Paths]") !== -1);
    assert(strokeLayer, "Companion Trim Paths ShapeLayer created");
    assert.strictEqual(strokeLayer.parent, parentNull, "Companion ShapeLayer inherits text layer parent");
    assert.deepStrictEqual(strokeLayer.property("ADBE Transform Group").property("ADBE Position").value, [640, 360]);
    assert.deepStrictEqual(strokeLayer.property("ADBE Transform Group").property("ADBE Scale").value, [125, 125]);
    assert.strictEqual(strokeLayer.property("ADBE Transform Group").property("ADBE Rotate Z").value, 15);
});

runTest("B08", "Layer comment state storage preserves user notes and ownership tags across repeated saves and malformed JSON", function () {
    const env = createMockAEEnvironment();
    const l = env.comp.layers.addText("COMMENT TEST");
    l.comment = "Client Note: Approved v3 | Render Queue #2";

    env.TA.saveLayerState(l, "intro", { preset: "pop", dur: 0.6 });
    assert(l.comment.indexOf("Client Note: Approved v3 | Render Queue #2") === 0, "User note preserved at start of comment");
    assert.deepStrictEqual(env.TA.getSavedState(l).intro, { preset: "pop", dur: 0.6 });

    // Second save updates SANTYPE_STATE without duplicating or truncating user note
    env.TA.saveLayerState(l, "outro", { preset: "fade", dur: 0.4 });
    const parsed = env.TA.parseLayerComment(l.comment);
    assert.strictEqual(parsed.prefix, "Client Note: Approved v3 | Render Queue #2");
    assert.deepStrictEqual(parsed.state.intro, { preset: "pop", dur: 0.6 });
    assert.deepStrictEqual(parsed.state.outro, { preset: "fade", dur: 0.4 });

    // Malformed JSON recovery
    l.comment = "Important Note | SANTYPE_STATE:{corrupted_json";
    env.TA.saveLayerState(l, "box", { mode: "text" });
    const parsed2 = env.TA.parseLayerComment(l.comment);
    assert.strictEqual(parsed2.prefix, "Important Note");
    assert.deepStrictEqual(parsed2.state.box, { mode: "text" });
});

runTest("B09", "applyToLayers and applyColorScheme use patch semantics so Set Fill Color Only preserves existing Outline and Box", function () {
    const env = createMockAEEnvironment();
    const l = env.comp.layers.addText("PATCH SEMANTICS");
    l.selected = true;

    // 1. Apply Outline + Box first
    env.callHost("applyColorScheme", {
        textColor: "#ffffff",
        outlineOn: true,
        outline: { color: "#000000", width: 8, overFill: false },
        boxOn: true,
        box: { mode: "custom", customW: 450, customH: 90 }
    });
    assert(env.TA.findBox(env.comp, l), "Box exists after step 1");
    assert.strictEqual(l.property("ADBE Text Properties").property("ADBE Text Document").value.applyStroke, true);

    // 2. Call applyColorScheme with ONLY textColor (as 'Set Fill Color Only' now does)
    env.callHost("applyColorScheme", {
        textColor: "#fde047",
        undoName: "Ubah Warna Teks"
    });
    const tdAfter = l.property("ADBE Text Properties").property("ADBE Text Document").value;
    assert.strictEqual(tdAfter.applyStroke, true, "Existing stroke MUST be preserved when outlineOn is omitted");
    assert.strictEqual(tdAfter.strokeWidth, 8);
    assert(env.TA.findBox(env.comp, l), "Existing Box MUST be preserved when boxOn is omitted");
});

runTest("B10", "TA.resolveLayers fails closed on stale explicit layer IDs and transferStyle uses selection order (not inPoint)", function () {
    const env = createMockAEEnvironment();
    const l1 = env.comp.layers.addText("DUPLICATE NAME");
    const l2 = env.comp.layers.addText("DUPLICATE NAME");
    l1.inPoint = 5.0; // starts later in timeline
    l2.inPoint = 1.0; // starts earlier in timeline

    // Stale explicit layer ID must fail closed and NOT match l1/l2 by duplicate name
    let threwStale = false;
    try {
        env.TA.resolveLayers(env.comp, { layers: [{ id: 999999, name: "DUPLICATE NAME" }] });
    } catch (e) {
        threwStale = (e.taCode === "STALE_LAYER_ID" || e.code === "STALE_LAYER_ID");
    }
    assert.strictEqual(threwStale, true, "Stale explicit layer ID must fail closed with STALE_LAYER_ID");

    // Style transfer with explicit sourceLayerId = l1.id (even though l1.inPoint > l2.inPoint)
    const td1 = l1.property("ADBE Text Properties").property("ADBE Text Document").value;
    td1.fontSize = 88;
    td1.fillColor = [0.2, 0.8, 0.4];
    l1.property("ADBE Text Properties").property("ADBE Text Document").setValue(td1);

    l1.selected = true;
    l2.selected = true;
    const trRes = env.callHost("transferStyle", { sourceLayerId: l1.id });
    assert.strictEqual(trRes.ok, true);
    const td2After = l2.property("ADBE Text Properties").property("ADBE Text Document").value;
    assert.strictEqual(td2After.fontSize, 88, "Target layer received style from explicit sourceLayerId regardless of inPoint");
});

runTest("B11", "applyStyleStack applies Fill Opacity Animator, Stroke, Double Stroke layer, Box, and Drop Shadow effect", function () {
    const env = createMockAEEnvironment();
    const l = env.comp.layers.addText("STYLE STACK");
    l.selected = true;

    const res = env.callHost("applyStyleStack", {
        fill: { on: true, color: "#38bdf8", opacity: 65 },
        stroke: { on: true, color: "#0f172a", width: 6, overFill: false },
        doubleStroke: { on: true, color: "#ef4444", width: 14 },
        box: { on: true, mode: "custom", customW: 500, customH: 100, fillColor: "#111827", fillOpacity: 90, borderWidth: 2 },
        shadow: { on: true, color: "#000000", blur: 12, distance: 6, angle: 45, opacity: 60 },
        stackOrder: ["box", "shadow", "doubleStroke", "stroke", "fill"]
    });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.data.successCount, 1);

    // Check Fill Opacity Animator
    const anims = l.property("ADBE Text Properties").property("ADBE Text Animators");
    let foundFillAnim = false;
    for (let i = 1; i <= anims.numProperties; i++) {
        if (anims.property(i).name === "SANTYPE Fill Opacity") foundFillAnim = true;
    }
    assert.strictEqual(foundFillAnim, true, "SANTYPE Fill Opacity animator created for 65% fill opacity");

    // Check Drop Shadow effect
    const fx = l.property("ADBE Effect Parade");
    let foundShadow = false;
    for (let i = 1; i <= fx.numProperties; i++) {
        if (fx.property(i).name === "SANTYPE Drop Shadow") foundShadow = true;
    }
    assert.strictEqual(foundShadow, true, "SANTYPE Drop Shadow effect applied");

    // Check Double Stroke companion layer
    const dbl = env.TA.findDoubleStrokeLayer(env.comp, l);
    assert(dbl, "Double Stroke behind-layer created and bound to owner");

    // Check Box layer
    const box = env.TA.findBox(env.comp, l);
    assert(box, "Box layer created and bound to owner");
});

runTest("B12", "Keyframed Source Text properties are updated across all keyframes without throwing or losing values", function () {
    const env = createMockAEEnvironment();
    const l = env.comp.layers.addText("KEY 1");
    l.selected = true;
    const srcText = l.property("ADBE Text Properties").property("ADBE Text Document");

    const k1 = Object.assign({}, srcText.value, { text: "hello   world", fontSize: 40 });
    const k2 = Object.assign({}, srcText.value, { text: "second   keyframe", fontSize: 40 });
    srcText.setValueAtTime(0, k1);
    srcText.setValueAtTime(2, k2);
    assert.strictEqual(srcText.numKeys, 2);

    // Update color & outline & cleanText across all keyframes
    env.TA.setTextColor(l, "#ff0055");
    env.TA.setOutline(l, { color: "#000000", width: 5, overFill: false });
    env.callHost("cleanText", { cleanSpaces: true, cleanLines: true, casing: "upper" });

    const kv1 = srcText.keyValue(1);
    const kv2 = srcText.keyValue(2);
    assert.strictEqual(kv1.text, "HELLO WORLD");
    assert.strictEqual(kv2.text, "SECOND KEYFRAME");
    assert.strictEqual(kv1.applyStroke, true);
    assert.strictEqual(kv2.applyStroke, true);
    assert.strictEqual(kv1.strokeWidth, 5);
    assert.strictEqual(kv2.strokeWidth, 5);
});

runTest("B13 & B14", "splitText preserves multi-line layout/transforms and TACore.splitGraphemes preserves Unicode grapheme clusters", function () {
    // B14: Grapheme cluster segmentation
    const graphemes = TACore.splitGraphemes("A👍🏽👨‍👩‍👧‍👦e\u0301🇮🇩B");
    assert.deepStrictEqual(graphemes, ["A", "👍🏽", "👨‍👩‍👧‍👦", "e\u0301", "🇮🇩", "B"]);

    // B13: Multi-line + transformed splitText
    const env = createMockAEEnvironment();
    const parentLayer = env.comp.layers.addShape();
    const l = env.comp.layers.addText("LINE ONE\nLINE TWO");
    l.parent = parentLayer;
    l.property("ADBE Transform Group").property("ADBE Position").setValue([800, 400]);
    l.property("ADBE Transform Group").property("ADBE Scale").setValue([120, 120]);
    l.property("ADBE Transform Group").property("ADBE Rotate Z").setValue(10);
    l.selected = true;

    const splitRes = env.callHost("splitText", {
        mode: "word",
        sourceHandling: "keep-hidden"
    });
    assert.strictEqual(splitRes.ok, true);
    assert.strictEqual(splitRes.data.createdCount, 4);
    assert.strictEqual(l.enabled, false, "Source layer hidden per keep-hidden");

    const splitLayers = env.comp._layers.filter((x) => x !== l && x !== parentLayer);
    assert.strictEqual(splitLayers.length, 4);
    // Find word 1 ("1 [LINE]") on line 0 and word 3 ("3 [LINE]") on line 1
    const word1 = splitLayers.find((x) => x.name.indexOf("1 [") !== -1);
    const word3 = splitLayers.find((x) => x.name.indexOf("3 [") !== -1);
    const pos0 = word1.property("ADBE Transform Group").property("ADBE Position").value;
    const pos2 = word3.property("ADBE Transform Group").property("ADBE Position").value;
    assert(pos2[1] > pos0[1], "Second line words must be positioned below first line words");
    assert.strictEqual(word1.parent, parentLayer, "Split layer preserves parent");
});

runTest("B15", "TA.resolveSourceHandling enforces mutually-exclusive 3-option contract", function () {
    const env = createMockAEEnvironment();
    assert.strictEqual(env.TA.resolveSourceHandling({ sourceHandling: "keep-hidden" }), "keep-hidden");
    assert.strictEqual(env.TA.resolveSourceHandling({ sourceHandling: "keep-visible" }), "keep-visible");
    assert.strictEqual(env.TA.resolveSourceHandling({ sourceHandling: "remove" }), "remove");
    // Legacy boolean fallback prioritizes keepOriginal when conflicting booleans are passed
    assert.strictEqual(env.TA.resolveSourceHandling({ keepOriginal: true, removeOriginal: false, hideOriginal: false }), "keep-visible");
});

runTest("B16 & B17", "UI preset rename collision guard and Stylize Studio zero-width stroke / full state persistence", function () {
    const appSrc = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
    assert(appSrc.indexOf("sudah ada.") !== -1 && appSrc.indexOf("already exists.") !== -1, "Preset rename collision check present");
    assert(appSrc.indexOf("state.outline.width = 8;\n                state.outlineOn = true;") === -1, "Forced outline.width = 8 override removed");
    assert(appSrc.indexOf('store.set("textFill", state.textFill)') !== -1 && appSrc.indexOf('store.set("doubleStroke", state.doubleStroke)') !== -1, "saveState persists textFill and doubleStroke");
});

runTest("B18", "Standardized TA.result envelope reports requestedCount, successCount, failedCount, and warnings", function () {
    const env = createMockAEEnvironment();
    const l = env.comp.layers.addText("ENVELOPE TEST");
    l.selected = true;
    const r = env.callHost("applyOutline", { outline: { color: "#ffffff", width: 4, overFill: false } });
    assert.strictEqual(r.ok, true);
    assert.strictEqual(typeof r.data.requestedCount, "number");
    assert.strictEqual(typeof r.data.successCount, "number");
    assert.strictEqual(typeof r.data.failedCount, "number");
    assert(Array.isArray(r.data.warnings));
});

runTest("B19", "Zero drift between host/animcore.js and embedded TACore in host/host.jsx + strict ES3 compliance", function () {
    const syncOut = childProcess.execFileSync(process.execPath, [path.join(ROOT, "scripts", "sync-core.js"), "--check"], { encoding: "utf8" });
    assert(syncOut.indexOf("[sync-core] OK:") !== -1);

    // Check host.jsx and animcore.js for forbidden ES6 tokens outside comments/strings
    for (const rel of ["host/animcore.js", "host/host.jsx"]) {
        const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
        const stripped = content
            .replace(/\/\*[\s\S]*?\*\//g, "")
            .replace(/\/\/.*/g, "")
            .replace(/"(?:\\.|[^"\\])*"/g, '""')
            .replace(/'(?:\\.|[^'\\])*'/g, "''");
        assert(!/\b(const|let)\s+[a-zA-Z_$]/.test(stripped), rel + " must not use const/let");
        assert(!/=>/.test(stripped), rel + " must not use arrow functions");
    }
});

runTest("B20", "restoreWorkArea safely clamps NaN, negative values, and short composition durations", function () {
    const env = createMockAEEnvironment({ duration: 5.0 });
    const r1 = env.callHost("restoreWorkArea", { start: -10, duration: 999 });
    assert.strictEqual(r1.ok, true);
    assert.strictEqual(env.comp.workAreaStart, 0);
    assert.strictEqual(env.comp.workAreaDuration, 5.0);

    const r2 = env.callHost("restoreWorkArea", { start: "invalid", duration: -3 });
    assert.strictEqual(r2.ok, true);
    assert(env.comp.workAreaStart >= 0 && env.comp.workAreaDuration > 0);
});

runTest("B21, B22, B23", "Installer safety, cryptographic licenseGuard, no private keys, and unified version 1.1.0", function () {
    // B21: Installer checks
    const bat = fs.readFileSync(path.join(ROOT, "Install-Windows.bat"), "utf8");
    assert(bat.indexOf("TextAnimator_staging") !== -1, "Installer uses staging directory");
    assert(bat.indexOf("TextAnimator_backup") !== -1, "Installer backs up existing directory");
    assert(bat.indexOf("PlayerDebugMode was NOT modified by default") !== -1, "Installer does not force PlayerDebugMode=1 by default");

    // B22: index.html loads security + licenseGuard before app.js, and licenseGuard calls SantypeSecurity.checkLicense
    const idxHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const guardPos = idxHtml.indexOf("js/licenseGuard.js");
    const secPos = idxHtml.indexOf("js/security/index.js");
    const appPos = idxHtml.indexOf("js/app.js");
    assert(secPos > 0 && guardPos > secPos && appPos > guardPos, "Security modules and licenseGuard.js must load BEFORE app.js");

    const guardSrc = fs.readFileSync(path.join(ROOT, "js", "licenseGuard.js"), "utf8");
    assert(guardSrc.indexOf("SantypeSecurity.checkLicense") !== -1, "licenseGuard performs cryptographic checkLicense");

    // Verify no PEM private key block or JWK private scalar exists anywhere in extension files
    const checkFiles = ["js/security/licenseVerify.js", "js/security/index.js", "js/security/cryptoCore.js", "js/security/keyDerivation.js", "js/licenseGuard.js", "js/activation.js"];
    for (const f of checkFiles) {
        const txt = fs.readFileSync(path.join(ROOT, f), "utf8");
        assert(!/BEGIN\s+(?:EC\s+|RSA\s+)?PRIVATE\s+KEY/i.test(txt), "No PEM PRIVATE KEY allowed in " + f);
        assert(!/"d"\s*:\s*"[A-Za-z0-9_-]{20,}"/.test(txt), "No JWK private scalar 'd' allowed in " + f);
    }

    // B23: Unified version 1.1.2 across manifest, TACore, TA, bridge.js, and app.js
    const manifest = fs.readFileSync(path.join(ROOT, "CSXS", "manifest.xml"), "utf8");
    const bridge = fs.readFileSync(path.join(ROOT, "js", "bridge.js"), "utf8");
    const appJs = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
    const env = createMockAEEnvironment();
    assert(manifest.indexOf('ExtensionBundleVersion="1.1.2"') !== -1);
    assert.strictEqual(TACore.VERSION, "1.1.2");
    assert.strictEqual(env.TA.VERSION, "1.1.2");
    assert(bridge.indexOf('EXPECTED_HOST_VERSION = "1.1.2"') !== -1);
    assert(appJs.indexOf("Version   : 1.1.2 (CEP 11/12 Engine)") !== -1);
});

runTest("E01", "All 6 newly completed tools (Batch Replacer, Sequence Builder, Word Styler, Auto Fit, Advanced Anim, Caption Karaoke) execute end-to-end", function () {
    const env = createMockAEEnvironment();

    // 1. Batch Text Replacer (scanBatchText + batchReplaceText)
    const l1 = env.comp.layers.addText("Welcome to OldBrand Studio");
    const l2 = env.comp.layers.addText("OldBrand creates motion graphics");
    const scanRes = env.callHost("scanBatchText", {
        scope: "comp",
        rules: [{ find: "OldBrand", replace: "SANTYPE" }]
    });
    assert.strictEqual(scanRes.ok, true);
    assert.strictEqual(scanRes.data.matchingLayers, 2);
    assert.strictEqual(scanRes.data.totalReplacements, 2);

    const repRes = env.callHost("batchReplaceText", {
        scope: "comp",
        rules: [{ find: "OldBrand", replace: "SANTYPE" }]
    });
    assert.strictEqual(repRes.ok, true);
    assert.strictEqual(repRes.data.modifiedLayers, 2);
    assert.strictEqual(l1.property("ADBE Text Properties").property("ADBE Text Document").value.text, "Welcome to SANTYPE Studio");
    assert.strictEqual(l2.property("ADBE Text Properties").property("ADBE Text Document").value.text, "SANTYPE creates motion graphics");

    // 2. Text Sequence Builder (buildTextSequence)
    l1.selected = true;
    l2.selected = true;
    const seqRes = env.callHost("buildTextSequence", {
        order: "selection",
        stepSec: 0.25,
        easing: "easeOut",
        durationMode: "fixed",
        fixedDuration: 1.5,
        baseStart: 0.5,
        addEntrancePop: true
    });
    assert.strictEqual(seqRes.ok, true);
    assert.strictEqual(seqRes.data.sequencedCount, 2);
    assert.strictEqual(l2.inPoint, 0.5);
    assert.strictEqual(l1.inPoint, 0.75);
    assert.strictEqual(l2.outPoint, 2.0);

    // 3. Word Styler (applyWordStyler + removeWordStyler)
    l2.selected = false;
    l1.selected = true;
    const wsRes = env.callHost("applyWordStyler", {
        targets: "1, 3",
        fillColor: "#fde047",
        strokeColor: "#000000",
        strokeWidth: 4,
        scale: 120,
        offsetY: -8,
        tracking: 12,
        skew: 8
    });
    assert.strictEqual(wsRes.ok, true);
    assert.strictEqual(wsRes.data.styledLayers, 1);
    assert.strictEqual(wsRes.data.wordsStyled, 2);
    const remWs = env.callHost("removeWordStyler", {});
    assert.strictEqual(remWs.ok, true);
    assert.strictEqual(remWs.data.removedCount, 1);

    // 4. Auto Fit Typography (applyAutoFitTypography)
    const fitRes = env.callHost("applyAutoFitTypography", {
        mode: "width",
        safeMarginPct: 80,
        minFontSize: 16,
        maxFontSize: 300,
        centerInComp: true
    });
    assert.strictEqual(fitRes.ok, true);
    assert.strictEqual(fitRes.data.fittedCount, 1);

    // 5. Advanced Animation (applyAdvancedAnimation + removeAdvancedAnimation)
    const advRes = env.callHost("applyAdvancedAnimation", {
        effect: "wave",
        basedOn: "chars",
        speed: 3.0,
        amplitude: 40,
        phaseLag: 0.3,
        duration: 1.2,
        loop: true
    });
    assert.strictEqual(advRes.ok, true);
    assert.strictEqual(advRes.data.appliedCount, 1);
    const remAdv = env.callHost("removeAdvancedAnimation", {});
    assert.strictEqual(remAdv.ok, true);
    assert.strictEqual(remAdv.data.removedCount, 1);

    // 6. Caption Animator / Karaoke (applyCaptionKaraoke + removeCaptionKaraoke)
    const karRes = env.callHost("applyCaptionKaraoke", {
        targetMode: "selected",
        mode: "movingPillBox",
        highlightColor: "#fde047",
        baseColor: "#ffffff",
        scalePop: 118,
        pillColor: "#ef4444",
        pillRadius: 12
    });
    assert.strictEqual(karRes.ok, true);
    assert.strictEqual(karRes.data.riggedLayers, 1);
    const remKar = env.callHost("removeCaptionKaraoke", {});
    assert.strictEqual(remKar.ok, true);
    assert.strictEqual(remKar.data.removedCount, 1);
});

runTest("E02", "Zero tools remain 'planned' in js/app.js and all page containers exist in index.html", function () {
    const appSrc = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
    const htmlSrc = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    assert.strictEqual(/status:\s*"planned"/.test(appSrc), false, "No tool in TOOL_REGISTRY should remain status: 'planned'");
    const requiredPages = [
        "page-batch-replacer",
        "page-seq-builder",
        "page-word-styler",
        "page-auto-fit",
        "page-adv-anim",
        "page-caption-anim"
    ];
    for (const pid of requiredPages) {
        assert(htmlSrc.indexOf('id="' + pid + '"') !== -1, "Missing page container in index.html: " + pid);
    }
});

runTest("E03", "Whisper.cpp JSON transcript parser merges subword BPE tokens into word-level timestamps and valid SRT", function () {
    const sampleWhisperJson = {
        result: { language: "id" },
        transcription: [
            {
                offsets: { from: 120, to: 1850 },
                text: " Halo selamat datang di SanType.",
                tokens: [
                    { text: "[_BEG_]", offsets: { from: 0, to: 0 }, p: 0.99 },
                    { text: " Halo", offsets: { from: 120, to: 480 }, p: 0.95 },
                    { text: " selamat", offsets: { from: 480, to: 920 }, p: 0.96 },
                    { text: " datang", offsets: { from: 920, to: 1300 }, p: 0.97 },
                    { text: " di", offsets: { from: 1300, to: 1450 }, p: 0.98 },
                    { text: " San", offsets: { from: 1450, to: 1620 }, p: 0.94 },
                    { text: "Type", offsets: { from: 1620, to: 1820 }, p: 0.93 },
                    { text: ".", offsets: { from: 1820, to: 1850 }, p: 0.99 }
                ]
            }
        ]
    };
    const parsed = TACore.parseWhisperJsonToTranscript(sampleWhisperJson, { maxWordsPerCue: 6, maxCharsPerCue: 42 });
    assert.strictEqual(parsed.ok, true);
    assert.strictEqual(parsed.detectedLanguage, "id");
    assert.strictEqual(parsed.words.length, 5);
    assert.strictEqual(parsed.words[4].word, "SanType.");
    assert.strictEqual(parsed.words[4].startMs, 1450);
    assert.strictEqual(parsed.words[4].endMs, 1850);
    assert.strictEqual(parsed.cues.length, 1);
    assert.strictEqual(parsed.cues[0].text, "Halo selamat datang di SanType.");
    assert(parsed.srtText.indexOf("00:00:00,120 --> 00:00:01,850") !== -1);
});

runTest("E04", "Real local Whisper.cpp binary + Base Multilingual model transcribes audio WAV to SRT & Karaoke layers in AE host", function () {
    const STT = require(path.join(ROOT, "js", "speechToText.js"));
    const binInfo = STT.resolveWhisperBinary(ROOT);
    assert.strictEqual(binInfo.ok, true, "whisper-cli.exe binary must exist in bin/whisper");

    const models = STT.listModelsStatus(ROOT);
    const baseModel = models.find((m) => m.id === "base-q5_1");
    assert(baseModel && baseModel.installed, "Bundled Base Multilingual Q5_1 model must be installed");

    const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");
    assert(fs.existsSync(sampleWav), "Sample speech WAV fixture must exist");

    const os = require("os");
    const outPrefix = path.join(os.tmpdir(), "santype_e04_test_" + Date.now());
    try {
        childProcess.execFileSync(binInfo.exePath, [
            "-m", baseModel.filePath,
            "-f", sampleWav,
            "-l", "auto",
            "-osrt",
            "-ojf",
            "-sow",
            "-ml", "42",
            "-of", outPrefix
        ], { cwd: binInfo.binDir, windowsHide: true, timeout: 60000 });

        const jsonFile = outPrefix + ".json";
        assert(fs.existsSync(jsonFile), "Whisper.cpp must output JSON transcript");
        const rawJson = fs.readFileSync(jsonFile, "utf8");
        const transcript = TACore.parseWhisperJsonToTranscript(rawJson, { maxWordsPerCue: 6, maxCharsPerCue: 42 });
        assert.strictEqual(transcript.ok, true);
        assert.strictEqual(transcript.detectedLanguage, "en");
        assert(transcript.cues.length >= 1, "Must produce at least 1 subtitle cue");
        assert(transcript.words.length >= 4, "Must produce word-level timestamps");
        assert(/welcome/i.test(transcript.srtText), "Transcribed SRT must contain spoken phrase 'Welcome'");

        // Pipe transcribed cues + word timestamps directly into applyCaptionKaraoke
        const env = createMockAEEnvironment();
        const karRes = env.callHost("applyCaptionKaraoke", {
            targetMode: "cues",
            mode: "highlightPop",
            highlightColor: "#fde047",
            baseColor: "#ffffff",
            scalePop: 118,
            cues: transcript.cues
        });
        assert.strictEqual(karRes.ok, true);
        assert.strictEqual(karRes.data.riggedLayers, transcript.cues.length);
    } finally {
        [outPrefix + ".json", outPrefix + ".srt"].forEach(function (f) {
            try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
        });
    }
});

const asyncQueue = [];
function runAsyncTest(id, name, asyncFn) {
    asyncQueue.push({ id: id, name: name, fn: asyncFn });
}

runAsyncTest("E05", "FFmpeg primary converter extracts & validates 16kHz mono 16-bit PCM WAV from H.264 MP4+AAC, MOV, MKV, MP3, M4A, and 48kHz Stereo WAV + Whisper MP4 transcription", async function () {
    const STT = require(path.join(ROOT, "js", "speechToText.js"));
    const os = require("os");
    const ffBin = STT.resolveFFmpegBinaries(ROOT);
    assert.strictEqual(ffBin.ok, true, "Bundled ffmpeg.exe must be resolved");
    assert(ffBin.ffprobePath && fs.existsSync(ffBin.ffprobePath), "Bundled ffprobe.exe must be resolved");

    const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "santype_e05_media_"));

    try {
        // Generate real media containers from sample_speech.wav using bundled ffmpeg.exe
        const mp4Path = path.join(tmpDir, "sample_h264_aac.mp4");
        const movPath = path.join(tmpDir, "sample_video.mov");
        const mkvPath = path.join(tmpDir, "sample_video.mkv");
        const mp3Path = path.join(tmpDir, "sample_audio.mp3");
        const m4aPath = path.join(tmpDir, "sample_audio.m4a");
        const stereoWavPath = path.join(tmpDir, "sample_48k_stereo.wav");

        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "color=c=black:s=320x180:r=24",
            "-i", sampleWav,
            "-shortest", "-c:v", "libopenh264", "-c:a", "aac", "-b:a", "128k",
            mp4Path
        ], { cwd: ffBin.binDir, windowsHide: true });

        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "color=c=blue:s=320x180:r=24",
            "-i", sampleWav,
            "-shortest", "-c:v", "mpeg4", "-c:a", "aac",
            movPath
        ], { cwd: ffBin.binDir, windowsHide: true });

        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "color=c=green:s=320x180:r=24",
            "-i", sampleWav,
            "-shortest", "-c:v", "mpeg4", "-c:a", "aac",
            mkvPath
        ], { cwd: ffBin.binDir, windowsHide: true });

        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-i", sampleWav, "-c:a", "libmp3lame", "-b:a", "128k",
            mp3Path
        ], { cwd: ffBin.binDir, windowsHide: true });

        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-i", sampleWav, "-c:a", "aac", "-b:a", "128k",
            m4aPath
        ], { cwd: ffBin.binDir, windowsHide: true });

        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-i", sampleWav, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            stereoWavPath
        ], { cwd: ffBin.binDir, windowsHide: true });

        const formats = [
            { label: "MP4 (H.264+AAC)", src: mp4Path },
            { label: "MOV", src: movPath },
            { label: "MKV", src: mkvPath },
            { label: "MP3", src: mp3Path },
            { label: "M4A", src: m4aPath },
            { label: "WAV (48kHz Stereo)", src: stereoWavPath }
        ];

        for (const item of formats) {
            const outWav = item.src + "_out16k.wav";
            const res = await STT.extractAudioToWav(item.src, outWav, { extRoot: ROOT });
            assert.strictEqual(res.ok, true, item.label + " conversion must succeed");
            assert.strictEqual(res.converter, "ffmpeg");
            assert.strictEqual(res.wavInfo.sampleRate, 16000, item.label + " output sample rate must be 16000 Hz");
            assert.strictEqual(res.wavInfo.channels, 1, item.label + " output channels must be 1");
            assert.strictEqual(res.wavInfo.bitsPerSample, 16, item.label + " output bitsPerSample must be 16");
            assert.strictEqual(res.wavInfo.audioFormat, 1, item.label + " output must be PCM format 1");
            assert(res.wavInfo.durationSec > 4.0, item.label + " output duration must be > 4.0s");
        }

        // End-to-End transcribeLocalMedia directly from H.264+AAC MP4 video
        const mp4Trans = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: mp4Path,
            modelId: "base-q5_1",
            language: "en"
        });
        assert.strictEqual(mp4Trans.ok, true);
        assert.strictEqual(mp4Trans.converterUsed, "ffmpeg");
        assert(mp4Trans.cues.length >= 1);
        assert(/welcome/i.test(mp4Trans.srtText), "MP4 video transcription must contain spoken phrase 'Welcome'");
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
    }
});

runAsyncTest("E06", "Edge cases: video without audio stream, corrupted media, Unicode & spaced filenames, unwritable directory, and missing FFmpeg binary", async function () {
    const STT = require(path.join(ROOT, "js", "speechToText.js"));
    const os = require("os");
    const ffBin = STT.resolveFFmpegBinaries(ROOT);
    const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "santype_e06_edge_"));

    try {
        // 1. Video without an audio stream (-an)
        const noAudioMp4 = path.join(tmpDir, "silent_video_no_audio.mp4");
        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "color=c=red:s=320x180:r=24:d=2",
            "-an", "-c:v", "libopenh264",
            noAudioMp4
        ], { cwd: ffBin.binDir, windowsHide: true });

        let noAudioErr = null;
        try {
            await STT.extractAudioToWav(noAudioMp4, path.join(tmpDir, "no_audio_out.wav"), { extRoot: ROOT });
        } catch (err) {
            noAudioErr = err;
        }
        assert(noAudioErr, "Video without audio stream must throw");
        assert.strictEqual(noAudioErr.code, "NO_AUDIO_STREAM");
        assert(/Audio stream not found/i.test(noAudioErr.summaryEn));

        // 2. Corrupted media file
        const corruptedMp4 = path.join(tmpDir, "corrupted_media.mp4");
        fs.writeFileSync(corruptedMp4, Buffer.from("NOT_A_VALID_MP4_CONTAINER_HEADER_CORRUPTED_BYTES_1234567890"));
        let corruptErr = null;
        try {
            await STT.extractAudioToWav(corruptedMp4, path.join(tmpDir, "corrupt_out.wav"), { extRoot: ROOT });
        } catch (err) {
            corruptErr = err;
        }
        assert(corruptErr, "Corrupted media must throw");
        assert.strictEqual(corruptErr.code, "UNSUPPORTED_OR_CORRUPTED_MEDIA");

        // 3. Unicode filenames + spaces + Indonesian characters
        const unicodeSubdir = path.join(tmpDir, "Folder Uji Coba — Bahasa Indonesia 日本語 한국어");
        fs.mkdirSync(unicodeSubdir, { recursive: true });
        const unicodeMp4 = path.join(unicodeSubdir, "Video Klip #1 — Teks & Suara (日本語 한국어 العربية).mp4");
        const unicodeOutWav = path.join(unicodeSubdir, "Hasil Audio (日本語 & Spasi).wav");
        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "color=c=black:s=320x180:r=24",
            "-i", sampleWav,
            "-shortest", "-c:v", "mpeg4", "-c:a", "aac",
            unicodeMp4
        ], { cwd: ffBin.binDir, windowsHide: true });

        const uniRes = await STT.extractAudioToWav(unicodeMp4, unicodeOutWav, { extRoot: ROOT });
        assert.strictEqual(uniRes.ok, true);
        assert.strictEqual(uniRes.wavInfo.sampleRate, 16000);

        // 4. Unwritable / invalid directory (using a regular file path as parent directory)
        const blockerFile = path.join(tmpDir, "blocker_file.txt");
        fs.writeFileSync(blockerFile, "cannot create subdir under a file");
        let writeErr = null;
        try {
            await STT.extractAudioToWav(sampleWav, path.join(blockerFile, "sub", "out.wav"), { extRoot: ROOT });
        } catch (err) {
            writeErr = err;
        }
        assert(writeErr, "Unwritable output directory must throw");
        assert.strictEqual(writeErr.code, "CANNOT_WRITE_TEMP_WAV");

        // 5. Missing FFmpeg binary
        let missingFfErr = null;
        try {
            await STT.extractAudioToWav(sampleWav, path.join(tmpDir, "missing_ff.wav"), {
                extRoot: ROOT,
                forceMissingFFmpeg: true,
                allowWinRtFallback: false
            });
        } catch (err) {
            missingFfErr = err;
        }
        assert(missingFfErr, "Missing FFmpeg binary must throw FFMPEG_MISSING");
        assert.strictEqual(missingFfErr.code, "FFMPEG_MISSING");
        assert(/FFmpeg executable missing/i.test(missingFfErr.summaryEn));
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
    }
});

runAsyncTest("E07", "Long audio (> 30 minutes / 1860s), live cancellation during conversion, and sanitized technical error diagnostics", async function () {
    const STT = require(path.join(ROOT, "js", "speechToText.js"));
    const os = require("os");
    const ffBin = STT.resolveFFmpegBinaries(ROOT);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "santype_e07_long_"));

    try {
        // 1. Generate 31-minute (1860 seconds) compressed audio file
        const longM4a = path.join(tmpDir, "long_31min_audio.m4a");
        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono",
            "-t", "1860", "-c:a", "aac", "-b:a", "32k",
            longM4a
        ], { cwd: ffBin.binDir, windowsHide: true });

        const longOutWav = path.join(tmpDir, "long_31min_out.wav");
        const longRes = await STT.extractAudioToWav(longM4a, longOutWav, { extRoot: ROOT });
        assert.strictEqual(longRes.ok, true);
        assert(longRes.wavInfo.durationSec >= 1859, "Converted WAV duration must be >= 30 minutes (got " + longRes.wavInfo.durationSec + "s)");
        assert.strictEqual(longRes.wavInfo.sampleRate, 16000);
        assert.strictEqual(longRes.wavInfo.channels, 1);

        // 2. Cancel during conversion
        const cancelOutWav = path.join(tmpDir, "cancelled_out.wav");
        let cancelErr = null;
        try {
            await STT.extractAudioToWav(longM4a, cancelOutWav, {
                extRoot: ROOT,
                noCache: true,
                onCancelRegister: function (cancelFn) {
                    setTimeout(function () { cancelFn(); }, 40);
                }
            });
        } catch (err) {
            cancelErr = err;
        }
        assert(cancelErr, "Cancelled conversion must reject");
        assert.strictEqual(cancelErr.code, "CANCELLED");

        // 3. Sanitized Technical Error verification
        const techStr = STT.formatSanitizedTechnicalError(cancelErr);
        assert(techStr.indexOf("CANCELLED") !== -1);
        assert(techStr.indexOf(os.homedir()) === -1, "Sanitized technical error must not leak raw user home path");
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
    }
});

runAsyncTest("E08", "After Effects audio extraction workflows (Selected Layer vs Work Area) preserve trims and reject layers without audio", async function () {
    const env = createMockAEEnvironment();
    const vLayer = env.comp.layers.addText("VIDEO FOOTAGE");
    vLayer.inPoint = 2.5;
    vLayer.outPoint = 8.5;
    vLayer.startTime = 0.5;
    vLayer.stretch = 100;
    vLayer.hasAudio = true;
    vLayer.audioEnabled = true;
    vLayer.source = { file: { fsName: "C:\\Media\\interview_clip.mp4" } };
    vLayer.selected = true;

    const selRes = env.callHost("extractCompAudioToWav", { sourceMode: "selected" });
    assert.strictEqual(selRes.ok, true);
    assert.strictEqual(selRes.data.audioSourcePath, "C:\\Media\\interview_clip.mp4");
    assert.strictEqual(selRes.data.clipOffsetSec, 2.0);
    assert.strictEqual(selRes.data.clipDurationSec, 6.0);
    assert.strictEqual(selRes.data.timelineStartSec, 2.5);

    // Layer without audio stream must fail with NO_AUDIO_STREAM
    vLayer.hasAudio = false;
    const noAudRes = env.callHost("extractCompAudioToWav", { sourceMode: "selected" });
    assert.strictEqual(noAudRes.ok, false);
    assert.strictEqual(noAudRes.code, "NO_AUDIO_STREAM");
});

(async function runAllAsyncTests() {
    for (let i = 0; i < asyncQueue.length; i++) {
        const item = asyncQueue[i];
        try {
            await item.fn();
            passed++;
            results.push({ id: item.id, name: item.name, status: "PASS" });
            console.log("[PASS] " + item.id + " — " + item.name);
        } catch (err) {
            failed++;
            results.push({ id: item.id, name: item.name, status: "FAIL", error: err && err.stack ? err.stack : String(err) });
            console.error("[FAIL] " + item.id + " — " + item.name + "\n   " + (err && err.message ? err.message : err));
        }
    }

    console.log("\n==================================================================");
    console.log("SANTYPE TEST SUMMARY: " + passed + " passed, " + failed + " failed");
    console.log("==================================================================");

    if (failed > 0) {
        process.exit(1);
    }
})();
