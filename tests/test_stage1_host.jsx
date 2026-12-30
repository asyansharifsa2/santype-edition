/*
  tests/test_stage1_host.jsx
  Menguji host tanpa UI. Jalankan: After Effects > File > Script > Run Script File...
  (Tidak perlu komposisi aktif; bila ada, namanya ikut dilaporkan.)

  Hasil ditulis ke JSX Console (ESTK/VS Code) dan ditampilkan dalam satu dialog ringkas.
*/
#include "../host/host.jsx"

(function () {
    var report = [];
    var failed = 0;

    function check(label, cond, extra) {
        if (!cond) { failed++; }
        report.push((cond ? "PASS  " : "FAIL  ") + label + (extra ? "  -> " + extra : ""));
    }

    // 1) ping
    var r = JSON.parse(TA.call("ping", "{}"));
    check("ping ok", r.ok === true, TA.stringify(r).substr(0, 160));
    check("ping.pong", r.ok && r.data.pong === true);

    // 2) fungsi tidak dikenal -> error terstruktur
    r = JSON.parse(TA.call("tidakAda", "{}"));
    check("fungsi tidak dikenal -> ok:false", r.ok === false && r.code === "NO_SUCH_FUNCTION");

    // 3) JSON rusak -> error terstruktur (tidak melempar)
    r = JSON.parse(TA.call("ping", "{rusak"));
    check("JSON rusak -> ok:false", r.ok === false && r.code === "HOST_EXCEPTION");

    // 4) echo: kutip, backslash, newline, unicode
    var sample = "Kata \"kutip\" 'x' \\ a\nb\t\u00e9 \u65e5\u672c";
    r = JSON.parse(TA.call("echo", JSON.stringify({ text: sample })));
    check("echo identik", r.ok && r.data.text === sample);

    // 4b) balasan harus murni ASCII
    var raw = TA.call("echo", JSON.stringify({ text: sample }));
    check("balasan ASCII", !/[^\x00-\x7f]/.test(raw));

    // 5) getActiveCompInfo
    r = JSON.parse(TA.call("getActiveCompInfo", "{}"));
    check("getActiveCompInfo ok", r.ok === true, r.ok && r.data.comp ? r.data.comp.name : "(tidak ada komposisi aktif)");

    var summary = (failed === 0 ? "SEMUA LULUS" : failed + " GAGAL") + "\n\n" + report.join("\n");
    $.writeln(summary);
    alert(summary, "Text Animator - tes Tahap 1");
})();
