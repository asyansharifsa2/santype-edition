/**
 * SANTYPE EDITION — Shared Advanced Timeline Core V2
 * Independent timing, easing, frame-snapping, conflict-resolution, and
 * Intro-styled timeline UI widget for Chat Bubble Animator & Text Selection Studio.
 * Note: Existing Intro timeline remains completely untouched and read-only.
 */
(function (root, factory) {
    if (typeof module === "object" && module.exports) {
        module.exports = factory();
    } else {
        root.SANT_TimelineCore = factory();
    }
}(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    var TIMING_MODES = {
        AUTO_SEQUENTIAL: "auto_sequential",
        MANUAL_ABSOLUTE: "manual_absolute",
        MANUAL_RELATIVE: "manual_relative"
    };

    var EASING_PRESETS = [
        { id: "linear", label: "Linear" },
        { id: "ease_in", label: "Ease In" },
        { id: "ease_out", label: "Ease Out" },
        { id: "ease_in_out", label: "Ease In-Out" },
        { id: "cubic_out", label: "Cubic Out" },
        { id: "quart_out", label: "Quart Out" },
        { id: "pop_overshoot", label: "Pop Overshoot" },
        { id: "bounce_out", label: "Bounce Out" },
        { id: "spring_soft", label: "Spring Soft" },
        { id: "spring_snappy", label: "Spring Snappy" },
        { id: "custom_bezier", label: "Custom Bezier" }
    ];

    function clamp01(u) {
        var n = Number(u);
        if (!isFinite(n) || isNaN(n)) return 0;
        return n < 0 ? 0 : (n > 1 ? 1 : n);
    }

    function snapToFrame(timeSec, fps) {
        var f = Number(fps || 30);
        if (!isFinite(f) || f <= 0) f = 30;
        var t = Number(timeSec || 0);
        if (!isFinite(t) || isNaN(t)) t = 0;
        return Math.round(t * f) / f;
    }

    function evalCubicBezier(u, x1, y1, x2, y2) {
        // Approximate t for x(t) = u via Newton-Raphson / binary search, then evaluate y(t)
        var lo = 0, hi = 1, mid = u;
        for (var i = 0; i < 10; i++) {
            mid = (lo + hi) * 0.5;
            var inv = 1 - mid;
            var x = 3 * inv * inv * mid * x1 + 3 * inv * mid * mid * x2 + mid * mid * mid;
            if (x < u) lo = mid; else hi = mid;
        }
        var invM = 1 - mid;
        return 3 * invM * invM * mid * y1 + 3 * invM * mid * mid * y2 + mid * mid * mid;
    }

    function evaluateEasing(u, easingName, customBezier) {
        var t = clamp01(u);
        var e = String(easingName || "ease_in_out");
        if (e === "linear") return t;
        if (e === "ease_in") return t * t * t;
        if (e === "ease_out" || e === "cubic_out") return 1 - Math.pow(1 - t, 3);
        if (e === "quart_out") return 1 - Math.pow(1 - t, 4);
        if (e === "ease_in_out") {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }
        if (e === "pop_overshoot") {
            var c1 = 1.70158;
            var c3 = c1 + 1;
            return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        }
        if (e === "bounce_out") {
            var n1 = 7.5625, d1 = 2.75;
            if (t < 1 / d1) return n1 * t * t;
            if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
            if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        }
        if (e === "spring_soft") {
            if (t === 0 || t === 1) return t;
            return 1 - Math.exp(-5.5 * t) * Math.cos(t * Math.PI * 2.5);
        }
        if (e === "spring_snappy") {
            if (t === 0 || t === 1) return t;
            return 1 - Math.exp(-8.0 * t) * Math.cos(t * Math.PI * 3.5);
        }
        if (e === "custom_bezier" && Array.isArray(customBezier) && customBezier.length === 4) {
            return evalCubicBezier(t, Number(customBezier[0]), Number(customBezier[1]), Number(customBezier[2]), Number(customBezier[3]));
        }
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    /**
     * Deterministic multi-track timeline scheduler supporting:
     * - auto_sequential: stacks enabled tracks in order with delay as gap
     * - manual_absolute: uses track.startTime + track.delay directly
     * - manual_relative: anchors relative to another track's start or end + delay
     */
    function resolveTrackSchedule(tracks, options) {
        options = options || {};
        var fps = Number(options.fps || 30);
        var globalOffset = Number(options.globalOffset || 0);
        var defaultMode = String(options.timingMode || TIMING_MODES.AUTO_SEQUENTIAL);
        var list = Array.isArray(tracks) ? tracks.slice() : [];

        // Sort by explicit order if present, preserving array stability
        list.sort(function (a, b) {
            return Number(a.order !== undefined ? a.order : 0) - Number(b.order !== undefined ? b.order : 0);
        });

        var byId = {};
        var resolved = [];
        var cursor = globalOffset;

        // First pass: resolve auto_sequential & manual_absolute
        for (var i = 0; i < list.length; i++) {
            var tr = list[i];
            var enabled = tr.enabled !== false;
            var mode = String(tr.timingMode || defaultMode);
            var dur = Math.max(0, Number(tr.duration !== undefined ? tr.duration : 0.4));
            var delay = Number(tr.delay || 0);
            var start = 0;

            if (mode === TIMING_MODES.MANUAL_ABSOLUTE) {
                start = globalOffset + Math.max(0, Number(tr.startTime || 0) + delay);
            } else if (mode === TIMING_MODES.AUTO_SEQUENTIAL) {
                start = Math.max(0, cursor + delay);
                if (enabled) cursor = start + dur;
            } else {
                // Placeholder for manual_relative pass
                start = globalOffset + Math.max(0, Number(tr.startTime || 0) + delay);
            }

            var item = {
                id: String(tr.id || ("track_" + i)),
                label: String(tr.label || tr.id || ("Track " + (i + 1))),
                enabled: enabled,
                order: tr.order !== undefined ? Number(tr.order) : i,
                timingMode: mode,
                delay: delay,
                duration: snapToFrame(dur, fps),
                start: snapToFrame(start, fps),
                end: snapToFrame(start + dur, fps),
                relativeTo: tr.relativeTo || null,
                relativeAnchor: tr.relativeAnchor || "end",
                easing: String(tr.easing || "ease_in_out"),
                preset: String(tr.preset || "none"),
                color: String(tr.color || "#38bdf8"),
                targetProperty: tr.targetProperty || null,
                conflictPolicy: tr.conflictPolicy || "latest_wins",
                priority: Number(tr.priority || i),
                meta: tr.meta || {}
            };
            byId[item.id] = item;
            resolved.push(item);
        }

        // Second pass: resolve manual_relative chains (up to 4 hops to prevent cycles)
        for (var pass = 0; pass < 4; pass++) {
            for (var r = 0; r < resolved.length; r++) {
                var cur = resolved[r];
                if (cur.timingMode === TIMING_MODES.MANUAL_RELATIVE && cur.relativeTo && byId[cur.relativeTo]) {
                    var ref = byId[cur.relativeTo];
                    var baseT = cur.relativeAnchor === "start" ? ref.start : ref.end;
                    cur.start = snapToFrame(Math.max(0, baseT + cur.delay), fps);
                    cur.end = snapToFrame(cur.start + cur.duration, fps);
                }
            }
        }

        var conflicts = resolvePropertyConflicts(resolved, fps);
        var totalDuration = 0;
        for (var k = 0; k < resolved.length; k++) {
            if (resolved[k].enabled && resolved[k].end > totalDuration) {
                totalDuration = resolved[k].end;
            }
        }

        return {
            fps: fps,
            timingMode: defaultMode,
            tracks: resolved,
            byId: byId,
            conflicts: conflicts,
            totalDuration: snapToFrame(Math.max(0.1, totalDuration), fps)
        };
    }

    function resolvePropertyConflicts(scheduledTracks, fps) {
        var conflicts = [];
        var byProp = {};
        for (var i = 0; i < scheduledTracks.length; i++) {
            var t = scheduledTracks[i];
            if (!t.enabled || !t.targetProperty) continue;
            if (!byProp[t.targetProperty]) byProp[t.targetProperty] = [];
            byProp[t.targetProperty].push(t);
        }

        var props = Object.keys(byProp);
        for (var p = 0; p < props.length; p++) {
            var group = byProp[props[p]].slice().sort(function (a, b) {
                return a.start - b.start;
            });
            for (var g = 0; g < group.length - 1; g++) {
                var a = group[g];
                var b = group[g + 1];
                if (a.end > b.start + 0.0001) {
                    var policy = b.conflictPolicy || "latest_wins";
                    if (policy === "clamp_before_next") {
                        a.end = snapToFrame(Math.max(a.start, b.start), fps);
                        a.duration = snapToFrame(a.end - a.start, fps);
                    }
                    conflicts.push({
                        property: props[p],
                        trackA: a.id,
                        trackB: b.id,
                        resolution: policy
                    });
                }
            }
        }
        return conflicts;
    }

    function serializeTimelinePreset(name, timelineConfig) {
        return JSON.stringify({
            format: "SANTYPE_TIMELINE_V2",
            name: String(name || "Timeline Preset"),
            savedAt: new Date().toISOString(),
            config: timelineConfig
        }, null, 2);
    }

    function deserializeTimelinePreset(jsonStr) {
        var parsed = typeof jsonStr === "string" ? JSON.parse(jsonStr) : jsonStr;
        if (!parsed || typeof parsed !== "object" || !parsed.config) {
            throw new Error("Invalid SANTYPE Timeline V2 preset");
        }
        return parsed;
    }

    /**
     * Intro-inspired visual timeline track renderer using .wtl-* conventions,
     * completely decoupled from the read-only Intro module.
     */
    function buildTimelineTrackWidget(K, opts) {
        opts = opts || {};
        var wrap = K.el("div", { class: "wtl-wrap", style: "margin-top:8px;" });
        var state = {
            tracks: [],
            selectedId: opts.selectedId || null,
            playheadSec: Number(opts.playheadSec || 0),
            maxSec: Number(opts.maxSec || 3.0)
        };

        var rulerEl = null;
        var playheadCap = null;
        var tracksEl = null;

        function render(tracks, playheadSec, maxSec, selectedId) {
            if (tracks !== undefined) state.tracks = tracks;
            if (playheadSec !== undefined) state.playheadSec = Number(playheadSec || 0);
            if (maxSec !== undefined) state.maxSec = Math.max(1.5, Number(maxSec || 3.0));
            if (selectedId !== undefined) state.selectedId = selectedId;

            K.clear(wrap);
            var maxT = state.maxSec;
            var pct = Math.max(0, Math.min(100, (state.playheadSec / maxT) * 100));

            playheadCap = K.el("div", { class: "wtl-playhead-cap", style: "left:" + pct.toFixed(2) + "%" },
                K.el("span", { class: "wtl-playhead-badge", text: state.playheadSec.toFixed(2) + "s" })
            );

            rulerEl = K.el("div", { class: "wtl-ruler", title: "Click or drag to scrub timeline" });
            for (var ti = 0; ti <= 5; ti++) {
                var sec = (maxT * ti) / 5;
                rulerEl.appendChild(K.el("span", {
                    class: "wtl-tick",
                    style: "left:" + ((ti / 5) * 100).toFixed(1) + "%",
                    text: sec.toFixed(1) + "s"
                }));
            }
            rulerEl.appendChild(playheadCap);

            rulerEl.addEventListener("pointerdown", function (ev) {
                if (ev.button !== 0) return;
                ev.preventDefault();
                try { rulerEl.setPointerCapture(ev.pointerId); } catch (e) {}
                function scrub(clientX) {
                    var rect = rulerEl.getBoundingClientRect();
                    var ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
                    var s = Math.round(ratio * maxT * 100) / 100;
                    updatePlayhead(s);
                    if (typeof opts.onScrub === "function") opts.onScrub(s);
                }
                scrub(ev.clientX);
                function onMove(mv) { scrub(mv.clientX); }
                function onUp(uv) {
                    try { rulerEl.releasePointerCapture(uv.pointerId); } catch (e) {}
                    rulerEl.removeEventListener("pointermove", onMove);
                    rulerEl.removeEventListener("pointerup", onUp);
                    rulerEl.removeEventListener("pointercancel", onUp);
                }
                rulerEl.addEventListener("pointermove", onMove);
                rulerEl.addEventListener("pointerup", onUp);
                rulerEl.addEventListener("pointercancel", onUp);
            });

            wrap.appendChild(K.el("div", { class: "wtl-ruler-row" },
                K.el("span", { class: "wtl-ruler-lbl", text: "Tracks (" + state.tracks.length + ")" }),
                rulerEl
            ));

            tracksEl = K.el("div", { class: "wtl-tracks" });
            state.tracks.forEach(function (tr) {
                var isActive = tr.id === state.selectedId;
                var row = K.el("div", {
                    class: "wtl-row" + (isActive ? " is-active" : ""),
                    style: tr.enabled === false ? "opacity:0.45;" : ""
                });
                var lbl = K.el("span", {
                    class: "wtl-row-lbl",
                    text: tr.label,
                    title: tr.label + " (" + tr.start.toFixed(2) + "s - " + tr.end.toFixed(2) + "s)"
                });
                lbl.addEventListener("click", function () {
                    if (typeof opts.onSelectTrack === "function") opts.onSelectTrack(tr.id);
                });

                var lane = K.el("div", { class: "wtl-lane" });
                var leftPct = Math.max(0, Math.min(96, (tr.start / maxT) * 100));
                var widthPct = Math.max(4, Math.min(100 - leftPct, (Math.max(0.05, tr.duration) / maxT) * 100));
                var bar = K.el("div", {
                    class: "wtl-bar" + (isActive ? " is-active" : ""),
                    style: "left:" + leftPct.toFixed(2) + "%;width:" + widthPct.toFixed(2) + "%;background:" + (tr.color || "#38bdf8") + "33;border-color:" + (tr.color || "#38bdf8") + ";"
                });
                bar.appendChild(K.el("span", { class: "wtl-bar-txt", text: tr.duration.toFixed(2) + "s" }));
                bar.addEventListener("click", function () {
                    if (typeof opts.onSelectTrack === "function") opts.onSelectTrack(tr.id);
                });
                lane.appendChild(bar);
                row.appendChild(lbl);
                row.appendChild(lane);
                tracksEl.appendChild(row);
            });
            wrap.appendChild(tracksEl);
        }

        function updatePlayhead(sec) {
            state.playheadSec = Number(sec || 0);
            if (!playheadCap) return;
            var pct = Math.max(0, Math.min(100, (state.playheadSec / state.maxSec) * 100));
            playheadCap.style.left = pct.toFixed(2) + "%";
            var badge = playheadCap.querySelector(".wtl-playhead-badge");
            if (badge) badge.textContent = state.playheadSec.toFixed(2) + "s";
        }

        return {
            el: wrap,
            render: render,
            updatePlayhead: updatePlayhead
        };
    }

    return {
        VERSION: "2.0.0",
        TIMING_MODES: TIMING_MODES,
        EASING_PRESETS: EASING_PRESETS,
        snapToFrame: snapToFrame,
        evaluateEasing: evaluateEasing,
        resolveTrackSchedule: resolveTrackSchedule,
        resolvePropertyConflicts: resolvePropertyConflicts,
        serializeTimelinePreset: serializeTimelinePreset,
        deserializeTimelinePreset: deserializeTimelinePreset,
        buildTimelineTrackWidget: buildTimelineTrackWidget
    };
}));
