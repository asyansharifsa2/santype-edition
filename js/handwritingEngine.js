/**
 * SANTYPE EDITION — Handwriting Animation Engine (Phase 1: Pure Browser JS)
 * Module: js/handwritingEngine.js
 *
 * Implements the 9-stage centerline extraction & stroke scheduling pipeline:
 *   1. PostScript-to-Family font resolution + availability check + rasterize()
 *   2. Zhang-Suen (1984) 2-pass parallel skeletonization: thin()
 *   3. Staircase L-corner cleanup + polyline graph tracing: cleanupCorners(), traceSkeleton()
 *   4. Spur pruning (< ~6% font height) + junction healing: pruneSpurs()
 *   5. Ramer-Douglas-Peucker simplification + Catmull-Rom relative Bezier: rdp(), toBezier()
 *   6. Glyph/Word stroke ordering, top-left stroke orientation & i/j dot deferral: orderAndOrientStrokes()
 *   7. Constant-velocity arc-length timing + pen-lift pause: assignTiming()
 *   8. Auto stroke thickness calculation: inkPixels / skeletonPixels * scale * 1.15
 *   9. Optional Connected word bridge builder: connectStrokesInWords()
 *
 * Pure browser JS (ES6) + UMD export for automated testing. Zero Node.js runtime dependencies.
 */
(function (root, factory) {
  const api = factory();
  if (typeof root === 'object' && root) {
    root.SANT_HandwritingEngine = api;
  }
  if (typeof window !== 'undefined' && window) {
    window.SANT_HandwritingEngine = api;
  }
  if (typeof self !== 'undefined' && self) {
    self.SANT_HandwritingEngine = api;
  }
  if (typeof globalThis !== 'undefined' && globalThis) {
    globalThis.SANT_HandwritingEngine = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // 0. Font PostScript -> CSS Family Resolution & Availability Detection
  // ---------------------------------------------------------------------------
  const KNOWN_PS_MAP = {
    'ArialMT': { family: 'Arial', weight: '400', style: 'normal' },
    'Arial-BoldMT': { family: 'Arial', weight: '700', style: 'normal' },
    'Arial-ItalicMT': { family: 'Arial', weight: '400', style: 'italic' },
    'TimesNewRomanPSMT': { family: 'Times New Roman', weight: '400', style: 'normal' },
    'TimesNewRomanPS-BoldMT': { family: 'Times New Roman', weight: '700', style: 'normal' },
    'TimesNewRomanPS-ItalicMT': { family: 'Times New Roman', weight: '400', style: 'italic' },
    'CourierNewPSMT': { family: 'Courier New', weight: '400', style: 'normal' },
    'Georgia': { family: 'Georgia', weight: '400', style: 'normal' },
    'Georgia-Bold': { family: 'Georgia', weight: '700', style: 'normal' },
    'Georgia-Italic': { family: 'Georgia', weight: '400', style: 'italic' },
    'SegoeScript': { family: 'Segoe Script', weight: '400', style: 'normal' },
    'SegoeScript-Bold': { family: 'Segoe Script', weight: '700', style: 'normal' },
    'InkFree': { family: 'Ink Free', weight: '400', style: 'normal' },
    'BrushScriptMT': { family: 'Brush Script MT', weight: '400', style: 'italic' },
    'BrushScriptMT-Italic': { family: 'Brush Script MT', weight: '400', style: 'italic' },
    'BrushScriptMT-Ita': { family: 'Brush Script MT', weight: '400', style: 'italic' },
    'LucidaHandwriting-Italic': { family: 'Lucida Handwriting', weight: '400', style: 'italic' },
    'LucidaHandwriting-Ita': { family: 'Lucida Handwriting', weight: '400', style: 'italic' },
    'LucidaCalligraphy-Italic': { family: 'Lucida Calligraphy', weight: '400', style: 'italic' },
    'LucidaCalligraphy-Ita': { family: 'Lucida Calligraphy', weight: '400', style: 'italic' },
    'BradleyHandITC': { family: 'Bradley Hand ITC', weight: '400', style: 'normal' },
    'FreestyleScript-Regular': { family: 'Freestyle Script', weight: '400', style: 'normal' },
    'FreestyleScript': { family: 'Freestyle Script', weight: '400', style: 'normal' },
    'ScriptMTBold': { family: 'Script MT Bold', weight: '700', style: 'normal' },
    'MVBoli': { family: 'MV Boli', weight: '400', style: 'normal' },
    'Mistral': { family: 'Mistral', weight: '400', style: 'normal' },
    'MonotypeCorsiva': { family: 'Monotype Corsiva', weight: '400', style: 'italic' },
    'RageItalic': { family: 'Rage Italic', weight: '400', style: 'italic' },
    'Pristina-Regular': { family: 'Pristina', weight: '400', style: 'normal' },
    'VinerHandITC': { family: 'Viner Hand ITC', weight: '400', style: 'normal' },
    'KristenITC-Regular': { family: 'Kristen ITC', weight: '400', style: 'normal' },
    'EdwardianScriptITC': { family: 'Edwardian Script ITC', weight: '400', style: 'normal' },
    'FrenchScriptMT': { family: 'French Script MT', weight: '400', style: 'normal' },
    'VladimirScript': { family: 'Vladimir Script', weight: '400', style: 'normal' },
    'Pacifico-Regular': { family: 'Pacifico', weight: '400', style: 'normal' },
    'Caveat-Regular': { family: 'Caveat', weight: '400', style: 'normal' },
    'Caveat-Bold': { family: 'Caveat', weight: '700', style: 'normal' },
    'DancingScript-Regular': { family: 'Dancing Script', weight: '400', style: 'normal' },
    'DancingScript-Bold': { family: 'Dancing Script', weight: '700', style: 'normal' },
    'GreatVibes-Regular': { family: 'Great Vibes', weight: '400', style: 'normal' },
    'Sacramento-Regular': { family: 'Sacramento', weight: '400', style: 'normal' },
    'Satisfy-Regular': { family: 'Satisfy', weight: '400', style: 'normal' },
    'KaushanScript-Regular': { family: 'Kaushan Script', weight: '400', style: 'normal' },
    'Allura-Regular': { family: 'Allura', weight: '400', style: 'normal' },
    'Yellowtail-Regular': { family: 'Yellowtail', weight: '400', style: 'normal' },
    'PermanentMarker-Regular': { family: 'Permanent Marker', weight: '400', style: 'normal' },
    'ComicSansMS': { family: 'Comic Sans MS', weight: '400', style: 'normal' },
    'Impact': { family: 'Impact', weight: '400', style: 'normal' },
    'Verdana': { family: 'Verdana', weight: '400', style: 'normal' },
    'TrebuchetMS': { family: 'Trebuchet MS', weight: '400', style: 'normal' },
    'PalatinoLinotype-Roman': { family: 'Palatino Linotype', weight: '400', style: 'normal' }
  };

  function resolveFontFamily(psOrFamily) {
    const raw = String(psOrFamily || '').trim();
    if (!raw) {
      return {
        raw: '',
        family: 'Arial',
        weight: '400',
        style: 'normal',
        fallbackUsed: true,
        warning: 'Nama font kosong; menggunakan fallback Arial.'
      };
    }

    if (KNOWN_PS_MAP[raw]) {
      const m = KNOWN_PS_MAP[raw];
      return {
        raw,
        family: m.family,
        weight: m.weight,
        style: m.style,
        fallbackUsed: false,
        warning: null
      };
    }

    let base = raw;
    let weight = '400';
    let style = 'normal';

    const dashIdx = raw.lastIndexOf('-');
    if (dashIdx > 0) {
      const suffix = raw.slice(dashIdx + 1).toLowerCase();
      base = raw.slice(0, dashIdx);
      if (suffix.includes('black') || suffix.includes('heavy')) weight = '900';
      else if (suffix.includes('extrabold') || suffix.includes('ultrabold')) weight = '800';
      else if (suffix.includes('semibold') || suffix.includes('demibold')) weight = '600';
      else if (suffix.includes('bold') || suffix === 'bd' || suffix.startsWith('bd')) weight = '700';
      else if (suffix.includes('medium') || suffix === 'med') weight = '500';
      else if (suffix.includes('light') || suffix === 'lt') weight = '300';
      else if (suffix.includes('thin') || suffix.includes('hairline')) weight = '100';

      if (suffix.includes('italic') || suffix.includes('oblique') || suffix.includes('ita')) style = 'italic';
    }

    // Remove trailing PostScript style/foundry suffixes (-Ita, -Italic, -Regular, -Bold, -MT, -PS, -Roman, etc.)
    base = base
      .replace(/[-_](Ita|Italic|Oblique|Regular|Reg|Bold|Bd|BoldItalic|BoldIta|Roman|PSMT|MT|PS|Light|Medium|SemiBold|DemiBold|ExtraBold|UltraBold|Black|Heavy|Thin|Hairline)+$/gi, '')
      .replace(/(PSMT|MT|PS)$/g, '');

    const spaced = base.includes(' ')
      ? base
      : base.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');

    return {
      raw,
      family: spaced.replace(/\s+/g, ' ').trim() || raw,
      weight,
      style,
      fallbackUsed: false,
      warning: null
    };
  }

  function checkFontAvailable(family, createCanvasFn) {
    const clean = String(family || '').trim().replace(/^["']|["']$/g, '');
    if (!clean) return false;
    const generic = ['sans-serif', 'serif', 'monospace', 'cursive', 'fantasy', 'system-ui'];
    if (generic.includes(clean.toLowerCase())) return true;

    try {
      if (typeof document !== 'undefined' && document.fonts && typeof document.fonts.check === 'function') {
        if (document.fonts.check(`72px "${clean}"`)) return true;
      }
      const makeCanvas = createCanvasFn || (typeof document !== 'undefined' ? () => document.createElement('canvas') : null);
      if (!makeCanvas) return true;
      const c = makeCanvas();
      const ctx = c.getContext('2d');
      const probe = 'mmmmmmmmmmlliWW@#1234567890';
      ctx.font = '72px monospace';
      const wMono = ctx.measureText(probe).width;
      ctx.font = '72px serif';
      const wSerif = ctx.measureText(probe).width;
      ctx.font = '72px sans-serif';
      const wSans = ctx.measureText(probe).width;

      ctx.font = `72px "${clean}", monospace`;
      const mMono = ctx.measureText(probe).width;
      ctx.font = `72px "${clean}", serif`;
      const mSerif = ctx.measureText(probe).width;
      ctx.font = `72px "${clean}", sans-serif`;
      const mSans = ctx.measureText(probe).width;

      return (Math.abs(mMono - wMono) > 0.1) ||
             (Math.abs(mSerif - wSerif) > 0.1) ||
             (Math.abs(mSans - wSans) > 0.1);
    } catch (e) {
      return true;
    }
  }

  // ---------------------------------------------------------------------------
  // 1. Rasterize Text to Binary Alpha Grid + Tight Ink Bounding Box
  // ---------------------------------------------------------------------------
  function computeBinaryBBox(bin, w, h) {
    let minX = w, minY = h, maxX = -1, maxY = -1, inkPixels = 0;
    for (let y = 0; y < h; y++) {
      const rowOffset = y * w;
      for (let x = 0; x < w; x++) {
        if (bin[rowOffset + x]) {
          inkPixels++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (inkPixels === 0) {
      return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0, inkPixels: 0, empty: true };
    }
    return {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
      inkPixels,
      empty: false
    };
  }

  /**
   * Emergency synthetic rasterizer: if browser canvas fillText produces 0 pixels
   * (or in headless/broken font environments), draws clean geometric strokes per character
   * into the binary grid so non-empty text ALWAYS produces valid strokes.
   */
  function synthesizeFallbackRaster(rawText, fontSize, fontInfo) {
    const cleanText = String(rawText || '').trim();
    const charW = Math.max(24, Math.round(fontSize * 0.52));
    const charH = Math.max(36, Math.round(fontSize * 0.72));
    const gap = Math.max(8, Math.round(fontSize * 0.12));
    const padX = Math.max(40, Math.ceil(fontSize * 0.25));
    const baselineY = Math.round(fontSize * 1.15);
    const topY = Math.max(16, baselineY - charH);
    const w = Math.max(96, padX * 2 + cleanText.length * (charW + gap));
    const h = Math.max(96, Math.ceil(fontSize * 1.75));
    const bin = new Uint8Array(w * h);
    const r = Math.max(3, Math.round(fontSize * 0.035));

    function stampLine(x0, y0, x1, y1) {
      const dist = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let s = 0; s <= dist; s++) {
        const t = s / dist;
        const cx = Math.round(x0 + (x1 - x0) * t);
        const cy = Math.round(y0 + (y1 - y0) * t);
        for (let dy = -r; dy <= r; dy++) {
          const py = cy + dy;
          if (py < 2 || py >= h - 2) continue;
          for (let dx = -r; dx <= r; dx++) {
            const px = cx + dx;
            if (px < 2 || px >= w - 2) continue;
            if (dx * dx + dy * dy <= r * r) {
              bin[py * w + px] = 1;
            }
          }
        }
      }
    }

    let curX = padX;
    for (let i = 0; i < cleanText.length; i++) {
      const ch = cleanText[i];
      if (/\s/.test(ch)) {
        curX += charW * 0.6;
        continue;
      }
      const xL = curX;
      const xR = curX + charW * 0.85;
      const xM = (xL + xR) * 0.5;
      const yT = topY;
      const yB = baselineY;
      const yM = (yT + yB) * 0.5;
      const u = ch.toUpperCase();

      if (u === 'O' || u === '0' || u === 'Q' || u === 'D') {
        stampLine(xM, yT, xL, yM);
        stampLine(xL, yM, xM, yB);
        stampLine(xM, yB, xR, yM);
        stampLine(xR, yM, xM, yT);
      } else if (u === 'I' || u === '1' || u === 'L') {
        stampLine(xM, yT, xM, yB);
        if (u === 'L') stampLine(xM, yB, xR, yB);
      } else if (u === 'T' || u === 'F') {
        stampLine(xM, yT, xM, yB);
        stampLine(xL, yT, xR, yT);
        if (u === 'F') stampLine(xM, yM, xR, yM);
      } else if (u === 'E' || u === 'H' || u === 'A') {
        stampLine(xL, yT, xL, yB);
        if (u === 'H' || u === 'A') stampLine(xR, yT, xR, yB);
        if (u === 'E' || u === 'A') stampLine(xL, yT, xR, yT);
        stampLine(xL, yM, xR, yM);
        if (u === 'E') stampLine(xL, yB, xR, yB);
      } else if (u === 'S' || u === 'Z' || u === 'C' || u === 'G') {
        stampLine(xR, yT, xL, yT + charH * 0.25);
        stampLine(xL, yT + charH * 0.25, xR, yB - charH * 0.25);
        stampLine(xR, yB - charH * 0.25, xL, yB);
      } else {
        stampLine(xL, yT, xL, yB);
        stampLine(xL, yM, xR, yT + charH * 0.2);
        stampLine(xR, yT + charH * 0.2, xR, yB);
      }
      curX += charW + gap;
    }

    const bbox = computeBinaryBBox(bin, w, h);
    return {
      bin,
      w,
      h,
      padX,
      baselineY,
      fontSize,
      inkPixels: bbox.inkPixels,
      bbox,
      empty: bbox.empty,
      fontInfo,
      canvas: null
    };
  }

  function rasterize(text, family, size, opts) {
    const options = opts || {};
    const rawText = String(text == null ? '' : text);
    const fontSize = Math.max(48, Math.min(600, Number(size) || 340));

    if (!rawText || !rawText.trim()) {
      return {
        bin: new Uint8Array(0),
        w: 0,
        h: 0,
        inkPixels: 0,
        bbox: { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0, inkPixels: 0, empty: true },
        empty: true,
        fontInfo: resolveFontFamily(family)
      };
    }

    const fontInfo = resolveFontFamily(family);
    const makeCanvas = options.createCanvas || (typeof document !== 'undefined' ? (() => document.createElement('canvas')) : null);
    if (!makeCanvas) {
      return synthesizeFallbackRaster(rawText, fontSize, fontInfo);
    }

    const fontAvailable = checkFontAvailable(fontInfo.family, makeCanvas);
    if (!fontAvailable) {
      fontInfo.fallbackUsed = true;
      fontInfo.warning = `Font "${fontInfo.raw || fontInfo.family}" tidak ditemukan di sistem; menggunakan fallback handwriting.`;
    }

    const weight = options.fontWeight || fontInfo.weight || '400';
    const style = options.fontStyle || fontInfo.style || 'normal';
    const cleanFamily = String(fontInfo.family || 'Segoe Script').replace(/["']/g, '').trim() || 'Segoe Script';
    const cssFont = style + ' ' + weight + ' ' + fontSize + 'px "' + cleanFamily + '", "Lucida Handwriting", "Segoe Script", "Comic Sans MS", cursive, sans-serif';

    let c = null;
    let ctx = null;
    try {
      c = makeCanvas();
      ctx = c ? c.getContext('2d') : null;
    } catch (eCv) {
      ctx = null;
    }
    if (!ctx) {
      return synthesizeFallbackRaster(rawText, fontSize, fontInfo);
    }

    ctx.font = cssFont;
    const metrics = ctx.measureText(rawText);
    const measuredW = (metrics && metrics.width > 0) ? metrics.width : (rawText.length * fontSize * 0.6);
    const padX = Math.max(40, Math.ceil(fontSize * 0.25));
    const w = Math.max(96, Math.ceil(measuredW) + padX * 2);
    const h = Math.max(96, Math.ceil(fontSize * 1.75));
    const baselineY = Math.round(fontSize * 1.15);

    c.width = w;
    c.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.font = cssFont;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(rawText, padX, baselineY);

    const threshold = typeof options.alphaThreshold === 'number' ? options.alphaThreshold : 64;
    const bin = new Uint8Array(w * h);

    function extractBinFromCanvas() {
      const imgData = ctx.getImageData(0, 0, w, h).data;
      let count = 0;
      for (let i = 0; i < w * h; i++) {
        if (imgData[i * 4 + 3] > threshold) {
          bin[i] = 1;
          count++;
        } else {
          bin[i] = 0;
        }
      }
      return count;
    }

    let inkCount = extractBinFromCanvas();

    // SELF-HEALING FALLBACK: If primary font produced 0 ink pixels, redraw immediately with guaranteed fallback fonts
    if (inkCount === 0) {
      fontInfo.fallbackUsed = true;
      ctx.clearRect(0, 0, w, h);
      ctx.font = style + ' ' + weight + ' ' + fontSize + 'px "Segoe Script", "Lucida Handwriting", "Comic Sans MS", cursive, sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(rawText, padX, baselineY);
      inkCount = extractBinFromCanvas();
    }

    if (inkCount === 0) {
      ctx.clearRect(0, 0, w, h);
      ctx.font = fontSize + 'px sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(rawText, padX, baselineY);
      inkCount = extractBinFromCanvas();
    }

    if (inkCount === 0) {
      return synthesizeFallbackRaster(rawText, fontSize, fontInfo);
    }

    const bbox = computeBinaryBBox(bin, w, h);
    return {
      bin,
      w,
      h,
      padX,
      baselineY,
      fontSize,
      inkPixels: bbox.inkPixels,
      bbox,
      empty: bbox.empty,
      fontInfo,
      canvas: options.keepCanvas ? c : null
    };
  }

  // ---------------------------------------------------------------------------
  // 2. Zhang-Suen Thinning (1984) + Staircase Corner Cleanup
  // ---------------------------------------------------------------------------
  function thin(binInput, w, h) {
    const bin = new Uint8Array(binInput);
    if (!w || !h || bin.length === 0) return bin;

    const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : bin[y * w + x];
    let changed = true;
    let maxPasses = Math.max(w, h) + 20;

    while (changed && maxPasses-- > 0) {
      changed = false;
      for (let step = 0; step < 2; step++) {
        const del = [];
        for (let y = 1; y < h - 1; y++) {
          const row = y * w;
          for (let x = 1; x < w - 1; x++) {
            if (!bin[row + x]) continue;
            const p0 = get(x, y - 1);
            const p1 = get(x + 1, y - 1);
            const p2 = get(x + 1, y);
            const p3 = get(x + 1, y + 1);
            const p4 = get(x, y + 1);
            const p5 = get(x - 1, y + 1);
            const p6 = get(x - 1, y);
            const p7 = get(x - 1, y - 1);

            const B = p0 + p1 + p2 + p3 + p4 + p5 + p6 + p7;
            if (B < 2 || B > 6) continue;

            let A = 0;
            if (!p0 && p1) A++;
            if (!p1 && p2) A++;
            if (!p2 && p3) A++;
            if (!p3 && p4) A++;
            if (!p4 && p5) A++;
            if (!p5 && p6) A++;
            if (!p6 && p7) A++;
            if (!p7 && p0) A++;
            if (A !== 1) continue;

            const c1 = step === 0 ? (p0 * p2 * p4) : (p0 * p2 * p6);
            const c2 = step === 0 ? (p2 * p4 * p6) : (p0 * p4 * p6);
            if (c1 === 0 && c2 === 0) {
              del.push(row + x);
            }
          }
        }
        for (let i = 0; i < del.length; i++) {
          bin[del[i]] = 0;
        }
        if (del.length > 0) changed = true;
      }
    }
    return bin;
  }

  /**
   * Removes redundant 90-degree staircase pixels (L-corners) left by Zhang-Suen
   * so that 8-connected diagonal transitions have degree 2 instead of false degree 3 junctions.
   */
  function cleanupCorners(bin, w, h) {
    if (!w || !h || bin.length === 0) return bin;
    const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : bin[y * w + x];

    for (let pass = 0; pass < 2; pass++) {
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          if (!bin[y * w + x]) continue;
          const n = get(x, y - 1);
          const e = get(x + 1, y);
          const s = get(x, y + 1);
          const wv = get(x - 1, y);
          const ne = get(x + 1, y - 1);
          const se = get(x + 1, y + 1);
          const sw = get(x - 1, y + 1);
          const nw = get(x - 1, y - 1);

          const orthoSum = n + e + s + wv;
          if (orthoSum !== 2) continue;

          // Pure L-corner with opposite diagonal completely empty
          if (n && e && !s && !wv && !sw && !(nw && se)) {
            bin[y * w + x] = 0;
          } else if (e && s && !n && !wv && !nw && !(ne && sw)) {
            bin[y * w + x] = 0;
          } else if (s && wv && !n && !e && !ne && !(nw && se)) {
            bin[y * w + x] = 0;
          } else if (wv && n && !s && !e && !se && !(ne && sw)) {
            bin[y * w + x] = 0;
          }
        }
      }
    }
    return bin;
  }

  // ---------------------------------------------------------------------------
  // 3. Trace Skeleton -> Polylines + Spur Pruning & Junction Merging
  // ---------------------------------------------------------------------------
  function traceSkeleton(bin, w, h) {
    if (!w || !h || bin.length === 0) return [];
    const D = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && bin[y * w + x] === 1;
    const nb = (x, y) => {
      const list = [];
      for (let i = 0; i < 8; i++) {
        const dx = D[i][0], dy = D[i][1];
        const nx = x + dx, ny = y + dy;
        if (!on(nx, ny)) continue;
        // Skip diagonal shortcut if an orthogonal neighbor already bridges (x,y) and (nx,ny)
        if (dx !== 0 && dy !== 0 && (on(x + dx, y) || on(x, y + dy))) continue;
        list.push([nx, ny]);
      }
      return list;
    };

    const deg = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (on(x, y)) deg[y * w + x] = nb(x, y).length;
      }
    }

    const used = new Set();
    const ek = (a, b) => a < b ? a + '|' + b : b + '|' + a;
    const strokes = [];

    // Look ahead up to `steps` pixels along a branch starting at (cx, cy) -> (nx, ny)
    function peekBranchDirection(cx, cy, nx, ny, steps) {
      let px = cx, py = cy;
      let curX = nx, curY = ny;
      for (let s = 0; s < steps; s++) {
        if (deg[curY * w + curX] !== 2) break;
        const nbs = nb(curX, curY);
        let nextP = null;
        for (let i = 0; i < nbs.length; i++) {
          const p = nbs[i];
          if (!(p[0] === px && p[1] === py)) {
            nextP = p;
            break;
          }
        }
        if (!nextP) break;
        px = curX; py = curY;
        curX = nextP[0]; curY = nextP[1];
      }
      return [curX - cx, curY - cy];
    }

    function walk(sx, sy) {
      const neighbors = nb(sx, sy);
      for (let i = 0; i < neighbors.length; i++) {
        const nx = neighbors[i][0], ny = neighbors[i][1];
        const k0 = ek(sy * w + sx, ny * w + nx);
        if (used.has(k0)) continue;
        used.add(k0);
        const path = [[sx, sy]];
        let px = sx, py = sy, cx = nx, cy = ny;
        while (true) {
          path.push([cx, cy]);
          const cDeg = deg[cy * w + cx];
          if (cDeg <= 1) break; // reached terminal endpoint

          const cNeighbors = nb(cx, cy);
          let next = null;

          if (cDeg === 2) {
            for (let j = 0; j < cNeighbors.length; j++) {
              const p = cNeighbors[j];
              if (!(p[0] === px && p[1] === py) && !used.has(ek(cy * w + cx, p[1] * w + p[0]))) {
                next = p;
                break;
              }
            }
          } else if (cDeg > 2 && path.length >= 3) {
            // Momentum Continuity at junction: compare incoming vector (last 3 pixels) with outgoing branches (3 pixels ahead)
            const backIdx = Math.max(0, path.length - 4);
            const vxIn = cx - path[backIdx][0];
            const vyIn = cy - path[backIdx][1];
            const magIn = Math.hypot(vxIn, vyIn);

            if (magIn > 0.5) {
              let bestDot = 0.15; // turn angle < 80 degrees
              for (let j = 0; j < cNeighbors.length; j++) {
                const cand = cNeighbors[j];
                if (cand[0] === px && cand[1] === py) continue;
                const edgeKey = ek(cy * w + cx, cand[1] * w + cand[0]);
                if (used.has(edgeKey)) continue;

                const outVec = peekBranchDirection(cx, cy, cand[0], cand[1], 3);
                const magOut = Math.hypot(outVec[0], outVec[1]);
                if (magOut > 0) {
                  const dot = (vxIn * outVec[0] + vyIn * outVec[1]) / (magIn * magOut);
                  if (dot > bestDot) {
                    bestDot = dot;
                    next = cand;
                  }
                }
              }
            }
          }

          if (!next) break;
          used.add(ek(cy * w + cx, next[1] * w + next[0]));
          px = cx; py = cy; cx = next[0]; cy = next[1];
        }
        strokes.push(path);
      }
    }

    // 1. Walk from free endpoints (deg === 1) first so main strokes build momentum through junctions
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (on(x, y) && deg[y * w + x] === 1) {
          walk(x, y);
        }
      }
    }
    // 2. Walk remaining unused branches from junctions (deg > 2)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (on(x, y) && deg[y * w + x] > 2) {
          walk(x, y);
        }
      }
    }
    // 3. Walk remaining closed loops (e.g. 'o', '0')
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (on(x, y) && deg[y * w + x] === 2) {
          walk(x, y);
        }
      }
    }
    // 4. Isolated single-pixel dots (deg === 0)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (on(x, y) && deg[y * w + x] === 0) {
          strokes.push([[x, y], [x + 1, y]]);
        }
      }
    }

    return strokes;
  }

  function polylineLength(pts) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    return len;
  }

  /**
   * Prunes short dead-end spur branches (< ~6% of font size / ~8.5% of glyph height)
   * attached to junctions and heals degree-2 junctions left behind after spur removal.
   */
  function pruneSpurs(strokes, fontSize, bbox) {
    if (!Array.isArray(strokes) || strokes.length === 0) return [];
    const refHeight = bbox && bbox.height > 0 ? bbox.height : (Number(fontSize) || 340) * 0.72;
    const spurLimit = Math.max(4, Math.max((Number(fontSize) || 340) * 0.06, refHeight * 0.095));
    let current = strokes.map(s => s.map(pt => [pt[0], pt[1]]));

    const ptKey = pt => pt[0] + ',' + pt[1];

    // Iteratively prune short terminal spurs connected to a junction
    for (let iter = 0; iter < 3; iter++) {
      const endpointCounts = new Map();
      for (let i = 0; i < current.length; i++) {
        const s = current[i];
        if (!s || s.length === 0) continue;
        const kStart = ptKey(s[0]);
        const kEnd = ptKey(s[s.length - 1]);
        endpointCounts.set(kStart, (endpointCounts.get(kStart) || 0) + 1);
        if (kEnd !== kStart) {
          endpointCounts.set(kEnd, (endpointCounts.get(kEnd) || 0) + 1);
        } else {
          endpointCounts.set(kStart, (endpointCounts.get(kStart) || 0) + 1);
        }
      }

      let removedAny = false;
      const kept = [];
      for (let i = 0; i < current.length; i++) {
        const s = current[i];
        if (!s || s.length < 2) continue;
        const len = polylineLength(s);
        const kStart = ptKey(s[0]);
        const kEnd = ptKey(s[s.length - 1]);
        const degStart = endpointCounts.get(kStart) || 1;
        const degEnd = endpointCounts.get(kEnd) || 1;

        // Spur: one end is a free tip (deg === 1) and the other end is a junction (deg >= 3),
        // AND its arc length is shorter than spurLimit (~6% font height).
        const isTerminalSpur =
          ((degStart === 1 && degEnd >= 3) || (degEnd === 1 && degStart >= 3)) &&
          len < spurLimit;

        // Also discard 1-pixel noise artifacts attached to junctions
        const isTinyJunctionArtifact = (degStart >= 3 && degEnd >= 3 && len <= 2.5);

        if (isTerminalSpur || isTinyJunctionArtifact) {
          removedAny = true;
          continue;
        }
        kept.push(s);
      }
      current = kept;
      if (!removedAny) break;
    }

    // Heal degree-2 nodes where two strokes meet end-to-end after spur pruning
    let merged = true;
    while (merged) {
      merged = false;
      const nodeMap = new Map();
      for (let i = 0; i < current.length; i++) {
        const s = current[i];
        const k0 = ptKey(s[0]);
        const k1 = ptKey(s[s.length - 1]);
        if (k0 === k1) continue; // closed loop
        if (!nodeMap.has(k0)) nodeMap.set(k0, []);
        if (!nodeMap.has(k1)) nodeMap.set(k1, []);
        nodeMap.get(k0).push({ idx: i, end: 'start' });
        nodeMap.get(k1).push({ idx: i, end: 'end' });
      }

      for (const [, refs] of nodeMap.entries()) {
        if (refs.length === 2 && refs[0].idx !== refs[1].idx) {
          const iA = refs[0].idx, iB = refs[1].idx;
          let sA = current[iA].slice();
          let sB = current[iB].slice();
          if (refs[0].end === 'start') sA.reverse();
          if (refs[1].end === 'end') sB.reverse();

          // Check turning angle at junction before merging (avoid merging sharp >80 deg corners)
          const pPrev = sA[Math.max(0, sA.length - 4)];
          const pMid = sA[sA.length - 1];
          const pNext = sB[Math.min(sB.length - 1, 3)];
          const v1x = pMid[0] - pPrev[0], v1y = pMid[1] - pPrev[1];
          const v2x = pNext[0] - pMid[0], v2y = pNext[1] - pMid[1];
          const m1 = Math.hypot(v1x, v1y) || 1;
          const m2 = Math.hypot(v2x, v2y) || 1;
          const cosAngle = (v1x * v2x + v1y * v2y) / (m1 * m2);

          if (cosAngle > 0.25) {
            const combined = sA.concat(sB.slice(1));
            const nextList = [];
            for (let k = 0; k < current.length; k++) {
              if (k !== iA && k !== iB) nextList.push(current[k]);
            }
            nextList.push(combined);
            current = nextList;
            merged = true;
            break;
          }
        }
      }
    }

    // Remove short branches that touch an interior point of a merged main stroke
    const finalKept = [];
    for (let i = 0; i < current.length; i++) {
      const s = current[i];
      const len = polylineLength(s);
      if (len < spurLimit * 1.25) {
        const p0 = s[0], p1 = s[s.length - 1];
        let p0Touches = false, p1Touches = false;
        for (let j = 0; j < current.length; j++) {
          if (i === j) continue;
          const other = current[j];
          for (let k = 0; k < other.length; k++) {
            const op = other[k];
            if (!p0Touches && Math.hypot(p0[0] - op[0], p0[1] - op[1]) <= 2.5) p0Touches = true;
            if (!p1Touches && Math.hypot(p1[0] - op[0], p1[1] - op[1]) <= 2.5) p1Touches = true;
            if (p0Touches && p1Touches) break;
          }
          if (p0Touches && p1Touches) break;
        }
        if ((p0Touches && !p1Touches) || (p1Touches && !p0Touches)) {
          continue;
        }
      }
      finalKept.push(s);
    }

    return finalKept;
  }

  // ---------------------------------------------------------------------------
  // 4. Ramer-Douglas-Peucker Simplification & Catmull-Rom -> AE Bezier
  // ---------------------------------------------------------------------------
  function perpDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    if (!l) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / l;
  }

  function rdp(pts, eps) {
    if (!Array.isArray(pts) || pts.length < 3) return pts ? pts.slice() : [];
    const epsilon = Math.max(0.2, Number(eps) || 1.8);

    // Iterative RDP with index markers to eliminate call stack depth and repeated slice/concat allocations
    const len = pts.length;
    const keep = new Uint8Array(len);
    keep[0] = 1;
    keep[len - 1] = 1;

    const stack = [[0, len - 1]];
    while (stack.length > 0) {
      const seg = stack.pop();
      const first = seg[0];
      const last = seg[1];
      let maxDist = 0;
      let maxIdx = first;

      for (let i = first + 1; i < last; i++) {
        const d = perpDist(pts[i], pts[first], pts[last]);
        if (d > maxDist) {
          maxDist = d;
          maxIdx = i;
        }
      }

      if (maxDist > epsilon) {
        keep[maxIdx] = 1;
        if (maxIdx - first > 1) stack.push([first, maxIdx]);
        if (last - maxIdx > 1) stack.push([maxIdx, last]);
      }
    }

    const result = [];
    for (let j = 0; j < len; j++) {
      if (keep[j]) result.push(pts[j]);
    }
    return result;
  }

  /**
   * Catmull-Rom -> Bezier. Tangents in After Effects are RELATIVE to each vertex.
   */
  function toBezier(pts) {
    if (!Array.isArray(pts) || pts.length === 0) {
      return { vertices: [], inTangents: [], outTangents: [], closed: false };
    }
    if (pts.length === 1) {
      const p = pts[0];
      return {
        vertices: [[p[0], p[1]], [p[0] + 0.5, p[1]]],
        inTangents: [[0, 0], [0, 0]],
        outTangents: [[0, 0], [0, 0]],
        closed: false
      };
    }
    const n = pts.length, v = [], tin = [], tout = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p2 = pts[Math.min(i + 1, n - 1)];
      const tx = (p2[0] - p0[0]) / 6, ty = (p2[1] - p0[1]) / 6;
      v.push([pts[i][0], pts[i][1]]);
      tout.push([tx, ty]);
      tin.push([-tx, -ty]);
    }
    tin[0] = [0, 0];
    tout[n - 1] = [0, 0];
    return { vertices: v, inTangents: tin, outTangents: tout, closed: false };
  }

  // ---------------------------------------------------------------------------
  // 5. Stroke Ordering & Orientation (Per-Glyph LTR, Top/Left Start, i/j Dots & t/f Crossbars)
  // ---------------------------------------------------------------------------
  function computeStrokeStats(pts, wordBBox, fontSize, touchesJunction) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let sumX = 0, sumY = 0;
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0], y = pts[i][1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      sumX += x;
      sumY += y;
    }
    const n = pts.length || 1;
    const len = polylineLength(pts);
    const w = maxX - minX;
    const h = maxY - minY;
    const maxDim = Math.max(w, h);
    const bodyTop = wordBBox ? wordBBox.minY : minY;
    const bodyHeight = wordBBox && wordBBox.height > 0 ? wordBBox.height : (Number(fontSize) || 340) * 0.72;

    // Detect tittle/dot on 'i' or 'j': isolated compact stroke near top of word bbox
    const isDot = !touchesJunction &&
                  (len < bodyHeight * 0.22) &&
                  (maxDim < bodyHeight * 0.18) &&
                  ((maxY - bodyTop) < bodyHeight * 0.36);

    // Candidate short horizontal crossbar (e.g. 't', 'f')
    const isHorizontalBar = !isDot &&
                            (w > Math.max(5, h * 1.75)) &&
                            (h < bodyHeight * 0.16) &&
                            (len < bodyHeight * 0.52);

    return {
      minX, minY, maxX, maxY,
      w, h,
      cx: sumX / n,
      cy: sumY / n,
      len,
      isDot,
      isHorizontalBar,
      isCrossbar: false
    };
  }

  function orientStrokeNatural(pts, refHeight) {
    if (!pts || pts.length < 2) return pts;
    const first = pts[0];
    const last = pts[pts.length - 1];
    const isClosed = Math.hypot(first[0] - last[0], first[1] - last[1]) <= 2.2 && pts.length > 4;
    if (isClosed) {
      // Start closed loops (like 'o', 'e', 'a') near top-center/top-left
      let bestIdx = 0, bestScore = Infinity;
      for (let i = 0; i < pts.length - 1; i++) {
        const sc = pts[i][1] * 1.2 + pts[i][0] * 0.35;
        if (sc < bestScore) { bestScore = sc; bestIdx = i; }
      }
      if (bestIdx > 0) {
        const rotated = pts.slice(bestIdx, -1).concat(pts.slice(0, bestIdx));
        rotated.push([rotated[0][0], rotated[0][1]]);
        return rotated;
      }
      return pts;
    }

    const dx = last[0] - first[0];
    const dy = last[1] - first[1];
    const hRef = Math.max(20, Number(refHeight) || 200);

    // Vertical strokes and stems must always flow Top-to-Bottom:
    if (Math.abs(dy) > hRef * 0.15 || (Math.abs(dy) >= Math.abs(dx) * 0.7 && Math.abs(dy) > 3)) {
      return dy < 0 ? pts.slice().reverse() : pts;
    }

    // Horizontal strokes and crossbars must always flow Left-to-Right:
    if (dx < 0) {
      return pts.slice().reverse();
    }
    return pts;
  }

  function orderAndOrientStrokes(strokes, opts) {
    const options = opts || {};
    const deferDots = options.deferDots !== false;
    const fontSize = Number(options.fontSize) || 340;
    const wordBBox = options.bbox || null;
    const refHeight = wordBBox && wordBBox.height > 0 ? wordBBox.height : fontSize * 0.72;

    if (!Array.isArray(strokes) || strokes.length === 0) return [];

    // 1. Pre-merge collinear/connected segments at junctions before orientation
    const preChained = options.chainCursive !== false
      ? chainHandwritingStrokes(strokes.filter(s => Array.isArray(s) && s.length >= 2), refHeight)
      : strokes.filter(s => Array.isArray(s) && s.length >= 2);

    // 2. Orient each stroke naturally (top-to-bottom / left-to-right) and check if it touches any other stroke
    const items = preChained
      .map((s, idx) => {
        const p0 = s[0], p1 = s[s.length - 1];
        let touchesOther = false;
        for (let j = 0; j < preChained.length; j++) {
          if (idx === j) continue;
          const other = preChained[j];
          if (!Array.isArray(other)) continue;
          for (let k = 0; k < other.length; k++) {
            const op = other[k];
            if (Math.hypot(p0[0] - op[0], p0[1] - op[1]) <= 3.5 ||
                Math.hypot(p1[0] - op[0], p1[1] - op[1]) <= 3.5) {
              touchesOther = true;
              break;
            }
          }
          if (touchesOther) break;
        }
        const oriented = orientStrokeNatural(s, refHeight);
        const stats = computeStrokeStats(oriented, wordBBox, fontSize, touchesOther);
        return { pts: oriented, stats };
      });

    // 3. Group strokes into approximate glyph clusters along X
    items.sort((a, b) => (a.stats.minX - b.stats.minX) || (a.stats.minY - b.stats.minY));
    const glyphClusters = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const lastCluster = glyphClusters[glyphClusters.length - 1];
      if (!lastCluster) {
        glyphClusters.push({
          minX: it.stats.minX,
          maxX: it.stats.maxX,
          strokes: [it]
        });
      } else {
        const overlap = Math.min(lastCluster.maxX, it.stats.maxX) - Math.max(lastCluster.minX, it.stats.minX);
        if (overlap > -fontSize * 0.02 || (it.stats.isDot && Math.abs(it.stats.cx - (lastCluster.minX + lastCluster.maxX) / 2) < fontSize * 0.18)) {
          lastCluster.strokes.push(it);
          lastCluster.minX = Math.min(lastCluster.minX, it.stats.minX);
          lastCluster.maxX = Math.max(lastCluster.maxX, it.stats.maxX);
        } else {
          glyphClusters.push({
            minX: it.stats.minX,
            maxX: it.stats.maxX,
            strokes: [it]
          });
        }
      }
    }

    // 4. Within each glyph cluster, identify short crossbars ('t', 'f') when paired with a tall vertical stem,
    //    sort main strokes LTR/TTB, and defer crossbars + i/j dots after main letter/word bodies.
    const mainOrdered = [];
    const deferredCrossbars = [];
    const deferredDots = [];

    for (let c = 0; c < glyphClusters.length; c++) {
      const cl = glyphClusters[c];
      let maxStemLen = 0;
      let hasTallStem = false;
      for (let k = 0; k < cl.strokes.length; k++) {
        const st = cl.strokes[k];
        if (st.stats.len > maxStemLen) maxStemLen = st.stats.len;
        if (st.stats.h > refHeight * 0.38 && st.stats.h > st.stats.w * 1.15) {
          hasTallStem = true;
        }
      }
      if (hasTallStem && cl.strokes.length > 1) {
        for (let k = 0; k < cl.strokes.length; k++) {
          const st = cl.strokes[k];
          if (st.stats.isHorizontalBar && st.stats.len < maxStemLen * 0.65) {
            st.stats.isCrossbar = true;
          }
        }
      }

      cl.strokes.sort((a, b) => {
        if (deferDots && a.stats.isDot !== b.stats.isDot) {
          return a.stats.isDot ? 1 : -1;
        }
        if (a.stats.isCrossbar !== b.stats.isCrossbar) {
          return a.stats.isCrossbar ? 1 : -1;
        }
        const xDiff = a.pts[0][0] - b.pts[0][0];
        if (Math.abs(xDiff) > fontSize * 0.04) return xDiff;
        return a.pts[0][1] - b.pts[0][1];
      });

      for (let k = 0; k < cl.strokes.length; k++) {
        const st = cl.strokes[k];
        if (deferDots && st.stats.isDot) {
          deferredDots.push(st);
        } else if (deferDots && st.stats.isCrossbar) {
          deferredCrossbars.push(st);
        } else {
          mainOrdered.push(st);
        }
      }
    }

    const finalItems = mainOrdered.concat(deferredCrossbars).concat(deferredDots);
    const orderedRaw = finalItems.map(it => {
      const arr = it.pts;
      arr.isDot = !!(it.stats.isDot || it.stats.isCrossbar);
      return arr;
    });

    // 5. Post-orientation continuity chaining: merge strokes whose endpoints are close (< 8px) and aligned (cos > 0.15)
    if (options.chainCursive !== false) {
      return chainHandwritingStrokes(orderedRaw, refHeight);
    }
    return orderedRaw;
  }

  /**
   * Chains adjacent non-dot strokes that share a junction or near-touching endpoint (< 8px)
   * when their direction vectors are aligned (cos > 0.15) or flow naturally across loops/ligatures.
   */
  function chainHandwritingStrokes(strokes, refHeight) {
    if (!Array.isArray(strokes) || strokes.length <= 1) return strokes;
    const hRef = Math.max(24, Number(refHeight) || 180);
    const snapRadius = Math.max(8.0, hRef * 0.055);

    const main = [];
    const dots = [];
    for (let i = 0; i < strokes.length; i++) {
      if (strokes[i].isDot) {
        dots.push(strokes[i]);
      } else {
        main.push(strokes[i].map(p => [p[0], p[1]]));
      }
    }

    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < main.length; i++) {
        const sA = main[i];
        const endA = sA[sA.length - 1];
        const prevA = sA[Math.max(0, sA.length - 4)];
        const txA = endA[0] - prevA[0], tyA = endA[1] - prevA[1];
        const magA = Math.hypot(txA, tyA) || 1;

        let bestJ = -1;
        let reverseB = false;
        let bestScore = Infinity;

        for (let j = i + 1; j < main.length; j++) {
          const sB = main[j];
          const startB = sB[0];
          const endB = sB[sB.length - 1];
          const isClosedB = Math.hypot(startB[0] - endB[0], startB[1] - endB[1]) <= 3.0 && sB.length > 4;

          const dStart = Math.hypot(endA[0] - startB[0], endA[1] - startB[1]);
          const dEnd = isClosedB ? Infinity : Math.hypot(endA[0] - endB[0], endA[1] - endB[1]);

          if (dStart <= snapRadius) {
            const nextB = sB[Math.min(sB.length - 1, 3)];
            const txB = nextB[0] - startB[0], tyB = nextB[1] - startB[1];
            const magB = Math.hypot(txB, tyB) || 1;
            const cos = (txA * txB + tyA * tyB) / (magA * magB);
            const forwardX = endB[0] - startB[0];
            if (cos > 0.15 || (dStart <= 4.5 && (cos > -0.15 || forwardX > hRef * 0.04))) {
              const score = dStart - cos * 4.0;
              if (score < bestScore) {
                bestScore = score;
                bestJ = j;
                reverseB = false;
              }
            }
          }

          if (dEnd <= snapRadius) {
            const prevB = sB[Math.max(0, sB.length - 4)];
            const txB = prevB[0] - endB[0], tyB = prevB[1] - endB[1];
            const magB = Math.hypot(txB, tyB) || 1;
            const cos = (txA * txB + tyA * tyB) / (magA * magB);
            const forwardX = startB[0] - endB[0];
            if (cos > 0.15 && forwardX >= -hRef * 0.02) {
              const score = dEnd - cos * 4.0 + 1.0;
              if (score < bestScore) {
                bestScore = score;
                bestJ = j;
                reverseB = true;
              }
            }
          }
        }

        if (bestJ !== -1) {
          let sB = main[bestJ];
          if (reverseB) sB = sB.slice().reverse();
          const dJoin = Math.hypot(endA[0] - sB[0][0], endA[1] - sB[0][1]);
          const combined = dJoin <= 1.2 ? sA.concat(sB.slice(1)) : sA.concat(sB);
          main[i] = orientStrokeNatural(combined, hRef);
          main.splice(bestJ, 1);
          changed = true;
          break;
        }
      }
    }

    return main.concat(dots);
  }

  // ---------------------------------------------------------------------------
  // 6. Timing Assignment (Proportional Arc-Length + Pen-Lift Pause)
  // ---------------------------------------------------------------------------
  function assignTiming(strokes, total, lift, startAt) {
    const totalDur = Math.max(0.05, Number(total) || 2.5);
    const liftRatio = Math.max(0, Math.min(0.3, Number(lift) || 0));
    const t0 = Number(startAt) || 0;

    if (!Array.isArray(strokes) || strokes.length === 0) return [];

    const len = s => s.reduce((a, p, i) => i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0, 0);
    const lens = strokes.map(s => Math.max(1, len(s)));
    const sum = lens.reduce((a, b) => a + b, 0) || 1;
    const gap = strokes.length > 1 ? (totalDur * liftRatio) / (strokes.length - 1) : 0;
    const activeBudget = strokes.length > 1 ? totalDur * (1 - liftRatio) : totalDur;

    let t = t0;
    return strokes.map((s, i) => {
      const dur = activeBudget * (lens[i] / sum);
      const o = { start: t, end: t + dur, length: lens[i], index: i };
      t += dur + gap;
      return o;
    });
  }

  // ---------------------------------------------------------------------------
  // 7. Connected Mode Helper & Auto Stroke Thickness Calculation
  // ---------------------------------------------------------------------------
  function connectWordStrokes(strokes) {
    if (!Array.isArray(strokes) || strokes.length <= 1) return strokes ? strokes.slice() : [];
    const main = [];
    const dots = [];
    for (let i = 0; i < strokes.length; i++) {
      if (strokes[i].isDot) dots.push(strokes[i]);
      else main.push(strokes[i]);
    }
    if (main.length <= 1) return strokes.slice();

    const joined = main[0].map(p => [p[0], p[1]]);
    for (let i = 1; i < main.length; i++) {
      const prevEnd = joined[joined.length - 1];
      const nextStroke = main[i];
      const nextStart = nextStroke[0];
      const dist = Math.hypot(nextStart[0] - prevEnd[0], nextStart[1] - prevEnd[1]);
      if (dist > 1.5) {
        // Insert intermediate bridge point for smooth Catmull-Rom transition
        joined.push([
          (prevEnd[0] + nextStart[0]) * 0.5,
          (prevEnd[1] + nextStart[1]) * 0.5
        ]);
      }
      for (let k = 0; k < nextStroke.length; k++) {
        joined.push([nextStroke[k][0], nextStroke[k][1]]);
      }
    }
    return [joined].concat(dots);
  }

  function computeAutoStrokeWidth(inkPixels, skeletonPixels, scale, bin, skelBin, w, h) {
    const ink = Math.max(1, Number(inkPixels) || 1);
    const skel = Math.max(1, Number(skeletonPixels) || 1);
    const sc = Number(scale) || 1;
    const avgBased = (ink / skel) * sc * 1.15;

    // For calligraphy / variable-width handwriting fonts (thick downstrokes + thin ligatures),
    // compute 2D chamfer distance transform on binary ink mask and check 90th-percentile radius on skeleton.
    if (bin && skelBin && w > 0 && h > 0 && bin.length === w * h) {
      const INF = 10000;
      const dist = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        dist[i] = bin[i] ? INF : 0;
      }
      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        for (let x = 1; x < w - 1; x++) {
          const idx = row + x;
          if (!bin[idx]) continue;
          let d = dist[idx];
          if (dist[idx - 1] + 1 < d) d = dist[idx - 1] + 1;
          if (dist[idx - w] + 1 < d) d = dist[idx - w] + 1;
          if (dist[idx - w - 1] + 1.414 < d) d = dist[idx - w - 1] + 1.414;
          if (dist[idx - w + 1] + 1.414 < d) d = dist[idx - w + 1] + 1.414;
          dist[idx] = d;
        }
      }
      for (let y = h - 2; y >= 1; y--) {
        const row = y * w;
        for (let x = w - 2; x >= 1; x--) {
          const idx = row + x;
          if (!bin[idx]) continue;
          let d = dist[idx];
          if (dist[idx + 1] + 1 < d) d = dist[idx + 1] + 1;
          if (dist[idx + w] + 1 < d) d = dist[idx + w] + 1;
          if (dist[idx + w + 1] + 1.414 < d) d = dist[idx + w + 1] + 1.414;
          if (dist[idx + w - 1] + 1.414 < d) d = dist[idx + w - 1] + 1.414;
          dist[idx] = d;
        }
      }

      const radii = [];
      for (let i = 0; i < w * h; i++) {
        if (skelBin[i] && dist[i] < INF) {
          radii.push(dist[i]);
        }
      }
      if (radii.length > 0) {
        radii.sort((a, b) => a - b);
        const p90 = radii[Math.min(radii.length - 1, Math.floor(radii.length * 0.90))];
        const dtBased = (p90 * 2.0) * sc * 1.18;
        return Math.max(avgBased, dtBased);
      }
    }

    return avgBased;
  }

  // ---------------------------------------------------------------------------
  // 8. AE Vector Contour Rasterizer + Coordinate Calibration (Phase 2 & 4)
  // ---------------------------------------------------------------------------
  function rasterizeContours(contours, aeBBox, targetHeight, opts) {
    const options = opts || {};
    if (!Array.isArray(contours) || contours.length === 0 || !aeBBox || aeBBox.width <= 0 || aeBBox.height <= 0) {
      return null;
    }
    const refH = Math.max(120, Math.min(420, Number(targetHeight) || 340));
    const scale = refH / Math.max(1, aeBBox.height);
    const pad = 32;
    const w = Math.max(64, Math.min(4096, Math.ceil(aeBBox.width * scale) + pad * 2));
    const h = Math.max(64, Math.min(2048, Math.ceil(aeBBox.height * scale) + pad * 2));

    const makeCanvas = options.createCanvas || (() => document.createElement('canvas'));
    const c = makeCanvas();
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';

    ctx.beginPath();
    for (let i = 0; i < contours.length; i++) {
      const cnt = contours[i];
      const v = cnt && cnt.vertices;
      const tin = (cnt && cnt.inTangents) || [];
      const tout = (cnt && cnt.outTangents) || [];
      if (!Array.isArray(v) || v.length < 2) continue;

      const ox = (x) => pad + (x - aeBBox.left) * scale;
      const oy = (y) => pad + (y - aeBBox.top) * scale;

      ctx.moveTo(ox(v[0][0]), oy(v[0][1]));
      for (let j = 0; j < v.length - 1; j++) {
        const p0 = v[j], p1 = v[j + 1];
        const t0 = tout[j] || [0, 0];
        const t1 = tin[j + 1] || [0, 0];
        ctx.bezierCurveTo(
          ox(p0[0] + t0[0]), oy(p0[1] + t0[1]),
          ox(p1[0] + t1[0]), oy(p1[1] + t1[1]),
          ox(p1[0]), oy(p1[1])
        );
      }
      if (cnt.closed && v.length > 2) {
        const pLast = v[v.length - 1], pFirst = v[0];
        const tLast = tout[v.length - 1] || [0, 0];
        const tFirst = tin[0] || [0, 0];
        ctx.bezierCurveTo(
          ox(pLast[0] + tLast[0]), oy(pLast[1] + tLast[1]),
          ox(pFirst[0] + tFirst[0]), oy(pFirst[1] + tFirst[1]),
          ox(pFirst[0]), oy(pFirst[1])
        );
        ctx.closePath();
      }
    }
    ctx.fill('evenodd');

    const imgData = ctx.getImageData(0, 0, w, h).data;
    const bin = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      bin[i] = imgData[i * 4 + 3] > 128 ? 1 : 0;
    }
    const bbox = computeBinaryBBox(bin, w, h);
    return {
      bin,
      w,
      h,
      fontSize: refH,
      inkPixels: bbox.inkPixels,
      bbox,
      empty: bbox.empty
    };
  }

  function calibratePlanToAEBBox(plan, aeBBox) {
    if (!plan || !plan.ok || !plan.bbox || plan.bbox.empty || !aeBBox || !(aeBBox.width > 0) || !(aeBBox.height > 0)) {
      return plan ? plan.strokes : [];
    }
    const cb = plan.bbox;
    const sx = aeBBox.width / Math.max(1, cb.width);
    const sy = aeBBox.height / Math.max(1, cb.height);

    return plan.strokes.map(st => {
      const vertices = st.vertices.map(pt => [
        Number((aeBBox.left + (pt[0] - cb.minX) * sx).toFixed(2)),
        Number((aeBBox.top + (pt[1] - cb.minY) * sy).toFixed(2))
      ]);
      const inTangents = st.inTangents.map(t => [
        Number((t[0] * sx).toFixed(2)),
        Number((t[1] * sy).toFixed(2))
      ]);
      const outTangents = st.outTangents.map(t => [
        Number((t[0] * sx).toFixed(2)),
        Number((t[1] * sy).toFixed(2))
      ]);
      return {
        vertices,
        inTangents,
        outTangents,
        closed: !!st.closed,
        start: Number(st.start.toFixed(4)),
        end: Number(st.end.toFixed(4)),
        isDot: !!st.isDot
      };
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Complete High-Level Pipeline (Per-Word / Multi-Line Safe + AE Contours)
  // ---------------------------------------------------------------------------
  function extractSegmentStrokes(rast, fontSize, deferDots, connected, strokeOrder) {
    const thinned = thin(rast.bin, rast.w, rast.h);
    let skeletonPixels = 0;
    for (let i = 0; i < thinned.length; i++) {
      if (thinned[i]) skeletonPixels++;
    }
    cleanupCorners(thinned, rast.w, rast.h);

    const rawPolylines = traceSkeleton(thinned, rast.w, rast.h);
    const prunedRaw = pruneSpurs(rawPolylines, fontSize, rast.bbox);
    const prunedPolylines = (prunedRaw && prunedRaw.length > 0) ? prunedRaw : rawPolylines;

    let orderedPolylines = orderAndOrientStrokes(prunedPolylines, {
      fontSize,
      bbox: rast.bbox,
      deferDots,
      chainCursive: true
    });
    if ((!orderedPolylines || orderedPolylines.length === 0) && prunedPolylines.length > 0) {
      orderedPolylines = prunedPolylines.slice();
    }

    if (connected && orderedPolylines.length > 1) {
      orderedPolylines = connectWordStrokes(orderedPolylines);
    }

    const autoW = computeAutoStrokeWidth(rast.inkPixels, skeletonPixels, 1, rast.bin, thinned, rast.w, rast.h);
    return {
      thinned,
      skeletonPixels,
      rawPolylines,
      prunedPolylines,
      orderedPolylines,
      autoW
    };
  }

  function buildHandwritingPlan(options) {
    const opts = options || {};
    const rawText = String(opts.text == null ? '' : opts.text);
    const family = opts.family || 'SegoeScript';
    const fontSize = Math.max(100, Math.min(400, Number(opts.fontSize) || 340));
    const rdpEps = typeof opts.smoothing === 'number' ? Math.max(0.4, opts.smoothing) : 2.2;
    const totalDuration = Math.max(0.1, Number(opts.duration) || 2.5);
    const penLift = Math.max(0, Math.min(0.3, Number(opts.penLift != null ? opts.penLift : 0.12)));
    const startAt = Number(opts.startAt) || 0;
    const connected = !!opts.connected;
    const deferDots = opts.deferDots !== false;
    const strokeOrder = opts.strokeOrder === 'word' ? 'word' : 'ltr';
    const scale = Number(opts.scale) || 1;

    const fontInfo = resolveFontFamily(family);
    if (!rawText || !rawText.trim()) {
      return {
        ok: false,
        empty: true,
        warning: 'Teks kosong atau hanya berisi spasi.',
        fontInfo,
        strokes: [],
        beziers: [],
        timings: [],
        inkPixels: 0,
        skeletonPixels: 0,
        autoStrokeWidth: 12,
        bbox: { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0, empty: true }
      };
    }

    // Path A: Direct AE Vector Contours (100% font fidelity for Adobe Fonts / Custom Fonts)
    if (Array.isArray(opts.aeContours) && opts.aeContours.length > 0 && opts.aeBBox && opts.aeBBox.width > 0) {
      const cRast = rasterizeContours(opts.aeContours, opts.aeBBox, fontSize, { createCanvas: opts.createCanvas });
      if (cRast && !cRast.empty && cRast.inkPixels > 0) {
        const seg = extractSegmentStrokes(cRast, fontSize, deferDots, connected, strokeOrder);
        const simplifiedStrokes = [];
        const beziers = [];
        for (let i = 0; i < seg.orderedPolylines.length; i++) {
          const simp = rdp(seg.orderedPolylines[i], rdpEps);
          if (simp.length >= 2) {
            simp.isDot = !!seg.orderedPolylines[i].isDot;
            simplifiedStrokes.push(simp);
            beziers.push(toBezier(simp));
          }
        }
        const timings = assignTiming(simplifiedStrokes, totalDuration, penLift, startAt);
        const autoStrokeWidth = seg.autoW * scale;
        const strokesOut = beziers.map((bz, idx) => ({
          vertices: bz.vertices,
          inTangents: bz.inTangents,
          outTangents: bz.outTangents,
          closed: bz.closed,
          start: timings[idx] ? timings[idx].start : startAt,
          end: timings[idx] ? timings[idx].end : startAt + totalDuration,
          length: timings[idx] ? timings[idx].length : 0,
          isDot: !!simplifiedStrokes[idx].isDot,
          polyline: simplifiedStrokes[idx]
        }));
        if (strokesOut.length > 0) {
          return {
            ok: true,
            empty: false,
            warning: null,
            fontInfo,
            w: cRast.w,
            h: cRast.h,
            fontSize,
            bin: opts.keepBuffers ? cRast.bin : null,
            skeletonBin: opts.keepBuffers ? seg.thinned : null,
            rawPolylines: seg.rawPolylines,
            prunedPolylines: seg.prunedPolylines,
            simplifiedStrokes,
            beziers,
            timings,
            strokes: strokesOut,
            inkPixels: cRast.inkPixels,
            skeletonPixels: seg.skeletonPixels,
            autoStrokeWidth,
            bbox: cRast.bbox
          };
        }
      }
    }

    // Path B: Multi-line & Per-Word Canvas Rasterization
    const lines = rawText.split(/\r\n|\r|\n/).filter(l => l.trim().length > 0);
    if (lines.length > 1 || strokeOrder === 'word') {
      const lineSpacing = Math.round(fontSize * 1.28);
      const wordGap = Math.round(fontSize * 0.30);
      let allOrderedPolylines = [];
      let totalInk = 0;
      let totalSkel = 0;
      let maxAutoW = 0;
      let globalMinX = Infinity, globalMinY = Infinity, globalMaxX = -Infinity, globalMaxY = -Infinity;
      let rawTraceList = [];
      let prunedTraceList = [];
      let firstRastInfo = fontInfo;

      for (let li = 0; li < lines.length; li++) {
        const lineText = lines[li].trim();
        const words = strokeOrder === 'word'
          ? lineText.split(/\s+/).filter(Boolean)
          : [lineText];
        let cursorX = 30;
        const offsetY = li * lineSpacing;
        let lineDots = [];

        for (let wi = 0; wi < words.length; wi++) {
          const wText = words[wi];
          const wRast = rasterize(wText, family, fontSize, {
            createCanvas: opts.createCanvas,
            fontWeight: opts.fontWeight,
            fontStyle: opts.fontStyle
          });
          if (wRast.fontInfo && wRast.fontInfo.warning) firstRastInfo = wRast.fontInfo;
          if (wRast.empty || wRast.inkPixels === 0) continue;

          const seg = extractSegmentStrokes(wRast, fontSize, deferDots, connected, strokeOrder);
          totalInk += wRast.inkPixels;
          totalSkel += seg.skeletonPixels;
          if (seg.autoW > maxAutoW) maxAutoW = seg.autoW;

          const shiftX = cursorX - wRast.bbox.minX;
          const shiftY = offsetY;

          rawTraceList = rawTraceList.concat(seg.rawPolylines);
          prunedTraceList = prunedTraceList.concat(seg.prunedPolylines);

          for (let si = 0; si < seg.orderedPolylines.length; si++) {
            const poly = seg.orderedPolylines[si];
            const shifted = poly.map(p => {
              const nx = p[0] + shiftX;
              const ny = p[1] + shiftY;
              if (nx < globalMinX) globalMinX = nx;
              if (nx > globalMaxX) globalMaxX = nx;
              if (ny < globalMinY) globalMinY = ny;
              if (ny > globalMaxY) globalMaxY = ny;
              return [nx, ny];
            });
            shifted.isDot = !!poly.isDot;
            if (strokeOrder === 'ltr' && deferDots && shifted.isDot) {
              lineDots.push(shifted);
            } else {
              allOrderedPolylines.push(shifted);
            }
          }

          cursorX += wRast.bbox.width + wordGap;
        }

        if (lineDots.length > 0) {
          allOrderedPolylines = allOrderedPolylines.concat(lineDots);
        }
      }

      if (allOrderedPolylines.length > 0) {
        const simplifiedStrokes = [];
        const beziers = [];
        for (let i = 0; i < allOrderedPolylines.length; i++) {
          const simp = rdp(allOrderedPolylines[i], rdpEps);
          if (simp.length >= 2) {
            simp.isDot = !!allOrderedPolylines[i].isDot;
            simplifiedStrokes.push(simp);
            beziers.push(toBezier(simp));
          }
        }
        const timings = assignTiming(simplifiedStrokes, totalDuration, penLift, startAt);
        const autoStrokeWidth = (maxAutoW || computeAutoStrokeWidth(totalInk, totalSkel, 1)) * scale;
        const bbox = {
          minX: Math.floor(globalMinX),
          minY: Math.floor(globalMinY),
          maxX: Math.ceil(globalMaxX),
          maxY: Math.ceil(globalMaxY),
          width: Math.max(1, Math.ceil(globalMaxX) - Math.floor(globalMinX) + 1),
          height: Math.max(1, Math.ceil(globalMaxY) - Math.floor(globalMinY) + 1),
          inkPixels: totalInk,
          empty: false
        };
        const strokesOut = beziers.map((bz, idx) => ({
          vertices: bz.vertices,
          inTangents: bz.inTangents,
          outTangents: bz.outTangents,
          closed: bz.closed,
          start: timings[idx] ? timings[idx].start : startAt,
          end: timings[idx] ? timings[idx].end : startAt + totalDuration,
          length: timings[idx] ? timings[idx].length : 0,
          isDot: !!simplifiedStrokes[idx].isDot,
          polyline: simplifiedStrokes[idx]
        }));
        return {
          ok: strokesOut.length > 0,
          empty: strokesOut.length === 0,
          warning: firstRastInfo.warning || null,
          fontInfo: firstRastInfo,
          w: bbox.maxX + 40,
          h: bbox.maxY + 40,
          fontSize,
          bin: null,
          skeletonBin: null,
          rawPolylines: rawTraceList,
          prunedPolylines: prunedTraceList,
          simplifiedStrokes,
          beziers,
          timings,
          strokes: strokesOut,
          inkPixels: totalInk,
          skeletonPixels: totalSkel,
          autoStrokeWidth,
          bbox
        };
      }
    }

    // Standard Single-Line Rasterization
    const rast = rasterize(rawText, family, fontSize, {
      createCanvas: opts.createCanvas,
      fontWeight: opts.fontWeight,
      fontStyle: opts.fontStyle
    });

    if (rast.empty || rast.inkPixels === 0) {
      return {
        ok: false,
        empty: true,
        warning: 'Karakter tidak menghasilkan piksel tinta (skeleton kosong).',
        fontInfo: rast.fontInfo,
        strokes: [],
        beziers: [],
        timings: [],
        inkPixels: 0,
        skeletonPixels: 0,
        autoStrokeWidth: 12,
        bbox: rast.bbox
      };
    }

    const seg = extractSegmentStrokes(rast, fontSize, deferDots, connected, strokeOrder);
    const simplifiedStrokes = [];
    const beziers = [];
    for (let i = 0; i < seg.orderedPolylines.length; i++) {
      const simp = rdp(seg.orderedPolylines[i], rdpEps);
      if (simp.length >= 2) {
        simp.isDot = !!seg.orderedPolylines[i].isDot;
        simplifiedStrokes.push(simp);
        beziers.push(toBezier(simp));
      }
    }
    if (simplifiedStrokes.length === 0 && seg.rawPolylines && seg.rawPolylines.length > 0) {
      for (let i = 0; i < seg.rawPolylines.length; i++) {
        const simp = rdp(seg.rawPolylines[i], 0.5);
        if (simp.length >= 2) {
          simplifiedStrokes.push(simp);
          beziers.push(toBezier(simp));
        }
      }
    }
    if (simplifiedStrokes.length === 0 && rast.bbox && !rast.bbox.empty) {
      const midY = Math.round((rast.bbox.minY + rast.bbox.maxY) * 0.5);
      const fallbackPoly = [
        [rast.bbox.minX, midY],
        [Math.round((rast.bbox.minX + rast.bbox.maxX) * 0.5), midY],
        [rast.bbox.maxX, midY]
      ];
      simplifiedStrokes.push(fallbackPoly);
      beziers.push(toBezier(fallbackPoly));
    }

    const timings = assignTiming(simplifiedStrokes, totalDuration, penLift, startAt);
    const autoStrokeWidth = seg.autoW * scale;

    const strokesOut = beziers.map((bz, idx) => ({
      vertices: bz.vertices,
      inTangents: bz.inTangents,
      outTangents: bz.outTangents,
      closed: bz.closed,
      start: timings[idx] ? timings[idx].start : startAt,
      end: timings[idx] ? timings[idx].end : startAt + totalDuration,
      length: timings[idx] ? timings[idx].length : 0,
      isDot: !!simplifiedStrokes[idx].isDot,
      polyline: simplifiedStrokes[idx]
    }));

    return {
      ok: strokesOut.length > 0,
      empty: strokesOut.length === 0,
      warning: strokesOut.length === 0
        ? 'Skeleton kosong setelah ekstraksi.'
        : (rast.fontInfo.warning || null),
      fontInfo: rast.fontInfo,
      w: rast.w,
      h: rast.h,
      fontSize,
      bin: opts.keepBuffers ? rast.bin : null,
      skeletonBin: opts.keepBuffers ? seg.thinned : null,
      rawPolylines: seg.rawPolylines,
      prunedPolylines: seg.prunedPolylines,
      simplifiedStrokes,
      beziers,
      timings,
      strokes: strokesOut,
      inkPixels: rast.inkPixels,
      skeletonPixels: seg.skeletonPixels,
      autoStrokeWidth,
      bbox: rast.bbox
    };
  }

  function buildHandwritingPlanAsync(options) {
    return new Promise((resolve) => {
      const run = () => {
        try {
          resolve(buildHandwritingPlan(options));
        } catch (err) {
          resolve({
            ok: false,
            empty: true,
            warning: String(err && err.message ? err.message : err),
            strokes: [],
            beziers: [],
            timings: [],
            inkPixels: 0,
            skeletonPixels: 0,
            autoStrokeWidth: 12,
            bbox: { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0, empty: true }
          });
        }
      };
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => setTimeout(run, 0));
      } else {
        setTimeout(run, 0);
      }
    });
  }

  return {
    resolveFontFamily,
    checkFontAvailable,
    rasterize,
    rasterizeContours,
    thin,
    cleanupCorners,
    traceSkeleton,
    pruneSpurs,
    perpDist,
    rdp,
    toBezier,
    orderAndOrientStrokes,
    chainHandwritingStrokes,
    connectWordStrokes,
    assignTiming,
    computeAutoStrokeWidth,
    calibratePlanToAEBBox,
    buildHandwritingPlan,
    buildHandwritingPlanAsync
  };
});
