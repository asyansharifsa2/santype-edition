/*
  animcore_cases.js - kasus uji logika murni TACore (ES3). Dipakai oleh:
    - tests/test_animcore.jsx (di After Effects)
    - harness cscript (di luar AE)
  runAnimcoreTests(out) -> jumlah kegagalan
*/
function runAnimcoreTests(out) {
    var fail = 0;
    function t(label, cond, extra) {
        if (!cond) { fail++; }
        out((cond ? "PASS  " : "FAIL  ") + label + (cond || !extra ? "" : "  -> " + extra));
    }
    function near(a, b) { return Math.abs(a - b) < 1e-9; }
    function eq(a, b) { return String(a) === String(b); }

    // --- nomor target (urutan input dipertahankan)
    t("parseNumbers '1,3'", eq(TACore.parseNumbers("1,3").list, "1,3"));
    t("parseNumbers '3,1,2' mempertahankan urutan", eq(TACore.parseNumbers("3,1,2").list, "3,1,2") && TACore.parseNumbers("3,1,2").max === 3);
    t("parseNumbers '2-3'", eq(TACore.parseNumbers("2-3").list, "2,3"));
    t("parseNumbers '3 - 1' (rentang mundur)", eq(TACore.parseNumbers("3 - 1").list, "3,2,1"));
    t("parseNumbers kosong = semua", TACore.parseNumbers("").list.length === 0);
    t("parseNumbers token buruk", TACore.parseNumbers("1,x,0").bad.length === 2);
    t("formatNumbers mempertahankan urutan & sort opsional", TACore.formatNumbers([5, 1, 2, 3]) === "5,1-3" && TACore.formatNumbers([5, 1, 2, 3], true) === "1-3,5");

    // --- easing sesuai spesifikasi
    var e0 = TACore.makeEase("cubic", 0);
    t("ease cubic B=0 p=.5", near(e0(0.5), 1 - Math.pow(0.5, 3)));
    t("ease p<=0 -> 0, p>=1 -> 1", e0(-1) === 0 && e0(0) === 0 && e0(1) === 1 && e0(2) === 1);
    var e50 = TACore.makeEase("cubic", 50);
    t("ease cubic B=50 p=.5", near(e50(0.5), 1 - Math.cos(0.5 * Math.PI * (1.5 + 50 / 50)) * Math.pow(0.5, 3.3)));
    var kinds = ["quad", "expo", "linear", "cubic"], ki, okEase = true;
    for (ki = 0; ki < kinds.length; ki++) {
        var ef = TACore.makeEase(kinds[ki], 0), eb = TACore.makeEase(kinds[ki], 60);
        if (!(near(ef(0), 0) && near(ef(1), 1) && near(eb(0), 0) && near(eb(1), 1))) { okEase = false; }
        if (!(ef(0.5) > 0 && ef(0.5) < 1)) { okEase = false; }
    }
    t("semua easing: 0 di awal, 1 di akhir", okEase);

    // --- intro: kata 1 saja ("Bandung and Bogor")
    var r1 = { target: { mode: "word", numbers: "1" }, dur: 0.6, delay: 0.2, stag: 0.08 };
    var f1 = TACore.compileRule(r1, "intro");
    t("intro kata1 sebelum delay -> 100", near(f1(0.1, 0, 10, 1, 3), 100));
    t("intro kata1 selesai -> 0", near(f1(0.2 + 0.6, 0, 10, 1, 3), 0));
    t("intro kata1 setengah > 0 & < 100", f1(0.5, 0, 10, 1, 3) > 0 && f1(0.5, 0, 10, 1, 3) < 100);
    t("intro kata2 di luar target -> 0", f1(0, 0, 10, 2, 3) === 0 && f1(0.3, 0, 10, 2, 3) === 0);
    t("intro memakai inPoint", near(f1(5.1, 5, 15, 1, 3), 100));

    // --- intro tanpa target, stagger per kata
    var f2 = TACore.compileRule({ target: { mode: "word" }, dur: 0.5, stag: 0.1 }, "intro");
    t("intro stagger: kata3 mulai di 0.2", near(f2(0.2, 0, 10, 3, 3), 100) && f2(0.45, 0, 10, 3, 3) < 100);
    var f2g = TACore.compileRule({ target: { mode: "char" }, dur: 0.5, stag: 0.1, group: 2 }, "intro");
    t("grup 2: item 1 & 2 serentak", near(f2g(0.2, 0, 10, 1, 6), f2g(0.2, 0, 10, 2, 6)) && f2g(0.2, 0, 10, 3, 6) > f2g(0.2, 0, 10, 2, 6));
    var f2s = TACore.compileRule({ target: { mode: "char" }, dur: 0.5, stag: 0.1, group: 1, simultaneous: true }, "intro");
    t("serentak: semua item sama", near(f2s(0.3, 0, 10, 1, 9), f2s(0.3, 0, 10, 9, 9)));

    // --- outro
    var f3 = TACore.compileRule({ target: { mode: "word" }, dur: 0.5, stag: 0.1, delay: 0 }, "outro");
    t("outro: kata1 mulai di outPoint-0.7", near(f3(9.3, 0, 10, 1, 3), 0) && f3(9.5, 0, 10, 1, 3) > 0);
    t("outro: kata terakhir selesai tepat di outPoint", near(f3(10, 0, 10, 3, 3), 100) && f3(9.99, 0, 10, 3, 3) < 100);
    var f3d = TACore.compileRule({ target: { mode: "word" }, dur: 0.5, stag: 0.1, delay: 1 }, "outro");
    t("outro delay: selesai 1 dtk sebelum outPoint", near(f3d(9, 0, 10, 3, 3), 100) && near(f3d(8.2, 0, 10, 1, 3), 0));

    // --- urutan terbalik & acak
    function ranks(order, n) {
        var f = TACore.compileRule({ target: { mode: "char", order: order }, dur: 1, stag: 1, group: 1 }, "intro");
        var res = [], i, k;
        for (i = 1; i <= n; i++) {
            for (k = 0; k < n; k++) { if (f(k + 0.5, 0, 100, i, n) < 100) { res.push(k); break; } }
        }
        return res;
    }
    t("urutan terbalik", eq(ranks("reverse", 4), "3,2,1,0"));
    var rr = ranks("random", 7), seen = {}, uniq = 0, ri, ident = true;
    for (ri = 0; ri < rr.length; ri++) { if (!seen[rr[ri]]) { seen[rr[ri]] = 1; uniq++; } if (rr[ri] !== ri) { ident = false; } }
    t("urutan acak = permutasi 0..6", rr.length === 7 && uniq === 7, String(rr));
    t("urutan acak bukan identitas & deterministik", !ident && eq(rr, ranks("random", 7)), String(rr));

    // --- teks expression ES3-ramah, tanpa referensi nama layer
    var ex = TACore.buildExpression({ target: { mode: "word", numbers: "1,3", order: "random" } }, "intro").text;
    t("expression tanpa let/const/=>", !/\blet\b|\bconst\b|=>|`/.test(ex));
    t("expression memuat T=[1,3]", ex.indexOf("var T=[1,3];") >= 0);

    // --- nama aturan
    t("targetLabel semua kata", TACore.targetLabel(TACore.normalizeRule({}, "intro")) === "Semua kata");
    t("targetLabel Kata 3,1", TACore.targetLabel(TACore.normalizeRule({ target: { mode: "word", numbers: "3,1" } }, "intro")) === "Kata 3,1");

    // --- items
    var it = TACore.splitItems("Bandung and Bogor");
    t("splitItems kata=3 karakter=17 baris=1", it.words.length === 3 && it.chars.length === 17 && it.lines.length === 1);
    t("splitItems multi-baris", TACore.splitItems("a b\nc").lines.length === 2);

    // --- box
    var bx = TACore.boxExpressions({ width: "comp", anim: { slide: "up", scale: true, fade: true } });
    t("box merujuk layer relatif, bukan nama", bx.size.indexOf("thisLayer.index-1") >= 0 && bx.size.indexOf("layer(\"") < 0);
    t("box comp: lebar = thisComp.width", bx.size.indexOf("var w=thisComp.width;") >= 0);
    t("box anim: opacity/scale ada", bx.opacity !== null && bx.scale !== null);
    var bx2 = TACore.boxExpressions({});
    t("box default: tanpa scale", bx2.scale === null && bx2.opacity !== null);
    var kf = TACore.compileBoxK({ inDur: 0.4, outDur: 0.4 });
    t("boxK: 0 di awal, 1 di tengah, 0 di akhir", near(kf(0, 0, 10), 0) && near(kf(5, 0, 10), 1) && near(kf(10, 0, 10), 0));

    // --- SRT & Analisis Subtitle
    var srt = "\uFEFF10\r\n00:00:01,500 --> 00:00:03.500\r\nHalo <i>dunia</i> &amp; <b>teman</b>\r\n<font color=\"#fff\">baris dua</font>\r\n\r\n00:00:03,000 --> 00:00:06,0\nTanpa nomor urut\n\n2\n00:00:07.250 --> 00:00:12,000\nKetiga\n\nrusak\nteks tanpa waktu";
    var p = TACore.parseSRT(srt);
    t("SRT 3 entri valid + 1 error (BOM, CRLF/LF, nomor hilang/acak)", p.entries.length === 3 && p.errors.length === 1, String(p.errors));
    t("SRT waktu (, dan .) & tag HTML dibersihkan", near(p.entries[0].start, 1.5) && near(p.entries[0].end, 3.5) && p.entries[0].text === "Halo dunia & teman\rbaris dua", p.entries[0].text);
    t("SRT nomor urut tidak berurutan & hilang tetap terbaca", p.entries[0].cueNum === 10 && p.entries[1].hasCueNum === false && p.entries[2].cueNum === 2);
    var an = TACore.analyzeSubtitles(p.entries, { offset: 0, compDuration: 10 });
    t("analyzeSubtitles deteksi tumpang tindih (#1 & #2)", an.overlapCount === 2 && an.items[0].overlaps[0] === 2 && an.items[1].overlaps[0] === 1);
    t("analyzeSubtitles deteksi luar durasi komposisi (#3 > 10d)", an.outOfCompCount === 1 && !!an.items[2].outOfComp);
    p.entries[1].enabled = false;
    var an2 = TACore.analyzeSubtitles(p.entries, { offset: 0, compDuration: 10 });
    t("analyzeSubtitles menghormati checkbox per entri", an2.selectedCount === 2 && an2.overlapCount === 0);
    t("parseTime 1,5 & MM:SS", near(TACore.parseTime("00:00:01,5"), 1.5) && near(TACore.parseTime("01:02"), 62));
    t("parseTime 01:02,250 & 01:02.250", near(TACore.parseTime("01:02,250"), 62.25) && near(TACore.parseTime("01:02.250"), 62.25));
    var pl = TACore.parseLines("a\n\n <b>b</b> \nc", 1, 2, 0.5);
    t("parseLines timing & strip HTML", pl.entries.length === 3 && pl.entries[1].text === "b" && near(pl.entries[1].start, 3.5) && near(pl.entries[2].start, 6));

    // --- normalisasi
    var nr = TACore.normalizeRule({ dur: -5, bounce: 999, group: 0, dist: "abc", ease: "zzz" }, "intro");
    t("normalizeRule clamp", nr.dur === 0.01 && nr.bounce === 100 && nr.group === 1 && nr.dist === 60 && nr.ease === "cubic");
    t("hexToRgb01", near(TACore.hexToRgb01("#ff0000")[0], 1) && near(TACore.hexToRgb01("#0f0")[1], 1));

    out(fail === 0 ? "SEMUA LULUS (animcore)" : fail + " GAGAL (animcore)");
    return fail;
}
