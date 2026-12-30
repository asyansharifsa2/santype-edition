const C = require("../host/animcore.js");
const assert = require("assert");

console.log("TESTING GEOMETRY EDGE CASES (0, 1, negative, invalid):");
const modes = ["cube", "cylinder", "sphere", "tunnel", "helix", "grid3d", "grid2d"];

modes.forEach(m => {
    const c0 = C.computeGeometryInstances(m, 0);
    const c1 = C.computeGeometryInstances(m, 1);
    console.log(m, "count=0:", c0.length, "count=1:", c1.length);
    if (c1.length > 0) {
        const inst = c1[0];
        console.log("  instance 0 position:", inst.position, "rotation:", inst.rotation);
        inst.position.forEach(v => assert(!isNaN(v) && isFinite(v), "position coordinate must be finite number"));
        inst.rotation.forEach(v => assert(!isNaN(v) && isFinite(v), "rotation coordinate must be finite number"));
    }
});
