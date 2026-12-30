/**
 * SANTYPE EDITION — Hover Reactive Text Property Registry (Fase 2a)
 *
 * Semua `matchName` di bawah ini telah diverifikasi terhadap tabel biner C++
 * Adobe After Effects (`BEE.dll` / `AfterFXLib.dll`) dan `SANT_dumpProps`:
 *  - Expression Selector     : "ADBE Text Expressible Selector"
 *  - Based On (di Selector)  : "ADBE Text Range Type2" (fallback: "ADBE Text Expressible Type")
 *  - Amount (di Selector)    : "ADBE Text Expressible Amount" (3D vector [-100..100, -100..100, -100..100])
 *  - Anchor Point Grouping   : "ADBE Text Anchor Point Option" (1=Character, 2=Word, 3=Line, 4=All)
 *  - Grouping Alignment      : "ADBE Text Anchor Point Align" (2D [X%, Y%])
 *  - Per-Character 3D Switch : layer.threeDPerChar = true (+ "ADBE Text Anchor Point 3D")
 */
(function (root) {
    "use strict";

    var HOVER_MATCH_NAMES = {
        textProperties: "ADBE Text Properties",
        textDocument: "ADBE Text Document",
        moreOptions: "ADBE Text More Options",
        anchorPointGrouping: "ADBE Text Anchor Point Option",
        groupingAlignment: "ADBE Text Anchor Point Align",
        groupingAlignmentLegacy: "ADBE Text Grouping Alignment",
        renderOrder: "ADBE Text Render Order",
        charBlendMode: "ADBE Text Character Blend Mode",
        textAnimators: "ADBE Text Animators",
        textAnimator: "ADBE Text Animator",
        textSelectors: "ADBE Text Selectors",
        rangeSelector: "ADBE Text Selector",
        expressionSelector: "ADBE Text Expressible Selector",
        expressionSelectorLegacy: "ADBE Text Expressions Selector",
        expressionBasedOn: "ADBE Text Range Type2",
        expressionBasedOnLegacy: "ADBE Text Expressible Type",
        expressionAmount: "ADBE Text Expressible Amount",
        animatorProperties: "ADBE Text Animator Properties"
    };

    var HOVER_PROPS = [
        {
            key: "fontAxis",
            label: "Font Axis (Weight, Width & Slant)",
            labelId: "Font Axis (Bobot, Lebar & Miring)",
            match: "ADBE Text Scale 3D",
            type: "compound",
            rest: { baseWeight: 400, targetWeight: 800, baseWidth: 100, targetWidth: 135, slant: 0, autoRoom: true },
            groups: ["core", "others"],
            selectorMode: "unsigned",
            requiresLayerStroke: false
        },
        {
            key: "scale",
            label: "Scale / Stretch",
            labelId: "Skala / Regang",
            match: "ADBE Text Scale 3D",
            type: "3d",
            rest: [100, 100, 100],
            groups: ["core", "others"],
            selectorMode: "unsigned",
            ui: { x: true, y: true, link: true, volumePreserve: true }
        },
        {
            key: "rotation",
            label: "Rotate",
            labelId: "Rotasi",
            match: "ADBE Text Rotation",
            type: "1d",
            rest: 0,
            groups: ["core", "others"],
            selectorMode: "signed",
            dir: ["fixed", "away", "toward", "random"]
        },
        {
            key: "skew",
            label: "Skew / Lean",
            labelId: "Miring / Condong",
            match: "ADBE Text Skew",
            axisMatch: "ADBE Text Skew Axis",
            type: "1d",
            rest: 0,
            groups: ["core", "others"],
            selectorMode: "signed",
            dir: ["fixed", "away", "toward"]
        },
        {
            key: "position",
            label: "Offset / Push",
            labelId: "Geser / Dorong",
            match: "ADBE Text Position 3D",
            type: "3d",
            rest: [0, 0, 0],
            groups: ["core", "others"],
            selectorMode: "vector3d",
            dir: ["fixed", "radial-away", "radial-toward", "horizontal", "vertical"]
        },
        {
            key: "thickness",
            label: "Thickness (Stroke)",
            labelId: "Ketebalan (Stroke)",
            match: "ADBE Text Stroke Width",
            type: "1d",
            rest: 0,
            groups: ["core"],
            selectorMode: "unsigned",
            needs: ["ADBE Text Stroke Color"],
            requiresLayerStroke: true
        },
        {
            key: "opacity",
            label: "Opacity",
            labelId: "Opasitas",
            match: "ADBE Text Opacity",
            type: "1d",
            rest: 100,
            groups: ["core", "others"],
            selectorMode: "unsigned"
        },
        {
            key: "fill",
            label: "Fill Color",
            labelId: "Warna Isi",
            match: "ADBE Text Fill Color",
            type: "color",
            rest: null,
            groups: ["core", "others"],
            selectorMode: "unsigned"
        },
        {
            key: "blur",
            label: "Blur",
            labelId: "Blur",
            match: "ADBE Text Blur",
            type: "2d",
            rest: [0, 0],
            groups: ["core", "others"],
            selectorMode: "unsigned"
        },
        {
            key: "jitter",
            label: "Jitter",
            labelId: "Getar (Jitter)",
            match: "ADBE Text Position 3D",
            type: "3d",
            rest: [0, 0, 0],
            groups: ["core"],
            selectorMode: "vector3d",
            merge: "position"
        }
    ];

    // Properti tambahan yang ikut diverifikasi di Fase 2a (untuk referensi / perluasan 3D & Hue)
    var HOVER_EXTENDED_MATCH_NAMES = [
        { key: "anchorPoint3D", match: "ADBE Text Anchor Point 3D", type: "3d", requiresPerChar3D: false },
        { key: "skewAxis",      match: "ADBE Text Skew Axis",       type: "1d", requiresPerChar3D: false },
        { key: "strokeColor",   match: "ADBE Text Stroke Color",    type: "color", requiresPerChar3D: false },
        { key: "fillHue",       match: "ADBE Text Fill Hue",        type: "1d", requiresPerChar3D: false },
        { key: "rotationX",     match: "ADBE Text Rotation X",      type: "1d", requiresPerChar3D: true },
        { key: "rotationY",     match: "ADBE Text Rotation Y",      type: "1d", requiresPerChar3D: true }
    ];

    /**
     * Tabel Kalibrasi Grouping Alignment ("ADBE Text Anchor Point Align") untuk Mode A (Anchor Point Grouping = Character).
     * Nilai dalam satuan persen [X%, Y%] relatif terhadap baseline (Y=0%) dan titik tengah horizontal huruf (X=0%):
     *  - center   : [0, -40]  (titik tengah visual rata-rata huruf kapital -44% & huruf kecil -34%)
     *  - baseline : [0, 0]    (tepat di garis dasar teks)
     *  - top      : [0, -85]  (puncak cap-height / ascender huruf)
     *  - bottom   : [0, 22]   (batas bawah descender huruf g/j/p/y)
     *  - left     : [-100, -40] (tepi kiri tengah huruf)
     *  - right    : [100, -40]  (tepi kanan tengah huruf)
     *
     * Untuk Mode B (Per-Character Layers), `relBox` [ax, ay] berada di rentang 0..1 terhadap `sourceRectAtTime`.
     */
    var HOVER_ANCHOR_PRESETS = {
        center:   { groupingAlign: [0, -40],    relBox: [0.5, 0.5],  label: "Center",   labelId: "Tengah" },
        baseline: { groupingAlign: [0, 0],      relBox: [0.5, 0.82], label: "Baseline", labelId: "Garis Dasar" },
        top:      { groupingAlign: [0, -85],    relBox: [0.5, 0.0],  label: "Top",      labelId: "Atas" },
        bottom:   { groupingAlign: [0, 22],     relBox: [0.5, 1.0],  label: "Bottom",   labelId: "Bawah" },
        left:     { groupingAlign: [-100, -40], relBox: [0.0, 0.5],  label: "Left",     labelId: "Kiri" },
        right:    { groupingAlign: [100, -40],  relBox: [1.0, 0.5],  label: "Right",    labelId: "Kanan" }
    };

    var HOVER_ZONE_SHAPES = ["circle", "ellipse", "band-x", "band-y"];
    var HOVER_CURVES = ["smooth", "linear", "cosine", "sharp"];

    function createDefaultHoverConfig() {
        return {
            nulName: "SANT Hover 1",
            mode: "animator", // "animator" (Mode A) | "per-char" (Mode B)
            zone: {
                shape: "circle",
                radius: 180,
                softness: 60,
                trail: 0.35,
                intensity: 100,
                stretchX: 1,
                curve: "smooth",
                overshoot: 0
            },
            core: {
                fontAxis: {
                    on: false,
                    baseWeight: 400,
                    targetWeight: 800,
                    baseWidth: 100,
                    targetWidth: 135,
                    slant: 0,
                    autoRoom: true
                },
                scale:     { on: true,  x: 130, y: 130, link: true, volume: false },
                rotation:  { on: true,  value: 8,   dir: "away" },
                skew:      { on: false, value: 10,  dir: "away" },
                thickness: { on: false, value: 3,   color: null },
                position:  { on: true,  dir: "fixed", x: 0, y: -20, dist: 24 },
                opacity:   { on: false, value: 100 },
                fill:      { on: false, value: [0.23, 0.51, 0.96] },
                blur:      { on: false, value: 0 },
                jitter:    { on: false, freq: 3, amp: 2 }
            },
            others: {
                reach: 2,
                global: false,
                fontAxis: {
                    on: false,
                    baseWeight: 400,
                    targetWeight: 300,
                    baseWidth: 100,
                    targetWidth: 85,
                    slant: 0,
                    autoRoom: false
                },
                position: { on: false, dir: "radial-away", dist: 30, x: 0, y: 0 },
                opacity:  { on: false, value: 60 },
                scale:    { on: false, x: 92, y: 92, link: true, volume: false },
                rotation: { on: false, value: 0, dir: "fixed" },
                skew:     { on: false, value: 0, dir: "fixed" },
                fill:     { on: false, value: [0.5, 0.5, 0.5] },
                blur:     { on: false, value: 2 }
            },
            room: {
                on: true
            },
            anchor: {
                preset: "center",
                x: 0,
                y: -40
            },
            autoMotion: {
                mode: "none", // "none" | "sweep" | "wiggle"
                duration: 2.0,
                showGuide: true
            }
        };
    }

    var HOVER_DEFAULT_PRESETS = [
        {
            id: "dock_magnify",
            name: "Dock Magnify",
            nameId: "Magnifikasi Dock",
            desc: "Zona band-x horizontal ala macOS Dock, scale 160% dengan Make Room aktif.",
            config: {
                zone: { shape: "band-x", radius: 180, softness: 65, stretchX: 1, curve: "smooth", overshoot: 0 },
                core: {
                    scale: { on: true, x: 160, y: 160, link: true, volume: false },
                    position: { on: true, dir: "fixed", x: 0, y: -20 },
                    rotation: { on: false, value: 0 },
                    skew: { on: false, value: 0 },
                    thickness: { on: false, value: 0 }
                },
                others: { reach: 2, global: false, position: { on: false, dir: "radial-away", dist: 0 } },
                room: { on: true },
                anchor: { preset: "bottom", x: 0, y: 22 }
            }
        },
        {
            id: "fat_lean",
            name: "Fat Lean",
            nameId: "Tebal Miring",
            desc: "Huruf menebal dengan stroke 4px, rotasi menjauhi kursor 8°, dan condong 12°.",
            config: {
                zone: { shape: "circle", radius: 170, softness: 60, stretchX: 1, curve: "smooth", overshoot: 0 },
                core: {
                    scale: { on: true, x: 115, y: 115, link: true, volume: false },
                    thickness: { on: true, value: 4, color: null },
                    rotation: { on: true, value: 8, dir: "away" },
                    skew: { on: true, value: 12, dir: "away" },
                    position: { on: true, dir: "fixed", x: 0, y: -10 }
                },
                others: { reach: 2, global: false },
                room: { on: false },
                anchor: { preset: "baseline", x: 0, y: 0 }
            }
        },
        {
            id: "repel",
            name: "Repel",
            nameId: "Tolak Huruf",
            desc: "Huruf non-hover terdorong menjauh secara radial sejauh 40px dan meredup 60%.",
            config: {
                zone: { shape: "circle", radius: 190, softness: 55, stretchX: 1, curve: "smooth", overshoot: 0 },
                core: {
                    scale: { on: true, x: 120, y: 120, link: true, volume: false },
                    position: { on: true, dir: "fixed", x: 0, y: -15 }
                },
                others: {
                    reach: 2.2,
                    global: false,
                    position: { on: true, dir: "radial-away", dist: 40, x: 0, y: 0 },
                    opacity: { on: true, value: 60 },
                    scale: { on: false, x: 92, y: 92 }
                },
                room: { on: false },
                anchor: { preset: "center", x: 0, y: -40 }
            }
        },
        {
            id: "spotlight",
            name: "Spotlight",
            nameId: "Sorotan Lampu",
            desc: "Semua huruf di luar zona meredup ke 25% dan blur 3px, huruf inti menyala dan sedikit menebal.",
            config: {
                zone: { shape: "circle", radius: 160, softness: 70, stretchX: 1, curve: "cosine", overshoot: 0 },
                core: {
                    scale: { on: true, x: 108, y: 108, link: true, volume: false },
                    thickness: { on: true, value: 1.5, color: null },
                    position: { on: false, dir: "fixed", x: 0, y: 0 },
                    opacity: { on: true, value: 100 }
                },
                others: {
                    reach: 2,
                    global: true,
                    opacity: { on: true, value: 25 },
                    blur: { on: true, value: 3 },
                    position: { on: false, dir: "radial-away", dist: 0 }
                },
                room: { on: false },
                anchor: { preset: "center", x: 0, y: -40 }
            }
        },
        {
            id: "stretch_wave",
            name: "Stretch Wave",
            nameId: "Gelombang Regang",
            desc: "Regang vertikal Y 160% dengan volume-preserve X 85%, terangkat -30px dengan pantulan overshoot dan trail.",
            config: {
                zone: { shape: "circle", radius: 180, softness: 65, stretchX: 1, curve: "smooth", overshoot: 0.5, trail: 0.5 },
                core: {
                    scale: { on: true, x: 85, y: 160, link: false, volume: true },
                    position: { on: true, dir: "fixed", x: 0, y: -30 },
                    rotation: { on: false, value: 0 },
                    skew: { on: false, value: 0 }
                },
                others: { reach: 2, global: false },
                room: { on: false },
                anchor: { preset: "bottom", x: 0, y: 22 }
            }
        },
        {
            id: "var_weight_wave",
            name: "Variable Weight Wave",
            nameId: "Gelombang Bobot Variabel (Weight & Width)",
            desc: "Efek hover di mana huruf berubah dari tipis (Weight 300, Width 95%) menjadi sangat tebal dan lebar (Weight 900, Width 135%) dengan Make Room dinamis.",
            config: {
                zone: { shape: "band-x", radius: 190, softness: 65, stretchX: 1, curve: "smooth", overshoot: 0, trail: 0.35 },
                core: {
                    fontAxis: { on: true, baseWeight: 300, targetWeight: 900, baseWidth: 95, targetWidth: 135, slant: 0, autoRoom: true },
                    scale: { on: false, x: 100, y: 100, link: true, volume: false },
                    position: { on: true, dir: "fixed", x: 0, y: -12, dist: 12 },
                    rotation: { on: false, value: 0 },
                    skew: { on: false, value: 0 },
                    thickness: { on: false, value: 0 }
                },
                others: {
                    reach: 2,
                    global: false,
                    fontAxis: { on: false, baseWeight: 400, targetWeight: 300, baseWidth: 100, targetWidth: 95, slant: 0, autoRoom: false },
                    position: { on: false, dir: "radial-away", dist: 0 }
                },
                room: { on: true },
                anchor: { preset: "baseline", x: 0, y: 0 }
            }
        },
        {
            id: "kinetic_stretch_bold",
            name: "Kinetic Stretch & Bold",
            nameId: "Regang Kinetik & Tebal (Kinetic Stretch & Bold)",
            desc: "Kombinasi perubahan Weight 850, Width 150%, Slant -10°, sedangkan huruf di luar kursor (Others) menyempit (Width 85%, Weight 300, Opacity 50%).",
            config: {
                zone: { shape: "circle", radius: 185, softness: 60, stretchX: 1.2, curve: "smooth", overshoot: 0.25, trail: 0.35 },
                core: {
                    fontAxis: { on: true, baseWeight: 400, targetWeight: 850, baseWidth: 100, targetWidth: 150, slant: -10, autoRoom: true },
                    scale: { on: false, x: 100, y: 100, link: true, volume: false },
                    position: { on: true, dir: "fixed", x: 0, y: -16, dist: 16 },
                    rotation: { on: false, value: 0 },
                    skew: { on: false, value: 0 },
                    thickness: { on: false, value: 0 }
                },
                others: {
                    reach: 2.2,
                    global: true,
                    fontAxis: { on: true, baseWeight: 400, targetWeight: 300, baseWidth: 100, targetWidth: 85, slant: 0, autoRoom: false },
                    opacity: { on: true, value: 50 },
                    scale: { on: false, x: 92, y: 92, link: true, volume: false },
                    position: { on: false, dir: "radial-away", dist: 0 }
                },
                room: { on: true },
                anchor: { preset: "center", x: 0, y: -40 }
            }
        },
        {
            id: "cyber_pulse_jitter",
            name: "Cyber Pulse Jitter",
            nameId: "Denyut Getar Cyber (Cyber Jitter)",
            desc: "Kombinasi getaran kinetik (Jitter freq 7, amp 4), scale 135%, rotasi agresif 12Â°, dan pantulan cepat.",
            config: {
                zone: { shape: "circle", radius: 175, softness: 55, stretchX: 1, curve: "smooth", overshoot: 0.3, trail: 0.2 },
                core: {
                    scale: { on: true, x: 135, y: 135, link: true, volume: false },
                    position: { on: true, dir: "fixed", x: 0, y: -18, dist: 18 },
                    rotation: { on: true, value: 12, dir: "away" },
                    skew: { on: false, value: 0 },
                    thickness: { on: false, value: 0 },
                    jitter: { on: true, freq: 7, amp: 4 }
                },
                others: {
                    reach: 2,
                    global: false,
                    position: { on: false, dir: "radial-away", dist: 0 }
                },
                room: { on: true },
                anchor: { preset: "center", x: 0, y: -40 }
            }
        },
        {
            id: "magnetic_gravity",
            name: "Magnetic Gravity",
            nameId: "Gravitasi Magnetik (Magnetic Pull)",
            desc: "Huruf di sekitar kursor tersedot ke arah kursor secara radial dengan kompresi lembut.",
            config: {
                zone: { shape: "circle", radius: 200, softness: 70, stretchX: 1, curve: "smooth", overshoot: 0 },
                core: {
                    scale: { on: true, x: 110, y: 110, link: true, volume: false },
                    position: { on: true, dir: "fixed", x: 0, y: -10, dist: 10 },
                    rotation: { on: false, value: 0 },
                    skew: { on: false, value: 0 },
                    thickness: { on: false, value: 0 }
                },
                others: {
                    reach: 2.5,
                    global: false,
                    position: { on: true, dir: "radial-toward", dist: -35, x: 0, y: 0 },
                    opacity: { on: true, value: 80 }
                },
                room: { on: false },
                anchor: { preset: "center", x: 0, y: -40 }
            }
        }
    ];

    function applyPresetToConfig(targetCfg, preset) {
        if (!preset || !preset.config) return targetCfg;
        var fresh = createDefaultHoverConfig();
        if (targetCfg && targetCfg.nulName) fresh.nulName = targetCfg.nulName;
        if (targetCfg && targetCfg.mode) fresh.mode = targetCfg.mode;
        if (targetCfg && targetCfg.autoMotion) fresh.autoMotion = Object.assign({}, fresh.autoMotion, targetCfg.autoMotion);
        var p = preset.config;
        if (p.zone) {
            for (var zk in p.zone) { fresh.zone[zk] = p.zone[zk]; }
        }
        if (p.core) {
            fresh.core.scale.on = false;
            fresh.core.rotation.on = false;
            fresh.core.skew.on = false;
            fresh.core.thickness.on = false;
            fresh.core.position.on = false;
            fresh.core.opacity.on = false;
            fresh.core.fill.on = false;
            fresh.core.blur.on = false;
            fresh.core.jitter.on = false;
            fresh.core.fontAxis.on = false;
            for (var ck in p.core) {
                if (typeof p.core[ck] === "object" && p.core[ck] !== null) {
                    fresh.core[ck] = Object.assign({}, fresh.core[ck], p.core[ck]);
                } else {
                    fresh.core[ck] = p.core[ck];
                }
            }
        }
        if (p.others) {
            for (var ok in p.others) {
                if (typeof p.others[ok] === "object" && p.others[ok] !== null) {
                    fresh.others[ok] = Object.assign({}, fresh.others[ok], p.others[ok]);
                } else {
                    fresh.others[ok] = p.others[ok];
                }
            }
        }
        if (p.room !== undefined) {
            fresh.room = Object.assign({}, fresh.room, p.room);
        }
        if (fresh.core.fontAxis && fresh.core.fontAxis.on && fresh.core.fontAxis.autoRoom) {
            fresh.room.on = true;
        }
        if (p.anchor !== undefined) {
            fresh.anchor = Object.assign({}, fresh.anchor, p.anchor);
        }
        if (targetCfg && typeof targetCfg === "object") {
            for (var tk in fresh) {
                targetCfg[tk] = fresh[tk];
            }
            return targetCfg;
        }
        return fresh;
    }

    var SANT_HoverProps = {
        HOVER_MATCH_NAMES: HOVER_MATCH_NAMES,
        HOVER_PROPS: HOVER_PROPS,
        HOVER_EXTENDED_MATCH_NAMES: HOVER_EXTENDED_MATCH_NAMES,
        HOVER_ANCHOR_PRESETS: HOVER_ANCHOR_PRESETS,
        HOVER_ZONE_SHAPES: HOVER_ZONE_SHAPES,
        HOVER_CURVES: HOVER_CURVES,
        HOVER_DEFAULT_PRESETS: HOVER_DEFAULT_PRESETS,
        createDefaultHoverConfig: createDefaultHoverConfig,
        applyPresetToConfig: applyPresetToConfig
    };

    root.SANT_HoverProps = SANT_HoverProps;
    if (typeof window !== "undefined" && window) window.SANT_HoverProps = SANT_HoverProps;
    if (typeof self !== "undefined" && self) self.SANT_HoverProps = SANT_HoverProps;
    if (typeof globalThis !== "undefined" && globalThis) globalThis.SANT_HoverProps = SANT_HoverProps;
    if (typeof module !== "undefined" && module.exports) {
        module.exports = SANT_HoverProps;
    }
})(typeof window !== "undefined" ? window : globalThis);
