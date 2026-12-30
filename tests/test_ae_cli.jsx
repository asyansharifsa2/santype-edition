(function() {
    var f = new File("C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tests/ae_ping.txt");
    f.open("w");
    f.writeln("AE_PING_OK: " + (typeof app !== "undefined" ? app.version : "NO_APP"));
    f.close();
    if (typeof app !== "undefined" && app.quit) {
        app.quit();
    }
})();
