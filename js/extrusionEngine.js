/**
 * SANTYPE EDITION — Extrusion FX Studio Engine
 * Module: js/extrusionEngine.js
 *
 * Advanced 2.5D & Native 3D Dimensional Typography & Shape Extrusion:
 *  1. Fast 2.5D Simulated Extrusion (Optimized directional slices & dynamic expressions).
 *  2. Native 3D Extrusion (Cinema 4D / Ray-traced geometry options, bevels, materials).
 *  3. 12 Professional Presets (Deep, Retro 3D, Chrome, Neon, Infinite Trail, Elastic, etc.).
 *  4. Shading & Gradient interpolation (front face -> side bevel -> deep shadow).
 *  5. Animated depth growth, retraction, elastic bounce, and pulse.
 *  6. ExtendScript payload builder for After Effects.
 *  7. 60 FPS HTML5 Canvas real-time preview simulation.
 *
 * Compatible with Node.js (CommonJS) and Adobe CEP Browser (window.SANT_ExtrusionEngine).
 */

(function (root, factory) {
    "use strict";
    var api = factory();
    if (typeof root !== "undefined" && root) {
        root.SANT_ExtrusionEngine = api;
    }
    if (typeof window !== "undefined" && window) {
        window.SANT_ExtrusionEngine = api;
    }
    if (typeof self !== "undefined" && self) {
        self.SANT_ExtrusionEngine = api;
    }
    if (typeof globalThis !== "undefined" && globalThis) {
        globalThis.SANT_ExtrusionEngine = api;
    }
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
}(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    // =========================================================================
    // 1. EXTRUSION PRESET CATALOG (12 PRESETS)
    // =========================================================================

    var EXTRUSION_PRESETS = {
        "deep_extrusion": {
            id: "deep_extrusion",
            name: "Deep Extrusion",
            category: "3D Typography",
            mode: "2.5D", // "2.5D" or "native3D"
            depth: 80,
            angle: 45, // degrees (45 = down-right)
            steps: 25,
            frontColor: "#ffffff",
            sideColor: "#0284c7",
            backColor: "#082f49",
            perspective: 0.08,
            animIn: "grow",
            growthDuration: 0.8,
            elasticity: 0.2,
            desc: "Classic high-impact dimensional extrusion with deep cyan shading"
        },
        "retro_3d": {
            id: "retro_3d",
            name: "Retro 3D",
            category: "3D Typography",
            mode: "2.5D",
            depth: 60,
            angle: 135, // down-left
            steps: 20,
            frontColor: "#fde047", // Vintage yellow
            sideColor: "#ea580c", // Retro orange
            backColor: "#7c2d12", // Deep rust
            perspective: 0.05,
            animIn: "slide_push",
            growthDuration: 0.7,
            desc: "70s/80s vintage chromatic block extrusion with warm sunset gradient"
        },
        "chrome_depth": {
            id: "chrome_depth",
            name: "Chrome Depth",
            category: "3D Typography",
            mode: "2.5D",
            depth: 90,
            angle: 60,
            steps: 30,
            frontColor: "#f8fafc",
            sideColor: "#94a3b8",
            backColor: "#1e293b",
            bevelAmount: 4,
            perspective: 0.12,
            animIn: "grow_elastic",
            growthDuration: 0.9,
            elasticity: 0.35,
            desc: "Sleek metallic chrome typography with high-contrast specular bevels"
        },
        "neon_extrusion": {
            id: "neon_extrusion",
            name: "Neon Extrusion",
            category: "3D Typography",
            mode: "2.5D",
            depth: 70,
            angle: 90, // Straight down
            steps: 24,
            frontColor: "#ffffff",
            sideColor: "#ec4899", // Neon pink
            backColor: "#831843",
            glowEffect: true,
            perspective: 0.04,
            animIn: "pulse",
            growthDuration: 0.6,
            desc: "Cyberpunk glowing neon edge with downward dimensional drop"
        },
        "infinite_trail": {
            id: "infinite_trail",
            name: "Infinite Depth Trail",
            category: "3D Typography",
            mode: "2.5D",
            depth: 160,
            angle: 45,
            steps: 40,
            frontColor: "#ffffff",
            sideColor: "#8b5cf6", // Purple
            backColor: "#090d16",
            perspective: 0.25, // Strong vanishing perspective
            animIn: "grow",
            growthDuration: 1.2,
            desc: "Massive vanishing trail fading into dark infinity"
        },
        "elastic_extrusion": {
            id: "elastic_extrusion",
            name: "Elastic Extrusion",
            category: "3D Typography",
            mode: "2.5D",
            depth: 65,
            angle: 30,
            steps: 22,
            frontColor: "#ffffff",
            sideColor: "#10b981", // Emerald green
            backColor: "#064e3b",
            perspective: 0.06,
            animIn: "grow_elastic",
            growthDuration: 0.85,
            elasticity: 0.45,
            desc: "Snappy organic spring extrusion with playful bounce"
        },
        "directional_push": {
            id: "directional_push",
            name: "Directional Push",
            category: "3D Typography",
            mode: "2.5D",
            depth: 75,
            angle: 225, // Up-left
            steps: 25,
            frontColor: "#f1f5f9",
            sideColor: "#64748b",
            backColor: "#0f172a",
            perspective: 0.05,
            animIn: "slide_push",
            growthDuration: 0.65,
            desc: "Isometric sharp push from background toward camera"
        },
        "extruded_logo": {
            id: "extruded_logo",
            name: "Extruded Logo Reveal",
            category: "3D Typography",
            mode: "2.5D",
            depth: 85,
            angle: 45,
            steps: 28,
            frontColor: "#38bdf8",
            sideColor: "#1d4ed8",
            backColor: "#0f172a",
            perspective: 0.10,
            animIn: "grow",
            growthDuration: 1.0,
            desc: "Commercial motion reveal for brand logos and title locks"
        },
        "layered_shadow": {
            id: "layered_shadow",
            name: "Layered Shadow",
            category: "3D Typography",
            mode: "2.5D",
            depth: 50,
            angle: 45,
            steps: 16,
            frontColor: "#ffffff",
            sideColor: "rgba(0, 0, 0, 0.4)",
            backColor: "rgba(0, 0, 0, 0.8)",
            perspective: 0.02,
            animIn: "grow",
            growthDuration: 0.5,
            desc: "Sophisticated step-down drop shadow with flat graphic aesthetic"
        },
        "cinematic_3d": {
            id: "cinematic_3d",
            name: "Cinematic 3D",
            category: "3D Typography",
            mode: "native3D",
            depth: 100,
            bevelDepth: 4,
            bevelStyle: "concave",
            frontColor: "#e2e8f0",
            sideColor: "#475569",
            ambientLight: 0.6,
            diffuseLight: 0.8,
            specularIntensity: 0.7,
            rotX: 12,
            rotY: -18,
            rotZ: 0,
            animIn: "camera_reveal",
            growthDuration: 1.2,
            desc: "True Ray-traced / Cinema 4D native 3D geometry with bevels and cinematic lighting"
        },
        "color_stack": {
            id: "color_stack",
            name: "Color Stack",
            category: "3D Typography",
            mode: "2.5D",
            depth: 70,
            angle: 90, // Straight down
            steps: 20,
            frontColor: "#f43f5e", // Rose
            sideColor: "#a855f7", // Violet
            backColor: "#3b82f6", // Blue
            perspective: 0.05,
            animIn: "grow_elastic",
            growthDuration: 0.75,
            elasticity: 0.3,
            desc: "Vibrant multi-color stacked sandwich layers with bouncy spring"
        },
        "extrusion_pulse": {
            id: "extrusion_pulse",
            name: "Extrusion Pulse",
            category: "3D Typography",
            mode: "2.5D",
            depth: 70,
            angle: 45,
            steps: 24,
            frontColor: "#ffffff",
            sideColor: "#f59e0b", // Amber
            backColor: "#78350f",
            animIn: "pulse",
            pulseFreq: 2.0,
            growthDuration: 0.8,
            desc: "Dynamic pulsing rhythm breathing depth in and out"
        }
    };

    // =========================================================================
    // 2. COLOR GRADIENT & SLICE GEOMETRY MATH
    // =========================================================================

    function parseColor(colorStr) {
        if (!colorStr) return { r: 255, g: 255, b: 255, a: 1 };
        colorStr = String(colorStr).trim();

        // rgba(...)
        var rgbaMatch = colorStr.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
        if (rgbaMatch) {
            return {
                r: parseInt(rgbaMatch[1], 10),
                g: parseInt(rgbaMatch[2], 10),
                b: parseInt(rgbaMatch[3], 10),
                a: rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1
            };
        }

        // #hex
        if (colorStr.charAt(0) === "#") {
            var hex = colorStr.slice(1);
            if (hex.length === 3) {
                hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
            }
            if (hex.length === 6) {
                return {
                    r: parseInt(hex.slice(0, 2), 16),
                    g: parseInt(hex.slice(2, 4), 16),
                    b: parseInt(hex.slice(4, 6), 16),
                    a: 1
                };
            }
        }

        return { r: 255, g: 255, b: 255, a: 1 };
    }

    function lerpColor(c1, c2, t) {
        t = Math.max(0, Math.min(1, t));
        var r = Math.round(c1.r + (c2.r - c1.r) * t);
        var g = Math.round(c1.g + (c2.g - c1.g) * t);
        var b = Math.round(c1.b + (c2.b - c1.b) * t);
        var a = c1.a + (c2.a - c1.a) * t;
        return "rgba(" + r + "," + g + "," + b + "," + a.toFixed(2) + ")";
    }

    /**
     * Compute array of discrete slices for 2.5D layered extrusion
     */
    function computeExtrusionSlices(config, activeDepth) {
        var depth = activeDepth !== undefined ? activeDepth : Number(config.depth || 60);
        var angleDeg = Number(config.angle || 45);
        var rad = (angleDeg * Math.PI) / 180;
        var cosA = Math.cos(rad);
        var sinA = Math.sin(rad);

        var steps = Math.min(60, Math.max(8, Number(config.steps || 25)));
        var perspective = Number(config.perspective || 0);
        var extType = String(config.extrusionType || "directional"); // "directional", "vanishing", "3d_camera"
        var inner = !!config.innerExtrusion;
        var shadingMode = String(config.shadingMode || "gradient"); // "gradient", "solid"

        var colFront = parseColor(config.frontColor || "#ffffff");
        var colSide = parseColor(config.sideColor || "#0284c7");
        var colBack = parseColor(config.backColor || "#082f49");

        var slices = [];

        // Generate slices from back (i = steps) to front (i = 0)
        for (var i = steps; i >= 0; i--) {
            var progress = i / steps; // 0 = front, 1 = deep back
            var curDist = depth * progress;

            var offX = curDist * cosA;
            var offY = curDist * sinA;
            var scale = 1 - (progress * perspective);
            if (extType === "vanishing") {
                offX = curDist * cosA * 0.45;
                offY = curDist * sinA * 0.45;
                scale = Math.max(0.25, 1 - (progress * Math.max(0.35, perspective * 2.5)));
            }
            if (inner) {
                offX = -offX * 0.25;
                offY = -offY * 0.25;
                scale = Math.max(0.45, 1 - progress * 0.22);
            }

            // Shading: front -> side -> back (or solid side color)
            var color;
            if (progress === 0) {
                color = "rgba(" + colFront.r + "," + colFront.g + "," + colFront.b + "," + colFront.a + ")";
            } else if (shadingMode === "solid") {
                color = "rgba(" + colSide.r + "," + colSide.g + "," + colSide.b + "," + colSide.a + ")";
            } else if (progress <= 0.5) {
                color = lerpColor(colFront, colSide, progress * 2);
            } else {
                color = lerpColor(colSide, colBack, (progress - 0.5) * 2);
            }

            slices.push({
                index: i,
                isFront: i === 0,
                progress: progress,
                offsetX: offX,
                offsetY: offY,
                scale: scale,
                color: color
            });
        }

        return slices;
    }

    // =========================================================================
    // 3. ANIMATION EVALUATION ENGINE
    // =========================================================================

    /**
     * Evaluate animated depth and transform at time t
     */
    function evaluateExtrusionAtTime(config, t) {
        var maxDepth = Number(config.depth || 60);
        var dur = Number(config.growthDuration || 0.8);
        var animIn = config.animIn || "grow";
        var elasticity = Number(config.elasticity || 0.3);

        var activeDepth = maxDepth;
        var activeScale = 1;

        if (t < dur) {
            var p = Math.max(0, t / dur);
            if (animIn === "grow_elastic") {
                // Elastic overshoot curve
                var overshoot = 1 + elasticity;
                if (p < 0.7) {
                    activeDepth = (p / 0.7) * (maxDepth * overshoot);
                } else {
                    var p2 = (p - 0.7) / 0.3;
                    activeDepth = (maxDepth * overshoot) - (p2 * (maxDepth * (overshoot - 1)));
                }
            } else if (animIn === "pulse") {
                var freq = Number(config.pulseFreq || 2.0);
                var pulseFactor = 0.75 + 0.25 * Math.sin(t * Math.PI * freq);
                activeDepth = maxDepth * pulseFactor;
            } else if (animIn === "slide_push") {
                // Smooth cubic ease out
                var ease = 1 - Math.pow(1 - p, 3);
                activeDepth = maxDepth * ease;
            } else {
                // Smooth grow
                var easeGrow = 0.5 - 0.5 * Math.cos(p * Math.PI);
                activeDepth = maxDepth * easeGrow;
            }
        } else if (animIn === "pulse") {
            var pFreq = Number(config.pulseFreq || 2.0);
            var pFactor = 0.75 + 0.25 * Math.sin(t * Math.PI * pFreq);
            activeDepth = maxDepth * pFactor;
        }

        return {
            depth: activeDepth,
            slices: computeExtrusionSlices(config, activeDepth)
        };
    }

    // =========================================================================
    // 4. AFTER EFFECTS EXTENDSCRIPT PAYLOAD BUILDER
    // =========================================================================

    /**
     * Generate structured JSON payload for host.jsx `TA.api.applyExtrusionStudio`
     */
    function buildExtendScriptPayload(presetId, customConfig) {
        var basePreset = EXTRUSION_PRESETS[presetId] || EXTRUSION_PRESETS["deep_extrusion"];
        var cfg = Object.assign({}, basePreset, customConfig || {});

        return {
            presetId: cfg.id,
            presetName: cfg.name,
            mode: cfg.mode || "2.5D", // "2.5D" or "native3D"
            depth: Number(cfg.depth || 60),
            angle: Number(cfg.angle || 45),
            steps: Number(cfg.steps || 25),
            frontColor: cfg.frontColor || "#ffffff",
            sideColor: cfg.sideColor || "#0284c7",
            backColor: cfg.backColor || "#082f49",
            perspective: Number(cfg.perspective || 0.08),
            animIn: cfg.animIn || "grow",
            extrusionType: cfg.extrusionType || "directional",
            innerExtrusion: !!cfg.innerExtrusion,
            shadingMode: cfg.shadingMode || "gradient",
            motionBlur: !!cfg.motionBlur,
            growthDuration: Number(cfg.growthDuration || 0.8),
            elasticity: Number(cfg.elasticity || 0.3),
            bevelAmount: Number(cfg.bevelAmount || 0),
            bevelDepth: Number(cfg.bevelDepth || 4),
            bevelStyle: cfg.bevelStyle || "concave",
            ambientLight: Number(cfg.ambientLight || 0.6),
            diffuseLight: Number(cfg.diffuseLight || 0.8),
            specularIntensity: Number(cfg.specularIntensity || 0.7),
            rotX: Number(cfg.rotX || 0),
            rotY: Number(cfg.rotY || 0),
            rotZ: Number(cfg.rotZ || 0),
            text: cfg.text || "SANTYPE"
        };
    }

    // =========================================================================
    // 5. 60 FPS HTML5 CANVAS PREVIEW RENDERER
    // =========================================================================

    /**
     * Render live dimensional 2.5D extrusion on HTML5 Canvas
     */
    function renderPreviewCanvas(canvas, presetConfig, previewText, timeSeconds) {
        if (!canvas) return;
        var ctx = canvas.getContext("2d");
        if (!ctx) return;

        var cW = canvas.width;
        var cH = canvas.height;
        ctx.clearRect(0, 0, cW, cH);

        var cfg = presetConfig || EXTRUSION_PRESETS["deep_extrusion"];
        var text = String(previewText || cfg.previewText || "SANTYPE");

        var totalDur = Math.max(1.5, Number(cfg.growthDuration || 0.8) + 1.2);
        var loopTime = timeSeconds % totalDur;
        var evalState = evaluateExtrusionAtTime(cfg, loopTime);

        var fontSize = Math.min(48, Math.max(22, Math.round(cW * 0.11)));
        ctx.font = "800 " + fontSize + "px 'Plus Jakarta Sans', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        var centerX = cW / 2;
        var centerY = cH / 2;

        // Render slices from back to front
        var slices = evalState.slices;
        for (var s = 0; s < slices.length; s++) {
            var slice = slices[s];
            ctx.save();
            ctx.translate(centerX + slice.offsetX, centerY + slice.offsetY);
            ctx.scale(slice.scale, slice.scale);

            if (slice.isFront) {
                // Front face
                ctx.fillStyle = slice.color;
                ctx.fillText(text, 0, 0);

                // Subtle outline bevel on front face
                ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
                ctx.lineWidth = 1;
                ctx.strokeText(text, 0, 0);
            } else {
                // Side / Depth slice
                ctx.fillStyle = slice.color;
                ctx.fillText(text, 0, 0);
            }

            ctx.restore();
        }
    }

    // =========================================================================
    // EXPORT PUBLIC API
    // =========================================================================

    return {
        EXTRUSION_PRESETS: EXTRUSION_PRESETS,
        getPresets: function () { return Object.keys(EXTRUSION_PRESETS).map(function (k) { return EXTRUSION_PRESETS[k]; }); },
        getPreset: function (id) { return EXTRUSION_PRESETS[id] || null; },
        computeExtrusionSlices: computeExtrusionSlices,
        evaluateExtrusionAtTime: evaluateExtrusionAtTime,
        buildExtendScriptPayload: buildExtendScriptPayload,
        renderPreviewCanvas: renderPreviewCanvas
    };
}));
