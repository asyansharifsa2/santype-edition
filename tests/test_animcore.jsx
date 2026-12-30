/*
  tests/test_animcore.jsx
  Menguji seluruh rumus murni TACore (expression, easing, target nomor, box, parser SRT) di dalam After Effects.
  Cara jalankan: After Effects > File > Scripts > Run Script File... -> pilih file ini.
*/
#include "../host/animcore.js"
#include "animcore_cases.js"

(function () {
    var lines = [];
    var failed = runAnimcoreTests(function (s) { lines.push(s); });
    var summary = (failed === 0 ? "SEMUA LULUS" : failed + " GAGAL") + " (" + lines.length + " baris)\n\n" + lines.join("\n");
    $.writeln(summary);
    alert(summary, "Text Animator - Tes Rumus animcore.js");
})();
