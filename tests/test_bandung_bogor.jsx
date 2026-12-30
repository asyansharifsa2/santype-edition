/*
  tests/test_bandung_bogor.jsx
  Pengujian menyeluruh host.jsx di After Effects tanpa membuka UI:
  1. Membuat komposisi uji "TA_Uji_Bandung_Bogor" (1920x1080, 30 fps, durasi 8 detik)
  2. Membuat text layer "Bandung and Bogor"
  3. Memanggil applyAnimation dengan 2 aturan wajib:
     - Aturan 1: Kata 1 ("Bandung") masuk dari Kiri + Bawah (delay 0, durasi 0.6)
     - Aturan 2: Kata 3 ("Bogor") masuk dari Kanan (delay 0.25, durasi 0.65, bounce 35)
  4. Memanggil applyAnimation Outro, applyOutline, dan makeBox (mode selebar komposisi + animasi fade/slide)
  5. Memverifikasi bahwa Text Animator dan layer Box terbentuk tanpa expressionError.

  Cara jalankan: After Effects > File > Scripts > Run Script File... -> pilih file ini.
*/
#include "../host/host.jsx"

(function () {
    var log = [];
    var failed = 0;

    function check(label, cond, detail) {
        if (!cond) { failed++; }
        log.push((cond ? "PASS  " : "FAIL  ") + label + (detail ? " -> " + detail : ""));
    }

    var comp = app.project.items.addComp("TA_Uji_Bandung_Bogor", 1920, 1080, 1, 8, 30);
    comp.openInViewer();

    var tl = comp.layers.addText("Bandung and Bogor");
    var docProp = tl.property("ADBE Text Properties").property("ADBE Text Document");
    var doc = docProp.value;
    doc.fontSize = 84;
    doc.applyFill = true;
    doc.fillColor = [1, 1, 1];
    doc.justification = ParagraphJustification.CENTER_JUSTIFY;
    docProp.setValue(doc);
    tl.property("ADBE Transform Group").property("ADBE Position").setValue([960, 540]);
    tl.selected = true;

    // 1. Skenario wajib "Bandung and Bogor" (2 aturan Intro)
    var introPayload = {
        kind: "intro",
        rules: [
            {
                target: { mode: "word", numbers: "1", order: "normal" },
                dirs: { up: false, down: true, left: true, right: false },
                dist: 70,
                blur: { on: true, val: 12 },
                opacity: { on: true, val: 0 },
                scale: { on: false, val: 50 },
                rotation: { on: false, val: 15 },
                group: 1, simultaneous: false, stag: 0.08, delay: 0, bounce: 25, dur: 0.6, ease: "cubic"
            },
            {
                target: { mode: "word", numbers: "3", order: "normal" },
                dirs: { up: false, down: false, left: false, right: true },
                dist: 80,
                blur: { on: true, val: 12 },
                opacity: { on: true, val: 0 },
                scale: { on: false, val: 50 },
                rotation: { on: false, val: 15 },
                group: 1, simultaneous: false, stag: 0.08, delay: 0.25, bounce: 35, dur: 0.65, ease: "cubic"
            }
        ]
    };

    var r1 = JSON.parse(TA.call("applyAnimation", JSON.stringify(introPayload)));
    check("applyAnimation Intro (2 aturan)", r1.ok === true && r1.data.layers === 1, TA.stringify(r1));

    var anims = tl.property("ADBE Text Properties").property("ADBE Text Animators");
    check("Jumlah Text Animator = 2", anims.numProperties === 2, String(anims.numProperties));
    if (anims.numProperties >= 2) {
        check("Nama Animator 1", anims.property(1).name === "Intro Animation 1 [Kata 1]", anims.property(1).name);
        check("Nama Animator 2", anims.property(2).name === "Intro Animation 2 [Kata 3]", anims.property(2).name);
        var amt1 = anims.property(1).property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount");
        var amt2 = anims.property(2).property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount");
        check("Expression Animator 1 tanpa error", !amt1.expressionError, amt1.expressionError);
        check("Expression Animator 2 tanpa error", !amt2.expressionError, amt2.expressionError);
    }

    // 2. Tambah Outro + Outline + Box
    var r2 = JSON.parse(TA.call("applyToLayers", JSON.stringify({
        outro: { rules: [{ target: { mode: "word", numbers: "", order: "reverse" }, dirs: { up: true }, dist: 50, opacity: { on: true, val: 0 }, dur: 0.5 }] },
        outline: { color: "#0c1829", width: 5, overFill: false },
        box: {
            width: "text", padX: 28, padY: 14, radius: 14, fillColor: "#0e1726", fillOpacity: 75,
            borderColor: "#4da6ff", borderWidth: 2,
            anim: { fade: true, scale: true, scaleFrom: 85, slide: "up", dist: 35, inDur: 0.4, outDur: 0.4, lead: 0.05, lag: 0.05 }
        }
    })));
    check("applyToLayers (Outro + Outline + Box)", r2.ok === true, TA.stringify(r2));
    check("Layer Box terbentuk tepat di bawah teks", comp.numLayers === 2 && comp.layer(2).comment === "TextAnimatorBox", comp.layer(2).name);

    var summary = (failed === 0 ? "SEMUA LULUS" : failed + " GAGAL") + "\nKomposisi uji \"TA_Uji_Bandung_Bogor\" siap diputar.\n\n" + log.join("\n");
    $.writeln(summary);
    alert(summary, "Text Animator - Tes Skenario Bandung & Bogor");
})();
