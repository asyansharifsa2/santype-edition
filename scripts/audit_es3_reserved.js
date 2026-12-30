const fs = require("fs");
const path = require("path");
const vm = require("vm");

const files = [
    path.join(__dirname, "../host/animcore.js"),
    path.join(__dirname, "../host/host.jsx"),
    path.join(__dirname, "../host/json2.js")
];

const installedHost = "C:\\Users\\ADMIN\\AppData\\Roaming\\Adobe\\CEP\\extensions\\TextAnimator\\host\\host.jsx";
const installedAnimcore = "C:\\Users\\ADMIN\\AppData\\Roaming\\Adobe\\CEP\\extensions\\TextAnimator\\host\\animcore.js";

if (fs.existsSync(installedHost)) files.push(installedHost);
if (fs.existsSync(installedAnimcore)) files.push(installedAnimcore);

// All ECMAScript 3 keywords + Future Reserved Words
const es3Keywords = [
    "break", "case", "catch", "continue", "default", "do", "else", "finally",
    "for", "function", "if", "in", "instanceof", "new", "return", "switch",
    "this", "throw", "try", "typeof", "var", "void", "while", "with"
];

const es3FutureReserved = [
    "abstract", "boolean", "byte", "char", "class", "const", "debugger",
    "double", "enum", "export", "extends", "final", "float", "goto",
    "implements", "import", "int", "interface", "let", "long", "native",
    "package", "private", "protected", "public", "short", "static", "super",
    "synchronized", "throws", "transient", "volatile", "yield"
];

const allReserved = es3Keywords.concat(es3FutureReserved);

let totalIssues = 0;

function stripStringsAndRegexes(str) {
    return str
        .replace(/(["'])(?:(?=(\\?))\2[\s\S])*?\1/g, '""')
        .replace(/\/(?![*\/])(?:\\.|[^\\\/\n\r])+\/[gimuy]*/g, '""');
}

files.forEach(function (filePath) {
    if (!fs.existsSync(filePath)) {
        console.error("Not found: " + filePath);
        return;
    }
    const content = fs.readFileSync(filePath, "utf8");
    const lines = content.split(/\r?\n/);
    console.log("=== Auditing: " + filePath + " (" + lines.length + " lines) ===");

    // Top-level Program parse check (catches stray top-level return, mismatched braces, etc.)
    try {
        new vm.Script(content, { filename: filePath });
    } catch (eSyntax) {
        console.log("[SYNTAX ERROR IN PROGRAM PARSE] " + filePath + ": " + (eSyntax && eSyntax.stack ? eSyntax.stack.split("\n").slice(0, 3).join(" | ") : eSyntax));
        totalIssues++;
    }

    lines.forEach(function (line, idx) {
        const lineNum = idx + 1;
        const trimmed = line.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;

        let code = line;
        const commentIdx = code.indexOf("//");
        if (commentIdx !== -1) {
            const beforeComment = code.slice(0, commentIdx);
            const quoteCount = (beforeComment.match(/'/g) || []).length + (beforeComment.match(/"/g) || []).length;
            if (quoteCount % 2 === 0) {
                code = beforeComment;
            }
        }

        const stripped = stripStringsAndRegexes(code);

        // 1. Check dot property access: .<reserved> (e.g. .char, .default, .catch, .delete)
        allReserved.concat(["delete"]).forEach(function (rw) {
            const dotRegex = new RegExp("\\." + rw + "\\b");
            if (dotRegex.test(stripped)) {
                console.log("Line " + lineNum + " [DOT ACCESS: ." + rw + "]: " + trimmed);
                totalIssues++;
            }
        });

        // 2. Check unquoted property key in object literal:
        allReserved.concat(["delete"]).forEach(function (rw) {
            const keyRegex = new RegExp("(?:[{,]\\s*|^\\s*)\\b" + rw + "\\s*:");
            if (keyRegex.test(stripped)) {
                console.log("Line " + lineNum + " [UNQUOTED OBJECT KEY: " + rw + "]: " + trimmed);
                totalIssues++;
            }
        });

        // 3. Check variable declarations: var <futureReserved> or let/const
        es3FutureReserved.forEach(function (rw) {
            const varRegex = new RegExp("\\b(?:var|let|const)\\s+" + rw + "\\b");
            if (varRegex.test(stripped)) {
                console.log("Line " + lineNum + " [VAR WITH RESERVED IDENTIFIER: " + rw + "]: " + trimmed);
                totalIssues++;
            }
        });

        // 4. Check function parameters: function(..., rw, ...)
        allReserved.forEach(function (rw) {
            const paramRegex = new RegExp("function\\s*(?:[a-zA-Z0-9_$]+)?\\s*\\([^)]*\\b" + rw + "\\b[^)]*\\)");
            if (paramRegex.test(stripped)) {
                console.log("Line " + lineNum + " [PARAM WITH RESERVED IDENTIFIER: " + rw + "]: " + trimmed);
                totalIssues++;
            }
        });

        // 5. Check modern ES6 let/const declarations (outside strings)
        if (/\blet\s+[a-zA-Z_$]/.test(stripped)) {
            console.log("Line " + lineNum + " [ES6 LET]: " + trimmed);
            totalIssues++;
        }
        if (/\bconst\s+[a-zA-Z_$]/.test(stripped)) {
            console.log("Line " + lineNum + " [ES6 CONST]: " + trimmed);
            totalIssues++;
        }

        // 6. Check ES6 Arrow Functions: () => or x =>
        if (/=>/.test(stripped)) {
            console.log("Line " + lineNum + " [POSSIBLE ARROW FUNCTION]: " + trimmed);
            totalIssues++;
        }

        // 7. Check trailing commas in object or array literals: , } or , ]
        if (/,\s*[}\]]/.test(stripped)) {
            console.log("Line " + lineNum + " [TRAILING COMMA]: " + trimmed);
            totalIssues++;
        }
    });
});

console.log("\nTotal ES3 Audit Issues: " + totalIssues);
if (totalIssues > 0) {
    process.exit(1);
} else {
    console.log("SUCCESS: 0 ES3 / ExtendScript syntax violations detected across repo and installed files.");
}
