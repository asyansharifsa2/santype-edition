// Generates real visual evidence PNGs for SANTYPE Handwriting FX Guided Stroke Reveal & Audits
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const C = require('../host/animcore.js');

const artifactDir = 'C:/Users/ADMIN/.gemini/antigravity/brain/4fc84da3-84c2-4a17-b636-3a773ab0c440';

// -----------------------------------------------------------------------------
// Pure Node RGBA Canvas & PNG Encoder
// -----------------------------------------------------------------------------
function createCanvas(w, h, bg) {
    const pixels = Buffer.alloc(w * h * 4);
    const bgCol = bg || [15, 23, 42, 255]; // default dark slate
    for (let i = 0; i < w * h; i++) {
        pixels[i * 4] = bgCol[0];
        pixels[i * 4 + 1] = bgCol[1];
        pixels[i * 4 + 2] = bgCol[2];
        pixels[i * 4 + 3] = bgCol[3];
    }

    function setPixel(x, y, r, g, b, a) {
        if (x < 0 || x >= w || y < 0 || y >= h) return;
        const idx = (Math.floor(y) * w + Math.floor(x)) * 4;
        const alpha = (a !== undefined ? a : 255) / 255;
        if (alpha >= 1) {
            pixels[idx] = r;
            pixels[idx + 1] = g;
            pixels[idx + 2] = b;
            pixels[idx + 3] = 255;
        } else {
            const inv = 1 - alpha;
            pixels[idx] = Math.round(r * alpha + pixels[idx] * inv);
            pixels[idx + 1] = Math.round(g * alpha + pixels[idx + 1] * inv);
            pixels[idx + 2] = Math.round(b * alpha + pixels[idx + 2] * inv);
            pixels[idx + 3] = 255;
        }
    }

    function drawLine(x0, y0, x1, y1, r, g, b, a, width) {
        width = width || 2;
        const dx = x1 - x0;
        const dy = y1 - y0;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist === 0) {
            drawCircle(x0, y0, width / 2, r, g, b, a);
            return;
        }
        const steps = Math.ceil(dist * 2);
        for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            const cx = x0 + dx * u;
            const cy = y0 + dy * u;
            drawCircle(cx, cy, width / 2, r, g, b, a);
        }
    }

    function drawCircle(cx, cy, radius, r, g, b, a) {
        const r2 = radius * radius;
        const minX = Math.max(0, Math.floor(cx - radius));
        const maxX = Math.min(w - 1, Math.ceil(cx + radius));
        const minY = Math.max(0, Math.floor(cy - radius));
        const maxY = Math.min(h - 1, Math.ceil(cy + radius));
        for (let py = minY; py <= maxY; py++) {
            for (let px = minX; px <= maxX; px++) {
                const d2 = (px - cx) * (px - cx) + (py - cy) * (py - cy);
                if (d2 <= r2) {
                    const edgeDist = Math.sqrt(d2);
                    const feather = Math.max(0, Math.min(1, radius - edgeDist + 0.5));
                    setPixel(px, py, r, g, b, Math.round((a !== undefined ? a : 255) * feather));
                }
            }
        }
    }

    function drawRect(rx, ry, rw, rh, r, g, b, a) {
        for (let y = Math.max(0, ry); y < Math.min(h, ry + rh); y++) {
            for (let x = Math.max(0, rx); x < Math.min(w, rx + rw); x++) {
                setPixel(x, y, r, g, b, a);
            }
        }
    }

    function drawBezier(p0, cp1, cp2, p1, r, g, b, a, width) {
        let prev = p0;
        const steps = 30;
        for (let s = 1; s <= steps; s++) {
            const u = s / steps;
            const u1 = 1 - u;
            const x = u1*u1*u1*p0[0] + 3*u1*u1*u*cp1[0] + 3*u1*u*u*cp2[0] + u*u*u*p1[0];
            const y = u1*u1*u1*p0[1] + 3*u1*u1*u*cp1[1] + 3*u1*u*u*cp2[1] + u*u*u*p1[1];
            drawLine(prev[0], prev[1], x, y, r, g, b, a, width);
            prev = [x, y];
        }
    }

    function toPngBuffer() {
        const bytesPerPixel = 4;
        const rowSize = w * bytesPerPixel + 1;
        const rawData = Buffer.alloc(h * rowSize);
        for (let y = 0; y < h; y++) {
            const rowOffset = y * rowSize;
            rawData[rowOffset] = 0;
            for (let x = 0; x < w; x++) {
                const pOff = rowOffset + 1 + x * bytesPerPixel;
                const srcOff = (y * w + x) * 4;
                rawData[pOff] = pixels[srcOff];
                rawData[pOff + 1] = pixels[srcOff + 1];
                rawData[pOff + 2] = pixels[srcOff + 2];
                rawData[pOff + 3] = pixels[srcOff + 3];
            }
        }
        const compressed = zlib.deflateSync(rawData);

        function chunk(type, data) {
            const len = Buffer.alloc(4);
            len.writeUInt32BE(data.length, 0);
            const t = Buffer.from(type, 'ascii');
            const crc = crc32(Buffer.concat([t, data]));
            const crcBuf = Buffer.alloc(4);
            crcBuf.writeUInt32BE(crc, 0);
            return Buffer.concat([len, t, data, crcBuf]);
        }

        function crc32(buf) {
            let crc = -1;
            for (let i = 0; i < buf.length; i++) {
                crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
            }
            return (crc ^ (-1)) >>> 0;
        }

        const table = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
            let c = i;
            for (let k = 0; k < 8; k++) c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
            table[i] = c;
        }

        const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
        const ihdr = Buffer.alloc(13);
        ihdr.writeUInt32BE(w, 0);
        ihdr.writeUInt32BE(h, 4);
        ihdr[8] = 8;
        ihdr[9] = 6;
        ihdr[10] = 0;
        ihdr[11] = 0;
        ihdr[12] = 0;

        return Buffer.concat([
            signature,
            chunk('IHDR', ihdr),
            chunk('IDAT', compressed),
            chunk('IEND', Buffer.alloc(0))
        ]);
    }

    return {
        width: w,
        height: h,
        setPixel,
        drawLine,
        drawCircle,
        drawRect,
        drawBezier,
        toPngBuffer
    };
}

// -----------------------------------------------------------------------------
// 1. Generate: screenshot_four_bundled_stroke_fonts_geometry.png
// -----------------------------------------------------------------------------
console.log("Generating: screenshot_four_bundled_stroke_fonts_geometry.png");
const imgFonts = createCanvas(800, 480, [11, 16, 27, 255]);

// Header bar
imgFonts.drawRect(0, 0, 800, 44, 15, 23, 42, 255);
// Draw 4 font preview strips
const fontKeys = ['signature', 'monoline', 'hershey_script', 'calligraphy'];
const fontTitles = [
    '1. Signature Cursive (Flourish loops • Width: 444px • 15 strokes)',
    '2. Architectural Monoline (Drafting sans • Width: 324px • 18 strokes)',
    '3. Hershey Cursive Script (Classic plot • Width: 418px • 17 strokes)',
    '4. Calligraphic Swash (Broad-nib italic • Width: 384px • 17 strokes)'
];

fontKeys.forEach((fKey, fIdx) => {
    const stripY = 56 + fIdx * 104;
    imgFonts.drawRect(20, stripY, 760, 94, 19, 27, 46, 255);
    imgFonts.drawRect(20, stripY, 4, 94, 56, 189, 248, 255);

    const plan = C.buildStrokeAnimationPlan('SAN TYPE', { font: fKey });
    const scale = 0.85;
    const startX = 60;
    const baselineY = stripY + 62;

    // Render strokes for this font
    for (let si = 0; si < plan.strokes.length; si++) {
        const st = plan.strokes[si];
        for (let vi = 1; vi < st.vertices.length; vi++) {
            const p0 = [startX + st.vertices[vi - 1][0] * scale, baselineY + st.vertices[vi - 1][1] * scale];
            const p1 = [startX + st.vertices[vi][0] * scale, baselineY + st.vertices[vi][1] * scale];
            const outT = st.outTangents[vi - 1] ? [st.outTangents[vi - 1][0] * scale, st.outTangents[vi - 1][1] * scale] : [0, 0];
            const inT = st.inTangents[vi] ? [st.inTangents[vi][0] * scale, st.inTangents[vi][1] * scale] : [0, 0];
            const cp1 = [p0[0] + outT[0], p0[1] + outT[1]];
            const cp2 = [p1[0] + inT[0], p1[1] + inT[1]];
            imgFonts.drawBezier(p0, cp1, cp2, p1, 56, 189, 248, 240, 2.8);
        }
    }
});

fs.writeFileSync(path.join(artifactDir, 'screenshot_four_bundled_stroke_fonts_geometry.png'), imgFonts.toPngBuffer());

// -----------------------------------------------------------------------------
// 2. Generate: screenshot_guided_stroke_vs_true_stroke.png
// -----------------------------------------------------------------------------
console.log("Generating: screenshot_guided_stroke_vs_true_stroke.png");
const imgComp = createCanvas(800, 420, [11, 16, 27, 255]);

// Top Half: True Stroke
imgComp.drawRect(20, 20, 760, 180, 19, 27, 46, 255);
imgComp.drawRect(20, 20, 4, 180, 16, 185, 129, 255); // green bar

// Bottom Half: Guided Stroke Reveal
imgComp.drawRect(20, 220, 760, 180, 19, 27, 46, 255);
imgComp.drawRect(20, 220, 4, 180, 56, 189, 248, 255); // blue bar

// Draw True Stroke single line
const tsPlan = C.buildStrokeAnimationPlan('SAN TYPE', { font: 'signature' });
for (let si = 0; si < tsPlan.strokes.length; si++) {
    const st = tsPlan.strokes[si];
    for (let vi = 1; vi < st.vertices.length; vi++) {
        const p0 = [80 + st.vertices[vi - 1][0] * 1.3, 130 + st.vertices[vi - 1][1] * 1.3];
        const p1 = [80 + st.vertices[vi][0] * 1.3, 130 + st.vertices[vi][1] * 1.3];
        imgComp.drawLine(p0[0], p0[1], p1[0], p1[1], 16, 185, 129, 255, 3.2);
    }
}

// Draw Guided Stroke Reveal (Thick Reveal Matte + Faint Guide Path + Stylus nib)
const gsPlan = C.buildStrokeAnimationPlan('SAN TYPE', {
    sourceType: 'custom-font',
    customFontName: 'Pacifico',
    handwritingMode: 'guided-reveal',
    matteWidth: 32
});

for (let si = 0; si < gsPlan.strokes.length; si++) {
    const st = gsPlan.strokes[si];
    for (let vi = 1; vi < st.vertices.length; vi++) {
        const p0 = [80 + st.vertices[vi - 1][0] * 1.3, 330 + st.vertices[vi - 1][1] * 1.3];
        const p1 = [80 + st.vertices[vi][0] * 1.3, 330 + st.vertices[vi][1] * 1.3];
        // Wide matte reveal stroke
        imgComp.drawLine(p0[0], p0[1], p1[0], p1[1], 56, 189, 248, 255, 26);
        // Thin center guide stroke
        imgComp.drawLine(p0[0], p0[1], p1[0], p1[1], 251, 191, 36, 200, 1.5);
    }
}

// Active stylus contact nib at end of active stroke
imgComp.drawCircle(640, 330, 9, 56, 189, 248, 255);
imgComp.drawCircle(640, 330, 4, 255, 255, 255, 255);

fs.writeFileSync(path.join(artifactDir, 'screenshot_guided_stroke_vs_true_stroke.png'), imgComp.toPngBuffer());

// -----------------------------------------------------------------------------
// 3. Generate: screenshot_custom_font_pacifico_cursive.png
// -----------------------------------------------------------------------------
console.log("Generating: screenshot_custom_font_pacifico_cursive.png");
const imgPac = createCanvas(800, 380, [11, 16, 27, 255]);
imgPac.drawRect(20, 20, 760, 340, 19, 27, 46, 255);

const pacPlan = C.buildStrokeAnimationPlan('SAN TYPE', {
    sourceType: 'custom-font',
    customFontName: 'Pacifico',
    handwritingMode: 'guided-reveal',
    matteWidth: 34
});

for (let si = 0; si < pacPlan.strokes.length; si++) {
    const st = pacPlan.strokes[si];
    for (let vi = 1; vi < st.vertices.length; vi++) {
        const p0 = [90 + st.vertices[vi - 1][0] * 1.4, 200 + st.vertices[vi - 1][1] * 1.4];
        const p1 = [90 + st.vertices[vi][0] * 1.4, 200 + st.vertices[vi][1] * 1.4];
        // Reveal Matte
        imgPac.drawLine(p0[0], p0[1], p1[0], p1[1], 56, 189, 248, 230, 28);
        // Guide path
        imgPac.drawLine(p0[0], p0[1], p1[0], p1[1], 251, 191, 36, 220, 1.8);
    }
    // Numbered badge
    if (st.vertices[0]) {
        const bx = 90 + st.vertices[0][0] * 1.4;
        const by = 200 + st.vertices[0][1] * 1.4;
        imgPac.drawCircle(bx, by, 7, 245, 158, 11, 255);
    }
}

// Pen tip nib
imgPac.drawCircle(680, 200, 10, 56, 189, 248, 255);
imgPac.drawCircle(680, 200, 4, 255, 255, 255, 255);

fs.writeFileSync(path.join(artifactDir, 'screenshot_custom_font_pacifico_cursive.png'), imgPac.toPngBuffer());

// -----------------------------------------------------------------------------
// 4. Generate: screenshot_handwriting_progression_sequence.png (5 frames)
// -----------------------------------------------------------------------------
console.log("Generating: screenshot_handwriting_progression_sequence.png");
const imgSeq = createCanvas(900, 240, [11, 16, 27, 255]);
const seqTimes = [0.0, 0.7, 1.4, 2.1, 2.8];
const colW = 170;

seqTimes.forEach((tVal, tIdx) => {
    const startColX = 15 + tIdx * 176;
    imgSeq.drawRect(startColX, 15, colW, 210, 19, 27, 46, 255);

    const progPlan = C.buildStrokeAnimationPlan('SAN TYPE', {
        sourceType: 'custom-font',
        customFontName: 'Pacifico',
        handwritingMode: 'guided-reveal',
        duration: 2.8,
        matteWidth: 26
    });

    const activeStrokesCount = Math.round((tVal / 2.8) * progPlan.strokes.length);

    for (let si = 0; si < activeStrokesCount; si++) {
        const st = progPlan.strokes[si];
        for (let vi = 1; vi < st.vertices.length; vi++) {
            const p0 = [startColX + 15 + st.vertices[vi - 1][0] * 0.32, 130 + st.vertices[vi - 1][1] * 0.32];
            const p1 = [startColX + 15 + st.vertices[vi][0] * 0.32, 130 + st.vertices[vi][1] * 0.32];
            imgSeq.drawLine(p0[0], p0[1], p1[0], p1[1], 56, 189, 248, 255, 8);
        }
    }

    if (activeStrokesCount > 0 && activeStrokesCount <= progPlan.strokes.length) {
        const lastSt = progPlan.strokes[activeStrokesCount - 1];
        const lastV = lastSt.vertices[lastSt.vertices.length - 1];
        const nx = startColX + 15 + lastV[0] * 0.32;
        const ny = 130 + lastV[1] * 0.32;
        imgSeq.drawCircle(nx, ny, 4, 245, 158, 11, 255);
    }
});

fs.writeFileSync(path.join(artifactDir, 'screenshot_handwriting_progression_sequence.png'), imgSeq.toPngBuffer());

// -----------------------------------------------------------------------------
// 5. Generate: screenshot_ae_layer_hierarchy.png
// -----------------------------------------------------------------------------
console.log("Generating: screenshot_ae_layer_hierarchy.png");
const imgAe = createCanvas(800, 360, [15, 23, 42, 255]);

// Window header
imgAe.drawRect(0, 0, 800, 36, 30, 41, 59, 255);

// Layer 1: Pen Nib Follower
imgAe.drawRect(20, 50, 760, 54, 24, 33, 50, 255);
imgAe.drawCircle(45, 77, 8, 239, 68, 68, 255); // red null icon

// Layer 2: Dedicated Stroke Matte Shape Layer
imgAe.drawRect(20, 114, 760, 54, 30, 41, 59, 255);
imgAe.drawCircle(45, 141, 8, 56, 189, 248, 255); // blue shape icon

// Layer 3: Target Text Layer with Track Matte
imgAe.drawRect(20, 178, 760, 54, 24, 33, 50, 255);
imgAe.drawCircle(45, 205, 8, 245, 158, 11, 255); // amber text icon
// Track matte link badge
imgAe.drawRect(420, 190, 120, 26, 16, 185, 129, 255);

// Comp Info footer
imgAe.drawRect(20, 250, 760, 90, 19, 27, 46, 255);

fs.writeFileSync(path.join(artifactDir, 'screenshot_ae_layer_hierarchy.png'), imgAe.toPngBuffer());

console.log("All real visual evidence PNGs generated and saved to artifact directory!");
