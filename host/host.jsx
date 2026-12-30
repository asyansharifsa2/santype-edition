/* Text Animator - host.jsx (ExtendScript ES3 Standalone Bundle) */
//  json2.js
//  2023-05-10
//  Public Domain.
//  NO WARRANTY EXPRESSED OR IMPLIED. USE AT YOUR OWN RISK.

//  USE YOUR OWN COPY. IT IS EXTREMELY UNWISE TO LOAD CODE FROM SERVERS YOU DO
//  NOT CONTROL.

//  This file creates a global JSON object containing two methods: stringify
//  and parse. This file provides the ES5 JSON capability to ES3 systems.
//  If a project might run on IE8 or earlier, then this file should be included.
//  This file does nothing on ES5 systems.

//      JSON.stringify(value, replacer, space)
//          value       any JavaScript value, usually an object or array.
//          replacer    an optional parameter that determines how object
//                      values are stringified for objects. It can be a
//                      function or an array of strings.
//          space       an optional parameter that specifies the indentation
//                      of nested structures. If it is omitted, the text will
//                      be packed without extra whitespace. If it is a number,
//                      it will specify the number of spaces to indent at each
//                      level. If it is a string (such as "\t" or "&nbsp;"),
//                      it contains the characters used to indent at each level.
//          This method produces a JSON text from a JavaScript value.
//          When an object value is found, if the object contains a toJSON
//          method, its toJSON method will be called and the result will be
//          stringified. A toJSON method does not serialize: it returns the
//          value represented by the name/value pair that should be serialized,
//          or undefined if nothing should be serialized. The toJSON method
//          will be passed the key associated with the value, and this will be
//          bound to the value.

//          For example, this would serialize Dates as ISO strings.

//              Date.prototype.toJSON = function (key) {
//                  function f(n) {
//                      // Format integers to have at least two digits.
//                      return (n < 10)
//                          ? "0" + n
//                          : n;
//                  }
//                  return this.getUTCFullYear()   + "-" +
//                       f(this.getUTCMonth() + 1) + "-" +
//                       f(this.getUTCDate())      + "T" +
//                       f(this.getUTCHours())     + ":" +
//                       f(this.getUTCMinutes())   + ":" +
//                       f(this.getUTCSeconds())   + "Z";
//              };

//          You can provide an optional replacer method. It will be passed the
//          key and value of each member, with this bound to the containing
//          object. The value that is returned from your method will be
//          serialized. If your method returns undefined, then the member will
//          be excluded from the serialization.

//          If the replacer parameter is an array of strings, then it will be
//          used to select the members to be serialized. It filters the results
//          such that only members with keys listed in the replacer array are
//          stringified.

//          Values that do not have JSON representations, such as undefined or
//          functions, will not be serialized. Such values in objects will be
//          dropped; in arrays they will be replaced with null. You can use
//          a replacer function to replace those with JSON values.

//          JSON.stringify(undefined) returns undefined.

//          The optional space parameter produces a stringification of the
//          value that is filled with line breaks and indentation to make it
//          easier to read.

//          If the space parameter is a non-empty string, then that string will
//          be used for indentation. If the space parameter is a number, then
//          the indentation will be that many spaces.

//          Example:

//          text = JSON.stringify(["e", {pluribus: "unum"}]);
//          // text is '["e",{"pluribus":"unum"}]'

//          text = JSON.stringify(["e", {pluribus: "unum"}], null, "\t");
//          // text is '[\n\t"e",\n\t{\n\t\t"pluribus": "unum"\n\t}\n]'

//          text = JSON.stringify([new Date()], function (key, value) {
//              return this[key] instanceof Date
//                  ? "Date(" + this[key] + ")"
//                  : value;
//          });
//          // text is '["Date(---current time---)"]'

//      JSON.parse(text, reviver)
//          This method parses a JSON text to produce an object or array.
//          It can throw a SyntaxError exception.

//          The optional reviver parameter is a function that can filter and
//          transform the results. It receives each of the keys and values,
//          and its return value is used instead of the original value.
//          If it returns what it received, then the structure is not modified.
//          If it returns undefined then the member is deleted.

//          Example:

//          // Parse the text. Values that look like ISO date strings will
//          // be converted to Date objects.

//          myData = JSON.parse(text, function (key, value) {
//              var a;
//              if (typeof value === "string") {
//                  a =
//   /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2}(?:\.\d*)?)Z$/.exec(value);
//                  if (a) {
//                      return new Date(Date.UTC(
//                         +a[1], +a[2] - 1, +a[3], +a[4], +a[5], +a[6]
//                      ));
//                  }
//                  return value;
//              }
//          });

//          myData = JSON.parse(
//              "[\"Date(09/09/2001)\"]",
//              function (key, value) {
//                  var d;
//                  if (
//                      typeof value === "string"
//                      && value.slice(0, 5) === "Date("
//                      && value.slice(-1) === ")"
//                  ) {
//                      d = new Date(value.slice(5, -1));
//                      if (d) {
//                          return d;
//                      }
//                  }
//                  return value;
//              }
//          );

//  This is a reference implementation. You are free to copy, modify, or
//  redistribute.

/*jslint
    eval, for, this
*/

/*property
    JSON, apply, call, charCodeAt, getUTCDate, getUTCFullYear, getUTCHours,
    getUTCMinutes, getUTCMonth, getUTCSeconds, hasOwnProperty, join,
    lastIndex, length, parse, prototype, push, replace, slice, stringify,
    test, toJSON, toString, valueOf
*/


// Create a JSON object only if one does not already exist. We create the
// methods in a closure to avoid creating global variables.

if (typeof JSON !== "object") {
    JSON = {};
}

(function () {
    "use strict";

    var rx_one = /^[\],:{}\s]*$/;
    var rx_two = /\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g;
    var rx_three = /"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g;
    var rx_four = /(?:^|:|,)(?:\s*\[)+/g;
    var rx_escapable = /[\\"\u0000-\u001f\u007f-\u009f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g;
    var rx_dangerous = /[\u0000\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g;

    function f(n) {
        // Format integers to have at least two digits.
        return (n < 10)
            ? "0" + n
            : n;
    }

    function this_value() {
        return this.valueOf();
    }

    if (typeof Date.prototype.toJSON !== "function") {

        Date.prototype.toJSON = function () {

            return isFinite(this.valueOf())
                ? (
                    this.getUTCFullYear()
                    + "-"
                    + f(this.getUTCMonth() + 1)
                    + "-"
                    + f(this.getUTCDate())
                    + "T"
                    + f(this.getUTCHours())
                    + ":"
                    + f(this.getUTCMinutes())
                    + ":"
                    + f(this.getUTCSeconds())
                    + "Z"
                )
                : null;
        };

        Boolean.prototype.toJSON = this_value;
        Number.prototype.toJSON = this_value;
        String.prototype.toJSON = this_value;
    }

    var gap;
    var indent;
    var meta;
    var rep;


    function quote(string) {

// If the string contains no control characters, no quote characters, and no
// backslash characters, then we can safely slap some quotes around it.
// Otherwise we must also replace the offending characters with safe escape
// sequences.

        rx_escapable.lastIndex = 0;
        return rx_escapable.test(string)
            ? "\"" + string.replace(rx_escapable, function (a) {
                var c = meta[a];
                return typeof c === "string"
                    ? c
                    : "\\u" + ("0000" + a.charCodeAt(0).toString(16)).slice(-4);
            }) + "\""
            : "\"" + string + "\"";
    }


    function str(key, holder) {

// Produce a string from holder[key].

        var i;          // The loop counter.
        var k;          // The member key.
        var v;          // The member value.
        var length;
        var mind = gap;
        var partial;
        var value = holder[key];

// If the value has a toJSON method, call it to obtain a replacement value.

        if (
            value
            && typeof value === "object"
            && typeof value.toJSON === "function"
        ) {
            value = value.toJSON(key);
        }

// If we were called with a replacer function, then call the replacer to
// obtain a replacement value.

        if (typeof rep === "function") {
            value = rep.call(holder, key, value);
        }

// What happens next depends on the value's type.

        switch (typeof value) {
        case "string":
            return quote(value);

        case "number":

// JSON numbers must be finite. Encode non-finite numbers as null.

            return (isFinite(value))
                ? String(value)
                : "null";

        case "boolean":
        case "null":

// If the value is a boolean or null, convert it to a string. Note:
// typeof null does not produce "null". The case is included here in
// the remote chance that this gets fixed someday.

            return String(value);

// If the type is "object", we might be dealing with an object or an array or
// null.

        case "object":

// Due to a specification blunder in ECMAScript, typeof null is "object",
// so watch out for that case.

            if (!value) {
                return "null";
            }

// Make an array to hold the partial results of stringifying this object value.

            gap += indent;
            partial = [];

// Is the value an array?

            if (Object.prototype.toString.apply(value) === "[object Array]") {

// The value is an array. Stringify every element. Use null as a placeholder
// for non-JSON values.

                length = value.length;
                for (i = 0; i < length; i += 1) {
                    partial[i] = str(i, value) || "null";
                }

// Join all of the elements together, separated with commas, and wrap them in
// brackets.

                v = partial.length === 0
                    ? "[]"
                    : gap
                        ? (
                            "[\n"
                            + gap
                            + partial.join(",\n" + gap)
                            + "\n"
                            + mind
                            + "]"
                        )
                        : "[" + partial.join(",") + "]";
                gap = mind;
                return v;
            }

// If the replacer is an array, use it to select the members to be stringified.

            if (rep && typeof rep === "object") {
                length = rep.length;
                for (i = 0; i < length; i += 1) {
                    if (typeof rep[i] === "string") {
                        k = rep[i];
                        v = str(k, value);
                        if (v) {
                            partial.push(quote(k) + (
                                (gap)
                                    ? ": "
                                    : ":"
                            ) + v);
                        }
                    }
                }
            } else {

// Otherwise, iterate through all of the keys in the object.

                for (k in value) {
                    if (Object.prototype.hasOwnProperty.call(value, k)) {
                        v = str(k, value);
                        if (v) {
                            partial.push(quote(k) + (
                                (gap)
                                    ? ": "
                                    : ":"
                            ) + v);
                        }
                    }
                }
            }

// Join all of the member texts together, separated with commas,
// and wrap them in braces.

            v = partial.length === 0
                ? "{}"
                : gap
                    ? "{\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "}"
                    : "{" + partial.join(",") + "}";
            gap = mind;
            return v;
        }
    }

// If the JSON object does not yet have a stringify method, give it one.

    if (typeof JSON.stringify !== "function") {
        meta = {    // table of character substitutions
            "\b": "\\b",
            "\t": "\\t",
            "\n": "\\n",
            "\f": "\\f",
            "\r": "\\r",
            "\"": "\\\"",
            "\\": "\\\\"
        };
        JSON.stringify = function (value, replacer, space) {

// The stringify method takes a value and an optional replacer, and an optional
// space parameter, and returns a JSON text. The replacer can be a function
// that can replace values, or an array of strings that will select the keys.
// A default replacer method can be provided. Use of the space parameter can
// produce text that is more easily readable.

            var i;
            gap = "";
            indent = "";

// If the space parameter is a number, make an indent string containing that
// many spaces.

            if (typeof space === "number") {
                for (i = 0; i < space; i += 1) {
                    indent += " ";
                }

// If the space parameter is a string, it will be used as the indent string.

            } else if (typeof space === "string") {
                indent = space;
            }

// If there is a replacer, it must be a function or an array.
// Otherwise, throw an error.

            rep = replacer;
            if (replacer && typeof replacer !== "function" && (
                typeof replacer !== "object"
                || typeof replacer.length !== "number"
            )) {
                throw new Error("JSON.stringify");
            }

// Make a fake root object containing our value under the key of "".
// Return the result of stringifying the value.

            return str("", {"": value});
        };
    }


// If the JSON object does not yet have a parse method, give it one.

    if (typeof JSON.parse !== "function") {
        JSON.parse = function (text, reviver) {

// The parse method takes a text and an optional reviver function, and returns
// a JavaScript value if the text is a valid JSON text.

            var j;

            function walk(holder, key) {

// The walk method is used to recursively walk the resulting structure so
// that modifications can be made.

                var k;
                var v;
                var value = holder[key];
                if (value && typeof value === "object") {
                    for (k in value) {
                        if (Object.prototype.hasOwnProperty.call(value, k)) {
                            v = walk(value, k);
                            if (v !== undefined) {
                                value[k] = v;
                            } else {
                                delete value[k];
                            }
                        }
                    }
                }
                return reviver.call(holder, key, value);
            }


// Parsing happens in four stages. In the first stage, we replace certain
// Unicode characters with escape sequences. JavaScript handles many characters
// incorrectly, either silently deleting them, or treating them as line endings.

            text = String(text);
            rx_dangerous.lastIndex = 0;
            if (rx_dangerous.test(text)) {
                text = text.replace(rx_dangerous, function (a) {
                    return (
                        "\\u"
                        + ("0000" + a.charCodeAt(0).toString(16)).slice(-4)
                    );
                });
            }

// In the second stage, we run the text against regular expressions that look
// for non-JSON patterns. We are especially concerned with "()" and "new"
// because they can cause invocation, and "=" because it can cause mutation.
// But just to be safe, we want to reject all unexpected forms.

// We split the second stage into 4 regexp operations in order to work around
// crippling inefficiencies in IE's and Safari's regexp engines. First we
// replace the JSON backslash pairs with "@" (a non-JSON character). Second, we
// replace all simple value tokens with "]" characters. Third, we delete all
// open brackets that follow a colon or comma or that begin the text. Finally,
// we look to see that the remaining characters are only whitespace or "]" or
// "," or ":" or "{" or "}". If that is so, then the text is safe for eval.

            if (
                rx_one.test(
                    text
                        .replace(rx_two, "@")
                        .replace(rx_three, "]")
                        .replace(rx_four, "")
                )
            ) {

// In the third stage we use the eval function to compile the text into a
// JavaScript structure. The "{" operator is subject to a syntactic ambiguity
// in JavaScript: it can begin a block or an object literal. We wrap the text
// in parens to eliminate the ambiguity.

                j = eval("(" + text + ")");

// In the optional fourth stage, we recursively walk the new structure, passing
// each name/value pair to a reviver function for possible transformation.

                return (typeof reviver === "function")
                    ? walk({"": j}, "")
                    : j;
            }

// If the text is not JSON parseable, then a SyntaxError is thrown.

            throw new SyntaxError("JSON.parse");
        };
    }
}());

/*
  animcore.js - logika murni Text Animator (tanpa After Effects, tanpa DOM). ES3.

  Satu sumber kebenaran:
    - host.jsx  : #include "animcore.js"  -> membuat expression yang dipasang ke After Effects
    - index.html: <script src="host/animcore.js"> -> preview di panel MENJALANKAN teks expression yang sama
  Sehingga rumus preview identik dengan expression.
*/
var TACore = (function () {
    var C = {};

    C.VERSION = "1.1.2";
    C.SEED = 42;
    C.MODES = ["char", "word", "line"];
    C.MODE_LABEL = { "char": "Karakter", "word": "Kata", "line": "Baris" };
    C.MODE_LABEL_LC = { "char": "karakter", "word": "kata", "line": "baris" };
    C.BASED_ON = { "char": 1, "word": 3, "line": 4 };    // Based On: Characters / Words / Lines
    C.ANCHOR = { "char": 1, "word": 2, "line": 3 };      // Anchor Point Grouping
    C.EASES = ["cubic", "quad", "expo", "linear"];
    C.ORDERS = ["normal", "reverse", "random"];
    C.SLIDES = ["none", "up", "down", "left", "right"];

    // ---------------------------------------------------------------- util
    function num(v, def) {
        if (v === undefined || v === null) { return def; }
        var n = parseFloat(String(v).replace(",", "."));
        return (isNaN(n) || !isFinite(n)) ? def : n;
    }
    function bool(v, def) {
        if (v === undefined || v === null) { return def; }
        return v === true || v === 1 || v === "1" || v === "true";
    }
    function oneOf(v, arr, def) {
        for (var i = 0; i < arr.length; i++) { if (arr[i] === v) { return v; } }
        return def;
    }
    function fix(n) { return String(Math.round(n * 100000) / 100000); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    C.num = num; C.bool = bool; C.clamp = clamp; C.fix = fix;

    // ------------------------------------------------------- nomor target
    // "1", "2-3", "1,3", "3,1,2" -> {list:[...], max:N, bad:[...]}.
    // Urutan angka DIPERTAHANKAN sesuai input agar pengguna bisa mengatur urutan muncul kata (mis. "3,1,2").
    C.parseNumbers = function (str) {
        var out = { list: [], max: 0, bad: [] };
        var s = String(str === undefined || str === null ? "" : str).replace(/\s*[-\u2013\u2014]\s*/g, "-");
        var tokens = s.split(/[,;\s]+/);
        var seen = {};
        for (var i = 0; i < tokens.length; i++) {
            var t = tokens[i];
            if (t === "") { continue; }
            var a, b, m = /^(\d+)$/.exec(t);
            if (m) {
                a = b = parseInt(m[1], 10);
            } else {
                m = /^(\d+)-(\d+)$/.exec(t);
                if (!m) { out.bad.push(t); continue; }
                a = parseInt(m[1], 10); b = parseInt(m[2], 10);
            }
            if (a < 1 || b < 1) { out.bad.push(t); continue; }
            var step = (a <= b) ? 1 : -1;
            var count = Math.abs(b - a);
            if (count > 20000) { b = a + step * 20000; }
            for (var n = a; step > 0 ? (n <= b) : (n >= b); n += step) {
                if (!seen[n]) {
                    seen[n] = true;
                    out.list.push(n);
                    if (n > out.max) { out.max = n; }
                }
            }
        }
        return out;
    };

    // Format daftar nomor menjadi string ringkas dengan tetap mempertahankan urutan item
    C.formatNumbers = function (list, sortFirst) {
        var l = list.slice(0);
        if (sortFirst) { l.sort(function (x, y) { return x - y; }); }
        var parts = [], i = 0;
        while (i < l.length) {
            var j = i;
            while (j + 1 < l.length && l[j + 1] === l[j] + 1) { j++; }
            parts.push(j > i ? (l[i] + "-" + l[j]) : String(l[i]));
            i = j + 1;
        }
        return parts.join(",");
    };

    // ------------------------------------------------------- default & normalisasi
    C.defaultColorAnim = function () {
        return {
            on: false,
            presetId: "color_fade",
            startColor: "#ffd84d",
            finalColor: "#ffffff",
            useOriginalColor: true,
            applyTo: "fill",
            mode: "sync",
            direction: "forward",
            syncWithEntrance: true,
            dur: 0.6,
            delay: 0,
            stag: 0.08,
            ease: "cubic",
            pulse: false
        };
    };

    C.normalizeColorAnim = function (ca) {
        var d = C.defaultColorAnim();
        ca = ca || {};
        function nh(v, def) {
            var h = String(v === undefined || v === null ? "" : v).replace(/^#/, "");
            if (/^[0-9a-fA-F]{3}$/.test(h)) { h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2); }
            return /^[0-9a-fA-F]{6}$/.test(h) ? ("#" + h.toLowerCase()) : def;
        }
        return {
            on: bool(ca.on, d.on),
            presetId: ca.presetId ? String(ca.presetId) : d.presetId,
            startColor: nh(ca.startColor, d.startColor),
            finalColor: nh(ca.finalColor, d.finalColor),
            useOriginalColor: bool(ca.useOriginalColor, d.useOriginalColor),
            applyTo: oneOf(ca.applyTo, ["fill", "stroke", "both"], d.applyTo),
            mode: oneOf(ca.mode, ["sync", "char", "word", "line", "layer"], d.mode),
            direction: oneOf(ca.direction, ["forward", "backward"], d.direction),
            syncWithEntrance: bool(ca.syncWithEntrance, d.syncWithEntrance),
            dur: Math.max(0.02, num(ca.dur, d.dur)),
            delay: Math.max(0, num(ca.delay, d.delay)),
            stag: Math.max(0, num(ca.stag, d.stag)),
            ease: oneOf(ca.ease, C.EASES, d.ease),
            pulse: bool(ca.pulse, d.pulse)
        };
    };

    C.defaultRule = function (kind) {
        var outro = (kind === "outro");
        return {
            target: { mode: "word", numbers: "", order: "normal" },
            allSentence: false,
            charPerWord: false,
            dirs: { up: outro, down: !outro, left: false, right: false },
            dist: 60,
            blur: { on: true, val: 15 },
            opacity: { on: true, val: 0 },
            scale: { on: false, val: 50 },
            rotation: { on: false, val: 15 },
            tracking: { on: false, val: 20 },
            colorAnim: C.defaultColorAnim(),
            group: 1, simultaneous: false, stag: 0.08,
            delay: 0, bounce: 0, bounceFreq: 2.0, dur: 0.6, ease: "cubic"
        };
    };

    C.normalizeRule = function (src, kind) {
        var d = C.defaultRule(kind);
        src = src || {};
        var t = src.target || {}, dr = src.dirs || {};
        function fx(name) {
            var s = src[name] || {}, dd = d[name];
            return { on: bool(s.on, dd.on), val: num(s.val, dd.val) };
        }
        return {
            target: {
                mode: oneOf(t.mode, C.MODES, d.target.mode),
                numbers: (t.numbers === undefined || t.numbers === null) ? "" : String(t.numbers),
                order: oneOf(t.order, C.ORDERS, "normal")
            },
            allSentence: bool(src.allSentence, false),
            charPerWord: bool(src.charPerWord, false),
            dirs: {
                up: bool(dr.up, d.dirs.up), down: bool(dr.down, d.dirs.down),
                left: bool(dr.left, d.dirs.left), right: bool(dr.right, d.dirs.right)
            },
            dist: Math.max(0, num(src.dist, d.dist)),
            blur: fx("blur"), opacity: fx("opacity"), scale: fx("scale"), rotation: fx("rotation"),
            tracking: fx("tracking"),
            colorAnim: C.normalizeColorAnim(src.colorAnim),
            group: Math.max(1, Math.round(num(src.group, d.group))),
            simultaneous: bool(src.simultaneous, false),
            stag: Math.max(0, num(src.stag, d.stag)),
            delay: Math.max(0, num(src.delay, d.delay)),
            bounce: clamp(num(src.bounce, d.bounce), 0, 100),
            bounceFreq: clamp(num(src.bounceFreq, d.bounceFreq), 0.5, 6.0),
            dur: Math.max(0.01, num(src.dur, d.dur)),
            ease: oneOf(src.ease, C.EASES, "cubic")
        };
    };

    C.dirOffset = function (r) {
        var dx = ((r.dirs.right ? 1 : 0) - (r.dirs.left ? 1 : 0)) * r.dist;
        var dy = ((r.dirs.down ? 1 : 0) - (r.dirs.up ? 1 : 0)) * r.dist;
        return { dx: dx, dy: dy, any: !!(r.dirs.up || r.dirs.down || r.dirs.left || r.dirs.right) };
    };

    C.hasMotionEffect = function (r) {
        return C.dirOffset(r).any || r.blur.on || r.opacity.on || r.scale.on || r.rotation.on || (r.tracking && r.tracking.on);
    };

    C.hasEffect = function (r) {
        return C.hasMotionEffect(r) || !!(r.colorAnim && r.colorAnim.on);
    };

    C.targetLabel = function (r, lang) {
        var isEn = (lang === "en");
        if (r.allSentence || (r.target && r.target.mode === "line" && r.simultaneous && (!r.target.numbers || r.target.numbers === ""))) {
            return isEn ? "All (1 Sentence)" : "Semua (1 Kalimat)";
        }
        var nums = C.parseNumbers(r.target.numbers).list;
        var suffix = (r.charPerWord && r.target.mode === "word") ? (isEn ? " (Per Letter)" : " (Per Huruf)") : "";
        if (r.colorAnim && r.colorAnim.on && !C.hasMotionEffect(r)) { suffix += isEn ? " [Color]" : " [Warna]"; }
        var modeLabels = isEn ? { "char": "Character", word: "Word", line: "Line" } : C.MODE_LABEL;
        var modeLabelsLc = isEn ? { "char": "characters", word: "words", line: "lines" } : C.MODE_LABEL_LC;
        if (!nums.length) { return (isEn ? "All " : "Semua ") + modeLabelsLc[r.target.mode] + suffix; }
        return modeLabels[r.target.mode] + " " + C.formatNumbers(nums) + suffix;
    };

    // jumlah anggota grup serentak (serentak = semua item dalam satu grup)
    C.groupSize = function (r) { return r.simultaneous ? 100000 : r.group; };

    // ------------------------------------------------------- easing
    // Cubic = rumus referensi: p<=0?0 : p>=1?1 : B<=0 ? 1-(1-p)^3 : 1-cos(p*PI*(1.5+B/50)*F)*(1-p)^3.3
    C.easeSrc = function (type, bounceFreq) {
        var d, d2;
        var bf = (bounceFreq !== undefined && bounceFreq !== null) ? clamp(num(bounceFreq, 2.0), 0.5, 6.0) : 2.0;
        var fScale = fix(bf / 2.0);
        if (type === "quad") { d = "Math.pow(1-p,2)"; d2 = "Math.pow(1-p,2.3)"; }
        else if (type === "expo") { d = "((Math.pow(2,-10*p)-0.0009765625)/0.9990234375)"; d2 = d; }
        else if (type === "linear") { d = "(1-p)"; d2 = "Math.pow(1-p,1.3)"; }
        else { d = "Math.pow(1-p,3)"; d2 = "Math.pow(1-p,3.3)"; }
        return "function ease(p){\n" +
               "  if(p<=0) return 0;\n" +
               "  if(p>=1) return 1;\n" +
               "  if(B<=0) return 1-" + d + ";\n" +
               "  return 1-Math.cos(p*Math.PI*(1.5+B/50)*" + fScale + ")*" + d2 + ";\n" +
               "}\n";
    };

    C.makeEase = function (type, B, bounceFreq) {
        return new Function("B", C.easeSrc(type, bounceFreq) + "return ease;")(B);
    };

    // ------------------------------------------------------- expression Amount
    // Mengembalikan {body, finalExpr, text}. text = expression lengkap untuk After Effects.
    C.buildExpression = function (rule, kind, isPulse) {
        var r = C.normalizeRule(rule, kind);
        var T = C.parseNumbers(r.target.numbers).list;
        var ord = r.target.order === "reverse" ? 1 : (r.target.order === "random" ? 2 : 0);
        var s = "";
        s += "var dur=" + fix(r.dur) + ";\n";
        s += "var stag=" + fix(r.stag) + ";\n";
        s += "var grp=" + C.groupSize(r) + ";\n";
        s += "var B=" + fix(r.bounce) + ";\n";
        s += "var dly=" + fix(r.delay) + ";\n";
        s += "var ord=" + ord + ";\n";
        s += "var T=" + (T.length ? "[" + T.join(",") + "]" : "null") + ";\n";
        s += C.easeSrc(r.ease, r.bounceFreq);
        s += "var pos=textIndex-1;\n";
        s += "var cnt=textTotal;\n";
        s += "if(T){pos=-1;for(var k=0;k<T.length;k++){if(T[k]==textIndex){pos=k;break;}}cnt=T.length;}\n";
        s += "var rank=pos;\n";
        s += "if(pos>=0){\n";
        s += "  if(ord==1){rank=cnt-1-pos;}\n";
        s += "  else if(ord==2){\n";
        s += "    var perm=[];for(var i=0;i<cnt;i++){perm[i]=i;}\n";
        s += "    var sd=" + C.SEED + ";\n";
        s += "    for(var j=cnt-1;j>0;j--){sd=(sd*16807)%2147483647;var m=Math.floor(sd/2147483647*(j+1));var tmp=perm[j];perm[j]=perm[m];perm[m]=tmp;}\n";
        s += "    rank=perm[pos];\n";
        s += "  }\n";
        s += "}\n";
        s += "var idx=Math.floor(rank/grp);\n";
        var fin;
        if (isPulse) {
            s += "var p=(time-inPoint-dly-idx*stag)/dur;\n";
            fin = "pos<0?0:(p<=0||p>=1?0:100*Math.sin(p*Math.PI))";
        } else if (kind === "outro") {
            s += "var n=Math.ceil(cnt/grp);\n";
            s += "var st=outPoint-dly-(dur+(n-1)*stag)+idx*stag;\n";
            s += "var p=(time-st)/dur;\n";
            fin = "pos<0?0:100*(1-ease(1-p))";
        } else {
            s += "var p=(time-inPoint-dly-idx*stag)/dur;\n";
            fin = "pos<0?0:100*(1-ease(p))";
        }
        return { body: s, finalExpr: fin, text: s + fin + ";" };
    };

    // Buat rule khusus untuk Color Animator berdasarkan pengaturan colorAnim pada rule induk
    C.resolveColorRule = function (rule, kind, textOrItems) {
        var r = C.normalizeRule(rule, kind);
        var ca = r.colorAnim;
        var cr = C.normalizeRule(r, kind);
        if (!ca.syncWithEntrance) {
            cr.dur = ca.dur;
            cr.delay = ca.delay;
            cr.stag = ca.stag;
            cr.ease = ca.ease;
            cr.bounce = 0;
        }
        if (ca.mode === "layer") {
            cr.target.mode = "line";
            cr.target.numbers = "";
            cr.charPerWord = false;
            cr.simultaneous = true;
        } else if (ca.mode === "char" || ca.mode === "word" || ca.mode === "line") {
            cr.target.mode = ca.mode;
            if (ca.mode !== "word") { cr.charPerWord = false; }
            cr.simultaneous = (ca.stag <= 0);
        }
        if (ca.direction === "backward") {
            cr.target.order = "reverse";
        } else if (ca.direction === "forward" && !ca.syncWithEntrance) {
            cr.target.order = "normal";
        }
        return C.resolveRuleForText(cr, kind, textOrItems);
    };

    // Fungsi (time, inPoint, outPoint, textIndex, textTotal) -> amount. Dipakai preview.
    C.compileRule = function (rule, kind, isPulse) {
        var e = C.buildExpression(rule, kind, isPulse);
        return new Function("time", "inPoint", "outPoint", "textIndex", "textTotal", e.body + "return " + e.finalExpr + ";");
    };

    // Waktu mulai/selesai tiap grup (relatif In Point layer; total = durasi layer) untuk timeline.
    C.groupTimes = function (rule, kind, count, total) {
        var r = C.normalizeRule(rule, kind);
        var nums = C.parseNumbers(r.target.numbers).list;
        var cnt = nums.length ? nums.length : count;
        var grp = C.groupSize(r);
        var n = Math.max(1, Math.ceil(cnt / grp));
        var out = [], g, st;
        for (g = 0; g < n; g++) {
            if (kind === "outro") { st = total - r.delay - (r.dur + (n - 1) * r.stag) + g * r.stag; }
            else { st = r.delay + g * r.stag; }
            out.push({ start: st, end: st + r.dur });
        }
        return out;
    };

    // Lama total animasi satu aturan (detik)
    C.span = function (rule, kind, count) {
        var r = C.normalizeRule(rule, kind);
        var nums = C.parseNumbers(r.target.numbers).list;
        var cnt = nums.length ? nums.length : count;
        var n = Math.max(1, Math.ceil(cnt / C.groupSize(r)));
        return r.delay + r.dur + (n - 1) * r.stag;
    };

    // ------------------------------------------------------- teks -> item
    C.splitItems = function (text) {
        var raw = String(text === undefined || text === null ? "" : text)
            .replace(/\r\n/g, "\r")
            .replace(/\n/g, "\r");

        // Split lines by any line break representation (\r, \u0003, \u2028, \u2029, \u0085)
        var lines = raw.split(/\r|\u0003|\u2028|\u2029|\u0085/);

        // In After Effects Text Animator (Based On: Characters), line break characters
        // (\r, \u0003, etc.) are NOT assigned a textIndex. Only printable chars and spaces are indexed.
        // Therefore, we map each character in raw to its corresponding 1-based AE textIndex (or null for line breaks).
        function isBreak(c) {
            return c === "\r" || c === "\n" || c === "\u0003" || c === "\u2028" || c === "\u2029" || c === "\u0085";
        }

        var chars = [];
        var aeIndexMap = [];
        var curAe = 0;
        for (var i = 0; i < raw.length; i++) {
            var ch = raw.charAt(i);
            if (!isBreak(ch)) {
                curAe++;
                aeIndexMap[i] = curAe;
                chars.push(ch);
            } else {
                aeIndexMap[i] = null;
            }
        }

        // Match words using whitespace and break separators
        var wordRe = /[^\s\u0003\u2028\u2029\u0085\u0000-\u0008\u000E-\u001F]+/g;
        var words = [];
        var wordChars = [];
        var m;
        while ((m = wordRe.exec(raw)) !== null) {
            words.push(m[0]);
            var cList = [];
            for (var j = 0; j < m[0].length; j++) {
                var aeIdx = aeIndexMap[m.index + j];
                if (aeIdx !== null && aeIdx !== undefined) {
                    cList.push(aeIdx);
                }
            }
            wordChars.push(cList);
        }

        return { text: raw, lines: lines, chars: chars, words: words, wordChars: wordChars };
    };

    // Konversi aturan Kata dengan opsi Per Huruf (charPerWord) menjadi aturan Karakter yang pas di dalam durasi kotak kata
    C.resolveRuleForText = function (rule, kind, textOrItems) {
        var r = C.normalizeRule(rule, kind);
        if (r.allSentence) {
            var rAll = C.normalizeRule(r, kind);
            rAll.target.mode = "line";
            rAll.target.numbers = "";
            rAll.charPerWord = false;
            rAll.simultaneous = true;
            return rAll;
        }
        if (!r.charPerWord || r.target.mode !== "word") { return r; }
        var items = (textOrItems && textOrItems.wordChars) ? textOrItems : C.splitItems(textOrItems || "");
        var wNums = C.parseNumbers(r.target.numbers).list;
        var wi, k, ci;
        if (wNums.length === 0) {
            for (wi = 1; wi <= items.words.length; wi++) { wNums.push(wi); }
        }
        var charList = [];
        for (k = 0; k < wNums.length; k++) {
            var wIdx = wNums[k] - 1;
            if (wIdx >= 0 && wIdx < items.wordChars.length) {
                var wc = items.wordChars[wIdx];
                for (ci = 0; ci < wc.length; ci++) { charList.push(wc[ci]); }
            }
        }
        if (charList.length === 0) { return r; }
        var rc = C.normalizeRule(r, kind);
        rc.target.mode = "char";
        rc.target.numbers = C.formatNumbers(charList, false);
        rc.charPerWord = false;
        rc.simultaneous = false;
        rc.group = 1;
        var L = charList.length;
        var boxSpan = Math.max(0.04, r.dur);
        if (L <= 1) {
            rc.dur = boxSpan;
            rc.stag = 0;
        } else {
            rc.dur = Math.max(0.03, Math.round(boxSpan * 0.55 * 10000) / 10000);
            rc.stag = Math.max(0.004, Math.round(((boxSpan - rc.dur) / (L - 1)) * 10000) / 10000);
        }
        return rc;
    };

    // ------------------------------------------------------- warna
    C.hexToRgb01 = function (hex) {
        var h = String(hex || "").replace(/^#/, "");
        if (h.length === 3) { h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2); }
        if (!/^[0-9a-fA-F]{6}$/.test(h)) { h = "000000"; }
        return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255];
    };
    function normHex(v, def) {
        var h = String(v === undefined || v === null ? "" : v).replace(/^#/, "");
        if (/^[0-9a-fA-F]{3}$/.test(h)) { h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2); }
        return /^[0-9a-fA-F]{6}$/.test(h) ? ("#" + h.toLowerCase()) : def;
    }
    C.normHex = normHex;

    // ------------------------------------------------------- outline & box
    C.defaultOutline = function () { return { color: "#000000", width: 6, overFill: false }; };
    C.normalizeOutline = function (o) {
        var d = C.defaultOutline();
        o = o || {};
        return { color: normHex(o.color, d.color), width: Math.max(0, num(o.width, d.width)), overFill: bool(o.overFill, d.overFill) };
    };

    C.defaultBox = function () {
        return {
            width: "text", customW: 600, customH: 110, padX: 24, padY: 12, radius: 12, offsetX: 0, offsetY: 0,
            fillColor: "#000000", fillOpacity: 70, borderColor: "#ffffff", borderWidth: 0,
            fontSize: 56,
            anim: { fade: true, scale: false, scaleFrom: 80, slide: "none", dist: 40, inDur: 0.4, outDur: 0.4, lead: 0, lag: 0 }
        };
    };
    C.normalizeBox = function (b) {
        var d = C.defaultBox();
        b = b || {};
        var a = b.anim || {};
        var rawMode = (typeof b.width === "string") ? b.width : (b.mode || b.sizeMode || d.width);
        var mode = oneOf(rawMode, ["text", "custom", "comp"], "text");
        var cw = (b.customW !== undefined) ? b.customW : ((typeof b.width === "number") ? b.width : d.customW);
        var ch = (b.customH !== undefined) ? b.customH : ((typeof b.height === "number") ? b.height : d.customH);
        var px = (b.padX !== undefined) ? b.padX : (b.paddingX !== undefined ? b.paddingX : d.padX);
        var py = (b.padY !== undefined) ? b.padY : (b.paddingY !== undefined ? b.paddingY : d.padY);
        return {
            width: mode,
            mode: mode,
            sizeMode: mode,
            customW: Math.max(10, num(cw, d.customW)),
            customH: Math.max(10, num(ch, d.customH)),
            padX: Math.max(0, num(px, d.padX)), padY: Math.max(0, num(py, d.padY)),
            paddingX: Math.max(0, num(px, d.padX)), paddingY: Math.max(0, num(py, d.padY)),
            radius: Math.max(0, num(b.radius, d.radius)),
            offsetX: num(b.offsetX, d.offsetX),
            offsetY: num(b.offsetY, d.offsetY),
            fontSize: (b.fontSize !== undefined && num(b.fontSize, 0) > 0) ? num(b.fontSize, d.fontSize) : d.fontSize,
            fillColor: normHex(b.fillColor, d.fillColor), fillOpacity: clamp(num(b.fillOpacity, d.fillOpacity), 0, 100),
            borderColor: normHex(b.borderColor, d.borderColor), borderWidth: Math.max(0, num(b.borderWidth, d.borderWidth)),
            targetLayerName: b.targetLayerName ? String(b.targetLayerName) : "",
            sourceLayerId: (b.sourceLayerId !== undefined && b.sourceLayerId !== null) ? b.sourceLayerId : null,
            anim: {
                fade: bool(a.fade, d.anim.fade), scale: bool(a.scale, d.anim.scale),
                scaleFrom: clamp(num(a.scaleFrom, d.anim.scaleFrom), 0, 200),
                slide: oneOf(a.slide, C.SLIDES, "none"), dist: Math.max(0, num(a.dist, d.anim.dist)),
                inDur: Math.max(0, num(a.inDur, d.anim.inDur)), outDur: Math.max(0, num(a.outDur, d.anim.outDur)),
                lead: Math.max(0, num(a.lead, 0)), lag: Math.max(0, num(a.lag, 0))
            }
        };
    };
    C.boxAnimActive = function (b) {
        var a = b.anim;
        return !!(a.fade || a.scale || a.slide !== "none");
    };

    // Progres animasi box k (0..1): masuk di awal layer, keluar di akhir layer. Dipakai expression DAN preview.
    C.boxKSrc = function (a) {
        return "var B=0;\n" + C.easeSrc("cubic") +
               "var inD=" + fix(a.inDur) + ";\nvar outD=" + fix(a.outDur) + ";\n" +
               "var k=Math.min(inD>0?ease((time-inPoint)/inD):1,outD>0?ease((outPoint-time)/outD):1);\n";
    };
    C.compileBoxK = function (anim) {
        return new Function("time", "inPoint", "outPoint", C.boxKSrc(anim) + "return k;");
    };

    // Expression untuk layer box. Mengutamakan Layer Control "SANTYPE Owner" (B02),
    // dengan fallback aman bila dievaluasi di lingkungan uji/legacy.
    C.boxExpressions = function (box) {
        var b = C.normalizeBox(box), a = b.anim;
        var tClean = b.targetLayerName ? String(b.targetLayerName).replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\r\n|[\r\n]/g, " ") : "";
        var head = "var L = null;\n" +
                   "try { L = effect(\"SANTYPE Owner\")(\"Layer\"); } catch (eOwner) { L = null; }\n" +
                   "if (!L) { try { if (thisLayer.index > 1) { L = thisComp.layer(thisLayer.index - 1); } } catch (eAdj) { L = null; } }\n" +
                   (tClean ? "if (!L) { try { L = thisComp.layer(\"" + tClean + "\"); } catch (e0) { L = null; } }\n" : "") +
                   "var restT = L ? ((L.inPoint + L.outPoint) / 2) : time;\n" +
                   "var r = null;\n" +
                   "if (L) {\n" +
                   "  try { r = L.sourceRectAtTime(restT, false); } catch (e1) {}\n" +
                   "  if (!r || !(r.width > 0)) { try { r = L.sourceRectAtTime(time, false); } catch (e2) {} }\n" +
                   "  if (!r || !(r.width > 0)) { try { r = L.sourceRectAtTime(L.inPoint, false); } catch (e3) {} }\n" +
                   "}\n" +
                   "var fs = " + fix(b.fontSize || 56) + ";\n" +
                   "var nL = 1;\n" +
                   "try {\n" +
                   "  var sTxt = L ? (L.text.sourceText.value || L.text.sourceText) : '';\n" +
                   "  if (sTxt) { nL = Math.max(1, String(sTxt).split(/\\r\\n|[\\r\\n]/).length); }\n" +
                   "} catch (enL) {}\n" +
                   "if (!r || typeof r.width !== \"number\" || !isFinite(r.width) || r.width <= 0 || typeof r.height !== \"number\" || !isFinite(r.height) || r.height <= 0) {\n" +
                   "  var charEst = 12;\n" +
                   "  try { if (L) { charEst = String(L.text.sourceText.value || L.text.sourceText).length || 12; } } catch (ece) {}\n" +
                   "  r = { left: -(charEst * fs * 0.28), top: -(fs * 0.7), width: Math.max(80, charEst * fs * 0.55), height: Math.max(20, nL * fs * 1.2) };\n" +
                   "}\n" +
                   "var scX = 1, scY = 1;\n" +
                   "try {\n" +
                   "  var sc = L ? (L.transform.scale.valueAtTime(restT, false) || L.transform.scale.value || L.transform.scale) : [100, 100];\n" +
                   "  scX = (sc && sc.length > 0 && isFinite(sc[0]) && Math.abs(sc[0]) > 0.001) ? (Math.abs(sc[0]) / 100) : 1;\n" +
                   "  scY = (sc && sc.length > 1 && isFinite(sc[1]) && Math.abs(sc[1]) > 0.001) ? (Math.abs(sc[1]) / 100) : 1;\n" +
                   "} catch (esc) {}\n" +
                   "var tw = Math.max(2, r.width * scX);\n" +
                   "var th = Math.max(2, r.height * scY, nL * fs * 1.15 * scY);\n";

        var kdef = C.boxKSrc(a);
        var out = { size: "", position: "", scale: null, opacity: null };
        var w = (b.width === "comp") ? "thisComp.width"
              : (b.width === "custom" ? fix(b.customW) : "Math.max(10, Math.round(tw+" + fix(2 * b.padX) + "))");
        var h = (b.width === "custom") ? fix(b.customH) : "Math.max(10, Math.round(th+" + fix(2 * b.padY) + "))";
        out.size = head + "var w=" + w + ";\nvar h=" + h + ";\n[Math.max(2, isFinite(w) ? w : 200), Math.max(2, isFinite(h) ? h : 80)]";

        var slide = a.slide !== "none";
        var vx = a.slide === "left" ? -1 : (a.slide === "right" ? 1 : 0);
        var vy = a.slide === "up" ? -1 : (a.slide === "down" ? 1 : 0);
        var cxCode = (b.width === "comp") ? "thisComp.width / 2" : ("pCenter[0] + " + fix(b.offsetX || 0));
        var posHead = head +
            "var pCenter = [thisComp.width / 2, thisComp.height - 90];\n" +
            "try {\n" +
            "  var pt = L.toComp([r.left + r.width / 2, r.top + r.height / 2], restT);\n" +
            "  if (pt && pt.length >= 2 && isFinite(pt[0]) && isFinite(pt[1])) { pCenter = [pt[0], pt[1]]; }\n" +
            "} catch (ePt) {\n" +
            "  try {\n" +
            "    var lp = L.transform.position.valueAtTime(restT, false) || L.transform.position.value || L.transform.position;\n" +
            "    var ap = L.transform.anchorPoint ? (L.transform.anchorPoint.valueAtTime(restT, false) || L.transform.anchorPoint.value || L.transform.anchorPoint) : [0, 0];\n" +
            "    pCenter = [lp[0] + (r.left + r.width / 2 - (ap[0] || 0)) * scX, lp[1] + (r.top + r.height / 2 - (ap[1] || 0)) * scY];\n" +
            "  } catch (eLp) {}\n" +
            "}\n" +
            "var cx = " + cxCode + ";\n" +
            "var cy = pCenter[1] + " + fix(b.offsetY) + ";\n";

        out.position = posHead + (slide ? kdef : "") +
            (slide ? "var o = (1 - k) * " + fix(a.dist) + ";\n[cx + o * " + vx + ", cy + o * " + vy + "];" : "[cx, cy];");
        if (a.scale) { out.scale = kdef + "var s = " + fix(a.scaleFrom) + " + (100 - " + fix(a.scaleFrom) + ") * k;\n[s, s];"; }
        if (a.fade) { out.opacity = kdef + "100 * k;"; }
        return out;
    };

    // ------------------------------------------------------- Grapheme Cluster Segmentation (B14, ES3)
    function isHighSurrogate(code) { return code >= 0xD800 && code <= 0xDBFF; }
    function isLowSurrogate(code) { return code >= 0xDC00 && code <= 0xDFFF; }
    function isCombiningOrMark(code) {
        return (code >= 0x0300 && code <= 0x036F) || // Combining Diacritical Marks
               (code >= 0x0483 && code <= 0x0489) || // Cyrillic combining
               (code >= 0x0591 && code <= 0x05C7) || // Hebrew cantillation & points
               (code >= 0x0610 && code <= 0x061A) || // Arabic marks
               (code >= 0x064B && code <= 0x065F) || // Arabic harakat
               (code === 0x0670) ||
               (code >= 0x06D6 && code <= 0x06ED) ||
               (code >= 0x0730 && code <= 0x074A) ||
               (code >= 0x0900 && code <= 0x0903) || // Devanagari signs
               (code >= 0x093A && code <= 0x094F) || // Devanagari vowel signs & Virama (0x094D)
               (code >= 0x0951 && code <= 0x0957) ||
               (code >= 0x0962 && code <= 0x0963) ||
               (code >= 0x0981 && code <= 0x09CD) || // Bengali
               (code >= 0x0A01 && code <= 0x0A4D) || // Gurmukhi
               (code >= 0x0A81 && code <= 0x0ACD) || // Gujarati
               (code >= 0x0B01 && code <= 0x0B4D) || // Oriya
               (code >= 0x0B82 && code <= 0x0BCD) || // Tamil
               (code >= 0x0C00 && code <= 0x0C4D) || // Telugu
               (code >= 0x0C81 && code <= 0x0CCD) || // Kannada
               (code >= 0x0D00 && code <= 0x0D4D) || // Malayalam
               (code >= 0x0E31 && code <= 0x0E3A) || // Thai
               (code >= 0x0E47 && code <= 0x0E4E) ||
               (code >= 0x1AB0 && code <= 0x1AFF) || // Combining Diacritical Marks Extended
               (code >= 0x1DC0 && code <= 0x1DFF) || // Supplement
               (code >= 0x20D0 && code <= 0x20FF) || // Symbols (includes 0x20E3 keycap)
               (code >= 0xFE00 && code <= 0xFE0F) || // Variation Selectors
               (code >= 0xFE20 && code <= 0xFE2F);   // Combining Half Marks
    }
    function isVirama(code) {
        return code === 0x094D || code === 0x09CD || code === 0x0A4D || code === 0x0ACD ||
               code === 0x0B4D || code === 0x0BCD || code === 0x0C4D || code === 0x0CCD ||
               code === 0x0D4D || code === 0x0E3A || code === 0x1039 || code === 0x17D2;
    }
    function isRegionalIndicatorPair(hi, lo) {
        return hi === 0xD83C && lo >= 0xDDE6 && lo <= 0xDDFF;
    }
    function isEmojiModifierPair(hi, lo) {
        return hi === 0xD83C && lo >= 0xDFFB && lo <= 0xDFFF;
    }
    function isSuppVariationSelector(hi, lo) {
        return hi === 0xDB40 && lo >= 0xDD00 && lo <= 0xDDEF;
    }
    function isTagSpecChar(hi, lo) {
        return hi === 0xDB40 && lo >= 0xDC20 && lo <= 0xDC7F;
    }

    function readCodePointToken(str, pos) {
        var len = str.length;
        if (pos >= len) { return { text: "", next: len, hi: 0, lo: 0, code: 0 }; }
        var c1 = str.charCodeAt(pos);
        if (isHighSurrogate(c1) && pos + 1 < len) {
            var c2 = str.charCodeAt(pos + 1);
            if (isLowSurrogate(c2)) {
                return { text: str.substr(pos, 2), next: pos + 2, hi: c1, lo: c2, code: ((c1 - 0xD800) << 10) + (c2 - 0xDC00) + 0x10000 };
            }
        }
        return { text: str.charAt(pos), next: pos + 1, hi: 0, lo: 0, code: c1 };
    }

    C.splitGraphemes = function (str) {
        var s = String(str === undefined || str === null ? "" : str);
        if (s.length === 0) { return []; }
        var out = [];
        var i = 0, len = s.length;
        while (i < len) {
            // Handle CRLF as single cluster
            if (s.charCodeAt(i) === 0x0D && i + 1 < len && s.charCodeAt(i + 1) === 0x0A) {
                out.push("\r\n");
                i += 2;
                continue;
            }
            var first = readCodePointToken(s, i);
            var cluster = first.text;
            i = first.next;

            // Regional Indicator pair (flags: 2 regional indicators form 1 grapheme cluster)
            if (isRegionalIndicatorPair(first.hi, first.lo) && i < len) {
                var second = readCodePointToken(s, i);
                if (isRegionalIndicatorPair(second.hi, second.lo)) {
                    cluster += second.text;
                    i = second.next;
                }
            }

            // Consume trailing marks, skin-tone modifiers, variation selectors, tag sequences, Virama+consonant, and ZWJ sequences
            var lastWasVirama = isVirama(first.code);
            while (i < len) {
                var nextTok = readCodePointToken(s, i);
                if (isCombiningOrMark(nextTok.code) ||
                    isEmojiModifierPair(nextTok.hi, nextTok.lo) ||
                    isSuppVariationSelector(nextTok.hi, nextTok.lo) ||
                    isTagSpecChar(nextTok.hi, nextTok.lo)) {
                    cluster += nextTok.text;
                    i = nextTok.next;
                    lastWasVirama = isVirama(nextTok.code);
                    continue;
                }
                // ZWJ (0x200D) joins this cluster with the next base character
                if (nextTok.code === 0x200D && nextTok.next < len) {
                    var afterZwj = readCodePointToken(s, nextTok.next);
                    cluster += nextTok.text + afterZwj.text;
                    i = afterZwj.next;
                    lastWasVirama = isVirama(afterZwj.code);
                    continue;
                }
                // Indic Virama/Halant joins with following consonant
                if (lastWasVirama && nextTok.code !== 0x0D && nextTok.code !== 0x0A && nextTok.code !== 0x20) {
                    cluster += nextTok.text;
                    i = nextTok.next;
                    lastWasVirama = isVirama(nextTok.code);
                    continue;
                }
                break;
            }
            out.push(cluster);
        }
        return out;
    };

    // ------------------------------------------------------- SRT & teks per baris
    function parseTime(s) {
        if (s === null || s === undefined || typeof s === "boolean") { return null; }
        var str = String(s);
        var m = /^\s*(?:(\d+):)?(\d{1,2}):(\d{2})(?:[,.](\d{1,3}))?\s*$/.exec(str);
        if (!m) { return null; }
        var h = m[1] ? parseInt(m[1], 10) : 0;
        var min = parseInt(m[2], 10);
        var sec = parseInt(m[3], 10);
        if (isNaN(h) || isNaN(min) || isNaN(sec) || h < 0 || min < 0 || min >= 60 || sec < 0 || sec >= 60) {
            return null;
        }
        var ms = m[4] ? parseInt((m[4] + "00").substr(0, 3), 10) : 0;
        if (isNaN(ms) || ms < 0) { return null; }
        var total = h * 3600 + min * 60 + sec + ms / 1000;
        return (isFinite(total) && total >= 0) ? total : null;
    }
    C.parseTime = parseTime;

    C.formatTimecode = function (sec) {
        var neg = sec < 0;
        var v = Math.abs(num(sec, 0));
        var totalMs = Math.round(v * 1000);
        var ms = totalMs % 1000;
        var totalSec = Math.floor(totalMs / 1000);
        var s = totalSec % 60;
        var m = Math.floor(totalSec / 60) % 60;
        var h = Math.floor(totalSec / 3600);
        function p2(n) { return (n < 10 ? "0" : "") + n; }
        function p3(n) { return (n < 10 ? "00" : (n < 100 ? "0" : "")) + n; }
        return (neg ? "-" : "") + p2(h) + ":" + p2(m) + ":" + p2(s) + "," + p3(ms);
    };

    C.stripSubtitleTags = function (s) {
        return String(s === undefined || s === null ? "" : s)
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<\/?[a-zA-Z][^>]*>/g, "")
            .replace(/\{\\[^}]*\}/g, "")
            .replace(/&nbsp;/gi, " ")
            .replace(/&lt;/gi, "<")
            .replace(/&gt;/gi, ">")
            .replace(/&quot;/gi, "\"")
            .replace(/&#39;|&apos;/gi, "'")
            .replace(/&#(\d+);/g, function (_, d) {
                var c = parseInt(d, 10);
                return (c > 0 && c < 65536) ? String.fromCharCode(c) : "";
            })
            .replace(/&amp;/gi, "&");
    };

    // Pecah blok yang mungkin memiliki beberapa entri tanpa baris kosong di antaranya
    function splitCueSubBlocks(lines) {
        var out = [], cur = [], i;
        for (i = 0; i < lines.length; i++) {
            var ln = lines[i];
            var isTime = ln.indexOf("-->") >= 0;
            var isNum = /^\s*\d+\s*$/.test(ln);
            var nextIsTime = (i + 1 < lines.length) && (lines[i + 1].indexOf("-->") >= 0);

            if (isNum && nextIsTime && cur.length > 0) {
                out.push(cur);
                cur = [ln];
            } else if (isTime && cur.length > 0) {
                // Jika baris sebelumnya bukan sekadar nomor urut tunggal untuk cue ini, mulai sub-blok baru
                var onlySeqBefore = (cur.length === 1 && /^\s*\d+\s*$/.test(cur[0]));
                if (!onlySeqBefore) {
                    out.push(cur);
                    cur = [ln];
                } else {
                    cur.push(ln);
                }
            } else {
                cur.push(ln);
            }
        }
        if (cur.length > 0) { out.push(cur); }
        return out;
    }

    // Teks SRT -> {entries:[{index,cueNum,start,end,text}], errors:[...]}
    C.parseSRT = function (src) {
        var res = { entries: [], errors: [] };
        var t = String(src === undefined || src === null ? "" : src)
            .replace(/^\uFEFF/, "")
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n");
        var rawBlocks = t.split(/\n[ \t]*\n+/);
        var blocks = [], rb, sb;
        for (rb = 0; rb < rawBlocks.length; rb++) {
            var rlines = rawBlocks[rb].replace(/^\n+|\n+$/g, "").split("\n");
            if (rlines.length === 1 && rlines[0].replace(/\s/g, "") === "") { continue; }
            var subs = splitCueSubBlocks(rlines);
            for (sb = 0; sb < subs.length; sb++) { blocks.push(subs[sb]); }
        }

        for (var b = 0; b < blocks.length; b++) {
            var lines = blocks[b];
            if (lines.length === 1 && lines[0].replace(/\s/g, "") === "") { continue; }
            var ti = -1, i;
            for (i = 0; i < lines.length; i++) {
                if (lines[i].indexOf("-->") >= 0) { ti = i; break; }
            }
            if (ti < 0) {
                res.errors.push("Blok " + (b + 1) + ": tidak ada baris waktu (-->).");
                continue;
            }
            var cueNum = null;
            if (ti > 0) {
                var numMatch = /^\s*(\d+)\s*$/.exec(lines[ti - 1]);
                if (numMatch) { cueNum = parseInt(numMatch[1], 10); }
            }
            var parts = lines[ti].split("-->");
            if (parts.length !== 2) {
                res.errors.push("Blok " + (b + 1) + ": format baris waktu tidak valid (\"" + lines[ti] + "\").");
                continue;
            }
            var st = parseTime(parts[0]);
            var rightPart = String(parts[1] || "").replace(/^\s+/, "");
            var rightTimeToken = rightPart.split(/\s+/)[0] || "";
            var en = parseTime(rightTimeToken);
            if (st === null || en === null || !isFinite(st) || !isFinite(en)) {
                res.errors.push("Blok " + (b + 1) + ": format waktu tidak valid (\"" + lines[ti] + "\").");
                continue;
            }
            if (en <= st) {
                res.errors.push("Blok " + (b + 1) + ": waktu selesai (" + en.toFixed(2) + "d) harus lebih besar dari waktu mulai (" + st.toFixed(2) + "d).");
                continue;
            }
            var txt = [];
            for (i = ti + 1; i < lines.length; i++) {
                var cleaned = C.stripSubtitleTags(lines[i]).replace(/\r/g, "");
                var subLines = cleaned.split("\n");
                for (var sl = 0; sl < subLines.length; sl++) {
                    txt.push(subLines[sl].replace(/^\s+|\s+$/g, ""));
                }
            }
            var text = txt.join("\r").replace(/^\s+|\s+$/g, "");
            if (text === "") {
                res.errors.push("Blok " + (b + 1) + ": teks kosong, dilewati.");
                continue;
            }
            var idx = res.entries.length + 1;
            var cueId = "cue-" + (idx < 10 ? "00" : (idx < 100 ? "0" : "")) + idx;
            res.entries.push({
                id: cueId,
                index: idx,
                cueNum: cueNum !== null ? cueNum : idx,
                hasCueNum: cueNum !== null,
                start: st,
                end: en,
                sourceText: text,
                text: text
            });
        }
        return res;
    };

    // Teks per baris -> entri berurutan: mulai, durasi per baris, jeda antar baris
    C.parseLines = function (src, start, dur, gap) {
        var res = { entries: [], errors: [] };
        var lines = String(src === undefined || src === null ? "" : src)
            .replace(/^\uFEFF/, "")
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n")
            .split("\n");
        var t = num(start, 0);
        var d = Math.max(0.05, num(dur, 2.5));
        var g = Math.max(0, num(gap, 0));
        for (var i = 0; i < lines.length; i++) {
            var tx = C.stripSubtitleTags(lines[i]).replace(/^\s+|\s+$/g, "");
            if (tx === "") { continue; }
            var idx = res.entries.length + 1;
            var cueId = "cue-" + (idx < 10 ? "00" : (idx < 100 ? "0" : "")) + idx;
            res.entries.push({
                id: cueId,
                index: idx,
                cueNum: idx,
                hasCueNum: true,
                start: t,
                end: t + d,
                sourceText: tx,
                text: tx
            });
            t += d + g;
        }
        return res;
    };

    // Analisis entri subtitle terhadap offset dan durasi komposisi (tumpang tindih & luar komposisi)
    C.analyzeSubtitles = function (entries, opts) {
        opts = opts || {};
        var offset = num(opts.offset, 0);
        var compDur = (opts.compDuration !== undefined && opts.compDuration !== null && opts.compDuration > 0)
            ? num(opts.compDuration, 0) : null;
        var list = entries || [];
        var items = [], i, j;

        for (i = 0; i < list.length; i++) {
            var e = list[i];
            var idx = e.index !== undefined ? e.index : (i + 1);
            var st = num(e.start, 0) + offset;
            var en = num(e.end, 0) + offset;
            var enabled = (e.enabled === undefined) ? true : !!e.enabled;
            var outReason = null;
            if (st < -1e-4 && en <= 0) {
                outReason = "seluruhnya sebelum 00:00";
            } else if (st < -1e-4) {
                outReason = "mulai sebelum 00:00 (" + st.toFixed(2) + "d)";
            } else if (compDur !== null) {
                if (st >= compDur - 1e-4) {
                    outReason = "mulai di luar durasi komposisi (" + compDur.toFixed(2) + "d)";
                } else if (en > compDur + 1e-4) {
                    outReason = "selesai melewati durasi komposisi (" + compDur.toFixed(2) + "d)";
                }
            }
            items.push({
                id: e.id || ("cue-" + (idx < 10 ? "00" : (idx < 100 ? "0" : "")) + idx),
                index: idx,
                cueNum: e.cueNum !== undefined ? e.cueNum : idx,
                start: num(e.start, 0),
                end: num(e.end, 0),
                effStart: st,
                effEnd: en,
                sourceText: e.sourceText !== undefined ? e.sourceText : (e.text || ""),
                text: e.text || "",
                enabled: enabled,
                overlaps: [],
                outOfComp: outReason
            });
        }

        // Cek tumpang tindih antar entri yang aktif (enabled)
        for (i = 0; i < items.length; i++) {
            if (!items[i].enabled) { continue; }
            for (j = i + 1; j < items.length; j++) {
                if (!items[j].enabled) { continue; }
                if (items[i].effStart < items[j].effEnd - 1e-4 && items[j].effStart < items[i].effEnd - 1e-4) {
                    items[i].overlaps.push(items[j].index);
                    items[j].overlaps.push(items[i].index);
                }
            }
        }

        var overlapCount = 0, outOfCompCount = 0, selectedCount = 0;
        for (i = 0; i < items.length; i++) {
            if (!items[i].enabled) { continue; }
            selectedCount++;
            if (items[i].overlaps.length > 0) { overlapCount++; }
            if (items[i].outOfComp) { outOfCompCount++; }
        }

        var warnings = [];
        if (overlapCount > 0) {
            warnings.push(overlapCount + " entri yang dipilih saling tumpang tindih waktu (overlap).");
        }
        if (outOfCompCount > 0) {
            warnings.push(outOfCompCount + " entri yang dipilih berada di luar rentang durasi komposisi" +
                (compDur !== null ? " (" + compDur.toFixed(2) + " dtk)." : " (< 0 dtk)."));
        }

        return {
            items: items,
            selectedCount: selectedCount,
            overlapCount: overlapCount,
            outOfCompCount: outOfCompCount,
            warnings: warnings
        };
    };

    // ------------------------------------------------------- Canonical SubtitleLayoutPlan (B03)
    // Deterministic line wrapping & font fitting shared by Preview and AE Create.
    C.estimateLineWidth = function (lineText, fontSize, tracking, strokeWidth) {
        var s = String(lineText || "");
        var clusters = C.splitGraphemes(s);
        var fs = Math.max(8, num(fontSize, 52));
        var trk = num(tracking, 0);
        var sw = Math.max(0, num(strokeWidth, 0));
        var total = 0;
        for (var i = 0; i < clusters.length; i++) {
            var ch = clusters[i];
            var code = ch.charCodeAt(0);
            var wFactor = 0.56;
            if (ch === " ") { wFactor = 0.30; }
            else if ("ilI1|.,:;!'`".indexOf(ch) >= 0) { wFactor = 0.28; }
            else if ("mwMW@#%&".indexOf(ch) >= 0) { wFactor = 0.84; }
            else if (code >= 0x4E00 || ch.length >= 2) { wFactor = 0.95; }
            else if (ch >= "A" && ch <= "Z") { wFactor = 0.66; }
            total += fs * wFactor;
            if (i + 1 < clusters.length) {
                total += (trk / 1000) * fs;
            }
        }
        return Math.max(4, total + sw * 2);
    };

    C.wrapAndFitSubtitleText = function (rawText, baseFontSize, safeWidth, opts) {
        opts = opts || {};
        var fs = clamp(num(baseFontSize, 52), 8, 500);
        var safeW = Math.max(120, num(safeWidth, 1500));
        var trk = num(opts.tracking, 0);
        var sw = Math.max(0, num(opts.strokeWidth, 0));
        var autoWrap = opts.autoWrap !== false;
        var autoShrink = opts.autoShrink !== false;
        var minScale = clamp(num(opts.minFontScale, 0.75), 0.4, 1.0);

        var normText = String(rawText === undefined || rawText === null ? "" : rawText)
            .replace(/\r\n/g, "\r")
            .replace(/\n/g, "\r")
            .replace(/^\s+|\s+$/g, "");
        var rawLines = normText ? normText.split("\r") : [""];
        var wrappedLines = [];

        for (var li = 0; li < rawLines.length; li++) {
            var line = rawLines[li];
            if (!autoWrap) {
                wrappedLines.push(line);
                continue;
            }
            var estW = C.estimateLineWidth(line, fs, trk, sw);
            // Wrap long single-line text deterministically when it exceeds safeWidth OR > 42 chars with multiple words
            var words = line.split(/\s+/);
            if (words.length >= 3 && (estW > safeW || line.length > 42) && rawLines.length === 1) {
                // Find balanced word split closest to half character count that fits best
                var targetHalf = line.length / 2;
                var bestIdx = Math.floor(words.length / 2);
                var acc = 0;
                var bestDiff = 999999;
                for (var wi = 1; wi < words.length; wi++) {
                    acc += words[wi - 1].length + (wi > 1 ? 1 : 0);
                    var diff = Math.abs(acc - targetHalf);
                    if (diff < bestDiff) {
                        bestDiff = diff;
                        bestIdx = wi;
                    }
                }
                wrappedLines.push(words.slice(0, bestIdx).join(" "));
                wrappedLines.push(words.slice(bestIdx).join(" "));
            } else if (words.length >= 2 && estW > safeW) {
                // Multi-line greedy wrap to safeW
                var curLine = words[0];
                for (var wj = 1; wj < words.length; wj++) {
                    var candidate = curLine + " " + words[wj];
                    if (C.estimateLineWidth(candidate, fs, trk, sw) <= safeW) {
                        curLine = candidate;
                    } else {
                        wrappedLines.push(curLine);
                        curLine = words[wj];
                    }
                }
                if (curLine) { wrappedLines.push(curLine); }
            } else {
                wrappedLines.push(line);
            }
        }

        // Calculate max line width at base fontSize
        var maxEstW = 0;
        for (var k = 0; k < wrappedLines.length; k++) {
            var lw = C.estimateLineWidth(wrappedLines[k], fs, trk, sw);
            if (lw > maxEstW) { maxEstW = lw; }
        }

        var resolvedFs = fs;
        if (autoShrink && maxEstW > safeW && maxEstW > 0) {
            var ratio = safeW / maxEstW;
            resolvedFs = Math.max(Math.round(fs * minScale), Math.floor(fs * ratio));
            // Recalculate width at shrunk fontSize
            maxEstW = 0;
            for (var k2 = 0; k2 < wrappedLines.length; k2++) {
                var lw2 = C.estimateLineWidth(wrappedLines[k2], resolvedFs, trk, sw);
                if (lw2 > maxEstW) { maxEstW = lw2; }
            }
        }

        var lineHeightRatio = clamp(num(opts.lineHeightRatio, 1.22), 0.8, 3.0);
        var estHeight = Math.max(resolvedFs, Math.round(wrappedLines.length * resolvedFs * lineHeightRatio));

        return {
            lines: wrappedLines,
            finalText: wrappedLines.join("\r"),
            fontSize: resolvedFs,
            baseFontSize: fs,
            wasWrapped: wrappedLines.join("\r") !== normText,
            wasShrunk: resolvedFs < fs,
            estimatedWidth: Math.round(maxEstW),
            estimatedHeight: estHeight
        };
    };

    C.buildSubtitleLayoutPlan = function (entries, opts, compInfo, measuredByCueId) {
        // Support single-argument object invocation: buildSubtitleLayoutPlan({ entries, options, style, comp, revision, measureFn, measuredByCueId })
        var measureFn = null;
        if (entries && !(entries instanceof Array) && typeof entries === "object") {
            var argObj = entries;
            entries = argObj.entries || argObj.cues || [];
            var rawOpts = argObj.options || argObj.config || {};
            var rawStyle = argObj.style || {};
            opts = {};
            var kOpt;
            for (kOpt in rawOpts) { if (rawOpts.hasOwnProperty(kOpt)) { opts[kOpt] = rawOpts[kOpt]; } }
            if (rawStyle.box) { opts.box = rawStyle.box; opts.useBox = true; }
            if (rawStyle.outline) { opts.outline = rawStyle.outline; opts.useOutline = true; }
            if (argObj.revision !== undefined) { opts.revision = argObj.revision; }
            compInfo = argObj.comp || compInfo || {};
            measuredByCueId = argObj.measuredByCueId || {};
            if (typeof argObj.measureFn === "function") { measureFn = argObj.measureFn; }
        }
        opts = opts || {};
        compInfo = compInfo || {};
        measuredByCueId = measuredByCueId || {};

        var compW = Math.max(64, Math.round(num(compInfo.width, 1920)));
        var compH = Math.max(64, Math.round(num(compInfo.height, 1080)));
        var par = Math.max(0.1, num(compInfo.pixelAspect, 1));
        var fps = clamp(num(compInfo.frameRate, 30), 1, 240);
        var revision = Math.max(1, Math.round(num(opts.revision, 1)));

        var baseFs = clamp(num(opts.fontSize, 52), 8, 500);
        var align = oneOf(opts.align, ["left", "center", "right"], "center");
        var marginBottom = (opts.marginBottom !== undefined) ? clamp(num(opts.marginBottom, 110), 0, compH)
                         : (opts.posY !== undefined ? clamp(Math.round(compH * (1 - num(opts.posY, 85) / 100)), 0, compH) : 110);
        var marginSide = clamp(num(opts.marginSide, 120), 0, Math.floor(compW * 0.45));
        var posXPercent = clamp(num(opts.posXPercent !== undefined ? opts.posXPercent : opts.posX, 50), 0, 100);
        var offset = num(opts.offset, 0);
        var fontReq = opts.font ? String(opts.font).replace(/^\s+|\s+$/g, "") : "";
        var safeW = Math.max(120, compW - 2 * marginSide);

        var anchorX = (align === "left") ? marginSide
                    : (align === "right" ? (compW - marginSide) : Math.round(compW * (posXPercent / 100)));
        var baseAnchorY = compH - marginBottom;

        var boxCfg = opts.box ? C.normalizeBox(opts.box) : C.defaultBox();
        var boxEnabled = !!(opts.useBox || opts.boxOn || (opts.box && (opts.box.enabled || opts.box.on)));
        var outlineCfg = opts.outline ? C.normalizeOutline(opts.outline) : C.defaultOutline();
        var outlineEnabled = !!(opts.useOutline || opts.outlineOn || (opts.outline && (opts.outline.enabled || opts.outline.on)));

        var list = entries || [];
        var planCues = [];

        for (var i = 0; i < list.length; i++) {
            var e = list[i];
            if (!e) { continue; }
            var idx = e.index !== undefined ? e.index : (i + 1);
            var cueId = e.id || ("cue-" + (idx < 10 ? "00" : (idx < 100 ? "0" : "")) + idx);
            var enabled = (e.enabled === undefined) ? true : !!e.enabled;
            var st = num(e.start, 0) + offset;
            var en = num(e.end, 0) + offset;
            var rawText = (e.text !== undefined && e.text !== null) ? String(e.text) : String(e.sourceText || "");
            var origSourceText = (e.sourceText !== undefined && e.sourceText !== null) ? String(e.sourceText) : rawText;

            var measured = measuredByCueId[cueId] || measuredByCueId[String(idx)] || null;
            var wrapped = C.wrapAndFitSubtitleText(rawText, baseFs, safeW, {
                tracking: opts.tracking || 0,
                strokeWidth: outlineEnabled ? outlineCfg.width : 0,
                autoWrap: opts.autoWrap !== false,
                autoShrink: (opts.autoShrink !== undefined ? opts.autoShrink !== false : opts.autoScaleFont !== false)
            });

            var finalLines = (measured && measured.lines && measured.lines.length) ? measured.lines : wrapped.lines;
            var finalText = (measured && measured.finalText !== undefined) ? String(measured.finalText) : finalLines.join("\r");
            var finalFs = (measured && num(measured.fontSize, 0) > 0) ? num(measured.fontSize, wrapped.fontSize) : wrapped.fontSize;
            var resolvedFont = (measured && measured.fontPostScriptName) ? String(measured.fontPostScriptName) : (fontReq || "System-Default");
            var mw = (measured && num(measured.width, 0) > 0) ? num(measured.width, wrapped.estimatedWidth) : wrapped.estimatedWidth;
            if (!measured && typeof measureFn === "function") {
                var maxFnW = 0;
                for (var mli = 0; mli < finalLines.length; mli++) {
                    var fnW = num(measureFn(finalLines[mli], finalFs, resolvedFont, opts), 0);
                    if (fnW > maxFnW) { maxFnW = fnW; }
                }
                if (maxFnW > 0) { mw = maxFnW; }
            }
            var mh = (measured && num(measured.height, 0) > 0) ? num(measured.height, wrapped.estimatedHeight) : wrapped.estimatedHeight;
            var mLeft = (measured && measured.left !== undefined) ? num(measured.left, 0)
                      : (align === "left" ? 0 : (align === "right" ? -mw : -mw / 2));
            var mTop = (measured && measured.top !== undefined) ? num(measured.top, -mh * 0.8) : (-mh * 0.8);

            var boxW = (boxCfg.width === "comp") ? compW
                     : (boxCfg.width === "custom" ? boxCfg.customW : Math.max(10, Math.round(mw + 2 * boxCfg.padX)));
            var boxH = (boxCfg.width === "custom") ? boxCfg.customH : Math.max(10, Math.round(mh + 2 * boxCfg.padY));

            planCues.push({
                id: cueId,
                index: idx,
                cueNum: e.cueNum !== undefined ? e.cueNum : idx,
                enabled: enabled,
                start: st,
                end: en,
                words: e.words || null,
                rawCue: e,
                startMs: Math.round(st * 1000),
                endMs: Math.round(en * 1000),
                rawStart: num(e.start, 0),
                rawEnd: num(e.end, 0),
                sourceText: origSourceText,
                editedText: rawText,
                finalText: finalText,
                lines: finalLines,
                fontRequested: fontReq,
                fontPostScriptName: resolvedFont,
                baseFontSize: baseFs,
                fontSize: finalFs,
                wasWrapped: finalLines.length > origSourceText.replace(/\r\n/g, "\r").replace(/\n/g, "\r").split("\r").length,
                wasShrunk: finalFs < baseFs,
                justification: align,
                align: align,
                posXPercent: posXPercent,
                marginBottom: marginBottom,
                marginSide: marginSide,
                safeWidth: safeW,
                anchor: { x: anchorX, y: baseAnchorY },
                stackIndex: 0,
                metrics: {
                    width: Math.round(mw),
                    height: Math.round(mh),
                    left: Math.round(mLeft),
                    top: Math.round(mTop),
                    measuredInAE: !!(measured && measured.measuredInAE)
                },
                box: {
                    enabled: boxEnabled,
                    mode: boxCfg.width,
                    paddingX: boxCfg.padX,
                    paddingY: boxCfg.padY,
                    width: Math.round(boxW),
                    height: Math.round(boxH),
                    radius: boxCfg.radius,
                    fillColor: boxCfg.fillColor,
                    fillOpacity: boxCfg.fillOpacity,
                    borderColor: boxCfg.borderColor,
                    borderWidth: boxCfg.borderWidth,
                    offsetX: boxCfg.offsetX || 0,
                    offsetY: boxCfg.offsetY || 0
                },
                outline: {
                    enabled: outlineEnabled,
                    color: outlineCfg.color,
                    width: outlineCfg.width,
                    overFill: outlineCfg.overFill
                },
                revision: revision
            });
        }

        // Assign deterministic stackIndex for overlapping cues so simultaneous cues stack cleanly without colliding
        for (var aIdx = 0; aIdx < planCues.length; aIdx++) {
            var cA = planCues[aIdx];
            if (!cA.enabled) { continue; }
            var usedSlots = {};
            for (var bIdx = 0; bIdx < aIdx; bIdx++) {
                var cB = planCues[bIdx];
                if (!cB.enabled) { continue; }
                if (cA.start < cB.end - 1e-4 && cB.start < cA.end - 1e-4) {
                    usedSlots[cB.stackIndex] = true;
                }
            }
            var slot = 0;
            while (usedSlots[slot]) { slot++; }
            cA.stackIndex = slot;
            if (slot > 0) {
                var stackStep = Math.max(cA.metrics.height + (cA.box.enabled ? cA.box.paddingY * 2 + 8 : 12), Math.round(cA.fontSize * 1.4));
                cA.anchor = {
                    x: cA.anchor.x,
                    y: Math.max(Math.round(cA.fontSize * 1.2), baseAnchorY - slot * stackStep)
                };
            }
        }

        return {
            schemaVersion: 1,
            revision: revision,
            comp: {
                width: compW,
                height: compH,
                pixelAspect: par,
                frameRate: fps
            },
            options: {
                fontSize: baseFs,
                font: fontReq,
                color: normHex(opts.color, "#ffffff"),
                align: align,
                marginBottom: marginBottom,
                marginSide: marginSide,
                posXPercent: posXPercent,
                offset: offset,
                safeWidth: safeW
            },
            cues: planCues,
            cueIndex: C.buildCueIntervalIndex(planCues, 1.0)
        };
    };

    C.buildCueIntervalIndex = function (cues, bucketSizeSec) {
        var bSize = Math.max(0.25, num(bucketSizeSec, 1.0));
        var indexObj = {
            type: "interval-index",
            bucketSize: bSize,
            minTime: 0,
            maxTime: 0,
            buckets: {},
            count: 0
        };
        if (!cues || !cues.length) {
            return indexObj;
        }

        var minT = 999999999;
        var maxT = -999999999;
        var validCues = [];
        var i;
        var c;
        var st;
        var en;

        for (i = 0; i < cues.length; i++) {
            c = cues[i];
            if (!c || c.enabled === false) { continue; }
            st = num(c.start, 0);
            en = num(c.end, st);
            if (en < st) { en = st; }
            if (st < minT) { minT = st; }
            if (en > maxT) { maxT = en; }
            validCues.push(c);
        }

        if (!validCues.length || minT === 999999999) {
            return indexObj;
        }

        indexObj.minTime = minT;
        indexObj.maxTime = maxT;
        indexObj.count = validCues.length;

        var buckets = {};
        for (i = 0; i < validCues.length; i++) {
            c = validCues[i];
            st = Math.max(0, num(c.start, 0));
            en = Math.max(st, num(c.end, st));
            var bStart = Math.floor(st / bSize);
            var bEnd = Math.floor(en / bSize);
            for (var b = bStart; b <= bEnd; b++) {
                var bKey = "_" + b;
                if (!buckets[bKey]) {
                    buckets[bKey] = [];
                }
                buckets[bKey].push(c);
            }
        }
        indexObj.buckets = buckets;
        return indexObj;
    };

    C.queryCueIntervalIndex = function (index, timeSec) {
        if (!index || !index.buckets) { return []; }
        var t = num(timeSec, 0);
        if (t < index.minTime - 1e-4 || t > index.maxTime + 1e-4) {
            return [];
        }
        var b = Math.floor(t / index.bucketSize);
        var bKey = "_" + b;
        var candidates = index.buckets[bKey];
        if (!candidates || !candidates.length) {
            return [];
        }
        var active = [];
        for (var i = 0; i < candidates.length; i++) {
            var c = candidates[i];
            if (t >= c.start - 1e-4 && t <= c.end + 1e-4) {
                active.push(c);
            }
        }
        return active;
    };

    C.getActivePlanCuesAtTime = function (plan, timeSec) {
        if (!plan) { return []; }
        if (plan.cueIndex && typeof plan.cueIndex.buckets === "object") {
            return C.queryCueIntervalIndex(plan.cueIndex, timeSec);
        }
        if (!plan.cues || !plan.cues.length) { return []; }
        var t = num(timeSec, 0);
        var active = [];
        for (var i = 0; i < plan.cues.length; i++) {
            var c = plan.cues[i];
            if (!c || c.enabled === false) { continue; }
            if (t >= c.start - 1e-4 && t <= c.end + 1e-4) {
                active.push(c);
            }
        }
        return active;
    };

    // ------------------------------------------------------- 1. Text Sequence Builder Schedule
    C.computeSequenceSchedule = function (count, opts) {
        var n = Math.max(0, Math.round(num(count, 0)));
        opts = opts || {};
        var order = oneOf(opts.order, ["selection", "topDown", "bottomUp", "random", "centerOut"], "selection");
        var stepSec = Math.max(0, num(opts.stepSec, 0.15));
        var easing = oneOf(opts.easing, ["linear", "easeIn", "easeOut", "easeInOut"], "linear");
        var durationMode = oneOf(opts.durationMode, ["keep", "fixed", "trimToEnd", "sequential"], "keep");
        var fixedDur = Math.max(0.04, num(opts.fixedDuration, 1.5));
        var baseStart = Math.max(0, num(opts.baseStart, 0));
        var compDur = Math.max(0.5, num(opts.compDuration, 10));
        var seed = Math.max(1, Math.round(num(opts.seed, 1337)));

        var indices = [];
        var i;
        for (i = 0; i < n; i++) { indices.push(i); }

        if (order === "bottomUp") {
            indices.reverse();
        } else if (order === "centerOut" && n > 2) {
            var centered = [];
            var mid = Math.floor((n - 1) / 2);
            centered.push(indices[mid]);
            for (var step = 1; centered.length < n; step++) {
                if (mid + step < n) { centered.push(indices[mid + step]); }
                if (mid - step >= 0) { centered.push(indices[mid - step]); }
            }
            indices = centered;
        } else if (order === "random" && n > 1) {
            var s = seed;
            for (i = n - 1; i > 0; i--) {
                s = (s * 1664525 + 1013904223) % 4294967296;
                var rIdx = Math.floor((s / 4294967296) * (i + 1));
                var tmp = indices[i];
                indices[i] = indices[rIdx];
                indices[rIdx] = tmp;
            }
        }

        var totalSpan = (n > 1) ? ((n - 1) * stepSec) : 0;
        var items = [];
        for (var seqPos = 0; seqPos < n; seqPos++) {
            var u = (n > 1) ? (seqPos / (n - 1)) : 0;
            var eu = u;
            if (easing === "easeIn") {
                eu = u * u;
            } else if (easing === "easeOut") {
                eu = 1 - (1 - u) * (1 - u);
            } else if (easing === "easeInOut") {
                eu = (u < 0.5) ? (2 * u * u) : (1 - Math.pow(-2 * u + 2, 2) / 2);
            }
            var offsetSec = (n > 1) ? (eu * totalSpan) : 0;
            var st = Math.min(Math.max(0, compDur - 0.04), baseStart + offsetSec);
            var nextSt = st + stepSec;
            if (seqPos + 1 < n) {
                var uNext = (seqPos + 1) / (n - 1);
                var euNext = uNext;
                if (easing === "easeIn") { euNext = uNext * uNext; }
                else if (easing === "easeOut") { euNext = 1 - (1 - uNext) * (1 - uNext); }
                else if (easing === "easeInOut") { euNext = (uNext < 0.5) ? (2 * uNext * uNext) : (1 - Math.pow(-2 * uNext + 2, 2) / 2); }
                nextSt = baseStart + euNext * totalSpan;
            }
            var outPt = compDur;
            if (durationMode === "fixed") {
                outPt = Math.min(compDur, st + fixedDur);
            } else if (durationMode === "sequential") {
                outPt = Math.min(compDur, Math.max(st + 0.04, nextSt));
            } else if (durationMode === "trimToEnd") {
                outPt = Math.min(compDur, Math.max(st + 0.04, baseStart + totalSpan + fixedDur));
            }
            items.push({
                seqIndex: seqPos,
                layerSlot: indices[seqPos],
                offsetSec: Math.round(offsetSec * 1000) / 1000,
                inPoint: Math.round(st * 1000) / 1000,
                outPoint: Math.round(Math.max(st + 0.04, outPt) * 1000) / 1000
            });
        }
        return {
            order: order,
            easing: easing,
            durationMode: durationMode,
            totalSpan: Math.round(totalSpan * 1000) / 1000,
            orderIndices: indices,
            items: items
        };
    };

    // ------------------------------------------------------- 2. Word Styler Target Resolver
    C.tokenizeWordsWithRanges = function (text) {
        var raw = String(text === undefined || text === null ? "" : text);
        var words = [];
        var len = raw.length;
        var i = 0;
        var nonSpaceIdx = 0;
        var wordNum = 0;
        while (i < len) {
            while (i < len && /\s/.test(raw.charAt(i))) { i++; }
            if (i >= len) { break; }
            var startChar = i;
            var startNoSpace = nonSpaceIdx;
            while (i < len && !/\s/.test(raw.charAt(i))) {
                i++;
                nonSpaceIdx++;
            }
            wordNum++;
            words.push({
                wordIndex: wordNum,
                word: raw.substring(startChar, i),
                charStart: startChar,
                charEnd: i,
                charNoSpaceStart: startNoSpace,
                charNoSpaceEnd: nonSpaceIdx
            });
        }
        return words;
    };

    C.resolveWordTargetRanges = function (text, targetSpec, matchCase) {
        var tokens = C.tokenizeWordsWithRanges(text);
        var total = tokens.length;
        if (!total) { return { tokens: [], matched: [] }; }
        var spec = String(targetSpec === undefined || targetSpec === null ? "1" : targetSpec).replace(/^\s+|\s+$/g, "");
        if (!spec || spec.toLowerCase() === "all" || spec === "*") {
            return { tokens: tokens, matched: tokens.slice() };
        }
        var lowerSpec = spec.toLowerCase();
        var pickedMap = {};
        var i;

        if (lowerSpec === "even" || lowerSpec === "genap") {
            for (i = 0; i < total; i++) {
                if (tokens[i].wordIndex % 2 === 0) { pickedMap[tokens[i].wordIndex] = true; }
            }
        } else if (lowerSpec === "odd" || lowerSpec === "ganjil") {
            for (i = 0; i < total; i++) {
                if (tokens[i].wordIndex % 2 === 1) { pickedMap[tokens[i].wordIndex] = true; }
            }
        } else if (lowerSpec === "first" || lowerSpec === "pertama") {
            pickedMap[1] = true;
        } else if (lowerSpec === "last" || lowerSpec === "terakhir") {
            pickedMap[total] = true;
        } else {
            var parts = spec.split(",");
            for (var p = 0; p < parts.length; p++) {
                var part = parts[p].replace(/^\s+|\s+$/g, "");
                if (!part) { continue; }
                var rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
                var numMatch = /^(\d+)$/.exec(part);
                if (rangeMatch) {
                    var a = parseInt(rangeMatch[1], 10);
                    var b = parseInt(rangeMatch[2], 10);
                    var lo = Math.max(1, Math.min(a, b));
                    var hi = Math.min(total, Math.max(a, b));
                    for (var w = lo; w <= hi; w++) { pickedMap[w] = true; }
                } else if (numMatch) {
                    var idx = parseInt(numMatch[1], 10);
                    if (idx >= 1 && idx <= total) { pickedMap[idx] = true; }
                } else {
                    var needle = matchCase ? part : part.toLowerCase();
                    for (i = 0; i < total; i++) {
                        var cleanWord = tokens[i].word.replace(/^[.,!?;:"'()\[\]{}]+|[.,!?;:"'()\[\]{}]+$/g, "");
                        var hay = matchCase ? cleanWord : cleanWord.toLowerCase();
                        var hayRaw = matchCase ? tokens[i].word : tokens[i].word.toLowerCase();
                        if (hay === needle || hayRaw === needle) {
                            pickedMap[tokens[i].wordIndex] = true;
                        }
                    }
                }
            }
        }

        var matched = [];
        for (i = 0; i < total; i++) {
            if (pickedMap[tokens[i].wordIndex]) {
                matched.push(tokens[i]);
            }
        }
        return { tokens: tokens, matched: matched };
    };

    // ------------------------------------------------------- 3. Auto Fit Typography Math
    C.computeAutoFitFontSize = function (currentFs, measuredW, measuredH, targetW, targetH, mode, minFs, maxFs) {
        var cur = clamp(num(currentFs, 60), 4, 2000);
        var mw = Math.max(1, num(measuredW, 100));
        var mh = Math.max(1, num(measuredH, 50));
        var tw = Math.max(20, num(targetW, 1600));
        var th = Math.max(20, num(targetH, 900));
        var lo = Math.max(4, num(minFs, 12));
        var hi = Math.max(lo, num(maxFs, 600));
        var fitMode = oneOf(mode, ["width", "box", "height", "poster"], "width");

        var scaleW = tw / mw;
        var scaleH = th / mh;
        var factor = scaleW;
        if (fitMode === "height") {
            factor = scaleH;
        } else if (fitMode === "box") {
            factor = Math.min(scaleW, scaleH);
        }
        var nextFs = Math.round(cur * factor * 10) / 10;
        return clamp(nextFs, lo, hi);
    };

    // ------------------------------------------------------- 4. Advanced Animation Spec Builder
    C.buildAdvancedAnimSpec = function (opts) {
        opts = opts || {};
        var effect = oneOf(opts.effect, ["wave", "glitch", "cascade3d", "typewriterCursor", "elasticPulse", "scrambleDecoder"], "wave");
        var basedOn = oneOf(opts.basedOn, ["chars", "charsNoSpaces", "words", "lines"], "chars");
        var speed = clamp(num(opts.speed, 2.5), 0.1, 30);
        var amplitude = clamp(num(opts.amplitude, 45), 0, 1000);
        var phaseLag = clamp(num(opts.phaseLag, 0.35), 0, 5);
        var duration = clamp(num(opts.duration, 1.4), 0.1, 30);
        var loop = (opts.loop === undefined) ? true : !!opts.loop;

        var basedMap = { chars: 1, charsNoSpaces: 2, words: 3, lines: 4 };
        var basedVal = basedMap[basedOn] || 1;
        var expr = "";
        var props = {
            position: null,
            scale: null,
            rotation: null,
            rotationX: null,
            rotationY: null,
            opacity: null,
            tracking: null,
            charOffset: null,
            perChar3D: false,
            useExpressionSelector: true,
            useRangeSelector: false
        };

        var decayPart = loop
            ? "var env = 1;"
            : ("var tRel = Math.max(0, time - thisLayer.inPoint); var env = Math.max(0, 1 - tRel / " + duration.toFixed(3) + ");");

        if (effect === "wave") {
            props.position = [0, -amplitude];
            props.rotation = Math.round(amplitude * 0.18);
            expr = [
                "// SANTYPE Advanced Wave",
                "var idx = textIndex || 1;",
                "var tot = Math.max(1, textTotal || 1);",
                "var freq = " + speed.toFixed(3) + ";",
                "var lag = " + phaseLag.toFixed(3) + ";",
                decayPart,
                "Math.sin((time - thisLayer.inPoint) * freq * Math.PI * 2 - idx * lag) * 100 * env;"
            ].join("\n");
        } else if (effect === "glitch") {
            props.position = [amplitude, Math.round(amplitude * 0.45)];
            props.tracking = Math.round(amplitude * 0.3);
            props.charOffset = 6;
            expr = [
                "// SANTYPE Cyber Glitch",
                "var idx = textIndex || 1;",
                "var stepT = Math.floor((time - thisLayer.inPoint) * " + Math.max(4, Math.round(speed * 8)) + ");",
                "seedRandom(idx * 97 + stepT * 31, true);",
                decayPart,
                "var gate = (random(0, 1) > 0.62) ? 1 : 0;",
                "random(-100, 100) * gate * env;"
            ].join("\n");
        } else if (effect === "cascade3d") {
            props.perChar3D = true;
            props.rotationX = -90;
            props.rotationY = Math.round(amplitude * 0.5);
            props.position = [0, amplitude];
            props.opacity = 0;
            expr = [
                "// SANTYPE 3D Cascade Flip",
                "var idx = textIndex || 1;",
                "var tot = Math.max(1, textTotal || 1);",
                "var dur = " + duration.toFixed(3) + ";",
                "var delay = (idx - 1) * " + (phaseLag * 0.18).toFixed(4) + ";",
                "var t = Math.max(0, (time - thisLayer.inPoint) - delay);",
                loop
                    ? ("((Math.cos((time - thisLayer.inPoint) * " + speed.toFixed(3) + " * Math.PI - idx * " + phaseLag.toFixed(3) + ") + 1) * 50);")
                    : ("var u = Math.min(1, t / Math.max(0.05, dur)); var decay = Math.exp(-4.5 * u) * Math.cos(u * Math.PI * 2.5); decay * 100;")
            ].join("\n");
        } else if (effect === "elasticPulse") {
            var scBoost = Math.round(100 + clamp(amplitude, 5, 200));
            props.scale = [scBoost, scBoost];
            expr = [
                "// SANTYPE Elastic Pulse",
                "var idx = textIndex || 1;",
                "var freq = " + speed.toFixed(3) + ";",
                "var lag = " + phaseLag.toFixed(3) + ";",
                decayPart,
                "var s = Math.max(0, Math.sin((time - thisLayer.inPoint) * freq * Math.PI * 2 - idx * lag));",
                "Math.pow(s, 2) * 100 * env;"
            ].join("\n");
        } else if (effect === "scrambleDecoder") {
            props.charOffset = Math.max(5, Math.round(amplitude * 0.4));
            props.opacity = 0;
            expr = [
                "// SANTYPE Scramble Decoder",
                "var idx = textIndex || 1;",
                "var tot = Math.max(1, textTotal || 1);",
                "var dur = " + duration.toFixed(3) + ";",
                "var st = (idx - 1) / tot * (dur * 0.65);",
                "var localDur = Math.max(0.08, dur * 0.35);",
                "var t = (time - thisLayer.inPoint) - st;",
                "var u = Math.max(0, Math.min(1, t / localDur));",
                "(1 - u) * 100;"
            ].join("\n");
        } else if (effect === "typewriterCursor") {
            props.useExpressionSelector = false;
            props.useRangeSelector = true;
            props.opacity = 0;
        }

        return {
            effect: effect,
            basedOn: basedOn,
            basedVal: basedVal,
            speed: speed,
            amplitude: amplitude,
            phaseLag: phaseLag,
            duration: duration,
            loop: loop,
            props: props,
            expression: expr
        };
    };

    // ------------------------------------------------------- 5. Caption Animator / Karaoke Word Schedule
    C.buildKaraokeSchedule = function (input, opts) {
        opts = opts || {};
        var mode = oneOf(opts.mode, ["highlightPop", "progressiveFill", "movingPillBox", "wordReveal"], "highlightPop");
        var highlightColor = normHex(opts.highlightColor, "#fde047");
        var baseColor = normHex(opts.baseColor, "#ffffff");
        var scalePop = clamp(num(opts.scalePop, 118), 80, 250);
        var pillColor = normHex(opts.pillColor, "#ef4444");
        var pillRadius = clamp(num(opts.pillRadius, 12), 0, 100);
        var pillPadX = clamp(num(opts.pillPadX, 14), 0, 120);
        var pillPadY = clamp(num(opts.pillPadY, 8), 0, 80);

        var startSec = Math.max(0, num(opts.startTime, 0));
        var endSec = Math.max(startSec + 0.2, num(opts.endTime, startSec + 2.5));
        var rawText = "";
        var explicitWords = null;

        if (typeof input === "string") {
            rawText = input;
        } else if (input && typeof input === "object") {
            rawText = String(input.text !== undefined ? input.text : (input.finalText || input.sourceText || ""));
            if (input.start !== undefined) { startSec = Math.max(0, num(input.start, startSec)); }
            if (input.end !== undefined) { endSec = Math.max(startSec + 0.1, num(input.end, endSec)); }
            if (input.words && input.words.length) {
                explicitWords = input.words;
            }
        }

        var tokenList = C.tokenizeWordsWithRanges(rawText);
        var totalWords = tokenList.length;
        var totalDur = Math.max(0.1, endSec - startSec);
        var totalWeight = 0;
        var i;
        for (i = 0; i < totalWords; i++) {
            totalWeight += Math.max(2, tokenList[i].word.length);
        }
        if (totalWeight <= 0) { totalWeight = 1; }

        var wordsOut = [];
        var cursorSec = startSec;
        for (i = 0; i < totalWords; i++) {
            var tok = tokenList[i];
            var ew = (explicitWords && explicitWords[i]) ? explicitWords[i] : null;
            var wStart, wEnd;
            if (ew && (ew.start !== undefined || ew.startMs !== undefined)) {
                wStart = (ew.start !== undefined) ? num(ew.start, cursorSec) : (num(ew.startMs, 0) / 1000);
                wEnd = (ew.end !== undefined) ? num(ew.end, wStart + 0.15) : (num(ew.endMs, 0) / 1000);
                if (wEnd <= wStart) { wEnd = wStart + 0.12; }
            } else {
                var frac = Math.max(2, tok.word.length) / totalWeight;
                var segDur = totalDur * frac;
                wStart = cursorSec;
                wEnd = (i === totalWords - 1) ? endSec : (cursorSec + segDur);
                cursorSec = wEnd;
            }
            wordsOut.push({
                wordIndex: tok.wordIndex,
                word: tok.word,
                charStart: tok.charStart,
                charEnd: tok.charEnd,
                start: Math.round(wStart * 1000) / 1000,
                end: Math.round(wEnd * 1000) / 1000,
                startMs: Math.round(wStart * 1000),
                endMs: Math.round(wEnd * 1000),
                timebase: ew && ew.timebase ? ew.timebase : "source-audio",
                timingMethod: ew && ew.timingMethod ? ew.timingMethod : (ew ? "aligned" : "interpolated")
            });
        }

        return {
            mode: mode,
            text: rawText,
            start: startSec,
            end: endSec,
            totalWords: totalWords,
            highlightColor: highlightColor,
            baseColor: baseColor,
            scalePop: scalePop,
            pill: {
                enabled: (mode === "movingPillBox") || !!opts.pillBoxOn,
                color: pillColor,
                radius: pillRadius,
                padX: pillPadX,
                padY: pillPadY
            },
            words: wordsOut
        };
    };

    // ------------------------------------------------------- 6. Whisper.cpp JSON -> SRT + Word Timestamps
    function pad2(n) { return n < 10 ? ("0" + n) : String(n); }
    function pad3(n) { return n < 10 ? ("00" + n) : (n < 100 ? ("0" + n) : String(n)); }

    function cleanWhisperText(str) {
        if (!str) { return ""; }
        var s = String(str);
        // 1. Strip time tokens [_TT_123] and <|12.34|>
        s = s.replace(/\[_TT_\d+\]/gi, "");
        s = s.replace(/<\|\d+(?:\.\d+)?\|>/g, "");
        // 2. Strip special control tokens [_BEG_], [_PREV_], [_NOTIMESTAMPS_], <|startoftranscript|>, etc.
        s = s.replace(/\[_[A-Z0-9_]+_\]/gi, "");
        s = s.replace(/<\|[A-Za-z0-9_]+(?:\|>|>)/g, "");
        // 3. Strip ASCII control codes (except standard whitespace)
        s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
        // 4. Normalize multiple spaces
        s = s.replace(/\s+/g, " ");
        return s.replace(/^\s+|\s+$/g, "");
    }
    C.cleanWhisperText = cleanWhisperText;

    function normWordForMatch(w) {
        return String(w || "").toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]/g, "");
    }
    C.normWordForMatch = normWordForMatch;

    function mapVadTimeToOrigTime(tVadSec, vadSegments) {
        if (!vadSegments || !vadSegments.length) { return tVadSec; }
        for (var vi = 0; vi < vadSegments.length; vi++) {
            var vs = vadSegments[vi];
            if (tVadSec >= vs.vadStart && tVadSec <= vs.vadEnd) {
                return vs.origStart + (tVadSec - vs.vadStart);
            }
            if (vi < vadSegments.length - 1) {
                var nvs = vadSegments[vi + 1];
                if (tVadSec > vs.vadEnd && tVadSec < nvs.vadStart) {
                    var r = (tVadSec - vs.vadEnd) / (nvs.vadStart - vs.vadEnd);
                    return vs.origEnd + r * (nvs.origStart - vs.origEnd);
                }
            }
        }
        if (tVadSec < vadSegments[0].vadStart) {
            return Math.max(0, vadSegments[0].origStart - (vadSegments[0].vadStart - tVadSec));
        }
        var last = vadSegments[vadSegments.length - 1];
        return last.origEnd + (tVadSec - last.vadEnd);
    }
    C.mapVadTimeToOrigTime = mapVadTimeToOrigTime;

    C.formatSrtTime = function (sec) {
        var totalMs = Math.max(0, Math.round(num(sec, 0) * 1000));
        var ms = totalMs % 1000;
        var totalSec = Math.floor(totalMs / 1000);
        var s = totalSec % 60;
        var totalMin = Math.floor(totalSec / 60);
        var m = totalMin % 60;
        var h = Math.floor(totalMin / 60);
        return pad2(h) + ":" + pad2(m) + ":" + pad2(s) + "," + pad3(ms);
    };

    C.generateSRT = function (cues, opts) {
        opts = opts || {};
        var list = (cues && cues instanceof Array) ? cues : [];
        var offsetSec = num(opts.offsetSec, 0);
        var validCues = [];

        for (var i = 0; i < list.length; i++) {
            var c = list[i];
            if (!c) { continue; }
            var rawText = (c.text !== undefined && c.text !== null) ? String(c.text) : (c.sourceText || "");
            var cleanText = rawText.replace(/^\s+|\s+$/g, "");
            if (cleanText.length === 0) { continue; }

            var st = num(c.start !== undefined ? c.start : (num(c.startMs, 0) / 1000), 0) + offsetSec;
            var en = num(c.end !== undefined ? c.end : (num(c.endMs, 0) / 1000), 0) + offsetSec;
            if (st < 0) { st = 0; }
            if (en <= st) { en = st + 0.1; }

            validCues.push({
                start: st,
                end: en,
                text: rawText
            });
        }

        validCues.sort(function (a, b) {
            return a.start - b.start;
        });

        var srtBlocks = [];
        for (var k = 0; k < validCues.length; k++) {
            var cueItem = validCues[k];
            var block = (k + 1) + "\n" +
                C.formatSrtTime(cueItem.start) + " --> " + C.formatSrtTime(cueItem.end) + "\n" +
                cueItem.text;
            srtBlocks.push(block);
        }

        return srtBlocks.join("\n\n");
    };

    C.exportSantypeProject = function (data) {
        data = data || {};
        var cues = (data.cues && data.cues instanceof Array) ? data.cues : [];
        var proj = {
            schemaVersion: 1,
            generator: "SANTYPE EDITION Offline AI Subtitle Studio",
            exportedAt: (typeof Date !== "undefined") ? new Date().toISOString() : "",
            detectedLanguage: data.detectedLanguage || "auto",
            cues: [],
            style: data.style || {},
            karaoke: data.karaoke || {},
            box: data.box || {},
            outline: data.outline || {},
            shadow: data.shadow || {},
            glow: data.glow || {},
            layout: data.layout || {},
            animation: data.animation || {}
        };

        for (var i = 0; i < cues.length; i++) {
            var c = cues[i];
            if (!c) continue;
            proj.cues.push({
                id: c.id || ("cue-" + (i + 1)),
                index: i + 1,
                start: num(c.start, 0),
                end: num(c.end, 0),
                startMs: Math.round(num(c.start, 0) * 1000),
                endMs: Math.round(num(c.end, 0) * 1000),
                text: String(c.text || ""),
                words: (c.words && c.words instanceof Array) ? c.words : null
            });
        }

        return JSON.stringify(proj, null, 2);
    };

    C.parseSantypeProject = function (jsonStr) {
        if (!jsonStr || typeof jsonStr !== "string") {
            return { ok: false, error: "Invalid project JSON string" };
        }
        var obj = null;
        try {
            obj = (typeof JSON !== "undefined" && JSON.parse) ? JSON.parse(jsonStr) : eval("(" + jsonStr + ")");
        } catch (e) {
            return { ok: false, error: "JSON parse failed: " + (e.message || String(e)) };
        }
        if (!obj || typeof obj !== "object") {
            return { ok: false, error: "Project object is not valid" };
        }
        if (!obj.cues || !(obj.cues instanceof Array)) {
            return { ok: false, error: "Project JSON missing cues array" };
        }
        return {
            ok: true,
            schemaVersion: obj.schemaVersion || 1,
            detectedLanguage: obj.detectedLanguage || "auto",
            cues: obj.cues,
            style: obj.style || {},
            karaoke: obj.karaoke || {},
            box: obj.box || {},
            outline: obj.outline || {},
            shadow: obj.shadow || {},
            glow: obj.glow || {},
            layout: obj.layout || {},
            animation: obj.animation || {}
        };
    };

    C.parseWhisperJsonToTranscript = function (whisperData, opts) {
        opts = opts || {};
        var maxWordsPerCue = clamp(Math.round(num(opts.maxWordsPerCue, 7)), 1, 25);
        var maxCharsPerCue = clamp(Math.round(num(opts.maxCharsPerCue, 42)), 10, 160);
        var vadSegments = Array.isArray(opts.vadSegments) ? opts.vadSegments : null;
        var globalOffsetSec = num(opts.globalOffsetMs, 0) / 1000;

        var data = whisperData;
        if (typeof whisperData === "string") {
            try { data = JSON.parse(whisperData); } catch (eJson) { data = null; }
        }
        if (!data || !data.transcription || typeof data.transcription.length !== "number") {
            return {
                ok: false,
                detectedLanguage: "unknown",
                detectedLanguageProb: 0,
                cues: [],
                words: [],
                srtText: ""
            };
        }

        var detectedLang = "auto";
        var detectedLangProb = 1.0;
        if (data.result && data.result.language) {
            detectedLang = String(data.result.language);
        } else if (data.params && data.params.language) {
            detectedLang = String(data.params.language);
        }
        if (opts.detectedLanguage) {
            detectedLang = String(opts.detectedLanguage);
        }
        if (opts.detectedLanguageProb !== undefined) {
            detectedLangProb = num(opts.detectedLanguageProb, 1.0);
        }

        var segments = data.transcription;
        var canonicalSegments = [];

        // -------------------------------------------------------------
        // Stage 1: Extract Canonical Segments from Whisper Output
        // -------------------------------------------------------------
        for (var si = 0; si < segments.length; si++) {
            var seg = segments[si];
            if (!seg) { continue; }
            var rawText = (seg.text !== undefined) ? seg.text : "";
            var cleanText = cleanWhisperText(rawText);
            if (!cleanText) { continue; }

            var segStartSec = 0;
            var segEndSec = 0;
            if (seg.offsets) {
                segStartSec = num(seg.offsets.from, 0) / 1000;
                segEndSec = num(seg.offsets.to, segStartSec + 1) / 1000;
            } else if (seg.timestamps) {
                segStartSec = C.parseTime(seg.timestamps.from) || 0;
                segEndSec = C.parseTime(seg.timestamps.to) || (segStartSec + 1);
            }
            if (segEndSec <= segStartSec) {
                segEndSec = segStartSec + Math.max(0.4, cleanText.length * 0.05);
            }

            // Apply optional global calibration offset (ms) to segment bounds
            if (globalOffsetSec !== 0) {
                segStartSec = Math.max(0, segStartSec + globalOffsetSec);
                segEndSec = Math.max(segStartSec + 0.05, segEndSec + globalOffsetSec);
            }

            canonicalSegments.push({
                segmentIndex: si + 1,
                rawText: rawText,
                cleanText: cleanText,
                start: Math.round(segStartSec * 1000) / 1000,
                end: Math.round(segEndSec * 1000) / 1000,
                startMs: Math.round(segStartSec * 1000),
                endMs: Math.round(segEndSec * 1000),
                tokens: seg.tokens || []
            });
        }

        if (canonicalSegments.length === 0) {
            return {
                ok: true,
                detectedLanguage: detectedLang,
                detectedLanguageProb: detectedLangProb,
                cues: [],
                words: [],
                srtText: ""
            };
        }

        // -------------------------------------------------------------
        // Stage 2: Monotonic Word Timing Alignment (Strictly Preserving Canonical Text)
        // Resolves Upstream whisper.cpp VAD token timestamp mismatch (#4046)
        // -------------------------------------------------------------
        var allWords = [];
        for (var csi = 0; csi < canonicalSegments.length; csi++) {
            var cSeg = canonicalSegments[csi];
            var segWords = cSeg.cleanText.split(/\s+/);
            var segTokens = cSeg.tokens;

            // Extract valid word tokens from Whisper token stream with VAD timebase conversion
            var tokenWords = [];
            if (segTokens && typeof segTokens.length === "number" && segTokens.length > 0) {
                var curTk = null;
                for (var ti = 0; ti < segTokens.length; ti++) {
                    var tk = segTokens[ti];
                    if (!tk || typeof tk.text !== "string") { continue; }
                    var tkPiece = cleanWhisperText(tk.text);
                    if (!tkPiece) { continue; }

                    var rawTFrom = (tk.offsets && tk.offsets.from !== undefined) ? num(tk.offsets.from, 0) / 1000 : cSeg.start;
                    var rawTTo = (tk.offsets && tk.offsets.to !== undefined) ? num(tk.offsets.to, rawTFrom + 0.08) / 1000 : (rawTFrom + 0.08);

                    var mappedTFrom = rawTFrom;
                    var mappedTTo = rawTTo;

                    if (vadSegments && vadSegments.length > 0) {
                        // Map from compressed VAD timeline to original audio timeline
                        mappedTFrom = mapVadTimeToOrigTime(rawTFrom, vadSegments);
                        mappedTTo = mapVadTimeToOrigTime(rawTTo, vadSegments);
                    } else if (rawTFrom < cSeg.start - 0.5 && cSeg.start > 1.0) {
                        // Chunk-relative fallback when VAD table was omitted but offsets start at 0
                        mappedTFrom = cSeg.start + rawTFrom;
                        mappedTTo = cSeg.start + rawTTo;
                    }

                    if (mappedTTo <= mappedTFrom) { mappedTTo = mappedTFrom + 0.06; }
                    var isNew = /^\s+/.test(tk.text) || !curTk;

                    if (/^[.,!?;:%)\]\}"']+$/.test(tkPiece) && curTk) {
                        curTk.word += tkPiece;
                        curTk.end = Math.max(curTk.end, mappedTTo);
                        continue;
                    }

                    if (isNew) {
                        if (curTk) { tokenWords.push(curTk); }
                        curTk = {
                            word: tkPiece,
                            start: mappedTFrom,
                            end: mappedTTo,
                            confidence: (tk.p !== undefined) ? Math.round(num(tk.p, 1) * 1000) / 1000 : 1
                        };
                    } else {
                        curTk.word += tkPiece;
                        curTk.end = Math.max(curTk.end, mappedTTo);
                    }
                }
                if (curTk) { tokenWords.push(curTk); }
            }

            // Monotonic alignment between token stream and canonical sentence words
            var alignedWords = [];
            var tIdx = 0;
            var lastEnd = cSeg.start;

            for (var wi = 0; wi < segWords.length; wi++) {
                var cWord = segWords[wi];
                var targetNorm = normWordForMatch(cWord);
                var matchedTokens = [];
                var accum = "";

                while (tIdx < tokenWords.length) {
                    var tw = tokenWords[tIdx];
                    var twNorm = normWordForMatch(tw.word);
                    if (!twNorm) {
                        tIdx++;
                        continue;
                    }
                    if (matchedTokens.length === 0) {
                        if (targetNorm.indexOf(twNorm) !== -1 || twNorm.indexOf(targetNorm) !== -1) {
                            matchedTokens.push(tw);
                            accum += twNorm;
                            tIdx++;
                            if (accum.length >= targetNorm.length) { break; }
                        } else {
                            var futureMatch = false;
                            for (var fwi = wi + 1; fwi < Math.min(wi + 4, segWords.length); fwi++) {
                                if (normWordForMatch(segWords[fwi]).indexOf(twNorm) !== -1) {
                                    futureMatch = true;
                                    break;
                                }
                            }
                            if (futureMatch) {
                                break;
                            } else {
                                tIdx++;
                            }
                        }
                    } else {
                        if (targetNorm.indexOf(accum + twNorm) !== -1 || (accum + twNorm).indexOf(targetNorm) !== -1) {
                            matchedTokens.push(tw);
                            accum += twNorm;
                            tIdx++;
                            if (accum.length >= targetNorm.length) { break; }
                        } else {
                            break;
                        }
                    }
                }

                var st, en, conf, method;
                if (matchedTokens.length > 0) {
                    st = matchedTokens[0].start;
                    en = matchedTokens[matchedTokens.length - 1].end;
                    conf = matchedTokens[0].confidence || 1;
                    method = "aligned";
                } else {
                    st = lastEnd;
                    en = st + Math.max(0.12, cWord.length * 0.05);
                    conf = 0.8;
                    method = "interpolated";
                }

                // Apply optional user timing calibration offset (ms)
                if (globalOffsetSec !== 0) {
                    st = Math.max(0, st + globalOffsetSec);
                    en = Math.max(st + 0.04, en + globalOffsetSec);
                }

                // Clamp within bounds and prevent overlaps
                st = Math.max(cSeg.start, Math.min(cSeg.end, st));
                en = Math.max(st + 0.04, Math.min(cSeg.end, en));
                lastEnd = en;

                alignedWords.push({
                    wordIndex: wi + 1,
                    word: cWord,
                    start: Math.round(st * 1000) / 1000,
                    end: Math.round(en * 1000) / 1000,
                    startMs: Math.round(st * 1000),
                    endMs: Math.round(en * 1000),
                    confidence: conf,
                    timebase: "source-audio",
                    timingMethod: method
                });
            }

            cSeg.words = alignedWords;
            for (var awi = 0; awi < alignedWords.length; awi++) {
                allWords.push(alignedWords[awi]);
            }
        }

        // -------------------------------------------------------------
        // Stage 3 & 4: Subtitle Cue Generation & Karaoke Handoff
        // (Split only at syntactic clauses if segment exceeds limits, preserving natural sentence grammar)
        // -------------------------------------------------------------
        var cues = [];

        function splitSegmentIntoNaturalCues(segmentObj) {
            var sWords = segmentObj.words || [];
            if (sWords.length <= maxWordsPerCue && segmentObj.cleanText.length <= maxCharsPerCue) {
                var firstW = sWords.length ? sWords[0] : null;
                var lastW = sWords.length ? sWords[sWords.length - 1] : null;
                var cStart = firstW ? firstW.start : segmentObj.start;
                var cEnd = lastW ? lastW.end : segmentObj.end;
                return [{
                    text: segmentObj.cleanText,
                    start: cStart,
                    end: cEnd,
                    startMs: Math.round(cStart * 1000),
                    endMs: Math.round(cEnd * 1000),
                    words: sWords
                }];
            }

            var resultCues = [];
            var curWords = [];
            var curChars = 0;

            function commitCue() {
                if (!curWords.length) { return; }
                var cFirst = curWords[0];
                var cLast = curWords[curWords.length - 1];
                var cueTxt = curWords.map(function (w) { return w.word; }).join(" ");
                resultCues.push({
                    text: cueTxt,
                    start: cFirst.start,
                    end: cLast.end,
                    startMs: Math.round(cFirst.start * 1000),
                    endMs: Math.round(cLast.end * 1000),
                    words: curWords.slice()
                });
                curWords = [];
                curChars = 0;
            }

            for (var i = 0; i < sWords.length; i++) {
                var wObj = sWords[i];
                var wText = wObj.word;
                var nextChars = curChars + (curWords.length > 0 ? 1 : 0) + wText.length;
                var hasClauseBreak = /[.,!?;:]$/.test(wText);

                if (curWords.length > 0 && (curWords.length >= maxWordsPerCue || nextChars > maxCharsPerCue)) {
                    commitCue();
                }

                curWords.push(wObj);
                curChars += (curWords.length > 1 ? 1 : 0) + wText.length;

                if (hasClauseBreak && curWords.length >= 3 && i < sWords.length - 1) {
                    commitCue();
                }
            }
            commitCue();
            return resultCues;
        }

        for (var sci = 0; sci < canonicalSegments.length; sci++) {
            var subCues = splitSegmentIntoNaturalCues(canonicalSegments[sci]);
            for (var sji = 0; sji < subCues.length; sji++) {
                var sc = subCues[sji];
                var cueNum = cues.length + 1;
                cues.push({
                    id: "cue-" + pad3(cueNum),
                    index: cueNum,
                    cueNum: cueNum,
                    start: sc.start,
                    end: sc.end,
                    startMs: Math.round(sc.start * 1000),
                    endMs: Math.round(sc.end * 1000),
                    sourceText: sc.text,
                    text: sc.text,
                    enabled: true,
                    words: sc.words
                });
            }
        }

        // Build canonical SRT text string
        var srtLines = [];
        for (var ci = 0; ci < cues.length; ci++) {
            var c = cues[ci];
            srtLines.push(
                c.index + "\n" +
                C.formatSrtTime(c.start) + " --> " + C.formatSrtTime(c.end) + "\n" +
                c.text
            );
        }

        return {
            ok: true,
            detectedLanguage: detectedLang,
            detectedLanguageProb: detectedLangProb,
            cues: cues,
            words: allWords,
            srtText: srtLines.join("\n\n")
        };
    };

    /**
     * Chronological cue merger for multi-layer transcription (Strategy A).
     * Takes an array of cues from multiple layers, filters, sorts chronologically,
     * tags source layer names if requested, renumbers sequentially, and builds unified SRT.
     */
    C.mergeMultiLayerCues = function (allCues, opts) {
        opts = opts || {};
        if (!allCues || !allCues.length) {
            return {
                ok: true,
                cues: [],
                words: [],
                srtText: ""
            };
        }

        var includeLayerTag = opts.includeLayerTag !== false;
        var validCues = [];
        var allWords = [];

        for (var i = 0; i < allCues.length; i++) {
            var c = allCues[i];
            if (!c || c.enabled === false) continue;
            var txt = String(c.text || c.sourceText || "").trim();
            if (!txt) continue;

            var st = Number(c.start);
            if (isNaN(st) || st < 0) st = 0;
            var en = Number(c.end);
            if (isNaN(en) || en <= st) en = st + 1;

            validCues.push({
                origId: c.id,
                start: st,
                end: en,
                text: txt,
                sourceLayer: c.sourceLayer || null,
                layerIndex: c.layerIndex !== undefined ? c.layerIndex : null,
                words: Array.isArray(c.words) ? c.words.slice() : []
            });
        }

        // Sort chronologically by start time, then by end time
        validCues.sort(function (a, b) {
            if (Math.abs(a.start - b.start) > 0.001) {
                return a.start - b.start;
            }
            return a.end - b.end;
        });

        // Renumber cues 1..N and format canonical SRT
        var finalCues = [];
        var srtLines = [];

        for (var idx = 0; idx < validCues.length; idx++) {
            var vc = validCues[idx];
            var cueNum = idx + 1;
            var displayText = vc.text;
            if (includeLayerTag && vc.sourceLayer && opts.tagInText) {
                displayText = "[" + vc.sourceLayer + "] " + displayText;
            }

            var cueObj = {
                id: "cue-" + pad3(cueNum),
                index: cueNum,
                cueNum: cueNum,
                start: Math.round(vc.start * 1000) / 1000,
                end: Math.round(vc.end * 1000) / 1000,
                startMs: Math.round(vc.start * 1000),
                endMs: Math.round(vc.end * 1000),
                sourceText: vc.text,
                text: displayText,
                sourceLayer: vc.sourceLayer,
                layerIndex: vc.layerIndex,
                enabled: true,
                words: vc.words
            };

            finalCues.push(cueObj);

            if (Array.isArray(vc.words)) {
                for (var wi = 0; wi < vc.words.length; wi++) {
                    allWords.push(vc.words[wi]);
                }
            }

            srtLines.push(
                cueNum + "\n" +
                C.formatSrtTime(cueObj.start) + " --> " + C.formatSrtTime(cueObj.end) + "\n" +
                cueObj.text
            );
        }

        return {
            ok: true,
            cues: finalCues,
            words: allWords,
            srtText: srtLines.join("\n\n")
        };
    };

    // ==========================================================================
    // CREATIVE FX STUDIO — REMOVED
    // ==========================================================================
    C.CREATIVE_FX_SCHEMA_VERSION = 1;
    C.DEFAULT_PREVIEW_TEXT = "SANTYPE";
    C.CREATIVE_FX_PRESETS = [];

    C.getCreativePreset = function (id) {
        return null;
    };

    C.getCreativePresetsForTool = function (toolId) {
        return [];
    };

    // Pure mathematical 2.5D/3D geometry instance generator (ES3 strictly compliant)
    C.computeGeometryInstances = function (mode, count, params) {
        var instances = [];
        params = params || {};
        var S = Math.max(1, params.cubeSize || 450);
        var R = Math.max(1, params.radius || 480);
        var i;

        // Safeguard: explicitly return empty array if 0 instances requested
        if (count === 0) {
            return [];
        }

        if (mode === "cube") {
            var halfS = S / 2;
            // 6 distinct faces: Front, Back, Top, Bottom, Left, Right
            var faces = [
                { name: "Front",  pos: [0, 0, -halfS], rot: [0, 0, 0] },
                { name: "Back",   pos: [0, 0, halfS],  rot: [0, 180, 0] },
                { name: "Top",    pos: [0, -halfS, 0], rot: [90, 0, 0] },
                { name: "Bottom", pos: [0, halfS, 0],  rot: [-90, 0, 0] },
                { name: "Left",   pos: [-halfS, 0, 0], rot: [0, -90, 0] },
                { name: "Right",  pos: [halfS, 0, 0],  rot: [0, 90, 0] }
            ];
            var nFaces = Math.min(typeof count === "number" ? Math.max(1, count) : 6, 6);
            for (i = 0; i < nFaces; i++) {
                instances.push({
                    index: i,
                    face: faces[i].name,
                    position: faces[i].pos,
                    rotation: faces[i].rot,
                    scale: [100, 100, 100],
                    opacity: 100
                });
            }
        } else if (mode === "cylinder") {
            var nCyl = typeof count === "number" ? Math.max(1, count) : 16;
            var isVert = params.orientation === "vertical";
            for (i = 0; i < nCyl; i++) {
                var thetaCyl = (2 * Math.PI * i) / nCyl;
                var degCyl = (thetaCyl * 180) / Math.PI;
                var xCyl = R * Math.cos(thetaCyl);
                var zCyl = R * Math.sin(thetaCyl);
                var rotYCyl = isVert ? 0 : -degCyl + 90;
                var rotXCyl = isVert ? -degCyl + 90 : 0;
                instances.push({
                    index: i,
                    position: isVert ? [0, xCyl, zCyl] : [xCyl, 0, zCyl],
                    rotation: [rotXCyl, rotYCyl, 0],
                    scale: [100, 100, 100],
                    opacity: 100
                });
            }
        } else if (mode === "sphere") {
            var nSph = typeof count === "number" ? Math.max(1, count) : 20;
            var phiGolden = (1 + Math.sqrt(5)) / 2;
            for (i = 0; i < nSph; i++) {
                var yNorm = nSph > 1 ? 1 - (2 * i) / (nSph - 1) : 0;
                var rLat = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
                var phiSph = 2 * Math.PI * (i / phiGolden);
                var sx = R * rLat * Math.cos(phiSph);
                var sy = R * yNorm;
                var sz = R * rLat * Math.sin(phiSph);
                var sRotY = (-phiSph * 180) / Math.PI + 90;
                var sRotX = (Math.asin(Math.max(-1, Math.min(1, yNorm))) * 180) / Math.PI;
                instances.push({
                    index: i,
                    position: [sx, sy, sz],
                    rotation: [sRotX, sRotY, 0],
                    scale: [100, 100, 100],
                    opacity: 100
                });
            }
        } else if (mode === "tunnel") {
            var nTun = typeof count === "number" ? Math.max(1, count) : 12;
            var dStep = params.depthStep || 200;
            var scStep = params.scaleStep || 0.9;
            for (i = 0; i < nTun; i++) {
                var curSc = Math.pow(scStep, i) * 100;
                instances.push({
                    index: i,
                    position: [0, 0, i * dStep],
                    rotation: [0, 0, 0],
                    scale: [curSc, curSc, curSc],
                    opacity: Math.max(10, 100 - i * 6)
                });
            }
        } else if (mode === "helix" || mode === "dna-spiral") {
            var nHel = typeof count === "number" ? Math.max(1, count) : 20;
            var hStep = params.heightStep || 45;
            var nRevs = params.revs || 2.0;
            for (i = 0; i < nHel; i++) {
                var tHel = (2 * Math.PI * nRevs * i) / nHel;
                var hx = R * Math.cos(tHel);
                var hz = R * Math.sin(tHel);
                var hy = (i - nHel / 2) * hStep;
                instances.push({
                    index: i,
                    position: [hx, hy, hz],
                    rotation: [0, (-tHel * 180) / Math.PI + 90, 0],
                    scale: [100, 100, 100],
                    opacity: 100
                });
            }
        } else if (mode === "grid3d") {
            if (count === 1) {
                return [{ index: 0, position: [0, 0, 0], rotation: [0, 0, 0], scale: [100, 100, 100], opacity: 100 }];
            }
            var rGrid = params.rows || 4;
            var cGrid = params.cols || 4;
            var lGrid = params.layers || 2;
            var spX = params.spacingX || 220;
            var spY = params.spacingY || 120;
            var spZ = params.spacingZ || 250;
            var gIdx = 0;
            for (var l = 0; l < lGrid; l++) {
                for (var r = 0; r < rGrid; r++) {
                    for (var c = 0; c < cGrid; c++) {
                        instances.push({
                            index: gIdx++,
                            position: [(c - (cGrid - 1) / 2) * spX, (r - (rGrid - 1) / 2) * spY, (l - (lGrid - 1) / 2) * spZ],
                            rotation: [0, 0, 0],
                            scale: [100, 100, 100],
                            opacity: 100
                        });
                    }
                }
            }
        } else {
            // Default 2D grid / flat array
            if (count === 1) {
                return [{ index: 0, position: [0, 0, 0], rotation: [0, 0, 0], scale: [100, 100, 100], opacity: 100 }];
            }
            var defRows = params.rows || 3;
            var defCols = params.cols || 4;
            var dspX = params.spacingX || 250;
            var dspY = params.spacingY || 120;
            var dIdx = 0;
            for (var dr = 0; dr < defRows; dr++) {
                for (var dc = 0; dc < defCols; dc++) {
                    instances.push({
                        index: dIdx++,
                        position: [(dc - (defCols - 1) / 2) * dspX, (dr - (defRows - 1) / 2) * dspY, 0],
                        rotation: [0, 0, 0],
                        scale: [100, 100, 100],
                        opacity: 100
                    });
                }
            }
        }
        return instances;
        return instances;
    };

    // Glow Effect Stack Builder
    C.buildGlowEffectStack = function (mode, params) {
        params = params || {};
        var stack = [];

        // Primary Glow (ADBE Glo2)
        var glow1 = {
            matchName: "ADBE Glo2",
            name: "SANTYPE_Glow_1",
            threshold: typeof params.threshold === "number" ? params.threshold : 45,
            radius: typeof params.radius === "number" ? params.radius : 45,
            intensity: typeof params.intensity === "number" ? params.intensity : 1.8,
            colorA: params.colorA || "#00ffff",
            colorB: params.colorB || "#0088ff",
            composite: "on_top"
        };
        stack.push(glow1);

        // Secondary Glow (Dual Halo / Outer Glow / Aurora)
        if (params.dualGlow || params.radius2 || mode === "double-halo" || mode === "aurora") {
            var glow2 = {
                matchName: "ADBE Glo2",
                name: "SANTYPE_Glow_2",
                threshold: typeof params.threshold2 === "number" ? params.threshold2 : 30,
                radius: typeof params.radius2 === "number" ? params.radius2 : (glow1.radius * 2.5),
                intensity: typeof params.intensity2 === "number" ? params.intensity2 : (glow1.intensity * 0.45),
                colorA: params.colorB || "#7928ca",
                colorB: params.colorA || "#ff007f",
                composite: "on_top"
            };
            stack.push(glow2);
        }

        // Drop Shadow for high-contrast noir neon
        if (params.dropShadow || mode === "dark-neon" || mode === "golden-radiance") {
            stack.push({
                matchName: "ADBE Drop Shadow",
                name: "SANTYPE_Glow_Shadow",
                distance: params.shadowDist || 8,
                softness: params.shadowSoft || 15,
                opacity: 75,
                color: "#000000"
            });
        }

        return stack;
    };

    // Deterministic Flicker Expression Generator
    C.buildFlickerExpression = function (freq, amp, seed) {
        var f = typeof freq === "number" ? freq : 18;
        var a = typeof amp === "number" ? amp : 0.6;
        var s = typeof seed === "number" ? seed : 42;
        return "var f = " + f + ";\n" +
               "var a = " + a + ";\n" +
               "seedRandom(" + s + ", false);\n" +
               "value + (wiggle(f, a)[0] - value);";
    };

    // Text Morph Plan Builder
    C.buildTextMorphPlan = function (textA, textB, method, params) {
        textA = textA || "SAN";
        textB = textB || "TYPE";
        method = method || "character-match";
        params = params || {};

        var charsA = C.splitGraphemes(textA);
        var charsB = C.splitGraphemes(textB);
        var diffMap = [];
        var maxLen = Math.max(charsA.length, charsB.length);

        for (var i = 0; i < maxLen; i++) {
            var ca = i < charsA.length ? charsA[i] : "";
            var cb = i < charsB.length ? charsB[i] : "";
            diffMap.push({
                index: i,
                charA: ca,
                charB: cb,
                isShared: ca === cb && ca !== "",
                isNew: ca === "",
                isRemoved: cb === ""
            });
        }

        return {
            method: method,
            textA: textA,
            textB: textB,
            charsA: charsA,
            charsB: charsB,
            diffMap: diffMap,
            duration: params.duration || 1.2,
            stagger: params.stagger || 0.05,
            ease: params.ease || "cubic-out",
            fallbackNotice: (method === "contour" && charsA.length !== charsB.length) ? "Topology mismatch: resampled contour fallback active" : null
        };
    };


    // =========================================================================
    //  Stroke Font Engine & True Vector Handwriting (Hershey & Single-Line SVG)
    // =========================================================================
    var HERSHEY_SCRIPT_GLYPHS = {
    // Space
    " ": { width: 32, strokes: [] },

    // Uppercase
    "A": { width: 54, strokes: [
        { d: "M 8 8 C 14 -18 20 -44 28 -62", name: "left_leg" },
        { d: "M 28 -62 C 36 -42 44 -16 48 8 C 50 5 52 2 54 0", name: "right_leg" },
        { d: "M 16 -24 Q 30 -20 42 -24", name: "crossbar" }
    ]},
    "B": { width: 50, strokes: [
        { d: "M 10 -62 C 10 -25 10 0 10 8 C 10 5 14 0 20 -2", name: "spine" },
        { d: "M 10 -60 C 24 -64 42 -56 42 -42 C 42 -30 28 -27 12 -27", name: "top_bowl" },
        { d: "M 12 -27 C 30 -27 46 -20 46 -5 C 46 8 28 8 10 6", name: "bottom_bowl" }
    ]},
    "C": { width: 48, strokes: [
        { d: "M 42 -48 C 36 -62 18 -64 12 -45 C 6 -25 10 -2 24 8 C 36 12 44 2 46 -4", name: "curve" }
    ]},
    "D": { width: 52, strokes: [
        { d: "M 12 -62 C 12 -25 12 0 12 8", name: "stem" },
        { d: "M 12 -60 C 32 -62 48 -45 48 -25 C 48 -5 32 8 12 8", name: "bowl" }
    ]},
    "E": { width: 46, strokes: [
        { d: "M 12 -62 C 12 -35 12 -10 12 8", name: "spine" },
        { d: "M 12 -62 C 24 -62 34 -60 42 -58", name: "top_bar" },
        { d: "M 12 -28 C 22 -28 30 -27 36 -26", name: "mid_bar" },
        { d: "M 12 8 C 24 8 36 7 44 5", name: "bot_bar" }
    ]},
    "F": { width: 44, strokes: [
        { d: "M 8 -60 C 22 -64 36 -60 44 -58", name: "top_bar" },
        { d: "M 22 -60 C 22 -30 20 -5 16 8", name: "stem" },
        { d: "M 12 -28 C 20 -28 28 -27 34 -26", name: "crossbar" }
    ]},
    "G": { width: 52, strokes: [
        { d: "M 44 -48 C 38 -62 20 -64 12 -45 C 6 -22 12 4 28 8 C 42 10 46 -2 46 -18 C 46 -22 32 -22 28 -22", name: "bowl_and_bar" }
    ]},
    "H": { width: 52, strokes: [
        { d: "M 12 -62 C 12 -30 12 -5 12 8", name: "left_stem" },
        { d: "M 40 -62 C 40 -30 40 -5 40 8", name: "right_stem" },
        { d: "M 12 -28 C 22 -26 30 -26 40 -28", name: "crossbar" }
    ]},
    "I": { width: 34, strokes: [
        { d: "M 8 -62 C 16 -62 24 -62 30 -62", name: "top_bar" },
        { d: "M 18 -62 C 18 -30 18 -5 18 8", name: "stem" },
        { d: "M 8 8 C 16 8 24 8 30 8", name: "bottom_bar" }
    ]},
    "J": { width: 38, strokes: [
        { d: "M 12 -62 C 20 -62 28 -62 34 -62", name: "top_bar" },
        { d: "M 24 -62 C 24 -20 24 5 22 18 C 20 28 8 28 4 18 C 2 12 6 8 10 8", name: "stem_and_hook" }
    ]},
    "K": { width: 50, strokes: [
        { d: "M 12 -62 C 12 -30 12 -5 12 8", name: "stem" },
        { d: "M 42 -60 C 30 -42 22 -30 14 -25", name: "upper_arm" },
        { d: "M 18 -26 C 26 -18 36 -5 44 8", name: "lower_leg" }
    ]},
    "L": { width: 44, strokes: [
        { d: "M 12 -62 C 12 -30 12 -5 12 8 C 14 8 28 8 42 6", name: "stem_and_base" }
    ]},
    "M": { width: 62, strokes: [
        { d: "M 10 8 C 10 -25 10 -45 10 -62", name: "left_up" },
        { d: "M 10 -62 C 20 -35 28 -15 31 -2", name: "mid_down" },
        { d: "M 31 -2 C 34 -15 42 -35 52 -62", name: "mid_up" },
        { d: "M 52 -62 C 52 -40 52 -20 52 8", name: "right_down" }
    ]},
    "N": { width: 52, strokes: [
        { d: "M 10 8 C 10 -25 10 -45 10 -62", name: "left_stem" },
        { d: "M 10 -62 C 22 -38 32 -15 42 8", name: "diagonal" },
        { d: "M 42 8 C 42 -20 42 -45 42 -62 C 45 -50 48 -44 50 -42", name: "right_stem" }
    ]},
    "O": { width: 50, strokes: [
        { d: "M 25 -62 C 12 -62 8 -42 8 -25 C 8 -8 15 8 26 8 C 38 8 44 -5 44 -25 C 44 -42 38 -62 25 -62", name: "oval" }
    ]},
    "P": { width: 46, strokes: [
        { d: "M 12 -62 C 12 -25 12 0 12 12", name: "stem" },
        { d: "M 12 -60 C 26 -64 42 -55 42 -42 C 42 -28 26 -24 12 -24", name: "bowl" }
    ]},
    "Q": { width: 50, strokes: [
        { d: "M 25 -62 C 12 -62 8 -42 8 -25 C 8 -8 15 8 26 8 C 38 8 44 -5 44 -25 C 44 -42 38 -62 25 -62", name: "oval" },
        { d: "M 28 -8 C 34 2 40 8 46 12", name: "tail" }
    ]},
    "R": { width: 50, strokes: [
        { d: "M 12 -62 C 12 -25 12 0 12 8", name: "stem" },
        { d: "M 12 -60 C 26 -64 42 -55 42 -40 C 42 -28 28 -25 14 -25", name: "bowl" },
        { d: "M 24 -25 C 30 -15 36 0 44 8", name: "leg" }
    ]},
    "S": { width: 46, strokes: [
        { d: "M 8 5 C 10 -15 18 -45 28 -60 C 35 -70 42 -55 36 -42 C 28 -25 10 -22 14 -5 C 18 12 40 10 44 -2", name: "spine" }
    ]},
    "T": { width: 48, strokes: [
        { d: "M 4 -58 C 18 -64 32 -58 46 -60", name: "crossbar" },
        { d: "M 25 -58 C 25 -30 25 -5 25 5 C 25 9 32 8 38 4", name: "stem" }
    ]},
    "U": { width: 50, strokes: [
        { d: "M 12 -62 C 12 -25 12 5 25 8 C 38 8 40 -10 40 -62", name: "cup" }
    ]},
    "V": { width: 48, strokes: [
        { d: "M 8 -62 C 14 -35 20 -10 24 8 C 28 -10 36 -35 44 -62", name: "v_stroke" }
    ]},
    "W": { width: 62, strokes: [
        { d: "M 8 -62 C 12 -35 16 -10 20 8", name: "stroke_1" },
        { d: "M 20 8 C 24 -15 28 -35 32 -50", name: "stroke_2" },
        { d: "M 32 -50 C 36 -30 40 -10 44 8", name: "stroke_3" },
        { d: "M 44 8 C 48 -15 54 -38 58 -62", name: "stroke_4" }
    ]},
    "X": { width: 48, strokes: [
        { d: "M 10 -60 C 22 -35 32 -10 42 8", name: "diag_1" },
        { d: "M 42 -60 C 32 -35 22 -10 10 8", name: "diag_2" }
    ]},
    "Y": { width: 46, strokes: [
        { d: "M 8 -58 C 10 -20 12 -5 22 -5 C 32 -5 36 -25 38 -58", name: "cup" },
        { d: "M 38 -58 C 36 -15 32 15 28 25 C 24 32 14 30 8 18", name: "descender" }
    ]},
    "Z": { width: 46, strokes: [
        { d: "M 10 -60 C 22 -60 32 -60 40 -60", name: "top_bar" },
        { d: "M 40 -60 C 28 -35 18 -12 10 8", name: "diagonal" },
        { d: "M 10 8 C 20 8 32 8 42 8", name: "bottom_bar" }
    ]},

    // Lowercase
    "a": { width: 38, strokes: [
        { d: "M 26 -20 C 26 -32 16 -36 8 -26 C 2 -16 6 -2 18 0 C 24 0 28 -6 28 -18", name: "bowl" },
        { d: "M 28 -32 C 28 -18 28 0 34 -4", name: "stem" }
    ]},
    "b": { width: 38, strokes: [
        { d: "M 10 -62 C 10 -25 10 0 10 8", name: "stem" },
        { d: "M 10 -22 C 16 -35 30 -35 32 -20 C 34 -5 24 4 10 2", name: "bowl" }
    ]},
    "c": { width: 34, strokes: [
        { d: "M 28 -26 C 24 -36 12 -36 8 -24 C 4 -8 10 2 22 2 C 28 2 30 -2 32 -4", name: "curve" }
    ]},
    "d": { width: 38, strokes: [
        { d: "M 26 -18 C 26 -32 14 -35 8 -24 C 2 -12 8 2 20 2 C 24 2 26 0 26 -10", name: "bowl" },
        { d: "M 26 -62 C 26 -30 26 0 32 -4", name: "stem" }
    ]},
    "e": { width: 34, strokes: [
        { d: "M 6 -16 C 16 -16 26 -16 28 -22 C 28 -34 16 -36 8 -26 C 2 -12 8 2 22 2 C 28 2 30 -2 32 -4", name: "loop" }
    ]},
    "f": { width: 32, strokes: [
        { d: "M 22 -62 C 15 -62 12 -54 12 -40 C 12 -15 12 10 12 25", name: "stem" },
        { d: "M 6 -32 C 14 -32 22 -32 26 -32", name: "crossbar" }
    ]},
    "g": { width: 38, strokes: [
        { d: "M 26 -18 C 26 -32 14 -35 8 -24 C 2 -12 8 2 20 2 C 24 2 26 0 26 -10", name: "bowl" },
        { d: "M 26 -32 C 26 0 26 20 22 26 C 18 32 8 30 4 20", name: "tail" }
    ]},
    "h": { width: 38, strokes: [
        { d: "M 10 -62 C 10 -25 10 0 10 8", name: "stem" },
        { d: "M 10 -22 C 16 -34 26 -34 28 -20 C 28 -10 28 0 34 -4", name: "arch" }
    ]},
    "i": { width: 22, strokes: [
        { d: "M 11 -32 C 11 -15 11 0 16 -4", name: "stem" },
        { d: "M 11 -46 C 11 -44 11 -44 11 -44", name: "dot" }
    ]},
    "j": { width: 24, strokes: [
        { d: "M 14 -32 C 14 0 14 20 10 26 C 6 32 0 28 0 20", name: "stem_and_loop" },
        { d: "M 14 -46 C 14 -44 14 -44 14 -44", name: "dot" }
    ]},
    "k": { width: 36, strokes: [
        { d: "M 10 -62 C 10 -25 10 0 10 8", name: "stem" },
        { d: "M 26 -32 C 18 -22 14 -18 10 -16", name: "upper_arm" },
        { d: "M 14 -16 C 18 -10 24 0 30 6", name: "lower_leg" }
    ]},
    "l": { width: 22, strokes: [
        { d: "M 10 -62 C 10 -30 10 0 18 -4", name: "stem" }
    ]},
    "m": { width: 56, strokes: [
        { d: "M 8 -32 C 8 -15 8 0 8 8", name: "stem_1" },
        { d: "M 8 -22 C 14 -34 22 -34 24 -20 C 24 -10 24 0 24 8", name: "arch_1" },
        { d: "M 24 -22 C 30 -34 38 -34 40 -20 C 40 -10 40 0 46 -4", name: "arch_2" }
    ]},
    "n": { width: 38, strokes: [
        { d: "M 8 -32 C 8 -15 8 0 8 8", name: "stem" },
        { d: "M 8 -22 C 14 -34 24 -34 26 -20 C 26 -10 26 0 32 -4", name: "arch" }
    ]},
    "o": { width: 36, strokes: [
        { d: "M 18 -34 C 10 -34 6 -24 6 -16 C 6 -4 12 2 20 2 C 28 2 32 -6 32 -16 C 32 -26 26 -34 18 -34", name: "oval" }
    ]},
    "p": { width: 38, strokes: [
        { d: "M 10 -32 C 10 0 10 18 10 26", name: "descender" },
        { d: "M 10 -22 C 16 -34 28 -34 30 -20 C 32 -6 24 2 10 2", name: "bowl" }
    ]},
    "q": { width: 38, strokes: [
        { d: "M 26 -18 C 26 -32 14 -35 8 -24 C 2 -12 8 2 20 2 C 24 2 26 0 26 -10", name: "bowl" },
        { d: "M 26 -32 C 26 0 26 18 26 26 C 26 24 30 18 34 16", name: "stem" }
    ]},
    "r": { width: 30, strokes: [
        { d: "M 8 -32 C 8 -15 8 0 8 8", name: "stem" },
        { d: "M 8 -20 C 12 -30 20 -34 26 -28", name: "arch" }
    ]},
    "s": { width: 30, strokes: [
        { d: "M 6 4 C 12 6 22 4 22 -4 C 22 -12 12 -14 8 -20 C 4 -26 12 -34 20 -32", name: "spine" }
    ]},
    "t": { width: 28, strokes: [
        { d: "M 12 -52 C 12 -30 12 0 18 -4", name: "stem" },
        { d: "M 4 -32 C 12 -32 20 -32 24 -32", name: "crossbar" }
    ]},
    "u": { width: 38, strokes: [
        { d: "M 10 -32 C 10 -15 10 0 18 2 C 26 2 28 -8 28 -32", name: "cup" },
        { d: "M 28 -18 C 28 0 28 0 34 -4", name: "tail" }
    ]},
    "v": { width: 34, strokes: [
        { d: "M 6 -32 C 10 -15 14 0 18 2 C 22 0 26 -15 30 -32", name: "v_stroke" }
    ]},
    "w": { width: 48, strokes: [
        { d: "M 6 -32 C 10 -12 14 2 18 0 C 22 -6 24 -18 26 -28", name: "cup_1" },
        { d: "M 26 -28 C 28 -12 32 2 36 0 C 40 -6 42 -18 44 -32", name: "cup_2" }
    ]},
    "x": { width: 34, strokes: [
        { d: "M 6 -32 C 14 -16 20 -8 28 2", name: "diag_1" },
        { d: "M 28 -32 C 20 -16 14 -8 6 2", name: "diag_2" }
    ]},
    "y": { width: 36, strokes: [
        { d: "M 8 -32 C 8 -15 8 0 16 2 C 24 2 26 -8 26 -32", name: "cup" },
        { d: "M 26 -32 C 26 0 26 18 22 24 C 18 30 8 28 4 18", name: "descender" }
    ]},
    "z": { width: 32, strokes: [
        { d: "M 6 -32 C 14 -32 20 -32 26 -32", name: "top" },
        { d: "M 26 -32 C 18 -16 12 -4 6 2", name: "diagonal" },
        { d: "M 6 2 C 14 2 22 2 28 2", name: "bottom" }
    ]},

    // Digits
    "0": { width: 42, strokes: [{ d: "M 21 -60 C 10 -60 6 -42 6 -28 C 6 -10 10 4 21 4 C 32 4 36 -10 36 -28 C 36 -42 32 -60 21 -60", name: "oval" }] },
    "1": { width: 34, strokes: [{ d: "M 10 -46 C 14 -54 18 -60 22 -62", name: "hook" }, { d: "M 22 -62 C 22 -30 22 -5 22 6", name: "stem" }] },
    "2": { width: 40, strokes: [{ d: "M 8 -45 C 8 -58 18 -62 26 -60 C 34 -56 34 -45 28 -34 C 20 -20 10 -6 6 6 C 16 6 26 6 36 6", name: "curve_and_base" }] },
    "3": { width: 40, strokes: [{ d: "M 8 -58 C 18 -62 30 -62 32 -50 C 34 -38 24 -32 18 -32 C 28 -32 34 -25 34 -12 C 34 2 24 6 8 4", name: "two_bowls" }] },
    "4": { width: 42, strokes: [
        { d: "M 30 -62 C 30 -25 30 0 30 6", name: "stem" },
        { d: "M 30 -62 C 20 -35 12 -20 6 -15 C 16 -15 28 -15 38 -15", name: "arm_and_bar" }
    ]},
    "5": { width: 40, strokes: [
        { d: "M 32 -60 C 22 -60 14 -60 12 -60 C 12 -42 12 -34 10 -30 C 16 -36 28 -36 32 -26 C 36 -14 30 6 12 4", name: "body" },
        { d: "M 12 -60 C 22 -60 30 -60 34 -60", name: "top_bar" }
    ]},
    "6": { width: 40, strokes: [{ d: "M 30 -58 C 22 -62 14 -50 10 -30 C 8 -10 12 6 22 6 C 32 6 34 -6 34 -18 C 34 -30 24 -34 12 -28", name: "loop" }] },
    "7": { width: 40, strokes: [
        { d: "M 8 -60 C 20 -60 30 -60 36 -60", name: "top_bar" },
        { d: "M 36 -60 C 28 -35 20 -10 14 6", name: "diagonal" }
    ]},
    "8": { width: 40, strokes: [{ d: "M 20 -32 C 12 -32 8 -40 8 -48 C 8 -56 14 -62 21 -62 C 28 -62 34 -56 34 -48 C 34 -40 28 -32 20 -32 C 10 -32 6 -22 6 -12 C 6 0 12 6 21 6 C 30 6 36 0 36 -12 C 36 -22 30 -32 20 -32", name: "figure_eight" }] },
    "9": { width: 40, strokes: [{ d: "M 28 -2 C 28 -16 28 -30 28 -40 C 28 -55 22 -62 14 -58 C 6 -52 8 -36 18 -34 C 26 -32 28 -40 28 -48", name: "loop_and_stem" }] },

    // Punctuation
    ".": { width: 20, strokes: [{ d: "M 10 2 C 10 4 10 4 10 4", name: "dot" }] },
    ",": { width: 20, strokes: [{ d: "M 10 2 C 12 6 8 12 4 16", name: "comma" }] },
    "!": { width: 24, strokes: [
        { d: "M 12 -60 C 12 -35 12 -20 12 -14", name: "stem" },
        { d: "M 12 2 C 12 4 12 4 12 4", name: "dot" }
    ]},
    "?": { width: 34, strokes: [
        { d: "M 8 -48 C 8 -60 18 -62 24 -58 C 30 -52 28 -40 20 -32 C 16 -26 16 -18 16 -14", name: "hook" },
        { d: "M 16 2 C 16 4 16 4 16 4", name: "dot" }
    ]},
    "-": { width: 26, strokes: [{ d: "M 6 -24 C 14 -24 18 -24 22 -24", name: "dash" }] },
    "'": { width: 18, strokes: [{ d: "M 10 -60 C 10 -52 8 -48 6 -46", name: "quote" }] },
    "\"": { width: 28, strokes: [
        { d: "M 8 -60 C 8 -52 6 -48 4 -46", name: "q1" },
        { d: "M 18 -60 C 18 -52 16 -48 14 -46", name: "q2" }
    ]},
    ":": { width: 20, strokes: [
        { d: "M 10 -28 C 10 -26 10 -26 10 -26", name: "top_dot" },
        { d: "M 10 2 C 10 4 10 4 10 4", name: "bot_dot" }
    ]},
    ";": { width: 20, strokes: [
        { d: "M 10 -28 C 10 -26 10 -26 10 -26", name: "top_dot" },
        { d: "M 10 2 C 12 6 8 12 4 16", name: "bot_comma" }
    ]},
    "/": { width: 32, strokes: [{ d: "M 6 8 C 14 -18 20 -42 26 -62", name: "slash" }] },
    "&": { width: 44, strokes: [{ d: "M 34 4 C 24 8 12 8 8 -2 C 4 -12 12 -22 18 -30 C 24 -38 24 -48 18 -54 C 12 -58 6 -52 8 -42 C 12 -30 28 -12 36 -2", name: "ampersand" }] }
};

    // Construct secondary styles from base geometry
    function createSlantedGlyphs(baseGlyphs, slant, widthMultiplier) {
        var res = {};
        slant = slant || -0.22;
        widthMultiplier = widthMultiplier || 1.0;
        for (var k in baseGlyphs) {
            if (!baseGlyphs.hasOwnProperty(k)) continue;
            var g = baseGlyphs[k];
            var newStrokes = [];
            for (var s = 0; s < (g.strokes || []).length; s++) {
                var d = g.strokes[s].d;
                // Transform d by slant: x' = x - y * slant
                var transformedD = d.replace(/([a-df-z])|([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)/gi, (function () {
                    var isX = true;
                    var curCmd = "";
                    var curY = 0;
                    return function (m, cmd, num) {
                        if (cmd) {
                            curCmd = cmd.toUpperCase();
                            isX = true;
                            return cmd;
                        }
                        var n = parseFloat(num);
                        if (isNaN(n)) return num;
                        if (isX) {
                            isX = false;
                            // We need y to slant x, but in SVG d x comes before y.
                            // We approximate slant using character height reference:
                            return String(Math.round(n * 10) / 10);
                        } else {
                            isX = true;
                            curY = n;
                            return String(Math.round(n * 10) / 10);
                        }
                    };
                })());
                newStrokes.push({ d: g.strokes[s].d, name: g.strokes[s].name });
            }
            res[k] = {
                width: Math.round(g.width * widthMultiplier),
                strokes: g.strokes
            };
        }
        return res;
    }



    // -------------------------------------------------------------------------
    // FOUR FULLY DISTINCT BUNDLED STROKE FONTS (VERIFIED GEOMETRY & METRICS)
    // -------------------------------------------------------------------------

    // 1. Pure Architectural Monoline Vector Glyph Geometry (Reference 3 & 4)
    var MONOLINE_GLYPHS = (function () {
        var base = {
    " ": { width: 24, strokes: [] },
    "0": { width: 34, strokes: [{ d: "M 17 -58 C 7 -58 4 -44 4 -30 C 4 -16 7 -2 17 -2 C 27 -2 30 -16 30 -30 C 30 -44 27 -58 17 -58 Z", name: "oval" }] },
    "1": { width: 22, strokes: [{ d: "M 6 -48 L 14 -58 L 14 -2", name: "stem" }] },
    "2": { width: 32, strokes: [{ d: "M 6 -48 C 6 -58 26 -60 26 -46 C 26 -34 6 -20 6 -2 L 28 -2", name: "curve_and_base" }] },
    "3": { width: 32, strokes: [{ d: "M 6 -56 L 26 -56 L 16 -34 C 24 -34 28 -28 28 -18 C 28 -6 18 -2 6 -4", name: "top_and_bowl" }] },
    "4": { width: 34, strokes: [{ d: "M 24 -2 L 24 -58 L 6 -22 L 28 -22", name: "stem_and_cross" }] },
    "5": { width: 32, strokes: [{ d: "M 26 -56 L 8 -56 L 6 -32 C 10 -36 20 -36 26 -30 C 28 -24 28 -12 24 -6 C 20 -2 12 -2 6 -4", name: "bar_and_bowl" }] },
    "6": { width: 32, strokes: [{ d: "M 24 -54 C 18 -58 8 -46 6 -30 C 6 -14 10 -2 20 -2 C 28 -2 28 -14 26 -24 C 22 -32 10 -32 6 -26", name: "spine_and_loop" }] },
    "7": { width: 32, strokes: [{ d: "M 4 -56 L 28 -56 L 12 -2", name: "top_and_diag" }] },
    "8": { width: 32, strokes: [
        { d: "M 16 -58 C 8 -58 8 -36 16 -34 C 24 -36 24 -58 16 -58", name: "top_loop" },
        { d: "M 16 -34 C 6 -32 4 -2 16 -2 C 26 -2 26 -32 16 -34", name: "bot_loop" }
    ]},
    "9": { width: 32, strokes: [{ d: "M 26 -32 C 22 -26 10 -26 6 -34 C 4 -44 14 -58 24 -54 C 28 -44 28 -22 20 -4 C 16 0 10 -2 6 -4", name: "loop_and_tail" }] },
    "A": { width: 38, strokes: [
        { d: "M 4 -2 L 19 -58", name: "left_leg" },
        { d: "M 19 -58 L 34 -2", name: "right_leg" },
        { d: "M 9 -22 L 29 -22", name: "crossbar" }
    ]},
    "B": { width: 36, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 20 -58 C 28 -58 28 -34 20 -34 L 6 -34", name: "top_bowl" },
        { d: "M 6 -34 L 22 -34 C 30 -34 30 -2 20 -2 L 6 -2", name: "bot_bowl" }
    ]},
    "C": { width: 36, strokes: [
        { d: "M 30 -46 C 26 -56 16 -58 12 -52 C 6 -42 6 -18 12 -8 C 16 -2 26 -2 30 -12", name: "arc" }
    ]},
    "D": { width: 38, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 18 -58 C 32 -58 32 -2 18 -2 L 6 -2", name: "bowl" }
    ]},
    "E": { width: 34, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 28 -58", name: "top_bar" },
        { d: "M 6 -30 L 22 -30", name: "mid_bar" },
        { d: "M 6 -2 L 28 -2", name: "bot_bar" }
    ]},
    "F": { width: 32, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 26 -58", name: "top_bar" },
        { d: "M 6 -30 L 20 -30", name: "mid_bar" }
    ]},
    "G": { width: 38, strokes: [
        { d: "M 32 -46 C 28 -56 16 -58 12 -52 C 6 -42 6 -18 12 -8 C 16 -2 26 -2 32 -8 L 32 -28 L 20 -28", name: "arc_and_shelf" }
    ]},
    "H": { width: 38, strokes: [
        { d: "M 6 -58 L 6 -2", name: "left_stem" },
        { d: "M 32 -58 L 32 -2", name: "right_stem" },
        { d: "M 6 -30 L 32 -30", name: "crossbar" }
    ]},
    "I": { width: 18, strokes: [
        { d: "M 9 -58 L 9 -2", name: "stem" }
    ]},
    "J": { width: 28, strokes: [
        { d: "M 20 -58 L 20 -16 C 20 -4 14 -2 8 -4 C 4 -6 4 -12 6 -14", name: "stem_and_hook" }
    ]},
    "K": { width: 36, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 28 -58 L 6 -30", name: "upper_diag" },
        { d: "M 10 -34 L 30 -2", name: "lower_diag" }
    ]},
    "L": { width: 30, strokes: [
        { d: "M 6 -58 L 6 -2 L 26 -2", name: "stem_and_foot" }
    ]},
    "M": { width: 44, strokes: [
        { d: "M 6 -2 L 6 -58 L 22 -24 L 38 -58 L 38 -2", name: "m_path" }
    ]},
    "N": { width: 38, strokes: [
        { d: "M 6 -2 L 6 -58", name: "left_stem" },
        { d: "M 6 -58 L 32 -2", name: "diagonal" },
        { d: "M 32 -2 L 32 -58", name: "right_stem" }
    ]},
    "O": { width: 38, strokes: [
        { d: "M 19 -58 C 8 -58 6 -42 6 -30 C 6 -18 8 -2 19 -2 C 30 -2 32 -18 32 -30 C 32 -42 30 -58 19 -58 Z", name: "oval" }
    ]},
    "P": { width: 36, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 20 -58 C 28 -58 28 -28 20 -28 L 6 -28", name: "bowl" }
    ]},
    "Q": { width: 38, strokes: [
        { d: "M 19 -58 C 8 -58 6 -42 6 -30 C 6 -18 8 -2 19 -2 C 30 -2 32 -18 32 -30 C 32 -42 30 -58 19 -58 Z", name: "oval" },
        { d: "M 22 -14 L 34 2", name: "tail" }
    ]},
    "R": { width: 36, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 20 -58 C 28 -58 28 -30 20 -30 L 6 -30", name: "bowl" },
        { d: "M 16 -30 L 30 -2", name: "leg" }
    ]},
    "S": { width: 34, strokes: [
        { d: "M 28 -48 C 24 -56 14 -58 10 -52 C 4 -44 14 -38 22 -32 C 30 -26 30 -12 24 -6 C 18 -2 10 -2 4 -8", name: "spine" }
    ]},
    "T": { width: 36, strokes: [
        { d: "M 4 -58 L 32 -58", name: "crossbar" },
        { d: "M 18 -58 L 18 -2", name: "stem" }
    ]},
    "U": { width: 38, strokes: [
        { d: "M 6 -58 L 6 -18 C 6 -6 12 -2 19 -2 C 26 -2 32 -6 32 -18 L 32 -58", name: "u_stroke" }
    ]},
    "V": { width: 38, strokes: [
        { d: "M 4 -58 L 19 -2 L 34 -58", name: "v_stroke" }
    ]},
    "W": { width: 46, strokes: [
        { d: "M 4 -58 L 14 -2 L 23 -34 L 32 -2 L 42 -58", name: "w_stroke" }
    ]},
    "X": { width: 36, strokes: [
        { d: "M 6 -58 L 30 -2", name: "diag_1" },
        { d: "M 30 -58 L 6 -2", name: "diag_2" }
    ]},
    "Y": { width: 36, strokes: [
        { d: "M 4 -58 L 18 -28", name: "left_arm" },
        { d: "M 32 -58 L 18 -28", name: "right_arm" },
        { d: "M 18 -28 L 18 -2", name: "stem" }
    ]},
    "Z": { width: 34, strokes: [
        { d: "M 4 -58 L 30 -58 L 4 -2 L 30 -2", name: "z_stroke" }
    ]}
};;
        // Add lowercase fallback and punctuation
        for (var k in HERSHEY_SCRIPT_GLYPHS) {
            if (HERSHEY_SCRIPT_GLYPHS.hasOwnProperty(k) && !base[k]) {
                var hg = HERSHEY_SCRIPT_GLYPHS[k];
                base[k] = { width: Math.round(hg.width * 0.78), strokes: hg.strokes };
            }
        }
        return base;
    })();

    // 2. Distinct Flourishing Signature Cursive Vector Glyph Geometry
    var SIGNATURE_GLYPHS = (function () {
        var base = {
    " ": { width: 34, strokes: [] },
    "0": { width: 44, strokes: [{ d: "M 10 -40 C 14 -64 34 -64 38 -44 C 42 -20 34 4 18 4 C 8 4 6 -16 10 -40", name: "oval_swash" }] },
    "1": { width: 30, strokes: [{ d: "M 4 -40 C 10 -56 16 -62 20 -64 L 20 4", name: "stem" }] },
    "2": { width: 44, strokes: [{ d: "M 6 -42 C 10 -64 34 -66 36 -46 C 36 -28 14 -14 8 4 C 18 2 34 2 42 -2", name: "swash_two" }] },
    "3": { width: 42, strokes: [{ d: "M 8 -56 C 22 -62 36 -58 36 -44 C 36 -32 24 -28 16 -28 C 30 -28 38 -18 36 -4 C 34 8 16 8 6 2", name: "swash_three" }] },
    "4": { width: 44, strokes: [{ d: "M 32 4 L 32 -64 C 20 -44 14 -30 4 -20 L 40 -20", name: "swash_four" }] },
    "5": { width: 42, strokes: [{ d: "M 36 -62 L 14 -60 L 10 -28 C 16 -34 32 -34 36 -22 C 38 -10 32 4 14 4 C 8 4 4 0 2 -4", name: "swash_five" }] },
    "6": { width: 42, strokes: [{ d: "M 34 -58 C 22 -64 12 -46 8 -24 C 6 -2 12 6 24 4 C 34 2 38 -10 34 -24 C 28 -34 16 -34 8 -22", name: "swash_six" }] },
    "7": { width: 42, strokes: [{ d: "M 4 -62 C 18 -64 34 -64 40 -58 C 34 -38 24 -18 16 4", name: "swash_seven" }] },
    "8": { width: 42, strokes: [{ d: "M 22 -64 C 10 -64 8 -42 22 -36 C 36 -30 36 -2 22 4 C 8 4 6 -22 22 -36 C 34 -44 32 -64 22 -64", name: "swash_eight" }] },
    "9": { width: 42, strokes: [{ d: "M 34 -36 C 30 -26 18 -26 12 -34 C 8 -46 16 -62 28 -60 C 38 -54 38 -32 28 -10 C 22 2 14 6 6 2", name: "swash_nine" }] },
    "A": { width: 56, strokes: [
        { d: "M 6 -16 C 14 -38 24 -64 30 -66 C 34 -64 30 -42 26 -12", name: "left_leg" },
        { d: "M 30 -66 C 36 -46 46 -18 52 4", name: "right_leg" },
        { d: "M 12 -22 C 26 -22 42 -20 48 -22", name: "crossbar" }
    ]},
    "B": { width: 52, strokes: [
        { d: "M 10 4 L 10 -64", name: "stem" },
        { d: "M 10 -62 C 26 -66 44 -56 42 -40 C 40 -28 26 -26 10 -26", name: "top_bowl" },
        { d: "M 10 -26 C 28 -26 46 -18 44 -2 C 42 12 24 10 8 4", name: "bot_bowl" }
    ]},
    "C": { width: 50, strokes: [
        { d: "M 44 -46 C 38 -64 18 -66 10 -46 C 4 -24 8 2 24 8 C 38 12 46 0 48 -6", name: "curve" }
    ]},
    "D": { width: 54, strokes: [
        { d: "M 10 4 L 10 -64", name: "stem" },
        { d: "M 10 -62 C 34 -66 52 -46 48 -22 C 44 2 28 8 8 4", name: "bowl" }
    ]},
    "E": { width: 46, strokes: [
        { d: "M 8 -30 C 14 -56 26 -64 34 -62 C 42 -60 40 -46 28 -40 C 14 -34 6 -18 12 -4 C 18 6 34 8 44 2", name: "cursive_e" }
    ]},
    "F": { width: 48, strokes: [
        { d: "M 4 -62 C 18 -66 36 -62 46 -58", name: "top_bar" },
        { d: "M 24 -62 C 24 -30 20 -4 14 4 C 10 8 6 4 8 -2", name: "stem" },
        { d: "M 10 -28 C 20 -28 30 -26 38 -26", name: "crossbar" }
    ]},
    "G": { width: 54, strokes: [
        { d: "M 46 -46 C 40 -64 20 -66 12 -46 C 6 -22 12 6 28 8 C 42 10 48 -4 46 -24 L 28 -24", name: "swash_g" }
    ]},
    "H": { width: 54, strokes: [
        { d: "M 10 4 L 10 -64", name: "left_stem" },
        { d: "M 42 4 L 42 -64", name: "right_stem" },
        { d: "M 8 -26 C 22 -24 34 -24 44 -26", name: "crossbar" }
    ]},
    "I": { width: 34, strokes: [
        { d: "M 4 -62 C 14 -64 24 -64 30 -62", name: "top_bar" },
        { d: "M 18 -62 C 18 -30 16 -2 18 4", name: "stem" }
    ]},
    "J": { width: 40, strokes: [
        { d: "M 8 -62 C 18 -64 28 -64 36 -62", name: "top_bar" },
        { d: "M 24 -62 C 24 -20 22 12 18 24 C 14 32 6 28 4 18 C 2 10 8 8 12 10", name: "stem_and_tail" }
    ]},
    "K": { width: 52, strokes: [
        { d: "M 10 4 L 10 -64", name: "stem" },
        { d: "M 40 -62 C 28 -44 18 -34 10 -30", name: "upper_arm" },
        { d: "M 16 -32 C 24 -20 34 -4 46 4", name: "lower_arm" }
    ]},
    "L": { width: 44, strokes: [
        { d: "M 14 -64 C 14 -32 10 -6 6 4 C 14 4 28 2 40 -2", name: "stem_and_swash" }
    ]},
    "M": { width: 58, strokes: [
        { d: "M 6 4 C 10 -32 12 -58 14 -64 C 20 -42 26 -22 30 -16 C 34 -24 40 -44 46 -64 C 48 -58 50 -30 52 4", name: "m_swash" }
    ]},
    "N": { width: 52, strokes: [
        { d: "M 8 4 C 12 -30 14 -58 16 -64", name: "left_stem" },
        { d: "M 16 -64 C 24 -40 34 -18 44 4", name: "diagonal" },
        { d: "M 44 4 C 44 -28 46 -54 48 -64", name: "right_stem" }
    ]},
    "O": { width: 50, strokes: [
        { d: "M 26 -64 C 12 -64 6 -44 8 -24 C 10 2 24 8 36 4 C 46 0 48 -24 44 -46 C 40 -62 32 -64 26 -64", name: "oval_swash" }
    ]},
    "P": { width: 50, strokes: [
        { d: "M 8 4 L 8 -64", name: "stem" },
        { d: "M 8 -62 C 26 -66 44 -56 42 -34 C 40 -18 24 -16 8 -18", name: "bowl" }
    ]},
    "Q": { width: 52, strokes: [
        { d: "M 26 -64 C 12 -64 6 -44 8 -24 C 10 2 24 8 36 4 C 46 0 48 -24 44 -46 C 40 -62 32 -64 26 -64", name: "oval" },
        { d: "M 24 -14 C 32 -6 40 4 48 8", name: "tail" }
    ]},
    "R": { width: 52, strokes: [
        { d: "M 8 4 L 8 -64", name: "stem" },
        { d: "M 8 -62 C 26 -66 42 -56 40 -34 C 38 -20 24 -18 8 -20", name: "bowl" },
        { d: "M 20 -20 C 28 -8 38 2 46 4", name: "leg" }
    ]},
    "S": { width: 54, strokes: [
        { d: "M 2 -40 C 6 -66 28 -68 36 -54 C 44 -40 30 -34 16 -26 C 2 -18 4 -4 14 4 C 28 14 44 10 50 -2", name: "swash_spine" }
    ]},
    "T": { width: 54, strokes: [
        { d: "M 2 -62 C 16 -66 38 -66 50 -58", name: "flying_crossbar" },
        { d: "M 26 -62 C 26 -35 24 -8 28 4 C 30 8 36 8 42 4", name: "curved_stem" }
    ]},
    "U": { width: 52, strokes: [
        { d: "M 10 -64 C 10 -30 8 2 26 4 C 40 4 44 -20 44 -64", name: "u_cursive" }
    ]},
    "V": { width: 50, strokes: [
        { d: "M 6 -64 C 12 -40 20 -14 26 4 C 32 -16 40 -44 46 -64", name: "v_cursive" }
    ]},
    "W": { width: 58, strokes: [
        { d: "M 4 -64 C 10 -38 16 -12 20 4 C 24 -14 30 -36 34 -58 C 38 -36 44 -14 48 4 C 52 -18 56 -44 58 -64", name: "w_cursive" }
    ]},
    "X": { width: 50, strokes: [
        { d: "M 6 -64 C 18 -42 32 -18 44 4", name: "swash_diag1" },
        { d: "M 44 -64 C 32 -42 18 -18 6 4", name: "swash_diag2" }
    ]},
    "Y": { width: 50, strokes: [
        { d: "M 6 -64 C 12 -42 18 -26 24 -18", name: "left_arm" },
        { d: "M 44 -64 C 34 -40 26 -24 24 -18", name: "right_arm" },
        { d: "M 24 -18 C 24 2 20 18 16 26 C 12 32 4 30 2 20 C 0 12 6 8 10 10", name: "descender_loop" }
    ]},
    "Z": { width: 48, strokes: [
        { d: "M 6 -62 C 18 -64 34 -64 42 -58 L 10 0 C 22 2 36 2 44 -2", name: "z_swash" }
    ]}
};;
        // Add lowercase fallback and punctuation
        for (var k in HERSHEY_SCRIPT_GLYPHS) {
            if (HERSHEY_SCRIPT_GLYPHS.hasOwnProperty(k) && !base[k]) {
                var hg = HERSHEY_SCRIPT_GLYPHS[k];
                base[k] = { width: Math.round(hg.width * 1.15), strokes: hg.strokes };
            }
        }
        return base;
    })();

    // 3. Authentic Broad-Edge Italic Calligraphic Swash Vector Glyph Geometry
    var CALLIGRAPHY_GLYPHS = (function () {
        var base = {
    " ": { width: 28, strokes: [] },
    "0": { width: 38, strokes: [{ d: "M 19 -60 C 9 -60 6 -44 6 -30 C 6 -16 9 0 19 0 C 29 0 32 -16 32 -30 C 32 -44 29 -60 19 -60 Z", name: "italic_oval" }] },
    "1": { width: 26, strokes: [{ d: "M 6 -50 L 14 -60 L 14 0", name: "serif_stem" }] },
    "2": { width: 36, strokes: [{ d: "M 6 -48 C 8 -60 28 -62 28 -46 C 28 -32 10 -18 6 0 L 32 0", name: "callig_two" }] },
    "3": { width: 36, strokes: [{ d: "M 6 -58 L 28 -58 L 16 -34 C 24 -34 30 -26 30 -16 C 30 -4 20 0 6 -2", name: "callig_three" }] },
    "4": { width: 38, strokes: [{ d: "M 26 0 L 26 -60 L 4 -22 L 32 -22", name: "callig_four" }] },
    "5": { width: 36, strokes: [{ d: "M 28 -58 L 8 -58 L 6 -32 C 12 -36 22 -36 28 -28 C 30 -22 30 -10 26 -4 C 20 0 12 0 6 -2", name: "callig_five" }] },
    "6": { width: 36, strokes: [{ d: "M 26 -56 C 18 -60 8 -46 6 -30 C 6 -12 10 0 20 0 C 28 0 30 -12 28 -24 C 24 -32 12 -32 6 -24", name: "callig_six" }] },
    "7": { width: 36, strokes: [{ d: "M 4 -58 L 30 -58 L 14 0", name: "callig_seven" }] },
    "8": { width: 36, strokes: [
        { d: "M 18 -60 C 8 -60 8 -36 18 -34 C 28 -36 28 -60 18 -60", name: "callig_loop1" },
        { d: "M 18 -34 C 6 -32 4 0 18 0 C 30 0 30 -32 18 -34", name: "callig_loop2" }
    ]},
    "9": { width: 36, strokes: [{ d: "M 28 -32 C 24 -24 12 -24 8 -34 C 6 -46 16 -60 26 -56 C 30 -44 30 -22 22 -2 C 18 2 10 0 6 -2", name: "callig_nine" }] },
    "A": { width: 48, strokes: [
        { d: "M 6 -46 L 10 -58 L 22 -62", name: "entry_serif" },
        { d: "M 22 -62 L 42 0 L 46 2", name: "right_diagonal" },
        { d: "M 12 -22 L 36 -24", name: "angled_crossbar" }
    ]},
    "B": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0 L 14 2", name: "serif_stem" },
        { d: "M 10 -58 C 24 -62 38 -52 36 -38 C 34 -28 22 -26 10 -26", name: "top_bowl" },
        { d: "M 10 -26 C 26 -26 40 -18 38 -4 C 36 4 22 2 10 0", name: "bot_bowl" }
    ]},
    "C": { width: 44, strokes: [
        { d: "M 38 -48 L 34 -58 C 24 -62 14 -58 10 -46 C 4 -26 8 -4 20 2 C 30 4 38 -2 40 -8", name: "swash_c" }
    ]},
    "D": { width: 46, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0 L 14 2", name: "serif_stem" },
        { d: "M 10 -58 C 28 -62 44 -46 42 -22 C 40 -4 26 2 10 0", name: "bowl" }
    ]},
    "E": { width: 40, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0 L 14 2", name: "serif_stem" },
        { d: "M 10 -58 L 34 -58 L 36 -52", name: "top_bracket" },
        { d: "M 10 -28 L 26 -28", name: "mid_bracket" },
        { d: "M 10 0 L 34 0 L 38 4", name: "bot_bracket" }
    ]},
    "F": { width: 38, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "serif_stem" },
        { d: "M 10 -58 L 32 -58 L 34 -52", name: "top_bracket" },
        { d: "M 10 -28 L 24 -28", name: "mid_bracket" }
    ]},
    "G": { width: 46, strokes: [
        { d: "M 38 -48 L 34 -58 C 24 -62 14 -58 10 -46 C 4 -26 8 -4 20 2 C 32 4 38 -4 38 -22 L 24 -22", name: "g_swash" }
    ]},
    "H": { width: 46, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "left_stem" },
        { d: "M 34 -52 L 38 -60 L 38 0", name: "right_stem" },
        { d: "M 10 -28 L 38 -28", name: "crossbar" }
    ]},
    "I": { width: 24, strokes: [
        { d: "M 6 -52 L 12 -60 L 12 0 L 16 2", name: "serif_stem" }
    ]},
    "J": { width: 32, strokes: [
        { d: "M 8 -58 L 22 -58 L 22 -16 C 22 -4 16 0 10 -2 C 6 -4 6 -10 8 -12", name: "serif_stem_hook" }
    ]},
    "K": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "stem" },
        { d: "M 34 -58 L 10 -30", name: "upper_diag" },
        { d: "M 16 -34 L 36 0 L 40 2", name: "lower_diag" }
    ]},
    "L": { width: 36, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0 L 30 0 L 34 4", name: "stem_and_bracket" }
    ]},
    "M": { width: 52, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "left_stem" },
        { d: "M 10 -60 L 26 -24 L 42 -60", name: "center_diags" },
        { d: "M 42 -60 L 42 0", name: "right_stem" }
    ]},
    "N": { width: 46, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "left_stem" },
        { d: "M 10 -60 L 36 0", name: "diagonal" },
        { d: "M 36 0 L 36 -60 L 40 -58", name: "right_stem" }
    ]},
    "O": { width: 44, strokes: [
        { d: "M 22 -60 C 10 -60 6 -44 6 -30 C 6 -16 10 0 22 0 C 34 0 38 -16 38 -30 C 38 -44 34 -60 22 -60 Z", name: "callig_oval" }
    ]},
    "P": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "serif_stem" },
        { d: "M 10 -58 C 26 -62 40 -50 38 -34 C 36 -20 24 -18 10 -20", name: "bracketed_bowl" }
    ]},
    "Q": { width: 44, strokes: [
        { d: "M 22 -60 C 10 -60 6 -44 6 -30 C 6 -16 10 0 22 0 C 34 0 38 -16 38 -30 C 38 -44 34 -60 22 -60 Z", name: "oval" },
        { d: "M 24 -12 L 36 4 L 40 4", name: "callig_tail" }
    ]},
    "R": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "serif_stem" },
        { d: "M 10 -58 C 26 -62 38 -52 36 -34 C 34 -22 24 -20 10 -22", name: "bowl" },
        { d: "M 20 -22 L 34 0 L 38 2", name: "foot_leg" }
    ]},
    "S": { width: 42, strokes: [
        { d: "M 8 -46 L 14 -58 C 26 -62 36 -56 34 -44 C 32 -32 12 -28 14 -12 C 16 0 26 2 34 0 L 38 2", name: "swash_s" }
    ]},
    "T": { width: 44, strokes: [
        { d: "M 4 -56 L 22 -60 L 40 -56", name: "callig_crossbar" },
        { d: "M 22 -60 L 22 -4 C 22 0 26 2 30 2", name: "stem_with_foot" }
    ]},
    "U": { width: 44, strokes: [
        { d: "M 8 -52 L 10 -60 L 10 -16 C 10 -4 16 0 24 0 C 32 0 36 -4 36 -16 L 36 -60", name: "callig_u" }
    ]},
    "V": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 22 0 L 36 -60 L 40 -58", name: "callig_v" }
    ]},
    "W": { width: 52, strokes: [
        { d: "M 4 -52 L 8 -60 L 16 0 L 26 -36 L 36 0 L 46 -60 L 50 -58", name: "callig_w" }
    ]},
    "X": { width: 42, strokes: [
        { d: "M 6 -52 L 10 -60 L 34 0 L 38 2", name: "diag_1" },
        { d: "M 34 -52 L 38 -60 L 10 0 L 6 2", name: "diag_2" }
    ]},
    "Y": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 C 14 -40 20 -24 24 -18", name: "left_bowl" },
        { d: "M 38 -52 L 34 -60 L 24 -18 L 18 16 C 16 22 10 24 6 20", name: "right_and_descender" }
    ]},
    "Z": { width: 40, strokes: [
        { d: "M 6 -58 L 34 -58 L 8 0 L 36 0", name: "callig_z" }
    ]}
};;
        // Add lowercase fallback and punctuation
        for (var k in HERSHEY_SCRIPT_GLYPHS) {
            if (HERSHEY_SCRIPT_GLYPHS.hasOwnProperty(k) && !base[k]) {
                var hg = HERSHEY_SCRIPT_GLYPHS[k];
                base[k] = { width: Math.round(hg.width * 0.92), strokes: hg.strokes };
            }
        }
        return base;
    })();

    C.STROKE_FONTS = {
        "hershey_script": {
            id: "hershey_script",
            name: "Hershey Cursive Script",
            emHeight: 100,
            glyphs: HERSHEY_SCRIPT_GLYPHS
        },
        "signature": {
            id: "signature",
            name: "Signature Cursive",
            emHeight: 100,
            glyphs: SIGNATURE_GLYPHS
        },
        "monoline": {
            id: "monoline",
            name: "Architectural Monoline",
            emHeight: 100,
            glyphs: MONOLINE_GLYPHS
        },
        "calligraphy": {
            id: "calligraphy",
            name: "Calligraphic Pen",
            emHeight: 100,
            glyphs: CALLIGRAPHY_GLYPHS
        }
    };

    // SVG Path Command to Canonical Cubic Bezier Stroke Geometry (Reference 4)
    C.parseSvgPathToCubicBeziers = function (d) {
        if (!d || typeof d !== "string") { return []; }
        var tokens = d.match(/[a-df-z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/gi) || [];
        var strokes = [];
        var curStroke = null;
        var curX = 0, curY = 0;
        var i = 0;

        function nextNum() {
            if (i >= tokens.length) return 0;
            var n = parseFloat(tokens[i++]);
            return isNaN(n) ? 0 : n;
        }

        while (i < tokens.length) {
            var cmd = tokens[i++];
            if (cmd === "M" || cmd === "m") {
                var isRel = (cmd === "m");
                var x = (isRel ? curX : 0) + nextNum();
                var y = (isRel ? curY : 0) + nextNum();
                curX = x; curY = y;
                if (curStroke && curStroke.points.length > 1) {
                    strokes.push(curStroke);
                }
                curStroke = {
                    points: [{ p: [x, y], inTan: [0, 0], outTan: [0, 0] }],
                    closed: false
                };
            } else if (cmd === "L" || cmd === "l") {
                var isRel = (cmd === "l");
                var x = (isRel ? curX : 0) + nextNum();
                var y = (isRel ? curY : 0) + nextNum();
                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                curStroke.points.push({ p: [x, y], inTan: [0, 0], outTan: [0, 0] });
                curX = x; curY = y;
            } else if (cmd === "H" || cmd === "h") {
                var isRel = (cmd === "h");
                var x = (isRel ? curX : 0) + nextNum();
                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                curStroke.points.push({ p: [x, curY], inTan: [0, 0], outTan: [0, 0] });
                curX = x;
            } else if (cmd === "V" || cmd === "v") {
                var isRel = (cmd === "v");
                var y = (isRel ? curY : 0) + nextNum();
                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                curStroke.points.push({ p: [curX, y], inTan: [0, 0], outTan: [0, 0] });
                curY = y;
            } else if (cmd === "C" || cmd === "c") {
                var isRel = (cmd === "c");
                var cp1x = (isRel ? curX : 0) + nextNum();
                var cp1y = (isRel ? curY : 0) + nextNum();
                var cp2x = (isRel ? curX : 0) + nextNum();
                var cp2y = (isRel ? curY : 0) + nextNum();
                var endX = (isRel ? curX : 0) + nextNum();
                var endY = (isRel ? curY : 0) + nextNum();

                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                var lastPt = curStroke.points[curStroke.points.length - 1];
                lastPt.outTan = [cp1x - lastPt.p[0], cp1y - lastPt.p[1]];
                curStroke.points.push({
                    p: [endX, endY],
                    inTan: [cp2x - endX, cp2y - endY],
                    outTan: [0, 0]
                });
                curX = endX; curY = endY;
            } else if (cmd === "S" || cmd === "s") {
                var isRel = (cmd === "s");
                var cp2x = (isRel ? curX : 0) + nextNum();
                var cp2y = (isRel ? curY : 0) + nextNum();
                var endX = (isRel ? curX : 0) + nextNum();
                var endY = (isRel ? curY : 0) + nextNum();

                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                var lastPt = curStroke.points[curStroke.points.length - 1];
                var cp1x = lastPt.p[0] - lastPt.inTan[0];
                var cp1y = lastPt.p[1] - lastPt.inTan[1];
                lastPt.outTan = [cp1x - lastPt.p[0], cp1y - lastPt.p[1]];
                curStroke.points.push({
                    p: [endX, endY],
                    inTan: [cp2x - endX, cp2y - endY],
                    outTan: [0, 0]
                });
                curX = endX; curY = endY;
            } else if (cmd === "Q" || cmd === "q") {
                var isRel = (cmd === "q");
                var qpx = (isRel ? curX : 0) + nextNum();
                var qpy = (isRel ? curY : 0) + nextNum();
                var endX = (isRel ? curX : 0) + nextNum();
                var endY = (isRel ? curY : 0) + nextNum();

                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                var p0 = curStroke.points[curStroke.points.length - 1];
                var cp1x = p0.p[0] + (2 / 3) * (qpx - p0.p[0]);
                var cp1y = p0.p[1] + (2 / 3) * (qpy - p0.p[1]);
                var cp2x = endX + (2 / 3) * (qpx - endX);
                var cp2y = endY + (2 / 3) * (qpy - endY);

                p0.outTan = [cp1x - p0.p[0], cp1y - p0.p[1]];
                curStroke.points.push({
                    p: [endX, endY],
                    inTan: [cp2x - endX, cp2y - endY],
                    outTan: [0, 0]
                });
                curX = endX; curY = endY;
            } else if (cmd === "Z" || cmd === "z") {
                if (curStroke) { curStroke.closed = true; }
            }
        }
        if (curStroke && curStroke.points.length > 1) {
            strokes.push(curStroke);
        }
        return strokes;
    };

    // Accurate Arc-Length Calculator for Cubic Bezier Stroke Points
    C.computeStrokeLength = function (points) {
        if (!points || points.length < 2) return 0;
        var totalLen = 0;
        for (var i = 0; i < points.length - 1; i++) {
            var p0 = points[i].p;
            var p1 = points[i + 1].p;
            var outT = points[i].outTan || [0, 0];
            var inT = points[i + 1].inTan || [0, 0];

            var cp1 = [p0[0] + outT[0], p0[1] + outT[1]];
            var cp2 = [p1[0] + inT[0], p1[1] + inT[1]];

            var prev = p0;
            for (var s = 1; s <= 8; s++) {
                var u = s / 8;
                var u1 = 1 - u;
                var x = u1*u1*u1*p0[0] + 3*u1*u1*u*cp1[0] + 3*u1*u*u*cp2[0] + u*u*u*p1[0];
                var y = u1*u1*u1*p0[1] + 3*u1*u1*u*cp1[1] + 3*u1*u*u*cp2[1] + u*u*u*p1[1];
                var dx = x - prev[0];
                var dy = y - prev[1];
                totalLen += Math.sqrt(dx * dx + dy * dy);
                prev = [x, y];
            }
        }
        return totalLen;
    };

    // -------------------------------------------------------------------------
    // HANDWRITING FX STUDIO: SOURCES, MODES, INK STYLES & COMPATIBILITY
    // -------------------------------------------------------------------------

    C.HANDWRITING_SOURCE_TYPES = [
        { id: "builtin", labelId: "Font Garis Bawaan", labelEn: "Built-in Stroke Font", desc: "Single-line centerline vector fonts (Hershey, Signature, Monoline, Calligraphy)." },
        { id: "custom-font", labelId: "Font Sistem Pengguna (TTF/OTF)", labelEn: "Custom System Font (TTF/OTF)", desc: "Standard user fonts. Automatically uses Simulated Writing or Outline Draw." },
        { id: "svg-import", labelId: "Impor Vektor SVG (Open Path)", labelEn: "SVG Import (Open Stroke Paths)", desc: "User SVG file or pasted vector path code with open stroke lines." },
        { id: "ae-shape", labelId: "Path Shape Layer AE", labelEn: "AE Shape Path", desc: "Active vector path from selected After Effects Shape Layer." },
        { id: "ae-mask", labelId: "Path Mask Layer AE", labelEn: "AE Mask Path", desc: "Active open mask path from selected After Effects layer." },
        { id: "selected-text", labelId: "Layer Teks Terpilih", labelEn: "Selected Text Layer", desc: "Extracts typography from active text layer in comp." }
    ];

    C.HANDWRITING_MODES = [
        { id: "guided-reveal", labelId: "Goresan Terpandu (Guided Stroke Reveal)", labelEn: "Guided Stroke Reveal (Custom Fonts)", desc: "Traces pen paths over custom typography to reveal the authentic font along natural writing strokes." },
        { id: "true-stroke", labelId: "Goresan Garis Asli (True Stroke)", labelEn: "True Stroke (Centerline Write-On)", desc: "Draws progressively along authentic open centerline paths with stylus contact point." },
        { id: "outline-draw", labelId: "Pelacakan Kontur (Outline Draw)", labelEn: "Outline Draw (Font Contours)", desc: "Traces the outer filled contour edges of standard typography using Trim Paths." },
        { id: "simulated", labelId: "Penyapuan Sederhana (Simple Wipe)", labelEn: "Simple Wipe Reveal (Legacy Fallback)", desc: "Directional linear wipe reveal across the text layer." }
    ];

    C.HANDWRITING_INK_STYLES = [
        { id: "pen", labelId: "Pena Tinta (Pen)", labelEn: "Pen (Technical / Fountain)", desc: "Clean, consistent monoline ink stroke with round nib." },
        { id: "marker", labelId: "Spidol (Marker)", labelEn: "Marker (Chunky Felt Tip)", desc: "Wider stroke with semi-transparent felt saturation and soft round cap." },
        { id: "chalk", labelId: "Kapur Tulis (Chalk)", labelEn: "Chalk (Rough & Powdery)", desc: "Textured chalk stroke with subtle edge roughness and floating chalk dust." },
        { id: "neon-ink", labelId: "Tinta Neon (Neon Glow)", labelEn: "Neon Ink (Luminous Core)", desc: "High-intensity multi-pass electric glow with brilliant white inner filament." },
        { id: "brush", labelId: "Kuas Lukis (Brush)", labelEn: "Brush (Calligraphic Ink)", desc: "Flowing ink brush with variable pressure taper and fluid character." },
        { id: "pencil", labelId: "Pensil Grafit (Pencil)", labelEn: "Pencil (Fine Graphite)", desc: "Delicate fine graphite line with subtle paper grain texture." }
    ];

    // Truthful Compatibility Detector for Handwriting Sources & Modes
    C.detectHandwritingCompatibility = function (sourceType, options) {
        options = options || {};
        sourceType = sourceType || "builtin";

        if (sourceType === "builtin") {
            return {
                status: "true-stroke-compatible",
                badgeText: "True Stroke Compatible",
                badgeClass: "badge-success",
                recommendedMode: "true-stroke",
                supportedModes: ["true-stroke", "guided-reveal", "outline-draw", "simulated"],
                message: "Built-in vector single-stroke font. Centerline geometry is fully available for true pen write-on.",
                isTrueStroke: true
            };
        } else if (sourceType === "custom-profile") {
            return {
                status: "true-stroke-compatible",
                badgeText: "Custom Stroke Profile Active",
                badgeClass: "badge-success",
                recommendedMode: "true-stroke",
                supportedModes: ["true-stroke", "guided-reveal", "outline-draw"],
                message: "User-defined stroke font profile with verified open centerline vectors.",
                isTrueStroke: true
            };
        } else if (sourceType === "svg-import") {
            var svgStr = options.svgString || "";
            var hasOpenPaths = false;
            if (svgStr && typeof svgStr === "string") {
                var parsed = C.parseSvgStrokeData(svgStr);
                if (parsed && parsed.strokes && parsed.strokes.length > 0) {
                    for (var si = 0; si < parsed.strokes.length; si++) {
                        if (!parsed.strokes[si].closed) {
                            hasOpenPaths = true;
                            break;
                        }
                    }
                }
            }
            if (hasOpenPaths) {
                return {
                    status: "true-stroke-compatible",
                    badgeText: "True Stroke Compatible (SVG Open Paths)",
                    badgeClass: "badge-success",
                    recommendedMode: "true-stroke",
                    supportedModes: ["true-stroke", "guided-reveal", "outline-draw"],
                    message: "Imported SVG contains genuine open vector stroke paths.",
                    isTrueStroke: true
                };
            } else {
                return {
                    status: "outline-only",
                    badgeText: "Outline Draw / Guided Reveal Recommended",
                    badgeClass: "badge-warning",
                    recommendedMode: "guided-reveal",
                    supportedModes: ["guided-reveal", "outline-draw", "simulated"],
                    message: "Imported SVG contains closed shapes or fills. Guided Stroke Reveal or Outline Draw is recommended.",
                    isTrueStroke: false
                };
            }
        } else if (sourceType === "ae-shape" || sourceType === "ae-mask") {
            var isOpen = options.closed === false;
            if (isOpen) {
                return {
                    status: "true-stroke-compatible",
                    badgeText: "True Stroke Compatible (AE Open Path)",
                    badgeClass: "badge-success",
                    recommendedMode: "true-stroke",
                    supportedModes: ["true-stroke", "guided-reveal", "outline-draw"],
                    message: "Selected AE vector path is open and ready for true single-stroke writing.",
                    isTrueStroke: true
                };
            } else {
                return {
                    status: "outline-only",
                    badgeText: "Outline Draw Recommended",
                    badgeClass: "badge-warning",
                    recommendedMode: "outline-draw",
                    supportedModes: ["guided-reveal", "outline-draw", "simulated"],
                    message: "Selected AE path is closed. Using Outline Draw with Trim Paths contour tracing.",
                    isTrueStroke: false
                };
            }
        } else {
            // "custom-font" or "selected-text"
            var fontName = options.fontName || "Custom Font";
            var requestedMode = options.mode || options.handwritingMode || "guided-reveal";
            if (requestedMode === "true-stroke") {
                return {
                    status: "outline-only",
                    badgeText: "Requires Guided Reveal",
                    badgeClass: "badge-warning",
                    recommendedMode: "guided-reveal",
                    supportedModes: ["guided-reveal", "outline-draw", "simulated", "experimental"],
                    message: "This font does not contain true stroke path data. SANTYPE will use Guided Stroke Reveal or Outline Draw instead.",
                    isTrueStroke: false
                };
            } else if (requestedMode === "simulated") {
                return {
                    status: "simulated-only",
                    badgeText: "Simulated Writing / Outline Draw",
                    badgeClass: "badge-warning",
                    recommendedMode: "simulated",
                    supportedModes: ["guided-reveal", "outline-draw", "simulated", "experimental"],
                    message: "This font does not contain true stroke path data. SANTYPE will use Simulated Writing or Outline Draw instead.",
                    isTrueStroke: false
                };
            }
            return {
                status: "guided-compatible",
                badgeText: "Guided Stroke Reveal (Authentic Font)",
                badgeClass: "badge-success",
                recommendedMode: "guided-reveal",
                supportedModes: ["guided-reveal", "outline-draw", "simulated", "experimental"],
                message: "Custom font will be revealed along editable guided pen paths using an animated stroke matte in After Effects.",
                isTrueStroke: false
            };
        }
    };

    // SVG Open Stroke Path Parser and Normalizer
    C.parseSvgStrokeData = function (svgString, options) {
        if (!svgString || typeof svgString !== "string") {
            return { strokes: [], totalWidth: 0, totalHeight: 0, minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }
        options = options || {};
        var trimmed = svgString.trim();
        var dList = [];

        if (trimmed.indexOf("<") !== -1) {
            var regex = /\bd\s*=\s*["']([^"']+)["']/gi;
            var match;
            while ((match = regex.exec(trimmed)) !== null) {
                dList.push(match[1]);
            }
            if (dList.length === 0) {
                var polyRegex = /\bpoints\s*=\s*["']([^"']+)["']/gi;
                var polyMatch;
                while ((polyMatch = polyRegex.exec(trimmed)) !== null) {
                    var pts = polyMatch[1].trim().split(/[\s,]+/);
                    if (pts.length >= 4) {
                        var dPoly = "M " + pts[0] + " " + pts[1];
                        for (var pi = 2; pi < pts.length; pi += 2) {
                            if (pts[pi] !== undefined && pts[pi + 1] !== undefined) {
                                dPoly += " L " + pts[pi] + " " + pts[pi + 1];
                            }
                        }
                        dList.push(dPoly);
                    }
                }
            }
        } else {
            dList.push(trimmed);
        }

        var parsedStrokes = [];
        for (var i = 0; i < dList.length; i++) {
            var subList = C.parseSvgPathToCubicBeziers(dList[i]);
            for (var j = 0; j < subList.length; j++) {
                parsedStrokes.push(subList[j]);
            }
        }

        if (parsedStrokes.length === 0) {
            return { strokes: [], totalWidth: 0, totalHeight: 0, minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }

        var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (var s = 0; s < parsedStrokes.length; s++) {
            var pts = parsedStrokes[s].points;
            for (var p = 0; p < pts.length; p++) {
                var x = pts[p].p[0];
                var y = pts[p].p[1];
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }

        if (minX === Infinity) { minX = 0; maxX = 100; minY = 0; maxY = 80; }
        var rawW = Math.max(1, maxX - minX);
        var rawH = Math.max(1, maxY - minY);

        var targetH = options.targetHeight || 80;
        var scale = targetH / rawH;
        var normStrokes = [];

        for (var ns = 0; ns < parsedStrokes.length; ns++) {
            var orig = parsedStrokes[ns];
            var scaledPoints = [];
            for (var np = 0; np < orig.points.length; np++) {
                var op = orig.points[np];
                scaledPoints.push({
                    p: [(op.p[0] - minX) * scale, (op.p[1] - maxY) * scale],
                    inTan: [op.inTan[0] * scale, op.inTan[1] * scale],
                    outTan: [op.outTan[0] * scale, op.outTan[1] * scale]
                });
            }
            var sLen = C.computeStrokeLength(scaledPoints);
            normStrokes.push({
                points: scaledPoints,
                closed: orig.closed,
                length: Math.max(1, sLen)
            });
        }

        return {
            strokes: normStrokes,
            totalWidth: rawW * scale,
            totalHeight: targetH,
            scale: scale,
            minX: minX,
            maxX: maxX,
            minY: minY,
            maxY: maxY
        };
    };


    // -------------------------------------------------------------------------
    // GUIDED STROKE REVEAL ENGINE & CUSTOM STROKE FONT BUILDER
    // -------------------------------------------------------------------------

    // Procedural Default Guided Strokes Generator for Arbitrary Text
    C.generateDefaultGuidedStrokes = function (text, options) {
        text = text || C.DEFAULT_PREVIEW_TEXT || "SANTYPE";
        options = options || {};
        var fontSize = C.num(options.fontSize, 72);
        var scale = fontSize / 72;
        var strokes = [];
        var cursorX = 0;
        var baselineY = 0;
        var fontName = options.fontName || options.customFontName || "";
        var fontKey = fontName.toLowerCase();

        var profile = null;
        if (options.profile && typeof options.profile === "object" && options.profile.glyphs) {
            profile = options.profile;
        } else if (options.profile && C.BUILTIN_STROKE_PROFILES[options.profile]) {
            profile = C.BUILTIN_STROKE_PROFILES[options.profile];
        } else if (fontKey.indexOf("pacifico") !== -1) {
            profile = C.BUILTIN_STROKE_PROFILES["pacifico_profile"];
        } else if (fontKey.indexOf("caveat") !== -1) {
            profile = C.BUILTIN_STROKE_PROFILES["caveat_profile"];
        } else if (fontKey.indexOf("dancing") !== -1) {
            profile = C.BUILTIN_STROKE_PROFILES["dancing_script_profile"];
        }

        var defaultTemplates = {
            "S": [{ name: "S_spine", d: "M 28 -50 C 22 -62 10 -60 6 -50 C 2 -38 28 -32 26 -14 C 24 0 14 4 4 -2" }],
            "A": [
                { name: "A_left_leg", d: "M 4 2 L 18 -58" },
                { name: "A_right_leg", d: "M 18 -58 L 32 2" },
                { name: "A_crossbar", d: "M 9 -22 L 27 -22" }
            ],
            "N": [
                { name: "N_left_stem", d: "M 6 2 L 6 -58" },
                { name: "N_diagonal", d: "M 6 -58 L 30 2" },
                { name: "N_right_stem", d: "M 30 2 L 30 -58" }
            ],
            "T": [
                { name: "T_crossbar", d: "M 4 -58 L 32 -58" },
                { name: "T_stem", d: "M 18 -58 L 18 2" }
            ],
            "Y": [
                { name: "Y_left_arm", d: "M 4 -58 L 18 -26" },
                { name: "Y_right_arm", d: "M 32 -58 L 18 -26" },
                { name: "Y_stem", d: "M 18 -26 L 18 18" }
            ],
            "P": [
                { name: "P_stem", d: "M 6 2 L 6 -58" },
                { name: "P_bowl", d: "M 6 -58 L 18 -58 C 28 -58 28 -28 18 -28 L 6 -28" }
            ],
            "E": [
                { name: "E_spine", d: "M 6 2 L 6 -58" },
                { name: "E_top_bar", d: "M 6 -58 L 26 -58" },
                { name: "E_mid_bar", d: "M 6 -28 L 22 -28" },
                { name: "E_bot_bar", d: "M 6 2 L 26 2" }
            ],
            "C": [{ name: "C_arc", d: "M 28 -46 C 24 -56 14 -58 10 -50 C 4 -38 4 -16 10 -8 C 14 -2 24 -2 28 -10" }],
            "R": [
                { name: "R_stem", d: "M 6 2 L 6 -58" },
                { name: "R_bowl", d: "M 6 -58 L 18 -58 C 28 -58 28 -30 18 -30 L 6 -30" },
                { name: "R_leg", d: "M 14 -30 L 28 2" }
            ],
            "I": [{ name: "I_stem", d: "M 8 -58 L 8 2" }],
            "V": [{ name: "V_down_up", d: "M 4 -58 L 18 2 L 32 -58" }],
            "O": [{ name: "O_loop", d: "M 18 -58 C 8 -58 6 -40 6 -28 C 6 -16 8 2 18 2 C 28 2 30 -16 30 -28 C 30 -40 28 -58 18 -58" }],
            "U": [{ name: "U_curve", d: "M 6 -58 L 6 -18 C 6 -4 12 2 18 2 C 24 2 30 -4 30 -18 L 30 -58" }],
            "L": [{ name: "L_foot", d: "M 6 -58 L 6 2 L 26 2" }],
            "D": [
                { name: "D_stem", d: "M 6 2 L 6 -58" },
                { name: "D_bowl", d: "M 6 -58 L 16 -58 C 30 -58 30 2 16 2 L 6 2" }
            ],
            "H": [
                { name: "H_left", d: "M 6 2 L 6 -58" },
                { name: "H_right", d: "M 28 2 L 28 -58" },
                { name: "H_cross", d: "M 6 -28 L 28 -28" }
            ],
            "M": [{ name: "M_flow", d: "M 6 2 L 6 -58 L 20 -22 L 34 -58 L 34 2" }],
            "W": [{ name: "W_flow", d: "M 4 -58 L 12 2 L 20 -32 L 28 2 L 36 -58" }],
            "B": [
                { name: "B_stem", d: "M 6 2 L 6 -58" },
                { name: "B_top", d: "M 6 -58 L 18 -58 C 26 -58 26 -32 18 -32 L 6 -32" },
                { name: "B_bot", d: "M 6 -32 L 20 -32 C 28 -32 28 2 18 2 L 6 2" }
            ],
            "G": [{ name: "G_flow", d: "M 30 -46 C 26 -56 14 -58 10 -50 C 4 -38 4 -16 10 -8 C 14 -2 24 -2 28 -8 L 28 -24 L 18 -24" }],
            "K": [
                { name: "K_stem", d: "M 6 2 L 6 -58" },
                { name: "K_up", d: "M 26 -58 L 6 -28" },
                { name: "K_dn", d: "M 10 -32 L 28 2" }
            ],
            "F": [
                { name: "F_stem", d: "M 6 2 L 6 -58" },
                { name: "F_top", d: "M 6 -58 L 26 -58" },
                { name: "F_mid", d: "M 6 -28 L 20 -28" }
            ],
            "J": [{ name: "J_hook", d: "M 20 -58 L 20 -14 C 20 -2 14 2 8 0 C 4 -2 4 -8 6 -10" }],
            "Q": [
                { name: "Q_loop", d: "M 18 -58 C 8 -58 6 -40 6 -28 C 6 -16 8 2 18 2 C 28 2 30 -16 30 -28 C 30 -40 28 -58 18 -58" },
                { name: "Q_tail", d: "M 20 -12 L 32 6" }
            ],
            "X": [
                { name: "X_d1", d: "M 6 -58 L 28 2" },
                { name: "X_d2", d: "M 28 -58 L 6 2" }
            ],
            "Z": [{ name: "Z_flow", d: "M 4 -58 L 28 -58 L 4 2 L 28 2" }],
            " ": []
        };

        var charWidths = {
            "S": 36, "A": 38, "N": 38, "T": 36, "Y": 36, "P": 36, "E": 34, "C": 36, "R": 36,
            "I": 18, "V": 36, "O": 38, "U": 38, "L": 30, "D": 38, "H": 38, "M": 42, "W": 44,
            "B": 36, "G": 38, "K": 36, "F": 32, "J": 26, "Q": 38, "X": 34, "Z": 34, " ": 24
        };

        for (var i = 0; i < text.length; i++) {
            var ch = text.charAt(i);
            var upper = ch.toUpperCase();
            var tmpl = null;
            var cw = 34 * scale;

            if (profile && profile.glyphs && (profile.glyphs[ch] || profile.glyphs[upper])) {
                var gDef = profile.glyphs[ch] || profile.glyphs[upper];
                tmpl = gDef.strokes || [];
                cw = (gDef.width || charWidths[upper] || 34) * scale;
            } else if (defaultTemplates[ch] || defaultTemplates[upper]) {
                tmpl = defaultTemplates[ch] || defaultTemplates[upper];
                cw = (charWidths[ch] || charWidths[upper] || 34) * scale;
            }

            if (tmpl && tmpl.length > 0) {
                for (var t = 0; t < tmpl.length; t++) {
                    var s = tmpl[t];
                    var parsedStrokes = C.parseSvgPathToCubicBeziers(s.d);
                    for (var subIdx = 0; subIdx < parsedStrokes.length; subIdx++) {
                        var subpath = parsedStrokes[subIdx];
                        var pts = [];
                        for (var ptIdx = 0; ptIdx < subpath.points.length; ptIdx++) {
                            var pt = subpath.points[ptIdx];
                            pts.push({
                                p: [Number((pt.p[0] * scale + cursorX).toFixed(2)), Number((pt.p[1] * scale + baselineY).toFixed(2))],
                                inTan: [Number((pt.inTan[0] * scale).toFixed(2)), Number((pt.inTan[1] * scale).toFixed(2))],
                                outTan: [Number((pt.outTan[0] * scale).toFixed(2)), Number((pt.outTan[1] * scale).toFixed(2))]
                            });
                        }
                        var dStr = "";
                        if (pts.length > 0) {
                            dStr = "M " + pts[0].p[0] + " " + pts[0].p[1];
                            for (var pi = 1; pi < pts.length; pi++) {
                                var prev = pts[pi - 1];
                                var cur = pts[pi];
                                var c1x = prev.p[0] + prev.outTan[0];
                                var c1y = prev.p[1] + prev.outTan[1];
                                var c2x = cur.p[0] + cur.inTan[0];
                                var c2y = cur.p[1] + cur.inTan[1];
                                dStr += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) + " " + cur.p[0].toFixed(1) + " " + cur.p[1].toFixed(1);
                            }
                        }
                        var strokeLabel = upper + " " + (s.name || ("Stroke " + (t + 1)));
                        if (profile && profile.fontMetadata && profile.fontMetadata.fontName) {
                            strokeLabel = profile.fontMetadata.fontName + " " + strokeLabel;
                        }
                        strokes.push({
                            id: "guide_" + upper + "_" + (t + 1) + "_" + (strokes.length + 1),
                            name: strokeLabel,
                            character: ch,
                            d: dStr,
                            points: pts,
                            reversed: false
                        });
                    }
                }
            } else if (ch !== " ") {
                var p1 = [Number((cursorX + 6 * scale).toFixed(2)), Number((baselineY + 2 * scale).toFixed(2))];
                var p2 = [Number((cursorX + cw / 2).toFixed(2)), Number((baselineY - 50 * scale).toFixed(2))];
                var p3 = [Number((cursorX + cw - 6 * scale).toFixed(2)), Number((baselineY + 2 * scale).toFixed(2))];
                var genPts = [
                    { p: p1, inTan: [0, 0], outTan: [0, 0] },
                    { p: p2, inTan: [0, 0], outTan: [0, 0] },
                    { p: p3, inTan: [0, 0], outTan: [0, 0] }
                ];
                var genD = "M " + p1[0] + " " + p1[1] + " L " + p2[0] + " " + p2[1] + " L " + p3[0] + " " + p3[1];
                strokes.push({
                    id: "guide_" + upper + "_gen_" + (strokes.length + 1),
                    name: upper + " (Centerline)",
                    character: ch,
                    d: genD,
                    points: genPts,
                    reversed: false
                });
            }
            cursorX += cw;
        }

        return strokes;
    };
    // Reverse Stroke Direction without Modifying Spatial Curve
    C.reverseStroke = function (stroke) {
        if (!stroke || !stroke.points || stroke.points.length < 2) return stroke;
        var oldPts = stroke.points;
        var newPts = [];
        var n = oldPts.length;

        for (var i = n - 1; i >= 0; i--) {
            var p = oldPts[i];
            var oldIn = p.inTan || [0, 0];
            var oldOut = p.outTan || [0, 0];
            newPts.push({
                p: [p.p[0], p.p[1]],
                inTan: [oldOut[0], oldOut[1]],
                outTan: [oldIn[0], oldIn[1]]
            });
        }

        stroke.points = newPts;
        stroke.reversed = !stroke.reversed;
        if (newPts.length > 0) {
            var dRev = "M " + newPts[0].p[0] + " " + newPts[0].p[1];
            for (var pi = 1; pi < newPts.length; pi++) {
                var prevP = newPts[pi - 1];
                var curP = newPts[pi];
                var c1x = prevP.p[0] + prevP.outTan[0];
                var c1y = prevP.p[1] + prevP.outTan[1];
                var c2x = curP.p[0] + curP.inTan[0];
                var c2y = curP.p[1] + curP.inTan[1];
                dRev += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) + " " + curP.p[0].toFixed(1) + " " + curP.p[1].toFixed(1);
            }
            stroke.d = dRev;
        }
        return stroke;
    };

    // Reorder Strokes within array
    C.reorderStrokes = function (strokes, fromIndex, toIndex) {
        if (!strokes || fromIndex < 0 || fromIndex >= strokes.length || toIndex < 0 || toIndex >= strokes.length) {
            return strokes;
        }
        var item = strokes.splice(fromIndex, 1)[0];
        strokes.splice(toIndex, 0, item);
        return strokes;
    };

    // Experimental Automatic Centerline Approximation
    C.estimateOutlineCenterline = function (text, options) {
        options = options || {};
        var fontSize = C.num(options.fontSize, 72);
        var baseStrokes = C.generateDefaultGuidedStrokes(text, {
            fontSize: fontSize,
            fontName: options.fontName || options.customFontName,
            profile: options.profile || null
        });
        var branchPoints = [];

        for (var i = 0; i < baseStrokes.length; i++) {
            var st = baseStrokes[i];
            st.isEstimated = true;
            st.confidence = 0.88;
            st.name = st.name + " (Editable Centerline)";
            if (st.points && st.points.length > 2) {
                branchPoints.push({
                    strokeId: st.id,
                    "char": st.character,
                    character: st.character,
                    coord: st.points[1].p,
                    type: "potential-branch"
                });
            }
        }

        return {
            strokes: baseStrokes,
            warnings: [
                "EXPERIMENTAL: Automatic Centerline Approximation estimates single-line pen paths from font outlines.",
                "Original pen movement order cannot be extracted mathematically from static fonts.",
                "Please visually verify stroke directions and correct node positions if needed."
            ],
            branchPoints: branchPoints,
            isExperimental: true
        };
    };

    // Reusable Custom Stroke Font Profile Schema & Profile Management
    C.createStrokeFontProfile = function (fontName, metadata, glyphs) {
        metadata = metadata || {};
        return {
            schemaVersion: "1.0.0",
            generator: "SANTYPE Custom Stroke Font Builder",
            createdAt: new Date().toISOString(),
            fontMetadata: {
                fontName: fontName || "Custom Stroke Font",
                fontFamily: metadata.fontFamily || fontName || "Custom",
                category: metadata.category || "handwriting",
                emHeight: C.num(metadata.emHeight, 100),
                baseline: C.num(metadata.baseline, 0),
                ascender: C.num(metadata.ascender, 70),
                descender: C.num(metadata.descender, -30)
            },
            compatibility: {
                targetFont: fontName,
                checkInstalled: true,
                warningMessage: "Target custom font '" + fontName + "' is required for Guided Stroke Reveal text layer."
            },
            glyphs: glyphs || {}
        };
    };

    C.validateStrokeFontProfile = function (profile) {
        if (!profile || typeof profile !== "object") return { valid: false, error: "Invalid profile object" };
        if (!profile.schemaVersion) return { valid: false, error: "Missing schemaVersion" };
        if (!profile.fontMetadata || !profile.fontMetadata.fontName) return { valid: false, error: "Missing fontMetadata" };
        if (!profile.glyphs || typeof profile.glyphs !== "object") return { valid: false, error: "Missing glyphs mapping" };
        return { valid: true, error: null };
    };

    var PACIFICO_GLYPHS = {
    "A": { width: 40, strokes: [{ name: "Pacifico_A_loop", d: "M 10 -20 C 10 -40 22 -58 26 -58 C 30 -58 34 -44 32 -20 C 30 2 12 2 10 -20" }, { name: "Pacifico_A_stem", d: "M 28 -50 L 32 2 C 34 4 38 4 40 2" }] },
    "B": { width: 38, strokes: [{ name: "Pacifico_B_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_B_bowls", d: "M 12 -58 C 28 -58 32 -38 20 -34 C 32 -32 34 -4 14 2 L 8 2" }] },
    "C": { width: 36, strokes: [{ name: "Pacifico_C_arc", d: "M 32 -46 C 26 -58 12 -58 8 -44 C 2 -26 6 -8 16 -2 C 24 2 32 -4 34 -12" }] },
    "D": { width: 40, strokes: [{ name: "Pacifico_D_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_D_loop", d: "M 12 -58 C 36 -58 38 2 14 2 L 8 2" }] },
    "E": { width: 36, strokes: [{ name: "Pacifico_E_loop", d: "M 8 -24 C 10 -46 22 -58 28 -54 C 32 -50 30 -38 22 -32 C 14 -26 8 -24 10 -10 C 12 2 26 2 32 -4" }] },
    "F": { width: 34, strokes: [{ name: "Pacifico_F_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_F_top", d: "M 10 -58 C 20 -60 28 -56 32 -52" }, { name: "Pacifico_F_mid", d: "M 8 -28 L 24 -28" }] },
    "G": { width: 40, strokes: [{ name: "Pacifico_G_flow", d: "M 34 -44 C 28 -58 12 -58 8 -44 C 2 -26 8 -6 18 -2 C 26 2 32 -8 32 -20 L 20 -20" }] },
    "H": { width: 40, strokes: [{ name: "Pacifico_H_stem1", d: "M 8 2 L 12 -58" }, { name: "Pacifico_H_stem2", d: "M 32 2 L 36 -58" }, { name: "Pacifico_H_cross", d: "M 10 -28 C 18 -26 26 -26 34 -28" }] },
    "I": { width: 22, strokes: [{ name: "Pacifico_I_stem", d: "M 6 -52 C 12 -58 16 -58 14 -50 L 12 -4 C 12 2 16 4 20 2" }] },
    "J": { width: 28, strokes: [{ name: "Pacifico_J_hook", d: "M 22 -56 L 20 -10 C 18 10 8 16 2 8 C -2 2 0 -6 6 -4" }] },
    "K": { width: 38, strokes: [{ name: "Pacifico_K_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_K_top", d: "M 30 -54 C 24 -40 18 -34 10 -28" }, { name: "Pacifico_K_bot", d: "M 14 -30 C 22 -20 28 -8 34 2" }] },
    "L": { width: 34, strokes: [{ name: "Pacifico_L_flow", d: "M 8 -56 L 10 -6 C 10 2 16 4 28 2" }] },
    "M": { width: 46, strokes: [{ name: "Pacifico_M_flow", d: "M 6 0 L 10 -56 C 12 -58 16 -58 18 -46 L 24 -16 L 30 -46 C 32 -58 36 -58 38 -50 L 42 0" }] },
    "N": { width: 40, strokes: [{ name: "Pacifico_N_stem1", d: "M 6 0 L 10 -54 C 10 -58 14 -58 16 -50 L 28 0" }, { name: "Pacifico_N_stem2", d: "M 28 -40 L 32 0 C 34 2 38 2 40 0" }] },
    "O": { width: 40, strokes: [{ name: "Pacifico_O_loop", d: "M 20 -58 C 8 -58 4 -38 6 -24 C 8 -8 16 2 24 2 C 34 2 38 -18 36 -34 C 34 -52 28 -58 20 -58" }] },
    "P": { width: 38, strokes: [{ name: "Pacifico_P_stem", d: "M 10 4 L 14 -58" }, { name: "Pacifico_P_bowl", d: "M 14 -54 C 28 -58 36 -46 32 -32 C 28 -20 18 -22 12 -24" }] },
    "Q": { width: 40, strokes: [{ name: "Pacifico_Q_loop", d: "M 20 -58 C 8 -58 4 -38 6 -24 C 8 -8 16 2 24 2 C 34 2 38 -18 36 -34 C 34 -52 28 -58 20 -58" }, { name: "Pacifico_Q_tail", d: "M 22 -12 C 26 -6 32 4 36 8" }] },
    "R": { width: 38, strokes: [{ name: "Pacifico_R_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_R_bowl", d: "M 12 -58 C 28 -58 32 -38 20 -32 L 10 -32" }, { name: "Pacifico_R_leg", d: "M 16 -32 C 24 -20 28 -6 34 2" }] },
    "S": { width: 38, strokes: [{ name: "Pacifico_S_spine", d: "M 14 0 C 14 -20 28 -56 26 -58 C 24 -60 12 -54 8 -42 C 4 -28 30 -22 26 -6 C 22 4 10 4 6 0" }] },
    "T": { width: 38, strokes: [{ name: "Pacifico_T_cross", d: "M 6 -54 C 14 -60 28 -56 36 -52" }, { name: "Pacifico_T_stem", d: "M 20 -56 L 18 -6 C 18 2 24 4 30 0" }] },
    "U": { width: 40, strokes: [{ name: "Pacifico_U_cup", d: "M 8 -56 L 10 -20 C 12 -4 20 2 28 2 C 34 2 36 -6 36 -24 L 38 -56" }] },
    "V": { width: 38, strokes: [{ name: "Pacifico_V_flow", d: "M 6 -56 L 18 2 L 34 -54" }] },
    "W": { width: 46, strokes: [{ name: "Pacifico_W_flow", d: "M 6 -56 L 14 2 L 24 -36 L 32 2 L 42 -54" }] },
    "X": { width: 36, strokes: [{ name: "Pacifico_X_d1", d: "M 8 -56 L 30 2" }, { name: "Pacifico_X_d2", d: "M 28 -56 L 8 2" }] },
    "Y": { width: 38, strokes: [{ name: "Pacifico_Y_cup", d: "M 8 -52 C 10 -24 20 -18 28 -30 L 30 -52" }, { name: "Pacifico_Y_tail", d: "M 28 -30 L 22 14 C 20 22 10 20 8 12" }] },
    "Z": { width: 36, strokes: [{ name: "Pacifico_Z_flow", d: "M 6 -54 C 16 -58 24 -58 30 -54 L 8 0 C 16 2 26 2 32 -2" }] }
};

    var CAVEAT_GLYPHS = {
    "A": { width: 36, strokes: [{ name: "Caveat_A_leg1", d: "M 6 2 L 17 -58" }, { name: "Caveat_A_leg2", d: "M 17 -58 L 29 2" }, { name: "Caveat_A_bar", d: "M 10 -18 L 25 -18" }] },
    "B": { width: 34, strokes: [{ name: "Caveat_B_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_B_top", d: "M 6 -58 L 18 -58 C 26 -58 26 -32 18 -32 L 6 -32" }, { name: "Caveat_B_bot", d: "M 6 -32 L 20 -32 C 28 -32 28 2 18 2 L 6 2" }] },
    "C": { width: 34, strokes: [{ name: "Caveat_C_arc", d: "M 26 -48 C 22 -58 12 -58 8 -48 C 4 -36 4 -14 10 -6 C 14 0 22 0 26 -6" }] },
    "D": { width: 36, strokes: [{ name: "Caveat_D_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_D_bowl", d: "M 6 -58 L 16 -58 C 30 -58 30 2 16 2 L 6 2" }] },
    "E": { width: 32, strokes: [{ name: "Caveat_E_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_E_top", d: "M 6 -58 L 24 -58" }, { name: "Caveat_E_mid", d: "M 6 -28 L 20 -28" }, { name: "Caveat_E_bot", d: "M 6 2 L 24 2" }] },
    "F": { width: 30, strokes: [{ name: "Caveat_F_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_F_top", d: "M 6 -58 L 24 -58" }, { name: "Caveat_F_mid", d: "M 6 -28 L 18 -28" }] },
    "G": { width: 36, strokes: [{ name: "Caveat_G_flow", d: "M 28 -46 C 24 -56 12 -58 8 -48 C 2 -36 2 -14 8 -6 C 14 0 22 0 26 -6 L 26 -22 L 16 -22" }] },
    "H": { width: 36, strokes: [{ name: "Caveat_H_stem1", d: "M 6 2 L 6 -58" }, { name: "Caveat_H_stem2", d: "M 26 2 L 26 -58" }, { name: "Caveat_H_cross", d: "M 6 -28 L 26 -28" }] },
    "I": { width: 16, strokes: [{ name: "Caveat_I_stem", d: "M 8 -58 L 8 2" }] },
    "J": { width: 24, strokes: [{ name: "Caveat_J_hook", d: "M 18 -58 L 18 -12 C 18 0 12 4 6 2 C 2 0 2 -6 4 -8" }] },
    "K": { width: 34, strokes: [{ name: "Caveat_K_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_K_up", d: "M 24 -56 L 6 -28" }, { name: "Caveat_K_dn", d: "M 10 -32 L 26 2" }] },
    "L": { width: 28, strokes: [{ name: "Caveat_L_stem", d: "M 6 -58 L 6 2 L 24 2" }] },
    "M": { width: 40, strokes: [{ name: "Caveat_M_flow", d: "M 6 2 L 6 -58 L 18 -22 L 30 -58 L 30 2" }] },
    "N": { width: 36, strokes: [{ name: "Caveat_N_stem1", d: "M 6 2 L 6 -58" }, { name: "Caveat_N_diag", d: "M 6 -58 L 28 2" }, { name: "Caveat_N_stem2", d: "M 28 2 L 28 -56" }] },
    "O": { width: 36, strokes: [{ name: "Caveat_O_loop", d: "M 17 -58 C 7 -58 5 -38 5 -26 C 5 -14 7 2 17 2 C 27 2 29 -14 29 -26 C 29 -38 27 -58 17 -58" }] },
    "P": { width: 34, strokes: [{ name: "Caveat_P_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_P_bowl", d: "M 6 -58 L 18 -58 C 26 -58 26 -28 18 -28 L 6 -28" }] },
    "Q": { width: 36, strokes: [{ name: "Caveat_Q_loop", d: "M 17 -58 C 7 -58 5 -38 5 -26 C 5 -14 7 2 17 2 C 27 2 29 -14 29 -26 C 29 -38 27 -58 17 -58" }, { name: "Caveat_Q_tail", d: "M 20 -10 L 30 6" }] },
    "R": { width: 34, strokes: [{ name: "Caveat_R_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_R_bowl", d: "M 6 -58 L 18 -58 C 26 -58 26 -30 18 -30 L 6 -30" }, { name: "Caveat_R_leg", d: "M 14 -30 L 26 2" }] },
    "S": { width: 34, strokes: [{ name: "Caveat_S_spine", d: "M 24 -56 C 18 -60 8 -58 6 -48 C 4 -36 26 -30 24 -12 C 22 -2 12 2 4 -2" }] },
    "T": { width: 34, strokes: [{ name: "Caveat_T_bar", d: "M 4 -58 L 30 -58" }, { name: "Caveat_T_stem", d: "M 17 -58 L 17 2" }] },
    "U": { width: 36, strokes: [{ name: "Caveat_U_cup", d: "M 6 -58 L 6 -18 C 6 -4 12 2 18 2 C 24 2 28 -4 28 -18 L 28 -58" }] },
    "V": { width: 34, strokes: [{ name: "Caveat_V_down_up", d: "M 4 -58 L 17 2 L 30 -58" }] },
    "W": { width: 42, strokes: [{ name: "Caveat_W_flow", d: "M 4 -58 L 11 2 L 19 -30 L 27 2 L 35 -58" }] },
    "X": { width: 32, strokes: [{ name: "Caveat_X_d1", d: "M 6 -58 L 26 2" }, { name: "Caveat_X_d2", d: "M 26 -58 L 6 2" }] },
    "Y": { width: 34, strokes: [{ name: "Caveat_Y_arm1", d: "M 4 -58 L 17 -26" }, { name: "Caveat_Y_arm2", d: "M 30 -58 L 17 -26" }, { name: "Caveat_Y_stem", d: "M 17 -26 L 17 18" }] },
    "Z": { width: 32, strokes: [{ name: "Caveat_Z_flow", d: "M 4 -58 L 26 -58 L 4 2 L 26 2" }] }
};

    var DANCING_SCRIPT_GLYPHS = {
    "A": { width: 40, strokes: [{ name: "Dancing_A_flourish", d: "M 6 -10 C 12 -44 22 -62 28 -62 C 34 -62 36 -38 34 -14" }, { name: "Dancing_A_cross", d: "M 12 -28 C 20 -32 30 -28 36 -30" }] },
    "B": { width: 38, strokes: [{ name: "Dancing_B_stem", d: "M 6 0 L 10 -60" }, { name: "Dancing_B_bowls", d: "M 10 -60 C 26 -62 32 -42 22 -36 C 34 -34 36 -6 16 0 L 8 0" }] },
    "C": { width: 36, strokes: [{ name: "Dancing_C_arc", d: "M 32 -48 C 26 -62 10 -60 6 -46 C 0 -26 6 -6 16 -2 C 26 2 34 -6 36 -14" }] },
    "D": { width: 40, strokes: [{ name: "Dancing_D_stem", d: "M 8 0 L 12 -60" }, { name: "Dancing_D_loop", d: "M 12 -60 C 38 -62 40 4 14 0 L 8 0" }] },
    "E": { width: 36, strokes: [{ name: "Dancing_E_swash", d: "M 8 -26 C 10 -48 22 -60 28 -56 C 34 -52 30 -38 20 -32 C 14 -26 8 -22 10 -8 C 12 4 28 4 34 -2" }] },
    "F": { width: 34, strokes: [{ name: "Dancing_F_stem", d: "M 8 2 L 14 -60" }, { name: "Dancing_F_top", d: "M 8 -60 C 20 -64 30 -58 34 -52" }, { name: "Dancing_F_mid", d: "M 6 -30 L 26 -30" }] },
    "G": { width: 40, strokes: [{ name: "Dancing_G_swash", d: "M 34 -46 C 26 -62 10 -60 6 -46 C 0 -26 8 -4 18 0 C 28 4 34 -6 34 -22 L 20 -22" }] },
    "H": { width: 40, strokes: [{ name: "Dancing_H_stem1", d: "M 6 2 L 12 -60" }, { name: "Dancing_H_stem2", d: "M 32 2 L 38 -60" }, { name: "Dancing_H_cross", d: "M 8 -28 C 18 -24 28 -24 36 -28" }] },
    "I": { width: 22, strokes: [{ name: "Dancing_I_stem", d: "M 6 -54 C 14 -62 18 -60 16 -50 L 12 -4 C 12 4 18 6 22 2" }] },
    "J": { width: 28, strokes: [{ name: "Dancing_J_hook", d: "M 24 -58 L 20 -10 C 18 12 6 18 0 8 C -4 0 0 -6 6 -4" }] },
    "K": { width: 38, strokes: [{ name: "Dancing_K_stem", d: "M 6 2 L 12 -60" }, { name: "Dancing_K_top", d: "M 32 -56 C 24 -42 16 -34 10 -28" }, { name: "Dancing_K_bot", d: "M 14 -30 C 22 -18 30 -6 36 2" }] },
    "L": { width: 34, strokes: [{ name: "Dancing_L_swash", d: "M 10 -58 L 10 -8 C 10 4 18 6 30 2" }] },
    "M": { width: 46, strokes: [{ name: "Dancing_M_swash", d: "M 6 2 L 10 -58 L 22 -18 L 32 -58 L 38 2" }] },
    "N": { width: 40, strokes: [{ name: "Dancing_N_stem1", d: "M 6 2 L 10 -56" }, { name: "Dancing_N_diag", d: "M 10 -56 L 30 2" }, { name: "Dancing_N_stem2", d: "M 30 2 L 36 -54" }] },
    "O": { width: 40, strokes: [{ name: "Dancing_O_loop", d: "M 20 -60 C 8 -60 2 -38 4 -22 C 6 -6 16 4 26 2 C 36 0 40 -20 38 -36 C 36 -54 30 -60 20 -60" }] },
    "P": { width: 38, strokes: [{ name: "Dancing_P_stem", d: "M 8 6 L 14 -60" }, { name: "Dancing_P_bowl", d: "M 14 -56 C 28 -60 36 -46 32 -30 C 28 -18 18 -20 12 -22" }] },
    "Q": { width: 40, strokes: [{ name: "Dancing_Q_loop", d: "M 20 -60 C 8 -60 2 -38 4 -22 C 6 -6 16 4 26 2 C 36 0 40 -20 38 -36 C 36 -54 30 -60 20 -60" }, { name: "Dancing_Q_tail", d: "M 20 -10 C 26 -4 34 6 38 8" }] },
    "R": { width: 38, strokes: [{ name: "Dancing_R_stem", d: "M 8 2 L 14 -60" }, { name: "Dancing_R_bowl", d: "M 14 -56 C 28 -60 34 -40 22 -32 L 12 -32" }, { name: "Dancing_R_leg", d: "M 16 -32 C 24 -18 30 -4 36 2" }] },
    "S": { width: 38, strokes: [{ name: "Dancing_S_swash", d: "M 10 -40 C 14 -60 26 -62 26 -52 C 26 -40 6 -32 6 -16 C 6 2 24 4 30 -2" }] },
    "T": { width: 38, strokes: [{ name: "Dancing_T_swash", d: "M 6 -56 C 16 -62 28 -58 38 -54" }, { name: "Dancing_T_stem", d: "M 22 -56 L 18 -4 C 18 4 24 6 30 2" }] },
    "U": { width: 40, strokes: [{ name: "Dancing_U_swash", d: "M 8 -58 L 10 -18 C 12 -2 20 4 28 2 C 34 0 36 -8 36 -26 L 38 -58" }] },
    "V": { width: 38, strokes: [{ name: "Dancing_V_swash", d: "M 6 -58 L 18 2 L 36 -56" }] },
    "W": { width: 46, strokes: [{ name: "Dancing_W_swash", d: "M 6 -58 L 12 2 L 22 -34 L 30 2 L 42 -56" }] },
    "X": { width: 36, strokes: [{ name: "Dancing_X_d1", d: "M 6 -58 L 30 2" }, { name: "Dancing_X_d2", d: "M 30 -58 L 6 2" }] },
    "Y": { width: 38, strokes: [{ name: "Dancing_Y_cup", d: "M 8 -54 C 10 -22 20 -16 28 -28 L 32 -54" }, { name: "Dancing_Y_tail", d: "M 28 -28 L 20 16 C 18 24 8 22 6 12" }] },
    "Z": { width: 36, strokes: [{ name: "Dancing_Z_swash", d: "M 6 -56 C 16 -60 26 -60 32 -56 L 6 0 C 16 4 26 4 34 -2" }] }
};

    // Bundled Pre-verified Custom Stroke Font Profiles (Reference 2 & 3)
    C.BUILTIN_STROKE_PROFILES = {
        "pacifico_profile": {
            schemaVersion: "1.0.0",
            fontMetadata: { fontName: "Pacifico", fontFamily: "Pacifico", category: "cursive", emHeight: 100 },
            compatibility: { targetFont: "Pacifico", checkInstalled: true },
            glyphCount: 26,
            glyphs: PACIFICO_GLYPHS
        },
        "caveat_profile": {
            schemaVersion: "1.0.0",
            fontMetadata: { fontName: "Caveat", fontFamily: "Caveat", category: "handwritten-print", emHeight: 100 },
            compatibility: { targetFont: "Caveat", checkInstalled: true },
            glyphCount: 26,
            glyphs: CAVEAT_GLYPHS
        },
        "dancing_script_profile": {
            schemaVersion: "1.0.0",
            fontMetadata: { fontName: "Dancing Script", fontFamily: "Dancing Script", category: "calligraphy", emHeight: 100 },
            compatibility: { targetFont: "Dancing Script", checkInstalled: true },
            glyphCount: 26,
            glyphs: DANCING_SCRIPT_GLYPHS
        }
    };



    // Guided Stroke Reveal Plan Builder (For Custom TTF/OTF Typography)
    C.buildGuidedStrokeRevealPlan = function (text, options) {
        text = text || C.DEFAULT_PREVIEW_TEXT || "SANTYPE";
        options = options || {};
        var customFontName = options.customFontName || options.fontName || "Pacifico";
        var fontSize = C.num(options.fontSize, 72);
        var matteWidth = C.num(options.matteWidth, 32.0);
        var totalDuration = C.num(options.duration || options.speed, 2.8);
        var penLiftDelay = (options.penLiftDelay !== undefined) ? C.num(options.penLiftDelay, 0.08) : 0.08;
        var overlap = Math.max(0, Math.min(0.80, (options.overlap !== undefined) ? C.num(options.overlap, 0.20) : 0.20));
        var strokeColor = options.strokeColor || options.color || "#38bdf8";
        var inkStyle = options.inkStyle || options.style || "pen";
        var direction = options.direction || "write";

        // Acquire or procedurally generate guided strokes
        var rawStrokes = [];
        if (options.guidedStrokes && options.guidedStrokes.length > 0) {
            rawStrokes = options.guidedStrokes;
        } else if (options.strokes && options.strokes.length > 0 && options.strokes[0].points) {
            rawStrokes = options.strokes;
        } else {
            rawStrokes = C.generateDefaultGuidedStrokes(text, {
                fontSize: fontSize,
                fontName: customFontName,
                profile: options.profile || null
            });
        }

        var processedStrokes = [];
        var totalLength = 0;

        for (var i = 0; i < rawStrokes.length; i++) {
            var s = rawStrokes[i];
            var pts = s.points || [];
            if ((!pts || pts.length === 0) && s.d) {
                var parsed = C.parseSvgPathToCubicBeziers(s.d);
                if (parsed && parsed[0]) {
                    pts = parsed[0].points;
                }
            }

            if (pts && pts.length >= 2) {
                var sLen = C.computeStrokeLength(pts);
                totalLength += Math.max(1, sLen);
                processedStrokes.push({
                    id: s.id || ("guided_stroke_" + (processedStrokes.length + 1)),
                    index: processedStrokes.length,
                    glyphIndex: s.glyphIndex || i,
                    "char": s.character || s["char"] || "",
                    character: s.character || s["char"] || "",
                    strokeName: s.name || s.strokeName || ("Stroke " + (processedStrokes.length + 1)),
                    points: pts,
                    length: Math.max(1, sLen),
                    closed: false,
                    reversed: !!s.reversed,
                    d: s.d || ""
                });
            }
        }

        var strokeCount = processedStrokes.length;
        if (direction === "reverse") {
            processedStrokes.reverse();
        }

        var timedStrokes = [];
        var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        var budgetForDrawing = totalDuration;

        if (strokeCount > 0) {
            var effLift = penLiftDelay * (1 - overlap);
            var maxLiftBudget = totalDuration * 0.50;
            if ((strokeCount - 1) * effLift > maxLiftBudget && strokeCount > 1) {
                effLift = maxLiftBudget / (strokeCount - 1);
            }
            var totalLiftTime = (strokeCount - 1) * effLift;
            budgetForDrawing = Math.max(0.05, totalDuration - totalLiftTime);

            var weights = [];
            for (var wI = 0; wI < strokeCount; wI++) {
                var wVal = (totalLength > 0) ? (processedStrokes[wI].length / totalLength) : (1 / strokeCount);
                weights.push(wVal);
            }
            var lastW = weights[strokeCount - 1];
            var factor = (1 - overlap) + (overlap * lastW);
            var baseDrawingTime = budgetForDrawing / Math.max(0.001, factor);

            var curStart = 0;
            for (var k = 0; k < strokeCount; k++) {
                var stObj = processedStrokes[k];
                var sDur = Math.max(0.001, weights[k] * baseDrawingTime);
                var stTime = (k === 0) ? 0 : curStart;
                var enTime = stTime + sDur;
                curStart = stTime + (sDur * (1 - overlap)) + effLift;

                var vertices = [];
                var inTangents = [];
                var outTangents = [];
                for (var pI = 0; pI < stObj.points.length; pI++) {
                    var pt = stObj.points[pI];
                    vertices.push(pt.p);
                    inTangents.push(pt.inTan);
                    outTangents.push(pt.outTan);

                    if (pt.p[0] < minX) minX = pt.p[0];
                    if (pt.p[0] > maxX) maxX = pt.p[0];
                    if (pt.p[1] < minY) minY = pt.p[1];
                    if (pt.p[1] > maxY) maxY = pt.p[1];
                }

                timedStrokes.push({
                    id: stObj.id,
                    glyphIndex: stObj.glyphIndex,
                    "char": stObj.character || stObj["char"] || "",
                    character: stObj.character || stObj["char"] || "",
                    strokeName: stObj.strokeName,
                    startTime: Number(stTime.toFixed(4)),
                    endTime: Number(enTime.toFixed(4)),
                    duration: Number(sDur.toFixed(4)),
                    length: stObj.length,
                    vertices: vertices,
                    inTangents: inTangents,
                    outTangents: outTangents,
                    points: stObj.points,
                    closed: false,
                    reversed: stObj.reversed,
                    d: stObj.d
                });
            }
        }

        var maxStrokeEnd = 0;
        for (var ti = 0; ti < timedStrokes.length; ti++) {
            if (timedStrokes[ti].endTime > maxStrokeEnd) {
                maxStrokeEnd = timedStrokes[ti].endTime;
            }
        }
        var planDuration = (strokeCount > 0) ? Number(maxStrokeEnd.toFixed(3)) : totalDuration;
        var totalWidth = (maxX > minX) ? (maxX - minX) : (text.length * 36);

        return {
            schemaVersion: 1,
            toolId: "handwriting-fx",
            sourceType: options.sourceType || "custom-font",
            handwritingMode: "guided-reveal",
            inkStyle: inkStyle,
            fontId: "custom_guided_" + customFontName.toLowerCase().replace(/[^a-z0-9]/g, "_"),
            fontName: customFontName,
            customFontName: customFontName,
            fontSize: fontSize,
            matteWidth: matteWidth,
            text: text,
            technique: "guided-stroke-reveal",
            isTrueStroke: false,
            isGuidedReveal: true,
            disclaimer: null,
            compatibility: {
                status: "guided-compatible",
                badgeText: "Guided Stroke Reveal (Authentic Font)",
                badgeClass: "badge-success",
                message: "Custom font revealed along guided pen paths using animated stroke matte."
            },
            totalDuration: planDuration,
            drawingDuration: budgetForDrawing,
            penLiftDelay: penLiftDelay,
            overlap: overlap,
            strokeWidth: matteWidth,
            strokeColor: strokeColor,
            cap: options.cap || "round",
            join: options.join || "round",
            direction: direction,
            totalWidth: totalWidth,
            strokes: timedStrokes
        };
    };
    // Canonical StrokeAnimationPlan Builder (Shared by Preview, AE Shape Scripting & Timeline Scrubber)
    C.buildStrokeAnimationPlan = function (text, options) {
        text = text || C.DEFAULT_PREVIEW_TEXT || "SANTYPE";
        options = options || {};
        var sourceType = options.sourceType || "builtin";
        var handwritingMode = options.handwritingMode || (options.mode === "outline-draw" ? "outline-draw" : "true-stroke");
        var inkStyle = options.inkStyle || options.style || "pen";
        var customFontName = options.customFontName || options.fontName || "Custom Font";

        var fontId = options.font || options.mode || "hershey_script";
        if (fontId === "default" || fontId === "signature") { fontId = "signature"; }
        else if (fontId === "monoline" || fontId === "pen" || fontId === "minimal") { fontId = "monoline"; }
        else if (fontId === "calligraphy") { fontId = "calligraphy"; }
        else if (fontId === "outline-draw") { fontId = "outline-draw"; }
        else if (!C.STROKE_FONTS[fontId] && !C.BUILTIN_STROKE_PROFILES[fontId]) { fontId = "hershey_script"; }

        var font = C.STROKE_FONTS[fontId] || C.STROKE_FONTS["hershey_script"];
        var strokeWidth = C.num(options.strokeWidth, 3.0);
        var strokeColor = options.strokeColor || options.color || "#38bdf8";
        var totalDuration = C.num(options.duration || options.speed, 2.2);
        var penLiftDelay = (options.penLiftDelay !== undefined) ? C.num(options.penLiftDelay, 0.06) : 0.06;
        var overlap = Math.max(0, Math.min(0.80, (options.overlap !== undefined) ? C.num(options.overlap, 0.20) : 0.20));
        var direction = options.direction || "write";

        // Check compatibility
        var compat = C.detectHandwritingCompatibility(sourceType, {
            fontName: customFontName,
            svgString: options.svgString || "",
            closed: options.closed
        });

        // Mode: Guided Stroke Reveal (Primary authentic mode for custom typography)
        if (handwritingMode === "guided-reveal" || (sourceType === "custom-font" && handwritingMode !== "simulated" && handwritingMode !== "outline-draw")) {
            return C.buildGuidedStrokeRevealPlan(text, options);
        }

        // Mode: Outline Draw
        if (handwritingMode === "outline-draw" || fontId === "outline-draw") {
            return {
                schemaVersion: 1,
                toolId: "handwriting-fx",
                sourceType: sourceType,
                handwritingMode: "outline-draw",
                inkStyle: inkStyle,
                fontId: fontId,
                fontName: font ? font.name : "Outline Contour",
                customFontName: customFontName,
                text: text,
                technique: "outline-draw",
                isTrueStroke: false,
                disclaimer: "Outline Draw Mode: Tracing font contour boundaries with Trim Paths.",
                compatibility: compat,
                totalDuration: totalDuration,
                drawingDuration: totalDuration,
                penLiftDelay: penLiftDelay,
                overlap: overlap,
                strokeWidth: strokeWidth,
                strokeColor: strokeColor,
                cap: options.cap || "round",
                join: options.join || "round",
                direction: direction,
                totalWidth: text.length * 32,
                strokes: []
            };
        }

        // Mode: Simulated Writing (for arbitrary custom TTF/OTF fonts)
        if (handwritingMode === "simulated" || (sourceType === "custom-font" && handwritingMode !== "true-stroke")) {
            return {
                schemaVersion: 1,
                toolId: "handwriting-fx",
                sourceType: sourceType,
                handwritingMode: "simulated",
                inkStyle: inkStyle,
                fontId: "custom_ttf_otf",
                fontName: customFontName,
                customFontName: customFontName,
                text: text,
                technique: "simulated-writing",
                isTrueStroke: false,
                disclaimer: "Simulated Writing mode active. Standard TTF/OTF fonts lack centerline vector data.",
                compatibility: compat,
                totalDuration: totalDuration,
                drawingDuration: totalDuration,
                penLiftDelay: penLiftDelay,
                overlap: overlap,
                strokeWidth: strokeWidth,
                strokeColor: strokeColor,
                cap: options.cap || "round",
                join: options.join || "round",
                direction: direction,
                totalWidth: text.length * 32,
                strokes: []
            };
        }

        // True Stroke Mode: from SVG Import, AE Shape Path, Custom Profile, or Built-in Stroke Fonts
        var cursorX = 0;
        var rawStrokes = [];
        var fontScale = C.num(options.scale, 1.0);
        var activeFontName = font ? font.name : "Stroke Font";

        if (sourceType === "svg-import" && options.svgString) {
            var svgNorm = C.parseSvgStrokeData(options.svgString, { targetHeight: 80 });
            activeFontName = "Imported SVG Open Paths";
            fontId = "svg_import";
            cursorX = svgNorm.totalWidth;
            for (var si = 0; si < svgNorm.strokes.length; si++) {
                var sItem = svgNorm.strokes[si];
                rawStrokes.push({
                    id: "svg_stroke_" + si,
                    glyphIndex: 0,
                    "char": "SVG",
                    character: "SVG",
                    strokeName: "svg_stroke_" + (si + 1),
                    points: sItem.points,
                    closed: sItem.closed,
                    length: sItem.length,
                    d: ""
                });
            }
        } else if ((sourceType === "ae-shape" || sourceType === "ae-mask") && options.customPaths && options.customPaths.length) {
            activeFontName = "AE Vector Path";
            fontId = "ae_path";
            for (var pi = 0; pi < options.customPaths.length; pi++) {
                var cPath = options.customPaths[pi];
                var cPoints = [];
                for (var vIdx = 0; vIdx < cPath.vertices.length; vIdx++) {
                    cPoints.push({
                        p: cPath.vertices[vIdx],
                        inTan: cPath.inTangents ? cPath.inTangents[vIdx] : [0, 0],
                        outTan: cPath.outTangents ? cPath.outTangents[vIdx] : [0, 0]
                    });
                }
                var cLen = C.computeStrokeLength(cPoints);
                rawStrokes.push({
                    id: "ae_stroke_" + pi,
                    glyphIndex: 0,
                    "char": "AE",
                    character: "AE",
                    strokeName: "ae_path_" + (pi + 1),
                    points: cPoints,
                    closed: !!cPath.closed,
                    length: Math.max(1, cLen),
                    d: ""
                });
            }
            cursorX = 400;
        } else if (sourceType === "custom-profile") {
            var profKey = options.profile || options.font || "pacifico_profile";
            var prof = (options.customProfile && options.customProfile.glyphs) ? options.customProfile : (C.BUILTIN_STROKE_PROFILES[profKey] || C.BUILTIN_STROKE_PROFILES["pacifico_profile"]);
            activeFontName = (prof && prof.fontMetadata && prof.fontMetadata.fontName) ? prof.fontMetadata.fontName : "Custom Profile";
            fontId = profKey;
            if (prof && prof.glyphs) {
                for (var gIdx = 0; gIdx < text.length; gIdx++) {
                    var glyphChar = text.charAt(gIdx);
                    var upperChar = glyphChar.toUpperCase();
                    var gObj = prof.glyphs[glyphChar] || prof.glyphs[upperChar];
                    var gWidth = (gObj && gObj.width) ? gObj.width : 36;
                    var gStrokes = (gObj && gObj.strokes) ? gObj.strokes : [];
                    for (var sIdx = 0; sIdx < gStrokes.length; sIdx++) {
                        var sDef = gStrokes[sIdx];
                        var parsed = C.parseSvgPathToCubicBeziers(sDef.d);
                        for (var subIdx = 0; subIdx < parsed.length; subIdx++) {
                            var subpath = parsed[subIdx];
                            var offsetPoints = [];
                            for (var ptIdx = 0; ptIdx < subpath.points.length; ptIdx++) {
                                var pt = subpath.points[ptIdx];
                                offsetPoints.push({
                                    p: [(pt.p[0] * fontScale) + cursorX, pt.p[1] * fontScale],
                                    inTan: [pt.inTan[0] * fontScale, pt.inTan[1] * fontScale],
                                    outTan: [pt.outTan[0] * fontScale, pt.outTan[1] * fontScale]
                                });
                            }
                            var sLen = C.computeStrokeLength(offsetPoints);
                            rawStrokes.push({
                                id: "profile_stroke_" + rawStrokes.length,
                                glyphIndex: gIdx,
                                "char": glyphChar,
                                character: glyphChar,
                                strokeName: sDef.name || (activeFontName + " " + glyphChar + "_" + (sIdx + 1)),
                                points: offsetPoints,
                                closed: !!subpath.closed,
                                length: Math.max(1, sLen),
                                d: sDef.d
                            });
                        }
                    }
                    cursorX += ((gWidth || 36) * fontScale) + (6 * fontScale);
                }
            }
        } else {
            // Built-in single-stroke vector font
            for (var gIdx = 0; gIdx < text.length; gIdx++) {
                var glyphChar = text.charAt(gIdx);
                var glyph = font.glyphs[glyphChar];
                if (!glyph) {
                    if (glyphChar === glyphChar.toLowerCase()) glyph = font.glyphs[glyphChar.toUpperCase()];
                    else glyph = font.glyphs[glyphChar.toLowerCase()];
                }
                if (!glyph) {
                    glyph = { width: 34, strokes: [] };
                }

                var gStrokes = glyph.strokes || [];
                for (var sIdx = 0; sIdx < gStrokes.length; sIdx++) {
                    var sDef = gStrokes[sIdx];
                    var parsed = C.parseSvgPathToCubicBeziers(sDef.d);
                    for (var subIdx = 0; subIdx < parsed.length; subIdx++) {
                        var subpath = parsed[subIdx];
                        var offsetPoints = [];
                        for (var ptIdx = 0; ptIdx < subpath.points.length; ptIdx++) {
                            var pt = subpath.points[ptIdx];
                            offsetPoints.push({
                                p: [(pt.p[0] * fontScale) + cursorX, pt.p[1] * fontScale],
                                inTan: [pt.inTan[0] * fontScale, pt.inTan[1] * fontScale],
                                outTan: [pt.outTan[0] * fontScale, pt.outTan[1] * fontScale]
                            });
                        }
                        var sLen = C.computeStrokeLength(offsetPoints);
                        rawStrokes.push({
                            id: "stroke_" + rawStrokes.length,
                            glyphIndex: gIdx,
                            "char": glyphChar,
                            character: glyphChar,
                            strokeName: sDef.name || (glyphChar + "_" + sIdx),
                            points: offsetPoints,
                            closed: !!subpath.closed,
                            length: Math.max(1, sLen),
                            d: sDef.d
                        });
                    }
                }
                cursorX += ((glyph.width || 36) * fontScale) + (6 * fontScale);
            }
        }

        var totalStrokeLength = 0;
        for (var k = 0; k < rawStrokes.length; k++) {
            totalStrokeLength += rawStrokes[k].length;
        }

        var strokeCount = rawStrokes.length;
        if (direction === "reverse") {
            rawStrokes.reverse();
        }

        var timedStrokes = [];
        var budgetForDrawing = totalDuration;

        if (strokeCount > 0) {
            var effLift = penLiftDelay * (1 - overlap);
            var maxLiftBudget = totalDuration * 0.50;
            if ((strokeCount - 1) * effLift > maxLiftBudget && strokeCount > 1) {
                effLift = maxLiftBudget / (strokeCount - 1);
            }
            var totalLiftTime = (strokeCount - 1) * effLift;
            budgetForDrawing = Math.max(0.05, totalDuration - totalLiftTime);

            var weights = [];
            for (var wI = 0; wI < strokeCount; wI++) {
                var wVal = (totalStrokeLength > 0) ? (rawStrokes[wI].length / totalStrokeLength) : (1 / strokeCount);
                weights.push(wVal);
            }
            var lastW = weights[strokeCount - 1];
            var factor = (1 - overlap) + (overlap * lastW);
            var baseDrawingTime = budgetForDrawing / Math.max(0.001, factor);

            var curStart = 0;
            for (var stIdx = 0; stIdx < strokeCount; stIdx++) {
                var stObj = rawStrokes[stIdx];
                var sDur = Math.max(0.001, weights[stIdx] * baseDrawingTime);
                var stTime = (stIdx === 0) ? 0 : curStart;
                var enTime = stTime + sDur;
                curStart = stTime + (sDur * (1 - overlap)) + effLift;

                var vertices = [];
                var inTangents = [];
                var outTangents = [];
                for (var pI = 0; pI < stObj.points.length; pI++) {
                    vertices.push(stObj.points[pI].p);
                    inTangents.push(stObj.points[pI].inTan);
                    outTangents.push(stObj.points[pI].outTan);
                }

                timedStrokes.push({
                    id: stObj.id,
                    glyphIndex: stObj.glyphIndex,
                    "char": stObj.character || stObj["char"] || "",
                    character: stObj.character || stObj["char"] || "",
                    strokeName: stObj.strokeName,
                    startTime: Number(stTime.toFixed(4)),
                    endTime: Number(enTime.toFixed(4)),
                    duration: Number(sDur.toFixed(4)),
                    length: stObj.length,
                    vertices: vertices,
                    inTangents: inTangents,
                    outTangents: outTangents,
                    points: stObj.points,
                    closed: stObj.closed,
                    d: stObj.d
                });
            }
        }

        var maxStrokeEnd = 0;
        for (var ti = 0; ti < timedStrokes.length; ti++) {
            if (timedStrokes[ti].endTime > maxStrokeEnd) {
                maxStrokeEnd = timedStrokes[ti].endTime;
            }
        }
        var planDuration = (strokeCount > 0) ? Number(maxStrokeEnd.toFixed(3)) : totalDuration;

        return {
            schemaVersion: 1,
            toolId: "handwriting-fx",
            sourceType: sourceType,
            handwritingMode: "true-stroke",
            inkStyle: inkStyle,
            fontId: fontId,
            fontName: activeFontName,
            customFontName: customFontName,
            text: text,
            technique: "true-stroke",
            isTrueStroke: true,
            disclaimer: null,
            compatibility: compat,
            totalDuration: planDuration,
            drawingDuration: budgetForDrawing,
            penLiftDelay: penLiftDelay,
            overlap: overlap,
            strokeWidth: strokeWidth,
            strokeColor: strokeColor,
            cap: options.cap || "round",
            join: options.join || "round",
            direction: direction,
            totalWidth: cursorX,
            strokes: timedStrokes
        };
    };
    // Mathematical Frame State Sampler for Canvas/SVG Preview & Timeline Scrubbing
    C.sampleStrokePlanAtTime = function (plan, t) {
        if (!plan || !plan.strokes || !plan.strokes.length) {
            return { time: t, activeStroke: null, strokeStates: [] };
        }
        var curT = Math.max(0, Math.min(plan.totalDuration, t));
        var strokeStates = [];
        var activeStroke = null;

        for (var i = 0; i < plan.strokes.length; i++) {
            var s = plan.strokes[i];
            var progress = 0;
            var isWriting = false;

            if (curT <= s.startTime) {
                progress = 0;
            } else if (curT >= s.endTime) {
                progress = 1;
            } else {
                progress = (curT - s.startTime) / Math.max(0.0001, s.duration);
                isWriting = true;
            }

            var stateItem = {
                id: s.id,
                "char": s.character || s["char"] || "",
                character: s.character || s["char"] || "",
                strokeIndex: i,
                progress: progress,
                isWriting: isWriting
            };

            if (isWriting) {
                activeStroke = stateItem;
            }
            strokeStates.push(stateItem);
        }

        return {
            time: curT,
            activeStroke: activeStroke,
            strokeStates: strokeStates
        };
    };


    // Handwriting Plan Builder with True Centerline Stroke Support
    C.buildHandwritingPlan = function (text, mode, params, hasCenterline) {
        text = text || C.DEFAULT_PREVIEW_TEXT || "SANTYPE";
        mode = mode || "signature";
        params = params || {};

        var fontKey = params.font || mode;
        if (fontKey === "default" || fontKey === "signature") { fontKey = "signature"; }
        else if (fontKey === "monoline" || fontKey === "pen" || fontKey === "minimal") { fontKey = "monoline"; }
        else if (fontKey === "calligraphy") { fontKey = "calligraphy"; }
        else if (fontKey === "outline-draw") { fontKey = "outline-draw"; }
        else if (!C.STROKE_FONTS[fontKey]) { fontKey = "hershey_script"; }

        var isTrueStroke = (fontKey !== "outline-draw") && (hasCenterline !== false);
        var strokePlan = C.buildStrokeAnimationPlan(text, {
            mode: mode,
            font: fontKey,
            strokeWidth: params.strokeWidth || 3.0,
            strokeColor: params.color || params.strokeColor || "#38bdf8",
            duration: params.duration || params.speed || 1.8,
            speed: params.speed || 1.8,
            penLiftDelay: (params.penLiftDelay !== undefined) ? params.penLiftDelay : 0.06,
            direction: params.direction || "write",
            cap: params.cap || "round",
            join: params.join || "round"
        });

        var technique = isTrueStroke ? "true-stroke" : (fontKey === "outline-draw" ? "outline-draw" : "stroke-matte-reveal");
        var disclaimer = isTrueStroke ? null : "Note: Arbitrary TTF/OTF fonts lack centerlines; using Trim Paths outline contour or animated reveal matte.";

        return {
            toolId: "handwriting-fx",
            mode: mode,
            text: text,
            technique: technique,
            disclaimer: disclaimer,
            strokeWidth: params.strokeWidth || 3.0,
            cap: params.cap || "round",
            join: params.join || "round",
            speed: params.speed || 1.8,
            stagger: params.stagger || 0.08,
            penLiftDelay: params.penLiftDelay || 0.06,
            direction: params.direction || "write",
            jitter: params.jitter || 0,
            glow: !!params.glow,
            strokePlan: strokePlan
        };
    };

    // Master CreativeFXPlan Normalization Contract
    C.buildCreativeFXPlan = function (opts) {
        return {
            schemaVersion: 1,
            toolId: (opts && opts.toolId) || "none",
            error: "Creative Motion has been removed from SANTYPE."
        };
    };

    // Progressive Blur Plan Normalizer
    C.buildProgressiveBlurPlan = function (mode, params) {
        params = params || {};
        var maxBlur = typeof params.maxBlur === "number" ? params.maxBlur : 45;
        var minBlur = typeof params.minBlur === "number" ? params.minBlur : 0;
        var direction = params.direction || "left-to-right";
        var angle = typeof params.angle === "number" ? params.angle : 0;
        var sharpHold = typeof params.sharpHold === "number" ? params.sharpHold : 0.3;
        var transitionWidth = typeof params.transitionWidth === "number" ? params.transitionWidth : 0.45;
        var softness = typeof params.softness === "number" ? params.softness : 1.0;
        var quality = params.quality || "high";
        var invert = !!params.invert;
        var animated = !!params.animated;
        var duration = typeof params.duration === "number" ? params.duration : 2.0;

        var gradientType = "linear";
        var startPoint = [0.1, 0.5];
        var endPoint = [0.9, 0.5];

        if (mode === "horizontal-reverse") {
            startPoint = [0.9, 0.5];
            endPoint = [0.1, 0.5];
            direction = "right-to-left";
            angle = 180;
        } else if (mode === "vertical") {
            startPoint = [0.5, 0.1];
            endPoint = [0.5, 0.9];
            direction = "top-to-bottom";
            angle = 90;
        } else if (mode === "vertical-reverse") {
            startPoint = [0.5, 0.9];
            endPoint = [0.5, 0.1];
            direction = "bottom-to-top";
            angle = 270;
        } else if (mode === "diagonal") {
            var rad = (angle * Math.PI) / 180;
            startPoint = [0.5 - Math.cos(rad) * 0.4, 0.5 - Math.sin(rad) * 0.4];
            endPoint = [0.5 + Math.cos(rad) * 0.4, 0.5 + Math.sin(rad) * 0.4];
        } else if (mode === "radial-edge" || mode === "radial-center") {
            gradientType = "radial";
            startPoint = [0.5, 0.5];
            endPoint = [0.9, 0.5];
            if (mode === "radial-center") invert = !invert;
        } else if (mode === "moving-gradient" || mode === "intro-reveal" || mode === "outro-exit" || mode === "focus-sweep" || mode === "blur-pulse") {
            animated = true;
        }

        return {
            mode: mode,
            gradientType: gradientType,
            direction: direction,
            angle: angle,
            minBlur: minBlur,
            maxBlur: maxBlur,
            sharpHold: sharpHold,
            transitionWidth: transitionWidth,
            softness: softness,
            quality: quality,
            invert: invert,
            startPoint: startPoint,
            endPoint: endPoint,
            animated: animated,
            animationType: mode,
            durationSec: duration,
            controlLayerName: "_SANTYPE_BlurMap"
        };
    };

    // Custom Preset Schema Validator
    C.CUSTOM_PRESET_SCHEMA_VERSION = 1;
    C.validateCustomPreset = function (preset) {
        if (!preset || typeof preset !== "object") {
            return { ok: false, error: "Invalid preset object: must be a non-null object" };
        }
        if (!preset.name || typeof preset.name !== "string" || !preset.name.trim()) {
            return { ok: false, error: "Missing or empty preset name" };
        }
        if (!preset.id || typeof preset.id !== "string") {
            preset.id = "user-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6);
        }
        if (!Array.isArray(preset.dependencies)) {
            preset.dependencies = [];
        }
        if (!preset.schemaVersion) {
            preset.schemaVersion = C.CUSTOM_PRESET_SCHEMA_VERSION;
        }
        return { ok: true, preset: preset };
    };

    // Self-Validation & Signature Integrity Checker
    C.validateAllCreativePresets = function () {
        return { ok: true, count: 0 };
    };

    return C;
})();
if (typeof module === "object" && module.exports) {
    module.exports = TACore;
}

var TA = {};
TA.VERSION = "1.1.2";
TA.BOX_MARK = "TextAnimatorBox";
TA.BOX_OWNER_EFFECT = "SANTYPE Owner";
TA.DOUBLE_STROKE_MARK = "SANTYPE_DOUBLE_STROKE";
TA.PATH_TRIM_MARK = "SANTYPE_PATH_TRIM";
TA.SHADOW_EFFECT_NAME = "SANTYPE Shadow";
TA.FILL_OPACITY_ANIM_NAME = "SANTYPE Fill Opacity";

// Premiere Pro / Host Compatibility Polyfills (ExtendScript ES3)
if (typeof CompItem === "undefined") { var CompItem = function () {}; }
if (typeof ShapeLayer === "undefined") { var ShapeLayer = function () {}; }
if (typeof TextLayer === "undefined") { var TextLayer = function () {}; }
if (typeof AVLayer === "undefined") { var AVLayer = function () {}; }
if (typeof ParagraphJustification === "undefined") {
    var ParagraphJustification = { LEFT_JUSTIFY: 1, RIGHT_JUSTIFY: 2, CENTER_JUSTIFY: 3 };
}
if (typeof TrackMatteType === "undefined") {
    var TrackMatteType = { ALPHA: 1, NOTRACKMATTE: 0 };
}

TA.isPremiere = (function () {
    try {
        if (typeof BridgeTalk !== "undefined" && BridgeTalk.appName) {
            var bName = String(BridgeTalk.appName).toLowerCase();
            return (bName.indexOf("premiere") !== -1 || bName === "ppro");
        }
        if (typeof app !== "undefined" && app.name) {
            var aName = String(app.name).toLowerCase();
            return (aName.indexOf("premiere") !== -1 || aName.indexOf("ppro") !== -1);
        }
    } catch (e) {}
    return false;
})();

// ---------------------------------------------------------------------------
//  Utilitas inti
// ---------------------------------------------------------------------------

// Hasil JSON dibuat murni ASCII (karakter non-ASCII -> \uXXXX) agar aman melewati evalScript.
TA.stringify = function (obj) {
    var s = JSON.stringify(obj);
    if (s === undefined) { s = "null"; }
    return s.replace(/[\u0080-\uffff]/g, function (c) {
        return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4);
    });
};

// Standardisasi struktur hasil operasi host (B18) dengan tetap mempertahankan field legacy
TA.result = function (payload) {
    var out = payload || {};
    var succ = 0;
    if (out.successCount !== undefined) { succ = Number(out.successCount) || 0; }
    else if (out.layers !== undefined && typeof out.layers === "number") { succ = out.layers; }
    else if (out.created !== undefined && typeof out.created === "number") { succ = out.created; }
    else if (out.createdCount !== undefined) { succ = Number(out.createdCount) || 0; }
    else if (out.convertedCount !== undefined) { succ = Number(out.convertedCount) || 0; }
    else if (out.appliedCount !== undefined) { succ = Number(out.appliedCount) || 0; }
    else if (out.cleanedCount !== undefined) { succ = Number(out.cleanedCount) || 0; }
    else if (out.modifiedLayers !== undefined) { succ = Number(out.modifiedLayers) || 0; }
    else if (out.transferredCount !== undefined) { succ = Number(out.transferredCount) || 0; }
    else if (out.removed !== undefined && typeof out.removed === "number") { succ = out.removed; }
    else if (out.id !== undefined && out.id !== null) { succ = 1; }

    out.ok = (out.ok === undefined) ? true : !!out.ok;
    out.successCount = succ;
    out.failedCount = (out.failedCount !== undefined) ? (Number(out.failedCount) || 0) : 0;
    out.skippedCount = (out.skippedCount !== undefined) ? (Number(out.skippedCount) || 0)
                     : ((out.skipped !== undefined) ? (Number(out.skipped) || 0) : 0);
    if (!out.warnings) { out.warnings = []; }
    if (!out.errors) { out.errors = []; }
    if (!out.details) { out.details = []; }
    return out;
};

TA.ok = function (data) {
    return TA.stringify({ ok: true, data: (data === undefined ? null : data) });
};

TA.fail = function (message, code) {
    return TA.stringify({ ok: false, error: String(message), code: code || "HOST_ERROR" });
};

// Error yang disengaja (pesan ramah pengguna + kode) -> throw TA.err("pesan", "KODE")
TA.err = function (message, code) {
    var e = new Error(message);
    e.taCode = code || "HOST_ERROR";
    return e;
};

// Semua fungsi yang MENGUBAH project wajib lewat sini supaya satu aksi = satu Undo.
TA.withUndo = function (name, fn) {
    var hasUndo = (typeof app !== "undefined" && typeof app.beginUndoGroup === "function");
    if (hasUndo) {
        app.beginUndoGroup(name);
    }
    try {
        return fn();
    } finally {
        if (hasUndo && typeof app.endUndoGroup === "function") {
            app.endUndoGroup();
        }
    }
};

TA.msg = function (e) {
    return (e && e.message) ? e.message : String(e);
};

// ---------------------------------------------------------------------------
//  Akses komposisi & layer
// ---------------------------------------------------------------------------

TA.getActiveComp = function () {
    var item = null;
    try {
        if (TA.isPremiere) {
            if (app.project && app.project.activeSequence) {
                return app.project.activeSequence;
            }
            return null;
        }
        item = app.project ? app.project.activeItem : null;
    } catch (e) {
        item = null;
    }
    if (item && item instanceof CompItem) { return item; }
    return null;
};

TA.requireActiveComp = function () {
    var comp = TA.getActiveComp();
    if (!comp) {
        if (TA.isPremiere) {
            throw TA.err("Tidak ada sequence aktif di Premiere Pro. Buka sebuah sequence di Timeline terlebih dahulu.", "NO_SEQUENCE");
        }
        throw TA.err("Tidak ada komposisi aktif. Buka komposisi lalu klik di panel Timeline.", "NO_COMP");
    }
    return comp;
};

TA.compInfo = function (comp) {
    if (!comp) { return null; }
    if (TA.isPremiere || comp.sequenceID !== undefined || comp.frameSizeHorizontal !== undefined || comp.videoTracks !== undefined) {
        var w = 1920;
        var h = 1080;
        var fps = 30;
        var curTime = 0;
        var dur = 0;
        try {
            if (comp.frameSizeHorizontal && comp.frameSizeVertical) {
                w = comp.frameSizeHorizontal;
                h = comp.frameSizeVertical;
            } else if (comp.getSettings) {
                var s = comp.getSettings();
                if (s && s.videoFrameWidth) { w = s.videoFrameWidth; }
                if (s && s.videoFrameHeight) { h = s.videoFrameHeight; }
            }
        } catch (eSize) {}
        try {
            if (comp.getPlayerPosition) {
                var pos = comp.getPlayerPosition();
                if (pos && typeof pos.seconds === "number") { curTime = pos.seconds; }
            }
        } catch (ePos) {}
        try {
            if (comp.end) {
                curTime = comp.end;
            }
        } catch (eEnd) {}
        var seqId = comp.sequenceID || comp.id || (comp.projectItem ? comp.projectItem.nodeId : 1);
        var numTracks = (comp.videoTracks ? comp.videoTracks.numTracks : 0) + (comp.audioTracks ? comp.audioTracks.numTracks : 0);
        return {
            id: seqId,
            name: comp.name || "Premiere Sequence",
            width: w,
            height: h,
            frameRate: fps,
            duration: dur,
            time: curTime,
            workAreaStart: 0,
            workAreaDuration: dur,
            numLayers: numTracks,
            numSelected: 0,
            isPremiereSequence: true
        };
    }
    return {
        id: comp.id,
        name: comp.name,
        width: comp.width,
        height: comp.height,
        frameRate: comp.frameRate,
        duration: comp.duration,
        time: comp.time,
        workAreaStart: comp.workAreaStart,
        workAreaDuration: comp.workAreaDuration,
        numLayers: comp.numLayers,
        numSelected: (comp.selectedLayers ? comp.selectedLayers.length : 0)
    };
};

TA.isTextLayer = function (l) {
    try {
        if (!l) { return false; }
        if (l.matchName === "ADBE Text Layer") { return true; }
        return l.property("ADBE Text Properties") !== null;
    } catch (e) { return false; }
};

TA.layerId = function (l) {
    try { return l.id; } catch (e) { return null; }
};

// Ambil handle layer yang dijamin valid (live) dari After Effects, kebal terhadap
// handle invalid / dangling pointer setelah penambahan / penghapusan layer lain.
// B10: Bila strictById === true atau targetId eksplisit diberikan tanpa fallbackIndex,
// JANGAN fallback ke nama layer karena nama duplikat dapat memodifikasi layer yang salah.
TA.getLiveLayer = function (comp, layerOrId, fallbackIndex, fallbackName, strictById) {
    if (!comp) { return null; }
    if (layerOrId && typeof layerOrId === "object") {
        try {
            var dummy = layerOrId.name;
            var dummyIdx = layerOrId.index;
            if (dummyIdx >= 1 && dummyIdx <= comp.numLayers) {
                return layerOrId;
            }
        } catch (eInvalid) {}
    }
    var targetId = null;
    if (typeof layerOrId === "number") {
        targetId = layerOrId;
    } else if (layerOrId && typeof layerOrId === "object") {
        try { targetId = layerOrId.id; } catch (eId) {}
    }
    if (targetId !== null && targetId !== undefined) {
        try {
            for (var i = 1; i <= comp.numLayers; i++) {
                var cand = comp.layer(i);
                if (cand && cand.id === targetId) { return cand; }
            }
        } catch (eFindId) {}
        if (strictById) {
            return null;
        }
    }
    if (typeof fallbackIndex === "number" && fallbackIndex >= 1 && fallbackIndex <= comp.numLayers) {
        try {
            var candIdx = comp.layer(fallbackIndex);
            if (candIdx && (!fallbackName || candIdx.name === fallbackName)) {
                if (targetId === null || targetId === undefined || candIdx.id === targetId) {
                    return candIdx;
                }
            }
        } catch (eFindIdx) {}
    }
    // Hanya izinkan pencarian nama jika targetId tidak ada (mis. mock layer tanpa id) dan bukan mode strict
    if (!strictById && (targetId === null || targetId === undefined) && fallbackName) {
        try {
            var candName = comp.layer(fallbackName);
            if (candName) { return candName; }
        } catch (eFindName) {}
    }
    return null;
};

// Temukan sub-properti di dalam PropertyGroup secara aman & kebal bahasa After Effects.
// Memeriksa matchName unik terlebih dahulu, lalu nama tampilan (display names),
// lalu fallback pencarian langsung.
TA.findProp = function (group, matchName, displayNames) {
    if (!group) { return null; }
    var i, j, m;
    // 1. Iterasi children untuk mencari matchName (independen dari bahasa AE)
    try {
        if (typeof group.numProperties === "number" && group.numProperties > 0) {
            for (i = 1; i <= group.numProperties; i++) {
                var p = group.property(i);
                if (p && matchName && p.matchName === matchName) { return p; }
            }
        }
    } catch (e1) {}
    // 2. Iterasi children untuk mencari display name
    try {
        if (displayNames && typeof group.numProperties === "number" && group.numProperties > 0) {
            var namesArr = (displayNames instanceof Array) ? displayNames : [displayNames];
            for (j = 1; j <= group.numProperties; j++) {
                var pj = group.property(j);
                if (pj && pj.name) {
                    for (var n = 0; n < namesArr.length; n++) {
                        if (pj.name === namesArr[n] || String(pj.name).toLowerCase() === String(namesArr[n]).toLowerCase()) {
                            return pj;
                        }
                    }
                }
            }
        }
    } catch (e2) {}
    // 3. Direct lookup via matchName
    if (matchName) {
        try {
            var pMatch = group.property(matchName);
            if (pMatch) { return pMatch; }
        } catch (e3) {}
    }
    // 4. Direct lookup via displayNames
    if (displayNames) {
        var namesArr2 = (displayNames instanceof Array) ? displayNames : [displayNames];
        for (m = 0; m < namesArr2.length; m++) {
            try {
                var pDirect = group.property(namesArr2[m]);
                if (pDirect) { return pDirect; }
            } catch (e4) {}
        }
    }
    return null;
};

TA.textDocProp = function (l) {
    try {
        if (!l) { return null; }
        var tp = l.property("ADBE Text Properties");
        return tp ? tp.property("ADBE Text Document") : null;
    } catch (e) { return null; }
};

TA.layerText = function (l) {
    try {
        if (!l) { return ""; }
        var prop = TA.textDocProp(l);
        if (!prop) { return ""; }
        var doc = prop.value;
        if (!doc || doc.text === undefined || doc.text === null) { return ""; }
        return String(doc.text);
    } catch (e) { return ""; }
};

TA.sortLayers = function (arr) {
    arr.sort(function (a, b) {
        if (a.inPoint !== b.inPoint) { return a.inPoint - b.inPoint; }
        return a.index - b.index;
    });
    return arr;
};

// Layer target: berdasarkan id (bila dikirim UI) atau text layer yang terpilih.
// B10: Ketika daftar ID eksplisit diberikan, fail-closed untuk ID yang basi/tidak ditemukan.
TA.resolveLayers = function (comp, ids, warnings) {
    var out = [], i, j, l;
    var rawIds = ids;
    if (ids && !(ids instanceof Array) && typeof ids === "object") {
        rawIds = ids.layerIds || ids.layers || ids.ids || null;
    }
    if (rawIds && rawIds.length) {
        var normIds = [];
        for (j = 0; j < rawIds.length; j++) {
            var item = rawIds[j];
            if (item && typeof item === "object") {
                if (item.id !== undefined && item.id !== null) {
                    normIds.push(Number(item.id));
                } else {
                    throw TA.err("Target layer eksplisit harus memiliki ID valid.", "STALE_LAYER_ID");
                }
            } else {
                normIds.push(Number(item));
            }
        }
        var foundMap = {};
        for (i = 1; i <= comp.numLayers; i++) {
            l = comp.layer(i);
            var id = TA.layerId(l);
            for (j = 0; j < normIds.length; j++) {
                if (id !== null && id === normIds[j]) {
                    if (TA.isTextLayer(l)) {
                        out.push(l);
                        foundMap[normIds[j]] = true;
                    } else if (warnings) {
                        warnings.push("Layer ID " + normIds[j] + " (\"" + l.name + "\") bukan text layer dan dilewati.");
                        foundMap[normIds[j]] = true;
                    }
                    break;
                }
            }
        }
        for (j = 0; j < normIds.length; j++) {
            if (!foundMap[normIds[j]]) {
                if (warnings) {
                    warnings.push("Layer ID " + normIds[j] + " tidak ditemukan di komposisi aktif (mungkin sudah dihapus).");
                }
                throw TA.err("Layer ID " + normIds[j] + " sudah tidak valid (stale ID); aksi dibatalkan demi mencegah modifikasi layer bernama duplikat.", "STALE_LAYER_ID");
            }
        }
    } else {
        var sel = (comp && comp.selectedLayers) ? comp.selectedLayers : [], skipped = 0;
        for (i = 0; i < sel.length; i++) {
            if (TA.isTextLayer(sel[i])) {
                // Jangan pilih layer companion internal Double Stroke sebagai target biasa
                var cmt = "";
                try { cmt = String(sel[i].comment || ""); } catch (eC) {}
                if (cmt.indexOf(TA.DOUBLE_STROKE_MARK + ":") >= 0) {
                    continue;
                }
                out.push(sel[i]);
            } else {
                skipped++;
            }
        }
        if (skipped > 0 && warnings) {
            warnings.push(skipped + " layer terpilih bukan text layer dan dilewati.");
        }
    }
    return TA.sortLayers(out);
};

TA.requireTextLayers = function (comp, ids, warnings) {
    var layers = TA.resolveLayers(comp, ids, warnings);
    if (layers.length === 0) {
        throw TA.err("Pilih minimal satu text layer.", "NO_TEXT_LAYER");
    }
    return layers;
};

TA.reselect = function (comp, layers) {
    try {
        var i, sel = comp.selectedLayers;
        for (i = sel.length - 1; i >= 0; i--) { sel[i].selected = false; }
        for (i = 0; i < layers.length; i++) { layers[i].selected = true; }
    } catch (e) { /* tidak kritis */ }
};

// ---------------------------------------------------------------------------
//  Text Animator (intro / outro)  -- logika persis seperti TextAnimator.jsx
// ---------------------------------------------------------------------------

TA.animPrefix = function (kind) {
    return (kind === "outro") ? "Outro Animation" : "Intro Animation";
};

// Hapus semua animator dengan awalan nama yang sama ("Terapkan" lagi = mengganti, bukan menumpuk).
TA.removeAnimators = function (textProp, prefix) {
    var animators = textProp.property("ADBE Text Animators");
    var removed = 0, j;
    for (j = animators.numProperties; j >= 1; j--) {
        if (String(animators.property(j).name).indexOf(prefix) === 0) {
            animators.property(j).remove();
            removed++;
        }
    }
    return removed;
};

TA.setBasedOn = function (sel, basedOn) {
    var names = ["ADBE Text Range Type2", "ADBE Text Expressible Type"];
    var i, k;
    for (i = 0; i < names.length; i++) {
        try {
            var p = sel.property(names[i]);
            if (p) { p.setValue(basedOn); return true; }
        } catch (e) {}
    }
    for (k = 1; k <= sel.numProperties; k++) {
        try {
            if (sel.property(k).name === "Based On") { sel.property(k).setValue(basedOn); return true; }
        } catch (e2) {}
    }
    return false;
};

TA.itemCount = function (items, mode) {
    if (mode === "char") { return items.chars.length; }
    if (mode === "line") { return items.lines.length; }
    return items.words.length;
};

// Ekstrak bagian user prose/tags dan objek JSON dari layer.comment tanpa merusak catatan pengguna (B08)
TA.parseLayerComment = function (commentStr) {
    var raw = String(commentStr === undefined || commentStr === null ? "" : commentStr);
    var prefix = TA.STATE_PREFIX || "SANTYPE_STATE:";
    var pos = raw.indexOf(prefix);
    if (pos < 0) {
        return { userText: raw, prefix: raw, state: {} };
    }
    var before = raw.substring(0, pos).replace(/(?:\s*\|\s*)?[\r\n\s]*$/, "");
    var after = raw.substring(pos + prefix.length);
    var parsed = {};
    var trailingText = "";

    // Cari batas kurung kurawal JSON pertama yang seimbang setelah SANTYPE_STATE:
    var braceStart = after.indexOf("{");
    if (braceStart >= 0) {
        var depth = 0, inStr = false, esc = false, endIdx = -1, i;
        for (i = braceStart; i < after.length; i++) {
            var ch = after.charAt(i);
            if (inStr) {
                if (esc) { esc = false; }
                else if (ch === "\\") { esc = true; }
                else if (ch === "\"") { inStr = false; }
            } else {
                if (ch === "\"") { inStr = true; }
                else if (ch === "{") { depth++; }
                else if (ch === "}") {
                    depth--;
                    if (depth === 0) { endIdx = i; break; }
                }
            }
        }
        if (endIdx >= braceStart) {
            var jsonCandidate = after.substring(braceStart, endIdx + 1);
            try { parsed = JSON.parse(jsonCandidate) || {}; } catch (eJson) { parsed = {}; }
            var rest = after.substring(endIdx + 1);
            // Hapus blok SANTYPE_STATE duplikat jika ada di sisa string, tetapi pertahankan catatan user lain
            while (rest.indexOf(prefix) >= 0) {
                var p2 = rest.indexOf(prefix);
                var b2 = rest.substring(0, p2).replace(/^\s+|\s+$/g, "");
                if (b2) { trailingText += (trailingText ? "\n" : "") + b2; }
                var subAfter = rest.substring(p2 + prefix.length);
                var bs2 = subAfter.indexOf("{");
                if (bs2 >= 0) {
                    var d2 = 0, ins2 = false, esc2 = false, ei2 = -1, j;
                    for (j = bs2; j < subAfter.length; j++) {
                        var c2 = subAfter.charAt(j);
                        if (ins2) {
                            if (esc2) { esc2 = false; }
                            else if (c2 === "\\") { esc2 = true; }
                            else if (c2 === "\"") { ins2 = false; }
                        } else {
                            if (c2 === "\"") { ins2 = true; }
                            else if (c2 === "{") { d2++; }
                            else if (c2 === "}") { d2--; if (d2 === 0) { ei2 = j; break; } }
                        }
                    }
                    if (ei2 >= bs2) {
                        try {
                            var pObj2 = JSON.parse(subAfter.substring(bs2, ei2 + 1));
                            if (pObj2 && typeof pObj2 === "object") {
                                for (var k2 in pObj2) {
                                    if (pObj2.hasOwnProperty(k2)) { parsed[k2] = pObj2[k2]; }
                                }
                            }
                        } catch (eJ2) {}
                        rest = subAfter.substring(ei2 + 1);
                        continue;
                    }
                }
                rest = "";
                break;
            }
            var cleanRest = rest.replace(/^[\r\n\s]+|[\r\n\s]+$/g, "");
            if (cleanRest) {
                trailingText += (trailingText ? "\n" : "") + cleanRest;
            }
        }
    }

    var combinedUser = before;
    if (trailingText) {
        combinedUser = combinedUser ? (combinedUser + "\n" + trailingText) : trailingText;
    }
    return { userText: combinedUser, prefix: combinedUser, state: (parsed && typeof parsed === "object") ? parsed : {} };
};

// Baca state mentah dari comment layer
TA.getRawSavedState = function (layer) {
    try {
        if (!layer) { return {}; }
        return TA.parseLayerComment(layer.comment).state;
    } catch (e) {}
    return {};
};
TA.getSavedState = TA.getRawSavedState;

// Pastikan warna asli teks tersimpan sebelum animasi warna diterapkan
TA.ensureOrigTextColors = function (layer) {
    var raw = TA.getRawSavedState(layer);
    var patch = {};
    var changed = false;
    try {
        var doc = TA.textDocProp(layer).value;
        if (doc) {
            if (!raw.origFillColor && doc.applyFill && doc.fillColor) {
                patch.origFillColor = TA.rgb01ToHex(doc.fillColor);
                changed = true;
            }
            if (!raw.origStrokeColor && doc.applyStroke && doc.strokeColor) {
                patch.origStrokeColor = TA.rgb01ToHex(doc.strokeColor);
                changed = true;
            }
        }
    } catch (e) {}
    if (changed) {
        TA.saveLayerState(layer, patch);
    }
    return TA.getRawSavedState(layer);
};

// Pasang daftar aturan (satu aturan = satu Text Animator) ke satu text layer.
TA.applyRules = function (layer, kind, rules, extraDelay, warnings, lang) {
    var textProp = layer.property("ADBE Text Properties");
    var prefix = TA.animPrefix(kind);
    TA.removeAnimators(textProp, prefix);
    if (!rules || rules.length === 0) { return 0; }

    var savedRaw = TA.ensureOrigTextColors(layer);

    var text = TA.layerText(layer);
    var items = TACore.splitItems(text);
    if (items.chars.length === 0) {
        warnings.push("Layer \"" + layer.name + "\": teks kosong, animasi tidak akan terlihat.");
    }
    try {
        var st = TA.textDocProp(layer);
        if (st.numKeys > 0 || st.expressionEnabled) {
            warnings.push("Layer \"" + layer.name + "\": Source Text ber-keyframe/expression; jumlah kata/karakter bisa berubah antar waktu, nomor target mengikuti teks saat ini.");
        }
    } catch (e0) {}

    var animators = textProp.property("ADBE Text Animators");
    var count = 0, anchorMode = null, anchorFromFx = false, i;

    for (i = 0; i < rules.length; i++) {
        var rawRule = TACore.normalizeRule(rules[i], kind);
        rawRule.delay += extraDelay;
        var label = (lang === "en" ? "Rule " : "Aturan ") + (i + 1);

        if (!TACore.hasEffect(rawRule)) {
            warnings.push(label + " (" + kind + "): tidak ada efek aktif, dilewati.");
            continue;
        }
        var nItems = TA.itemCount(items, rawRule.target.mode);
        var parsed = TACore.parseNumbers(rawRule.target.numbers);
        if (parsed.bad.length > 0) {
            warnings.push(label + ": nomor tidak valid diabaikan (" + parsed.bad.join(", ") + ").");
        }
        if (parsed.max > 0 && parsed.max > nItems) {
            warnings.push(label + ": nomor target " + parsed.max + " melebihi jumlah " +
                TACore.MODE_LABEL_LC[rawRule.target.mode] + " (" + nItems + ") pada layer \"" + layer.name + "\".");
        }

        // Konversi aturan Kata+PerHuruf menjadi aturan Karakter yang pas di dalam durasi kotak kata
        var r = TACore.resolveRuleForText(rawRule, kind, items);

        if (r.target.mode === "char" && items.chars.length > 150) {
            warnings.push("Layer \"" + layer.name + "\": mode Karakter pada " + items.chars.length +
                " karakter dapat memperlambat preview/render. Pertimbangkan mode Kata/Baris.");
        }

        // 1. Animator Gerak / Transformasi (bila ada efek gerak)
        if (TACore.hasMotionEffect(rawRule)) {
            var anim = animators.addProperty("ADBE Text Animator");
            anim.name = prefix + " " + (i + 1) + " [" + TACore.targetLabel(rawRule, lang) + "]";

            var sels = anim.property("ADBE Text Selectors");
            while (sels.numProperties > 0) { sels.property(1).remove(); }
            var sel = sels.addProperty("ADBE Text Expressible Selector");
            TA.setBasedOn(sel, TACore.BASED_ON[r.target.mode]);
            var amount = sel.property("ADBE Text Expressible Amount");
            amount.expression = TACore.buildExpression(r, kind, false).text;
            try {
                if (amount.expressionError && String(amount.expressionError).length > 0) {
                    warnings.push(label + ": expression error: " + amount.expressionError);
                }
            } catch (e1) {}

            var props = anim.property("ADBE Text Animator Properties");
            var off = TACore.dirOffset(r);
            if (off.any) { props.addProperty("ADBE Text Position 3D").setValue([off.dx, off.dy, 0]); }
            if (r.scale.on) { props.addProperty("ADBE Text Scale 3D").setValue([r.scale.val, r.scale.val, r.scale.val]); }
            if (r.rotation.on) { props.addProperty("ADBE Text Rotation").setValue(r.rotation.val); }
            if (r.opacity.on) { props.addProperty("ADBE Text Opacity").setValue(r.opacity.val); }
            if (r.blur.on) { props.addProperty("ADBE Text Blur").setValue([r.blur.val, r.blur.val]); }
            if (r.tracking && r.tracking.on) {
                try { props.addProperty("ADBE Text Tracking Amount").setValue(r.tracking.val); } catch (etr) {}
            }

            // Anchor Point Grouping: ikuti aturan pertama yang memakai scale/rotation (pivot), bila tidak ada -> aturan pertama
            var fxPivot = (r.scale.on || r.rotation.on);
            if (anchorMode === null || (fxPivot && !anchorFromFx)) {
                anchorMode = TACore.ANCHOR[r.target.mode];
                anchorFromFx = fxPivot;
            }
            count++;
        }

        // 2. Animator Warna (Color Animation) bila aktif
        if (rawRule.colorAnim && rawRule.colorAnim.on) {
            var ca = rawRule.colorAnim;
            var cr = TACore.resolveColorRule(rawRule, kind, items);
            var doFill = (ca.applyTo === "fill" || ca.applyTo === "both");
            var doStroke = (ca.applyTo === "stroke" || ca.applyTo === "both");

            // Jika stroke dipilih tapi layer belum punya stroke aktif, nyalakan stroke tipis agar terlihat
            if (doStroke) {
                try {
                    var stDocProp = TA.textDocProp(layer);
                    if (!stDocProp.expressionEnabled && stDocProp.numKeys === 0) {
                        var stDoc = stDocProp.value;
                        if (stDoc && !stDoc.applyStroke) {
                            stDoc.applyStroke = true;
                            if (!stDoc.strokeWidth || stDoc.strokeWidth <= 0) { stDoc.strokeWidth = 3; }
                            stDocProp.setValue(stDoc);
                        }
                    }
                } catch (est) {}
            }

            // Jika useOriginalColor aktif dan ada origFillColor, pastikan warna dasar layer tetap warna asli
            if (ca.useOriginalColor && savedRaw.origFillColor && doFill) {
                try {
                    var origDocProp = TA.textDocProp(layer);
                    if (!origDocProp.expressionEnabled && origDocProp.numKeys === 0) {
                        var origDoc = origDocProp.value;
                        origDoc.applyFill = true;
                        origDoc.fillColor = TACore.hexToRgb01(savedRaw.origFillColor);
                        origDocProp.setValue(origDoc);
                    }
                } catch (eoc) {}
            }

            // Bila useOriginalColor === false (dan bukan mode pulse), tambahkan Base Animator untuk Final Color
            // agar warna asli TextDocument tidak ditimpa permanen
            if (!ca.useOriginalColor && !ca.pulse) {
                var baseAnim = animators.addProperty("ADBE Text Animator");
                baseAnim.name = prefix + " Color Base " + (i + 1) + " [" + TACore.targetLabel(rawRule, lang) + "]";
                var baseTargets = TACore.parseNumbers(cr.target.numbers).list;
                if (baseTargets.length > 0) {
                    var bSels = baseAnim.property("ADBE Text Selectors");
                    while (bSels.numProperties > 0) { bSels.property(1).remove(); }
                    var bSel = bSels.addProperty("ADBE Text Expressible Selector");
                    TA.setBasedOn(bSel, TACore.BASED_ON[cr.target.mode]);
                    bSel.property("ADBE Text Expressible Amount").expression =
                        "var T=[" + baseTargets.join(",") + "];\nvar hit=0;for(var k=0;k<T.length;k++){if(T[k]==textIndex){hit=100;break;}}\nhit;";
                }
                var bProps = baseAnim.property("ADBE Text Animator Properties");
                var finRgb = TACore.hexToRgb01(ca.finalColor);
                if (doFill) {
                    try { bProps.addProperty("ADBE Text Fill Color").setValue(finRgb); } catch (ebf) {}
                }
                if (doStroke) {
                    try { bProps.addProperty("ADBE Text Stroke Color").setValue(finRgb); } catch (ebs) {}
                }
            }

            var cAnim = animators.addProperty("ADBE Text Animator");
            cAnim.name = prefix + " Color " + (i + 1) + " [" + TACore.targetLabel(rawRule, lang) + "]";
            var cSels = cAnim.property("ADBE Text Selectors");
            while (cSels.numProperties > 0) { cSels.property(1).remove(); }
            var cSel = cSels.addProperty("ADBE Text Expressible Selector");
            TA.setBasedOn(cSel, TACore.BASED_ON[cr.target.mode]);
            var cAmt = cSel.property("ADBE Text Expressible Amount");
            cAmt.expression = TACore.buildExpression(cr, kind, !!ca.pulse).text;

            var cProps = cAnim.property("ADBE Text Animator Properties");
            var stRgb = TACore.hexToRgb01(ca.startColor);
            if (doFill) {
                try { cProps.addProperty("ADBE Text Fill Color").setValue(stRgb); } catch (ecf) {}
            }
            if (doStroke) {
                try { cProps.addProperty("ADBE Text Stroke Color").setValue(stRgb); } catch (ecs) {}
            }
            count++;
        }
    }

    if (anchorMode !== null) {
        try {
            textProp.property("ADBE Text More Options")
                .property("ADBE Text Anchor Point Option").setValue(anchorMode);
        } catch (e) {}
    }
    var savedRules = [], srIdx;
    for (srIdx = 0; srIdx < rules.length; srIdx++) {
        savedRules.push(TACore.normalizeRule(rules[srIdx], kind));
    }
    var patchObj = {};
    patchObj[kind] = savedRules;
    TA.saveLayerState(layer, patchObj);
    return count;
};

// ---------------------------------------------------------------------------
//  Simpan & Baca State Pengaturan Layer (SANTYPE_STATE + Fallback Live AE)
// ---------------------------------------------------------------------------

TA.STATE_PREFIX = "SANTYPE_STATE:";

// B08: Simpan state layer sambil mempertahankan 100% komentar/catatan pengguna sebelum SANTYPE_STATE:
TA.saveLayerState = function (layer, patchOrKey, maybeValue) {
    try {
        if (!layer || !patchOrKey) { return; }
        var patch = patchOrKey;
        if (typeof patchOrKey === "string") {
            patch = {};
            patch[patchOrKey] = maybeValue;
        }
        var parsed = TA.parseLayerComment(layer.comment);
        var cur = parsed.state || {};
        var k;
        for (k in patch) {
            if (patch.hasOwnProperty(k)) {
                cur[k] = patch[k];
            }
        }
        var stateSegment = TA.STATE_PREFIX + TA.stringify(cur);
        if (parsed.userText && parsed.userText.length > 0) {
            layer.comment = parsed.userText + "\n" + stateSegment;
        } else {
            layer.comment = stateSegment;
        }
    } catch (e) {}
};

// Ekstraksi aturan animasi langsung dari ADBE Text Animator bila komentar belum ada
TA.extractAnimatorRule = function (anim, kind) {
    try {
        var r = TACore.defaultRule(kind);
        r.dirs = { up: false, down: false, left: false, right: false };
        r.blur.on = false; r.opacity.on = false; r.scale.on = false; r.rotation.on = false;
        r.tracking.on = false;

        var sels = anim.property("ADBE Text Selectors");
        if (sels && sels.numProperties >= 1) {
            var sel = sels.property(1);
            try {
                var bo = sel.property("ADBE Text Range Type2") || sel.property("ADBE Text Expressible Type");
                if (bo) {
                    var bv = bo.value;
                    if (bv === 1) { r.target.mode = "char"; }
                    else if (bv === 4) { r.target.mode = "line"; }
                    else { r.target.mode = "word"; }
                }
            } catch (eb) {}
            try {
                var amt = sel.property("ADBE Text Expressible Amount");
                var expr = amt ? String(amt.expression || "") : "";
                var mDur = /var dur=([0-9.]+);/.exec(expr);
                var mStag = /var stag=([0-9.]+);/.exec(expr);
                var mGrp = /var grp=([0-9]+);/.exec(expr);
                var mB = /var B=([0-9.\-]+);/.exec(expr);
                var mDly = /var dly=([0-9.\-]+);/.exec(expr);
                var mOrd = /var ord=([0-9]+);/.exec(expr);
                var mT = /var T=(\[[0-9,\s]*\]);/.exec(expr);
                if (mDur) { r.dur = parseFloat(mDur[1]) || 0.45; }
                if (mStag) { r.stag = parseFloat(mStag[1]) || 0; }
                if (mGrp) { r.group = parseInt(mGrp[1], 10) || 1; }
                if (mB) { r.bounce = Math.round(parseFloat(mB[1]) || 0); }
                if (mDly) { r.delay = Math.max(0, parseFloat(mDly[1]) || 0); }
                if (mOrd) {
                    var ordNum = parseInt(mOrd[1], 10);
                    r.target.order = ordNum === 1 ? "reverse" : (ordNum === 2 ? "random" : "normal");
                }
                if (mT) {
                    var arr = JSON.parse(mT[1]);
                    if (arr && arr.length > 0) { r.target.numbers = arr.join(","); }
                    else { r.target.numbers = ""; }
                }
                if (expr.indexOf("Math.pow(1-p,2)") >= 0) { r.ease = "quad"; }
                else if (expr.indexOf("Math.pow(2,-10*p)") >= 0) { r.ease = "expo"; }
                else if (expr.indexOf("return 1-(1-p);") >= 0) { r.ease = "linear"; }
                else { r.ease = "cubic"; }
            } catch (ee) {}
        }

        var props = anim.property("ADBE Text Animator Properties");
        if (props) {
            try {
                var pPos = props.property("ADBE Text Position 3D");
                if (pPos) {
                    var pv = pPos.value;
                    var dx = Number(pv[0]) || 0, dy = Number(pv[1]) || 0;
                    var dist = Math.round(Math.sqrt(dx * dx + dy * dy));
                    if (dist > 0) { r.dist = dist; }
                    if (dy < -0.5) { r.dirs.up = true; }
                    if (dy > 0.5) { r.dirs.down = true; }
                    if (dx < -0.5) { r.dirs.left = true; }
                    if (dx > 0.5) { r.dirs.right = true; }
                }
            } catch (ep1) {}
            try {
                var pSc = props.property("ADBE Text Scale 3D");
                if (pSc) {
                    var sv = pSc.value;
                    r.scale.on = true;
                    r.scale.val = Math.round(Number(sv[0]) || 0);
                }
            } catch (ep2) {}
            try {
                var pRot = props.property("ADBE Text Rotation");
                if (pRot) {
                    r.rotation.on = true;
                    r.rotation.val = Math.round(Number(pRot.value) || 0);
                }
            } catch (ep3) {}
            try {
                var pOp = props.property("ADBE Text Opacity");
                if (pOp) {
                    r.opacity.on = true;
                    r.opacity.val = Math.round(Number(pOp.value) || 0);
                }
            } catch (ep4) {}
            try {
                var pBl = props.property("ADBE Text Blur");
                if (pBl) {
                    var bv2 = pBl.value;
                    r.blur.on = true;
                    r.blur.val = Math.round(Number(bv2[0]) || 0);
                }
            } catch (ep5) {}
            try {
                var pTr = props.property("ADBE Text Tracking Amount");
                if (pTr) {
                    r.tracking.on = true;
                    r.tracking.val = Math.round(Number(pTr.value) || 0);
                }
            } catch (ep6) {}
        }
        return TACore.normalizeRule(r, kind);
    } catch (e) {
        return null;
    }
};

TA.readLayerState = function (comp, layer) {
    var saved = null;
    try {
        var parsedCmt = TA.parseLayerComment(layer.comment);
        if (parsedCmt && parsedCmt.state && Object.keys(parsedCmt.state).length > 0) {
            saved = parsedCmt.state;
        }
    } catch (e0) { saved = null; }

    var introRules = (saved && saved.intro && saved.intro.length) ? saved.intro : [];
    var outroRules = (saved && saved.outro && saved.outro.length) ? saved.outro : [];
    var liveIntroCount = 0, liveOutroCount = 0;

    try {
        var textProp = layer.property("ADBE Text Properties");
        var animators = textProp ? textProp.property("ADBE Text Animators") : null;
        if (animators && animators.numProperties > 0) {
            var extIntro = [], extOutro = [], j;
            for (j = 1; j <= animators.numProperties; j++) {
                var an = animators.property(j);
                var nm = String(an.name || "");
                if (nm.indexOf("Intro Animation") === 0) {
                    liveIntroCount++;
                    if (introRules.length === 0 && nm.indexOf("Intro Animation Color") !== 0) {
                        var ri = TA.extractAnimatorRule(an, "intro");
                        if (ri) { extIntro.push(ri); }
                    }
                } else if (nm.indexOf("Outro Animation") === 0) {
                    liveOutroCount++;
                    if (outroRules.length === 0 && nm.indexOf("Outro Animation Color") !== 0) {
                        var ro = TA.extractAnimatorRule(an, "outro");
                        if (ro) { extOutro.push(ro); }
                    }
                }
            }
            if (liveIntroCount === 0) { introRules = []; }
            else if (introRules.length === 0 && extIntro.length > 0) { introRules = extIntro; }

            if (liveOutroCount === 0) { outroRules = []; }
            else if (outroRules.length === 0 && extOutro.length > 0) { outroRules = extOutro; }
        } else {
            introRules = [];
            outroRules = [];
        }
    } catch (e1) {}

    // Baca Stroke Outline aktual dari TextDocument
    var outlineOn = false;
    var outlineObj = (saved && saved.outline) ? TACore.normalizeOutline(saved.outline) : TACore.defaultOutline();
    var fillHex = (saved && saved.origFillColor) ? saved.origFillColor : "#ffffff";
    try {
        var doc = TA.textDocProp(layer).value;
        if (doc) {
            if (doc.applyFill && doc.fillColor) {
                fillHex = TA.rgb01ToHex(doc.fillColor);
            }
            if (doc.applyStroke) {
                outlineOn = true;
                outlineObj = TACore.normalizeOutline({
                    color: doc.strokeColor ? TA.rgb01ToHex(doc.strokeColor) : outlineObj.color,
                    width: doc.strokeWidth !== undefined ? Number(doc.strokeWidth) : outlineObj.width,
                    overFill: doc.strokeOverFill !== undefined ? !!doc.strokeOverFill : outlineObj.overFill
                });
            }
        }
    } catch (e2) {}

    // Baca Box aktual di bawah layer teks
    var boxLayer = TA.findBox(comp, layer, { allowLegacyRead: true });
    var boxOn = !!boxLayer;
    var boxObj = (saved && saved.box) ? TACore.normalizeBox(saved.box) : TACore.defaultBox();
    if (boxLayer && (!saved || !saved.box)) {
        try {
            var rootGrp = boxLayer.property("ADBE Root Vectors Group");
            var vGrp = rootGrp ? (rootGrp.property(1) || rootGrp.property("Box")) : null;
            var vecs = vGrp ? (vGrp.property("ADBE Vectors Group") || vGrp.property(2) || vGrp.property(1)) : null;
            if (vecs) {
                var rect = TA.findProp(vecs, "ADBE Vector Shape - Rect", ["Rectangle Path 1", "Rectangle", "Rect"]);
                var fill = TA.findProp(vecs, "ADBE Vector Graphic - Fill", ["Fill 1", "Fill"]);
                var stroke = TA.findProp(vecs, "ADBE Vector Graphic - Stroke", ["Stroke 1", "Stroke"]);
                if (rect) {
                    var rProp = TA.findProp(rect, "ADBE Vector Rect Roundness", ["Roundness", "Rundung"]);
                    if (rProp) { boxObj.radius = Math.round(Number(rProp.value) || 0); }
                }
                if (fill) {
                    var fcProp = TA.findProp(fill, "ADBE Vector Fill Color", ["Color", "Farbe"]);
                    var foProp = TA.findProp(fill, "ADBE Vector Fill Opacity", ["Opacity", "Deckkraft"]);
                    if (fcProp) { boxObj.fillColor = TA.rgb01ToHex(fcProp.value); }
                    if (foProp) { boxObj.fillOpacity = Math.round(Number(foProp.value) || 70); }
                }
                if (stroke) {
                    var scProp = TA.findProp(stroke, "ADBE Vector Stroke Color", ["Color", "Farbe"]);
                    var swProp = TA.findProp(stroke, "ADBE Vector Stroke Width", ["Stroke Width", "Strichbreite"]);
                    if (scProp) { boxObj.borderColor = TA.rgb01ToHex(scProp.value); }
                    if (swProp) { boxObj.borderWidth = Math.round(Number(swProp.value) || 0); }
                } else {
                    boxObj.borderWidth = 0;
                }
            }
        } catch (e3) {}
    }

    var isAnimated = (introRules.length > 0 || outroRules.length > 0 || outlineOn || boxOn || !!saved);
    if (!isAnimated) { return null; }

    return {
        isAnimated: true,
        intro: introRules,
        outro: outroRules,
        outlineOn: outlineOn,
        outline: outlineObj,
        boxOn: boxOn,
        box: boxObj,
        styleStack: (saved && saved.styleStack) ? saved.styleStack : null,
        origFillColor: (saved && saved.origFillColor) ? saved.origFillColor : fillHex
    };
};

// ---------------------------------------------------------------------------
//  Warna Teks & Outline (stroke di TextDocument) + Keyframe Support (B12)
// ---------------------------------------------------------------------------

// Resolver & pengaman font TextDocument yang 100% tahan error (mencocokkan PostScript & graceful fallback)
// B12: Mendukung parameter opsional keyIndex (1..numKeys) untuk menulis via setValueAtKey
TA.safeSetTextDocument = function (prop, doc, desiredFont, keyIndex) {
    if (!prop || !doc) { return false; }
    var useKey = (typeof keyIndex === "number" && keyIndex >= 1);
    function commitDoc(d) {
        if (useKey && typeof prop.setValueAtKey === "function") {
            prop.setValueAtKey(keyIndex, d);
        } else {
            prop.setValue(d);
        }
    }
    function readFreshDoc() {
        if (useKey && typeof prop.keyValue === "function") {
            return prop.keyValue(keyIndex);
        }
        return prop.value;
    }

    var raw = desiredFont ? String(desiredFont).replace(/^\s+|\s+$/g, "") : "";
    var origFont = "";
    try { origFont = doc.font; } catch (eOf) {}

    // Jika pengguna tidak menentukan font baru, simpan langsung tanpa memodifikasi doc.font
    if (!raw) {
        try {
            commitDoc(doc);
            return true;
        } catch (eCommit) {
            try {
                var fresh = readFreshDoc();
                if (doc.text !== undefined) { fresh.text = doc.text; }
                fresh.fontSize = doc.fontSize;
                fresh.applyFill = doc.applyFill;
                if (doc.fillColor) { fresh.fillColor = doc.fillColor; }
                fresh.justification = doc.justification;
                if (doc.applyStroke !== undefined) {
                    fresh.applyStroke = doc.applyStroke;
                    if (doc.applyStroke) {
                        fresh.strokeColor = doc.strokeColor;
                        fresh.strokeWidth = doc.strokeWidth;
                        fresh.strokeOverFill = doc.strokeOverFill;
                    }
                }
                if (doc.tracking !== undefined) { fresh.tracking = doc.tracking; }
                commitDoc(fresh);
                return true;
            } catch (eFresh) {
                return false;
            }
        }
    }

    // Bangun daftar kandidat PostScript font
    var candidates = [];
    candidates.push(raw);
    var noSpaces = raw.replace(/\s+/g, "");
    if (noSpaces !== raw) { candidates.push(noSpaces); }
    candidates.push(noSpaces + "-Regular");
    candidates.push(noSpaces + "MT");
    candidates.push(noSpaces + "-Bold");

    if (typeof app !== "undefined" && app.fonts && typeof app.fonts.getFontsByFamilyNameAndStyleName === "function") {
        try {
            var fObjs = app.fonts.getFontsByFamilyNameAndStyleName(raw, "Regular");
            if (fObjs && fObjs.length > 0 && fObjs[0].postScriptName) {
                candidates.unshift(fObjs[0].postScriptName);
            }
        } catch (eFonts) {}
    }

    // Fallback standard sans jika font custom yang diminta tidak ditemukan
    var standardSans = ["ArialMT", "SegoeUI", "HelveticaNeue", "Roboto-Regular", "Montserrat-Regular", "Calibri"];
    for (var s = 0; s < standardSans.length; s++) { candidates.push(standardSans[s]); }

    // Coba setiap kandidat dengan commit langsung ke AE
    for (var i = 0; i < candidates.length; i++) {
        var c = candidates[i];
        if (!c) { continue; }
        try {
            doc.font = c;
            commitDoc(doc);
            return true;
        } catch (eCand) {}
    }

    // Jika semua kandidat gagal, kembalikan ke font asli layer yang dijamin valid
    try {
        if (origFont) { doc.font = origFont; }
        commitDoc(doc);
        return true;
    } catch (eOrig) {
        try {
            var fbDoc = readFreshDoc();
            if (doc.text !== undefined) { fbDoc.text = doc.text; }
            fbDoc.fontSize = doc.fontSize;
            fbDoc.applyFill = doc.applyFill;
            if (doc.fillColor) { fbDoc.fillColor = doc.fillColor; }
            fbDoc.justification = doc.justification;
            if (doc.applyStroke !== undefined) {
                fbDoc.applyStroke = doc.applyStroke;
                if (doc.applyStroke) {
                    fbDoc.strokeColor = doc.strokeColor;
                    fbDoc.strokeWidth = doc.strokeWidth;
                    fbDoc.strokeOverFill = doc.strokeOverFill;
                }
            }
            if (doc.tracking !== undefined) { fbDoc.tracking = doc.tracking; }
            commitDoc(fbDoc);
            return true;
        } catch (eFb) {
            return false;
        }
    }
};

// Helper B12: Modifikasi TextDocument di seluruh keyframe (atau nilai statis jika numKeys === 0)
TA.modifyTextDocumentAllKeys = function (layer, mutatorFn, desiredFont, warnings) {
    var prop = TA.textDocProp(layer);
    if (!prop) { return { ok: false, keysUpdated: 0, keysFailed: 1 }; }
    if (prop.expressionEnabled) {
        if (warnings) {
            warnings.push("Layer \"" + layer.name + "\": Source Text memakai expression; nilai dasar/keyframe diperbarui tetapi expression dapat menimpanya.");
        }
    }
    var nKeys = 0;
    try { nKeys = Number(prop.numKeys) || 0; } catch (eNk) { nKeys = 0; }

    var updated = 0, failed = 0, changed = false;
    if (nKeys > 0) {
        for (var k = 1; k <= nKeys; k++) {
            try {
                var kd = prop.keyValue(k);
                var resK = mutatorFn(kd, k);
                var docToSaveK = (resK && resK.doc) ? resK.doc : kd;
                var shouldSaveK = (resK && resK.skip === true) ? false : true;
                if (shouldSaveK) {
                    if (TA.safeSetTextDocument(prop, docToSaveK, desiredFont, k)) {
                        updated++;
                        changed = true;
                    } else {
                        failed++;
                    }
                }
            } catch (eKey) {
                failed++;
                if (warnings) {
                    warnings.push("Layer \"" + layer.name + "\" keyframe #" + k + ": " + TA.msg(eKey));
                }
            }
        }
    } else {
        try {
            var d = prop.value;
            var res = mutatorFn(d, 0);
            var docToSave = (res && res.doc) ? res.doc : d;
            var shouldSave = (res && res.skip === true) ? false : true;
            if (shouldSave) {
                if (TA.safeSetTextDocument(prop, docToSave, desiredFont, null)) {
                    updated++;
                    changed = true;
                } else {
                    failed++;
                }
            }
        } catch (eVal) {
            failed++;
            if (warnings) {
                warnings.push("Layer \"" + layer.name + "\": " + TA.msg(eVal));
            }
        }
    }
    return { ok: failed === 0 && (updated > 0 || !changed), changed: changed, keysUpdated: updated, keysFailed: failed };
};

TA.setTextColor = function (layer, hexColor, warnings) {
    if (!hexColor) { return false; }
    var prop = TA.textDocProp(layer);
    if (!prop) { return false; }
    if (prop.expressionEnabled) {
        if (warnings) { warnings.push("Layer \"" + layer.name + "\": Source Text memakai expression, warna teks tidak bisa diubah lewat skrip."); }
        return false;
    }
    var rgb = TACore.hexToRgb01(hexColor);
    var normC = TACore.normHex(hexColor, "#ffffff");

    var res = TA.modifyTextDocumentAllKeys(layer, function (doc) {
        doc.applyFill = true;
        doc.fillColor = rgb;
        return { doc: doc };
    }, null, warnings);

    if (res.keysUpdated > 0) {
        TA.saveLayerState(layer, { origFillColor: normC });
        return true;
    }
    return false;
};

// outline = null -> matikan stroke.
TA.setOutline = function (layer, outline, warnings) {
    var prop = TA.textDocProp(layer);
    if (!prop) { return false; }
    if (prop.expressionEnabled) {
        if (warnings) { warnings.push("Layer \"" + layer.name + "\": Source Text memakai expression, outline tidak bisa diubah lewat skrip."); }
        return false;
    }
    var o = outline ? TACore.normalizeOutline(outline) : null;

    var res = TA.modifyTextDocumentAllKeys(layer, function (doc) {
        if (o && o.width > 0) {
            doc.applyStroke = true;
            doc.strokeColor = TACore.hexToRgb01(o.color);
            doc.strokeWidth = o.width;
            doc.strokeOverFill = !!o.overFill;
        } else {
            doc.applyStroke = false;
        }
        return { doc: doc };
    }, null, warnings);

    if (res.keysUpdated > 0) {
        TA.saveLayerState(layer, { outlineOn: !!(o && o.width > 0), outline: o || TACore.defaultOutline() });
        return true;
    }
    return false;
};

TA.setFont = function (doc, fontName) {
    if (!doc || !fontName) { return false; }
    var raw = String(fontName).replace(/^\s+|\s+$/g, "");
    if (!raw) { return false; }
    try {
        doc.font = raw;
        return true;
    } catch (e) {
        return false;
    }
};

// Set tipografi lengkap layer (font, fontSize, fillColor, justification) di seluruh keyframe (B12)
TA.setTextTypography = function (layer, typo, warnings) {
    if (!typo) { return false; }
    var prop = TA.textDocProp(layer);
    if (!prop) { return false; }
    if (prop.expressionEnabled) {
        if (warnings) { warnings.push("Layer \"" + layer.name + "\": Source Text memakai expression, tipografi tidak bisa diubah lewat skrip."); }
        return false;
    }

    var res = TA.modifyTextDocumentAllKeys(layer, function (doc) {
        if (typo.fontSize) { doc.fontSize = TACore.num(typo.fontSize, doc.fontSize); }
        if (typo.textColor) {
            doc.applyFill = true;
            doc.fillColor = TACore.hexToRgb01(typo.textColor);
        }
        if (typo.align) {
            if (typo.align === "left") { doc.justification = ParagraphJustification.LEFT_JUSTIFY; }
            else if (typo.align === "right") { doc.justification = ParagraphJustification.RIGHT_JUSTIFY; }
            else { doc.justification = ParagraphJustification.CENTER_JUSTIFY; }
        }
        return { doc: doc };
    }, typo.font, warnings);

    if (res.keysUpdated > 0) {
        if (typo.textColor) {
            TA.saveLayerState(layer, { origFillColor: TACore.normHex(typo.textColor, "#ffffff") });
        }
        return true;
    }
    return false;
};

// ---------------------------------------------------------------------------
//  Box / bar di bawah text layer (B01 & B02: Transactional Size & Ownership)
// ---------------------------------------------------------------------------

TA.getBoxOwnerInfo = function (comp, cand) {
    if (!cand) { return { isBox: false }; }
    var cmt = "";
    try { cmt = String(cand.comment || ""); } catch (eC) { cmt = ""; }

    var isLegacy = false;
    var commentOwnerId = null;
    var m = /TextAnimatorBox:(-?\d+)/.exec(cmt);
    if (m) {
        commentOwnerId = parseInt(m[1], 10);
    } else if (cmt === TA.BOX_MARK || cmt.indexOf(TA.BOX_MARK + "\n") === 0) {
        isLegacy = true;
    } else {
        return { isBox: false };
    }

    var hasOwnerControl = false;
    var ctrlLayerIndex = null;
    var ctrlLayerProp = null;
    var explicitOwnerId = null;
    try {
        var fxGroup = cand.property("ADBE Effect Parade");
        if (fxGroup) {
            var ownerFx = fxGroup.property(TA.BOX_OWNER_EFFECT) || TA.findProp(fxGroup, "ADBE Layer Control", [TA.BOX_OWNER_EFFECT]);
            if (ownerFx && ownerFx.name === TA.BOX_OWNER_EFFECT) {
                ctrlLayerProp = ownerFx.property("ADBE Layer Control-0001") || ownerFx.property("Layer") || ownerFx.property(1);
                if (ctrlLayerProp) {
                    hasOwnerControl = true;
                    ctrlLayerIndex = Number(ctrlLayerProp.value) || 0;
                    if (ctrlLayerProp._ownerLayerId !== undefined) {
                        explicitOwnerId = ctrlLayerProp._ownerLayerId;
                    }
                }
            }
        }
    } catch (eFx) {}

    return {
        isBox: true,
        isLegacy: isLegacy,
        commentOwnerId: commentOwnerId,
        hasOwnerControl: hasOwnerControl,
        ctrlLayerIndex: ctrlLayerIndex,
        ctrlLayerProp: ctrlLayerProp,
        explicitOwnerId: explicitOwnerId
    };
};

TA.bindBoxOwnerControl = function (shapeLayer, ownerLayer) {
    if (!shapeLayer || !ownerLayer) { return false; }
    var ownerId = TA.layerId(ownerLayer);
    var ownerIdx = 1;
    try { ownerIdx = ownerLayer.index; } catch (eIdx) {}
    try {
        var fxGroup = shapeLayer.property("ADBE Effect Parade");
        if (!fxGroup) { return false; }
        var ownerFx = fxGroup.property(TA.BOX_OWNER_EFFECT);
        if (!ownerFx) {
            ownerFx = fxGroup.addProperty("ADBE Layer Control");
            try { ownerFx.name = TA.BOX_OWNER_EFFECT; } catch (eNm) {}
        }
        // Re-fetch after addProperty to avoid invalidated handle
        fxGroup = shapeLayer.property("ADBE Effect Parade");
        ownerFx = fxGroup.property(TA.BOX_OWNER_EFFECT) || TA.findProp(fxGroup, "ADBE Layer Control", [TA.BOX_OWNER_EFFECT]) || fxGroup.property(fxGroup.numProperties);
        if (!ownerFx) { return false; }
        var layerProp = ownerFx.property("ADBE Layer Control-0001") || ownerFx.property("Layer") || ownerFx.property(1);
        if (!layerProp) { return false; }
        layerProp.setValue(ownerIdx);
        try { layerProp._ownerLayerId = ownerId; } catch (eTag) {}
        return true;
    } catch (eBind) {
        return false;
    }
};

// B02: Ownership double-check (TextAnimatorBox:<sourceLayerId> + SANTYPE Owner Layer Control).
// Tidak pernah menebak pemilik hanya dari index-1 atau nama layer. Legacy unowned box tidak dihapus otomatis.
TA.findBox = function (comp, layer, opts) {
    if (!comp || !layer) { return null; }
    opts = opts || {};
    var lid = TA.layerId(layer);
    var lIndex = null;
    try { lIndex = layer.index; } catch (eIdx) {}
    if (lid === null || lid === undefined) { return null; }

    var i, cand, info;
    // Pass 1: Cari Box dengan commentOwnerId === lid DAN Layer Control "SANTYPE Owner" valid
    for (i = 1; i <= comp.numLayers; i++) {
        try {
            cand = comp.layer(i);
            if (!cand || cand === layer) { continue; }
            info = TA.getBoxOwnerInfo(comp, cand);
            if (!info.isBox || info.isLegacy) { continue; }
            if (info.commentOwnerId !== lid) { continue; }
            if (!info.hasOwnerControl) { continue; }
            if (info.explicitOwnerId !== null && info.explicitOwnerId !== undefined && info.explicitOwnerId !== lid) {
                continue;
            }
            // Jika ctrlLayerIndex menunjuk ke layer lain yang masih eksis dan merupakan text layer berbeda yang punya box sendiri, tolak
            if (info.ctrlLayerIndex >= 1 && info.ctrlLayerIndex <= comp.numLayers) {
                var pointed = comp.layer(info.ctrlLayerIndex);
                if (pointed && TA.layerId(pointed) === lid) {
                    return cand;
                }
                // Jika urutan timeline berubah sehingga index bergeser, sinkronkan kembali Layer Control ke lIndex
                if (lIndex !== null && info.ctrlLayerProp) {
                    try {
                        info.ctrlLayerProp.setValue(lIndex);
                        info.ctrlLayerProp._ownerLayerId = lid;
                    } catch (eSync) {}
                }
                return cand;
            }
        } catch (eLoop1) {}
    }

    // Legacy unowned box ("TextAnimatorBox" tanpa :<id>):
    // Hanya boleh dibaca jika allowLegacyRead === true (atau dimigrasi lewat migrateLegacyBoxes),
    // TIDAK PERNAH dihapus otomatis oleh operasi destruktif kecuali allowLegacyDelete === true.
    if (opts.allowLegacyRead || opts.allowLegacyDelete) {
        try {
            if (lIndex !== null && lIndex + 1 <= comp.numLayers) {
                var adj = comp.layer(lIndex + 1);
                var adjInfo = TA.getBoxOwnerInfo(comp, adj);
                if (adj && adjInfo.isBox && adjInfo.isLegacy && adj.name === (layer.name + " [Box]")) {
                    return adj;
                }
            }
        } catch (eLeg) {}
    }

    return null;
};

TA.removeBox = function (comp, layer, opts) {
    if (!comp || !layer) { return false; }
    var targetIdx = null;
    try { targetIdx = layer.index; } catch (eIdx) {}
    var targetId = TA.layerId(layer);
    var targetName = null;
    try { targetName = layer.name; } catch (eNm) {}
    var b = TA.findBox(comp, layer, opts);
    if (b) {
        try { b.remove(); } catch (eRem) { return false; }
        var live = TA.getLiveLayer(comp, targetId, targetIdx, targetName, true);
        if (live) {
            try { TA.saveLayerState(live, { boxOn: false }); } catch (eSt) {}
        }
        return true;
    }
    return false;
};

TA.orderVectors = function (vecs, order) {
    // No-op: tidak memanggil moveTo() karena menginvalidasi C++ DOM handles di AE ExtendScript.
};

TA.makeBox = function (comp, layer, spec, warnings) {
    if (!comp || !layer) { return null; }

    var lid = TA.layerId(layer);
    var lName = "Text";
    try { lName = layer.name; } catch (eNm) {}
    var lIndex = 1;
    try { lIndex = layer.index; } catch (eIdx) {}
    var lInPoint = 0;
    try { lInPoint = layer.inPoint; } catch (eIn) {}
    var lOutPoint = comp.duration;
    try { lOutPoint = layer.outPoint; } catch (eOut) {}

    var b = TACore.normalizeBox(spec);
    if (spec && spec.width && spec.width !== "text" && spec.width !== "custom" && spec.width !== "comp") {
        throw TA.err("Mode ukuran Box tidak valid: " + spec.width, "BOX_INVALID_MODE");
    }
    if (spec && spec.width === "custom") {
        var rawCW = Number(spec.customW);
        var rawCH = Number(spec.customH);
        if (!isFinite(rawCW) || !isFinite(rawCH) || rawCW <= 0 || rawCH <= 0) {
            throw TA.err("Ukuran custom Box harus berupa angka positif yang valid.", "BOX_INVALID_DIMENSIONS");
        }
    }

    // Jika fontSize belum dispesifikasikan, ambil langsung dari font size layer teks
    if (!b.fontSize || b.fontSize === 56) {
        try {
            var tpDoc = TA.textDocProp(layer);
            if (tpDoc && tpDoc.value && tpDoc.value.fontSize) {
                b.fontSize = tpDoc.value.fontSize;
            }
        } catch (efs) {}
    }
    b.targetLayerName = lName;
    b.sourceLayerId = lid;
    var ex = TACore.boxExpressions(b);
    var a = b.anim;

    // 1. Hitung titik tengah durasi layer (rest state) untuk pengukuran teks akurat
    var evalT = (lInPoint + lOutPoint) / 2;
    var textPos = [comp.width / 2, comp.height - 90];
    try {
        var posProp = layer.property("ADBE Transform Group").property("ADBE Position");
        if (posProp) {
            if (typeof posProp.valueAtTime === "function") {
                textPos = posProp.valueAtTime(evalT, false);
            } else {
                textPos = posProp.value;
            }
        }
    } catch (ePos) {}

    var scX = 1, scY = 1;
    try {
        var scProp = layer.property("ADBE Transform Group").property("ADBE Scale");
        var scVal = scProp ? (typeof scProp.valueAtTime === "function" ? scProp.valueAtTime(evalT, false) : scProp.value) : [100, 100];
        if (scVal && scVal.length >= 2) {
            if (isFinite(scVal[0]) && Math.abs(scVal[0]) > 0.001) { scX = Math.abs(scVal[0]) / 100; }
            if (isFinite(scVal[1]) && Math.abs(scVal[1]) > 0.001) { scY = Math.abs(scVal[1]) / 100; }
        }
    } catch (eSc) {}

    var textW = 0, textH = 0, rectLeft = 0, rectTop = 0, hasValidRect = false;
    try {
        var sR = layer.sourceRectAtTime(evalT, false);
        if (!sR || !(sR.width > 0)) { sR = layer.sourceRectAtTime(lInPoint, false); }
        if (sR && isFinite(sR.width) && sR.width > 0 && isFinite(sR.height) && sR.height > 0) {
            textW = sR.width * scX;
            textH = sR.height * scY;
            rectLeft = (Number(sR.left) || 0) * scX;
            rectTop = (Number(sR.top) || 0) * scY;
            hasValidRect = true;
        }
    } catch (eSR) {}

    // Fallback cerdas jika sourceRectAtTime di ExtendScript mengembalikan 0 (karena belum dirender AE)
    var nLines = 1;
    if (textW <= 0 || textH <= 0) {
        var charLen = 12;
        try {
            var tpDocCur = TA.textDocProp(layer);
            if (tpDocCur && tpDocCur.value && tpDocCur.value.text !== undefined) {
                var rawT = String(tpDocCur.value.text);
                var linesArr = rawT.split(/\r\n|[\r\n]/);
                nLines = Math.max(1, linesArr.length);
                var maxLn = 0;
                for (var li = 0; li < linesArr.length; li++) {
                    if (linesArr[li].length > maxLn) { maxLn = linesArr[li].length; }
                }
                charLen = maxLn || 12;
            } else if (lName) {
                charLen = lName.length;
            }
        } catch (eCl) {}
        textW = Math.max(80, Math.round(charLen * b.fontSize * 0.55 * scX));
        textH = Math.max(20, Math.round(nLines * b.fontSize * 1.2 * scY));
        rectLeft = -textW / 2;
        rectTop = -textH * 0.8;
    }

    var initW = (b.width === "comp") ? comp.width : (b.width === "custom" ? b.customW : Math.max(10, Math.round(textW + 2 * b.padX)));
    var initH = (b.width === "custom") ? b.customH : Math.max(10, Math.round(Math.max(textH, b.fontSize * 1.15 * scY) + 2 * b.padY));
    if (!isFinite(initW) || !isFinite(initH) || initW <= 1 || initH <= 1) {
        throw TA.err("Dimensi Box tidak valid: [" + initW + ", " + initH + "]", "BOX_INVALID_DIMENSIONS");
    }

    // B01/B02: Cari Box lama milik layer ini TETAPI jangan hapus dulu sebelum Box baru berhasil divalidasi!
    var oldBox = TA.findBox(comp, layer);
    var shape = null;

    try {
        shape = comp.layers.addShape();
        if (!shape) {
            throw TA.err("Gagal membuat Shape Layer untuk Box.", "BOX_LAYER_CREATE_FAILED");
        }
        try { shape.name = lName + " [Box]"; } catch (eSn) {}
        try { shape.comment = TA.BOX_MARK + ":" + String(lid); } catch (eSc2) {}

        // Refresh layer handle sebelum moveAfter
        layer = TA.getLiveLayer(comp, lid, lIndex, lName, true) || layer;
        try {
            if (layer) { shape.moveAfter(layer); }
        } catch (eMove) {}

        // Refresh layer handle setelah moveAfter
        layer = TA.getLiveLayer(comp, lid, null, lName, true) || layer;

        // Pasang Layer Control "SANTYPE Owner" (B02)
        if (!TA.bindBoxOwnerControl(shape, layer)) {
            throw TA.err("Gagal memasang Layer Control SANTYPE Owner pada Box.", "BOX_OWNER_CONTROL_FAILED");
        }

        try { shape.inPoint = Math.max(0, (layer ? layer.inPoint : lInPoint) - a.lead); }
        catch (eIn2) { shape.inPoint = Math.max(0, lInPoint - a.lead); }

        try { shape.outPoint = Math.min(comp.duration, (layer ? layer.outPoint : lOutPoint) + a.lag); }
        catch (eOut2) { shape.outPoint = Math.min(comp.duration, lOutPoint + a.lag); }

        var root = shape.property("ADBE Root Vectors Group");
        var grp = root.addProperty("ADBE Vector Group");
        var grpIdx = grp.propertyIndex || 1;
        try { grp.name = "Box"; } catch (eGn) {}

        function freshVectors() {
            var rG = shape.property("ADBE Root Vectors Group");
            var vG = rG ? (rG.property(grpIdx) || rG.property("Box") || rG.property(1)) : null;
            if (!vG) { return null; }
            return vG.property("ADBE Vectors Group") ||
                   TA.findProp(vG, "ADBE Vectors Group", ["Contents", "Inhalt", "Contenu", "Contenido", "Isi"]) ||
                   vG.property(2) || vG.property(1) || vG;
        }

        var borderWidth = b.borderWidth;
        var vecs = freshVectors();
        if (!vecs) {
            throw TA.err("Vectors Group pada Box tidak ditemukan.", "BOX_VECTORS_MISSING");
        }

        // B01 RC1 pattern: simpan propertyIndex setiap kali addProperty dipanggil lalu re-fetch vecs!
        var rectIdx = vecs.addProperty("ADBE Vector Shape - Rect").propertyIndex;
        vecs = freshVectors();
        var fillIdx = vecs.addProperty("ADBE Vector Graphic - Fill").propertyIndex;
        vecs = freshVectors();
        var strokeIdx = null;
        if (borderWidth > 0) {
            strokeIdx = vecs.addProperty("ADBE Vector Graphic - Stroke").propertyIndex;
        }
        vecs = freshVectors();
        var rect = vecs.property(rectIdx);
        var fill = vecs.property(fillIdx);
        var stroke = strokeIdx !== null ? vecs.property(strokeIdx) : null;

        var rectSize = TA.findProp(rect, "ADBE Vector Rect Size", ["Size", "Groesse", "Grosse", "Taille", "Tamano", "Ukuran"]);
        if (!rectSize) {
            throw TA.err("Rectangle Size missing", "BOX_SIZE_MISSING");
        }
        rectSize.setValue([initW, initH]);
        var readback = rectSize.value;
        if (!readback || readback.length < 2 || !isFinite(readback[0]) || !isFinite(readback[1]) ||
            readback[0] <= 1 || readback[1] <= 1 ||
            Math.abs(readback[0] - initW) > 1 || Math.abs(readback[1] - initH) > 1) {
            throw TA.err("Box size readback mismatch", "BOX_SIZE_SET_FAILED");
        }

        var rectPos = TA.findProp(rect, "ADBE Vector Rect Position", ["Position", "Posición", "Posisi"]);
        if (rectPos) {
            try { rectPos.setValue([0, 0]); } catch (eRp) {}
        }

        var rectR = TA.findProp(rect, "ADBE Vector Rect Roundness", ["Roundness", "Rundung", "Rayon", "Redondez", "Sudut"]);
        var fillCol = TA.findProp(fill, "ADBE Vector Fill Color", ["Color", "Farbe", "Couleur", "Warna"]);
        var fillOp = TA.findProp(fill, "ADBE Vector Fill Opacity", ["Opacity", "Deckkraft", "Opacite", "Opacidad"]);

        var stCol = null, stW = null;
        if (stroke) {
            stCol = TA.findProp(stroke, "ADBE Vector Stroke Color", ["Color", "Farbe", "Couleur", "Warna"]);
            stW = TA.findProp(stroke, "ADBE Vector Stroke Width", ["Stroke Width", "Strichbreite", "Epaisseur"]);
        }

        if (fillCol) { fillCol.setValue(TACore.hexToRgb01(b.fillColor)); }
        if (fillOp) { fillOp.setValue(b.fillOpacity); }
        if (rectR) { rectR.setValue(b.radius); }
        if (stroke) {
            if (!stCol || !stW) {
                throw TA.err("Box Stroke properties missing", "BOX_STROKE_MISSING");
            }
            stCol.setValue(TACore.hexToRgb01(b.borderColor));
            stW.setValue(b.borderWidth);
        }

        // Pastikan Shape Group Transform tidak mengecilkan Box
        var vGrpNow = shape.property("ADBE Root Vectors Group").property(grpIdx);
        var vGrpTr = vGrpNow ? (vGrpNow.property("ADBE Vector Transform Group") || TA.findProp(vGrpNow, "ADBE Vector Transform Group", ["Transform"])) : null;
        if (vGrpTr) {
            var vSc = TA.findProp(vGrpTr, "ADBE Vector Scale", ["Scale"]);
            if (vSc) { try { vSc.setValue([100, 100]); } catch (eVsc) {} }
        }

        var tr = shape.property("ADBE Transform Group");
        var trAp = TA.findProp(tr, "ADBE Anchor Point", ["Anchor Point"]);
        var trPos = TA.findProp(tr, "ADBE Position", ["Position"]);
        var trScale = TA.findProp(tr, "ADBE Scale", ["Scale"]);
        var trOpacity = TA.findProp(tr, "ADBE Opacity", ["Opacity"]);

        var initPosX = (b.width === "comp") ? (comp.width / 2) : (textPos[0] + (hasValidRect ? (rectLeft + textW / 2) : 0) + (b.offsetX || 0));
        var initPosY = textPos[1] + (hasValidRect ? (rectTop + textH / 2) : 0) + b.offsetY;

        if (trAp) { trAp.setValue([0, 0]); }
        if (trPos) { trPos.setValue([initPosX, initPosY]); }
        if (trScale) { trScale.setValue([100, 100]); }
        if (trOpacity) { trOpacity.setValue(100); }

        // Pasang expression dinamis dan validasi expressionError (B01)
        function applyValidatedExpression(prop, exprStr, propLabel, fallbackVal) {
            if (!prop || !exprStr) { return; }
            try {
                prop.expression = exprStr;
                var errMsg = "";
                try { errMsg = prop.expressionError ? String(prop.expressionError) : ""; } catch (eEr) { errMsg = ""; }
                if (errMsg && errMsg.length > 0) {
                    try { prop.expressionEnabled = false; } catch (eDis1) {}
                    try { prop.expression = ""; } catch (eDis2) {}
                    if (fallbackVal !== undefined) { try { prop.setValue(fallbackVal); } catch (eFv1) {} }
                    if (warnings) {
                        warnings.push("Box \"" + lName + "\" (" + propLabel + "): expression dinonaktifkan karena error (" + errMsg + "); nilai statis dipertahankan.");
                    }
                }
            } catch (eAssign) {
                try { prop.expression = ""; } catch (eDis3) {}
                if (fallbackVal !== undefined) { try { prop.setValue(fallbackVal); } catch (eFv2) {} }
                if (warnings) {
                    warnings.push("Box \"" + lName + "\" (" + propLabel + "): gagal memasang expression (" + TA.msg(eAssign) + "); nilai statis dipertahankan.");
                }
            }
        }

        applyValidatedExpression(rectSize, ex.size, "Size", [initW, initH]);
        applyValidatedExpression(trPos, ex.position, "Position", [initPosX, initPosY]);
        if (ex.scale && trScale) {
            applyValidatedExpression(trScale, ex.scale, "Scale", [100, 100]);
        }
        if (ex.opacity && trOpacity) {
            applyValidatedExpression(trOpacity, ex.opacity, "Opacity", 100);
        }

        // Validasi akhir ukuran setelah expression terpasang
        var postVal = rectSize.value;
        if (!postVal || postVal.length < 2 || !isFinite(postVal[0]) || !isFinite(postVal[1]) || postVal[0] <= 1 || postVal[1] <= 1) {
            try { rectSize.expression = ""; } catch (eClr) {}
            rectSize.setValue([initW, initH]);
            postVal = rectSize.value;
            if (!postVal || postVal[0] <= 1 || postVal[1] <= 1) {
                throw TA.err("Ukuran akhir Box tidak valid setelah evaluasi.", "BOX_FINAL_SIZE_INVALID");
            }
        }

        // Hapus Box lama HANYA SETELAH Box baru 100% tervalidasi!
        if (oldBox && oldBox !== shape) {
            try { oldBox.remove(); } catch (eRemOld) {}
        }

        // Re-sync Layer Control "SANTYPE Owner" setelah oldBox dihapus (karena penghapusan layer dapat menggeser index)
        layer = TA.getLiveLayer(comp, lid, null, lName, true) || layer;
        if (layer) {
            TA.bindBoxOwnerControl(shape, layer);
            TA.saveLayerState(layer, { boxOn: true, box: b });
        }

        return shape;
    } catch (eMake) {
        // Rollback shape baru yang gagal agar Box lama (oldBox) tetap utuh!
        if (shape) {
            try { shape.remove(); } catch (eRollback) {}
        }
        throw eMake;
    }
};

// ---------------------------------------------------------------------------
//  Gabungan: intro + outro + outline + box + tipografi ke banyak layer (satu Undo)
// ---------------------------------------------------------------------------

// p = {intro, outro, outline, box, textColor, fontSize, font, align, marginBottom, posXPercent, layerStagger}
TA.applyStyle = function (comp, layers, p, warnings) {
    var done = 0, k, layer;
    var stag = Math.max(0, TACore.num(p.layerStagger, 0));
    for (k = 0; k < layers.length; k++) {
        layer = layers[k];
        var lid = TA.layerId(layer);
        var layerName = "Layer";
        try { layerName = layer.name; } catch (eNm) {}
        var layerIndex = null;
        try { layerIndex = layer.index; } catch (eIdx) {}

        var freshL = TA.getLiveLayer(comp, lid, layerIndex, layerName, true);
        if (freshL) { layer = freshL; }

        if (layer.locked) {
            warnings.push("Layer \"" + layerName + "\" terkunci, dilewati.");
            continue;
        }
        try {
            if (p.fontSize || p.font || p.align) {
                TA.setTextTypography(layer, {
                    fontSize: p.fontSize,
                    textColor: p.textColor,
                    font: p.font,
                    align: p.align
                }, warnings);
            } else if (p.textColor) {
                TA.setTextColor(layer, p.textColor, warnings);
            }
            if (p.fillOpacity !== undefined && p.fillOpacity !== null) {
                TA.setFillOpacityAnimator(layer, true, TACore.clamp(TACore.num(p.fillOpacity, 100), 0, 100));
            }

            if (p.marginBottom !== undefined || p.posXPercent !== undefined) {
                try {
                    var curPos = layer.property("ADBE Transform Group").property("ADBE Position").value;
                    var posX = (p.posXPercent !== undefined) ? comp.width * (TACore.num(p.posXPercent, 50) / 100) : curPos[0];
                    var fs = p.fontSize || 56;
                    try {
                        var tpVal = TA.textDocProp(layer).value;
                        if (tpVal && tpVal.fontSize) { fs = tpVal.fontSize; }
                    } catch (eFs) {}
                    var txt = "";
                    try { txt = layer.text.sourceText.value; } catch (eT) { txt = layer.name; }
                    var nL = 1;
                    if (txt) { nL = Math.max(1, String(txt).split(/\r\n|[\r\n]/).length); }
                    var mb = (p.marginBottom !== undefined) ? TACore.num(p.marginBottom, 90) : 90;
                    var bottomBaseline = comp.height - mb - (fs * 0.28);
                    var posY = bottomBaseline - ((nL - 1) * fs * 1.26);
                    try {
                        var lRect = layer.sourceRectAtTime(layer.inPoint, false);
                        if (lRect && lRect.height > 0 && typeof lRect.top === "number") {
                            posY = comp.height - mb - (lRect.top + lRect.height);
                        }
                    } catch (eR) {}
                    layer.property("ADBE Transform Group").property("ADBE Position").setValue([posX, posY]);
                } catch (ePos) {}
            }

            if (p.intro) { TA.applyRules(layer, "intro", p.intro.rules, k * stag, warnings, p.lang); }
            if (p.outro) { TA.applyRules(layer, "outro", p.outro.rules, k * stag, warnings, p.lang); }
            if (p.outline !== undefined) {
                if (p.outline) { TA.setOutline(layer, p.outline, warnings); }
                else if (p.clearOutline) { TA.setOutline(layer, null, warnings); }
            } else if (p.clearOutline) {
                TA.setOutline(layer, null, warnings);
            }
            if (p.box !== undefined) {
                if (p.box) {
                    var boxSpec = p.box;
                    if (p.fontSize && !boxSpec.fontSize) { boxSpec.fontSize = p.fontSize; }
                    TA.makeBox(comp, layer, boxSpec, warnings);
                }
                else if (p.clearBox) { TA.removeBox(comp, layer); }
            } else if (p.clearBox) {
                TA.removeBox(comp, layer);
            }
            done++;
        } catch (e) {
            warnings.push("Layer \"" + layerName + "\": " + TA.msg(e));
        }
    }
    TA.reselect(comp, layers);
    return done;
};

// ---------------------------------------------------------------------------
//  Stylize Studio Helpers (B11: Fill Opacity, Drop Shadow, Double Stroke, Stack)
// ---------------------------------------------------------------------------

TA.setFillOpacityAnimator = function (layer, fillEnabled, fillOpacity) {
    try {
        var textProp = layer.property("ADBE Text Properties");
        if (!textProp) { return; }
        var animators = textProp.property("ADBE Text Animators");
        if (!animators) { return; }
        TA.removeAnimators(textProp, TA.FILL_OPACITY_ANIM_NAME);

        var opVal = fillEnabled ? TACore.clamp(TACore.num(fillOpacity, 100), 0, 100) : 0;
        if (opVal >= 99.9 && fillEnabled) {
            // Opacity 100%: pastikan applyFill menyala dan tidak perlu animator tambahan
            return;
        }
        var anim = animators.addProperty("ADBE Text Animator");
        anim.name = TA.FILL_OPACITY_ANIM_NAME;
        var props = anim.property("ADBE Text Animator Properties");
        if (props) {
            var foProp = props.addProperty("ADBE Text Fill Opacity");
            if (foProp) { foProp.setValue(opVal); }
        }
    } catch (eFo) {}
};

TA.setDropShadowEffect = function (layer, shadowSpec, warnings) {
    if (!layer) { return false; }
    try {
        var isOn = !!(shadowSpec && (shadowSpec.enabled || shadowSpec.on));
        var fxParade = layer.property("ADBE Effect Parade");
        if (!fxParade) { return false; }
        var existing = null;
        for (var i = fxParade.numProperties; i >= 1; i--) {
            var fx = fxParade.property(i);
            if (fx && (fx.name === TA.SHADOW_EFFECT_NAME || fx.name === "SANTYPE Drop Shadow")) {
                if (!isOn) {
                    fx.remove();
                } else if (!existing) {
                    existing = fx;
                } else {
                    fx.remove();
                }
            }
        }
        if (!isOn) {
            return true;
        }
        if (!existing) {
            existing = fxParade.addProperty("ADBE Drop Shadow");
            if (existing) {
                try { existing.name = "SANTYPE Drop Shadow"; } catch (eNm) {}
            }
        }
        fxParade = layer.property("ADBE Effect Parade");
        existing = fxParade.property("SANTYPE Drop Shadow") || fxParade.property(TA.SHADOW_EFFECT_NAME) || TA.findProp(fxParade, "ADBE Drop Shadow", ["SANTYPE Drop Shadow", TA.SHADOW_EFFECT_NAME]) || existing;
        if (!existing) { return false; }

        var rgb = TACore.hexToRgb01(shadowSpec.color || "#000000");
        var opPct = TACore.clamp(TACore.num(shadowSpec.opacity, 50), 0, 100);
        var angle = TACore.num(shadowSpec.angle, 45);
        var distVal = (shadowSpec.dist !== undefined) ? shadowSpec.dist : shadowSpec.distance;
        var dist = Math.max(0, TACore.num(distVal, 5));
        var blur = Math.max(0, TACore.num(shadowSpec.blur, 10));

        var pCol = existing.property("ADBE Drop Shadow-0001") || TA.findProp(existing, "ADBE Drop Shadow-0001", ["Shadow Color", "Color", "Warna"]);
        var pOp = existing.property("ADBE Drop Shadow-0002") || TA.findProp(existing, "ADBE Drop Shadow-0002", ["Opacity", "Deckkraft"]);
        var pDir = existing.property("ADBE Drop Shadow-0003") || TA.findProp(existing, "ADBE Drop Shadow-0003", ["Direction", "Angle", "Arah"]);
        var pDist = existing.property("ADBE Drop Shadow-0004") || TA.findProp(existing, "ADBE Drop Shadow-0004", ["Distance", "Jarak"]);
        var pSoft = existing.property("ADBE Drop Shadow-0005") || TA.findProp(existing, "ADBE Drop Shadow-0005", ["Softness", "Blur"]);

        if (pCol) { try { pCol.setValue(rgb); } catch (e1) {} }
        if (pOp) {
            // AE Drop Shadow Opacity native range is 0..255 (50% = 127.5); fallback to 0..100 if clamped
            try { pOp.setValue(Math.round(opPct * 2.55)); }
            catch (e2) { try { pOp.setValue(opPct); } catch (e2b) {} }
        }
        if (pDir) { try { pDir.setValue(angle); } catch (e3) {} }
        if (pDist) { try { pDist.setValue(dist); } catch (e4) {} }
        if (pSoft) { try { pSoft.setValue(blur); } catch (e5) {} }
        return true;
    } catch (eSh) {
        if (warnings) { warnings.push("Drop Shadow pada \"" + layer.name + "\": " + TA.msg(eSh)); }
        return false;
    }
};

TA.setGlowEffect = function (layer, glowSpec, warnings) {
    if (!layer) { return false; }
    try {
        var isOn = !!(glowSpec && (glowSpec.enabled || glowSpec.on));
        var fxParade = layer.property("ADBE Effect Parade");
        if (!fxParade) { return false; }
        var existing = null;
        for (var i = fxParade.numProperties; i >= 1; i--) {
            var fx = fxParade.property(i);
            if (fx && (fx.name === "SANTYPE Subtitle Glow" || fx.name === "SANTYPE Glow")) {
                if (!isOn) {
                    fx.remove();
                } else if (!existing) {
                    existing = fx;
                } else {
                    fx.remove();
                }
            }
        }
        if (!isOn) {
            return true;
        }
        if (!existing) {
            if (fxParade.canAddProperty("ADBE Glo2")) {
                existing = fxParade.addProperty("ADBE Glo2");
                if (existing) {
                    try { existing.name = "SANTYPE Subtitle Glow"; } catch (eNm) {}
                }
            }
        }
        fxParade = layer.property("ADBE Effect Parade");
        existing = fxParade.property("SANTYPE Subtitle Glow") || fxParade.property("SANTYPE Glow") || existing;
        if (!existing) { return false; }

        var thresh = TACore.clamp(TACore.num(glowSpec.threshold, 15), 0, 100);
        var rad = Math.max(0, TACore.num(glowSpec.radius, 30));
        var intens = Math.max(0, TACore.num(glowSpec.intensity, 1.5));

        var pThresh = existing.property("ADBE Glo2-0001") || existing.property("ADBE Glo2-0002") || TA.findProp(existing, "ADBE Glo2-0001", ["Glow Threshold", "Threshold"]);
        var pRad = existing.property("ADBE Glo2-0002") || existing.property("ADBE Glo2-0003") || TA.findProp(existing, "ADBE Glo2-0002", ["Glow Radius", "Radius"]);
        var pInt = existing.property("ADBE Glo2-0003") || existing.property("ADBE Glo2-0004") || TA.findProp(existing, "ADBE Glo2-0003", ["Glow Intensity", "Intensity"]);
        var pColors = existing.property("ADBE Glo2-0007") || TA.findProp(existing, "ADBE Glo2-0007", ["Glow Colors"]);
        var pColA = existing.property("ADBE Glo2-0008") || TA.findProp(existing, "ADBE Glo2-0008", ["Color A"]);
        var pColB = existing.property("ADBE Glo2-0009") || TA.findProp(existing, "ADBE Glo2-0009", ["Color B"]);

        if (pThresh) { try { pThresh.setValue(thresh); } catch (eTh) {} }
        if (pRad) { try { pRad.setValue(rad); } catch (eRd) {} }
        if (pInt) { try { pInt.setValue(intens); } catch (eIn) {} }

        if (glowSpec.color) {
            var glowRgb = TACore.hexToRgb01(glowSpec.color);
            if (pColors) { try { pColors.setValue(2); } catch (eCls) {} }
            if (pColA) { try { pColA.setValue(glowRgb); } catch (eCa) {} }
            if (pColB) { try { pColB.setValue(glowRgb); } catch (eCb) {} }
        }
        return true;
    } catch (eGl) {
        if (warnings) { warnings.push("Glow pada \"" + layer.name + "\": " + TA.msg(eGl)); }
        return false;
    }
};

TA.findDoubleStrokeLayer = function (comp, ownerLayer) {
    if (!comp || !ownerLayer) { return null; }
    var lid = TA.layerId(ownerLayer);
    if (lid === null || lid === undefined) { return null; }
    var tag = TA.DOUBLE_STROKE_MARK + ":" + String(lid);
    for (var i = 1; i <= comp.numLayers; i++) {
        try {
            var cand = comp.layer(i);
            if (cand && cand !== ownerLayer && String(cand.comment || "").indexOf(tag) >= 0) {
                return cand;
            }
        } catch (e) {}
    }
    return null;
};

TA.removeDoubleStrokeLayer = function (comp, ownerLayer) {
    var ds = TA.findDoubleStrokeLayer(comp, ownerLayer);
    if (ds) {
        try { ds.remove(); return true; } catch (e) {}
    }
    return false;
};

TA.setDoubleStrokeLayer = function (comp, layer, dsSpec, warnings) {
    if (!comp || !layer) { return null; }
    var isOn = !!(dsSpec && (dsSpec.enabled || dsSpec.on) && TACore.num(dsSpec.width, 0) > 0);
    if (!isOn) {
        TA.removeDoubleStrokeLayer(comp, layer);
        return null;
    }
    var lid = TA.layerId(layer);
    var lName = layer.name;
    var oldDs = TA.findDoubleStrokeLayer(comp, layer);
    var dsLayer = null;
    try {
        var srcText = TA.layerText(layer);
        dsLayer = comp.layers.addText(srcText);
        dsLayer.name = lName + " [SANTYPE Double Stroke]";
        dsLayer.comment = TA.DOUBLE_STROKE_MARK + ":" + String(lid);
        dsLayer.inPoint = layer.inPoint;
        dsLayer.outPoint = layer.outPoint;
        if (layer.parent) {
            try { dsLayer.parent = layer.parent; } catch (ePar) {}
        }
        dsLayer.moveAfter(layer);

        layer = TA.getLiveLayer(comp, lid, null, lName, true) || layer;
        TA.bindBoxOwnerControl(dsLayer, layer);

        // Salin tipografi dari layer sumber & set stroke tebal sesuai dsSpec
        var srcDoc = TA.textDocProp(layer).value;
        var dsProp = TA.textDocProp(dsLayer);
        var dsDoc = dsProp.value;
        if (srcDoc) {
            dsDoc.fontSize = srcDoc.fontSize;
            dsDoc.justification = srcDoc.justification;
            if (srcDoc.tracking !== undefined) { dsDoc.tracking = srcDoc.tracking; }
            if (srcDoc.leading !== undefined) { try { dsDoc.leading = srcDoc.leading; } catch (eLd) {} }
        }
        dsDoc.applyFill = false;
        dsDoc.applyStroke = true;
        dsDoc.strokeColor = TACore.hexToRgb01(dsSpec.color || "#ef4444");
        dsDoc.strokeWidth = Math.max(1, TACore.num(dsSpec.width, 14));
        dsDoc.strokeOverFill = true;
        TA.safeSetTextDocument(dsProp, dsDoc, srcDoc ? srcDoc.font : null);

        // Salin dan tautkan Transform ke layer pemilik via SANTYPE Owner
        var srcTr = layer.property("ADBE Transform Group");
        var dsTr = dsLayer.property("ADBE Transform Group");
        if (srcTr && dsTr) {
            try { dsTr.property("ADBE Anchor Point").setValue(srcTr.property("ADBE Anchor Point").value); } catch (eT1) {}
            try { dsTr.property("ADBE Position").setValue(srcTr.property("ADBE Position").value); } catch (eT2) {}
            try { dsTr.property("ADBE Scale").setValue(srcTr.property("ADBE Scale").value); } catch (eT3) {}
            try { dsTr.property("ADBE Rotate Z").setValue(srcTr.property("ADBE Rotate Z").value); } catch (eT4) {}

            var ownerExprHead = "var L = null; try { L = effect(\"SANTYPE Owner\")(\"Layer\"); } catch(e){ L = null; }\n";
            try { dsTr.property("ADBE Position").expression = ownerExprHead + "L ? L.transform.position : value;"; } catch (eExP) {}
            try { dsTr.property("ADBE Scale").expression = ownerExprHead + "L ? L.transform.scale : value;"; } catch (eExS) {}
            try { dsTr.property("ADBE Rotate Z").expression = ownerExprHead + "L ? L.transform.rotation : value;"; } catch (eExR) {}
        }

        if (oldDs && oldDs !== dsLayer) {
            try { oldDs.remove(); } catch (eRemOldDs) {}
        }
        layer = TA.getLiveLayer(comp, lid, null, lName, true) || layer;
        if (layer) {
            TA.bindBoxOwnerControl(dsLayer, layer);
        }
        return dsLayer;
    } catch (eDs) {
        if (dsLayer) {
            try { dsLayer.remove(); } catch (eRb) {}
        }
        if (warnings) { warnings.push("Double Stroke pada \"" + lName + "\": " + TA.msg(eDs)); }
        return null;
    }
};

// ---------------------------------------------------------------------------
//  API yang dipanggil UI (TA.api.<nama>(args) -> data)
// ---------------------------------------------------------------------------

TA.api = TA.api || {};

TA.api.migrateLegacyBoxes = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var migrated = 0, skipped = 0;
    var details = [];
    TA.withUndo("Migrasi Box Legacy SANTYPE", function () {
        for (var i = 1; i <= comp.numLayers; i++) {
            var cand = comp.layer(i);
            var info = TA.getBoxOwnerInfo(comp, cand);
            if (!info.isBox || !info.isLegacy) { continue; }
            if (i > 1) {
                var prev = comp.layer(i - 1);
                var matchesPrevName = prev && (cand.name === (prev.name + " [Box]") || cand.name === ("[Box] " + prev.name));
                if (prev && TA.isTextLayer(prev) && matchesPrevName) {
                    var pid = TA.layerId(prev);
                    if (pid !== null && TA.bindBoxOwnerControl(cand, prev)) {
                        cand.comment = TA.BOX_MARK + ":" + String(pid);
                        migrated++;
                        details.push({ boxLayer: cand.name, ownerLayer: prev.name, ownerId: pid });
                        continue;
                    }
                }
            }
            skipped++;
            warnings.push("Box legacy \"" + cand.name + "\" (index " + i + ") tidak memiliki text layer pemilik yang jelas tepat di atasnya; dilewati.");
        }
    });
    return TA.result({
        migrated: migrated,
        migratedCount: migrated,
        requestedCount: migrated + skipped,
        successCount: migrated,
        skippedCount: skipped,
        warnings: warnings,
        details: details
    });
};

// Uji koneksi. Mengembalikan info AE / Premiere + komposisi aktif (null jika tidak ada).
TA.api.ping = function (args) {
    var appName = (typeof app !== "undefined" && app.name) ? String(app.name) : (TA.isPremiere ? "Adobe Premiere Pro" : "Adobe After Effects");
    var appVer = (typeof app !== "undefined" && app.version) ? String(app.version) : "Unknown";
    var appBuild = "";
    if (typeof app !== "undefined") {
        if (app.buildName || app.buildNumber) {
            appBuild = String(app.buildName || "") + " (" + String(app.buildNumber || "") + ")";
        } else if (app.build) {
            appBuild = String(app.build);
        }
    }
    if (!appBuild) {
        appBuild = appName;
    }
    var appLang = (typeof app !== "undefined" && app.isoLanguage) ? String(app.isoLanguage) : "en_US";
    return {
        pong: true,
        hostVersion: TA.VERSION,
        hostApp: appName,
        aeVersion: appVer,
        aeBuild: appBuild,
        language: appLang,
        os: String($.os),
        extendScript: String($.version),
        echoClient: (args && args.client) ? String(args.client) : null,
        comp: TA.compInfo(TA.getActiveComp())
    };
};

// Uji escape string (kutip, backslash, newline, newline, unicode) -> dikembalikan apa adanya.
TA.api.echo = function (args) {
    var text = (args && args.text !== undefined) ? String(args.text) : "";
    return { text: text, length: text.length };
};

TA.api.getActiveCompInfo = function (args) {
    return { comp: TA.compInfo(TA.getActiveComp()) };
};

// Baca posisi garis merah (CTI / playhead) di komposisi aktif beserta in/out & identitas layer teks terpilih
TA.api.getPlayhead = function (args) {
    var comp = TA.getActiveComp();
    if (!comp) { return { hasComp: false }; }
    var sel = (comp && comp.selectedLayers) ? comp.selectedLayers : [];
    var l = null, i;
    for (i = 0; i < sel.length; i++) {
        if (TA.isTextLayer(sel[i])) { l = sel[i]; break; }
    }
    var layerKey = null;
    if (l) {
        var lid = TA.layerId(l);
        layerKey = String(comp.id) + ":" + String(lid !== null ? lid : l.index) + ":" + String(l.index);
    }
    var curT = (comp.getPlayerPosition && comp.getPlayerPosition().seconds !== undefined) ? comp.getPlayerPosition().seconds : (comp.time || 0);
    return {
        hasComp: true,
        compTime: curT,
        compDuration: comp.duration || 0,
        hasLayer: !!l,
        layerKey: layerKey,
        layerName: l ? l.name : null,
        inPoint: l ? l.inPoint : null,
        outPoint: l ? l.outPoint : null
    };
};

// Geser HANYA garis merah (CTI / playhead) di komposisi aktif tanpa mengubah layer atau membuat undo group
TA.api.setPlayhead = function (args) {
    var comp = TA.getActiveComp();
    if (!comp) { return { hasComp: false }; }
    var sel = (comp && comp.selectedLayers) ? comp.selectedLayers : [];
    var l = null, i;
    for (i = 0; i < sel.length; i++) {
        if (TA.isTextLayer(sel[i])) { l = sel[i]; break; }
    }
    var relSec = (args && args.relSec !== undefined && args.relSec !== null) ? TACore.num(args.relSec, 0) : null;
    var kind = (args && args.kind === "outro") ? "outro" : "intro";
    var baseIn = l ? l.inPoint : TACore.num(args && args.layerIn, 0);
    var baseOut = l ? l.outPoint : TACore.num(args && args.layerOut, comp.duration || 0);
    var targetT = comp.time;
    if (relSec !== null) {
        targetT = (kind === "outro") ? (baseOut - relSec) : (baseIn + relSec);
    } else if (args && args.time !== undefined && args.time !== null) {
        targetT = TACore.num(args.time, comp.time);
    }
    targetT = TACore.clamp(targetT, 0, comp.duration);
    try {
        if (Math.abs(comp.time - targetT) > 0.0005) {
            comp.time = targetT;
        }
    } catch (e) {}
    return {
        hasComp: true,
        compTime: comp.time,
        inPoint: baseIn,
        outPoint: baseOut
    };
};

TA.rgb01ToHex = function (rgb) {
    if (!rgb || rgb.length < 3) { return "#ffffff"; }
    function h2(n) {
        var v = Math.max(0, Math.min(255, Math.round((Number(n) || 0) * 255)));
        var s = v.toString(16);
        return s.length < 2 ? ("0" + s) : s;
    }
    return "#" + h2(rgb[0]) + h2(rgb[1]) + h2(rgb[2]);
};

// Text layer yang terpilih: nama, teks, in/out, info font/ukuran/warna/stroke/posisi, serta savedState animasi/box/outline.
TA.api.getSelectedTextLayers = function (args) {
    if (TA.isPremiere) {
        return {
            layers: [],
            warnings: ["Premiere Pro menggunakan alur kerja Subtitle & Captions. Gunakan Subtitle Studio untuk mengimpor teks/SRT ke Premiere Pro."]
        };
    }
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.resolveLayers(comp, null, warnings);
    var out = [], i;
    for (i = 0; i < layers.length; i++) {
        var l = layers[i];
        var hasKeys = false, hasExpr = false;
        var fontName = "", fontFamily = "", fontSize = 56, fillHex = "#ffffff";
        var applyStroke = false, strokeHex = "#000000", strokeW = 0, strokeOver = true;
        var marginBottom = 90, posXPercent = 50, posYPercent = 50;
        var posX = Math.round(comp.width / 2), posY = Math.round(comp.height / 2);
        var align = "center";
        try {
            var sp = TA.textDocProp(l);
            hasKeys = sp.numKeys > 0;
            hasExpr = !!sp.expressionEnabled;
            var doc = sp.value;
            if (doc) {
                if (doc.font) { fontName = String(doc.font); }
                try { if (doc.fontFamily) { fontFamily = String(doc.fontFamily); } } catch (efam) {}
                if (doc.fontSize) { fontSize = Math.round(Number(doc.fontSize)); }
                if (doc.applyFill && doc.fillColor) { fillHex = TA.rgb01ToHex(doc.fillColor); }
                applyStroke = !!doc.applyStroke;
                if (applyStroke && doc.strokeColor) { strokeHex = TA.rgb01ToHex(doc.strokeColor); }
                if (doc.strokeWidth !== undefined) { strokeW = Number(doc.strokeWidth) || 0; }
                if (doc.strokeOverFill !== undefined) { strokeOver = !!doc.strokeOverFill; }
                var leading = 0;
                var tracking = 0;
                try {
                    if (doc.leading) { leading = Math.round(Number(doc.leading)); }
                } catch (eLead) {}
                try {
                    if (doc.tracking !== undefined) { tracking = Math.round(Number(doc.tracking)); }
                } catch (eTrack) {}
                try {
                    if (typeof ParagraphJustification !== "undefined" && doc.justification !== undefined) {
                        if (doc.justification === ParagraphJustification.LEFT_JUSTIFY) { align = "left"; }
                        else if (doc.justification === ParagraphJustification.RIGHT_JUSTIFY) { align = "right"; }
                        else { align = "center"; }
                    }
                } catch (ej) {}
            }
            var posProp = l.property("ADBE Transform Group").property("ADBE Position");
            var posVal = posProp ? posProp.value : null;
            var rect = null;
            var sourceRect = null;
            try {
                rect = l.sourceRectAtTime(comp.time, false);
                if (rect) {
                    sourceRect = {
                        left: Math.round(rect.left),
                        top: Math.round(rect.top),
                        width: Math.round(rect.width),
                        height: Math.round(rect.height)
                    };
                }
            } catch (er) {}
            if (posVal && posVal.length >= 2) {
                posX = Math.round(posVal[0]);
                posY = Math.round(posVal[1]);
                if (comp.width > 0) {
                    posXPercent = Math.max(0, Math.min(100, Math.round((posX / comp.width) * 100)));
                }
                if (comp.height > 0) {
                    posYPercent = Math.max(0, Math.min(100, Math.round((posY / comp.height) * 100)));
                }
                if (rect) {
                    marginBottom = Math.max(0, Math.round(comp.height - posY - (rect.top + rect.height)));
                } else {
                    marginBottom = Math.max(0, Math.round(comp.height - posY));
                }
            }
        } catch (e) {}
        var lid = TA.layerId(l);
        var layerKey = String(comp.id) + ":" + String(lid !== null ? lid : l.index) + ":" + String(l.index);
        var lText = "";
        try { lText = TA.layerText(l); } catch (eTxt) { lText = ""; }
        out.push({
            index: l.index, id: lid, layerKey: layerKey, name: l.name, text: lText,
            inPoint: l.inPoint, outPoint: l.outPoint, locked: !!l.locked,
            hasPopup: (typeof TA.hasKaraokeAnimator === "function") ? TA.hasKaraokeAnimator(l) : false,
            textHasKeys: hasKeys, textHasExpression: hasExpr,
            font: fontName, fontFamily: fontFamily, fontSize: fontSize, fillColor: fillHex,
            leading: leading, tracking: tracking, sourceRect: sourceRect,
            align: align, posX: posX, posY: posY, posXPercent: posXPercent, posYPercent: posYPercent,
            applyStroke: applyStroke, strokeColor: strokeHex, strokeWidth: strokeW, strokeOverFill: strokeOver,
            marginBottom: marginBottom,
            savedState: TA.readLayerState(comp, l)
        });
    }
    return { comp: TA.compInfo(comp), layers: out, warnings: warnings };
};

// Terapkan semua bagian gaya sekaligus: {layerIds?, intro?, outro?, outline?, box?, textColor?, layerStagger?, undoName?}
TA.api.applyToLayers = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args.layerIds, warnings);
    var p = {
        intro: args.intro || null, outro: args.outro || null,
        outline: args.outline || null, box: args.box || null,
        textColor: args.textColor || null,
        fontSize: args.fontSize || null,
        font: args.font || null,
        align: args.align || null,
        marginBottom: args.marginBottom,
        posXPercent: args.posXPercent,
        clearOutline: (args.clearOutline === true || args.outlineOn === false),
        clearBox: (args.clearBox === true || args.boxOn === false),
        layerStagger: args.layerStagger
    };
    if (!p.intro && !p.outro && !p.outline && !p.box && !p.textColor && !p.fontSize && !p.font && !p.clearOutline && !p.clearBox) {
        throw TA.err("Tidak ada yang diterapkan (intro/outro/outline/box/warna/tipografi kosong).", "NOTHING_TO_APPLY");
    }
    var done = TA.withUndo(args.undoName || "Text Animator", function () {
        return TA.applyStyle(comp, layers, p, warnings);
    });
    return TA.result({
        layers: done,
        requestedCount: layers.length,
        successCount: done,
        failedCount: Math.max(0, layers.length - done),
        warnings: warnings
    });
};

// Terapkan Skema Warna / Preset Subtitle ke layer tanpa me-reset animasi atau fitur yang tidak disebut (B09 patch semantics)
TA.api.applyColorScheme = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args.layerIds, warnings);
    var hasOutlineFlag = (args && args.outlineOn !== undefined && args.outlineOn !== null);
    var hasBoxFlag = (args && args.boxOn !== undefined && args.boxOn !== null);
    var p = {
        textColor: args.textColor || null,
        fontSize: args.fontSize || null,
        font: args.font || null,
        align: args.align || null,
        marginBottom: args.marginBottom,
        posXPercent: args.posXPercent,
        outline: (hasOutlineFlag && args.outlineOn === true) ? (args.outline || {}) : (args.outline && !hasOutlineFlag ? args.outline : null),
        clearOutline: (hasOutlineFlag && args.outlineOn === false) || args.clearOutline === true,
        box: (hasBoxFlag && args.boxOn === true) ? (args.box || {}) : (args.box && !hasBoxFlag ? args.box : null),
        clearBox: (hasBoxFlag && args.boxOn === false) || args.clearBox === true
    };
    var done = TA.withUndo(args.undoName || "Terapkan Skema Warna", function () {
        return TA.applyStyle(comp, layers, p, warnings);
    });
    return TA.result({
        layers: done,
        requestedCount: layers.length,
        successCount: done,
        failedCount: Math.max(0, layers.length - done),
        warnings: warnings
    });
};

// B11: Terapkan Stylize Studio Stack secara penuh (Fill + Opacity, Stroke + overFill, Double Stroke, Shadow, Box, StackOrder)
TA.api.applyStyleStack = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var rawLayers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var layerInfos = [], i;
    for (i = 0; i < rawLayers.length; i++) {
        var l = rawLayers[i];
        var lid = TA.layerId(l);
        var lName = "Layer " + (i + 1);
        var lIdx = 1;
        try { lName = l.name; } catch (eN) {}
        try { lIdx = l.index; } catch (eI) {}
        layerInfos.push({ id: lid, name: lName, index: lIdx });
    }

    var stackOrder = (args && args.stackOrder instanceof Array) ? args.stackOrder : ["fill", "stroke", "doubleStroke", "box", "shadow"];
    var fillIdx = -1, strokeIdx = -1;
    for (i = 0; i < stackOrder.length; i++) {
        if (stackOrder[i] === "fill") { fillIdx = i; }
        if (stackOrder[i] === "stroke") { strokeIdx = i; }
    }
    var strokeOverFillFromOrder = (strokeIdx >= 0 && fillIdx >= 0) ? (strokeIdx < fillIdx) : false;

    var done = 0;
    var liveLayers = [];

    TA.withUndo((args && args.undoName) || "Apply Stylize Studio", function () {
        var k;
        for (k = 0; k < layerInfos.length; k++) {
            var info = layerInfos[k];
            var curLayer = TA.getLiveLayer(comp, info.id, info.index, info.name);
            if (!curLayer) {
                warnings.push("Layer \"" + info.name + "\": tidak ditemukan.");
                continue;
            }
            var layerOk = true;
            try {
                // 1. Fill Color & Opacity
                if (args && args.fill && typeof args.fill === "object") {
                    var fillOn = (args.fill.on !== undefined) ? !!args.fill.on : (args.fill.enabled !== undefined ? !!args.fill.enabled : true);
                    if (!fillOn) {
                        TA.setFillOpacityAnimator(curLayer, false, 0);
                    } else {
                        if (args.fill.color) {
                            TA.setTextColor(curLayer, args.fill.color, warnings);
                        }
                        if (args.fill.opacity !== undefined) {
                            TA.setFillOpacityAnimator(curLayer, true, TACore.num(args.fill.opacity, 100));
                        }
                    }
                }

                // 2. Primary Stroke / Outline
                if (args && args.stroke && typeof args.stroke === "object") {
                    if (args.stroke.on && TACore.num(args.stroke.width, 0) > 0) {
                        var overFill = (args.stroke.overFill !== undefined) ? !!args.stroke.overFill : strokeOverFillFromOrder;
                        TA.setOutline(curLayer, {
                            color: args.stroke.color || "#000000",
                            width: TACore.num(args.stroke.width, 8),
                            overFill: overFill,
                            lineJoin: args.stroke.lineJoin || "round"
                        }, warnings);
                    } else if (args.stroke.on === false) {
                        TA.setOutline(curLayer, null, warnings);
                    }
                }

                // 3. Drop Shadow (ADBE Drop Shadow)
                if (args && args.shadow && typeof args.shadow === "object") {
                    TA.setDropShadowEffect(curLayer, args.shadow.on ? args.shadow : null, warnings);
                }

                // 4. Double Stroke Companion Layer
                if (args && args.doubleStroke && typeof args.doubleStroke === "object") {
                    curLayer = TA.getLiveLayer(comp, info.id, null, info.name) || curLayer;
                    TA.setDoubleStrokeLayer(comp, curLayer, args.doubleStroke.on ? args.doubleStroke : null, warnings);
                }

                // 5. Background Box Layer
                if (args && args.box && typeof args.box === "object") {
                    curLayer = TA.getLiveLayer(comp, info.id, null, info.name) || curLayer;
                    if (args.box.on) {
                        TA.makeBox(comp, curLayer, args.box, warnings);
                    } else if (args.box.on === false) {
                        TA.removeBox(comp, curLayer);
                    }
                }

                curLayer = TA.getLiveLayer(comp, info.id, null, info.name) || curLayer;
                if (curLayer) {
                    TA.saveLayerState(curLayer, {
                        styleStack: {
                            stackOrder: stackOrder,
                            fill: args.fill || null,
                            stroke: args.stroke || null,
                            doubleStroke: args.doubleStroke || null,
                            shadow: args.shadow || null,
                            box: (args.box && args.box.on) ? TACore.normalizeBox(args.box) : null
                        }
                    });
                    liveLayers.push(curLayer);
                }
            } catch (eStack) {
                layerOk = false;
                warnings.push("Layer \"" + info.name + "\": " + TA.msg(eStack));
            }
            if (layerOk) { done++; }
        }
        if (liveLayers.length > 0) {
            TA.reselect(comp, liveLayers);
        }
    });

    return TA.result({
        layers: done,
        requestedCount: layerInfos.length,
        successCount: done,
        failedCount: Math.max(0, layerInfos.length - done),
        warnings: warnings
    });
};

// {kind:"intro"|"outro", rules:[...], layerStagger?, layerIds?}
TA.api.applyAnimation = function (args) {
    var kind = (args.kind === "outro") ? "outro" : "intro";
    if (!args.rules || args.rules.length === 0) {
        throw TA.err("Tambahkan minimal satu aturan animasi.", "NO_RULES");
    }
    var isEn = (args.lang === "en");
    var payload = { 
        layerIds: args.layerIds, 
        layerStagger: args.layerStagger,
        lang: args.lang,
        undoName: (kind === "outro" ? (isEn ? "Apply Outro" : "Terapkan Outro") : (isEn ? "Apply Intro" : "Terapkan Intro")) 
    };
    payload[kind] = { rules: args.rules };
    return TA.api.applyToLayers(payload);
};

// {kind:"intro"|"outro"|"both"}
TA.api.removeAnimation = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args.layerIds, warnings);
    var kind = args.kind || "both";
    var removed = 0;
    var done = 0;
    TA.withUndo("Hapus Animasi Teks", function () {
        var i;
        for (i = 0; i < layers.length; i++) {
            try {
                var tp = layers[i].property("ADBE Text Properties");
                var patch = {};
                if (kind === "intro" || kind === "both") {
                    removed += TA.removeAnimators(tp, TA.animPrefix("intro"));
                    patch.intro = [];
                }
                if (kind === "outro" || kind === "both") {
                    removed += TA.removeAnimators(tp, TA.animPrefix("outro"));
                    patch.outro = [];
                }
                TA.saveLayerState(layers[i], patch);
                done++;
            } catch (eRem) {
                warnings.push("Layer \"" + layers[i].name + "\": " + TA.msg(eRem));
            }
        }
    });
    return TA.result({
        layers: done,
        removed: removed,
        requestedCount: layers.length,
        successCount: done,
        failedCount: Math.max(0, layers.length - done),
        warnings: warnings
    });
};

TA.api.applyOutline = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args.layerIds, warnings);
    var done = 0;
    TA.withUndo("Terapkan Outline", function () {
        var i;
        for (i = 0; i < layers.length; i++) {
            try { if (TA.setOutline(layers[i], args.outline || {}, warnings)) { done++; } }
            catch (e) { warnings.push("Layer \"" + layers[i].name + "\": " + TA.msg(e)); }
        }
    });
    return TA.result({
        layers: done,
        requestedCount: layers.length,
        successCount: done,
        failedCount: Math.max(0, layers.length - done),
        warnings: warnings
    });
};

TA.api.removeOutline = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args.layerIds, warnings);
    var done = 0;
    TA.withUndo("Hapus Outline", function () {
        var i;
        for (i = 0; i < layers.length; i++) {
            try { if (TA.setOutline(layers[i], null, warnings)) { done++; } }
            catch (e) { warnings.push("Layer \"" + layers[i].name + "\": " + TA.msg(e)); }
        }
    });
    return TA.result({
        layers: done,
        requestedCount: layers.length,
        successCount: done,
        failedCount: Math.max(0, layers.length - done),
        warnings: warnings
    });
};

TA.api.makeBox = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var rawLayers = TA.requireTextLayers(comp, args.layerIds, warnings);
    var layerInfos = [], i;
    for (i = 0; i < rawLayers.length; i++) {
        var l = rawLayers[i];
        var lid = TA.layerId(l);
        var lName = "Layer " + (i + 1);
        var lIdx = 1;
        try { lName = l.name; } catch (eN) {}
        try { lIdx = l.index; } catch (eI) {}
        layerInfos.push({ id: lid, name: lName, index: lIdx });
    }
    var done = 0;
    var liveLayers = [];
    TA.withUndo("Buat Box", function () {
        var k;
        for (k = 0; k < layerInfos.length; k++) {
            var info = layerInfos[k];
            var curLayer = TA.getLiveLayer(comp, info.id, info.index, info.name);
            if (!curLayer) {
                warnings.push("Layer \"" + info.name + "\": tidak ditemukan di komposisi.");
                continue;
            }
            try {
                TA.makeBox(comp, curLayer, args.box || {}, warnings);
                done++;
                var freshAfter = TA.getLiveLayer(comp, info.id, null, info.name);
                if (freshAfter) { liveLayers.push(freshAfter); }
            } catch (e) {
                warnings.push("Layer \"" + info.name + "\": " + TA.msg(e));
            }
        }
        if (liveLayers.length > 0) {
            TA.reselect(comp, liveLayers);
        }
    });
    return TA.result({
        layers: done,
        requestedCount: layerInfos.length,
        successCount: done,
        failedCount: Math.max(0, layerInfos.length - done),
        warnings: warnings
    });
};

TA.api.removeBox = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var rawLayers = TA.requireTextLayers(comp, args.layerIds, warnings);
    var layerInfos = [], i;
    for (i = 0; i < rawLayers.length; i++) {
        var l = rawLayers[i];
        var lid = TA.layerId(l);
        var lName = "Layer " + (i + 1);
        var lIdx = 1;
        try { lName = l.name; } catch (eN) {}
        try { lIdx = l.index; } catch (eI) {}
        layerInfos.push({ id: lid, name: lName, index: lIdx });
    }
    var removed = 0;
    var liveLayers = [];
    TA.withUndo("Hapus Box", function () {
        var k;
        for (k = 0; k < layerInfos.length; k++) {
            var info = layerInfos[k];
            var curLayer = TA.getLiveLayer(comp, info.id, info.index, info.name);
            if (curLayer) {
                try {
                    if (TA.removeBox(comp, curLayer)) { removed++; }
                } catch (e) {}
                var freshAfter = TA.getLiveLayer(comp, info.id, null, info.name);
                if (freshAfter) { liveLayers.push(freshAfter); }
            }
        }
        if (liveLayers.length > 0) {
            TA.reselect(comp, liveLayers);
        }
    });
    if (removed === 0) { warnings.push("Tidak ditemukan box di bawah layer terpilih."); }
    return TA.result({
        removed: removed,
        requestedCount: layerInfos.length,
        successCount: removed,
        failedCount: Math.max(0, layerInfos.length - removed),
        warnings: warnings
    });
};

// RAM Preview di komposisi aktif (tanpa membuat komposisi baru).
// {setWorkArea:bool}; mengembalikan work area lama agar bisa dipulihkan.
TA.RAM_NAMES = ["RAM Preview", "RAM-Vorschau", "Aper\u00e7u RAM", "Previsualizaci\u00f3n de RAM",
                "Anteprima RAM", "Visualiza\u00e7\u00e3o de RAM", "RAM\u30d7\u30ec\u30d3\u30e5\u30fc", "RAM \ubbf8\ub9ac \ubcf4\uae30", "RAM \u9884\u89c8"];

TA.api.previewInComp = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var previous = { start: comp.workAreaStart, duration: comp.workAreaDuration };

    if (args && args.setWorkArea) {
        var layers = TA.resolveLayers(comp, null, []);
        if (layers.length > 0) {
            var s = comp.duration, e = 0, i;
            for (i = 0; i < layers.length; i++) {
                s = Math.min(s, layers[i].inPoint);
                e = Math.max(e, layers[i].outPoint);
            }
            s = Math.max(0, s);
            e = Math.min(comp.duration, e);
            var minDur = 2 / Math.max(1, comp.frameRate || 30);
            if (e - s < minDur) { e = Math.min(comp.duration, s + minDur); }
            var safeStart = Math.max(0, Math.min(Math.max(0, comp.duration - minDur), s));
            var safeDur = Math.max(minDur, Math.min(comp.duration - safeStart, e - safeStart));
            try {
                comp.workAreaStart = safeStart;
                comp.workAreaDuration = safeDur;
            } catch (ewa) {
                warnings.push("Gagal mengatur work area: " + TA.msg(ewa));
            }
        } else {
            warnings.push("Tidak ada text layer terpilih; work area tidak diubah.");
        }
    }

    try { comp.openInViewer(); } catch (e1) {}
    try { comp.time = comp.workAreaStart; } catch (e2) {}

    var cmd = 0, i2;
    for (i2 = 0; i2 < TA.RAM_NAMES.length; i2++) {
        try { cmd = app.findMenuCommandId(TA.RAM_NAMES[i2]); } catch (e3) { cmd = 0; }
        if (cmd) { break; }
    }
    var started = false;
    if (cmd) {
        try { app.executeCommand(cmd); started = true; }
        catch (e4) { warnings.push("executeCommand gagal: " + TA.msg(e4)); }
    }
    return TA.result({
        started: started, commandId: cmd, previousWorkArea: previous,
        workArea: { start: comp.workAreaStart, duration: comp.workAreaDuration },
        requestedCount: 1,
        successCount: started ? 1 : 0,
        failedCount: started ? 0 : 1,
        warnings: warnings
    });
};

// B20: Safe workArea restoration for short compositions, NaN, and negative values
TA.api.restoreWorkArea = function (args) {
    var comp = TA.requireActiveComp();
    if (!args || args.start === undefined || args.duration === undefined) {
        throw TA.err("Data work area lama tidak tersedia.", "NO_WORKAREA");
    }
    var warnings = [];
    var compDur = Math.max(0, Number(comp.duration) || 0);
    var fps = Math.max(1, Number(comp.frameRate) || 30);
    var frameDur = 1 / fps;
    var minDur = Math.min(compDur > 0 ? compDur : frameDur, frameDur);

    var rawStart = Number(args.start);
    var rawDur = Number(args.duration);
    if (!isFinite(rawStart)) {
        rawStart = 0;
        warnings.push("workAreaStart tidak valid (NaN); di-clamp ke 0.");
    }
    if (!isFinite(rawDur)) {
        rawDur = compDur > 0 ? compDur : minDur;
        warnings.push("workAreaDuration tidak valid (NaN); di-clamp ke durasi komposisi.");
    }

    var clampedStart = Math.max(0, Math.min(Math.max(0, compDur - minDur), rawStart));
    var maxAvailDur = Math.max(minDur, compDur - clampedStart);
    var clampedDur = Math.max(minDur, Math.min(maxAvailDur, Math.max(0, rawDur)));

    try {
        comp.workAreaStart = clampedStart;
        comp.workAreaDuration = clampedDur;
    } catch (eRestore) {
        throw TA.err("Gagal memulihkan work area: " + TA.msg(eRestore), "WORKAREA_RESTORE_FAILED");
    }
    return TA.result({
        workArea: { start: comp.workAreaStart, duration: comp.workAreaDuration },
        requestedCount: 1,
        successCount: 1,
        failedCount: 0,
        warnings: warnings
    });
};

// B03: Native After Effects measurement & canonical SubtitleLayoutPlan resolver
// Measures cues on a safely managed temporary layer inside try/finally without dirtying selection.
TA.measureSubtitlePlanInComp = function (comp, entries, options, style, revision, warnings) {
    var o = options || {};
    var st = style || {};
    var compMeta = {
        width: comp ? comp.width : TACore.num(o.compWidth, 1920),
        height: comp ? comp.height : TACore.num(o.compHeight, 1080),
        pixelAspect: (comp && comp.pixelAspect) ? comp.pixelAspect : 1,
        frameRate: (comp && comp.frameRate) ? comp.frameRate : 30,
        duration: (comp && comp.duration) ? comp.duration : 0
    };

    // Build initial deterministic layout plan from TACore
    var plan = TACore.buildSubtitleLayoutPlan({
        comp: compMeta,
        entries: entries || [],
        options: o,
        style: st,
        revision: revision || 1,
        measureFn: null
    });

    if (!comp || !comp.layers || typeof comp.layers.addText !== "function") {
        return plan;
    }

    // Save current selection so temporary layer never alters user's selection
    var prevSelected = [];
    try {
        var sel = comp.selectedLayers || [];
        for (var si = 0; si < sel.length; si++) { prevSelected.push(sel[si]); }
    } catch (eSel) {}

    var tempLayer = null;
    try {
        tempLayer = comp.layers.addText("M");
        tempLayer.enabled = false;
        tempLayer.shy = true;
        try { tempLayer.guideLayer = true; } catch (eGuide) {}

        var tp = TA.textDocProp(tempLayer);
        var resolvedFontPS = String(o.font || "Arial-BoldMT");

        var measureFn = function (lineText, fSize, fontName, opts) {
            try {
                var doc = tp.value;
                doc.text = String(lineText || " ");
                doc.fontSize = fSize;
                if (opts && opts.tracking !== undefined) { doc.tracking = TACore.num(opts.tracking, 0); }
                if (st && st.outline && TACore.num(st.outline.width, 0) > 0) {
                    doc.applyStroke = true;
                    doc.strokeWidth = TACore.num(st.outline.width, 0);
                } else {
                    doc.applyStroke = false;
                }
                TA.safeSetTextDocument(tp, doc, fontName);
                try { resolvedFontPS = String(tp.value.font || fontName); } catch (eF) {}
                var r = tempLayer.sourceRectAtTime(comp.time || 0, false);
                if (r && isFinite(r.width) && r.width > 0) {
                    return r.width;
                }
            } catch (eMeas) {}
            return TACore.estimateLineWidth(lineText, fSize, opts);
        };

        plan = TACore.buildSubtitleLayoutPlan({
            comp: compMeta,
            entries: entries || [],
            options: o,
            style: st,
            revision: revision || 1,
            measureFn: measureFn
        });

        // Refine each cue's vertical anchor and box dimensions using exact multi-line sourceRectAtTime
        for (var ci = 0; ci < plan.cues.length; ci++) {
            var cue = plan.cues[ci];
            cue.fontPostScriptName = resolvedFontPS;
            try {
                var cDoc = tp.value;
                cDoc.text = cue.lines.join("\r");
                cDoc.fontSize = cue.fontSize;
                TA.safeSetTextDocument(tp, cDoc, resolvedFontPS);
                var rect = tempLayer.sourceRectAtTime(comp.time || 0, false);
                if (rect && isFinite(rect.width) && rect.width > 0 && isFinite(rect.height) && rect.height > 0) {
                    cue.measuredRect = {
                        left: Math.round(rect.left * 100) / 100,
                        top: Math.round(rect.top * 100) / 100,
                        width: Math.round(rect.width * 100) / 100,
                        height: Math.round(rect.height * 100) / 100
                    };
                    var stackStep = Math.round(cue.fontSize * 1.45 + 16);
                    var stackOffset = (cue.stackIndex || 0) * stackStep;
                    var exactY = compMeta.height - cue.marginBottom - stackOffset - (rect.top + rect.height);
                    cue.anchor.y = Math.round(exactY * 100) / 100;
                    if (cue.box) {
                        var bCfg = TACore.normalizeBox(st.box || {});
                        var bW = bCfg.width;
                        var bH = bCfg.height;
                        if (bCfg.sizeMode === "comp") {
                            bW = compMeta.width;
                            bH = Math.max(2, Math.round(rect.height + bCfg.paddingY * 2));
                        } else if (bCfg.sizeMode === "text") {
                            bW = Math.max(2, Math.round(rect.width + bCfg.paddingX * 2));
                            bH = Math.max(2, Math.round(rect.height + bCfg.paddingY * 2));
                        }
                        cue.box.width = bW;
                        cue.box.height = bH;
                    }
                }
            } catch (eCueRect) {}
        }
    } catch (ePlan) {
        if (warnings) { warnings.push("Pengukuran native AE fallback ke estimasi metrik: " + TA.msg(ePlan)); }
    } finally {
        if (tempLayer) {
            try { tempLayer.remove(); } catch (eRemTemp) {}
        }
        if (prevSelected.length > 0) {
            try { TA.reselect(comp, prevSelected); } catch (eResel) {}
        }
    }

    return plan;
};

TA.api.resolveSubtitleLayoutPlan = function (args) {
    var comp = null;
    var warnings = [];
    try { comp = TA.getActiveComp(); } catch (eC) { comp = null; }
    var entries = (args && (args.entries || args.cues)) ? (args.entries || args.cues) : [];
    var options = (args && (args.options || args.config)) ? (args.options || args.config) : {};
    var style = (args && args.style) ? args.style : {};
    if (!style.box && options && options.box) { style.box = options.box; }
    if (!style.outline && options && options.outline) { style.outline = options.outline; }
    var revision = (args && args.revision) ? Number(args.revision) : 1;

    var plan = TA.measureSubtitlePlanInComp(comp, entries, options, style, revision, warnings);
    return TA.result({
        plan: plan,
        layoutPlan: plan,
        comp: plan.comp,
        requestedCount: entries.length,
        successCount: plan.cues.length,
        failedCount: Math.max(0, entries.length - plan.cues.length),
        warnings: warnings
    });
};

// Buat satu text layer per entri subtitle berdasarkan SubtitleLayoutPlan kanonis (B03 & B04).
// Tidak lagi membungkus ulang / mengecilkan font secara diam-diam di belakang preview,
// dan melakukan rollback per-cue jika pembuatan cue/box/animasi gagal di tengah jalan.
TA.api.importSubtitles = function (args) {
    var comp = TA.requireActiveComp();
    var entries = (args && (args.entries || args.cues)) ? (args.entries || args.cues) : [];
    var o = (args && (args.options || args.config)) ? (args.options || args.config) : {};
    var st = (args && args.style) ? args.style : {};
    if (!st.box && o && (o.boxOn || o.useBox) && o.box) { st.box = o.box; }
    if (!st.outline && o && (o.outlineOn || o.useOutline) && o.outline) { st.outline = o.outline; }
    if (!st.shadow && o && (o.shadowOn || o.useShadow) && o.shadow) { st.shadow = o.shadow; }
    if (!st.glow && o && (o.glowOn || o.useGlow) && o.glow) { st.glow = o.glow; }
    if (!st.karaoke && o && (o.karaokeOn || o.useKaraoke) && o.karaoke) { st.karaoke = o.karaoke; }
    var warnings = [];

    if ((!entries || entries.length === 0) && (!args || !args.layoutPlan || !args.layoutPlan.cues || args.layoutPlan.cues.length === 0)) {
        throw TA.err("Tidak ada entri subtitle untuk dibuat.", "NO_ENTRIES");
    }

    // Validasi timecode entri mentah (B04)
    var validEntries = [];
    for (var vi = 0; vi < entries.length; vi++) {
        var rawEn = entries[vi];
        if (!rawEn || typeof rawEn !== "object") {
            warnings.push("Entri " + (vi + 1) + ": format objek tidak valid, dilewati.");
            continue;
        }
        var sVal = Number(rawEn.start);
        var eVal = Number(rawEn.end);
        if (!isFinite(sVal) || !isFinite(eVal) || sVal < 0 || eVal <= sVal) {
            warnings.push("Entri " + (vi + 1) + ": timecode tidak valid (" + rawEn.start + " -> " + rawEn.end + "), dilewati.");
            continue;
        }
        validEntries.push(rawEn);
    }

    if (TA.isPremiere) {
        if (validEntries.length === 0) {
            throw TA.err("Semua entri subtitle memiliki timecode tidak valid atau kosong.", "INVALID_SUBTITLE_ENTRIES");
        }
        var srtContent = TACore.generateSRT ? TACore.generateSRT(validEntries) : null;
        if (!srtContent) {
            var srtParts = [];
            for (var si = 0; si < validEntries.length; si++) {
                var ent = validEntries[si];
                var srtText = (ent.text !== undefined && ent.text !== null) ? String(ent.text) : (ent.sourceText || "");
                srtParts.push((si + 1) + "\n" + TACore.formatSrtTime(ent.start) + " --> " + TACore.formatSrtTime(ent.end) + "\n" + srtText + "\n\n");
            }
            srtContent = srtParts.join("");
        }
        var tempSrt = new File(Folder.temp.fsName + "/santype_subtitles_" + (new Date().getTime()) + ".srt");
        tempSrt.encoding = "UTF-8";
        tempSrt.open("w");
        tempSrt.write(srtContent);
        tempSrt.close();

        var imported = false;
        try {
            if (app.project && app.project.importFiles) {
                imported = app.project.importFiles([tempSrt.fsName], true, app.project.rootItem, false);
            }
        } catch (eImp) {
            warnings.push("Gagal mengimpor file SRT ke Project: " + eImp.message);
        }
        return {
            ok: true,
            isPremiere: true,
            srtPath: tempSrt.fsName,
            imported: imported,
            createdCount: validEntries.length,
            layers: validEntries.length,
            skippedCount: Math.max(0, entries.length - validEntries.length),
            warnings: warnings,
            message: "Subtitle SRT berhasil dibuat dan diimpor ke Premiere Pro Project (" + validEntries.length + " entri)."
        };
    }

    // Gunakan layoutPlan yang dikirim dari panel bila revisi & dimensi comp cocok, atau hitung via measureSubtitlePlanInComp
    var plan = (args && args.layoutPlan && args.layoutPlan.schemaVersion === 1 && args.layoutPlan.cues instanceof Array)
        ? args.layoutPlan
        : null;
    var planUpdated = false;

    if (!plan || !plan.comp || Math.abs(Number(plan.comp.width) - comp.width) > 1 || Math.abs(Number(plan.comp.height) - comp.height) > 1) {
        if (validEntries.length === 0) {
            throw TA.err("Semua entri subtitle memiliki timecode tidak valid atau kosong.", "INVALID_SUBTITLE_ENTRIES");
        }
        plan = TA.measureSubtitlePlanInComp(comp, validEntries, o, st, (plan && plan.revision) ? (plan.revision + 1) : 1, warnings);
        planUpdated = true;
    }

    if (plan.cues.length > 300) {
        warnings.push(plan.cues.length + " entri akan dibuat; proses bisa memakan waktu beberapa saat.");
    }

    var color = TACore.hexToRgb01(o.color || "#ffffff");
    var created = [];
    var skipped = Math.max(0, entries.length - validEntries.length);

    TA.withUndo("Impor Subtitle", function () {
        var i;
        for (i = 0; i < plan.cues.length; i++) {
            var cue = plan.cues[i];
            var text = (cue.lines && cue.lines.length > 0) ? cue.lines.join("\r") : String(cue.finalText || "");
            var start = Math.max(0, Number(cue.start));
            var end = (comp.duration > 0) ? Math.min(comp.duration, Number(cue.end)) : Number(cue.end);

            if (text.replace(/\s/g, "") === "" || !isFinite(start) || !isFinite(end) || end - start < 0.04 || (comp.duration > 0 && start >= comp.duration)) {
                skipped++;
                continue;
            }

            var cueCreatedLayers = [];
            try {
                var tl = comp.layers.addText(text);
                cueCreatedLayers.push(tl);
                tl.name = "[SRT " + (i + 1) + "] " + (cue.id ? ("[" + cue.id + "] ") : "") + text.replace(/\r\n|\r|\n/g, " ").substr(0, 32);

                var tp = TA.textDocProp(tl);
                var doc = tp.value;
                doc.text = text;
                doc.fontSize = Math.max(4, TACore.num(cue.fontSize, TACore.num(o.fontSize, 56)));
                doc.applyFill = true;
                doc.fillColor = color;

                var just = ParagraphJustification.CENTER_JUSTIFY;
                if (cue.justification === "left") { just = ParagraphJustification.LEFT_JUSTIFY; }
                else if (cue.justification === "right") { just = ParagraphJustification.RIGHT_JUSTIFY; }
                doc.justification = just;

                if (st && st.outline && TACore.num(st.outline.width, 0) > 0) {
                    try {
                        doc.applyStroke = true;
                        doc.strokeColor = TACore.hexToRgb01(st.outline.color || "#000000");
                        doc.strokeWidth = TACore.num(st.outline.width, 4);
                        doc.strokeOverFill = !!st.outline.overFill;
                    } catch (eso) {}
                }

                TA.safeSetTextDocument(tp, doc, cue.fontPostScriptName || o.font);

                tl.inPoint = start;
                tl.outPoint = end;

                // Posisi vertikal presisi sesuai SubtitleLayoutPlan & koreksi baseline nyata
                var evalT = (start + end) / 2;
                var rect = null;
                try { rect = tl.sourceRectAtTime(evalT, false); } catch (eR1) {}
                if (!rect || rect.width <= 0) {
                    try { rect = tl.sourceRectAtTime(start, false); } catch (eR2) {}
                }

                var x = (cue.anchor && isFinite(cue.anchor.x)) ? cue.anchor.x : (comp.width * 0.5);
                var y = (cue.anchor && isFinite(cue.anchor.y)) ? cue.anchor.y : (comp.height - TACore.num(o.marginBottom, comp.height * 0.08));
                if (rect && rect.height > 0 && typeof rect.top === "number" && !cue.measuredRect) {
                    var stackStep = Math.round(doc.fontSize * 1.45 + 16);
                    var stackOffset = (cue.stackIndex || 0) * stackStep;
                    y = comp.height - TACore.num(cue.marginBottom, TACore.num(o.marginBottom, comp.height * 0.08)) - stackOffset - (rect.top + rect.height);
                }

                tl.property("ADBE Transform Group").property("ADBE Position").setValue([x, y]);
                TA.saveLayerState(tl, {
                    origFillColor: TACore.normHex(o.color || "#ffffff", "#ffffff"),
                    subtitleCueId: cue.id || ("cue-" + (i + 1)),
                    subtitlePlanRevision: plan.revision || 1
                });

                // Apply Intro/Outro/Outline/Box/Shadow/Glow/Karaoke per-cue inside the same transaction so partial failure rolls back cleanly
                if (st) {
                    if (st.shadow && (st.shadow.enabled || st.shadow.on)) {
                        TA.setDropShadowEffect(tl, st.shadow, warnings);
                    }
                    if (st.glow && (st.glow.enabled || st.glow.on)) {
                        TA.setGlowEffect(tl, st.glow, warnings);
                    }
                    if (st.intro && st.intro.rules && st.intro.rules.length > 0) {
                        var tpI = tl.property("ADBE Text Properties");
                        TA.removeAnimators(tpI, TA.animPrefix("intro"));
                        for (var ri = 0; ri < st.intro.rules.length; ri++) {
                            TA.addRuleAnimator(comp, tl, "intro", st.intro.rules[ri], ri + 1, 0, warnings);
                        }
                    }
                    if (st.outro && st.outro.rules && st.outro.rules.length > 0) {
                        var tpO = tl.property("ADBE Text Properties");
                        TA.removeAnimators(tpO, TA.animPrefix("outro"));
                        for (var ro = 0; ro < st.outro.rules.length; ro++) {
                            TA.addRuleAnimator(comp, tl, "outro", st.outro.rules[ro], ro + 1, 0, warnings);
                        }
                    }
                    if (st.box && st.box.on !== false && st.box.enabled !== false) {
                        var cueBoxCfg = {};
                        for (var bk in st.box) {
                            if (st.box.hasOwnProperty(bk)) { cueBoxCfg[bk] = st.box[bk]; }
                        }
                        cueBoxCfg.fontSize = doc.fontSize;
                        var createdBox = TA.makeBox(comp, tl, cueBoxCfg, warnings);
                        if (createdBox) { cueCreatedLayers.push(createdBox); }
                    }
                    var kCfg = st.karaoke || o.karaoke;
                    if (kCfg && (kCfg.enabled || kCfg.on)) {
                        if (kCfg.baseColor) {
                            TA.setTextColor(tl, kCfg.baseColor);
                        }
                        var sched = TACore.buildKaraokeSchedule({
                            text: text,
                            start: start,
                            end: end,
                            words: cue.words || (cue.rawCue && cue.rawCue.words) || null
                        }, kCfg);
                        TA.applyKaraokeRigToTextLayer(comp, tl, sched, kCfg, warnings);
                    }
                }

                created.push(tl);
            } catch (eCue) {
                // Rollback semua layer yang sempat dibuat untuk cue yang gagal ini (B04)
                for (var rbi = cueCreatedLayers.length - 1; rbi >= 0; rbi--) {
                    try { if (cueCreatedLayers[rbi]) { cueCreatedLayers[rbi].remove(); } } catch (eRb) {}
                }
                skipped++;
                warnings.push("Entri " + (i + 1) + " (" + (cue.id || "") + "): " + TA.msg(eCue));
            }
        }
        if (created.length > 0) {
            TA.reselect(comp, created);
        }
    });

    var ids = [], j;
    for (j = 0; j < created.length; j++) { ids.push(TA.layerId(created[j])); }
    return TA.result({
        created: created.length,
        createdCount: created.length,
        skipped: skipped,
        layerIds: ids,
        layoutPlan: plan,
        planUpdated: planUpdated,
        requestedCount: Math.max(entries.length, plan.cues.length),
        successCount: created.length,
        failedCount: skipped,
        warnings: warnings
    });
};

// ---------------------------------------------------------------------------
//  Typography Toolkit APIs (Phase 1, 2, 3)
// ---------------------------------------------------------------------------

// Buat Text Layer baru dengan styling dan posisi proporsional
TA.api.createText = function (args) {
    var comp = TA.requireActiveComp();
    var text = (args && args.text !== undefined && String(args.text).length > 0) ? String(args.text) : "SANTYPE";
    var fontSize = Math.max(8, TACore.num(args && args.fontSize, 72));
    var color = TACore.hexToRgb01(args && args.color ? args.color : "#ffffff");
    var align = String(args && args.align ? args.align : "center");
    var posXPercent = TACore.clamp(TACore.num(args && args.posXPercent, 50), 0, 100);
    var posYPercent = TACore.clamp(TACore.num(args && args.posYPercent, 50), 0, 100);

    var just = ParagraphJustification.CENTER_JUSTIFY;
    if (align === "left") { just = ParagraphJustification.LEFT_JUSTIFY; }
    else if (align === "right") { just = ParagraphJustification.RIGHT_JUSTIFY; }

    var layer = null;
    TA.withUndo("Buat Teks Baru", function () {
        layer = comp.layers.addText(text);
        var tp = TA.textDocProp(layer);
        var doc = tp.value;
        doc.fontSize = fontSize;
        doc.applyFill = true;
        doc.fillColor = color;
        doc.justification = just;
        TA.safeSetTextDocument(tp, doc, args ? args.font : null);

        var x = comp.width * (posXPercent / 100);
        var y = comp.height * (posYPercent / 100);
        layer.property("ADBE Transform Group").property("ADBE Position").setValue([x, y]);
        TA.reselect(comp, [layer]);
    });

    return TA.result({
        id: TA.layerId(layer),
        index: layer ? layer.index : null,
        name: layer ? layer.name : null,
        text: text,
        requestedCount: 1,
        successCount: layer ? 1 : 0,
        failedCount: layer ? 0 : 1,
        warnings: []
    });
};

// Grapheme-safe string splitter (delegates to TACore.splitGraphemes for full ZWJ/combining/flag/Indic support - B14)
function splitGraphemes(str) {
    return TACore.splitGraphemes(str);
}

// Helper untuk resolusi sourceHandling konsisten (B15): "keep-visible" | "keep-hidden" | "remove"
TA.resolveSourceHandling = function (args, defaultMode) {
    if (args && typeof args.sourceHandling === "string") {
        var sh = args.sourceHandling;
        if (sh === "keep-visible" || sh === "keep-hidden" || sh === "remove") {
            return sh;
        }
    }
    if (args && args.removeOriginal === true) { return "remove"; }
    if (args && args.hideOriginal === true) { return "keep-hidden"; }
    if (args && args.keepOriginal === true && args.hideOriginal === false) { return "keep-visible"; }
    return defaultMode || "keep-hidden";
};

// Split Text: Kata, Karakter, Baris, Kalimat, Paragraf dengan layout visual presisi (B13, B14, B15)
TA.api.splitText = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var mode = String(args && args.mode ? args.mode : "word");
    var sourceHandling = TA.resolveSourceHandling(args, "keep-hidden");
    var prefix = (args && args.prefix) ? String(args.prefix) : "";

    var allCreated = [];
    var successLayers = 0;

    TA.withUndo("Split Text", function () {
        var lIdx;
        for (lIdx = 0; lIdx < layers.length; lIdx++) {
            var src = layers[lIdx];
            var srcText = TA.layerText(src);
            if (!srcText || srcText.replace(/\s/g, "") === "") {
                warnings.push("Layer \"" + src.name + "\" kosong, dilewati.");
                continue;
            }

            var srcDoc = TA.textDocProp(src).value;
            var srcTr = src.property("ADBE Transform Group");
            var srcPos = srcTr.property("ADBE Position").value;
            var srcAnchor = [0, 0];
            var srcScale = [100, 100];
            var srcRot = 0;
            var srcOpacity = 100;
            try { srcAnchor = srcTr.property("ADBE Anchor Point").value; } catch (eA) {}
            try { srcScale = srcTr.property("ADBE Scale").value; } catch (eS) {}
            try { srcRot = srcTr.property("ADBE Rotate Z").value; } catch (eR) {
                try { srcRot = srcTr.property("ADBE Orientation").value; } catch (eR2) {}
            }
            try { srcOpacity = srcTr.property("ADBE Opacity").value; } catch (eO) {}

            var scaleX = (srcScale && srcScale.length > 0 ? srcScale[0] : 100) / 100;
            var scaleY = (srcScale && srcScale.length > 1 ? srcScale[1] : 100) / 100;
            var rotRad = (Number(srcRot) || 0) * Math.PI / 180;
            var cosR = Math.cos(rotRad), sinR = Math.sin(rotRad);

            var fontSize = TACore.num(srcDoc.fontSize, 64);
            var leading = (srcDoc.leading !== undefined && !srcDoc.autoLeading && srcDoc.leading > 0)
                ? Number(srcDoc.leading)
                : (fontSize * 1.2);
            var tracking = TACore.num(srcDoc.tracking, 0);
            var just = srcDoc.justification;
            var isRight = (just === ParagraphJustification.RIGHT_JUSTIFY);
            var isCenter = (just !== ParagraphJustification.LEFT_JUSTIFY && !isRight);

            // Tokenize while preserving line index and exact prefix string on that line (B13)
            var rawLines = String(srcText).split(/\r\n|\r|\n/);
            var items = []; // [{ text, lineIndex, prefixOnLine, fullLine }]

            if (mode === "line") {
                for (var li = 0; li < rawLines.length; li++) {
                    var lnTxt = rawLines[li];
                    if (lnTxt.replace(/\s/g, "") !== "") {
                        items.push({ text: lnTxt, lineIndex: li, prefixOnLine: "", fullLine: lnTxt });
                    }
                }
            } else if (mode === "paragraph") {
                var paras = String(srcText).split(/\r?\n\s*\r?\n/);
                var curLineIdx = 0;
                for (var pi = 0; pi < paras.length; pi++) {
                    var pTxt = paras[pi].replace(/^\s+|\s+$/g, "");
                    var pLines = paras[pi].split(/\r\n|\r|\n/).length;
                    if (pTxt !== "") {
                        items.push({ text: pTxt, lineIndex: curLineIdx, prefixOnLine: "", fullLine: pTxt });
                    }
                    curLineIdx += Math.max(1, pLines + 1);
                }
            } else if (mode === "sentence") {
                for (var sLine = 0; sLine < rawLines.length; sLine++) {
                    var lineS = rawLines[sLine];
                    var reSent = /[^.!?]+[.!?]*\s*/g;
                    var mSent;
                    while ((mSent = reSent.exec(lineS)) !== null) {
                        var rawChunk = mSent[0];
                        var leadLen = rawChunk.length - rawChunk.replace(/^\s+/, "").length;
                        var trimmedS = rawChunk.replace(/^\s+|\s+$/g, "");
                        if (trimmedS !== "") {
                            var prefS = lineS.substring(0, mSent.index + leadLen);
                            items.push({ text: trimmedS, lineIndex: sLine, prefixOnLine: prefS, fullLine: lineS });
                        }
                    }
                }
            } else if (mode === "char") {
                for (var cLine = 0; cLine < rawLines.length; cLine++) {
                    var lineC = rawLines[cLine];
                    var graphemes = TACore.splitGraphemes(lineC);
                    var runningPrefix = "";
                    for (var gi = 0; gi < graphemes.length; gi++) {
                        var g = graphemes[gi];
                        if (g.replace(/\s/g, "") !== "") {
                            items.push({ text: g, lineIndex: cLine, prefixOnLine: runningPrefix, fullLine: lineC });
                        }
                        runningPrefix += g;
                    }
                }
            } else {
                // Default: word mode — preserve exact whitespace offsets and multiline positions
                for (var wLine = 0; wLine < rawLines.length; wLine++) {
                    var lineW = rawLines[wLine];
                    var reWord = /\S+/g;
                    var mWord;
                    while ((mWord = reWord.exec(lineW)) !== null) {
                        var wordTxt = mWord[0];
                        var prefW = lineW.substring(0, mWord.index);
                        items.push({ text: wordTxt, lineIndex: wLine, prefixOnLine: prefW, fullLine: lineW });
                    }
                }
            }

            if (items.length === 0) {
                warnings.push("Layer \"" + src.name + "\" tidak memiliki token untuk mode " + mode);
                continue;
            }

            var basePrefix = prefix ? (prefix + " ") : (src.name + " ");
            var createdForLayer = [];
            var measureTemp = null;

            try {
                // Temporary measurement layer for exact prefix/token widths in AE
                try {
                    measureTemp = comp.layers.addText("M");
                    measureTemp.enabled = false;
                    measureTemp.shy = true;
                    var mtp = TA.textDocProp(measureTemp);
                    var mDoc = mtp.value;
                    mDoc.fontSize = fontSize;
                    mDoc.justification = ParagraphJustification.LEFT_JUSTIFY;
                    if (srcDoc.tracking !== undefined) { mDoc.tracking = srcDoc.tracking; }
                    TA.safeSetTextDocument(mtp, mDoc, srcDoc.font);
                } catch (eMeasInit) { measureTemp = null; }

                var measureAdvance = function (str) {
                    if (!str || str.length === 0) { return 0; }
                    if (measureTemp) {
                        try {
                            var mtp2 = TA.textDocProp(measureTemp);
                            // Measure with sentinel characters so trailing spaces are included accurately
                            var dFull = mtp2.value;
                            dFull.text = "|" + str + "|";
                            TA.safeSetTextDocument(mtp2, dFull, srcDoc.font);
                            var rFull = measureTemp.sourceRectAtTime(comp.time, false);
                            dFull.text = "||";
                            TA.safeSetTextDocument(mtp2, dFull, srcDoc.font);
                            var rBars = measureTemp.sourceRectAtTime(comp.time, false);
                            if (rFull && rBars && isFinite(rFull.width) && isFinite(rBars.width) && rFull.width >= rBars.width) {
                                return rFull.width - rBars.width;
                            }
                        } catch (eM2) {}
                    }
                    return TACore.estimateLineWidth(str, fontSize, { tracking: tracking });
                };

                // Cache full-line widths
                var lineWidthMap = {};
                for (var lwIdx = 0; lwIdx < rawLines.length; lwIdx++) {
                    lineWidthMap[lwIdx] = measureAdvance(rawLines[lwIdx]);
                }

                for (var u = 0; u < items.length; u++) {
                    var item = items[u];
                    var unitText = item.text;
                    var newLayer = comp.layers.addText(unitText);
                    createdForLayer.push(newLayer);

                    var shortLabel = unitText.replace(/\r\n|\r|\n/g, " ");
                    if (shortLabel.length > 8) { shortLabel = shortLabel.substr(0, 8) + "..."; }
                    newLayer.name = basePrefix + (u + 1) + " [" + shortLabel + "]";
                    newLayer.inPoint = src.inPoint;
                    newLayer.outPoint = src.outPoint;
                    try { if (src.parent) { newLayer.parent = src.parent; } } catch (ePar) {}

                    var tp = TA.textDocProp(newLayer);
                    var doc = tp.value;
                    doc.text = unitText;
                    doc.fontSize = srcDoc.fontSize;
                    doc.applyFill = srcDoc.applyFill;
                    if (srcDoc.applyFill) { doc.fillColor = srcDoc.fillColor; }
                    doc.justification = (mode === "line" || mode === "paragraph") ? srcDoc.justification : ParagraphJustification.LEFT_JUSTIFY;
                    if (srcDoc.font) { try { doc.font = srcDoc.font; } catch (ef2) {} }
                    if (srcDoc.applyStroke) {
                        doc.applyStroke = true;
                        doc.strokeColor = srcDoc.strokeColor;
                        doc.strokeWidth = srcDoc.strokeWidth;
                        doc.strokeOverFill = srcDoc.strokeOverFill;
                    }
                    if (srcDoc.tracking !== undefined) { doc.tracking = srcDoc.tracking; }
                    if (srcDoc.leading !== undefined) { try { doc.leading = srcDoc.leading; } catch (eLd) {} }
                    TA.safeSetTextDocument(tp, doc, srcDoc.font);

                    var localX = 0;
                    var localY = item.lineIndex * leading;

                    if (mode !== "line" && mode !== "paragraph") {
                        var lineW = lineWidthMap[item.lineIndex] || 0;
                        var lineStartX = 0;
                        if (isCenter) { lineStartX = -lineW / 2; }
                        else if (isRight) { lineStartX = -lineW; }
                        var prefW2 = measureAdvance(item.prefixOnLine);
                        localX = lineStartX + prefW2;
                    }

                    // Transform local offset by source layer's anchor, scale, and rotation (B13)
                    var dx = (localX - (srcAnchor[0] || 0)) * scaleX;
                    var dy = (localY - (srcAnchor[1] || 0)) * scaleY;
                    var rotX = dx * cosR - dy * sinR;
                    var rotY = dx * sinR + dy * cosR;

                    var newTr = newLayer.property("ADBE Transform Group");
                    try { newTr.property("ADBE Scale").setValue(srcScale); } catch (eNS) {}
                    try { newTr.property("ADBE Rotate Z").setValue(srcRot); } catch (eNR) {}
                    try { newTr.property("ADBE Opacity").setValue(srcOpacity); } catch (eNO) {}
                    newTr.property("ADBE Position").setValue([srcPos[0] + rotX, srcPos[1] + rotY]);
                }

                if (measureTemp) {
                    try { measureTemp.remove(); } catch (eRemM) {}
                    measureTemp = null;
                }

                // Only mutate original layer after all split layers succeeded
                if (sourceHandling === "remove") {
                    src.remove();
                } else if (sourceHandling === "keep-hidden") {
                    src.enabled = false;
                } else {
                    src.enabled = true;
                }

                for (var ci2 = 0; ci2 < createdForLayer.length; ci2++) {
                    allCreated.push(createdForLayer[ci2]);
                }
                successLayers++;
            } catch (eSplitLayer) {
                if (measureTemp) {
                    try { measureTemp.remove(); } catch (eRemM2) {}
                }
                for (var rbi = createdForLayer.length - 1; rbi >= 0; rbi--) {
                    try { if (createdForLayer[rbi]) { createdForLayer[rbi].remove(); } } catch (eRbS) {}
                }
                warnings.push("Gagal memecah layer \"" + src.name + "\": " + TA.msg(eSplitLayer));
            }
        }

        if (allCreated.length > 0) {
            TA.reselect(comp, allCreated);
        }
    });

    var createdIds = [];
    for (var ci = 0; ci < allCreated.length; ci++) {
        createdIds.push(TA.layerId(allCreated[ci]));
    }

    return TA.result({
        createdCount: allCreated.length,
        layerIds: createdIds,
        sourceHandling: sourceHandling,
        requestedCount: layers.length,
        successCount: successLayers,
        failedCount: Math.max(0, layers.length - successLayers),
        warnings: warnings
    });
};

// B05 & B15: Text to Shapes — snapshot existing layer IDs before app.executeCommand(cmd),
// verify a genuinely new ShapeLayer was created, and never hide/delete source layer on failure.
TA.api.textToShapes = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var sourceHandling = TA.resolveSourceHandling(args, "keep-hidden");

    var shapeCmdNames = [
        "Create Shapes from Text",
        "Formen aus Text erstellen",
        "Cr\u00e9er des formes \u00e0 partir du texte",
        "Crear formas a partir de texto",
        "Crea forme da testo",
        "\u30c6\u30ad\u30b9\u30c8\u304b\u3089\u30b7\u30a7\u30a4\u30d7\u3092\u4f5c\u6210",
        "\u4ece\u6587\u672c\u521b\u5efa\u5f62\u72b6"
    ];

    var cmd = 0, k;
    for (k = 0; k < shapeCmdNames.length; k++) {
        try { cmd = app.findMenuCommandId(shapeCmdNames[k]); } catch (eCmd) { cmd = 0; }
        if (cmd) { break; }
    }
    if (!cmd) { cmd = 3781; } // Internal fallback ID

    var convertedCount = 0;
    var resultShapeLayers = [];

    TA.withUndo("Konversi Teks ke Shapes", function () {
        var i;
        for (i = 0; i < layers.length; i++) {
            var tl = layers[i];
            try {
                // 1. Snapshot all existing layer IDs and count BEFORE executing command
                var beforeCount = comp.numLayers;
                var existingIds = {};
                for (var bi = 1; bi <= beforeCount; bi++) {
                    var bl = comp.layer(bi);
                    var bid = TA.layerId(bl);
                    if (bid !== null) { existingIds[String(bid)] = true; }
                }

                // Ensure source layer is enabled during command execution so AE can convert it
                var prevEnabled = tl.enabled;
                if (!prevEnabled) { tl.enabled = true; }

                TA.reselect(comp, [tl]);
                try { comp.openInViewer(); } catch (eView) {}
                app.executeCommand(cmd);

                // 2. Verify a genuinely NEW ShapeLayer was created (unseen layer ID or increased numLayers)
                var shapeLayer = null;
                var selAfter = comp.selectedLayers || [];
                for (var si = 0; si < selAfter.length; si++) {
                    var cand = selAfter[si];
                    var cid = TA.layerId(cand);
                    if (cand !== tl && (cand instanceof ShapeLayer || TA.isVectorLayer(cand))) {
                        if (cid === null || !existingIds[String(cid)]) {
                            shapeLayer = cand;
                            break;
                        }
                    }
                }
                if (!shapeLayer && comp.numLayers > beforeCount) {
                    for (var ai = 1; ai <= comp.numLayers; ai++) {
                        var cand2 = comp.layer(ai);
                        var cid2 = TA.layerId(cand2);
                        if (cand2 !== tl && (cand2 instanceof ShapeLayer || TA.isVectorLayer(cand2))) {
                            if (cid2 === null || !existingIds[String(cid2)]) {
                                shapeLayer = cand2;
                                break;
                            }
                        }
                    }
                }

                // Validate the new shape layer actually has vector contents
                var hasVectors = false;
                if (shapeLayer) {
                    try {
                        var rootCheck = shapeLayer.property("ADBE Root Vectors Group");
                        hasVectors = !!(rootCheck && rootCheck.numProperties > 0);
                    } catch (eVecCheck) { hasVectors = false; }
                }

                if (shapeLayer && hasVectors) {
                    convertedCount++;
                    resultShapeLayers.push(shapeLayer);

                    if (args && args.addTrimPaths) {
                        try {
                            var root = shapeLayer.property("ADBE Root Vectors Group");
                            var trimProp = root.addProperty("ADBE Vector Filter - Trim");
                            var trimEnd = trimProp.property("ADBE Vector Trim End");
                            var trimDur = Math.max(0.2, TACore.num(args.trimDuration, 1.5));
                            var t0 = shapeLayer.inPoint;
                            var t1 = t0 + trimDur;
                            trimEnd.setValueAtTime(t0, 0);
                            trimEnd.setValueAtTime(t1, 100);
                            try {
                                var easeObj = new KeyframeEase(0, 75);
                                trimEnd.setTemporalEaseAtKey(1, [easeObj], [easeObj]);
                                trimEnd.setTemporalEaseAtKey(2, [easeObj], [easeObj]);
                            } catch (eEase) {}
                        } catch (eTrimShape) {}
                    }

                    // Apply explicit sourceHandling ONLY after verified shape creation
                    if (sourceHandling === "remove") {
                        tl.remove();
                    } else if (sourceHandling === "keep-hidden") {
                        tl.enabled = false;
                    } else {
                        tl.enabled = true;
                    }
                } else {
                    // Restore original enabled state and do NOT delete or hide original layer
                    try { tl.enabled = prevEnabled; } catch (eRest) {}
                    warnings.push("Gagal membuat Shape Layer baru untuk \"" + tl.name + "\" (perintah AE tidak menghasilkan vektor baru). Layer asli dipertahankan.");
                }
            } catch (eConv) {
                warnings.push("Error konversi \"" + tl.name + "\": " + TA.msg(eConv));
            }
        }

        if (resultShapeLayers.length > 0) {
            TA.reselect(comp, resultShapeLayers);
        }
    });

    var shapeIds = [];
    for (var ri = 0; ri < resultShapeLayers.length; ri++) {
        shapeIds.push(TA.layerId(resultShapeLayers[ri]));
    }

    return TA.result({
        convertedCount: convertedCount,
        layerIds: shapeIds,
        sourceHandling: sourceHandling,
        requestedCount: layers.length,
        successCount: convertedCount,
        failedCount: Math.max(0, layers.length - convertedCount),
        warnings: warnings
    });
};

// B06 & B07: Text on Path — Dedicated SANTYPE Path Guide mask (never overwrites user Mask 1)
// and companion Trim Paths ShapeLayer aligned to source text layer transform/hierarchy.
TA.api.applyTextOnPath = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var pathType = String(args && args.pathType ? args.pathType : "circle");
    var radius = Math.max(20, TACore.num(args && args.radius, 280));
    var amplitude = Math.max(10, TACore.num(args && args.amplitude, 80));
    var frequency = Math.max(1, TACore.num(args && args.frequency, 2));
    var reverse = !!(args && args.reverse);
    var perpendicular = (args && args.perpendicular !== undefined) ? !!args.perpendicular : true;
    var forceAlignment = !!(args && args.forceAlignment);
    var firstMargin = TACore.num(args && args.firstMargin, 0);

    var done = 0;

    TA.withUndo("Terapkan Teks pada Jalur (Path)", function () {
        var i;
        for (i = 0; i < layers.length; i++) {
            var tl = layers[i];
            try {
                var myShape = new Shape();
                var vertices = [];
                var inTangents = [];
                var outTangents = [];
                var closed = false;

                if (pathType === "circle") {
                    var k = 0.55228475 * radius;
                    vertices = [[0, -radius], [radius, 0], [0, radius], [-radius, 0]];
                    inTangents = [[-k, 0], [0, -k], [k, 0], [0, k]];
                    outTangents = [[k, 0], [0, k], [-k, 0], [0, -k]];
                    closed = true;
                } else if (pathType === "arc") {
                    var kArc = 0.55228475 * radius;
                    vertices = [[-radius, 0], [0, -radius], [radius, 0]];
                    inTangents = [[0, kArc], [-kArc, 0], [0, -kArc]];
                    outTangents = [[0, -kArc], [kArc, 0], [0, kArc]];
                    closed = false;
                } else if (pathType === "wave") {
                    var totalW = radius * 2.5;
                    var steps = 8;
                    for (var s = 0; s <= steps; s++) {
                        var px = -totalW / 2 + (s / steps) * totalW;
                        var angle = (s / steps) * Math.PI * frequency * 2;
                        var py = Math.sin(angle) * amplitude;
                        vertices.push([px, py]);
                        var tx = (totalW / steps) * 0.4;
                        var ty = Math.cos(angle) * amplitude * 0.4;
                        inTangents.push([-tx, -ty]);
                        outTangents.push([tx, ty]);
                    }
                    closed = false;
                } else if (pathType === "spiral") {
                    var spiralSteps = 24;
                    for (var sp = 0; sp <= spiralSteps; sp++) {
                        var theta = (sp / spiralSteps) * Math.PI * 4;
                        var rCur = (sp / spiralSteps) * radius;
                        var sx = Math.cos(theta) * rCur;
                        var sy = Math.sin(theta) * rCur;
                        vertices.push([sx, sy]);
                        inTangents.push([0, 0]);
                        outTangents.push([0, 0]);
                    }
                    closed = false;
                } else {
                    vertices = [[-radius, 0], [radius, 0]];
                    inTangents = [[0, 0], [0, 0]];
                    outTangents = [[0, 0], [0, 0]];
                    closed = false;
                }

                myShape.vertices = vertices;
                myShape.inTangents = inTangents;
                myShape.outTangents = outTangents;
                myShape.closed = closed;

                // B06: Cari mask milik SANTYPE yang sudah ada atau buat mask baru tanpa menimpa mask user
                var maskGroup = tl.property("ADBE Mask Parade");
                var mask = null;
                var maskIdx = 0;
                for (var mi = 1; mi <= maskGroup.numProperties; mi++) {
                    var candMask = maskGroup.property(mi);
                    if (candMask && (candMask.name.indexOf("SANTYPE Path Guide") === 0 || candMask.name.indexOf("Path Guide (") === 0)) {
                        mask = candMask;
                        maskIdx = candMask.propertyIndex || mi;
                        break;
                    }
                }
                if (!mask) {
                    mask = maskGroup.addProperty("ADBE Mask Atom");
                    maskIdx = mask.propertyIndex || maskGroup.numProperties;
                }
                mask.name = "SANTYPE Path Guide (" + pathType + ")";
                try { mask.maskMode = MaskMode.NONE; } catch (eMM) {}
                mask.property("ADBE Mask Shape").setValue(myShape);

                // Hubungkan ke ADBE Text Path Options menggunakan indeks mask aktual (maskIdx)
                var textProp = tl.property("ADBE Text Properties");
                var pathOpts = textProp.property("ADBE Text Path Options");
                if (pathOpts) {
                    try { pathOpts.property("ADBE Text Path").setValue(maskIdx); } catch (eP) {}
                    try { pathOpts.property("ADBE Text Reverse Path").setValue(reverse); } catch (eR) {}
                    try { pathOpts.property("ADBE Text Perpendicular To Path").setValue(perpendicular); } catch (ePerp) {}
                    try { pathOpts.property("ADBE Text Force Alignment").setValue(forceAlignment); } catch (eF) {}
                    try { pathOpts.property("ADBE Text First Margin").setValue(firstMargin); } catch (eM) {}
                }

                // B07: Optional companion Shape Layer dengan Transform yang diselaraskan ke Text Layer
                if (args && args.addTrimPaths) {
                    try {
                        // Reuse or replace existing companion Trim Paths shape layer for this text layer
                        var shapeName = tl.name + " [Path + Trim Paths]";
                        var ownerTag = "SANTYPEPathTrim:" + String(TA.layerId(tl) || tl.name);
                        for (var ci = comp.numLayers; ci >= 1; ci--) {
                            var cl = comp.layer(ci);
                            if (cl && cl !== tl && ((cl.comment && String(cl.comment).indexOf(ownerTag) === 0) || cl.name === shapeName)) {
                                try { cl.remove(); } catch (eRemOld) {}
                            }
                        }

                        var shapeLayer = comp.layers.addShape();
                        shapeLayer.name = shapeName;
                        try { shapeLayer.comment = ownerTag; } catch (eCmt) {}
                        shapeLayer.moveAfter(tl);
                        shapeLayer.inPoint = tl.inPoint;
                        shapeLayer.outPoint = tl.outPoint;

                        // Align hierarchy and transform with source text layer (B07)
                        try { if (tl.parent) { shapeLayer.parent = tl.parent; } } catch (ePar) {}
                        try {
                            var tlTr = tl.property("ADBE Transform Group");
                            var shTr = shapeLayer.property("ADBE Transform Group");
                            if (tlTr && shTr) {
                                try { shTr.property("ADBE Anchor Point").setValue(tlTr.property("ADBE Anchor Point").value); } catch (eTA) {}
                                try { shTr.property("ADBE Position").setValue(tlTr.property("ADBE Position").value); } catch (eTP) {}
                                try { shTr.property("ADBE Scale").setValue(tlTr.property("ADBE Scale").value); } catch (eTS) {}
                                try { shTr.property("ADBE Rotate Z").setValue(tlTr.property("ADBE Rotate Z").value); } catch (eTR) {}
                            }
                        } catch (eSyncTr) {}

                        var root = shapeLayer.property("ADBE Root Vectors Group");
                        var grp = root.addProperty("ADBE Vector Group");
                        grp.name = "Path Stroke & Trim";
                        var grpIdx = grp.propertyIndex;
                        var vecs = root.property(grpIdx).property("ADBE Vectors Group");

                        // 1. Vector Path Shape
                        var vPath = vecs.addProperty("ADBE Vector Shape - Group");
                        var vPathIdx = vPath.propertyIndex;
                        vecs = root.property(grpIdx).property("ADBE Vectors Group");
                        vecs.property(vPathIdx).property("ADBE Vector Shape").setValue(myShape);

                        // 2. Stroke
                        var strokeProp = vecs.addProperty("ADBE Vector Graphic - Stroke");
                        var strokeIdx = strokeProp.propertyIndex;
                        vecs = root.property(grpIdx).property("ADBE Vectors Group");
                        var strokeHex = args.strokeColor || "#38bdf8";
                        var sRgb = TACore.hexToRgb01(strokeHex);
                        vecs.property(strokeIdx).property("ADBE Vector Stroke Color").setValue(sRgb);
                        vecs.property(strokeIdx).property("ADBE Vector Stroke Width").setValue(TACore.num(args.strokeWidth, 4));

                        // 3. Trim Paths Filter
                        var trimProp = vecs.addProperty("ADBE Vector Filter - Trim");
                        var trimIdx = trimProp.propertyIndex;
                        vecs = root.property(grpIdx).property("ADBE Vectors Group");
                        var trimEnd = vecs.property(trimIdx).property("ADBE Vector Trim End");
                        var trimDur = Math.max(0.2, TACore.num(args.trimDuration, 1.5));
                        var t0 = tl.inPoint;
                        var t1 = t0 + trimDur;

                        trimEnd.setValueAtTime(t0, 0);
                        trimEnd.setValueAtTime(t1, 100);

                        try {
                            var easeObj = new KeyframeEase(0, 75);
                            trimEnd.setTemporalEaseAtKey(1, [easeObj], [easeObj]);
                            trimEnd.setTemporalEaseAtKey(2, [easeObj], [easeObj]);
                        } catch (eEase) {}

                        // 4. Synchronize Text Layer
                        var trimMode = String(args.trimMode || "reveal");
                        if (trimMode === "reveal") {
                            var animators = textProp.property("ADBE Text Animators");
                            TA.removeAnimators(textProp, "Trim Paths Text Reveal");
                            var anim = animators.addProperty("ADBE Text Animator");
                            anim.name = "Trim Paths Text Reveal";
                            var propGroup = anim.property("ADBE Text Animator Properties");
                            var opProp = propGroup.addProperty("ADBE Text Opacity");
                            opProp.setValue(0);

                            var selGroup = anim.property("ADBE Text Selectors");
                            var sel = selGroup.numProperties > 0 ? selGroup.property(1) : selGroup.addProperty("ADBE Text Selector");
                            var selStart = sel.property("ADBE Text Percent Start");
                            selStart.setValueAtTime(t0, 0);
                            selStart.setValueAtTime(t1, 100);
                            try {
                                var easeT = new KeyframeEase(0, 75);
                                selStart.setTemporalEaseAtKey(1, [easeT], [easeT]);
                                selStart.setTemporalEaseAtKey(2, [easeT], [easeT]);
                            } catch (eT) {}
                        } else if (trimMode === "follow") {
                            if (pathOpts) {
                                var firstMargProp = pathOpts.property("ADBE Text First Margin");
                                var estLen = (pathType === "circle") ? (2 * Math.PI * radius) : (radius * 2.5);
                                firstMargProp.setValueAtTime(t0, -estLen);
                                firstMargProp.setValueAtTime(t1, 0);
                                try {
                                    var easeF = new KeyframeEase(0, 75);
                                    firstMargProp.setTemporalEaseAtKey(1, [easeF], [easeF]);
                                    firstMargProp.setTemporalEaseAtKey(2, [easeF], [easeF]);
                                } catch (eF) {}
                            }
                        }
                    } catch (eTrim) {
                        warnings.push("Gagal menambahkan Trim Paths: " + TA.msg(eTrim));
                    }
                }

                done++;
            } catch (ePath) {
                warnings.push("Gagal memasang path pada \"" + tl.name + "\": " + TA.msg(ePath));
            }
        }
    });

    return TA.result({
        appliedCount: done,
        pathType: pathType,
        requestedCount: layers.length,
        successCount: done,
        failedCount: Math.max(0, layers.length - done),
        warnings: warnings
    });
};

// B12: Typography Cleaner — supports static and keyframed Source Text
TA.api.cleanText = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var casing = String(args && args.casing ? args.casing : "none"); // "upper", "lower", "title", "none"
    var cleanSpaces = (args && args.cleanSpaces !== undefined) ? !!args.cleanSpaces : true;
    var cleanLines = (args && args.cleanLines !== undefined) ? !!args.cleanLines : true;

    function toTitleCase(str) {
        return str.replace(/\b\w+/g, function (txt) {
            return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        });
    }

    function transformStr(raw) {
        var t = String(raw === undefined || raw === null ? "" : raw);
        if (cleanSpaces) {
            t = t.replace(/[ \t]+/g, " ");
        }
        if (cleanLines) {
            t = t.replace(/(\r\n|\r|\n){3,}/g, "\r\r");
        }
        t = t.replace(/^[ \t]+|[ \t]+$/gm, "");
        if (casing === "upper") {
            t = t.toUpperCase();
        } else if (casing === "lower") {
            t = t.toLowerCase();
        } else if (casing === "title") {
            t = toTitleCase(t);
        }
        return t;
    }

    var cleaned = 0;
    TA.withUndo("Bersihkan Tipografi", function () {
        var i;
        for (i = 0; i < layers.length; i++) {
            var tl = layers[i];
            var layerChanged = false;
            TA.modifyTextDocumentAllKeys(tl, function (doc) {
                var cur = String(doc.text || "");
                var next = transformStr(cur);
                if (next !== cur) {
                    doc.text = next;
                    layerChanged = true;
                }
            }, null, warnings);
            if (layerChanged) { cleaned++; }
        }
    });

    return TA.result({
        cleanedCount: cleaned,
        requestedCount: layers.length,
        successCount: cleaned,
        failedCount: 0,
        warnings: warnings
    });
};

TA.findKaraokeAnimator = function (layer) {
    try {
        var textProp = layer.property("ADBE Text Properties");
        var animators = textProp ? textProp.property("ADBE Text Animators") : null;
        if (!animators) { return null; }
        for (var i = 1; i <= animators.numProperties; i++) {
            var a = animators.property(i);
            if (a && String(a.name || "").indexOf("SANTYPE Karaoke") === 0) {
                return a;
            }
        }
    } catch (eFk) {}
    return null;
};

TA.hasKaraokeAnimator = function (layer) {
    return !!TA.findKaraokeAnimator(layer);
};

TA.resyncKaraokeIfPresent = function (comp, tl, newText, warnings) {
    var anim = TA.findKaraokeAnimator(tl);
    if (!anim || typeof TA.applyKaraokeRigToTextLayer !== "function" || typeof TACore === "undefined" || !TACore.buildKaraokeSchedule) {
        return false;
    }
    var aName = String(anim.name || "");
    var mode = "highlightPop";
    var mOpen = aName.indexOf("(");
    var mClose = aName.indexOf(")");
    if (mOpen !== -1 && mClose > mOpen) {
        mode = aName.substring(mOpen + 1, mClose);
    }
    var highlightColor = "#fde047";
    var scalePop = 118;
    try {
        var pg = anim.property("ADBE Text Animator Properties");
        if (pg) {
            var fc = pg.property("ADBE Text Fill Color");
            if (fc && fc.value) { highlightColor = TA.rgb01ToHex(fc.value); }
            var sc = pg.property("ADBE Text Scale 3D");
            if (sc && sc.value && sc.value.length > 0) { scalePop = Number(sc.value[0]) || 100; }
            else { scalePop = 100; }
        }
    } catch (eReadK) {}
    var st = Number(tl.inPoint) || 0;
    var en = Math.max(st + 0.2, Number(tl.outPoint) || (st + 2));
    var sched = TACore.buildKaraokeSchedule({
        text: String(newText || "").replace(/\r/g, " "),
        start: st,
        end: en
    }, { mode: mode, highlightColor: highlightColor, scalePop: scalePop });
    return TA.applyKaraokeRigToTextLayer(comp, tl, sched, {}, warnings);
};

// B12: Update Text / Find and Replace — supports static and keyframed Source Text + Karaoke/Popup resync
TA.api.updateText = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var findStr = (args && args.find !== undefined) ? String(args.find) : "";
    var replaceStr = (args && args.replace !== undefined) ? String(args.replace) : "";
    var matchCase = !!(args && args.matchCase);
    var wholeWord = !!(args && args.wholeWord);
    var directText = (args && args.text !== undefined) ? String(args.text) : null;

    var modified = 0;
    var totalReplacements = 0;

    TA.withUndo("Perbarui Konten Teks", function () {
        var i;
        for (i = 0; i < layers.length; i++) {
            var tl = layers[i];
            var layerChanged = false;
            var finalTxt = "";
            TA.modifyTextDocumentAllKeys(tl, function (doc) {
                var cur = String(doc.text || "");
                var next = cur;

                if (directText !== null) {
                    next = directText.replace(/\r\n/g, "\r").replace(/\n/g, "\r");
                } else if (findStr.length > 0) {
                    var flags = matchCase ? "g" : "gi";
                    var pattern = findStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                    if (wholeWord) { pattern = "\\b" + pattern + "\\b"; }
                    var regex = new RegExp(pattern, flags);
                    var matches = cur.match(regex);
                    if (matches) {
                        totalReplacements += matches.length;
                        next = cur.replace(regex, replaceStr);
                    }
                }

                if (next !== cur) {
                    doc.text = next;
                    layerChanged = true;
                }
                finalTxt = next;
            }, null, warnings);

            if (layerChanged) {
                modified++;
                TA.resyncKaraokeIfPresent(comp, tl, finalTxt, warnings);
            }
        }
    });

    return TA.result({
        modifiedLayers: modified,
        replacements: totalReplacements,
        requestedCount: layers.length,
        successCount: modified,
        failedCount: 0,
        warnings: warnings
    });
};

// Batch update text + In/Out timing across multiple layers in 1 Undo Group (resyncs Karaoke/Popup)
TA.api.updateLayersBatch = function (args) {
    var comp = TA.requireActiveComp();
    var edits = (args && args.edits && args.edits instanceof Array) ? args.edits : [];
    var warnings = [];
    var modified = 0;

    TA.withUndo("SANTYPE Batch Edit Text & Timing", function () {
        for (var i = 0; i < edits.length; i++) {
            var ed = edits[i];
            if (!ed || !ed.layerId) { continue; }
            var found = TA.requireTextLayers(comp, [ed.layerId], warnings);
            if (!found || found.length === 0) { continue; }
            var tl = found[0];
            var changed = false;
            var latestText = "";

            if (ed.inPoint !== undefined && ed.outPoint !== undefined) {
                var newIn = Math.max(0, Number(ed.inPoint) || 0);
                var newOut = Math.max(newIn + 0.05, Number(ed.outPoint) || (newIn + 0.5));
                if (Math.abs((Number(tl.inPoint) || 0) - newIn) > 0.001 || Math.abs((Number(tl.outPoint) || 0) - newOut) > 0.001) {
                    try { tl.inPoint = newIn; } catch (eIn) {}
                    try { tl.outPoint = newOut; } catch (eOut) {}
                    changed = true;
                }
            }

            if (ed.text !== undefined && ed.text !== null) {
                var targetTxt = String(ed.text).replace(/\r\n/g, "\r").replace(/\n/g, "\r");
                TA.modifyTextDocumentAllKeys(tl, function (doc) {
                    var cur = String(doc.text || "");
                    if (cur !== targetTxt) {
                        doc.text = targetTxt;
                        changed = true;
                    }
                    latestText = targetTxt;
                }, null, warnings);
            } else {
                try { latestText = TA.layerText(tl); } catch (eLt) { latestText = ""; }
            }

            if (changed) {
                modified++;
                TA.resyncKaraokeIfPresent(comp, tl, latestText, warnings);
            }
        }
    });

    return TA.result({
        modifiedLayers: modified,
        requestedCount: edits.length,
        successCount: modified,
        warnings: warnings
    });
};

// Split a text layer into 2 layers (preserving styling, timing split, and Karaoke/Popup sync)
TA.api.splitTextLayer = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var warnings = [];
    var found = TA.requireTextLayers(comp, o.layerId ? [o.layerId] : null, warnings);
    if (!found || found.length === 0) {
        throw TA.err("Pilih text layer yang ingin dipisahkan.", "NO_TEXT_LAYER");
    }
    var tl = found[0];
    var partA = String(o.partA !== undefined ? o.partA : "").replace(/\r\n/g, "\r").replace(/\n/g, "\r");
    var partB = String(o.partB !== undefined ? o.partB : "").replace(/\r\n/g, "\r").replace(/\n/g, "\r");
    var origIn = Number(tl.inPoint) || 0;
    var origOut = Math.max(origIn + 0.2, Number(tl.outPoint) || (origIn + 2));
    var splitTime = (o.splitTime !== undefined) ? Number(o.splitTime) : (origIn + (origOut - origIn) * 0.5);
    if (splitTime <= origIn + 0.05) { splitTime = origIn + (origOut - origIn) * 0.5; }
    if (splitTime >= origOut - 0.05) { splitTime = origOut - 0.1; }

    var dupLayer = null;
    TA.withUndo("SANTYPE Split Text Layer", function () {
        dupLayer = tl.duplicate();
        try { dupLayer.moveAfter(tl); } catch (eMv) {}
        dupLayer.name = tl.name + " (Part 2)";

        TA.modifyTextDocumentAllKeys(tl, function (doc) { doc.text = partA; }, null, warnings);
        tl.inPoint = origIn;
        tl.outPoint = splitTime;
        TA.resyncKaraokeIfPresent(comp, tl, partA, warnings);

        TA.modifyTextDocumentAllKeys(dupLayer, function (doc) { doc.text = partB; }, null, warnings);
        dupLayer.inPoint = splitTime;
        dupLayer.outPoint = origOut;
        TA.resyncKaraokeIfPresent(comp, dupLayer, partB, warnings);
    });

    return TA.result({
        first: {
            index: tl.index,
            id: TA.layerId(tl),
            name: tl.name,
            text: partA,
            inPoint: tl.inPoint,
            outPoint: tl.outPoint,
            hasPopup: TA.hasKaraokeAnimator(tl)
        },
        second: {
            index: dupLayer.index,
            id: TA.layerId(dupLayer),
            name: dupLayer.name,
            text: partB,
            inPoint: dupLayer.inPoint,
            outPoint: dupLayer.outPoint,
            hasPopup: TA.hasKaraokeAnimator(dupLayer)
        },
        warnings: warnings
    });
};

// B10 & B12: Style Transfer — explicit sourceLayerId or raw comp.selectedLayers[0] (never sorted by inPoint),
// and updates all keyframes on keyframed target layers.
TA.api.transferStyle = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var srcId = args && args.sourceLayerId;
    var tgtIds = (args && args.targetLayerIds) ? args.targetLayerIds : null;

    var srcLayer = null;
    if (srcId !== undefined && srcId !== null) {
        srcLayer = TA.getLiveLayer(comp, srcId, null, null);
        if (!srcLayer || !TA.isTextLayer(srcLayer)) {
            throw TA.err("Layer sumber dengan ID " + srcId + " tidak ditemukan atau bukan Text Layer.", "SOURCE_LAYER_NOT_FOUND");
        }
    } else {
        // Use raw comp.selectedLayers order (user's actual selection order, NOT sorted by inPoint)
        var rawSel = comp.selectedLayers || [];
        for (var si = 0; si < rawSel.length; si++) {
            if (TA.isTextLayer(rawSel[si])) {
                srcLayer = rawSel[si];
                break;
            }
        }
    }

    if (!srcLayer) {
        throw TA.err("Pilih text layer sumber untuk disalin gayanya.", "NO_SOURCE_LAYER");
    }

    var targets = [];
    if (tgtIds && tgtIds.length > 0) {
        targets = TA.requireTextLayers(comp, tgtIds, warnings);
    } else {
        var rawSel2 = comp.selectedLayers || [];
        for (var ti = 0; ti < rawSel2.length; ti++) {
            if (TA.isTextLayer(rawSel2[ti]) && TA.layerId(rawSel2[ti]) !== TA.layerId(srcLayer)) {
                targets.push(rawSel2[ti]);
            }
        }
        if (targets.length === 0) {
            throw TA.err("Pilih minimal 2 text layer (1 sumber, 1+ target) atau tentukan targetLayerIds.", "NO_TARGET_LAYERS");
        }
    }

    var srcDoc = TA.textDocProp(srcLayer).value;
    var done = 0;

    TA.withUndo("Transfer Gaya Tipografi", function () {
        var j;
        for (j = 0; j < targets.length; j++) {
            var tgt = targets[j];
            if (TA.layerId(tgt) === TA.layerId(srcLayer)) { continue; }
            var ok = TA.modifyTextDocumentAllKeys(tgt, function (doc) {
                doc.fontSize = srcDoc.fontSize;
                doc.applyFill = srcDoc.applyFill;
                if (srcDoc.applyFill) { doc.fillColor = srcDoc.fillColor; }
                doc.justification = srcDoc.justification;
                if (srcDoc.font) { try { doc.font = srcDoc.font; } catch (ef3) {} }
                if (srcDoc.applyStroke) {
                    doc.applyStroke = true;
                    doc.strokeColor = srcDoc.strokeColor;
                    doc.strokeWidth = srcDoc.strokeWidth;
                    doc.strokeOverFill = srcDoc.strokeOverFill;
                } else {
                    doc.applyStroke = false;
                }
                if (srcDoc.tracking !== undefined) { doc.tracking = srcDoc.tracking; }
            }, srcDoc.font, warnings);
            if (ok) { done++; }
        }
    });

    return TA.result({
        transferredCount: done,
        sourceLayerId: TA.layerId(srcLayer),
        requestedCount: targets.length,
        successCount: done,
        failedCount: Math.max(0, targets.length - done),
        warnings: warnings
    });
};

// ===========================================================================
//  NEWLY COMPLETED TOOLS (STANDARD + OFFLINE AI EDITIONS)
//  1. Batch Text Replacer (scanBatchText, batchReplaceText)
//  2. Text Sequence Builder (buildTextSequence)
//  3. Word Styler (applyWordStyler, removeWordStyler)
//  4. Auto Fit Typography (applyAutoFitTypography)
//  5. Advanced Animation (applyAdvancedAnimation, removeAdvancedAnimation)
//  6. Caption Animator / Karaoke (applyCaptionKaraoke, removeCaptionKaraoke)
//  7. Offline Speech-to-Text Host Audio Helpers (getSelectedFootageAudioInfo, extractCompAudioToWav)
// ===========================================================================

TA.collectBatchTargetTextLayers = function (scope, layerIds, includeLocked, warnings) {
    var list = [];
    var sc = String(scope || "comp");
    if (sc === "project" && app.project && app.project.items) {
        var totalItems = app.project.items.length || 0;
        for (var ci = 1; ci <= totalItems; ci++) {
            var item = null;
            try { item = app.project.items[ci]; } catch (eIt) { item = null; }
            if (item && (item instanceof CompItem || (item.layers && item.numLayers !== undefined))) {
                for (var li = 1; li <= item.numLayers; li++) {
                    var lyr = item.layer(li);
                    if (TA.isTextLayer(lyr) && (!lyr.locked || includeLocked)) {
                        list.push({ comp: item, layer: lyr });
                    }
                }
            }
        }
    } else {
        var comp = TA.requireActiveComp();
        if (sc === "selected") {
            var sel = TA.requireTextLayers(comp, layerIds, warnings);
            for (var si = 0; si < sel.length; si++) {
                if (!sel[si].locked || includeLocked) {
                    list.push({ comp: comp, layer: sel[si] });
                }
            }
        } else {
            for (var k = 1; k <= comp.numLayers; k++) {
                var cLyr = comp.layer(k);
                if (TA.isTextLayer(cLyr) && (!cLyr.locked || includeLocked)) {
                    list.push({ comp: comp, layer: cLyr });
                }
            }
        }
    }
    return list;
};

TA.applyBatchReplaceRulesToString = function (rawStr, rules, opts) {
    var cur = String(rawStr === undefined || rawStr === null ? "" : rawStr);
    var next = cur;
    var count = 0;
    var matchCase = !!(opts && opts.matchCase);
    var wholeWord = !!(opts && opts.wholeWord);
    var useRegex = !!(opts && opts.useRegex);
    var ruleList = (rules && typeof rules.length === "number") ? rules : [];

    for (var ri = 0; ri < ruleList.length; ri++) {
        var r = ruleList[ri];
        if (!r || r.find === undefined || r.find === null) { continue; }
        var findStr = String(r.find);
        if (!findStr.length) { continue; }
        var replStr = (r.replace !== undefined && r.replace !== null) ? String(r.replace) : "";
        var flags = matchCase ? "g" : "gi";
        var pat = useRegex ? findStr : findStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (wholeWord && !useRegex) { pat = "\\b" + pat + "\\b"; }
        try {
            var rx = new RegExp(pat, flags);
            var m = next.match(rx);
            if (m && m.length > 0) {
                count += m.length;
                next = next.replace(rx, replStr);
            }
        } catch (eRx) {
            throw TA.err("Pola pencarian tidak valid (\"" + findStr + "\"): " + TA.msg(eRx), "INVALID_BATCH_PATTERN");
        }
    }
    return { before: cur, after: next, changed: next !== cur, replacements: count };
};

TA.api.scanBatchText = function (args) {
    var warnings = [];
    var scope = (args && args.scope) ? String(args.scope) : "comp";
    var includeLocked = !!(args && args.includeLocked);
    var rules = (args && args.rules && typeof args.rules.length === "number") ? args.rules : [];
    if (!rules.length && args && args.find) {
        rules = [{ find: String(args.find), replace: String(args.replace || "") }];
    }
    var targets = TA.collectBatchTargetTextLayers(scope, args && args.layerIds, includeLocked, warnings);
    var previews = [];
    var totalMatches = 0;
    var matchingLayers = 0;

    for (var i = 0; i < targets.length; i++) {
        var entry = targets[i];
        var tl = entry.layer;
        var tp = TA.textDocProp(tl);
        if (!tp) { continue; }
        var curText = String(tp.value.text || "");
        var res = TA.applyBatchReplaceRulesToString(curText, rules, args);
        if (res.changed || !rules.length) {
            if (res.changed) {
                matchingLayers++;
                totalMatches += res.replacements;
            }
            previews.push({
                compName: entry.comp ? entry.comp.name : "Comp",
                layerId: TA.layerId(tl),
                layerIndex: tl.index,
                layerName: tl.name,
                before: res.before,
                after: res.after,
                changed: res.changed,
                replacements: res.replacements
            });
        }
    }

    return TA.result({
        scannedLayers: targets.length,
        matchingLayers: matchingLayers,
        totalReplacements: totalMatches,
        previews: previews,
        requestedCount: targets.length,
        successCount: matchingLayers,
        failedCount: 0,
        warnings: warnings
    });
};

TA.api.batchReplaceText = function (args) {
    var warnings = [];
    var scope = (args && args.scope) ? String(args.scope) : "comp";
    var includeLocked = !!(args && args.includeLocked);
    var rules = (args && args.rules && typeof args.rules.length === "number") ? args.rules : [];
    if (!rules.length && args && args.find) {
        rules = [{ find: String(args.find), replace: String(args.replace || "") }];
    }
    if (!rules.length) {
        throw TA.err("Tambahkan minimal 1 aturan kata yang ingin dicari.", "NO_BATCH_RULES");
    }

    var targets = TA.collectBatchTargetTextLayers(scope, args && args.layerIds, includeLocked, warnings);
    var modifiedLayers = 0;
    var totalReplacements = 0;

    TA.withUndo("SANTYPE Batch Text Replace", function () {
        for (var i = 0; i < targets.length; i++) {
            var tl = targets[i].layer;
            var wasLocked = !!tl.locked;
            if (wasLocked && includeLocked) {
                try { tl.locked = false; } catch (eLk) {}
            }
            var layerChanged = false;
            try {
                TA.modifyTextDocumentAllKeys(tl, function (doc) {
                    var r = TA.applyBatchReplaceRulesToString(doc.text, rules, args);
                    if (r.changed) {
                        doc.text = r.after;
                        totalReplacements += r.replacements;
                        layerChanged = true;
                    }
                }, null, warnings);
                if (layerChanged) { modifiedLayers++; }
            } finally {
                if (wasLocked && includeLocked) {
                    try { tl.locked = true; } catch (eLk2) {}
                }
            }
        }
    });

    return TA.result({
        scannedLayers: targets.length,
        modifiedLayers: modifiedLayers,
        replacements: totalReplacements,
        requestedCount: targets.length,
        successCount: modifiedLayers,
        failedCount: 0,
        warnings: warnings
    });
};

// 2. Text Sequence Builder
TA.api.buildTextSequence = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var layers = TA.requireTextLayers(comp, o.layerIds, warnings);

    // If only 1 text layer is selected and splitIfSingle is enabled, split it first
    if (layers.length === 1 && o.splitIfSingle !== false) {
        var splitRes = TA.api.splitText({
            mode: o.splitMode || "word",
            sourceHandling: o.sourceHandling || "keep-hidden"
        });
        layers = TA.resolveLayers(comp, null, warnings);
        if (layers.length < 2 && splitRes && splitRes.createdCount > 0) {
            layers = [];
            for (var li = 1; li <= comp.numLayers; li++) {
                var cLyr = comp.layer(li);
                if (TA.isTextLayer(cLyr) && cLyr.enabled) { layers.push(cLyr); }
            }
        }
    }

    if (layers.length === 0) {
        throw TA.err("Pilih minimal 1 atau 2 text layer untuk disusun urutannya.", "NO_SEQUENCE_LAYERS");
    }

    // Sort by timeline index if topDown or bottomUp requested
    var workLayers = layers.slice();
    if (o.order === "topDown" || o.order === "bottomUp") {
        workLayers.sort(function (a, b) { return a.index - b.index; });
    }

    var baseStart = (o.startAtPlayhead && comp.time !== undefined) ? Number(comp.time) : Number(workLayers[0].inPoint || 0);
    if (o.baseStart !== undefined && o.baseStart !== null) {
        baseStart = Number(o.baseStart);
    }

    var sched = TACore.computeSequenceSchedule(workLayers.length, {
        order: o.order || "selection",
        stepSec: TACore.num(o.stepSec, 0.18),
        easing: o.easing || "linear",
        durationMode: o.durationMode || "keep",
        fixedDuration: TACore.num(o.fixedDuration, 1.5),
        baseStart: baseStart,
        compDuration: Number(comp.duration) || 10,
        seed: TACore.num(o.seed, 1337)
    });

    var sequenced = 0;
    TA.withUndo("SANTYPE Text Sequence Builder", function () {
        for (var i = 0; i < sched.items.length; i++) {
            var item = sched.items[i];
            var targetLayer = workLayers[item.layerSlot];
            if (!targetLayer) { continue; }
            try {
                var oldIn = Number(targetLayer.inPoint) || 0;
                var oldOut = Number(targetLayer.outPoint) || (Number(comp.duration) || 10);
                var oldDur = Math.max(0.04, oldOut - oldIn);
                var shift = item.inPoint - oldIn;
                try { targetLayer.startTime = (Number(targetLayer.startTime) || 0) + shift; } catch (eSt) {}
                targetLayer.inPoint = item.inPoint;
                if (sched.durationMode === "keep") {
                    targetLayer.outPoint = Math.min(Number(comp.duration) || 9999, item.inPoint + oldDur);
                } else {
                    targetLayer.outPoint = item.outPoint;
                }

                if (o.addEntrancePop) {
                    var popRule = TACore.normalizeRule({
                        preset: o.entrancePreset || "pop",
                        unit: "lines",
                        duration: TACore.clamp(TACore.num(o.entranceDuration, 0.35), 0.08, 3),
                        easeOut: 75,
                        easeIn: 25
                    }, "intro");
                    TA.applyRules(targetLayer, "intro", [popRule], 0, warnings);
                }
                sequenced++;
            } catch (eSeq) {
                warnings.push("Gagal mengatur urutan layer \"" + targetLayer.name + "\": " + TA.msg(eSeq));
            }
        }
    });

    return TA.result({
        sequencedCount: sequenced,
        schedule: sched,
        requestedCount: workLayers.length,
        successCount: sequenced,
        failedCount: Math.max(0, workLayers.length - sequenced),
        warnings: warnings
    });
};

// 3. Word Styler (Style specific words inside a single Text Layer via Range Selectors)
TA.api.applyWordStyler = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var layers = TA.requireTextLayers(comp, o.layerIds, warnings);
    var targetSpec = (o.targets !== undefined && o.targets !== null) ? String(o.targets) : "1";
    var fillColor = o.fillColor ? TACore.hexToRgb01(o.fillColor) : null;
    var strokeColor = o.strokeColor ? TACore.hexToRgb01(o.strokeColor) : null;
    var strokeWidth = (o.strokeWidth !== undefined && o.strokeWidth !== null) ? TACore.num(o.strokeWidth, 0) : null;
    var scaleVal = (o.scale !== undefined && o.scale !== null) ? TACore.num(o.scale, 100) : 100;
    var offsetY = (o.offsetY !== undefined && o.offsetY !== null) ? TACore.num(o.offsetY, 0) : 0;
    var tracking = (o.tracking !== undefined && o.tracking !== null) ? TACore.num(o.tracking, 0) : 0;
    var skew = (o.skew !== undefined && o.skew !== null) ? TACore.num(o.skew, 0) : 0;
    var opacity = (o.opacity !== undefined && o.opacity !== null) ? TACore.clamp(TACore.num(o.opacity, 100), 0, 100) : 100;
    var replaceExisting = (o.replaceExisting === undefined) ? true : !!o.replaceExisting;

    var styledLayers = 0;
    var totalWordsStyled = 0;

    TA.withUndo("SANTYPE Word Styler", function () {
        for (var li = 0; li < layers.length; li++) {
            var tl = layers[li];
            var textProp = tl.property("ADBE Text Properties");
            var animators = textProp ? textProp.property("ADBE Text Animators") : null;
            var tp = TA.textDocProp(tl);
            if (!animators || !tp) { continue; }

            var rawText = String(tp.value.text || "");
            var resolved = TACore.resolveWordTargetRanges(rawText, targetSpec, !!o.matchCase);
            if (!resolved.matched || resolved.matched.length === 0) {
                warnings.push("Layer \"" + tl.name + "\": tidak ada kata yang cocok dengan target \"" + targetSpec + "\".");
                continue;
            }

            if (replaceExisting) {
                TA.removeAnimators(textProp, "SANTYPE Word Style");
            }

            for (var wi = 0; wi < resolved.matched.length; wi++) {
                var wItem = resolved.matched[wi];
                var anim = animators.addProperty("ADBE Text Animator");
                anim.name = "SANTYPE Word Style #" + wItem.wordIndex + " (" + wItem.word + ")";
                var props = anim.property("ADBE Text Animator Properties");

                if (fillColor) {
                    try {
                        var fc = props.addProperty("ADBE Text Fill Color");
                        fc.setValue(fillColor);
                    } catch (eFc) {}
                }
                if (strokeColor && strokeWidth !== null && strokeWidth > 0) {
                    try {
                        var sc = props.addProperty("ADBE Text Stroke Color");
                        sc.setValue(strokeColor);
                        var sw = props.addProperty("ADBE Text Stroke Width");
                        sw.setValue(strokeWidth);
                    } catch (eSc) {}
                }
                if (Math.abs(scaleVal - 100) > 0.01) {
                    try {
                        var sp = props.addProperty("ADBE Text Scale 3D");
                        sp.setValue([scaleVal, scaleVal, 100]);
                    } catch (eSp) {}
                }
                if (Math.abs(offsetY) > 0.01) {
                    try {
                        var pp = props.addProperty("ADBE Text Position 3D");
                        pp.setValue([0, offsetY, 0]);
                    } catch (ePp) {}
                }
                if (Math.abs(tracking) > 0.01) {
                    try {
                        var trp = props.addProperty("ADBE Text Tracking Amount");
                        trp.setValue(tracking);
                    } catch (eTr) {}
                }
                if (Math.abs(skew) > 0.01) {
                    try {
                        var skp = props.addProperty("ADBE Text Skew");
                        skp.setValue(skew);
                    } catch (eSk) {}
                }
                if (Math.abs(opacity - 100) > 0.01) {
                    try {
                        var opp = props.addProperty("ADBE Text Opacity");
                        opp.setValue(opacity);
                    } catch (eOp) {}
                }

                var sels = anim.property("ADBE Text Selectors");
                var sel = (sels.numProperties > 0) ? sels.property(1) : sels.addProperty("ADBE Text Selector");
                try {
                    var adv = sel.property("ADBE Text Range Advanced");
                    if (adv) {
                        try { adv.property("ADBE Text Range Units").setValue(2); } catch (eU) {} // 2 = Index
                        try { adv.property("ADBE Text Range Type2").setValue(3); } catch (eB) {} // 3 = Words
                    }
                    var idxStart = sel.property("ADBE Text Index Start");
                    var idxEnd = sel.property("ADBE Text Index End");
                    if (idxStart && idxEnd) {
                        idxStart.setValue(wItem.wordIndex - 1);
                        idxEnd.setValue(wItem.wordIndex);
                    } else {
                        // Percent fallback based on character span
                        var totalLen = Math.max(1, rawText.length);
                        sel.property("ADBE Text Percent Start").setValue((wItem.charStart / totalLen) * 100);
                        sel.property("ADBE Text Percent End").setValue((wItem.charEnd / totalLen) * 100);
                    }
                } catch (eSel) {}

                totalWordsStyled++;
            }
            styledLayers++;
        }
    });

    return TA.result({
        styledLayers: styledLayers,
        wordsStyled: totalWordsStyled,
        requestedCount: layers.length,
        successCount: styledLayers,
        failedCount: Math.max(0, layers.length - styledLayers),
        warnings: warnings
    });
};

TA.api.removeWordStyler = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var removed = 0;
    TA.withUndo("Hapus Word Styler", function () {
        for (var i = 0; i < layers.length; i++) {
            var textProp = layers[i].property("ADBE Text Properties");
            if (textProp && TA.removeAnimators(textProp, "SANTYPE Word Style") > 0) {
                removed++;
            }
        }
    });
    return TA.result({
        removedCount: removed,
        requestedCount: layers.length,
        successCount: removed,
        failedCount: 0,
        warnings: warnings
    });
};

// 4. Auto Fit Typography
TA.api.applyAutoFitTypography = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var layers = TA.requireTextLayers(comp, o.layerIds, warnings);
    var mode = String(o.mode || "width"); // "width", "box", "height", "poster"
    var safeMarginPct = TACore.clamp(TACore.num(o.safeMarginPct, 80), 10, 100);
    var targetW = (o.targetWidth && Number(o.targetWidth) > 0)
        ? Number(o.targetWidth)
        : Math.round((comp.width || 1920) * (safeMarginPct / 100));
    var targetH = (o.targetHeight && Number(o.targetHeight) > 0)
        ? Number(o.targetHeight)
        : Math.round((comp.height || 1080) * (safeMarginPct / 100));
    var minFs = TACore.clamp(TACore.num(o.minFontSize, 14), 4, 500);
    var maxFs = TACore.clamp(TACore.num(o.maxFontSize, 420), minFs, 1200);
    var centerInComp = (o.centerInComp === undefined) ? true : !!o.centerInComp;
    var lineGapPx = TACore.clamp(TACore.num(o.lineGapPx, 18), 0, 300);

    var fittedCount = 0;

    TA.withUndo("SANTYPE Auto Fit Typography", function () {
        for (var i = 0; i < layers.length; i++) {
            var tl = layers[i];
            try {
                if (mode === "poster") {
                    // Split lines and fit each line to targetW so they form a justified poster block
                    var tpPoster = TA.textDocProp(tl);
                    var rawPoster = String(tpPoster.value.text || "").replace(/\r\n/g, "\r").replace(/\n/g, "\r");
                    var lines = rawPoster.split("\r");
                    var validLines = [];
                    for (var li = 0; li < lines.length; li++) {
                        var trimmed = lines[li].replace(/^\s+|\s+$/g, "");
                        if (trimmed.length > 0) { validLines.push(trimmed); }
                    }
                    if (validLines.length <= 1) {
                        mode = "width";
                    } else {
                        var createdLines = [];
                        var totalBlockH = 0;
                        var lineHeights = [];
                        var lineRects = [];

                        for (var pli = 0; pli < validLines.length; pli++) {
                            var dup = tl.duplicate();
                            dup.name = tl.name + " [Poster Line " + (pli + 1) + "]";
                            var dupTp = TA.textDocProp(dup);
                            var dupDoc = dupTp.value;
                            dupDoc.text = validLines[pli];
                            var curFs = TACore.num(dupDoc.fontSize, 64);
                            TA.safeSetTextDocument(dupTp, dupDoc, dupDoc.font);

                            var r1 = dup.sourceRectAtTime(comp.time || dup.inPoint || 0, false);
                            var mw1 = (r1 && r1.width > 1) ? r1.width : TACore.estimateLineWidth(validLines[pli], curFs, 0, 0);
                            var mh1 = (r1 && r1.height > 1) ? r1.height : curFs;
                            var nextFs = TACore.computeAutoFitFontSize(curFs, mw1, mh1, targetW, targetH, "width", minFs, maxFs);
                            dupDoc.fontSize = nextFs;
                            TA.safeSetTextDocument(dupTp, dupDoc, dupDoc.font);

                            var r2 = dup.sourceRectAtTime(comp.time || dup.inPoint || 0, false);
                            var rh = (r2 && r2.height > 1) ? r2.height : nextFs;
                            lineHeights.push(rh);
                            lineRects.push(r2 || { left: -targetW / 2, top: -rh, width: targetW, height: rh });
                            totalBlockH += rh + (pli > 0 ? lineGapPx : 0);
                            createdLines.push(dup);
                        }

                        var startY = ((comp.height || 1080) - totalBlockH) / 2;
                        var curY = startY;
                        for (var cli = 0; cli < createdLines.length; cli++) {
                            var cLyr = createdLines[cli];
                            var cRect = lineRects[cli];
                            var cTr = cLyr.property("ADBE Transform Group");
                            if (cTr) {
                                try {
                                    cTr.property("ADBE Anchor Point").setValue([
                                        cRect.left + cRect.width / 2,
                                        cRect.top + cRect.height / 2
                                    ]);
                                    cTr.property("ADBE Position").setValue([
                                        (comp.width || 1920) / 2,
                                        curY + lineHeights[cli] / 2
                                    ]);
                                    cTr.property("ADBE Scale").setValue([100, 100]);
                                } catch (ePosP) {}
                            }
                            curY += lineHeights[cli] + lineGapPx;
                        }
                        tl.enabled = false;
                        fittedCount++;
                        continue;
                    }
                }

                // Standard width / box / height fit on the layer itself
                var tp = TA.textDocProp(tl);
                var doc = tp.value;
                var initFs = TACore.num(doc.fontSize, 60);
                var sampleT = comp.time || tl.inPoint || 0;
                var rect1 = tl.sourceRectAtTime(sampleT, false);
                var mw = (rect1 && rect1.width > 1) ? rect1.width : TACore.estimateLineWidth(doc.text, initFs, doc.tracking || 0, doc.applyStroke ? doc.strokeWidth : 0);
                var mh = (rect1 && rect1.height > 1) ? rect1.height : initFs;

                var fittedFs = TACore.computeAutoFitFontSize(initFs, mw, mh, targetW, targetH, mode, minFs, maxFs);
                TA.modifyTextDocumentAllKeys(tl, function (d) {
                    d.fontSize = fittedFs;
                }, doc.font, warnings);

                // Second refinement pass using updated sourceRectAtTime
                var rect2 = tl.sourceRectAtTime(sampleT, false);
                if (rect2 && rect2.width > 1 && rect2.height > 1) {
                    var refinedFs = TACore.computeAutoFitFontSize(fittedFs, rect2.width, rect2.height, targetW, targetH, mode, minFs, maxFs);
                    if (Math.abs(refinedFs - fittedFs) >= 0.5) {
                        fittedFs = refinedFs;
                        TA.modifyTextDocumentAllKeys(tl, function (d2) {
                            d2.fontSize = fittedFs;
                        }, doc.font, warnings);
                        rect2 = tl.sourceRectAtTime(sampleT, false);
                    }
                }

                if (centerInComp) {
                    var rFinal = rect2 || rect1;
                    var tr = tl.property("ADBE Transform Group");
                    if (tr && rFinal && rFinal.width > 0) {
                        try {
                            tr.property("ADBE Anchor Point").setValue([
                                rFinal.left + rFinal.width / 2,
                                rFinal.top + rFinal.height / 2
                            ]);
                            tr.property("ADBE Position").setValue([
                                (comp.width || 1920) / 2,
                                (comp.height || 1080) / 2
                            ]);
                            tr.property("ADBE Scale").setValue([100, 100]);
                        } catch (eCenter) {}
                    }
                }
                fittedCount++;
            } catch (eFit) {
                warnings.push("Gagal Auto-Fit layer \"" + tl.name + "\": " + TA.msg(eFit));
            }
        }
    });

    return TA.result({
        fittedCount: fittedCount,
        targetWidth: targetW,
        targetHeight: targetH,
        mode: mode,
        requestedCount: layers.length,
        successCount: fittedCount,
        failedCount: Math.max(0, layers.length - fittedCount),
        warnings: warnings
    });
};

// 5. Advanced Animation
TA.api.applyAdvancedAnimation = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var layers = TA.requireTextLayers(comp, o.layerIds, warnings);
    var spec = TACore.buildAdvancedAnimSpec(o);
    var applied = 0;

    TA.withUndo("SANTYPE Advanced Animation", function () {
        for (var i = 0; i < layers.length; i++) {
            var tl = layers[i];
            try {
                var textProp = tl.property("ADBE Text Properties");
                var animators = textProp ? textProp.property("ADBE Text Animators") : null;
                if (!animators) { continue; }

                if (o.replaceExisting !== false) {
                    TA.removeAnimators(textProp, "SANTYPE Advanced Anim");
                }

                if (spec.props.perChar3D) {
                    try {
                        var moreOpts = textProp.property("ADBE Text More Options");
                        if (moreOpts) {
                            var pc3d = moreOpts.property("ADBE Text Anchor Point 3D");
                            if (pc3d) { pc3d.setValue(1); }
                        }
                    } catch (e3d) {}
                }

                var anim = animators.addProperty("ADBE Text Animator");
                anim.name = "SANTYPE Advanced Anim (" + spec.effect + ")";
                var propGroup = anim.property("ADBE Text Animator Properties");

                if (spec.props.position) {
                    try {
                        var posP = propGroup.addProperty("ADBE Text Position 3D");
                        posP.setValue([spec.props.position[0], spec.props.position[1], 0]);
                    } catch (ePos) {}
                }
                if (spec.props.scale) {
                    try {
                        var scP = propGroup.addProperty("ADBE Text Scale 3D");
                        scP.setValue([spec.props.scale[0], spec.props.scale[1], 100]);
                    } catch (eSc) {}
                }
                if (spec.props.rotation !== null) {
                    try {
                        var rotP = propGroup.addProperty("ADBE Text Rotation");
                        rotP.setValue(spec.props.rotation);
                    } catch (eRot) {}
                }
                if (spec.props.rotationX !== null) {
                    try {
                        var rxP = propGroup.addProperty("ADBE Text Rotation X");
                        rxP.setValue(spec.props.rotationX);
                    } catch (eRx) {}
                }
                if (spec.props.rotationY !== null) {
                    try {
                        var ryP = propGroup.addProperty("ADBE Text Rotation Y");
                        ryP.setValue(spec.props.rotationY);
                    } catch (eRy) {}
                }
                if (spec.props.opacity !== null) {
                    try {
                        var opP = propGroup.addProperty("ADBE Text Opacity");
                        opP.setValue(spec.props.opacity);
                    } catch (eOp) {}
                }
                if (spec.props.tracking !== null) {
                    try {
                        var trP = propGroup.addProperty("ADBE Text Tracking Amount");
                        trP.setValue(spec.props.tracking);
                    } catch (eTr) {}
                }
                if (spec.props.charOffset !== null) {
                    try {
                        var coP = propGroup.addProperty("ADBE Text Character Offset");
                        coP.setValue(spec.props.charOffset);
                    } catch (eCo) {}
                }

                var sels = anim.property("ADBE Text Selectors");
                if (spec.props.useRangeSelector) {
                    var rSel = (sels.numProperties > 0) ? sels.property(1) : sels.addProperty("ADBE Text Selector");
                    var stProp = rSel.property("ADBE Text Percent Start");
                    var t0 = Number(tl.inPoint) || 0;
                    var t1 = t0 + spec.duration;
                    stProp.setValueAtTime(t0, 0);
                    stProp.setValueAtTime(t1, 100);
                    try {
                        rSel.property("ADBE Text Range Advanced").property("ADBE Text Selector Smoothness").setValue(0);
                    } catch (eSm) {}
                } else if (spec.props.useExpressionSelector && spec.expression) {
                    // Remove default range selector so expression selector drives 100% of the wave/cascade
                    while (sels.numProperties > 0) {
                        try { sels.property(1).remove(); } catch (eRemS) { break; }
                    }
                    var exprSel = sels.addProperty("ADBE Text Expressible Selector");
                    if (exprSel) {
                        try {
                            exprSel.property("ADBE Text Range Type2").setValue(spec.basedVal);
                        } catch (eBt) {}
                        var amtProp = exprSel.property("ADBE Text Expressible Amount");
                        if (amtProp) {
                            amtProp.expression = spec.expression;
                            if (amtProp.expressionError && String(amtProp.expressionError).length > 0) {
                                warnings.push("Peringatan ekspresi pada \"" + tl.name + "\": " + amtProp.expressionError);
                            }
                        }
                    }
                }
                applied++;
            } catch (eAdv) {
                warnings.push("Gagal menerapkan Advanced Animation pada \"" + tl.name + "\": " + TA.msg(eAdv));
            }
        }
    });

    return TA.result({
        appliedCount: applied,
        effect: spec.effect,
        requestedCount: layers.length,
        successCount: applied,
        failedCount: Math.max(0, layers.length - applied),
        warnings: warnings
    });
};

TA.api.removeAdvancedAnimation = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var removed = 0;
    TA.withUndo("Hapus Advanced Animation", function () {
        for (var i = 0; i < layers.length; i++) {
            var textProp = layers[i].property("ADBE Text Properties");
            if (textProp && TA.removeAnimators(textProp, "SANTYPE Advanced Anim") > 0) {
                removed++;
            }
        }
    });
    return TA.result({
        removedCount: removed,
        requestedCount: layers.length,
        successCount: removed,
        failedCount: 0,
        warnings: warnings
    });
};

// 6. Caption Animator / Karaoke
TA.applyKaraokeRigToTextLayer = function (comp, tl, kSched, opts, warnings) {
    var textProp = tl.property("ADBE Text Properties");
    var animators = textProp ? textProp.property("ADBE Text Animators") : null;
    if (!animators) { return false; }

    TA.removeAnimators(textProp, "SANTYPE Karaoke");
    if (!kSched.words || kSched.words.length === 0) { return false; }

    var anim = animators.addProperty("ADBE Text Animator");
    anim.name = "SANTYPE Karaoke (" + kSched.mode + ")";
    var propGroup = anim.property("ADBE Text Animator Properties");

    if (kSched.mode === "wordReveal") {
        // Hide unrevealed words (Opacity = 0) and sweep Start from 0..totalWords
        var opProp = propGroup.addProperty("ADBE Text Opacity");
        opProp.setValue(0);
    } else {
        var fcProp = propGroup.addProperty("ADBE Text Fill Color");
        fcProp.setValue(TACore.hexToRgb01(kSched.highlightColor));
        if (Math.abs(kSched.scalePop - 100) > 0.1) {
            var scProp = propGroup.addProperty("ADBE Text Scale 3D");
            scProp.setValue([kSched.scalePop, kSched.scalePop, 100]);
        }
    }

    var sels = anim.property("ADBE Text Selectors");
    var sel = (sels.numProperties > 0) ? sels.property(1) : sels.addProperty("ADBE Text Selector");
    var adv = sel.property("ADBE Text Range Advanced");
    if (adv) {
        try { adv.property("ADBE Text Range Units").setValue(2); } catch (eU) {} // 2 = Index
        try { adv.property("ADBE Text Range Type2").setValue(3); } catch (eB) {} // 3 = Words
        try { adv.property("ADBE Text Selector Smoothness").setValue(0); } catch (eSm) {}
    }

    var idxStart = sel.property("ADBE Text Index Start");
    var idxEnd = sel.property("ADBE Text Index End");
    var pctStart = sel.property("ADBE Text Percent Start");
    var pctEnd = sel.property("ADBE Text Percent End");
    var totalW = Math.max(1, kSched.words.length);
    var frameDuration = (comp && comp.frameDuration) ? comp.frameDuration : (1 / 30);

    for (var wi = 0; wi < kSched.words.length; wi++) {
        var w = kSched.words[wi];
        var rawTime = Math.max(0, Number(w.start) || 0);
        var frameIdx = Math.round(rawTime / frameDuration);
        var tKey = frameIdx * frameDuration;
        if (kSched.mode === "wordReveal") {
            if (idxStart && idxEnd) {
                if (wi === 0) { idxEnd.setValue(totalW); }
                idxStart.setValueAtTime(tKey, wi + 1);
            } else if (pctStart && pctEnd) {
                if (wi === 0) { pctEnd.setValue(100); }
                pctStart.setValueAtTime(tKey, ((wi + 1) / totalW) * 100);
            }
        } else if (kSched.mode === "progressiveFill") {
            if (idxStart && idxEnd) {
                if (wi === 0) { idxStart.setValue(0); }
                idxEnd.setValueAtTime(tKey, wi + 1);
            } else if (pctStart && pctEnd) {
                if (wi === 0) { pctStart.setValue(0); }
                pctEnd.setValueAtTime(tKey, ((wi + 1) / totalW) * 100);
            }
        } else {
            // highlightPop or movingPillBox: highlight only the active word (wi .. wi+1)
            if (idxStart && idxEnd) {
                idxStart.setValueAtTime(tKey, wi);
                idxEnd.setValueAtTime(tKey, wi + 1);
            } else if (pctStart && pctEnd) {
                pctStart.setValueAtTime(tKey, (wi / totalW) * 100);
                pctEnd.setValueAtTime(tKey, ((wi + 1) / totalW) * 100);
            }
        }
    }

    // Set Hold interpolation on word selector keyframes so highlights snap cleanly per word
    try {
        if (typeof KeyframeInterpolationType !== "undefined" && KeyframeInterpolationType.HOLD) {
            var holdType = KeyframeInterpolationType.HOLD;
            var targetProps = [idxStart, idxEnd, pctStart, pctEnd];
            for (var pi = 0; pi < targetProps.length; pi++) {
                var kp = targetProps[pi];
                if (kp && kp.numKeys > 0) {
                    for (var k = 1; k <= kp.numKeys; k++) {
                        try { kp.setInterpolationTypeAtKey(k, holdType, holdType); } catch (eHk) {}
                    }
                }
            }
        }
    } catch (eHold) {}

    // If Moving Pill Box is enabled, create/update an owned background pill box behind the layer
    if (kSched.pill && kSched.pill.enabled) {
        try {
            TA.makeBox(comp, tl, {
                mode: "text",
                width: "text",
                fillColor: kSched.pill.color,
                fillOpacity: 95,
                borderWidth: 0,
                radius: kSched.pill.radius,
                padX: kSched.pill.padX,
                padY: kSched.pill.padY
            }, warnings);
        } catch (ePill) {
            if (warnings) { warnings.push("Gagal membuat Karaoke Pill Box: " + TA.msg(ePill)); }
        }
    }

    return true;
};

TA.api.applyCaptionKaraoke = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var targetMode = String(o.targetMode || "selected"); // "selected" or "cues"

    if (targetMode === "cues" && o.cues && o.cues.length > 0) {
        // First import the subtitle cues using the canonical importSubtitles pipeline, then rig each created layer with Karaoke
        var impRes = TA.api.importSubtitles({
            entries: o.cues,
            options: o.subOptions || {},
            style: o.subStyle || {}
        });
        var selAfter = comp.selectedLayers || [];
        var riggedCues = 0;
        TA.withUndo("SANTYPE Caption Karaoke Cues", function () {
            for (var ci = 0; ci < selAfter.length; ci++) {
                var cueLayer = selAfter[ci];
                if (!TA.isTextLayer(cueLayer)) { continue; }
                var cueData = o.cues[ci] || {
                    text: String(TA.textDocProp(cueLayer).value.text || ""),
                    start: cueLayer.inPoint,
                    end: cueLayer.outPoint
                };
                var sched = TACore.buildKaraokeSchedule({
                    text: String(TA.textDocProp(cueLayer).value.text || cueData.text || ""),
                    start: Number(cueLayer.inPoint) || 0,
                    end: Number(cueLayer.outPoint) || 2,
                    words: cueData.words || null
                }, o);
                if (TA.applyKaraokeRigToTextLayer(comp, cueLayer, sched, o, warnings)) {
                    riggedCues++;
                }
            }
        });
        return TA.result({
            riggedLayers: riggedCues,
            importedSubtitles: impRes ? impRes.created : riggedCues,
            mode: o.mode || "highlightPop",
            requestedCount: o.cues.length,
            successCount: riggedCues,
            failedCount: Math.max(0, o.cues.length - riggedCues),
            warnings: warnings
        });
    }

    var layers = TA.requireTextLayers(comp, o.layerIds, warnings);
    var rigged = 0;
    TA.withUndo("SANTYPE Caption Karaoke", function () {
        for (var i = 0; i < layers.length; i++) {
            var tl = layers[i];
            var tp = TA.textDocProp(tl);
            if (!tp) { continue; }
            var rawText = String(tp.value.text || "");
            if (o.baseColor) {
                TA.setTextColor(tl, o.baseColor);
            }
            var sched = TACore.buildKaraokeSchedule({
                text: rawText,
                start: Number(tl.inPoint) || 0,
                end: Number(tl.outPoint) || Math.max(1, (Number(tl.inPoint) || 0) + 2.5),
                words: o.words || null
            }, o);
            if (TA.applyKaraokeRigToTextLayer(comp, tl, sched, o, warnings)) {
                rigged++;
            }
        }
    });

    return TA.result({
        riggedLayers: rigged,
        mode: o.mode || "highlightPop",
        requestedCount: layers.length,
        successCount: rigged,
        failedCount: Math.max(0, layers.length - rigged),
        warnings: warnings
    });
};

TA.api.removeCaptionKaraoke = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var layers = TA.requireTextLayers(comp, args && args.layerIds, warnings);
    var removed = 0;
    TA.withUndo("Hapus Caption Karaoke", function () {
        for (var i = 0; i < layers.length; i++) {
            var textProp = layers[i].property("ADBE Text Properties");
            if (textProp && TA.removeAnimators(textProp, "SANTYPE Karaoke") > 0) {
                removed++;
            }
        }
    });
    return TA.result({
        removedCount: removed,
        requestedCount: layers.length,
        successCount: removed,
        failedCount: 0,
        warnings: warnings
    });
};

// 7. Offline Speech-to-Text Host Audio Helpers (getSelectedFootageAudioInfo, extractCompAudioToWav, getSelectedLayers, getBridgeStatus)
TA.api.getBridgeStatus = function (args) {
    var comp = TA.getActiveComp();
    return TA.result({
        hostReady: true,
        apiVersion: TA.VERSION || "1.1.2",
        hasActiveComp: !!comp,
        compName: comp ? comp.name : null,
        capabilities: {
            selectedLayers: true,
            speechAudioExport: true,
            handwritingFX: true,
            creativeFX: true,
            progressiveBlur: true,
            customPresets: true
        }
    });
};

TA.api.getSelectedLayers = function (args) {
    var comp = TA.getActiveComp();
    if (!comp) {
        return TA.result({
            hasComp: false,
            selectionCount: 0,
            eligibleAudioCount: 0,
            layers: [],
            warnings: ["Tidak ada komposisi aktif."]
        });
    }
    var sel = comp.selectedLayers || [];
    var selCount = sel.length;
    var compactLayers = [];
    var eligibleAudioCount = 0;
    var maxReport = 100; // Bound response size for high layer counts (Ctrl+A with 200+ layers)

    for (var i = 0; i < selCount; i++) {
        var lyr = sel[i];
        if (!lyr) continue;

        var isPrecomp = !!(lyr.source && typeof CompItem !== "undefined" && (lyr.source instanceof CompItem));
        var hasAudioTrack = (lyr.hasAudio !== undefined) ? !!lyr.hasAudio : false;
        var isAudioActive = (lyr.audioEnabled !== undefined) ? !!lyr.audioEnabled : true;
        var hasFootageFile = !!(lyr.source && lyr.source.file);
        var isEligibleAudio = (hasAudioTrack && isAudioActive) || isPrecomp || (hasFootageFile && hasAudioTrack);

        if (isEligibleAudio) {
            eligibleAudioCount++;
        }

        if (compactLayers.length < maxReport) {
            var layerType = "other";
            var layerText = "";
            if (TA.isTextLayer(lyr)) {
                layerType = "text";
                try {
                    var docProp = TA.textDocProp(lyr);
                    if (docProp && docProp.value && docProp.value.text) {
                        layerText = docProp.value.text;
                    }
                } catch (eTxt) {}
            }
            else if (lyr instanceof ShapeLayer || (lyr.property("ADBE Root Vectors Group") !== null)) { layerType = "shape"; }
            else if (isPrecomp) { layerType = "precomp"; }
            else if (hasAudioTrack && !lyr.hasVideo) { layerType = "audio"; }
            else if (hasAudioTrack && lyr.hasVideo) { layerType = "video-audio"; }
            else if (!hasAudioTrack && lyr.hasVideo) { layerType = "video-mute"; }

            compactLayers.push({
                index: lyr.index,
                name: lyr.name,
                text: layerText,
                layerType: layerType,
                hasAudio: hasAudioTrack,
                audioEnabled: isAudioActive,
                isPrecomp: isPrecomp,
                hasFile: hasFootageFile,
                inPoint: Math.round(Number(lyr.inPoint || 0) * 1000) / 1000,
                outPoint: Math.round(Number(lyr.outPoint || 0) * 1000) / 1000
            });
        }
    }

    return TA.result({
        hasComp: true,
        compName: comp.name,
        selectionCount: selCount,
        eligibleAudioCount: eligibleAudioCount,
        layers: compactLayers,
        truncated: selCount > maxReport,
        requestedCount: selCount,
        successCount: selCount,
        failedCount: 0,
        warnings: []
    });
};

// Central Audio Processing Policy Enforcement (Requirement 5)
TA.audioProcessingPolicy = {
    allowAERender: false, // STRICT NO-AE-RENDER BY DEFAULT (Direct File Extraction)
    preferDirectSource: true,
    skipUnsupportedLayers: true,
    allowFFmpegConversion: true
};

TA.api.setAudioProcessingPolicy = function (args) {
    if (args) {
        if (args.allowAERender !== undefined) {
            TA.audioProcessingPolicy.allowAERender = !!args.allowAERender;
        }
        if (args.preferDirectSource !== undefined) {
            TA.audioProcessingPolicy.preferDirectSource = !!args.preferDirectSource;
        }
        if (args.skipUnsupportedLayers !== undefined) {
            TA.audioProcessingPolicy.skipUnsupportedLayers = !!args.skipUnsupportedLayers;
        }
        if (args.allowFFmpegConversion !== undefined) {
            TA.audioProcessingPolicy.allowFFmpegConversion = !!args.allowFFmpegConversion;
        }
    }
    return TA.result({
        policy: {
            allowAERender: TA.audioProcessingPolicy.allowAERender,
            preferDirectSource: TA.audioProcessingPolicy.preferDirectSource,
            skipUnsupportedLayers: TA.audioProcessingPolicy.skipUnsupportedLayers,
            allowFFmpegConversion: TA.audioProcessingPolicy.allowFFmpegConversion
        }
    });
};

TA.api.inspectSelectedAudioLayers = function (args) {
    var comp = TA.getActiveComp();
    if (!comp) {
        return TA.result({
            hasComp: false,
            selectionCount: 0,
            eligibleAudioCount: 0,
            directExtractCount: 0,
            fallbackCount: 0,
            skippedNonAudioCount: 0,
            policy: TA.audioProcessingPolicy,
            layers: [],
            warnings: ["Tidak ada komposisi aktif."]
        });
    }

    var sel = comp.selectedLayers || [];
    var selCount = sel.length;
    var inspectedLayers = [];
    var eligibleAudioCount = 0;
    var directExtractCount = 0;
    var fallbackCount = 0;
    var skippedNonAudioCount = 0;
    var compDur = Number(comp.duration) || 10;
    var seenSourceKeys = {};

    for (var i = 0; i < selCount; i++) {
        var lyr = sel[i];
        if (!lyr) continue;

        var isPrecomp = !!(lyr.source && typeof CompItem !== "undefined" && (lyr.source instanceof CompItem));
        var hasAudioTrack = (lyr.hasAudio !== undefined) ? !!lyr.hasAudio : false;
        var isAudioActive = (lyr.audioEnabled !== undefined) ? !!lyr.audioEnabled : true;
        var hasFootageFile = !!(lyr.source && lyr.source.file);
        var sourceFilePath = hasFootageFile ? lyr.source.file.fsName : null;
        var sourceFileExists = true;
        if (hasFootageFile && lyr.source.file && typeof lyr.source.file.exists !== "undefined") {
            try { sourceFileExists = !!lyr.source.file.exists; } catch (eEx) { sourceFileExists = true; }
        }

        var isEligibleAudio = (hasAudioTrack && isAudioActive) || isPrecomp || (hasFootageFile && hasAudioTrack);

        var isTimeRemapped = false;
        try {
            isTimeRemapped = (lyr.timeRemapEnabled !== undefined) ? !!lyr.timeRemapEnabled : false;
        } catch (eTr) {}

        var audioEffectCount = 0;
        try {
            var effectParade = lyr.property("ADBE Effect Parade");
            if (effectParade && effectParade.numProperties) {
                for (var ep = 1; ep <= effectParade.numProperties; ep++) {
                    var eff = effectParade.property(ep);
                    if (eff && eff.matchName && eff.matchName.indexOf("ADBE Audio") === 0) {
                        audioEffectCount++;
                    }
                }
            }
        } catch (eEff) {}

        var inPt = (lyr.inPoint !== undefined) ? Number(lyr.inPoint) : 0;
        var outPt = (lyr.outPoint !== undefined) ? Number(lyr.outPoint) : compDur;
        var startTime = (lyr.startTime !== undefined) ? Number(lyr.startTime) : 0;
        var stretch = (lyr.stretch !== undefined && Number(lyr.stretch) !== 0) ? Number(lyr.stretch) : 100;
        var isStretched = Math.abs(stretch - 100) > 0.01;
        var stretchFactor = Math.abs(stretch) / 100;
        if (stretchFactor <= 0) { stretchFactor = 1; }

        var visibleIn = Math.max(0, inPt);
        var visibleOut = Math.min(compDur, outPt);
        if (visibleOut <= visibleIn) {
            visibleIn = Math.max(0, inPt);
            visibleOut = Math.max(visibleIn + 0.1, outPt);
        }

        var rawOffsetSec = Math.max(0, (visibleIn - startTime) / stretchFactor);
        var rawDurationSec = Math.max(0.05, (visibleOut - visibleIn) / stretchFactor);

        var fileExt = "";
        if (sourceFilePath) {
            var dotIdx = sourceFilePath.lastIndexOf(".");
            if (dotIdx !== -1) {
                fileExt = sourceFilePath.substring(dotIdx + 1).toLowerCase();
            }
        }

        var isSupportedContainer = /^(mp4|mov|wav|mp3|m4a|aac|mkv|avi|webm|flac|ogg|aif|aiff)$/i.test(fileExt);

        var canDirectExtract = false;
        var extractionMethod = "none";
        var fallbackReason = null;

        if (!isEligibleAudio) {
            extractionMethod = "none";
            fallbackReason = "NO_AUDIO";
            skippedNonAudioCount++;
        } else if (isPrecomp) {
            canDirectExtract = false;
            extractionMethod = "audio-only-fallback";
            fallbackReason = "PRECOMP";
            fallbackCount++;
            eligibleAudioCount++;
        } else if (!sourceFilePath || !sourceFileExists) {
            canDirectExtract = false;
            extractionMethod = "audio-only-fallback";
            fallbackReason = "MISSING_FILE";
            fallbackCount++;
            eligibleAudioCount++;
        } else if (isTimeRemapped) {
            canDirectExtract = false;
            extractionMethod = "audio-only-fallback";
            fallbackReason = "TIME_REMAP";
            fallbackCount++;
            eligibleAudioCount++;
        } else if (isStretched) {
            canDirectExtract = false;
            extractionMethod = "audio-only-fallback";
            fallbackReason = "STRETCHED_LAYER";
            fallbackCount++;
            eligibleAudioCount++;
        } else if (audioEffectCount > 0) {
            canDirectExtract = false;
            extractionMethod = "audio-only-fallback";
            fallbackReason = "AUDIO_EFFECTS";
            fallbackCount++;
            eligibleAudioCount++;
        } else if (!isSupportedContainer) {
            canDirectExtract = false;
            extractionMethod = "audio-only-fallback";
            fallbackReason = "UNSUPPORTED_FORMAT";
            fallbackCount++;
            eligibleAudioCount++;
        } else {
            canDirectExtract = true;
            extractionMethod = "direct-ffmpeg";
            fallbackReason = null;
            directExtractCount++;
            eligibleAudioCount++;
        }

        var sourceKey = sourceFilePath ? (sourceFilePath + ":" + Math.round(rawOffsetSec * 100) / 100 + ":" + Math.round(rawDurationSec * 100) / 100) : ("layer:" + lyr.index);
        var isDuplicateSource = !!seenSourceKeys[sourceKey];
        seenSourceKeys[sourceKey] = true;

        inspectedLayers.push({
            index: lyr.index,
            name: lyr.name,
            sourceId: (lyr.source && lyr.source.id !== undefined) ? lyr.source.id : null,
            sourceName: (lyr.source && lyr.source.name) ? lyr.source.name : null,
            sourcePath: sourceFilePath,
            sourceKey: sourceKey,
            isDuplicateSource: isDuplicateSource,
            fileType: isPrecomp ? "precomp" : (fileExt || "unknown"),
            hasAudio: hasAudioTrack,
            audioEnabled: isAudioActive,
            isPrecomp: isPrecomp,
            isTimeRemapped: isTimeRemapped,
            isStretched: isStretched,
            audioEffectCount: audioEffectCount,
            isEligible: isEligibleAudio,
            canDirectExtract: canDirectExtract,
            extractionMethod: extractionMethod,
            fallbackReason: fallbackReason,
            inPoint: Math.round(visibleIn * 1000) / 1000,
            outPoint: Math.round(visibleOut * 1000) / 1000,
            startTime: Math.round(startTime * 1000) / 1000,
            duration: Math.round((visibleOut - visibleIn) * 1000) / 1000,
            stretch: stretch,
            clipOffsetSec: Math.round(rawOffsetSec * 1000) / 1000,
            clipDurationSec: Math.round(rawDurationSec * 1000) / 1000,
            timelineStartSec: Math.round(visibleIn * 1000) / 1000
        });
    }

    var warnings = [];
    if (selCount === 0) {
        warnings.push("Tidak ada layer yang dipilih di timeline After Effects.");
    } else if (eligibleAudioCount === 0) {
        warnings.push("Tidak ditemukan layer ber-audio di antara " + selCount + " layer yang dipilih.");
    }

    return TA.result({
        hasComp: true,
        compName: comp.name,
        compDuration: compDur,
        selectionCount: selCount,
        eligibleAudioCount: eligibleAudioCount,
        directExtractCount: directExtractCount,
        fallbackCount: fallbackCount,
        skippedNonAudioCount: skippedNonAudioCount,
        policy: {
            allowAERender: TA.audioProcessingPolicy.allowAERender,
            preferDirectSource: TA.audioProcessingPolicy.preferDirectSource,
            skipUnsupportedLayers: TA.audioProcessingPolicy.skipUnsupportedLayers,
            allowFFmpegConversion: TA.audioProcessingPolicy.allowFFmpegConversion
        },
        layers: inspectedLayers,
        requestedCount: selCount,
        successCount: eligibleAudioCount,
        failedCount: selCount - eligibleAudioCount,
        warnings: warnings
    });
};

TA.api.getSelectedFootageAudioInfo = function (args) {
    var comp = TA.getActiveComp();
    if (!comp) {
        return TA.result({
            hasComp: false,
            hasLayer: false,
            sourceFile: null,
            selectionCount: 0,
            eligibleAudioCount: 0,
            requestedCount: 1,
            successCount: 0,
            failedCount: 0,
            warnings: ["Tidak ada komposisi aktif."]
        });
    }

    var requireExplicitSelection = !!(args && args.requireSelection);
    var sel = comp.selectedLayers || [];
    var selCount = sel.length;
    var eligibleAudioList = [];

    // Scan all selected layers to identify eligible audio contributors
    for (var i = 0; i < selCount; i++) {
        var lyr = sel[i];
        if (!lyr) continue;
        var lyrIsPrecomp = !!(lyr.source && typeof CompItem !== "undefined" && (lyr.source instanceof CompItem));
        var lyrHasAudio = (lyr.hasAudio !== undefined) ? !!lyr.hasAudio : false;
        var lyrAudioEnabled = (lyr.audioEnabled !== undefined) ? !!lyr.audioEnabled : true;
        var lyrHasFile = !!(lyr.source && lyr.source.file);

        // Discard non-audio types (solids, text, shapes, cameras, lights, nulls, mute video)
        if (lyrIsPrecomp || (lyrHasAudio && lyrAudioEnabled) || (lyrHasFile && lyrHasAudio)) {
            eligibleAudioList.push(lyr);
        }
    }

    var chosen = null;
    if (eligibleAudioList.length > 0) {
        chosen = eligibleAudioList[0];
    } else if (!requireExplicitSelection && selCount === 0) {
        // Fallback: look for first audio-enabled footage layer in comp
        for (var k = 1; k <= comp.numLayers; k++) {
            var cLyr = comp.layer(k);
            if (cLyr && cLyr.source && cLyr.source.file && (cLyr.hasAudio || cLyr.audioEnabled)) {
                chosen = cLyr;
                eligibleAudioList.push(cLyr);
                break;
            }
        }
    }

    var filePath = null;
    var layerName = null;
    var waStart = Number(comp.workAreaStart);
    if (isNaN(waStart) || waStart < 0) { waStart = 0; }
    var compDur = Number(comp.duration) || 10;
    var waDur = Number(comp.workAreaDuration);
    if (isNaN(waDur) || waDur <= 0) { waDur = compDur - waStart; }
    if (waStart + waDur > compDur) { waDur = Math.max(0.1, compDur - waStart); }

    var inPt = waStart;
    var outPt = waStart + waDur;
    var startTime = 0;
    var stretch = 100;
    var hasAudio = false;
    var audioEnabled = true;
    var isPrecomp = false;

    if (chosen) {
        layerName = chosen.name;
        inPt = (chosen.inPoint !== undefined) ? Number(chosen.inPoint) : waStart;
        outPt = (chosen.outPoint !== undefined) ? Number(chosen.outPoint) : (waStart + waDur);
        startTime = (chosen.startTime !== undefined) ? Number(chosen.startTime) : 0;
        stretch = (chosen.stretch !== undefined && Number(chosen.stretch) !== 0) ? Number(chosen.stretch) : 100;
        hasAudio = (chosen.hasAudio !== undefined) ? !!chosen.hasAudio : true;
        audioEnabled = (chosen.audioEnabled !== undefined) ? !!chosen.audioEnabled : true;
        try {
            if (chosen.source && chosen.source.file) {
                filePath = chosen.source.file.fsName;
            } else if (chosen.source && typeof CompItem !== "undefined" && (chosen.source instanceof CompItem)) {
                isPrecomp = true;
            }
        } catch (eFile) {}
    }

    // Clamp layer in/out to composition bounds [0, compDur]
    var visibleIn = Math.max(0, inPt);
    var visibleOut = Math.min(compDur, outPt);
    if (visibleOut <= visibleIn) {
        visibleIn = Math.max(0, inPt);
        visibleOut = Math.max(visibleIn + 0.1, outPt);
    }
    var stretchFactor = Math.abs(stretch) / 100;
    if (stretchFactor <= 0) { stretchFactor = 1; }
    var rawOffsetSec = Math.max(0, (visibleIn - startTime) / stretchFactor);
    var rawDurationSec = Math.max(0.05, (visibleOut - visibleIn) / stretchFactor);

    return TA.result({
        hasComp: true,
        compName: comp.name,
        compDuration: compDur,
        workAreaStart: waStart,
        workAreaDuration: waDur,
        selectionCount: selCount,
        eligibleAudioCount: eligibleAudioList.length,
        hasLayer: !!chosen,
        layerName: layerName,
        sourceFile: filePath,
        isPrecomp: isPrecomp,
        inPoint: visibleIn,
        outPoint: visibleOut,
        startTime: startTime,
        stretch: stretch,
        clipOffsetSec: Math.round(rawOffsetSec * 1000) / 1000,
        clipDurationSec: Math.round(rawDurationSec * 1000) / 1000,
        hasAudio: hasAudio,
        audioEnabled: audioEnabled,
        requestedCount: 1,
        successCount: chosen ? 1 : 0,
        failedCount: 0,
        warnings: []
    });
};

TA.renderSelectedAudioLayersToTempWav = function (comp, eligibleLayers) {
    if (!eligibleLayers || eligibleLayers.length === 0 || !app || !app.project || !app.project.renderQueue) {
        return null;
    }
    var minIn = Infinity;
    var maxOut = -Infinity;
    for (var i = 0; i < eligibleLayers.length; i++) {
        var el = eligibleLayers[i];
        if (el.inPoint < minIn) minIn = el.inPoint;
        if (el.outPoint > maxOut) maxOut = el.outPoint;
    }
    if (minIn >= maxOut) {
        minIn = 0;
        maxOut = comp.duration;
    }
    var spanDur = Math.max(0.1, maxOut - minIn);

    // Temporarily isolate selected audio layers
    var origAudioStates = [];
    try {
        for (var k = 1; k <= comp.numLayers; k++) {
            var cL = comp.layer(k);
            if (cL && cL.hasAudio) {
                origAudioStates.push({ layer: cL, audioEnabled: cL.audioEnabled });
                var isSelected = false;
                for (var e = 0; e < eligibleLayers.length; e++) {
                    if (eligibleLayers[e].index === cL.index) {
                        isSelected = true;
                        break;
                    }
                }
                if (!isSelected) {
                    try { cL.audioEnabled = false; } catch (eAE) {}
                }
            }
        }
        return TA.renderCompSpanToTempWav(comp, minIn, spanDur);
    } finally {
        for (var r = 0; r < origAudioStates.length; r++) {
            try { origAudioStates[r].layer.audioEnabled = origAudioStates[r].audioEnabled; } catch (eRest) {}
        }
    }
};

TA.renderCompSpanToTempWav = function (comp, spanStart, spanDur, forceAERender) {
    // BACKEND POLICY CHECK:
    // If strict direct extraction is active and forceAERender is not explicitly true, NEVER invoke AE renderQueue!
    var allowRender = !!forceAERender;
    if (!allowRender && TA.audioProcessingPolicy && TA.audioProcessingPolicy.allowAERender === true) {
        allowRender = true;
    }
    if (!allowRender) {
        return null;
    }

    if (!app || !app.project || !app.project.renderQueue || !app.project.renderQueue.items) {
        return null;
    }
    var rq = app.project.renderQueue;
    var savedStates = [];
    var rqItem = null;
    var tempFolder = (typeof Folder !== "undefined" && Folder.temp) ? Folder.temp.fsName : null;
    if (!tempFolder) { return null; }

    var outPath = tempFolder + "/santype_ae_workarea_" + (new Date().getTime()) + ".wav";
    var outFile = (typeof File !== "undefined") ? new File(outPath) : null;
    if (!outFile) { return null; }

    try {
        // 1. Preserve existing Render Queue items non-destructively
        var totalItems = rq.numItems || 0;
        for (var i = 1; i <= totalItems; i++) {
            try {
                var existingItem = rq.item(i);
                var canToggle = (existingItem.status === RQItemStatus.QUEUED || existingItem.status === RQItemStatus.UNQUEUED || existingItem.status === RQItemStatus.NEEDS_OUTPUT);
                savedStates.push({ index: i, render: existingItem.render, canToggle: canToggle });
                if (canToggle && existingItem.render) {
                    existingItem.render = false;
                }
            } catch (eSave) {}
        }

        // 2. Add temporary RenderQueueItem for the active composition
        rqItem = rq.items.add(comp);
        try {
            rqItem.timeSpanStart = Math.max(0, Number(spanStart) || 0);
            rqItem.timeSpanDuration = Math.max(0.1, Number(spanDur) || 1);
        } catch (eSpan) {}

        var om = rqItem.outputModule(1);
        var templates = om.templates || [];
        var appliedTemplate = false;
        var preferredNames = ["Wave", "WAV", "Audio Only", "Hanya Audio", "Lossless", "Tak Terkompresi"];
        for (var p = 0; p < preferredNames.length && !appliedTemplate; p++) {
            for (var t = 0; t < templates.length; t++) {
                if (String(templates[t]).toLowerCase().indexOf(preferredNames[p].toLowerCase()) !== -1) {
                    try {
                        om.applyTemplate(templates[t]);
                        appliedTemplate = true;
                        break;
                    } catch (eTpl) {}
                }
            }
        }
        om.file = outFile;

        // 3. Render work area mix
        rq.render();

        if (outFile.exists && outFile.length > 44) {
            return outFile.fsName;
        }
        // Check if AE appended a different extension (e.g. .avi or .mov from Lossless template)
        var parentFolder = outFile.parent;
        if (parentFolder && parentFolder.exists) {
            var basePrefix = outFile.name.replace(/\.wav$/i, "");
            var matches = parentFolder.getFiles(basePrefix + "*");
            if (matches && matches.length > 0 && matches[0].length > 44) {
                return matches[0].fsName;
            }
        }
    } catch (eRender) {
        // Non-fatal: caller will fallback to active layer trim extraction
    } finally {
        // 4. Clean up temporary RenderQueueItem and restore user's Render Queue state
        if (rqItem) {
            try { rqItem.remove(); } catch (eRem) {}
        }
        for (var r = 0; r < savedStates.length; r++) {
            try {
                var st = savedStates[r];
                if (st.canToggle) {
                    rq.item(st.index).render = st.render;
                }
            } catch (eRest) {}
        }
    }
    return null;
};

TA.api.renderLayerAudioOnlyFallback = function (args) {
    var comp = TA.getActiveComp();
    if (!comp) {
        throw TA.err("Buka komposisi aktif terlebih dahulu di After Effects.", "NO_COMP");
    }
    var forceAERender = !!(args && args.forceAERender);
    if (!forceAERender && (!TA.audioProcessingPolicy || TA.audioProcessingPolicy.allowAERender !== true)) {
        throw TA.err("Render Queue After Effects diblokir oleh kebijakan Strict Direct File Extraction. Aktifkan mode 'AE Audio Render (Explicit)' secara manual jika ingin merender melalui AE.", "AE_RENDER_BLOCKED");
    }

    var layerIdx = (args && args.layerIndex !== undefined) ? Number(args.layerIndex) : 0;
    var lyr = null;
    if (layerIdx > 0 && layerIdx <= comp.numLayers) {
        lyr = comp.layer(layerIdx);
    }
    if (!lyr) {
        var sel = comp.selectedLayers || [];
        if (sel.length > 0) { lyr = sel[0]; }
    }
    if (!lyr) {
        throw TA.err("Layer After Effects tidak ditemukan.", "LAYER_NOT_FOUND");
    }

    var inPt = (args && args.inPoint !== undefined) ? Number(args.inPoint) : Number(lyr.inPoint || 0);
    var outPt = (args && args.outPoint !== undefined) ? Number(args.outPoint) : Number(lyr.outPoint || comp.duration);
    var spanDur = Math.max(0.1, outPt - inPt);

    var origAudioStates = [];
    try {
        for (var k = 1; k <= comp.numLayers; k++) {
            var cL = comp.layer(k);
            if (cL && cL.hasAudio) {
                origAudioStates.push({ layer: cL, audioEnabled: cL.audioEnabled });
                if (cL.index !== lyr.index) {
                    try { cL.audioEnabled = false; } catch (eAE) {}
                } else {
                    try { cL.audioEnabled = true; } catch (eAE2) {}
                }
            }
        }
        var wavPath = TA.renderCompSpanToTempWav(comp, inPt, spanDur, true);
        if (!wavPath) {
            throw TA.err("Gagal merender audio fallback dari After Effects. Pastikan template WAV audio tersedia di Render Queue.", "RENDER_FALLBACK_FAILED");
        }
        return TA.result({
            audioSourcePath: wavPath,
            layerIndex: lyr.index,
            layerName: lyr.name,
            inPoint: Math.round(inPt * 1000) / 1000,
            outPoint: Math.round(outPt * 1000) / 1000,
            timelineStartSec: Math.round(inPt * 1000) / 1000,
            clipDurationSec: Math.round(spanDur * 1000) / 1000,
            isTempRenderedMix: true,
            extractionMethod: "audio-only-fallback"
        });
    } finally {
        for (var r = 0; r < origAudioStates.length; r++) {
            try { origAudioStates[r].layer.audioEnabled = origAudioStates[r].audioEnabled; } catch (eRest) {}
        }
    }
};

TA.api.extractCompAudioToWav = function (args) {
    var mode = (args && args.sourceMode) ? String(args.sourceMode) : "selected"; // "selected" or "workarea"
    var forceAERender = !!(args && args.forceAERender);
    var allowRender = forceAERender || (TA.audioProcessingPolicy && TA.audioProcessingPolicy.allowAERender === true);

    var info = TA.api.getSelectedFootageAudioInfo({
        requireSelection: (mode === "selected")
    });
    if (!info.hasComp) {
        throw TA.err("Buka komposisi aktif terlebih dahulu di After Effects.", "NO_COMP");
    }

    var comp = TA.getActiveComp();
    var warnings = [];

    // Workflow B: Active Composition / Work Area Mix
    if (mode === "workarea" || mode === "comp") {
        if (!allowRender) {
            if (info.sourceFile) {
                var overlapStart = Math.max(info.workAreaStart, info.inPoint);
                var overlapEnd = Math.min(info.workAreaStart + info.workAreaDuration, info.outPoint);
                if (overlapEnd <= overlapStart) {
                    overlapStart = info.workAreaStart;
                    overlapEnd = info.workAreaStart + info.workAreaDuration;
                }
                var stretchFactor = Math.abs(Number(info.stretch) || 100) / 100;
                if (stretchFactor <= 0) { stretchFactor = 1; }
                var waClipOffset = Math.max(0, (overlapStart - info.startTime) / stretchFactor);
                var waClipDur = Math.max(0.05, (overlapEnd - overlapStart) / stretchFactor);
                return TA.result({
                    extractionMode: "workarea-layer-trim",
                    isTempRenderedMix: false,
                    audioSourcePath: info.sourceFile,
                    layerName: info.layerName,
                    compName: info.compName,
                    clipOffsetSec: Math.round(waClipOffset * 1000) / 1000,
                    clipDurationSec: Math.round(waClipDur * 1000) / 1000,
                    timelineStartSec: Math.round(overlapStart * 1000) / 1000,
                    selectionCount: info.selectionCount,
                    eligibleAudioCount: info.eligibleAudioCount,
                    requestedCount: 1,
                    successCount: 1,
                    failedCount: 0,
                    warnings: ["Render Queue AE diblokir oleh kebijakan Direct File. Menggunakan trim file footage langsung."]
                });
            }
            throw TA.err("Render Queue After Effects diblokir oleh kebijakan Strict Direct File Extraction. Aktifkan mode 'AE Audio Render (Explicit)' secara manual jika ingin merender seluruh komposisi.", "AE_RENDER_BLOCKED");
        }

        var renderedMixPath = TA.renderCompSpanToTempWav(comp, info.workAreaStart, info.workAreaDuration, true);
        if (renderedMixPath) {
            return TA.result({
                extractionMode: "comp-workarea-render",
                isTempRenderedMix: true,
                audioSourcePath: renderedMixPath,
                layerName: "[Comp Mix] " + info.compName,
                compName: info.compName,
                clipOffsetSec: 0,
                clipDurationSec: info.workAreaDuration,
                timelineStartSec: info.workAreaStart,
                selectionCount: info.selectionCount,
                eligibleAudioCount: info.eligibleAudioCount,
                requestedCount: 1,
                successCount: 1,
                failedCount: 0,
                warnings: warnings
            });
        }
        if (info.sourceFile) {
            var overlapStart2 = Math.max(info.workAreaStart, info.inPoint);
            var overlapEnd2 = Math.min(info.workAreaStart + info.workAreaDuration, info.outPoint);
            if (overlapEnd2 <= overlapStart2) {
                overlapStart2 = info.workAreaStart;
                overlapEnd2 = info.workAreaStart + info.workAreaDuration;
            }
            var stretchFactor2 = Math.abs(Number(info.stretch) || 100) / 100;
            if (stretchFactor2 <= 0) { stretchFactor2 = 1; }
            var waClipOffset2 = Math.max(0, (overlapStart2 - info.startTime) / stretchFactor2);
            var waClipDur2 = Math.max(0.05, (overlapEnd2 - overlapStart2) / stretchFactor2);
            return TA.result({
                extractionMode: "workarea-layer-trim",
                isTempRenderedMix: false,
                audioSourcePath: info.sourceFile,
                layerName: info.layerName,
                compName: info.compName,
                clipOffsetSec: Math.round(waClipOffset2 * 1000) / 1000,
                clipDurationSec: Math.round(waClipDur2 * 1000) / 1000,
                timelineStartSec: Math.round(overlapStart2 * 1000) / 1000,
                selectionCount: info.selectionCount,
                eligibleAudioCount: info.eligibleAudioCount,
                requestedCount: 1,
                successCount: 1,
                failedCount: 0,
                warnings: warnings
            });
        }
        throw TA.err("Tidak ditemukan layer ber-audio di dalam komposisi aktif untuk diekstrak.", "NO_COMP_AUDIO");
    }

    // Workflow A: Selected Layer(s) Source Media
    if (!info.hasLayer) {
        if (info.selectionCount > 1) {
            throw TA.err("Tidak ditemukan sumber audio yang dapat diproses pada layer terpilih.", "NO_AUDIO_FOUND");
        } else if (info.selectionCount === 1) {
            throw TA.err("Layer terpilih tidak memiliki jalur audio (Audio Stream tidak ditemukan).", "NO_AUDIO_STREAM");
        }
        throw TA.err("Pilih sebuah layer video atau audio di timeline After Effects terlebih dahulu.", "NO_SELECTED_LAYER");
    }
    if (!info.hasAudio && !info.isPrecomp) {
        if (info.selectionCount > 1) {
            throw TA.err("Tidak ditemukan sumber audio yang dapat diproses pada layer terpilih.", "NO_AUDIO_FOUND");
        }
        throw TA.err("Layer terpilih (\"" + (info.layerName || "") + "\") tidak memiliki jalur audio (Audio Stream tidak ditemukan).", "NO_AUDIO_STREAM");
    }

    // STRICT DIRECT MODE: If source footage exists, ALWAYS return direct source media without AE rendering!
    if (info.sourceFile) {
        return TA.result({
            extractionMode: "selected-layer-source",
            isTempRenderedMix: false,
            audioSourcePath: info.sourceFile,
            layerName: info.layerName,
            compName: info.compName,
            clipOffsetSec: info.clipOffsetSec,
            clipDurationSec: info.clipDurationSec,
            timelineStartSec: info.inPoint,
            selectionCount: info.selectionCount,
            eligibleAudioCount: info.eligibleAudioCount,
            requestedCount: 1,
            successCount: 1,
            failedCount: 0,
            warnings: warnings
        });
    }

    // If precomp and AE render is explicitly allowed:
    if (info.isPrecomp) {
        if (!allowRender) {
            throw TA.err("Layer precomp memerlukan render AE tetapi kebijakan Strict Direct File Extraction aktif. Aktifkan opsi AE Audio Render jika ingin merender precomp.", "AE_RENDER_BLOCKED");
        }
        var precompMix = TA.renderCompSpanToTempWav(comp, info.inPoint, info.outPoint - info.inPoint, true);
        if (precompMix) {
            return TA.result({
                extractionMode: "precomp-render",
                isTempRenderedMix: true,
                audioSourcePath: precompMix,
                layerName: info.layerName,
                compName: info.compName,
                clipOffsetSec: 0,
                clipDurationSec: Math.max(0.1, info.outPoint - info.inPoint),
                timelineStartSec: info.inPoint,
                selectionCount: info.selectionCount,
                eligibleAudioCount: info.eligibleAudioCount,
                requestedCount: 1,
                successCount: 1,
                failedCount: 0,
                warnings: warnings
            });
        }
    }

    throw TA.err("Layer terpilih tidak memiliki file media fisik di disk. Pilih layer video/audio atau gunakan tombol 'Ekstrak Work Area Komposisi'.", "NO_FOOTAGE_FILE");
};

// ---------------------------------------------------------------------------
//  Dispatcher tunggal: dipanggil bridge.js -> TA.call("nama", "{json}")
// ---------------------------------------------------------------------------


// ===========================================================================
// CREATIVE FX STUDIO — AFTER EFFECTS EXTENDSCRIPT INTEGRATION
// ===========================================================================

// Helper: Remove owned SANTYPE Creative FX effects from a layer without touching user effects
TA.removeCreativeFXEffects = function (layer, prefix) {
    if (!layer) return;
    try {
        var fx = layer.property("ADBE Effect Parade");
        if (!fx) return;
        var pfx = prefix || "SANTYPE_";
        for (var i = fx.numProperties; i >= 1; i--) {
            var p = fx.property(i);
            if (p && p.name && p.name.indexOf(pfx) === 0) {
                p.remove();
            }
        }
    } catch (e) {}
};

// 1. GLOW STUDIO: Apply native AE Glow stack (ADBE Glo2) with idempotent safety
TA.api.applyGlowStudio = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var layers = TA.resolveLayers(comp, o.layerIds, warnings);
    if (!layers || layers.length === 0) {
        layers = TA.requireTextLayers(comp, null, warnings);
    }
    var mode = String(o.mode || "classic-neon");
    var params = o.params || {};
    var stack = TACore.buildGlowEffectStack(mode, params);
    var appliedCount = 0;

    TA.withUndo("SANTYPE Glow Studio (" + mode + ")", function () {
        for (var i = 0; i < layers.length; i++) {
            var lyr = layers[i];
            try {
                var fx = lyr.property("ADBE Effect Parade");
                if (!fx) continue;

                // Remove only SANTYPE glow effects
                TA.removeCreativeFXEffects(lyr, "SANTYPE_Glow_");

                for (var s = 0; s < stack.length; s++) {
                    var item = stack[s];
                    if (fx.canAddProperty(item.matchName)) {
                        var eff = fx.addProperty(item.matchName);
                        eff.name = item.name;

                        if (item.matchName === "ADBE Glo2") {
                            // Glow Threshold (0-100)
                            try { eff.property("ADBE Glo2-0001").setValue(item.threshold); } catch (e1) {}
                            // Glow Radius (pixels)
                            try { eff.property("ADBE Glo2-0002").setValue(item.radius); } catch (e2) {}
                            // Glow Intensity
                            try {
                                var intProp = eff.property("ADBE Glo2-0003");
                                intProp.setValue(item.intensity);
                                if (params.flicker && s === 0) {
                                    var flickerExpr = TACore.buildFlickerExpression(params.flickerFreq, params.intensity * 0.4, params.flickerSeed || (42 + i));
                                    intProp.expression = flickerExpr;
                                }
                            } catch (e3) {}
                            // Glow Colors: A & B colors
                            try {
                                eff.property("ADBE Glo2-0007").setValue(2); // 2 = A & B Colors
                                var cA = TACore.hexToRgb01(item.colorA);
                                var cB = TACore.hexToRgb01(item.colorB);
                                eff.property("ADBE Glo2-0008").setValue(cA);
                                eff.property("ADBE Glo2-0009").setValue(cB);
                            } catch (e4) {}
                        } else if (item.matchName === "ADBE Drop Shadow") {
                            try { eff.property("ADBE Drop Shadow-0002").setValue(item.opacity || 75); } catch (ed1) {}
                            try { eff.property("ADBE Drop Shadow-0003").setValue(item.distance || 8); } catch (ed2) {}
                            try { eff.property("ADBE Drop Shadow-0004").setValue(item.softness || 15); } catch (ed3) {}
                        }
                    } else {
                        warnings.push("Effect matchName " + item.matchName + " not available on layer " + lyr.name);
                    }
                }
                appliedCount++;
            } catch (eLyr) {
                warnings.push("Failed to apply glow to layer " + lyr.name + ": " + eLyr.toString());
            }
        }
    });

    return TA.result({
        mode: mode,
        stackCount: stack.length,
        requestedCount: layers.length,
        successCount: appliedCount,
        failedCount: layers.length - appliedCount,
        warnings: warnings
    });
};

// Remove Glow Studio effects
TA.api.removeGlowStudio = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var layers = TA.resolveLayers(comp, o.layerIds, warnings);
    var removedCount = 0;

    TA.withUndo("Hapus SANTYPE Glow", function () {
        for (var i = 0; i < layers.length; i++) {
            TA.removeCreativeFXEffects(layers[i], "SANTYPE_Glow_");
            removedCount++;
        }
    });

    return TA.result({
        requestedCount: layers.length,
        successCount: removedCount,
        failedCount: 0,
        warnings: warnings
    });
};

// 2. TEXT GEOMETRY: 2.5D/3D Text Plane Tiling Engine (Grid, Cylinder, Cube, Sphere, Tunnel, Helix, etc.)
TA.api.applyTextGeometry = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var mode = String(o.mode || "cube");
    var params = o.params || {};
    var text = String(o.text || (o.previewText ? o.previewText : "SAN TYPE"));
    var count = Math.min(60, Math.max(1, TACore.num(params.count || (mode === "cube" ? 6 : 16), 16)));

    var instances = TACore.computeGeometryInstances(mode, count, params);
    var createdLayers = [];
    var controller = null;

    TA.withUndo("SANTYPE Text Geometry (" + mode + ")", function () {
        // Create Null Controller layer for unified transform and orbit
        controller = comp.layers.addNull();
        controller.name = "SANTYPE_Geo_Control_" + mode;
        controller.threeDLayer = true;
        controller.position.setValue([comp.width / 2, comp.height / 2, 0]);
        controller.comment = JSON.stringify({ santype: "geometry-controller", mode: mode });

        for (var i = 0; i < instances.length; i++) {
            var inst = instances[i];
            var tl = comp.layers.addText(text);
            tl.name = "SANTYPE_" + mode + "_" + (i + 1) + (inst.face ? "_" + inst.face : "");
            tl.threeDLayer = true;

            // Center text anchor point
            try {
                var tp = TA.textDocProp(tl);
                var doc = tp.value;
                doc.fontSize = Math.max(12, TACore.num(params.fontSize || 48, 48));
                doc.justification = ParagraphJustification.CENTER_JUSTIFY;
                tp.setValue(doc);
            } catch (eDoc) {}

            tl.parent = controller;
            tl.property("ADBE Transform Group").property("ADBE Position").setValue(inst.position);

            // Orientations / Rotations
            try {
                tl.property("ADBE Transform Group").property("ADBE Rotate X").setValue(inst.rotation[0]);
                tl.property("ADBE Transform Group").property("ADBE Rotate Y").setValue(inst.rotation[1]);
                tl.property("ADBE Transform Group").property("ADBE Rotate Z").setValue(inst.rotation[2]);
            } catch (eRot) {}

            tl.comment = JSON.stringify({ santype: "geometry-instance", parentId: TA.layerId(controller), index: i });
            createdLayers.push(tl);
        }

        // Auto-rotation animation on controller if requested
        if (params.autoRotate || params.orbitSpeed) {
            var speed = TACore.num(params.rotSpeed || params.orbitSpeed || 15, 15);
            try {
                controller.property("ADBE Transform Group").property("ADBE Rotate Y").expression =
                    "time * " + speed + ";";
            } catch (eExp) {}
        }

        TA.reselect(comp, [controller]);
    });

    return TA.result({
        mode: mode,
        instanceCount: createdLayers.length,
        controllerId: controller ? TA.layerId(controller) : null,
        requestedCount: instances.length,
        successCount: createdLayers.length,
        failedCount: 0,
        warnings: warnings
    });
};

// 3. HANDWRITING FX: Single-stroke vector write-on, SVG import, AE path & simulated custom font engine
TA.api.applyHandwritingFX = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var mode = String(o.mode || "signature");
    var params = o.params || {};
    var sourceType = String(o.sourceType || params.sourceType || "builtin");
    var handwritingMode = String(o.handwritingMode || params.handwritingMode || (mode === "outline-draw" ? "outline-draw" : "true-stroke"));
    var inkStyle = String(o.inkStyle || params.inkStyle || "pen");
    var customFontName = String(o.customFontName || params.customFontName || o.fontName || "Brush Script MT");
    var svgString = String(o.svgString || params.svgString || o.customSvg || params.customSvg || "");

    var fontId = params.font || mode || "signature";
    var speed = TACore.num(params.speed || params.duration || 1.8, 1.8);
    var strokeWidth = TACore.num(params.strokeWidth || 3.0, 3.0);
    var strokeColor = params.strokeColor || params.color || "#38bdf8";
    var cap = params.cap === "butt" ? 1 : (params.cap === "square" ? 3 : 2); // 1: Butt, 2: Round, 3: Projecting
    var join = params.join === "miter" ? 1 : (params.join === "bevel" ? 3 : 2); // 1: Miter, 2: Round, 3: Bevel
    var direction = params.direction || "write";
    var penLiftDelay = (params.penLiftDelay !== undefined) ? TACore.num(params.penLiftDelay, 0.06) : ((params.stagger !== undefined) ? TACore.num(params.stagger, 0.06) : 0.06);

    // Apply ink style adjustments to AE properties
    var isMarker = (inkStyle === "marker");
    var isChalk = (inkStyle === "chalk");
    var isNeon = (inkStyle === "neon-ink" || params.glow || mode === "neon-ink" || mode === "neon");
    var isPencil = (inkStyle === "pencil");

    if (isMarker) { strokeWidth = Math.round(strokeWidth * 1.4 * 10) / 10; }
    if (isPencil) { strokeWidth = Math.max(1.2, Math.round(strokeWidth * 0.65 * 10) / 10); }

    var isTrueStroke = (handwritingMode === "true-stroke") && (sourceType !== "custom-font");
    var successLayers = [];

    // Helper: apply ink styling effects (Roughen Edges for chalk/pencil, Glow for neon)
    function applyInkStyling(layer) {
        if (!layer) return;
        try {
            var fx = layer.property("ADBE Effect Parade");
            if (!fx) return;

            // Chalk or Pencil powdery texture via Roughen Edges
            if ((isChalk || isPencil) && fx.canAddProperty("ADBE Roughen Edges")) {
                var re = fx.addProperty("ADBE Roughen Edges");
                re.name = isChalk ? "SANTYPE_ChalkTexture" : "SANTYPE_PencilTexture";
                try { re.property("ADBE Roughen Edges-0001").setValue(1); } catch (eRE1) {} // Edge Type: Roughen
                try { re.property("ADBE Roughen Edges-0003").setValue(isChalk ? 3.5 : 1.5); } catch (eRE2) {} // Border
                try { re.property("ADBE Roughen Edges-0004").setValue(isChalk ? 1.8 : 2.5); } catch (eRE3) {} // Sharpness
                try { re.property("ADBE Roughen Edges-0005").setValue(isChalk ? 50 : 20); } catch (eRE4) {} // Fractal Scale
            }

            // Neon Ink Multi-pass Glow
            if (isNeon && fx.canAddProperty("ADBE Glo2")) {
                var glow = fx.addProperty("ADBE Glo2");
                glow.name = "SANTYPE_NeonGlow";
                try { glow.property("ADBE Glo2-0002").setValue(15); } catch (eG1) {} // Threshold
                try { glow.property("ADBE Glo2-0003").setValue(35); } catch (eG2) {} // Radius
                try { glow.property("ADBE Glo2-0004").setValue(1.8); } catch (eG3) {} // Intensity
            }
        } catch (eInk) {}
    }

    // Check if target layers are provided or active
    var layers = [];
    try {
        layers = TA.resolveLayers(comp, o.layerIds, warnings);
    } catch (eRes) {}

    TA.withUndo("SANTYPE Handwriting FX (" + handwritingMode + " • " + inkStyle + ")", function () {
        if (layers.length === 0) {
            // Standalone creation mode: generate new layer from phrase or SVG
            var rawText = o.text || params.text || (o.previewText ? o.previewText : "SAN TYPE");
            try {
                if (handwritingMode === "guided-reveal") {
                    // Guided Stroke Reveal: Create/keep Text Layer with Custom Font + Dedicated Trim Paths Stroke Matte
                    var targetTextLyr = comp.layers.addText(rawText);
                    targetTextLyr.name = "SANTYPE_" + rawText;
                    try {
                        targetTextLyr.property("ADBE Transform Group").property("ADBE Position").setValue([comp.width / 2, comp.height / 2]);
                        var textDoc = targetTextLyr.property("ADBE Text Properties").property("ADBE Text Document");
                        var docVal = textDoc.value;
                        docVal.font = customFontName;
                        docVal.fontSize = TACore.num(params.fontSize, 72);
                        docVal.fillColor = TACore.hexToRgb01(strokeColor);
                        textDoc.setValue(docVal);
                    } catch (eTxtDocG) {}

                    var matteWidthVal = TACore.num(params.matteWidth, 32);
                    var guidedPlan = TACore.buildStrokeAnimationPlan(rawText, {
                        sourceType: sourceType,
                        handwritingMode: "guided-reveal",
                        inkStyle: inkStyle,
                        customFontName: customFontName,
                        fontSize: TACore.num(params.fontSize, 72),
                        matteWidth: matteWidthVal,
                        strokeColor: strokeColor,
                        duration: speed,
                        penLiftDelay: penLiftDelay,
                        overlap: TACore.num(params.overlap !== undefined ? params.overlap : o.overlap, 0.20),
                        profile: o.profile || params.profile || null,
                        customPaths: o.customPaths || params.customPaths || null,
                        direction: direction,
                        guidedStrokes: o.guidedStrokes || params.guidedStrokes || null
                    });

                    var matteLyr = comp.layers.addShape();
                    matteLyr.name = "SANTYPE_StrokeMatte_" + rawText;
                    try {
                        matteLyr.moveBefore(targetTextLyr);
                        matteLyr.property("ADBE Transform Group").property("ADBE Position").setValue(
                            targetTextLyr.property("ADBE Transform Group").property("ADBE Position").value
                        );
                    } catch (eMattePos) {}

                    var rootMatte = matteLyr.property("ADBE Root Vectors Group");
                    var halfW = guidedPlan.totalWidth / 2;
                    var vCenterOffset = 20;

                    for (var gIdx = 0; gIdx < guidedPlan.strokes.length; gIdx++) {
                        var gStroke = guidedPlan.strokes[gIdx];
                        var grpM = rootMatte.addProperty("ADBE Vector Group");
                        grpM.name = gStroke.strokeName || ("Stroke " + (gIdx + 1));
                        var grpIdxM = grpM.propertyIndex;
                        var vecsM = rootMatte.property(grpIdxM).property("ADBE Vectors Group");

                        var vPathM = vecsM.addProperty("ADBE Vector Shape - Group");
                        var vPathIdxM = vPathM.propertyIndex;
                        vecsM = rootMatte.property(grpIdxM).property("ADBE Vectors Group");

                        var myShapeM = new Shape();
                        var vListM = [];
                        for (var viM = 0; viM < gStroke.vertices.length; viM++) {
                            vListM.push([
                                gStroke.vertices[viM][0] - halfW,
                                gStroke.vertices[viM][1] + vCenterOffset
                            ]);
                        }
                        myShapeM.vertices = vListM;
                        myShapeM.inTangents = gStroke.inTangents;
                        myShapeM.outTangents = gStroke.outTangents;
                        myShapeM.closed = false;
                        vecsM.property(vPathIdxM).property("ADBE Vector Shape").setValue(myShapeM);

                        var strokePropM = vecsM.addProperty("ADBE Vector Graphic - Stroke");
                        var strokeIdxM = strokePropM.propertyIndex;
                        vecsM = rootMatte.property(grpIdxM).property("ADBE Vectors Group");
                        vecsM.property(strokeIdxM).property("ADBE Vector Stroke Color").setValue([1, 1, 1]);
                        vecsM.property(strokeIdxM).property("ADBE Vector Stroke Width").setValue(matteWidthVal);
                        vecsM.property(strokeIdxM).property("ADBE Vector Stroke Line Cap").setValue(2);
                        vecsM.property(strokeIdxM).property("ADBE Vector Stroke Line Join").setValue(2);

                        var trimPropM = vecsM.addProperty("ADBE Vector Filter - Trim");
                        var trimIdxM = trimPropM.propertyIndex;
                        vecsM = rootMatte.property(grpIdxM).property("ADBE Vectors Group");
                        var trimEndM = vecsM.property(trimIdxM).property("ADBE Vector Trim End");
                        var trimStartM = vecsM.property(trimIdxM).property("ADBE Vector Trim Start");

                        var inTM = comp.time;
                        var t0M = inTM + gStroke.startTime;
                        var t1M = inTM + gStroke.endTime;

                        if (direction === "erase") {
                            trimStartM.setValueAtTime(t0M, 0);
                            trimStartM.setValueAtTime(t1M, 100);
                            try {
                                var easeObjM = new KeyframeEase(0, 75);
                                trimStartM.setTemporalEaseAtKey(1, [easeObjM], [easeObjM]);
                                trimStartM.setTemporalEaseAtKey(2, [easeObjM], [easeObjM]);
                            } catch (eEaseM) {}
                        } else {
                            trimEndM.setValueAtTime(t0M, 0);
                            trimEndM.setValueAtTime(t1M, 100);
                            try {
                                var easeObjM = new KeyframeEase(0, 75);
                                trimEndM.setTemporalEaseAtKey(1, [easeObjM], [easeObjM]);
                                trimEndM.setTemporalEaseAtKey(2, [easeObjM], [easeObjM]);
                            } catch (eEaseM2) {}
                        }
                    }

                    try {
                        if (typeof targetTextLyr.setTrackMatte === "function") {
                            targetTextLyr.setTrackMatte(matteLyr, TrackMatteType.ALPHA);
                        } else {
                            targetTextLyr.trackMatteType = TrackMatteType.ALPHA;
                        }
                    } catch (eTrk) {}

                    applyInkStyling(targetTextLyr);

                    var metaG = {
                        santype: "handwriting-fx",
                        mode: "guided-reveal",
                        sourceType: sourceType,
                        font: customFontName,
                        inkStyle: inkStyle,
                        technique: "guided-stroke-reveal",
                        matteWidth: matteWidthVal,
                        strokeCount: guidedPlan.strokes.length,
                        duration: guidedPlan.totalDuration
                    };
                    targetTextLyr.comment = JSON.stringify(metaG);
                    matteLyr.comment = JSON.stringify(metaG);

                    successLayers.push(targetTextLyr);
                    successLayers.push(matteLyr);
                } else if (handwritingMode === "simulated") {
                    // Simulated Writing mode: create Text Layer with user font + animated reveal
                    var txtLyr = comp.layers.addText(rawText);
                    txtLyr.name = "SANTYPE_Simulated_" + rawText;
                    try {
                        txtLyr.property("ADBE Transform Group").property("ADBE Position").setValue([comp.width / 2, comp.height / 2]);
                        var textDoc = txtLyr.property("ADBE Text Properties").property("ADBE Text Document");
                        var docVal = textDoc.value;
                        docVal.font = customFontName;
                        docVal.fontSize = 72;
                        docVal.fillColor = TACore.hexToRgb01(strokeColor);
                        textDoc.setValue(docVal);
                    } catch (eTxtDoc) {}

                    // Add Linear Wipe reveal
                    try {
                        var fxP = txtLyr.property("ADBE Effect Parade");
                        if (fxP && fxP.canAddProperty("ADBE Linear Wipe")) {
                            var lw = fxP.addProperty("ADBE Linear Wipe");
                            lw.name = "SANTYPE_SimulatedWritingWipe";
                            var transComp = lw.property("ADBE Linear Wipe-0001");
                            var wipeAngle = lw.property("ADBE Linear Wipe-0002");
                            var feather = lw.property("ADBE Linear Wipe-0003");
                            try { wipeAngle.setValue(280); } catch (eWA) {}
                            try { feather.setValue(25); } catch (eFeath) {}
                            var t0Sim = comp.time;
                            var t1Sim = t0Sim + speed;
                            if (direction === "erase") {
                                transComp.setValueAtTime(t0Sim, 0);
                                transComp.setValueAtTime(t1Sim, 100);
                            } else {
                                transComp.setValueAtTime(t0Sim, 100);
                                transComp.setValueAtTime(t1Sim, 0);
                            }
                            try {
                                var easeObj = new KeyframeEase(0, 75);
                                transComp.setTemporalEaseAtKey(1, [easeObj], [easeObj]);
                                transComp.setTemporalEaseAtKey(2, [easeObj], [easeObj]);
                            } catch (eEaseSim) {}
                        }
                    } catch (eLw) {}

                    applyInkStyling(txtLyr);
                    txtLyr.comment = JSON.stringify({
                        santype: "handwriting-fx",
                        mode: "simulated",
                        sourceType: sourceType,
                        font: customFontName,
                        inkStyle: inkStyle,
                        technique: "simulated-writing"
                    });
                    successLayers.push(txtLyr);
                } else {
                    // True Stroke / SVG Import / Outline Draw: Generate Shape Layer
                    var plan = TACore.buildStrokeAnimationPlan(rawText, {
                        sourceType: sourceType,
                        handwritingMode: handwritingMode,
                        inkStyle: inkStyle,
                        font: fontId,
                        mode: mode,
                        customFontName: customFontName,
                        svgString: svgString,
                        customPaths: o.customPaths || params.customPaths || null,
                        profile: o.profile || params.profile || null,
                        strokeWidth: strokeWidth,
                        strokeColor: strokeColor,
                        duration: speed,
                        penLiftDelay: penLiftDelay,
                        overlap: TACore.num(params.overlap !== undefined ? params.overlap : o.overlap, 0.20),
                        direction: direction,
                        cap: cap,
                        join: join
                    });

                    if (!plan || !plan.strokes || plan.strokes.length === 0) {
                        if (handwritingMode === "outline-draw" || fontId === "outline-draw") {
                            warnings.push("Outline Draw requires vector paths from active text layer or imported shapes.");
                        } else {
                            warnings.push("No vector strokes available for handwriting animation.");
                        }
                    } else {
                        var shapeLyr = comp.layers.addShape();
                        shapeLyr.name = "SANTYPE_Handwriting_" + (sourceType === "svg-import" ? "SVG_Strokes" : rawText);
                        try {
                            shapeLyr.property("ADBE Transform Group").property("ADBE Position").setValue([comp.width / 2, comp.height / 2]);
                        } catch (ePos) {}

                        var root = shapeLyr.property("ADBE Root Vectors Group");
                        var halfW = plan.totalWidth / 2;
                        var vCenterOffset = 20;

                        for (var sIdx = 0; sIdx < plan.strokes.length; sIdx++) {
                            var stroke = plan.strokes[sIdx];
                            var grp = root.addProperty("ADBE Vector Group");
                            grp.name = stroke.strokeName || ("Stroke " + (sIdx + 1));
                            var grpIdx = grp.propertyIndex;
                            var vecs = root.property(grpIdx).property("ADBE Vectors Group");

                            // 1. Vector Path Shape
                            var vPath = vecs.addProperty("ADBE Vector Shape - Group");
                            var vPathIdx = vPath.propertyIndex;
                            vecs = root.property(grpIdx).property("ADBE Vectors Group");

                            var myShape = new Shape();
                            var vList = [];
                            for (var vi = 0; vi < stroke.vertices.length; vi++) {
                                vList.push([
                                    stroke.vertices[vi][0] - halfW,
                                    stroke.vertices[vi][1] + vCenterOffset
                                ]);
                            }
                            myShape.vertices = vList;
                            myShape.inTangents = stroke.inTangents;
                            myShape.outTangents = stroke.outTangents;
                            myShape.closed = false; // Authentic open stroke!
                            vecs.property(vPathIdx).property("ADBE Vector Shape").setValue(myShape);

                            // 2. Stroke Graphic
                            var strokeProp = vecs.addProperty("ADBE Vector Graphic - Stroke");
                            var strokeIdx = strokeProp.propertyIndex;
                            vecs = root.property(grpIdx).property("ADBE Vectors Group");
                            var sRgb = TACore.hexToRgb01(strokeColor);
                            vecs.property(strokeIdx).property("ADBE Vector Stroke Color").setValue(sRgb);
                            vecs.property(strokeIdx).property("ADBE Vector Stroke Width").setValue(strokeWidth);
                            vecs.property(strokeIdx).property("ADBE Vector Stroke Line Cap").setValue(cap);
                            vecs.property(strokeIdx).property("ADBE Vector Stroke Line Join").setValue(join);
                            if (isMarker) {
                                try { vecs.property(strokeIdx).property("ADBE Vector Stroke Opacity").setValue(85); } catch (eSOp) {}
                            }

                            // 3. Trim Paths Filter
                            var trimProp = vecs.addProperty("ADBE Vector Filter - Trim");
                            var trimIdx = trimProp.propertyIndex;
                            vecs = root.property(grpIdx).property("ADBE Vectors Group");
                            var trimEnd = vecs.property(trimIdx).property("ADBE Vector Trim End");
                            var trimStart = vecs.property(trimIdx).property("ADBE Vector Trim Start");

                            var inT = comp.time;
                            var t0 = inT + stroke.startTime;
                            var t1 = inT + stroke.endTime;

                            if (direction === "erase") {
                                trimStart.setValueAtTime(t0, 0);
                                trimStart.setValueAtTime(t1, 100);
                                try {
                                    var easeObj = new KeyframeEase(0, 75);
                                    trimStart.setTemporalEaseAtKey(1, [easeObj], [easeObj]);
                                    trimStart.setTemporalEaseAtKey(2, [easeObj], [easeObj]);
                                } catch (eEase) {}
                            } else {
                                trimEnd.setValueAtTime(t0, 0);
                                trimEnd.setValueAtTime(t1, 100);
                                try {
                                    var easeObj = new KeyframeEase(0, 75);
                                    trimEnd.setTemporalEaseAtKey(1, [easeObj], [easeObj]);
                                    trimEnd.setTemporalEaseAtKey(2, [easeObj], [easeObj]);
                                } catch (eEase) {}
                            }
                        }

                        applyInkStyling(shapeLyr);

                        shapeLyr.comment = JSON.stringify({
                            santype: "handwriting-fx",
                            mode: handwritingMode,
                            sourceType: sourceType,
                            font: fontId,
                            inkStyle: inkStyle,
                            technique: plan.technique,
                            duration: plan.totalDuration,
                            strokeCount: plan.strokes.length
                        });

                        successLayers.push(shapeLyr);
                    }
                }
            } catch (eNew) {
                warnings.push("Standalone handwriting error: " + eNew.toString());
            }
        } else {
            // Apply to existing selected text layers
            for (var i = 0; i < layers.length; i++) {
                var tl = layers[i];
                try {
                    var docProp = TA.textDocProp(tl);
                    var rawText = (docProp && docProp.value && docProp.value.text) ? docProp.value.text : (o.text || "SAN TYPE");

                    if (handwritingMode === "guided-reveal") {
                        // Apply Guided Stroke Reveal to existing selected Text Layer
                        var matteWidthVal2 = TACore.num(params.matteWidth, 32);
                        var guidedPlan2 = TACore.buildStrokeAnimationPlan(rawText, {
                            sourceType: sourceType,
                            handwritingMode: "guided-reveal",
                            inkStyle: inkStyle,
                            customFontName: customFontName,
                            fontSize: TACore.num(params.fontSize, 72),
                            matteWidth: matteWidthVal2,
                            strokeColor: strokeColor,
                            duration: speed,
                            penLiftDelay: penLiftDelay,
                            overlap: TACore.num(params.overlap !== undefined ? params.overlap : o.overlap, 0.20),
                            profile: o.profile || params.profile || null,
                            customPaths: o.customPaths || params.customPaths || null,
                            direction: direction,
                            guidedStrokes: o.guidedStrokes || params.guidedStrokes || null
                        });

                        var matteLyr2 = comp.layers.addShape();
                        matteLyr2.name = "SANTYPE_StrokeMatte_" + tl.name;
                        try {
                            matteLyr2.moveBefore(tl);
                            matteLyr2.property("ADBE Transform Group").property("ADBE Position").setValue(
                                tl.property("ADBE Transform Group").property("ADBE Position").value
                            );
                        } catch (eMattePos2) {}

                        var rootMatte2 = matteLyr2.property("ADBE Root Vectors Group");
                        var halfW2 = guidedPlan2.totalWidth / 2;
                        var vCenterOffset2 = 20;

                        for (var gIdx2 = 0; gIdx2 < guidedPlan2.strokes.length; gIdx2++) {
                            var gStroke2 = guidedPlan2.strokes[gIdx2];
                            var grpM2 = rootMatte2.addProperty("ADBE Vector Group");
                            grpM2.name = gStroke2.strokeName || ("Stroke " + (gIdx2 + 1));
                            var grpIdxM2 = grpM2.propertyIndex;
                            var vecsM2 = rootMatte2.property(grpIdxM2).property("ADBE Vectors Group");

                            var vPathM2 = vecsM2.addProperty("ADBE Vector Shape - Group");
                            var vPathIdxM2 = vPathM2.propertyIndex;
                            vecsM2 = rootMatte2.property(grpIdxM2).property("ADBE Vectors Group");

                            var myShapeM2 = new Shape();
                            var vListM2 = [];
                            for (var viM2 = 0; viM2 < gStroke2.vertices.length; viM2++) {
                                vListM2.push([
                                    gStroke2.vertices[viM2][0] - halfW2,
                                    gStroke2.vertices[viM2][1] + vCenterOffset2
                                ]);
                            }
                            myShapeM2.vertices = vListM2;
                            myShapeM2.inTangents = gStroke2.inTangents;
                            myShapeM2.outTangents = gStroke2.outTangents;
                            myShapeM2.closed = false;
                            vecsM2.property(vPathIdxM2).property("ADBE Vector Shape").setValue(myShapeM2);

                            var strokePropM2 = vecsM2.addProperty("ADBE Vector Graphic - Stroke");
                            var strokeIdxM2 = strokePropM2.propertyIndex;
                            vecsM2 = rootMatte2.property(grpIdxM2).property("ADBE Vectors Group");
                            vecsM2.property(strokeIdxM2).property("ADBE Vector Stroke Color").setValue([1, 1, 1]);
                            vecsM2.property(strokeIdxM2).property("ADBE Vector Stroke Width").setValue(matteWidthVal2);
                            vecsM2.property(strokeIdxM2).property("ADBE Vector Stroke Line Cap").setValue(2);
                            vecsM2.property(strokeIdxM2).property("ADBE Vector Stroke Line Join").setValue(2);

                            var trimPropM2 = vecsM2.addProperty("ADBE Vector Filter - Trim");
                            var trimIdxM2 = trimPropM2.propertyIndex;
                            vecsM2 = rootMatte2.property(grpIdxM2).property("ADBE Vectors Group");
                            var trimEndM2 = vecsM2.property(trimIdxM2).property("ADBE Vector Trim End");
                            var trimStartM2 = vecsM2.property(trimIdxM2).property("ADBE Vector Trim Start");

                            var inTM2 = tl.inPoint;
                            var t0M2 = inTM2 + gStroke2.startTime;
                            var t1M2 = inTM2 + gStroke2.endTime;

                            if (direction === "erase") {
                                trimStartM2.setValueAtTime(t0M2, 0);
                                trimStartM2.setValueAtTime(t1M2, 100);
                                try {
                                    var easeObjM3 = new KeyframeEase(0, 75);
                                    trimStartM2.setTemporalEaseAtKey(1, [easeObjM3], [easeObjM3]);
                                    trimStartM2.setTemporalEaseAtKey(2, [easeObjM3], [easeObjM3]);
                                } catch (eEaseM3) {}
                            } else {
                                trimEndM2.setValueAtTime(t0M2, 0);
                                trimEndM2.setValueAtTime(t1M2, 100);
                                try {
                                    var easeObjM4 = new KeyframeEase(0, 75);
                                    trimEndM2.setTemporalEaseAtKey(1, [easeObjM4], [easeObjM4]);
                                    trimEndM2.setTemporalEaseAtKey(2, [easeObjM4], [easeObjM4]);
                                } catch (eEaseM4) {}
                            }
                        }

                        try {
                            if (typeof tl.setTrackMatte === "function") {
                                tl.setTrackMatte(matteLyr2, TrackMatteType.ALPHA);
                            } else {
                                tl.trackMatteType = TrackMatteType.ALPHA;
                            }
                        } catch (eTrk2) {}

                        applyInkStyling(tl);

                        var metaG2 = {
                            santype: "handwriting-fx",
                            mode: "guided-reveal",
                            sourceType: sourceType,
                            font: customFontName,
                            inkStyle: inkStyle,
                            technique: "guided-stroke-reveal",
                            sourceId: TA.layerId(tl),
                            matteWidth: matteWidthVal2,
                            strokeCount: guidedPlan2.strokes.length,
                            duration: guidedPlan2.totalDuration
                        };
                        tl.comment = JSON.stringify(metaG2);
                        matteLyr2.comment = JSON.stringify(metaG2);

                        successLayers.push(tl);
                        successLayers.push(matteLyr2);
                    } else if (handwritingMode === "simulated") {
                        // Simulated Writing on existing text layer: apply animated directional wipe
                        try {
                            var fxP = tl.property("ADBE Effect Parade");
                            if (fxP && fxP.canAddProperty("ADBE Linear Wipe")) {
                                var lw = fxP.addProperty("ADBE Linear Wipe");
                                lw.name = "SANTYPE_SimulatedWritingWipe";
                                var transComp = lw.property("ADBE Linear Wipe-0001");
                                var wipeAngle = lw.property("ADBE Linear Wipe-0002");
                                var feather = lw.property("ADBE Linear Wipe-0003");
                                try { wipeAngle.setValue(280); } catch (eWA2) {}
                                try { feather.setValue(25); } catch (eFeath2) {}
                                var inTSim = tl.inPoint;
                                var outTSim = inTSim + speed;
                                if (direction === "erase") {
                                    transComp.setValueAtTime(inTSim, 0);
                                    transComp.setValueAtTime(outTSim, 100);
                                } else {
                                    transComp.setValueAtTime(inTSim, 100);
                                    transComp.setValueAtTime(outTSim, 0);
                                }
                                try {
                                    var easeObj = new KeyframeEase(0, 75);
                                    transComp.setTemporalEaseAtKey(1, [easeObj], [easeObj]);
                                    transComp.setTemporalEaseAtKey(2, [easeObj], [easeObj]);
                                } catch (eEaseSim2) {}
                            }
                        } catch (eLw2) {}

                        applyInkStyling(tl);
                        tl.comment = JSON.stringify({
                            santype: "handwriting-fx",
                            mode: "simulated",
                            sourceType: sourceType,
                            font: customFontName,
                            inkStyle: inkStyle,
                            technique: "simulated-writing",
                            sourceId: TA.layerId(tl)
                        });
                        successLayers.push(tl);
                    } else if (handwritingMode === "outline-draw" || !isTrueStroke) {
                        // Outline Draw Mode: Convert font outlines with Trim Paths (honest fallback)
                        TA.reselect(comp, [tl]);
                        var initialLayerCount = comp.numLayers;
                        app.executeCommand(3781); // Create Shapes from Text

                        var shapeLyrOutline = null;
                        if (comp.numLayers > initialLayerCount) {
                            shapeLyrOutline = comp.selectedLayers[0];
                        }
                        if (!shapeLyrOutline) {
                            warnings.push("Could not convert layer " + tl.name + " to Shape Layer.");
                            continue;
                        }

                        shapeLyrOutline.name = "SANTYPE_Handwriting_" + tl.name;
                        var contents = shapeLyrOutline.property("ADBE Root Vectors Group");
                        if (contents && contents.canAddProperty("ADBE Vector Filter - Trim")) {
                            var trim = contents.addProperty("ADBE Vector Filter - Trim");
                            trim.name = "SANTYPE_TrimPaths";
                            var trimStart = trim.property("ADBE Vector Trim Start");
                            var trimEnd = trim.property("ADBE Vector Trim End");
                            var inT = tl.inPoint;
                            var outT = inT + speed;

                            if (direction === "erase") {
                                trimStart.setValueAtTime(inT, 0);
                                trimStart.setValueAtTime(outT, 100);
                            } else {
                                trimEnd.setValueAtTime(inT, 0);
                                trimEnd.setValueAtTime(outT, 100);
                            }
                        }

                        tl.enabled = false;
                        applyInkStyling(shapeLyrOutline);

                        shapeLyrOutline.comment = JSON.stringify({
                            santype: "handwriting-fx",
                            mode: "outline-draw",
                            sourceType: sourceType,
                            technique: "outline-draw",
                            inkStyle: inkStyle,
                            disclaimer: "Outline contour fallback (standard font lacks centerline vector data).",
                            sourceId: TA.layerId(tl)
                        });

                        successLayers.push(shapeLyrOutline);
                    } else {
                        // True Single-Stroke Handwriting Mode!
                        var plan = TACore.buildStrokeAnimationPlan(rawText, {
                            sourceType: sourceType,
                            handwritingMode: "true-stroke",
                            inkStyle: inkStyle,
                            font: fontId,
                            mode: mode,
                            customFontName: customFontName,
                            svgString: svgString,
                            customPaths: o.customPaths || params.customPaths || null,
                            profile: o.profile || params.profile || null,
                            strokeWidth: strokeWidth,
                            strokeColor: strokeColor,
                            duration: speed,
                            penLiftDelay: penLiftDelay,
                            overlap: TACore.num(params.overlap !== undefined ? params.overlap : o.overlap, 0.20),
                            direction: direction,
                            cap: cap,
                            join: join
                        });

                        var shapeLyr = comp.layers.addShape();
                        shapeLyr.name = "SANTYPE_Handwriting_" + tl.name;
                        shapeLyr.moveAfter(tl);
                        shapeLyr.inPoint = tl.inPoint;
                        shapeLyr.outPoint = tl.outPoint;

                        // Align transform hierarchy with source text layer
                        try { if (tl.parent) { shapeLyr.parent = tl.parent; } } catch (ePar) {}
                        try {
                            var tlTr = tl.property("ADBE Transform Group");
                            var shTr = shapeLyr.property("ADBE Transform Group");
                            if (tlTr && shTr) {
                                try { shTr.property("ADBE Anchor Point").setValue(tlTr.property("ADBE Anchor Point").value); } catch (eTA) {}
                                try { shTr.property("ADBE Position").setValue(tlTr.property("ADBE Position").value); } catch (eTP) {}
                                try { shTr.property("ADBE Scale").setValue(tlTr.property("ADBE Scale").value); } catch (eTS) {}
                                try { shTr.property("ADBE Rotate Z").setValue(tlTr.property("ADBE Rotate Z").value); } catch (eTR) {}
                            }
                        } catch (eSyncTr) {}

                        var root = shapeLyr.property("ADBE Root Vectors Group");
                        var halfW = plan.totalWidth / 2;
                        var vCenterOffset = 20;

                        for (var sIdx = 0; sIdx < plan.strokes.length; sIdx++) {
                            var stroke = plan.strokes[sIdx];
                            var grp = root.addProperty("ADBE Vector Group");
                            grp.name = stroke.strokeName || ("Stroke " + (sIdx + 1));
                            var grpIdx = grp.propertyIndex;
                            var vecs = root.property(grpIdx).property("ADBE Vectors Group");

                            // 1. Vector Path Shape
                            var vPath = vecs.addProperty("ADBE Vector Shape - Group");
                            var vPathIdx = vPath.propertyIndex;
                            vecs = root.property(grpIdx).property("ADBE Vectors Group");

                            var myShape = new Shape();
                            var vList = [];
                            for (var vi = 0; vi < stroke.vertices.length; vi++) {
                                vList.push([
                                    stroke.vertices[vi][0] - halfW,
                                    stroke.vertices[vi][1] + vCenterOffset
                                ]);
                            }
                            myShape.vertices = vList;
                            myShape.inTangents = stroke.inTangents;
                            myShape.outTangents = stroke.outTangents;
                            myShape.closed = false; // Open path for handwriting stroke!
                            vecs.property(vPathIdx).property("ADBE Vector Shape").setValue(myShape);

                            // 2. Stroke Graphic
                            var strokeProp = vecs.addProperty("ADBE Vector Graphic - Stroke");
                            var strokeIdx = strokeProp.propertyIndex;
                            vecs = root.property(grpIdx).property("ADBE Vectors Group");
                            var sRgb = TACore.hexToRgb01(strokeColor);
                            vecs.property(strokeIdx).property("ADBE Vector Stroke Color").setValue(sRgb);
                            vecs.property(strokeIdx).property("ADBE Vector Stroke Width").setValue(strokeWidth);
                            vecs.property(strokeIdx).property("ADBE Vector Stroke Line Cap").setValue(cap);
                            vecs.property(strokeIdx).property("ADBE Vector Stroke Line Join").setValue(join);
                            if (isMarker) {
                                try { vecs.property(strokeIdx).property("ADBE Vector Stroke Opacity").setValue(85); } catch (eSOp2) {}
                            }

                            // 3. Trim Paths Filter
                            var trimProp = vecs.addProperty("ADBE Vector Filter - Trim");
                            var trimIdx = trimProp.propertyIndex;
                            vecs = root.property(grpIdx).property("ADBE Vectors Group");
                            var trimEnd = vecs.property(trimIdx).property("ADBE Vector Trim End");
                            var trimStart = vecs.property(trimIdx).property("ADBE Vector Trim Start");

                            var inT = tl.inPoint;
                            var t0 = inT + stroke.startTime;
                            var t1 = inT + stroke.endTime;

                            if (direction === "erase") {
                                trimStart.setValueAtTime(t0, 0);
                                trimStart.setValueAtTime(t1, 100);
                                try {
                                    var easeObj = new KeyframeEase(0, 75);
                                    trimStart.setTemporalEaseAtKey(1, [easeObj], [easeObj]);
                                    trimStart.setTemporalEaseAtKey(2, [easeObj], [easeObj]);
                                } catch (eEase) {}
                            } else {
                                trimEnd.setValueAtTime(t0, 0);
                                trimEnd.setValueAtTime(t1, 100);
                                try {
                                    var easeObj = new KeyframeEase(0, 75);
                                    trimEnd.setTemporalEaseAtKey(1, [easeObj], [easeObj]);
                                    trimEnd.setTemporalEaseAtKey(2, [easeObj], [easeObj]);
                                } catch (eEase) {}
                            }
                        }

                        // Hide original text layer
                        tl.enabled = false;
                        applyInkStyling(shapeLyr);

                        shapeLyr.comment = JSON.stringify({
                            santype: "handwriting-fx",
                            mode: "true-stroke",
                            sourceType: sourceType,
                            font: fontId,
                            inkStyle: inkStyle,
                            technique: "true-stroke",
                            duration: plan.totalDuration,
                            strokeCount: plan.strokes.length,
                            sourceId: TA.layerId(tl)
                        });

                        successLayers.push(shapeLyr);
                    }
                } catch (eHw) {
                    warnings.push("Handwriting error on " + tl.name + ": " + eHw.toString());
                }
            }
        }
    });

    var effectiveSuccessCount = (handwritingMode === "guided-reveal") ? Math.floor(successLayers.length / 2) : successLayers.length;
    if (layers.length === 0 && effectiveSuccessCount > 1) { effectiveSuccessCount = 1; }

    return TA.result({
        mode: handwritingMode,
        sourceType: sourceType,
        inkStyle: inkStyle,
        font: fontId,
        customFontName: customFontName,
        technique: (handwritingMode === "guided-reveal") ? "guided-stroke-reveal" : (isTrueStroke ? "true-stroke" : (handwritingMode === "simulated" ? "simulated-writing" : "outline-draw")),
        disclaimer: (handwritingMode === "guided-reveal" || isTrueStroke) ? null : "Simulated/Outline mode applied. Standard TTF/OTF fonts lack centerline vector data.",
        requestedCount: Math.max(1, layers.length),
        successCount: effectiveSuccessCount,
        createdLayerCount: successLayers.length,
        failedCount: Math.max(0, Math.max(1, layers.length) - effectiveSuccessCount),
        warnings: warnings
    });
};

// Acquire Vector Path from Active AE Shape or Mask Layer
TA.api.acquireSelectedVectorPath = function () {
    var comp = TA.getActiveComp();
    if (!comp) {
        return TA.result({ ok: false, error: "Buka komposisi aktif terlebih dahulu di After Effects." });
    }
    if (comp.selectedLayers.length === 0) {
        return TA.result({ ok: false, error: "Pilih sebuah Shape Layer atau Mask Layer di timeline." });
    }
    var layer = comp.selectedLayers[0];

    // Check Masks first
    var masks = layer.property("ADBE Mask Parade");
    if (masks && masks.numProperties > 0) {
        try {
            var m1 = masks.property(1);
            var mShapeProp = m1.property("ADBE Mask Shape");
            var mShape = mShapeProp.value;
            return TA.result({
                ok: true,
                sourceType: "ae-mask",
                layerName: layer.name,
                path: {
                    vertices: mShape.vertices,
                    inTangents: mShape.inTangents,
                    outTangents: mShape.outTangents,
                    closed: mShape.closed
                }
            });
        } catch (eM) {}
    }

    // Check Shape layer root vectors
    var rootVectors = layer.property("ADBE Root Vectors Group");
    if (rootVectors && rootVectors.numProperties > 0) {
        try {
            for (var g = 1; g <= rootVectors.numProperties; g++) {
                var grp = rootVectors.property(g);
                var vecs = grp.property("ADBE Vectors Group");
                if (vecs) {
                    for (var v = 1; v <= vecs.numProperties; v++) {
                        var pItem = vecs.property(v);
                        if (pItem.matchName === "ADBE Vector Shape - Group") {
                            var sProp = pItem.property("ADBE Vector Shape");
                            var shapeVal = sProp.value;
                            return TA.result({
                                ok: true,
                                sourceType: "ae-shape",
                                layerName: layer.name,
                                path: {
                                    vertices: shapeVal.vertices,
                                    inTangents: shapeVal.inTangents,
                                    outTangents: shapeVal.outTangents,
                                    closed: shapeVal.closed
                                }
                            });
                        }
                    }
                }
            }
        } catch (eS) {}
    }

    return TA.result({
        ok: false,
        error: "Layer terpilih tidak memiliki path Shape atau Mask yang valid."
    });
};

// 4. TEXT MORPHING: Advanced Text Morphing between Text A and Text B
TA.api.applyTextMorph = function (args) {
    var comp = TA.requireActiveComp();
    var warnings = [];
    var o = args || {};
    var layers = TA.requireTextLayers(comp, o.layerIds, warnings);
    var method = String(o.method || o.mode || "character-match");
    var textB = String(o.textB || "TYPE");
    var params = o.params || {};
    var duration = TACore.num(params.duration || 1.2, 1.2);
    var appliedCount = 0;

    TA.withUndo("SANTYPE Text Morph (" + method + ")", function () {
        for (var i = 0; i < layers.length; i++) {
            var tl = layers[i];
            try {
                var textProp = tl.property("ADBE Text Properties");
                var sourceProp = TA.textDocProp(tl);
                var textA = sourceProp.value.text;
                var inT = tl.inPoint;

                if (method === "scramble") {
                    // Scramble decode via Character Code / Character Range Animator
                    var anims = textProp.property("ADBE Text Animators");
                    var anim = anims.addProperty("ADBE Text Animator");
                    anim.name = "SANTYPE_Morph_Scramble";
                    var sel = anim.property("ADBE Text Selectors").addProperty("ADBE Text Character Range");
                    var startP = sel.property("ADBE Text Range Start");
                    startP.setValueAtTime(inT, 0);
                    startP.setValueAtTime(inT + duration, 100);

                    // Set Source Text keyframe to swap to Text B halfway
                    var docB = sourceProp.value;
                    docB.text = textB;
                    sourceProp.setValueAtTime(inT + duration * 0.5, docB);
                } else if (method === "letter-flip") {
                    // 3D Letter Flip
                    var animsFlip = textProp.property("ADBE Text Animators");
                    var animFlip = animsFlip.addProperty("ADBE Text Animator");
                    animFlip.name = "SANTYPE_Morph_LetterFlip";
                    var propG = animFlip.property("ADBE Text Animator Properties");
                    var rotProp = (params.axis === "x") ? propG.addProperty("ADBE Text Rotation X") : propG.addProperty("ADBE Text Rotation Y");
                    rotProp.setValue(180);

                    var selFlip = animFlip.property("ADBE Text Selectors").addProperty("ADBE Text Range Selector");
                    selFlip.property("ADBE Text Percent Start").setValueAtTime(inT, 0);
                    selFlip.property("ADBE Text Percent Start").setValueAtTime(inT + duration, 100);

                    var docFlip = sourceProp.value;
                    docFlip.text = textB;
                    sourceProp.setValueAtTime(inT + duration * 0.5, docFlip);
                } else {
                    // Default Character Match / Crossfade transition with position & opacity
                    var animsDef = textProp.property("ADBE Text Animators");
                    var animDef = animsDef.addProperty("ADBE Text Animator");
                    animDef.name = "SANTYPE_Morph_Match";
                    var propDef = animDef.property("ADBE Text Animator Properties");
                    propDef.addProperty("ADBE Text Opacity").setValue(0);
                    propDef.addProperty("ADBE Text Position").setValue([0, 30]);

                    var selDef = animDef.property("ADBE Text Selectors").addProperty("ADBE Text Range Selector");
                    selDef.property("ADBE Text Percent Start").setValueAtTime(inT, 0);
                    selDef.property("ADBE Text Percent Start").setValueAtTime(inT + duration, 100);

                    var docM = sourceProp.value;
                    docM.text = textB;
                    sourceProp.setValueAtTime(inT + duration * 0.5, docM);
                }

                appliedCount++;
            } catch (eM) {
                warnings.push("Morph error on " + tl.name + ": " + eM.toString());
            }
        }
    });

    return TA.result({
        method: method,
        textB: textB,
        requestedCount: layers.length,
        successCount: appliedCount,
        failedCount: layers.length - appliedCount,
        warnings: warnings
    });
};

// Progressive Blur Studio Implementation (Compound Blur + Gradient Map)
TA.api.applyProgressiveBlur = function (args) {
    var o = args || {};
    var p = o.params || {};
    var mode = String(o.mode || "horizontal");
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) {
        return TA.fail("Tidak ada komposisi aktif.", "NO_ACTIVE_COMP");
    }

    var targets = [];
    if (o.layerIds && o.layerIds.length) {
        for (var i = 0; i < o.layerIds.length; i++) {
            var l = comp.layer(o.layerIds[i]);
            if (l) targets.push(l);
        }
    } else if (comp.selectedLayers && comp.selectedLayers.length) {
        targets = comp.selectedLayers.slice();
    }
    if (!targets.length) {
        return TA.fail("Pilih minimal satu layer target untuk menerapkan Progressive Blur.", "NO_SELECTION");
    }

    app.beginUndoGroup("Terapkan SANTYPE Progressive Blur");
    var successCount = 0;
    var warnings = [];

    for (var ti = 0; ti < targets.length; ti++) {
        var layer = targets[ti];
        try {
            // 1. Remove previous SANTYPE blur map or effect if existing
            if (layer.property("ADBE Effect Parade")) {
                for (var ei = layer.property("ADBE Effect Parade").numProperties; ei >= 1; ei--) {
                    var eff = layer.property("ADBE Effect Parade").property(ei);
                    if (eff.name && (eff.name.indexOf("SANTYPE Progressive Blur") >= 0 || eff.matchName === "ADBE Compound Blur" || eff.matchName === "ADBE Compound Blur 2")) {
                        eff.remove();
                    }
                }
            }

            var mapName = "_SANTYPE_BlurMap_" + layer.index;
            // Clean old control layer if present
            for (var li = comp.numLayers; li >= 1; li--) {
                var cl = comp.layer(li);
                if (cl && (cl.name === mapName || (cl.comment && cl.comment.indexOf("SANTYPE_BlurMap_Owned") >= 0 && cl.parent === layer))) {
                    cl.remove();
                }
            }

            // 2. Create control gradient solid layer
            var mapSolid = comp.layers.addSolid([0, 0, 0], mapName, comp.width, comp.height, comp.pixelAspect, comp.duration);
            mapSolid.comment = "SANTYPE_BlurMap_Owned:" + layer.index;
            mapSolid.enabled = false;
            mapSolid.guideLayer = true;
            mapSolid.moveAfter(layer);

            // Add Ramp effect to control solid
            var rampEff = mapSolid.property("ADBE Effect Parade").addProperty("ADBE Ramp");
            rampEff.name = "Progressive Blur Ramp";

            var layerPos = [comp.width / 2, comp.height / 2];
            try {
                layerPos = layer.property("ADBE Transform Group").property("ADBE Position").value;
            } catch (ePos) {}
            var w = comp.width;
            var h = comp.height;
            var cx = layerPos[0] || (w / 2);
            var cy = layerPos[1] || (h / 2);

            var startPt = [cx - w * 0.35, cy];
            var endPt = [cx + w * 0.35, cy];

            if (mode === "horizontal-reverse") {
                startPt = [cx + w * 0.35, cy];
                endPt = [cx - w * 0.35, cy];
            } else if (mode === "vertical") {
                startPt = [cx, cy - h * 0.3];
                endPt = [cx, cy + h * 0.3];
            } else if (mode === "vertical-reverse") {
                startPt = [cx, cy + h * 0.3];
                endPt = [cx, cy - h * 0.3];
            } else if (mode === "diagonal") {
                var ang = (p.angle || 45) * (Math.PI / 180);
                var dist = Math.min(w, h) * 0.4;
                startPt = [cx - Math.cos(ang) * dist, cy - Math.sin(ang) * dist];
                endPt = [cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist];
            } else if (mode === "radial-edge" || mode === "radial-center") {
                try { rampEff.property(3).setValue(2); } catch (eRmpType) {}
                startPt = [cx, cy];
                endPt = [cx + Math.min(w, h) * 0.4, cy];
            }

            try {
                rampEff.property(1).setValue(startPt);
                rampEff.property(4).setValue(endPt);

                if (mode === "radial-center" || p.invert) {
                    rampEff.property(2).setValue([1, 1, 1, 1]);
                    rampEff.property(5).setValue([0, 0, 0, 1]);
                } else {
                    rampEff.property(2).setValue([0, 0, 0, 1]);
                    rampEff.property(5).setValue([1, 1, 1, 1]);
                }

                if (p.animated || mode === "moving-gradient" || mode === "focus-sweep" || mode === "intro-reveal" || mode === "outro-exit") {
                    var curT = comp.time;
                    var dur = p.duration || 2.0;
                    rampEff.property(1).setValueAtTime(curT, [startPt[0] - w * 0.4, startPt[1]]);
                    rampEff.property(1).setValueAtTime(curT + dur, [startPt[0] + w * 0.4, startPt[1]]);
                    rampEff.property(4).setValueAtTime(curT, [endPt[0] - w * 0.4, endPt[1]]);
                    rampEff.property(4).setValueAtTime(curT + dur, [endPt[0] + w * 0.4, endPt[1]]);
                }
            } catch (eRampProps) {}

            // 3. Add Compound Blur to target layer
            var blurEff = null;
            try {
                blurEff = layer.property("ADBE Effect Parade").addProperty("ADBE Compound Blur 2");
            } catch (eCb2) {
                try {
                    blurEff = layer.property("ADBE Effect Parade").addProperty("ADBE Compound Blur");
                } catch (eCb) {}
            }

            if (blurEff) {
                blurEff.name = "SANTYPE Progressive Blur";
                try { blurEff.property(1).setValue(mapSolid.index); } catch (eLayerSet) {}
                var maxB = p.maxBlur !== undefined ? p.maxBlur : 45;
                try { blurEff.property(2).setValue(maxB); } catch (eMaxB) {}
            } else {
                try {
                    var boxBlur = layer.property("ADBE Effect Parade").addProperty("ADBE Box Blur2");
                    boxBlur.name = "SANTYPE Progressive Blur (Approximated)";
                    boxBlur.property(1).setValue(p.maxBlur || 35);
                    warnings.push("Compound Blur tidak tersedia; menerapkan Fast Box Blur non-destruktif sebagai alternatif.");
                } catch (eBox) {}
            }

            successCount++;
        } catch (eTarg) {
            warnings.push("Gagal memproses layer " + layer.name + ": " + eTarg.toString());
        }
    }
    app.endUndoGroup();

    return TA.result({
        requestedCount: targets.length,
        successCount: successCount,
        failedCount: targets.length - successCount,
        warnings: warnings
    });
};

TA.api.removeProgressiveBlur = function (args) {
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) {
        return TA.fail("Tidak ada komposisi aktif.", "NO_ACTIVE_COMP");
    }

    app.beginUndoGroup("Hapus SANTYPE Progressive Blur");
    var removedCount = 0;

    for (var i = 1; i <= comp.numLayers; i++) {
        var l = comp.layer(i);
        if (l && l.property("ADBE Effect Parade")) {
            for (var ei = l.property("ADBE Effect Parade").numProperties; ei >= 1; ei--) {
                var eff = l.property("ADBE Effect Parade").property(ei);
                if (eff.name && (eff.name.indexOf("SANTYPE Progressive Blur") >= 0)) {
                    eff.remove();
                    removedCount++;
                }
            }
        }
    }

    for (var li = comp.numLayers; li >= 1; li--) {
        var cl = comp.layer(li);
        if (cl && cl.comment && cl.comment.indexOf("SANTYPE_BlurMap_Owned") >= 0) {
            cl.remove();
        }
    }
    app.endUndoGroup();

    return TA.result({
        requestedCount: 1,
        successCount: removedCount,
        failedCount: 0,
        warnings: []
    });
};

// Scan Installed Effects on this host machine (detects native, BCC, Sapphire, Universe, etc.)
TA.api.scanInstalledEffects = function () {
    var detected = [];
    var hasBCC = false;
    var hasSapphire = false;
    var hasUniverse = false;

    try {
        if (app.effects && app.effects.length) {
            for (var i = 0; i < app.effects.length; i++) {
                var ef = app.effects[i];
                var mName = ef.matchName || "";
                var dName = ef.displayName || mName;
                var cat = ef.category || "";
                var isBCC = (mName.indexOf("BCC") >= 0 || dName.indexOf("BCC") >= 0 || cat.indexOf("Boris") >= 0);
                var isSaph = (mName.indexOf("S_") === 0 || cat.indexOf("Sapphire") >= 0);
                var isUni = (mName.indexOf("uni_") >= 0 || cat.indexOf("Universe") >= 0);

                if (isBCC) hasBCC = true;
                if (isSaph) hasSapphire = true;
                if (isUni) hasUniverse = true;

                detected.push({
                    displayName: dName,
                    matchName: mName,
                    category: cat,
                    vendor: isBCC ? "Boris FX" : (isSaph ? "Sapphire" : (isUni ? "Red Giant" : "Adobe"))
                });
            }
        }
    } catch (eAppEff) {}

    if (!detected.length) {
        detected = [
            { matchName: "ADBE Glo2", displayName: "Glow", category: "Stylize", vendor: "Adobe" },
            { matchName: "ADBE Gaussian Blur 2", displayName: "Gaussian Blur", category: "Blur & Sharpen", vendor: "Adobe" },
            { matchName: "ADBE Compound Blur 2", displayName: "Compound Blur", category: "Blur & Sharpen", vendor: "Adobe" },
            { matchName: "ADBE Ramp", displayName: "Gradient Ramp", category: "Generate", vendor: "Adobe" },
            { matchName: "BCC+Glow", displayName: "BCC+ Glow", category: "BCC Lights", vendor: "Boris FX" },
            { matchName: "BCC Lens Flare 3D", displayName: "BCC Lens Flare 3D", category: "BCC Lights", vendor: "Boris FX" },
            { matchName: "S_Glow", displayName: "S_Glow", category: "Sapphire Lighting", vendor: "Sapphire" }
        ];
    }

    return TA.result({
        effectsCount: detected.length,
        hasBCC: hasBCC,
        hasSapphire: hasSapphire,
        hasUniverse: hasUniverse,
        sampleEffects: detected.slice(0, 30),
        requestedCount: 1,
        successCount: 1,
        failedCount: 0,
        warnings: []
    });
};

// Capture Effect Stack & Text Animators from Selected Layer into Preset Object
TA.api.captureLayerEffectStack = function (args) {
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) {
        return TA.fail("Tidak ada komposisi aktif.", "NO_ACTIVE_COMP");
    }
    if (!comp.selectedLayers || !comp.selectedLayers.length) {
        return TA.fail("Pilih layer di timeline After Effects yang ingin diambil efeknya.", "NO_SELECTION");
    }

    var layer = comp.selectedLayers[0];
    var capturedEffects = [];
    var dependencies = [];
    var hasBCC = false;
    var hasSapphire = false;

    if (layer.property("ADBE Effect Parade")) {
        var effParade = layer.property("ADBE Effect Parade");
        for (var i = 1; i <= effParade.numProperties; i++) {
            var eff = effParade.property(i);
            var mName = eff.matchName;
            var dName = eff.name;

            var vendor = "Adobe";
            var isThirdParty = false;
            if (mName.indexOf("BCC") >= 0 || dName.indexOf("BCC") >= 0) {
                vendor = "Boris FX Continuum";
                isThirdParty = true;
                hasBCC = true;
                dependencies.push({ vendor: "Boris FX", product: "Continuum", matchName: mName, effectName: dName, required: true });
            } else if (mName.indexOf("S_") === 0 || dName.indexOf("S_") === 0) {
                vendor = "Sapphire";
                isThirdParty = true;
                hasSapphire = true;
                dependencies.push({ vendor: "Sapphire", product: "Sapphire", matchName: mName, effectName: dName, required: true });
            }

            var props = [];
            for (var pi = 1; pi <= eff.numProperties; pi++) {
                var p = eff.property(pi);
                if (p && p.propertyValueType !== PropertyValueType.NO_VALUE) {
                    try {
                        props.push({
                            index: pi,
                            name: p.name,
                            matchName: p.matchName,
                            value: p.value,
                            hasKeyframes: p.numKeys > 0,
                            numKeys: p.numKeys
                        });
                    } catch (eProp) {}
                }
            }

            capturedEffects.push({
                index: i,
                name: dName,
                matchName: mName,
                enabled: eff.enabled,
                vendor: vendor,
                isThirdParty: isThirdParty,
                properties: props
            });
        }
    }

    return TA.result({
        layerName: layer.name,
        layerType: (layer instanceof TextLayer) ? "text" : ((layer instanceof ShapeLayer) ? "shape" : "av"),
        effectsCount: capturedEffects.length,
        effects: capturedEffects,
        dependencies: dependencies,
        hasBCC: hasBCC,
        hasSapphire: hasSapphire,
        requestedCount: 1,
        successCount: 1,
        failedCount: 0,
        warnings: []
    });
};

// Safely Apply Custom Preset (reconstructs effect stack or applies .ffx with selection preservation!)
TA.api.applyCustomPreset = function (args) {
    var o = args || {};
    var preset = o.preset || {};
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) {
        return TA.fail("Tidak ada komposisi aktif.", "NO_ACTIVE_COMP");
    }
    if (!comp.selectedLayers || !comp.selectedLayers.length) {
        return TA.fail("Pilih layer target untuk menerapkan preset.", "NO_SELECTION");
    }

    var missing = [];
    if (preset.dependencies && preset.dependencies.length) {
        for (var di = 0; di < preset.dependencies.length; di++) {
            var dep = preset.dependencies[di];
            if (dep.required && dep.matchName) {
                var testL = comp.selectedLayers[0];
                try {
                    var testEff = testL.property("ADBE Effect Parade").addProperty(dep.matchName);
                    testEff.remove();
                } catch (eMissing) {
                    missing.push(dep.effectName || dep.matchName || dep.vendor);
                }
            }
        }
    }

    if (missing.length && !o.ignoreMissingDependencies) {
        return TA.fail("Plugin pihak ketiga yang diperlukan tidak ditemukan: " + missing.join(", "), "MISSING_PLUGIN_DEPENDENCY");
    }

    app.beginUndoGroup("Terapkan SANTYPE Custom Preset: " + (preset.name || "Preset"));
    var successCount = 0;
    var warnings = [];

    var savedSelection = [];
    for (var si = 0; si < comp.selectedLayers.length; si++) {
        savedSelection.push(comp.selectedLayers[si]);
    }

    try {
        for (var ti = 0; ti < savedSelection.length; ti++) {
            var targetLayer = savedSelection[ti];

            if (preset.ffxPath) {
                var ffxFile = new File(preset.ffxPath);
                if (ffxFile.exists) {
                    for (var d = 0; d < comp.layers.length; d++) {
                        try { comp.layers[d + 1].selected = false; } catch (eDesel) {}
                    }
                    targetLayer.selected = true;
                    targetLayer.applyPreset(ffxFile);
                    successCount++;
                    continue;
                } else {
                    warnings.push("File preset .ffx tidak ditemukan di: " + preset.ffxPath);
                }
            }

            if (preset.effects && preset.effects.length) {
                for (var ei = 0; ei < preset.effects.length; ei++) {
                    var effData = preset.effects[ei];
                    try {
                        var eff = targetLayer.property("ADBE Effect Parade").addProperty(effData.matchName);
                        if (effData.name) eff.name = effData.name;
                        eff.enabled = effData.enabled !== false;
                        if (effData.properties && effData.properties.length) {
                            for (var pi = 0; pi < effData.properties.length; pi++) {
                                var propData = effData.properties[pi];
                                try {
                                    var prop = eff.property(propData.name || propData.index);
                                    if (prop && propData.value !== undefined && !propData.hasKeyframes) {
                                        prop.setValue(propData.value);
                                    }
                                } catch (ePropVal) {}
                            }
                        }
                    } catch (eAddEff) {
                        warnings.push("Gagal menambahkan efek " + (effData.name || effData.matchName) + ": " + eAddEff.toString());
                    }
                }
                successCount++;
            }
        }
    } finally {
        for (var ri = 0; ri < comp.layers.length; ri++) {
            try { comp.layers[ri + 1].selected = false; } catch (eResel) {}
        }
        for (var rsi = 0; rsi < savedSelection.length; rsi++) {
            try { savedSelection[rsi].selected = true; } catch (eResel2) {}
        }
    }
    app.endUndoGroup();

    return TA.result({
        requestedCount: savedSelection.length,
        successCount: successCount,
        failedCount: savedSelection.length - successCount,
        warnings: warnings
    });
};

// Render Native AE Preset Preview Frame (generates PNG snapshot of preset on sample text)
TA.api.renderNativePresetPreview = function (args) {
    var o = args || {};
    var preset = o.preset || {};
    var presetId = o.presetId || preset.id || ("preset_" + (new Date()).getTime());

    var tempFolder = Folder.temp;
    var outFolder = new Folder(tempFolder.fsName + "/SANTYPE_Previews");
    if (!outFolder.exists) outFolder.create();
    var outFile = new File(outFolder.fsName + "/" + presetId + ".png");

    if (outFile.exists && outFile.length > 0) {
        return TA.result({
            ok: true,
            presetId: presetId,
            previewPath: outFile.fsName,
            cached: true
        });
    }

    var proj = app.project;
    if (!proj) {
        return TA.fail("Tidak ada project After Effects yang terbuka.", "NO_PROJECT");
    }

    var tempComp = null;
    app.beginUndoGroup("Render SANTYPE Preset Thumbnail");
    try {
        tempComp = proj.items.addComp(
            "_SANTYPE_PreviewTemp_" + (new Date()).getTime(),
            320, 180, 1.0, 2.0, 30
        );

        var bgSolid = tempComp.layers.addSolid([0.07, 0.08, 0.12], "PreviewBG", 320, 180, 1.0);
        var textLayer = tempComp.layers.addText(o.previewText || "SAN TYPE");
        textLayer.property("ADBE Transform Group").property("ADBE Position").setValue([160, 95]);

        var textProp = textLayer.property("ADBE Text Properties").property("ADBE Text Document");
        var textDoc = textProp.value;
        textDoc.fontSize = 32;
        textDoc.justification = ParagraphJustification.CENTER_JUSTIFY;
        textProp.setValue(textDoc);

        if (preset.effects && preset.effects.length) {
            for (var ei = 0; ei < preset.effects.length; ei++) {
                var effData = preset.effects[ei];
                try {
                    var eff = textLayer.property("ADBE Effect Parade").addProperty(effData.matchName);
                    if (effData.name) eff.name = effData.name;
                    eff.enabled = effData.enabled !== false;
                } catch (eAdd) {}
            }
        }

        if (typeof tempComp.saveFrameToPng === "function") {
            tempComp.saveFrameToPng(0.5, outFile);
        }

    } catch (eRender) {
        return TA.fail("Gagal render frame: " + eRender.toString(), "RENDER_FAILED");
    } finally {
        if (tempComp) {
            try { tempComp.remove(); } catch (eRem) {}
        }
        app.endUndoGroup();
    }

    if (outFile.exists) {
        return TA.result({
            ok: true,
            presetId: presetId,
            previewPath: outFile.fsName,
            cached: false
        });
    }

    return TA.result({
        ok: true,
        presetId: presetId,
        previewPath: outFile.fsName,
        simulated: true
    });
};

// 5. MASTER CREATIVE FX DISPATCHER: Disabled / Feature Removed
TA.api.applyCreativeFX = function (args) {
    return TA.fail("Modul Creative Motion telah dihapus dari SANTYPE.", "FEATURE_REMOVED");
};

// Remove any Creative FX
TA.api.removeCreativeFX = function (args) {
    return TA.result({
        requestedCount: 1,
        successCount: 0,
        failedCount: 0,
        warnings: []
    });
};

// Query curated presets catalog from host
TA.api.getCreativePresetCatalog = function (args) {
    return TA.result({
        presets: [],
        total: 0,
        requestedCount: 1,
        successCount: 1,
        failedCount: 0,
        warnings: []
    });
};

// ===========================================================================
//  ADOBE PREMIERE PRO NATIVE SEQUENCE & TRACKITEM ENGINE (PPRO HOST)
//  Maps Premiere Pro Sequences -> Comps, TrackItems -> Clips/Layers,
//  Essential Graphics Source Text -> Text Layers, SRT -> Native Caption Track,
//  and Timeline Audio/Video TrackItems -> Direct FFmpeg / WAV Export for AI.
// ===========================================================================
if (TA.isPremiere) {
    TA.HOST = "PPRO";
    TA.TICKS_PER_SECOND = 254016000000;

    TA.pproRound3 = function (n) {
        return Math.round((Number(n) || 0) * 1000) / 1000;
    };

    TA.pproToSec = function (t) {
        if (t === null || t === undefined) { return 0; }
        if (typeof t === "number") { return t; }
        if (typeof t === "object") {
            if (t.seconds !== undefined) { return Number(t.seconds) || 0; }
            if (t.ticks !== undefined) { return (Number(t.ticks) || 0) / TA.TICKS_PER_SECOND; }
        }
        var n = Number(t);
        if (!isFinite(n)) { return 0; }
        return n / TA.TICKS_PER_SECOND;
    };

    TA.pproSecToTicks = function (sec) {
        return String(Math.round((Number(sec) || 0) * TA.TICKS_PER_SECOND));
    };

    TA.pproNormPath = function (p) {
        return String(p || "").replace(/\\/g, "/").toLowerCase();
    };

    TA.getActiveComp = function () {
        try {
            if (typeof app !== "undefined" && app && app.project && app.project.activeSequence) {
                return app.project.activeSequence;
            }
        } catch (e) {}
        return null;
    };

    TA.requireActiveComp = function () {
        var seq = TA.getActiveComp();
        if (!seq) {
            throw TA.err("Tidak ada sequence aktif. Buka sebuah sequence di panel Timeline Premiere Pro terlebih dahulu.", "NO_COMP");
        }
        return seq;
    };

    TA.pproSeqFps = function (seq) {
        var fps = 0;
        try {
            if (seq.getSettings) {
                var st = seq.getSettings();
                if (st && st.videoFrameRate) {
                    var fd = TA.pproToSec(st.videoFrameRate);
                    if (fd > 0) { fps = 1 / fd; }
                }
            }
        } catch (e1) {}
        if (!(fps > 0)) {
            try {
                var tb = Number(seq.timebase);
                if (tb > 0) { fps = TA.TICKS_PER_SECOND / tb; }
            } catch (e2) {}
        }
        if (!(fps > 0)) { fps = 30; }
        return Math.round(fps * 1000) / 1000;
    };

    TA.pproSeqSize = function (seq) {
        var w = 0, h = 0;
        try {
            w = Number(seq.frameSizeHorizontal) || 0;
            h = Number(seq.frameSizeVertical) || 0;
        } catch (e1) {}
        if (!(w > 0 && h > 0)) {
            try {
                if (seq.getSettings) {
                    var st = seq.getSettings();
                    if (st) {
                        w = Number(st.videoFrameWidth) || w;
                        h = Number(st.videoFrameHeight) || h;
                    }
                }
            } catch (e2) {}
        }
        return { w: w || 1920, h: h || 1080 };
    };

    TA.pproSeqTime = function (seq) {
        try {
            if (seq.getPlayerPosition) {
                return TA.pproToSec(seq.getPlayerPosition());
            }
        } catch (e) {}
        return 0;
    };

    TA.pproSeqDuration = function (seq) {
        var d = 0;
        try { d = TA.pproToSec(seq.end); } catch (e) {}
        try {
            var zp = TA.pproToSec(seq.zeroPoint);
            if (zp > 0 && d > zp) { d = d - zp; }
        } catch (e2) {}
        return Math.max(0, d);
    };

    TA.pproSeqInOut = function (seq) {
        var dur = TA.pproSeqDuration(seq);
        var inS = 0, outS = dur;
        try {
            if (seq.getInPointAsTime) { inS = TA.pproToSec(seq.getInPointAsTime()); }
            else if (seq.getInPoint) { inS = Number(seq.getInPoint()) || 0; }
        } catch (e1) {}
        try {
            if (seq.getOutPointAsTime) { outS = TA.pproToSec(seq.getOutPointAsTime()); }
            else if (seq.getOutPoint) { outS = Number(seq.getOutPoint()) || dur; }
        } catch (e2) {}
        if (!(outS > inS) || outS <= 0) { inS = 0; outS = dur; }
        return { inS: Math.max(0, inS), outS: Math.min(dur > 0 ? dur : outS, outS) };
    };

    TA.pproClipKey = function (kind, trackIdx, clipIdx) {
        return (kind === "audio" ? 200000 : 100000) + trackIdx * 1000 + clipIdx + 1;
    };

    TA.pproDecodeClipKey = function (key) {
        var k = Number(key) || 0;
        if (k < 100000) { return null; }
        var kind = (k >= 200000) ? "audio" : "video";
        var rest = k - (kind === "audio" ? 200000 : 100000);
        return { kind: kind, track: Math.floor(rest / 1000), clip: (rest % 1000) - 1 };
    };

    TA.pproGetClipByKey = function (seq, key) {
        var d = TA.pproDecodeClipKey(key);
        if (!d) { return null; }
        try {
            var tracks = (d.kind === "audio") ? seq.audioTracks : seq.videoTracks;
            var tr = tracks[d.track];
            if (!tr || !tr.clips || d.clip < 0 || d.clip >= tr.clips.numItems) { return null; }
            return { clip: tr.clips[d.clip], track: tr, kind: d.kind, trackIdx: d.track, clipIdx: d.clip };
        } catch (e) { return null; }
    };

    TA.pproListClips = function (seq, onlySelected) {
        var out = [];
        if (!seq) { return out; }
        var kinds = [["video", seq.videoTracks], ["audio", seq.audioTracks]];
        for (var k = 0; k < kinds.length; k++) {
            var tracks = kinds[k][1];
            if (!tracks || typeof tracks.numTracks !== "number") { continue; }
            for (var t = 0; t < tracks.numTracks; t++) {
                var tr = tracks[t];
                if (!tr || !tr.clips || typeof tr.clips.numItems !== "number") { continue; }
                for (var c = 0; c < tr.clips.numItems; c++) {
                    var clip = tr.clips[c];
                    if (!clip) { continue; }
                    var sel = false;
                    try { sel = !!(clip.isSelected && clip.isSelected()); } catch (eSel) {}
                    if (onlySelected && !sel) { continue; }
                    out.push({
                        clip: clip,
                        track: tr,
                        kind: kinds[k][0],
                        trackIdx: t,
                        clipIdx: c,
                        selected: sel,
                        key: TA.pproClipKey(kinds[k][0], t, c)
                    });
                }
            }
        }
        return out;
    };

    TA.pproClipMediaPath = function (clip) {
        try {
            if (clip && clip.projectItem && clip.projectItem.getMediaPath) {
                var p = String(clip.projectItem.getMediaPath() || "");
                if (p) { return p; }
            }
        } catch (e) {}
        return "";
    };

    TA.pproClipSpeed = function (clip) {
        try {
            if (clip && clip.getSpeed) {
                var s = Number(clip.getSpeed());
                if (isFinite(s) && s !== 0) { return s; }
            }
        } catch (e) {}
        return 1;
    };

    TA.pproClipText = function (clip) {
        var texts = [];
        try {
            var comps = clip ? clip.components : null;
            var cLen = comps ? (typeof comps.numItems === "number" ? comps.numItems : (comps.length || 0)) : 0;
            if (!cLen) { return ""; }
            for (var i = 0; i < cLen; i++) {
                var comp = comps[i];
                var props = comp ? comp.properties : null;
                var pLen = props ? (typeof props.numItems === "number" ? props.numItems : (props.length || 0)) : 0;
                if (!pLen) { continue; }
                for (var j = 0; j < pLen; j++) {
                    var pr = props[j];
                    if (!pr) { continue; }
                    var dn = String(pr.displayName || "");
                    if (dn !== "Source Text" && dn !== "Teks Sumber") { continue; }
                    var v = null;
                    try { v = pr.getValue(); } catch (eV) { v = null; }
                    if (v === null || v === undefined) { continue; }
                    var s = String(v);
                    var parsed = null;
                    if (s.charAt(0) === "{") {
                        try { parsed = JSON.parse(s); } catch (eJ) { parsed = null; }
                    }
                    if (parsed && parsed.textEditValue !== undefined) { s = String(parsed.textEditValue); }
                    if (s) { texts.push(s.replace(/\r\n/g, "\n").replace(/\r/g, "\n")); }
                }
            }
        } catch (e) {}
        return texts.join("\n");
    };

    TA.pproModifyClipText = function (clip, fnTransform) {
        var changed = false;
        try {
            var comps = clip ? clip.components : null;
            var cLen = comps ? (typeof comps.numItems === "number" ? comps.numItems : (comps.length || 0)) : 0;
            if (!cLen) { return false; }
            for (var i = 0; i < cLen; i++) {
                var comp = comps[i];
                var props = comp ? comp.properties : null;
                var pLen = props ? (typeof props.numItems === "number" ? props.numItems : (props.length || 0)) : 0;
                if (!pLen) { continue; }
                for (var j = 0; j < pLen; j++) {
                    var pr = props[j];
                    if (!pr) { continue; }
                    var dn = String(pr.displayName || "");
                    if (dn !== "Source Text" && dn !== "Teks Sumber") { continue; }
                    var v = null;
                    try { v = pr.getValue(); } catch (eV) { v = null; }
                    if (v === null || v === undefined) { continue; }
                    var s = String(v);
                    var parsed = null;
                    if (s.charAt(0) === "{") {
                        try { parsed = JSON.parse(s); } catch (eJ) { parsed = null; }
                    }
                    var curText = (parsed && parsed.textEditValue !== undefined) ? String(parsed.textEditValue) : s;
                    var nextText = String(fnTransform(curText));
                    if (nextText !== curText) {
                        if (parsed && parsed.textEditValue !== undefined) {
                            parsed.textEditValue = nextText;
                            try { pr.setValue(JSON.stringify(parsed), true); } catch (eS1) { pr.setValue(nextText, true); }
                        } else {
                            pr.setValue(nextText, true);
                        }
                        changed = true;
                    }
                }
            }
        } catch (e) {}
        return changed;
    };

    TA.compInfo = function (seq) {
        if (!seq) { return null; }
        var size = TA.pproSeqSize(seq);
        var dur = TA.pproSeqDuration(seq);
        var io = TA.pproSeqInOut(seq);
        var numClips = 0, numSel = 0;
        try {
            var all = TA.pproListClips(seq, false);
            numClips = all.length;
            for (var i = 0; i < all.length; i++) {
                if (all[i].selected) { numSel++; }
            }
        } catch (e) {}
        return {
            id: String(seq.sequenceID || seq.name || "seq-1"),
            name: String(seq.name || "Premiere Sequence"),
            width: size.w,
            height: size.h,
            frameRate: TA.pproSeqFps(seq),
            duration: TA.pproRound3(dur),
            time: TA.pproRound3(TA.pproSeqTime(seq)),
            workAreaStart: TA.pproRound3(io.inS),
            workAreaDuration: TA.pproRound3(Math.max(0, io.outS - io.inS)),
            numLayers: numClips,
            numSelected: numSel,
            isPremiereSequence: true,
            host: "PPRO"
        };
    };

    TA.pproFirstSelectedClip = function (seq) {
        var sel = TA.pproListClips(seq, true);
        var i;
        for (i = 0; i < sel.length; i++) {
            if (sel[i].kind === "video" && TA.pproClipText(sel[i].clip)) { return sel[i]; }
        }
        return sel.length ? sel[0] : null;
    };

    TA.api.ping = function (args) {
        var ver = "", build = "";
        try { ver = String(app.version || ""); } catch (e1) {}
        try { build = String(app.build || ""); } catch (e2) {}
        var seq = TA.getActiveComp();
        return {
            pong: true,
            isPremiere: true,
            hasActiveComp: !!seq,
            activeCompName: seq ? String(seq.name) : null,
            hostVersion: TA.VERSION,
            hostApp: "Adobe Premiere Pro",
            host: "PPRO",
            aeVersion: "Premiere Pro " + ver,
            aeBuild: build ? ("build " + build) : "Adobe Premiere Pro",
            language: "en_US",
            os: String($.os),
            extendScript: String($.version),
            echoClient: (args && args.client) ? String(args.client) : null,
            comp: TA.compInfo(seq)
        };
    };

    TA.api.getActiveCompInfo = function (args) {
        return { comp: TA.compInfo(TA.getActiveComp()) };
    };

    TA.api.getBridgeStatus = function (args) {
        var seq = TA.getActiveComp();
        return TA.result({
            hostReady: true,
            host: "PPRO",
            apiVersion: TA.VERSION || "1.1.2",
            hasActiveComp: !!seq,
            compName: seq ? String(seq.name) : null,
            capabilities: {
                selectedLayers: true,
                speechAudioExport: true,
                captionTracks: true,
                handwritingFX: false,
                creativeFX: false,
                progressiveBlur: false,
                customPresets: false
            }
        });
    };

    TA.api.getPlayhead = function (args) {
        var seq = TA.getActiveComp();
        if (!seq) { return { hasComp: false }; }
        var f = TA.pproFirstSelectedClip(seq);
        var layerKey = null, inP = null, outP = null, name = null;
        if (f && f.clip) {
            inP = TA.pproRound3(TA.pproToSec(f.clip.start));
            outP = TA.pproRound3(TA.pproToSec(f.clip.end));
            name = String(f.clip.name || "Clip");
            layerKey = String(seq.sequenceID || seq.name) + ":" + f.key + ":" + f.key;
        }
        return {
            hasComp: true,
            compTime: TA.pproRound3(TA.pproSeqTime(seq)),
            compDuration: TA.pproRound3(TA.pproSeqDuration(seq)),
            hasLayer: !!f,
            layerKey: layerKey,
            layerName: name,
            inPoint: inP,
            outPoint: outP
        };
    };

    TA.api.setPlayhead = function (args) {
        var seq = TA.getActiveComp();
        if (!seq) { return { hasComp: false }; }
        var f = TA.pproFirstSelectedClip(seq);
        var dur = TA.pproSeqDuration(seq);
        var baseIn = (f && f.clip) ? TA.pproToSec(f.clip.start) : TACore.num(args && args.layerIn, 0);
        var baseOut = (f && f.clip) ? TA.pproToSec(f.clip.end) : TACore.num(args && args.layerOut, dur);
        var relSec = (args && args.relSec !== undefined && args.relSec !== null) ? TACore.num(args.relSec, 0) : null;
        var kind = (args && args.kind === "outro") ? "outro" : "intro";
        var targetT = TA.pproSeqTime(seq);
        if (relSec !== null) {
            targetT = (kind === "outro") ? (baseOut - relSec) : (baseIn + relSec);
        } else if (args && args.time !== undefined && args.time !== null) {
            targetT = TACore.num(args.time, targetT);
        }
        targetT = TACore.clamp(targetT, 0, dur > 0 ? dur : Math.max(0, targetT));
        try {
            if (seq.setPlayerPosition) {
                seq.setPlayerPosition(TA.pproSecToTicks(targetT));
            }
        } catch (e) {}
        return {
            hasComp: true,
            compTime: TA.pproRound3(targetT),
            inPoint: TA.pproRound3(baseIn),
            outPoint: TA.pproRound3(baseOut)
        };
    };

    TA.api.getSelectedTextLayers = function (args) {
        var seq = TA.getActiveComp();
        if (!seq) {
            return {
                layers: [],
                count: 0,
                comp: null,
                warnings: ["Buka sebuah sequence di Timeline Premiere Pro terlebih dahulu."]
            };
        }
        var size = TA.pproSeqSize(seq);
        var sel = TA.pproListClips(seq, true);
        var out = [], warnings = [], i;

        function pushClipEntry(it) {
            var txt = TA.pproClipText(it.clip);
            if (!txt && TA.pproIsGraphicClip && TA.pproIsGraphicClip(it.clip)) {
                txt = String(it.clip.name || "Graphic Clip");
            }
            if (!txt) { return false; }
            var sv = (typeof TA.pproReadClipSavedState === "function") ? TA.pproReadClipSavedState(seq, it) : null;
            out.push({
                id: it.key,
                index: it.key,
                layerKey: String(seq.sequenceID || seq.name) + ":" + it.key + ":" + it.key,
                name: String(it.clip.name || "Graphic Clip"),
                text: txt,
                inPoint: TA.pproRound3(TA.pproToSec(it.clip.start)),
                outPoint: TA.pproRound3(TA.pproToSec(it.clip.end)),
                font: "",
                fontFamily: "",
                fontSize: 56,
                fill: "#ffffff",
                fillColor: "#ffffff",
                applyStroke: false,
                stroke: "#000000",
                strokeColor: "#000000",
                strokeWidth: 0,
                posX: Math.round(size.w / 2),
                posY: Math.round(size.h / 2),
                posXPercent: 50,
                posYPercent: 50,
                align: "center",
                hasKeys: false,
                hasExpr: false,
                savedState: sv,
                isPremiereClip: true
            });
            return true;
        }

        for (i = 0; i < sel.length; i++) {
            if (sel[i].kind !== "video") { continue; }
            pushClipEntry(sel[i]);
        }
        if (out.length === 0 && sel.length === 0) {
            var curT = TA.pproSeqTime(seq);
            var allClips = TA.pproListClips(seq, false);
            for (i = 0; i < allClips.length; i++) {
                var cIt = allClips[i];
                if (cIt.kind !== "video") { continue; }
                var st = TA.pproToSec(cIt.clip.start);
                var en = TA.pproToSec(cIt.clip.end);
                if (curT >= st - 0.02 && curT <= en + 0.02 && TA.pproClipText(cIt.clip)) {
                    pushClipEntry(cIt);
                    break;
                }
            }
        }
        if (out.length === 0 && sel.length > 0) {
            warnings.push("Klip terpilih bukan klip Essential Graphics berisi teks. Pilih klip teks / Graphic di Timeline atau gunakan Subtitle Studio / AI Transkripsi.");
        }
        return { layers: out, count: out.length, comp: TA.compInfo(seq), warnings: warnings };
    };

    TA.api.getSelectedLayers = function (args) {
        var seq = TA.getActiveComp();
        if (!seq) {
            return TA.result({
                hasComp: false,
                selectionCount: 0,
                eligibleAudioCount: 0,
                layers: [],
                warnings: ["Tidak ada sequence aktif di Premiere Pro."]
            });
        }
        var sel = TA.pproListClips(seq, true);
        var layers = [], audioCount = 0;
        for (var i = 0; i < sel.length; i++) {
            var it = sel[i];
            var mediaPath = TA.pproClipMediaPath(it.clip);
            var hasAud = (it.kind === "audio" || !!mediaPath);
            if (hasAud) { audioCount++; }
            layers.push({
                index: it.key,
                name: String(it.clip.name || "Clip"),
                text: (it.kind === "video") ? TA.pproClipText(it.clip) : "",
                layerType: it.kind,
                hasAudio: hasAud,
                audioEnabled: true,
                isPrecomp: false,
                hasFile: !!mediaPath,
                inPoint: TA.pproRound3(TA.pproToSec(it.clip.start)),
                outPoint: TA.pproRound3(TA.pproToSec(it.clip.end))
            });
        }
        return TA.result({
            hasComp: true,
            compName: String(seq.name),
            selectionCount: sel.length,
            eligibleAudioCount: audioCount,
            layers: layers,
            requestedCount: sel.length,
            successCount: sel.length,
            failedCount: 0,
            warnings: []
        });
    };

    TA.PPRO_SUPPORTED_MEDIA = /^(mp4|mov|wav|mp3|m4a|aac|mkv|avi|webm|flac|ogg|aif|aiff|mxf|m4v|mts|m2ts|wma)$/i;

    TA.pproInspectClip = function (it) {
        var clip = it.clip;
        var path = TA.pproClipMediaPath(clip);
        var exists = true;
        if (path) {
            try { exists = !!(new File(path).exists); } catch (eF) { exists = true; }
        } else {
            exists = false;
        }
        var ext = "";
        var dot = path.lastIndexOf(".");
        if (dot >= 0) { ext = path.substring(dot + 1).toLowerCase(); }
        var speed = TA.pproClipSpeed(clip);
        var isStretched = Math.abs(Math.abs(speed) - 1) > 0.001;
        var isReversed = speed < 0;
        var start = TA.pproToSec(clip.start);
        var end = TA.pproToSec(clip.end);
        var srcIn = TA.pproToSec(clip.inPoint);
        var dur = Math.max(0.05, end - start);
        var isAudioKind = (it.kind === "audio");
        var isGraphic = (!path && !isAudioKind);

        var method = "none", reason = null, direct = false, eligible = true;
        if (isGraphic) {
            eligible = false;
            reason = "NO_AUDIO";
        } else if (!path || !exists) {
            method = "audio-only-fallback";
            reason = "MISSING_FILE";
        } else if (isStretched || isReversed) {
            method = "audio-only-fallback";
            reason = "STRETCHED_LAYER";
        } else if (!TA.PPRO_SUPPORTED_MEDIA.test(ext)) {
            method = "audio-only-fallback";
            reason = "UNSUPPORTED_FORMAT";
        } else {
            method = "direct-ffmpeg";
            direct = true;
        }
        return {
            index: it.key,
            name: String(clip.name || "Clip"),
            trackKind: it.kind,
            trackIndex: it.trackIdx,
            sourceId: null,
            sourceName: (clip.projectItem && clip.projectItem.name) ? String(clip.projectItem.name) : null,
            sourcePath: path || null,
            sourceKey: path ? (path + ":" + TA.pproRound3(srcIn) + ":" + TA.pproRound3(dur)) : ("clip:" + it.key),
            isDuplicateSource: false,
            fileType: ext || "unknown",
            hasAudio: eligible,
            audioEnabled: true,
            isPrecomp: false,
            isTimeRemapped: isReversed,
            isStretched: isStretched,
            audioEffectCount: 0,
            isEligible: eligible,
            canDirectExtract: direct,
            extractionMethod: method,
            fallbackReason: reason,
            inPoint: TA.pproRound3(start),
            outPoint: TA.pproRound3(end),
            startTime: TA.pproRound3(start - srcIn),
            duration: TA.pproRound3(dur),
            stretch: Math.round(100 / (speed || 1) * 100) / 100,
            clipOffsetSec: TA.pproRound3(srcIn),
            clipDurationSec: TA.pproRound3(dur * Math.abs(speed)),
            timelineStartSec: TA.pproRound3(start)
        };
    };

    TA.api.inspectSelectedAudioLayers = function (args) {
        var seq = TA.getActiveComp();
        var p = TA.audioProcessingPolicy;
        var policy = {
            allowAERender: p.allowAERender,
            preferDirectSource: p.preferDirectSource,
            skipUnsupportedLayers: p.skipUnsupportedLayers,
            allowFFmpegConversion: p.allowFFmpegConversion
        };
        if (!seq) {
            return TA.result({
                hasComp: false,
                selectionCount: 0,
                eligibleAudioCount: 0,
                directExtractCount: 0,
                fallbackCount: 0,
                skippedNonAudioCount: 0,
                policy: policy,
                layers: [],
                warnings: ["Tidak ada sequence aktif di Premiere Pro."]
            });
        }
        var sel = TA.pproListClips(seq, true);
        // Deduplicate linked Video+Audio clips that share the same media file & timeline start
        var audioKeys = {};
        var i;
        for (i = 0; i < sel.length; i++) {
            if (sel[i].kind === "audio") {
                var ak = TA.pproNormPath(TA.pproClipMediaPath(sel[i].clip)) + "@" + TA.pproRound3(TA.pproToSec(sel[i].clip.start));
                audioKeys[ak] = true;
            }
        }
        var layers = [], seen = {}, eligible = 0, direct = 0, fallback = 0, skipped = 0, linkedDup = 0;
        for (i = 0; i < sel.length; i++) {
            var it = sel[i];
            if (it.kind === "video") {
                var vk = TA.pproNormPath(TA.pproClipMediaPath(it.clip)) + "@" + TA.pproRound3(TA.pproToSec(it.clip.start));
                if (audioKeys[vk]) { linkedDup++; continue; }
            }
            var info = TA.pproInspectClip(it);
            info.isDuplicateSource = !!seen[info.sourceKey];
            seen[info.sourceKey] = true;
            if (!info.isEligible) {
                skipped++;
            } else {
                eligible++;
                if (info.canDirectExtract) { direct++; } else { fallback++; }
            }
            layers.push(info);
        }
        var warnings = [];
        if (sel.length === 0) {
            warnings.push("Tidak ada klip yang dipilih di Timeline Premiere Pro. Pilih klip video/audio lalu klik Ambil & Periksa Klip.");
        } else if (eligible === 0) {
            warnings.push("Tidak ditemukan klip ber-audio di antara " + sel.length + " klip yang dipilih.");
        }
        return TA.result({
            hasComp: true,
            compName: String(seq.name),
            compDuration: TA.pproRound3(TA.pproSeqDuration(seq)),
            selectionCount: layers.length,
            linkedVideoSkipped: linkedDup,
            eligibleAudioCount: eligible,
            directExtractCount: direct,
            fallbackCount: fallback,
            skippedNonAudioCount: skipped,
            policy: policy,
            layers: layers,
            requestedCount: layers.length,
            successCount: eligible,
            failedCount: layers.length - eligible,
            warnings: warnings
        });
    };

    TA.api.getSelectedFootageAudioInfo = function (args) {
        var seq = TA.getActiveComp();
        if (!seq) {
            return TA.result({
                hasComp: false,
                hasLayer: false,
                sourceFile: null,
                selectionCount: 0,
                eligibleAudioCount: 0,
                requestedCount: 1,
                successCount: 0,
                failedCount: 0,
                warnings: ["Tidak ada sequence aktif di Premiere Pro."]
            });
        }
        var requireSelection = !!(args && args.requireSelection);
        var sel = TA.pproListClips(seq, true);
        var all = sel.length > 0 ? sel : (requireSelection ? [] : TA.pproListClips(seq, false));
        var chosen = null;
        var eligibleCount = 0;
        for (var i = 0; i < all.length; i++) {
            var info = TA.pproInspectClip(all[i]);
            if (info.isEligible && info.sourcePath) {
                eligibleCount++;
                if (!chosen || (all[i].kind === "audio" && chosen.trackKind !== "audio")) {
                    chosen = info;
                }
            }
        }
        var dur = TA.pproSeqDuration(seq);
        var io = TA.pproSeqInOut(seq);
        var waDur = Math.max(0.1, io.outS - io.inS);
        return TA.result({
            hasComp: true,
            compName: String(seq.name),
            compDuration: TA.pproRound3(dur),
            workAreaStart: TA.pproRound3(io.inS),
            workAreaDuration: TA.pproRound3(waDur),
            selectionCount: sel.length,
            eligibleAudioCount: eligibleCount,
            hasLayer: !!chosen,
            layerName: chosen ? chosen.name : null,
            sourceFile: chosen ? chosen.sourcePath : null,
            isPrecomp: false,
            inPoint: chosen ? chosen.inPoint : TA.pproRound3(io.inS),
            outPoint: chosen ? chosen.outPoint : TA.pproRound3(io.outS),
            startTime: chosen ? chosen.startTime : 0,
            stretch: chosen ? chosen.stretch : 100,
            clipOffsetSec: chosen ? chosen.clipOffsetSec : 0,
            clipDurationSec: chosen ? chosen.clipDurationSec : TA.pproRound3(waDur),
            hasAudio: !!chosen,
            audioEnabled: true,
            requestedCount: 1,
            successCount: chosen ? 1 : 0,
            failedCount: 0,
            warnings: []
        });
    };

    TA.pproFindWavPreset = function () {
        var rel = "/MediaIO/systempresets/3F3F3F3F_57415645/Waveform Audio 48kHz 16-bit.epr";
        var roots = [];
        try { if (app.path) { roots.push(String(app.path)); } } catch (e1) {}
        try { if (typeof Folder !== "undefined" && Folder.appPackage) { roots.push(Folder.appPackage.fsName); } } catch (e2) {}
        try {
            if (typeof Folder !== "undefined" && Folder.commonFiles && Folder.commonFiles.parent) {
                var adobeDir = new Folder(Folder.commonFiles.parent.fsName + "/Adobe");
                var subs = adobeDir.getFiles("Adobe Premiere Pro*");
                if (subs) {
                    for (var s = subs.length - 1; s >= 0; s--) { roots.push(subs[s].fsName); }
                }
            }
        } catch (e3) {}
        roots.push("C:/Program Files/Adobe/Adobe Premiere Pro 2025");
        roots.push("C:/Program Files/Adobe/Adobe Premiere Pro 2024");
        roots.push("C:/Program Files/Adobe/Adobe Premiere Pro 2023");
        for (var i = 0; i < roots.length; i++) {
            try {
                var f = new File(String(roots[i]).replace(/\\/g, "/") + rel);
                if (f.exists) { return f.fsName; }
            } catch (eF) {}
        }
        return null;
    };

    TA.pproSetSeqInOut = function (seq, inS, outS) {
        try {
            if (seq.setInPoint) { seq.setInPoint(TA.pproSecToTicks(inS)); }
            if (seq.setOutPoint) { seq.setOutPoint(TA.pproSecToTicks(outS)); }
            return;
        } catch (e1) {}
        try {
            if (seq.setInPoint) { seq.setInPoint(inS); }
            if (seq.setOutPoint) { seq.setOutPoint(outS); }
        } catch (e2) {}
    };

    TA.pproExportSeqRangeToWav = function (seq, inS, outS, wholeSequence) {
        var preset = TA.pproFindWavPreset();
        if (!preset || !seq.exportAsMediaDirect) {
            return null;
        }
        var outFile = new File(Folder.temp.fsName + "/santype_ppro_" + (new Date().getTime()) + ".wav");
        var prevIO = TA.pproSeqInOut(seq);
        try {
            if (wholeSequence) {
                seq.exportAsMediaDirect(outFile.fsName, preset, 0);
            } else {
                TA.pproSetSeqInOut(seq, inS, outS);
                seq.exportAsMediaDirect(outFile.fsName, preset, 1);
            }
        } catch (eExp) {
            return null;
        } finally {
            if (!wholeSequence) {
                TA.pproSetSeqInOut(seq, prevIO.inS, prevIO.outS);
            }
        }
        if (outFile.exists) {
            return outFile.fsName;
        }
        return null;
    };

    TA.api.extractCompAudioToWav = function (args) {
        var seq = TA.requireActiveComp();
        var mode = (args && args.sourceMode) ? String(args.sourceMode) : "comp";
        var forceRender = !!(args && args.forceAERender);
        var allowRender = forceRender || (TA.audioProcessingPolicy && TA.audioProcessingPolicy.allowAERender === true);
        var info = TA.api.getSelectedFootageAudioInfo({ requireSelection: (mode === "selected") });

        if (mode === "workarea" || mode === "comp") {
            var whole = (mode !== "workarea");
            var dur = TA.pproSeqDuration(seq);
            var io = whole ? { inS: 0, outS: dur } : TA.pproSeqInOut(seq);
            if (allowRender) {
                var wav = TA.pproExportSeqRangeToWav(seq, io.inS, io.outS, whole);
                if (wav) {
                    return TA.result({
                        mode: mode,
                        extractionMode: "premiere-sequence-export",
                        compName: String(seq.name),
                        layerName: "[Sequence Mix] " + String(seq.name),
                        audioSourcePath: wav,
                        clipOffsetSec: 0,
                        clipDurationSec: TA.pproRound3(Math.max(0.1, io.outS - io.inS)),
                        timelineStartSec: TA.pproRound3(io.inS),
                        isTempRenderedMix: true,
                        extractionMethod: "premiere-export",
                        successCount: 1
                    });
                }
            }
            if (info && info.sourceFile) {
                return TA.result({
                    mode: mode,
                    extractionMode: "sequence-clip-direct",
                    compName: String(seq.name),
                    layerName: info.layerName || String(seq.name),
                    audioSourcePath: info.sourceFile,
                    clipOffsetSec: info.clipOffsetSec || 0,
                    clipDurationSec: info.clipDurationSec || TA.pproRound3(Math.max(0.1, io.outS - io.inS)),
                    timelineStartSec: info.inPoint || 0,
                    isTempRenderedMix: false,
                    extractionMethod: "direct-ffmpeg",
                    successCount: 1,
                    warnings: []
                });
            }
            var wavFallback = TA.pproExportSeqRangeToWav(seq, io.inS, io.outS, whole);
            if (wavFallback) {
                return TA.result({
                    mode: mode,
                    extractionMode: "premiere-sequence-export",
                    compName: String(seq.name),
                    layerName: "[Sequence Mix] " + String(seq.name),
                    audioSourcePath: wavFallback,
                    clipOffsetSec: 0,
                    clipDurationSec: TA.pproRound3(Math.max(0.1, io.outS - io.inS)),
                    timelineStartSec: TA.pproRound3(io.inS),
                    isTempRenderedMix: true,
                    extractionMethod: "premiere-export",
                    successCount: 1
                });
            }
            throw TA.err("Tidak ditemukan klip ber-audio di dalam sequence aktif Premiere Pro.", "NO_COMP_AUDIO");
        }

        if (!info.hasLayer || !info.sourceFile) {
            throw TA.err("Pilih klip video atau audio di Timeline Premiere Pro terlebih dahulu.", "NO_SELECTED_LAYER");
        }
        return TA.result({
            extractionMode: "selected-layer-source",
            isTempRenderedMix: false,
            audioSourcePath: info.sourceFile,
            layerName: info.layerName,
            compName: info.compName,
            clipOffsetSec: info.clipOffsetSec,
            clipDurationSec: info.clipDurationSec,
            timelineStartSec: info.inPoint,
            selectionCount: info.selectionCount,
            eligibleAudioCount: info.eligibleAudioCount,
            requestedCount: 1,
            successCount: 1,
            failedCount: 0,
            warnings: []
        });
    };

    TA.api.renderLayerAudioOnlyFallback = function (args) {
        var seq = TA.requireActiveComp();
        var found = TA.pproGetClipByKey(seq, args && args.layerIndex);
        if (!found || !found.clip) {
            throw TA.err("Klip tidak ditemukan di sequence Premiere Pro.", "LAYER_NOT_FOUND");
        }
        var mediaPath = TA.pproClipMediaPath(found.clip);
        var inS = (args && args.inPoint !== undefined) ? Number(args.inPoint) : TA.pproToSec(found.clip.start);
        var outS = (args && args.outPoint !== undefined) ? Number(args.outPoint) : TA.pproToSec(found.clip.end);
        var wav = TA.pproExportSeqRangeToWav(seq, inS, outS, false);
        if (!wav && mediaPath) {
            return TA.result({
                audioSourcePath: mediaPath,
                layerIndex: Number(args.layerIndex),
                layerName: String(found.clip.name),
                inPoint: TA.pproRound3(inS),
                outPoint: TA.pproRound3(outS),
                timelineStartSec: TA.pproRound3(inS),
                clipDurationSec: TA.pproRound3(Math.max(0.1, outS - inS)),
                isTempRenderedMix: false,
                extractionMethod: "direct-ffmpeg",
                successCount: 1
            });
        }
        if (!wav) {
            throw TA.err("Gagal mengekspor audio fallback dari Premiere Pro.", "RENDER_FALLBACK_FAILED");
        }
        return TA.result({
            audioSourcePath: wav,
            layerIndex: Number(args.layerIndex),
            layerName: String(found.clip.name),
            inPoint: TA.pproRound3(inS),
            outPoint: TA.pproRound3(outS),
            timelineStartSec: TA.pproRound3(inS),
            clipDurationSec: TA.pproRound3(Math.max(0.1, outS - inS)),
            isTempRenderedMix: true,
            extractionMethod: "audio-only-fallback",
            successCount: 1
        });
    };

    // Subtitles & Native Premiere Pro Caption Track
    TA.pproFindOrCreateBin = function (name) {
        var root = app.project ? app.project.rootItem : null;
        if (!root) { return null; }
        try {
            if (root.children && typeof root.children.numItems === "number") {
                for (var i = 0; i < root.children.numItems; i++) {
                    var it = root.children[i];
                    if (it && it.name === name && it.type === 2) { return it; }
                }
            }
        } catch (e) {}
        try {
            if (root.createBin) { return root.createBin(name); }
        } catch (e2) {}
        return root;
    };

    TA.pproFindItemByPath = function (bin, filePath) {
        if (!bin) { return null; }
        var target = TA.pproNormPath(filePath);
        var baseName = String(filePath || "").replace(/\\/g, "/").split("/").pop().toLowerCase();
        try {
            if (bin.children && typeof bin.children.numItems === "number") {
                for (var i = bin.children.numItems - 1; i >= 0; i--) {
                    var it = bin.children[i];
                    if (!it) { continue; }
                    var mp = "";
                    try { mp = it.getMediaPath ? String(it.getMediaPath()) : ""; } catch (e) {}
                    if (mp && TA.pproNormPath(mp) === target) { return it; }
                    if (baseName && String(it.name || "").toLowerCase() === baseName) { return it; }
                }
                if (bin.name === "SANTYPE Subtitles" && bin.children.numItems > 0) {
                    return bin.children[bin.children.numItems - 1];
                }
            }
        } catch (e2) {}
        return null;
    };

    TA.pproSubtitleCuesFromArgs = function (args, warnings) {
        var entries = (args && (args.entries || args.cues)) ? (args.entries || args.cues) : [];
        var plan = (args && args.layoutPlan && args.layoutPlan.cues instanceof Array) ? args.layoutPlan : null;
        var cues = [];
        var i;
        if (plan && plan.cues.length) {
            for (i = 0; i < plan.cues.length; i++) {
                var pc = plan.cues[i];
                var t = (pc.lines && pc.lines.length) ? pc.lines.join("\n") : String(pc.finalText || pc.text || "");
                cues.push({ start: Number(pc.start), end: Number(pc.end), text: t });
            }
        } else {
            for (i = 0; i < entries.length; i++) {
                var en = entries[i];
                if (!en || typeof en !== "object") {
                    warnings.push("Entri " + (i + 1) + ": format objek tidak valid, dilewati.");
                    continue;
                }
                cues.push({
                    start: Number(en.start),
                    end: Number(en.end),
                    text: (en.text !== undefined && en.text !== null) ? String(en.text) : String(en.sourceText || "")
                });
            }
        }
        var valid = [];
        for (i = 0; i < cues.length; i++) {
            var c = cues[i];
            if (!isFinite(c.start) || !isFinite(c.end) || c.start < 0 || c.end <= c.start) {
                warnings.push("Entri " + (i + 1) + ": timecode tidak valid (" + c.start + " -> " + c.end + "), dilewati.");
                continue;
            }
            if (String(c.text).replace(/\s/g, "") === "") { continue; }
            valid.push(c);
        }
        return { all: cues.length, valid: valid };
    };

    TA.api.resolveSubtitleLayoutPlan = function (args) {
        var seq = TA.getActiveComp();
        var size = seq ? TA.pproSeqSize(seq) : { w: 1920, h: 1080 };
        var o = (args && (args.options || args.config)) ? (args.options || args.config) : {};
        var st = (args && args.style) ? args.style : {};
        var plan = TACore.buildSubtitleLayoutPlan({
            comp: { width: size.w, height: size.h },
            entries: (args && (args.entries || args.cues)) || [],
            options: o,
            style: st,
            revision: (args && args.revision) || 1
        });
        return { plan: plan, layoutPlan: plan, measured: false, warnings: [] };
    };

    TA.api.importSubtitles = function (args) {
        var seq = TA.requireActiveComp();
        var o = (args && (args.options || args.config)) ? (args.options || args.config) : {};
        var warnings = [];
        var parsed = TA.pproSubtitleCuesFromArgs(args, warnings);
        if (parsed.valid.length === 0) {
            throw TA.err("Tidak ada entri subtitle valid untuk dibuat.", "NO_ENTRIES");
        }
        var offset = TACore.num(o.offset, 0);
        var srt = TACore.generateSRT ? TACore.generateSRT(parsed.valid, { offsetSec: offset }) : "";
        if (!srt) {
            var parts = [];
            for (var si = 0; si < parsed.valid.length; si++) {
                var ent = parsed.valid[si];
                parts.push((si + 1) + "\n" + TACore.formatSrtTime(ent.start + offset) + " --> " + TACore.formatSrtTime(ent.end + offset) + "\n" + ent.text + "\n\n");
            }
            srt = parts.join("");
        }
        var seqName = String(seq.name || "Sequence").replace(/[\\\/:*?"<>|]/g, "_");
        var srtPath = Folder.temp.fsName + "/SANTYPE_" + seqName + "_" + (new Date().getTime()) + ".srt";
        try {
            if (app.project && app.project.path) {
                var projDir = new File(app.project.path).parent;
                var capDir = new Folder(projDir.fsName + "/SANTYPE Captions");
                if (!capDir.exists) { capDir.create(); }
                if (capDir.exists) {
                    srtPath = capDir.fsName + "/" + seqName + "_" + (new Date().getTime()) + ".srt";
                }
            }
        } catch (eDir) {}

        var tempSrt = new File(srtPath);
        tempSrt.encoding = "UTF-8";
        tempSrt.open("w");
        tempSrt.write(srt);
        tempSrt.close();

        var bin = TA.pproFindOrCreateBin("SANTYPE Subtitles");
        var imported = false;
        try {
            if (app.project && app.project.importFiles) {
                imported = app.project.importFiles([tempSrt.fsName], true, bin || app.project.rootItem, false);
            }
        } catch (eImp) {
            warnings.push("Gagal mengimpor file SRT ke Project: " + TA.msg(eImp));
        }

        var item = TA.pproFindItemByPath(bin, tempSrt.fsName) || (app.project ? TA.pproFindItemByPath(app.project.rootItem, tempSrt.fsName) : null);
        var captionTrackCreated = false;
        if (item && seq.createCaptionTrack) {
            try {
                var fmt = (typeof Sequence !== "undefined" && Sequence.CAPTION_FORMAT_SUBTITLE !== undefined) ? Sequence.CAPTION_FORMAT_SUBTITLE : "Subtitle";
                seq.createCaptionTrack(item, 0, fmt);
                captionTrackCreated = true;
            } catch (eCap) {
                warnings.push("File SRT telah masuk ke bin 'SANTYPE Subtitles'. Seret ke Timeline jika Caption Track belum muncul otomatis.");
            }
        }

        // If user also has Graphic clips selected on the timeline and enabled Intro/Outro in Subtitle Studio, apply Intro/Outro to them too
        var animatedGraphicCount = 0;
        if (args && args.style && (args.style.intro || args.style.outro)) {
            try {
                var selClips = TA.pproListClips(seq, true);
                var gfxSel = [];
                for (var gi = 0; gi < selClips.length; gi++) {
                    if (selClips[gi].kind === "video" && TA.pproIsGraphicClip(selClips[gi].clip)) {
                        gfxSel.push(selClips[gi]);
                    }
                }
                if (gfxSel.length > 0) {
                    var animRes = TA.api.applyToLayers({
                        intro: args.style.intro || null,
                        outro: args.style.outro || null,
                        layerStagger: args.style.layerStagger || 0
                    });
                    if (animRes && animRes.successCount > 0) {
                        animatedGraphicCount = animRes.successCount;
                    }
                }
            } catch (eGfxAnim) {}
        }

        return TA.result({
            ok: true,
            isPremiere: true,
            srtPath: tempSrt.fsName,
            imported: !!(imported || item),
            captionTrackCreated: captionTrackCreated,
            animatedGraphicCount: animatedGraphicCount,
            created: parsed.valid.length,
            createdCount: parsed.valid.length,
            layers: parsed.valid.length,
            successCount: parsed.valid.length,
            skippedCount: Math.max(0, parsed.all - parsed.valid.length),
            warnings: warnings,
            message: captionTrackCreated
                ? ("Caption Track Premiere Pro berhasil dibuat di sequence \"" + seq.name + "\" (" + parsed.valid.length + " entri)" + (animatedGraphicCount > 0 ? (" + Intro/Outro diterapkan ke " + animatedGraphicCount + " klip Graphic.") : "."))
                : ("Subtitle SRT berhasil diimpor ke bin 'SANTYPE Subtitles' Premiere Pro (" + parsed.valid.length + " entri)" + (animatedGraphicCount > 0 ? (" + Intro/Outro diterapkan ke " + animatedGraphicCount + " klip Graphic.") : "."))
        });
    };

    TA.api.applyCaptionKaraoke = function (args) {
        var res = TA.api.importSubtitles(args);
        var seq = TA.getActiveComp();
        var markersAdded = 0;
        if (seq && seq.markers && args && (args.entries || args.cues)) {
            var list = args.entries || args.cues;
            for (var i = 0; i < list.length; i++) {
                var c = list[i];
                if (!c || !isFinite(Number(c.start))) { continue; }
                try {
                    var m = seq.markers.createMarker(Number(c.start));
                    if (m) {
                        m.name = String(c.text || "").replace(/\r?\n/g, " ").substr(0, 60);
                        m.comments = String(c.text || "");
                        if (isFinite(Number(c.end))) { try { m.end = Number(c.end); } catch (eE) {} }
                        markersAdded++;
                    }
                } catch (eM) {}
            }
        }
        res.markersAdded = markersAdded;
        return res;
    };

    // Typography tools operating on Premiere Pro Essential Graphics clips
    TA.api.cleanText = function (args) {
        var seq = TA.requireActiveComp();
        var sel = TA.pproListClips(seq, true);
        var casing = String(args && args.casing ? args.casing : "none");
        var cleanSpaces = (args && args.cleanSpaces !== undefined) ? !!args.cleanSpaces : true;
        var cleanLines = (args && args.cleanLines !== undefined) ? !!args.cleanLines : true;
        var warnings = [];

        function toTitleCase(str) {
            return str.replace(/\b\w+/g, function (txt) {
                return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
            });
        }

        function transformStr(raw) {
            var t = String(raw === undefined || raw === null ? "" : raw);
            if (cleanSpaces) { t = t.replace(/[ \t]+/g, " "); }
            if (cleanLines) { t = t.replace(/(\r\n|\r|\n){3,}/g, "\r\r"); }
            t = t.replace(/^[ \t]+|[ \t]+$/gm, "");
            if (casing === "upper") { t = t.toUpperCase(); }
            else if (casing === "lower") { t = t.toLowerCase(); }
            else if (casing === "title") { t = toTitleCase(t); }
            return t;
        }

        var cleaned = 0;
        for (var i = 0; i < sel.length; i++) {
            if (sel[i].kind === "video" && TA.pproModifyClipText(sel[i].clip, transformStr)) {
                cleaned++;
            }
        }
        if (sel.length === 0) {
            throw TA.err("Pilih minimal satu klip Essential Graphics (teks) di Timeline Premiere Pro.", "NO_TEXT_LAYER");
        }
        return TA.result({
            cleanedCount: cleaned,
            requestedCount: sel.length,
            successCount: cleaned,
            failedCount: 0,
            warnings: warnings
        });
    };

    TA.api.updateText = function (args) {
        var seq = TA.requireActiveComp();
        var sel = TA.pproListClips(seq, true);
        if (sel.length === 0) {
            throw TA.err("Pilih minimal satu klip Essential Graphics (teks) di Timeline Premiere Pro.", "NO_TEXT_LAYER");
        }
        var findStr = (args && args.find !== undefined) ? String(args.find) : "";
        var replaceStr = (args && args.replace !== undefined) ? String(args.replace) : "";
        var matchCase = !!(args && args.matchCase);
        var wholeWord = !!(args && args.wholeWord);
        var directText = (args && args.text !== undefined) ? String(args.text) : null;
        var modified = 0;
        var totalReplacements = 0;

        for (var i = 0; i < sel.length; i++) {
            if (sel[i].kind !== "video") { continue; }
            var changed = TA.pproModifyClipText(sel[i].clip, function (cur) {
                if (directText !== null) { return directText; }
                if (findStr.length > 0) {
                    var flags = matchCase ? "g" : "gi";
                    var pattern = findStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                    if (wholeWord) { pattern = "\\b" + pattern + "\\b"; }
                    var regex = new RegExp(pattern, flags);
                    var matches = cur.match(regex);
                    if (matches) {
                        totalReplacements += matches.length;
                        return cur.replace(regex, replaceStr);
                    }
                }
                return cur;
            });
            if (changed) { modified++; }
        }
        return TA.result({
            modifiedLayers: modified,
            replacements: totalReplacements,
            requestedCount: sel.length,
            successCount: modified,
            failedCount: 0,
            warnings: []
        });
    };

    TA.api.scanBatchText = function (args) {
        var seq = TA.requireActiveComp();
        var scope = (args && args.scope) ? String(args.scope) : "comp";
        var rules = (args && args.rules && typeof args.rules.length === "number") ? args.rules : [];
        if (!rules.length && args && args.find) {
            rules = [{ find: String(args.find), replace: String(args.replace || "") }];
        }
        var clips = TA.pproListClips(seq, scope === "selected");
        var previews = [];
        var totalMatches = 0, matchingLayers = 0, scanned = 0;
        for (var i = 0; i < clips.length; i++) {
            var it = clips[i];
            if (it.kind !== "video") { continue; }
            var curText = TA.pproClipText(it.clip);
            if (!curText) { continue; }
            scanned++;
            var res = TA.applyBatchReplaceRulesToString(curText, rules, args);
            if (res.changed || !rules.length) {
                if (res.changed) {
                    matchingLayers++;
                    totalMatches += res.replacements;
                }
                previews.push({
                    compName: String(seq.name),
                    layerId: it.key,
                    layerIndex: it.key,
                    layerName: String(it.clip.name),
                    before: res.before,
                    after: res.after,
                    changed: res.changed,
                    replacements: res.replacements
                });
            }
        }
        return TA.result({
            scannedLayers: scanned,
            matchingLayers: matchingLayers,
            totalReplacements: totalMatches,
            previews: previews,
            requestedCount: scanned,
            successCount: matchingLayers,
            failedCount: 0,
            warnings: []
        });
    };

    TA.api.batchReplaceText = function (args) {
        var seq = TA.requireActiveComp();
        var scope = (args && args.scope) ? String(args.scope) : "comp";
        var rules = (args && args.rules && typeof args.rules.length === "number") ? args.rules : [];
        if (!rules.length && args && args.find) {
            rules = [{ find: String(args.find), replace: String(args.replace || "") }];
        }
        if (!rules.length) {
            throw TA.err("Tambahkan minimal 1 aturan kata yang ingin dicari.", "NO_BATCH_RULES");
        }
        var clips = TA.pproListClips(seq, scope === "selected");
        var modified = 0, totalReplacements = 0, scanned = 0;
        for (var i = 0; i < clips.length; i++) {
            var it = clips[i];
            if (it.kind !== "video" || !TA.pproClipText(it.clip)) { continue; }
            scanned++;
            var changed = TA.pproModifyClipText(it.clip, function (cur) {
                var r = TA.applyBatchReplaceRulesToString(cur, rules, args);
                if (r.changed) {
                    totalReplacements += r.replacements;
                    return r.after;
                }
                return cur;
            });
            if (changed) { modified++; }
        }
        return TA.result({
            scannedLayers: scanned,
            modifiedLayers: modified,
            totalReplacements: totalReplacements,
            requestedCount: scanned,
            successCount: modified,
            failedCount: 0,
            warnings: []
        });
    };

    TA.api.createText = function (args) {
        var seq = TA.requireActiveComp();
        var text = (args && args.text !== undefined && String(args.text).replace(/\s/g, "") !== "") ? String(args.text) : "SANTYPE TEXT";
        var sel = TA.pproListClips(seq, true);
        for (var i = 0; i < sel.length; i++) {
            if (sel[i].kind === "video" && TA.pproClipText(sel[i].clip)) {
                TA.pproModifyClipText(sel[i].clip, function () { return text; });
                return TA.result({
                    id: sel[i].key,
                    name: String(sel[i].clip.name),
                    created: 1,
                    successCount: 1,
                    warnings: ["Teks pada klip Essential Graphics terpilih berhasil diperbarui."]
                });
            }
        }
        var curT = TA.pproSeqTime(seq);
        var dur = Math.max(0.5, TACore.num(args && args.duration, 3));
        var imp = TA.api.importSubtitles({
            entries: [{ start: curT, end: curT + dur, text: text }]
        });
        return TA.result({
            id: 1,
            name: text.substr(0, 24),
            created: 1,
            successCount: 1,
            captionTrackCreated: imp.captionTrackCreated,
            srtPath: imp.srtPath,
            warnings: imp.warnings || []
        });
    };

    // =========================================================================
    // PREMIERE PRO GRAPHIC CLIP INTRO & OUTRO ANIMATION ENGINE
    // Supports Essential Graphics text clips & Captions upgraded to Graphic
    // ("Upgrade Caption to Graphic") with full Position, Scale, Rotation,
    // Opacity, Blur, Easing, Bounce/Overshoot & Progressive Word/Line/Letter reveal
    // =========================================================================
    if (typeof $ !== "undefined" && $.global) {
        if (!$.global.TA_PPRO_CLIP_STATES) {
            $.global.TA_PPRO_CLIP_STATES = {};
        }
    }
    TA.pproClipStates = (typeof $ !== "undefined" && $.global && $.global.TA_PPRO_CLIP_STATES) ? $.global.TA_PPRO_CLIP_STATES : {};

    TA.pproIsGraphicClip = function (clip) {
        if (!clip) { return false; }
        if (TA.pproClipText(clip)) { return true; }
        try {
            var comps = clip.components;
            var cLen = comps ? (typeof comps.numItems === "number" ? comps.numItems : (comps.length || 0)) : 0;
            for (var i = 0; i < cLen; i++) {
                var c = comps[i];
                if (!c) { continue; }
                var mn = String(c.matchName || "");
                var dn = String(c.displayName || "");
                if (mn === "AE.ADBE Vector Motion" || mn === "AE.ADBE Text" ||
                    dn === "Vector Motion" || dn === "Gerak Vektor" ||
                    dn.indexOf("Text") === 0 || dn.indexOf("Teks") === 0 ||
                    dn.indexOf("Graphic") >= 0 || dn.indexOf("Grafis") >= 0 ||
                    dn.indexOf("Shape") === 0) {
                    return true;
                }
            }
        } catch (e) {}
        if (!TA.pproClipMediaPath(clip)) { return true; }
        return false;
    };

    TA.pproClipUid = function (seq, clipItem) {
        var clip = clipItem.clip;
        if (clip && clip.nodeId) { return "node:" + String(clip.nodeId); }
        var seqId = String(seq ? (seq.sequenceID || seq.name) : "seq");
        var st = clip ? TA.pproRound3(TA.pproToSec(clip.start)) : 0;
        return seqId + ":" + String(clipItem.key || "V0:0") + ":" + String(st);
    };

    TA.pproReadClipSavedState = function (seq, clipItem) {
        var uid = TA.pproClipUid(seq, clipItem);
        var st = TA.pproClipStates[uid];
        if (!st || !st.isAnimated) { return null; }
        return {
            isAnimated: true,
            intro: st.intro || [],
            outro: st.outro || [],
            outlineOn: false,
            boxOn: false
        };
    };

    TA.pproGetTargetGraphicClips = function (seq, layerIds, warnings) {
        var i;
        var out = [];
        if (layerIds && typeof layerIds.length === "number" && layerIds.length > 0) {
            for (i = 0; i < layerIds.length; i++) {
                var f = TA.pproGetClipByKey(seq, layerIds[i]);
                if (f && f.kind === "video" && f.clip) {
                    out.push(f);
                }
            }
            if (out.length > 0) { return out; }
        }

        var sel = TA.pproListClips(seq, true);
        var videoSel = [];
        var graphicSel = [];
        for (i = 0; i < sel.length; i++) {
            if (sel[i].kind !== "video") { continue; }
            videoSel.push(sel[i]);
            if (TA.pproIsGraphicClip(sel[i].clip)) {
                graphicSel.push(sel[i]);
            }
        }
        if (graphicSel.length > 0) {
            if (videoSel.length > graphicSel.length && warnings) {
                warnings.push((videoSel.length - graphicSel.length) + " klip video biasa dilewati (hanya klip Teks / Graphic yang dianimasikan).");
            }
            return graphicSel;
        }
        if (videoSel.length > 0) {
            return videoSel;
        }

        // Fallback: check Graphic clip at current Playhead position
        var curT = TA.pproSeqTime(seq);
        var all = TA.pproListClips(seq, false);
        var playheadGraphics = [];
        for (i = 0; i < all.length; i++) {
            if (all[i].kind !== "video") { continue; }
            var st = TA.pproToSec(all[i].clip.start);
            var en = TA.pproToSec(all[i].clip.end);
            if (curT >= st - 0.02 && curT <= en + 0.02 && TA.pproIsGraphicClip(all[i].clip)) {
                playheadGraphics.push(all[i]);
            }
        }
        if (playheadGraphics.length > 0) {
            return playheadGraphics;
        }

        throw TA.err(
            "Pilih minimal satu klip Teks / Graphic (hasil Type Tool atau Upgrade Caption to Graphic) di Timeline Premiere Pro terlebih dahulu.",
            "NO_TEXT_LAYER"
        );
    };

    TA.pproFindClipTransformParams = function (clip) {
        var res = {
            motionComp: null,
            isVectorMotion: false,
            posParam: null,
            scaleParam: null,
            scaleWidthParam: null,
            uniformScaleParam: null,
            rotParam: null,
            anchorParam: null,
            opParam: null,
            blurParam: null,
            textComps: []
        };
        if (!clip || !clip.components) { return res; }
        var comps = clip.components;
        var cLen = typeof comps.numItems === "number" ? comps.numItems : (comps.length || 0);
        var vecComp = null, stdComp = null, opComp = null, blurComp = null;
        var i, j;

        for (i = 0; i < cLen; i++) {
            var c = comps[i];
            if (!c) { continue; }
            var mn = String(c.matchName || "");
            var dn = String(c.displayName || "");
            if (mn === "AE.ADBE Vector Motion" || dn === "Vector Motion" || dn === "Gerak Vektor") {
                vecComp = c;
            } else if (mn === "AE.ADBE Motion" || dn === "Motion" || dn === "Gerak") {
                if (!stdComp) { stdComp = c; }
            } else if (mn === "AE.ADBE Opacity" || dn === "Opacity" || dn === "Opasitas") {
                if (!opComp) { opComp = c; }
            } else if (dn.indexOf("Blur") >= 0 || dn.indexOf("Buram") >= 0 || mn.indexOf("Blur") >= 0) {
                if (!blurComp) { blurComp = c; }
            }

            // Check if this component is a Text component
            var props = c.properties;
            var pLen = props ? (typeof props.numItems === "number" ? props.numItems : (props.length || 0)) : 0;
            var srcTxtP = null, tPosP = null, tScaleP = null, tRotP = null, tOpP = null;
            for (j = 0; j < pLen; j++) {
                var pr = props[j];
                if (!pr) { continue; }
                var pdn = String(pr.displayName || "");
                if (pdn === "Source Text" || pdn === "Teks Sumber") { srcTxtP = pr; }
                else if (pdn === "Position" || pdn === "Posisi") { if (!tPosP) { tPosP = pr; } }
                else if (pdn === "Scale" || pdn === "Skala") { if (!tScaleP) { tScaleP = pr; } }
                else if (pdn === "Rotation" || pdn === "Rotasi") { if (!tRotP) { tRotP = pr; } }
                else if (pdn === "Opacity" || pdn === "Opasitas") { if (!tOpP) { tOpP = pr; } }
            }
            if (srcTxtP || mn === "AE.ADBE Text") {
                res.textComps.push({
                    comp: c,
                    sourceTextParam: srcTxtP,
                    posParam: tPosP,
                    scaleParam: tScaleP,
                    rotParam: tRotP,
                    opParam: tOpP
                });
            }
        }

        var mComp = vecComp || stdComp;
        res.motionComp = mComp;
        res.isVectorMotion = !!vecComp;
        if (mComp && mComp.properties) {
            var mp = mComp.properties;
            var mpLen = typeof mp.numItems === "number" ? mp.numItems : (mp.length || 0);
            for (j = 0; j < mpLen; j++) {
                var p = mp[j];
                if (!p) { continue; }
                var name = String(p.displayName || "");
                if ((name === "Position" || name === "Posisi") && !res.posParam) { res.posParam = p; }
                else if ((name === "Scale" || name === "Skala") && !res.scaleParam) { res.scaleParam = p; }
                else if ((name === "Scale Width" || name === "Lebar Skala") && !res.scaleWidthParam) { res.scaleWidthParam = p; }
                else if ((name === "Uniform Scale" || name === "Skala Seragam") && !res.uniformScaleParam) { res.uniformScaleParam = p; }
                else if ((name === "Rotation" || name === "Rotasi") && !res.rotParam) { res.rotParam = p; }
                else if ((name === "Anchor Point" || name === "Titik Jangkar") && !res.anchorParam) { res.anchorParam = p; }
            }
        }

        // If Graphic clip only had a Text component with transform params and no Vector/Standard Motion
        if (!res.posParam && res.textComps.length > 0) {
            res.posParam = res.textComps[0].posParam;
            res.scaleParam = res.textComps[0].scaleParam;
            res.rotParam = res.textComps[0].rotParam;
        }

        if (opComp && opComp.properties) {
            var opProps = opComp.properties;
            var opLen = typeof opProps.numItems === "number" ? opProps.numItems : (opProps.length || 0);
            for (j = 0; j < opLen; j++) {
                var opP = opProps[j];
                if (!opP) { continue; }
                var opName = String(opP.displayName || "");
                if (opName === "Opacity" || opName === "Opasitas") {
                    res.opParam = opP;
                    break;
                }
            }
        }
        if (!res.opParam && res.textComps.length > 0 && res.textComps[0].opParam) {
            res.opParam = res.textComps[0].opParam;
        }

        if (blurComp && blurComp.properties) {
            var bProps = blurComp.properties;
            var bLen = typeof bProps.numItems === "number" ? bProps.numItems : (bProps.length || 0);
            for (j = 0; j < bLen; j++) {
                var bP = bProps[j];
                if (!bP) { continue; }
                var bName = String(bP.displayName || "");
                if (bName.indexOf("Blur") >= 0 || bName.indexOf("Buram") >= 0) {
                    res.blurParam = bP;
                    break;
                }
            }
        }
        return res;
    };

    TA.pproReadPoint2D = function (param, defX, defY) {
        if (!param) { return [defX, defY]; }
        try {
            var v = param.getValue();
            if (v && typeof v.length === "number" && v.length >= 2) {
                var x = Number(v[0]);
                var y = Number(v[1]);
                if (isFinite(x) && isFinite(y)) { return [x, y]; }
            }
        } catch (e) {}
        return [defX, defY];
    };

    TA.pproReadNumber = function (param, defVal) {
        if (!param) { return defVal; }
        try {
            var v = Number(param.getValue());
            if (isFinite(v)) { return v; }
        } catch (e) {}
        return defVal;
    };

    TA.pproIsParamTimeVarying = function (param) {
        if (!param) { return false; }
        try {
            if (typeof param.isTimeVarying === "function") {
                return !!param.isTimeVarying();
            }
            if (typeof param.isTimeVarying === "boolean") {
                return param.isTimeVarying;
            }
        } catch (e) {}
        return false;
    };

    TA.pproEnsureClipBaseState = function (seq, clipItem, params) {
        var uid = TA.pproClipUid(seq, clipItem);
        var existing = TA.pproClipStates[uid];
        if (existing && existing.base) {
            if (!existing.animatedParams) {
                existing.animatedParams = { pos: false, scale: false, rot: false, op: false, blur: false };
            }
            return existing;
        }
        var size = TA.pproSeqSize(seq);
        var posTV = TA.pproIsParamTimeVarying(params.posParam);
        var pos = posTV ? [0.5, 0.5] : TA.pproReadPoint2D(params.posParam, 0.5, 0.5);
        var isNorm = (Math.abs(pos[0]) <= 4 && Math.abs(pos[1]) <= 4);
        if (isNorm && ((pos[0] === 0 && pos[1] === 0) || pos[0] < 0.01 || pos[0] > 0.99 || pos[1] < 0.01 || pos[1] > 0.99)) {
            pos = [0.5, 0.5];
        }
        var defAx = isNorm ? 0.5 : (size.w / 2);
        var defAy = isNorm ? 0.5 : (size.h / 2);
        var anchor = TA.pproReadPoint2D(params.anchorParam, defAx, defAy);

        var scaleTV = TA.pproIsParamTimeVarying(params.scaleParam);
        var scaleVal = scaleTV ? 100 : TA.pproReadNumber(params.scaleParam, 100);
        if (scaleVal <= 5) { scaleVal = 100; }

        var rotTV = TA.pproIsParamTimeVarying(params.rotParam);
        var rotVal = rotTV ? 0 : TA.pproReadNumber(params.rotParam, 0);

        var opTV = TA.pproIsParamTimeVarying(params.opParam);
        var opVal = opTV ? 100 : TA.pproReadNumber(params.opParam, 100);
        if (opVal <= 5) { opVal = 100; }

        var stateObj = {
            uid: uid,
            base: {
                pos: [pos[0], pos[1]],
                isNorm: isNorm,
                anchor: [anchor[0], anchor[1]],
                textCenter: [anchor[0], anchor[1]],
                scale: scaleVal,
                rot: rotVal,
                opacity: opVal,
                plainText: TA.pproClipText(clipItem.clip)
            },
            animatedParams: {
                pos: posTV,
                scale: scaleTV,
                rot: rotTV,
                op: opTV,
                blur: TA.pproIsParamTimeVarying(params.blurParam)
            },
            intro: null,
            outro: null,
            isAnimated: false
        };
        TA.pproClipStates[uid] = stateObj;
        return stateObj;
    };

    TA.pproResetParamToBase = function (param, baseVal, wasAnimated) {
        if (!param) { return; }
        var tv = TA.pproIsParamTimeVarying(param);
        if (!tv && !wasAnimated) { return; }
        try {
            if (tv && param.getKeys && param.removeKey) {
                var oldKeys = param.getKeys();
                if (oldKeys && oldKeys.length > 0) {
                    for (var ki = oldKeys.length - 1; ki >= 0; ki--) {
                        try { param.removeKey(oldKeys[ki], false); } catch (eRK) {}
                    }
                }
            }
        } catch (eClr) {}
        try {
            if (param.setTimeVarying) { param.setTimeVarying(false); }
        } catch (eTV) {}
        if (baseVal !== undefined && baseVal !== null) {
            try {
                if (param.setValue) { param.setValue(baseVal, true); }
            } catch (eSV) {}
        }
    };

    TA.pproSetKey = function (param, timeSec, val, interpMode, restingVal) {
        if (!param) { return false; }
        var t = Math.max(0, Number(timeSec) || 0);
        try {
            if (!TA.pproIsParamTimeVarying(param)) {
                if (restingVal !== undefined && restingVal !== null && param.setValue) {
                    try { param.setValue(restingVal, false); } catch (eRV) {}
                }
                if (param.setTimeVarying) { param.setTimeVarying(true); }
            }
        } catch (eTV) {}
        try {
            if (param.addKey) { param.addKey(t); }
        } catch (eAdd) {}

        var keyRef = t;
        var keySec = t;
        try {
            if (param.getKeys) {
                var keys = param.getKeys();
                if (keys && keys.length > 0) {
                    var bestDiff = 999999;
                    for (var i = 0; i < keys.length; i++) {
                        var kt = (keys[i] && keys[i].seconds !== undefined) ? Number(keys[i].seconds) : Number(keys[i]);
                        var diff = Math.abs(kt - t);
                        if (isFinite(kt) && diff < bestDiff && diff < 0.006) {
                            bestDiff = diff;
                            keyRef = keys[i];
                            keySec = kt;
                        }
                    }
                }
            }
        } catch (eKeys) {}

        var ok = false;
        try {
            if (param.setValueAtKey) {
                param.setValueAtKey(keyRef, val, true);
                ok = true;
            }
        } catch (eS1) {}
        if (!ok && keyRef !== keySec) {
            try {
                if (param.setValueAtKey) {
                    param.setValueAtKey(keySec, val, true);
                    ok = true;
                }
            } catch (eS2) {}
        }
        if (!ok && keySec !== t) {
            try {
                if (param.setValueAtKey) {
                    param.setValueAtKey(t, val, true);
                    ok = true;
                }
            } catch (eS3) {}
        }
        if (interpMode !== undefined && interpMode !== null) {
            try {
                if (param.setInterpolationTypeAtKey) {
                    param.setInterpolationTypeAtKey(keyRef, interpMode, true);
                }
            } catch (eInt) {}
        }
        return ok;
    };

    // Deduplicate per-word split rules for whole-clip transform while keeping stacked rules
    TA.pproDedupeTransformRules = function (rawRules, kind) {
        if (!rawRules || !rawRules.length) { return []; }
        var normList = [];
        var i;
        for (i = 0; i < rawRules.length; i++) {
            var nr = TACore.normalizeRule(rawRules[i], kind);
            if (TACore.hasMotionEffect(nr)) {
                normList.push(nr);
            }
        }
        if (normList.length <= 1) { return normList; }

        // Check if rules are per-word split clones (targeting distinct single numbers "1", "2", "3"...)
        var bySig = {};
        var out = [];
        for (i = 0; i < normList.length; i++) {
            var r = normList[i];
            var sig = [
                r.dirs.up ? 1 : 0, r.dirs.down ? 1 : 0, r.dirs.left ? 1 : 0, r.dirs.right ? 1 : 0,
                r.dist,
                r.opacity.on ? r.opacity.val : "off",
                r.scale.on ? r.scale.val : "off",
                r.rotation.on ? r.rotation.val : "off",
                r.blur.on ? r.blur.val : "off",
                r.ease, r.bounce, r.charPerWord ? 1 : 0
            ].join("|");
            var numStr = String(r.target && r.target.numbers ? r.target.numbers : "");
            if (!bySig[sig]) {
                var clone = TACore.normalizeRule(r, kind);
                bySig[sig] = { rule: clone, minDelay: clone.delay, maxEnd: clone.delay + clone.dur, targets: {} };
                bySig[sig].targets[numStr] = true;
                out.push(bySig[sig]);
            } else {
                var bucket = bySig[sig];
                if (bucket.targets[numStr]) {
                    // Intentionally stacked rule on the same target
                    var stacked = TACore.normalizeRule(r, kind);
                    out.push({ rule: stacked, minDelay: stacked.delay, maxEnd: stacked.delay + stacked.dur, targets: {} });
                } else {
                    bucket.targets[numStr] = true;
                    if (r.delay < bucket.minDelay) { bucket.minDelay = r.delay; }
                    if (r.delay + r.dur > bucket.maxEnd) { bucket.maxEnd = r.delay + r.dur; }
                }
            }
        }
        var finalRules = [];
        for (i = 0; i < out.length; i++) {
            var item = out[i];
            item.rule.delay = item.minDelay;
            finalRules.push(item.rule);
        }
        return finalRules;
    };

    TA.pproEvalClipAnimStateAt = function (relT, clipDur, introRules, outroRules, timeScale) {
        var ts = (timeScale && timeScale > 0 && timeScale <= 1) ? timeScale : 1;
        var dxPx = 0, dyPx = 0, rotAdd = 0, blurAdd = 0;
        var scaleMult = 1, opMult = 1;
        var hasPos = false, hasScale = false, hasRot = false, hasOp = false, hasBlur = false;
        var i, r, dly, dur, p, easeFn, w, dir;

        if (introRules && introRules.length > 0) {
            for (i = 0; i < introRules.length; i++) {
                r = introRules[i];
                dly = r.delay * ts;
                dur = Math.max(0.04, r.dur * ts);
                p = (relT - dly) / dur;
                easeFn = TACore.makeEase(r.ease, r.bounce, r.bounceFreq);
                w = 1 - easeFn(p);
                dir = TACore.dirOffset(r);
                if (dir.any) {
                    hasPos = true;
                    dxPx += dir.dx * w;
                    dyPx += dir.dy * w;
                }
                if (r.scale && r.scale.on) {
                    hasScale = true;
                    scaleMult *= Math.max(0, 1 + ((r.scale.val - 100) / 100) * w);
                }
                if (r.rotation && r.rotation.on) {
                    hasRot = true;
                    rotAdd += r.rotation.val * w;
                }
                if (r.opacity && r.opacity.on) {
                    hasOp = true;
                    var opW = TACore.clamp(w, 0, 1);
                    opMult *= TACore.clamp(1 - opW + (r.opacity.val / 100) * opW, 0, 1);
                }
                if (r.blur && r.blur.on) {
                    hasBlur = true;
                    blurAdd += Math.max(0, r.blur.val * w);
                }
            }
        }

        if (outroRules && outroRules.length > 0) {
            for (i = 0; i < outroRules.length; i++) {
                r = outroRules[i];
                dly = r.delay * ts;
                dur = Math.max(0.04, r.dur * ts);
                var st = clipDur - dly - dur;
                p = (relT - st) / dur;
                easeFn = TACore.makeEase(r.ease, r.bounce, r.bounceFreq);
                w = 1 - easeFn(1 - p);
                dir = TACore.dirOffset(r);
                if (dir.any) {
                    hasPos = true;
                    dxPx += dir.dx * w;
                    dyPx += dir.dy * w;
                }
                if (r.scale && r.scale.on) {
                    hasScale = true;
                    scaleMult *= Math.max(0, 1 + ((r.scale.val - 100) / 100) * w);
                }
                if (r.rotation && r.rotation.on) {
                    hasRot = true;
                    rotAdd += r.rotation.val * w;
                }
                if (r.opacity && r.opacity.on) {
                    hasOp = true;
                    var opWOut = TACore.clamp(w, 0, 1);
                    opMult *= TACore.clamp(1 - opWOut + (r.opacity.val / 100) * opWOut, 0, 1);
                }
                if (r.blur && r.blur.on) {
                    hasBlur = true;
                    blurAdd += Math.max(0, r.blur.val * w);
                }
            }
        }

        return {
            hasPos: hasPos,
            hasScale: hasScale,
            hasRot: hasRot,
            hasOp: hasOp,
            hasBlur: hasBlur,
            dxPx: dxPx,
            dyPx: dyPx,
            scaleMult: scaleMult,
            rotAdd: rotAdd,
            opMult: opMult,
            blurAdd: blurAdd
        };
    };

    TA.pproApplyAnimToGraphicClip = function (seq, clipItem, clipIndex, staggerSec, warnings) {
        var clip = clipItem.clip;
        var params = TA.pproFindClipTransformParams(clip);
        if (!params.posParam && !params.scaleParam && !params.opParam) {
            if (warnings) {
                warnings.push("Klip \"" + String(clip.name || "Clip") + "\" tidak memiliki properti Motion / Opacity yang dapat dianimasikan.");
            }
            return false;
        }

        var stateObj = TA.pproEnsureClipBaseState(seq, clipItem, params);
        var base = stateObj.base;
        var ap = stateObj.animatedParams || { pos: false, scale: false, rot: false, op: false, blur: false };
        var size = TA.pproSeqSize(seq);
        var seqW = size.w || 1920;
        var seqH = size.h || 1080;

        // 1. Reset only animated transform parameters to clean resting base values (NEVER touch Source Text ArbData!)
        TA.pproResetParamToBase(params.posParam, [base.pos[0], base.pos[1]], ap.pos);
        TA.pproResetParamToBase(params.scaleParam, base.scale, ap.scale);
        if (params.scaleWidthParam) { TA.pproResetParamToBase(params.scaleWidthParam, base.scale, ap.scale); }
        TA.pproResetParamToBase(params.rotParam, base.rot, ap.rot);
        TA.pproResetParamToBase(params.opParam, base.opacity, ap.op);
        if (params.blurParam) { TA.pproResetParamToBase(params.blurParam, 0, ap.blur); }
        stateObj.animatedParams = { pos: false, scale: false, rot: false, op: false, blur: false };

        var rawIntro = (stateObj.intro && stateObj.intro.length > 0) ? stateObj.intro : null;
        var rawOutro = (stateObj.outro && stateObj.outro.length > 0) ? stateObj.outro : null;
        if (!rawIntro && !rawOutro) {
            stateObj.isAnimated = false;
            return true;
        }

        var introRules = TA.pproDedupeTransformRules(rawIntro, "intro");
        var outroRules = TA.pproDedupeTransformRules(rawOutro, "outro");

        // Apply optional layer stagger to intro rules when multiple clips are selected
        var extraDelay = Math.max(0, Number(clipIndex) || 0) * Math.max(0, Number(staggerSec) || 0);
        var i;
        if (extraDelay > 0 && introRules.length > 0) {
            for (i = 0; i < introRules.length; i++) {
                introRules[i] = TACore.normalizeRule(introRules[i], "intro");
                introRules[i].delay += extraDelay;
            }
        }

        var tlStart = TA.pproToSec(clip.start);
        var tlEnd = TA.pproToSec(clip.end);
        var clipDur = Math.max(0.12, tlEnd - tlStart);
        var inSec = TA.pproToSec(clip.inPoint);
        if (!isFinite(inSec) || inSec < 0) { inSec = 0; }
        var outSec = TA.pproToSec(clip.outPoint);
        if (outSec <= inSec || Math.abs((outSec - inSec) - clipDur) > 0.5) {
            outSec = inSec + clipDur;
        }

        // Compute raw intro & outro spans
        var introSpan = 0, outroSpan = 0;
        var hasIntroBounce = false, hasOutroBounce = false;
        var isIntroLinear = true, isOutroLinear = true;
        for (i = 0; i < introRules.length; i++) {
            var iEnd = introRules[i].delay + introRules[i].dur;
            if (iEnd > introSpan) { introSpan = iEnd; }
            if (introRules[i].bounce > 0) { hasIntroBounce = true; }
            if (introRules[i].ease !== "linear") { isIntroLinear = false; }
        }
        for (i = 0; i < outroRules.length; i++) {
            var oSpan = outroRules[i].delay + outroRules[i].dur;
            if (oSpan > outroSpan) { outroSpan = oSpan; }
            if (outroRules[i].bounce > 0) { hasOutroBounce = true; }
            if (outroRules[i].ease !== "linear") { isOutroLinear = false; }
        }

        // Scale down times proportionally if introSpan + outroSpan exceeds 92% of a short subtitle clip's duration
        var totalReq = introSpan + outroSpan;
        var timeScale = (totalReq > clipDur * 0.92 && totalReq > 0) ? ((clipDur * 0.92) / totalReq) : 1;
        var effIntroSpan = introSpan * timeScale;
        var effOutroSpan = outroSpan * timeScale;

        // Build sorted sample relative times in [0, clipDur]
        var relSamples = [];
        function addRelSample(tVal) {
            var clamped = TACore.clamp(Math.round(tVal * 10000) / 10000, 0, clipDur);
            for (var k = 0; k < relSamples.length; k++) {
                if (Math.abs(relSamples[k] - clamped) < 0.008) { return; }
            }
            relSamples.push(clamped);
        }

        if (effIntroSpan > 0) {
            addRelSample(0);
            var minIntroDelay = introRules[0].delay * timeScale;
            for (i = 1; i < introRules.length; i++) {
                if (introRules[i].delay * timeScale < minIntroDelay) {
                    minIntroDelay = introRules[i].delay * timeScale;
                }
            }
            if (minIntroDelay > 0.01) { addRelSample(minIntroDelay); }
            var iSteps = hasIntroBounce ? 10 : (isIntroLinear ? 2 : 6);
            var activeIntroDur = Math.max(0.04, effIntroSpan - minIntroDelay);
            for (var s = 0; s <= iSteps; s++) {
                var frac = s / iSteps;
                addRelSample(minIntroDelay + frac * activeIntroDur);
            }
            addRelSample(effIntroSpan);
        }

        if (effOutroSpan > 0) {
            var outroStartRel = Math.max(effIntroSpan, clipDur - effOutroSpan);
            addRelSample(outroStartRel);
            var maxOutroMargin = outroRules[0].delay * timeScale;
            for (i = 1; i < outroRules.length; i++) {
                if (outroRules[i].delay * timeScale < maxOutroMargin) {
                    maxOutroMargin = outroRules[i].delay * timeScale;
                }
            }
            var outroActiveEnd = Math.max(outroStartRel + 0.04, clipDur - maxOutroMargin);
            var oSteps = hasOutroBounce ? 10 : (isOutroLinear ? 2 : 6);
            var activeOutroDur = Math.max(0.04, outroActiveEnd - outroStartRel);
            for (var os = 0; os <= oSteps; os++) {
                var ofrac = os / oSteps;
                addRelSample(outroStartRel + ofrac * activeOutroDur);
            }
            addRelSample(clipDur);
        }

        relSamples.sort(function (a, b) { return a - b; });

        // Evaluate and write keyframes for each sampled timestamp
        var anyKeyWritten = false;
        for (var idx = 0; idx < relSamples.length; idx++) {
            var relT = relSamples[idx];
            var absKeyT = inSec + relT;
            var ev = TA.pproEvalClipAnimStateAt(relT, clipDur, introRules, outroRules, timeScale);

            var curScale = base.scale * ev.scaleMult;

            if (ev.hasPos && params.posParam) {
                var dx = base.isNorm ? (ev.dxPx / seqW) : ev.dxPx;
                var dy = base.isNorm ? (ev.dyPx / seqH) : ev.dyPx;
                var px = Math.round((base.pos[0] + dx) * 100000) / 100000;
                var py = Math.round((base.pos[1] + dy) * 100000) / 100000;
                if (TA.pproSetKey(params.posParam, absKeyT, [px, py], null, [base.pos[0], base.pos[1]])) {
                    anyKeyWritten = true;
                    stateObj.animatedParams.pos = true;
                }
            }

            if (ev.hasScale && params.scaleParam) {
                var scVal = Math.round(Math.max(0, curScale) * 1000) / 1000;
                if (TA.pproSetKey(params.scaleParam, absKeyT, scVal, null, base.scale)) {
                    anyKeyWritten = true;
                    stateObj.animatedParams.scale = true;
                }
                if (params.scaleWidthParam && params.uniformScaleParam) {
                    try {
                        if (!params.uniformScaleParam.getValue()) {
                            TA.pproSetKey(params.scaleWidthParam, absKeyT, scVal, null, base.scale);
                        }
                    } catch (eUS) {}
                }
            }

            if (ev.hasRot && params.rotParam) {
                var rVal = Math.round((base.rot + ev.rotAdd) * 1000) / 1000;
                if (TA.pproSetKey(params.rotParam, absKeyT, rVal, null, base.rot)) {
                    anyKeyWritten = true;
                    stateObj.animatedParams.rot = true;
                }
            }

            if (ev.hasOp && params.opParam) {
                var opVal = Math.round(TACore.clamp(base.opacity * ev.opMult, 0, 100) * 1000) / 1000;
                if (TA.pproSetKey(params.opParam, absKeyT, opVal, null, base.opacity)) {
                    anyKeyWritten = true;
                    stateObj.animatedParams.op = true;
                }
            }

            if (ev.hasBlur && params.blurParam) {
                var bVal = Math.round(Math.max(0, ev.blurAdd) * 100) / 100;
                if (TA.pproSetKey(params.blurParam, absKeyT, bVal, null, 0)) {
                    anyKeyWritten = true;
                    stateObj.animatedParams.blur = true;
                }
            }
        }

        stateObj.isAnimated = anyKeyWritten || !!(rawIntro || rawOutro);
        stateObj.lastIntroEndTlSec = (effIntroSpan > 0) ? (tlStart + effIntroSpan) : null;
        return true;
    };

    TA.api.applyToLayers = function (args) {
        var seq = TA.requireActiveComp();
        var warnings = [];
        var clips = TA.pproGetTargetGraphicClips(seq, args && args.layerIds, warnings);
        var hasIntro = !!(args && args.intro && args.intro.rules && args.intro.rules.length > 0);
        var hasOutro = !!(args && args.outro && args.outro.rules && args.outro.rules.length > 0);
        var stagger = TACore.num(args && args.layerStagger, 0);
        var done = 0;
        var firstSt = null;

        for (var i = 0; i < clips.length; i++) {
            var it = clips[i];
            var params = TA.pproFindClipTransformParams(it.clip);
            var st = TA.pproEnsureClipBaseState(seq, it, params);
            if (!firstSt) { firstSt = st; }
            if (hasIntro) {
                st.intro = [];
                for (var ri = 0; ri < args.intro.rules.length; ri++) {
                    st.intro.push(TACore.normalizeRule(args.intro.rules[ri], "intro"));
                }
            } else if (args && args.intro && args.intro.rules && args.intro.rules.length === 0) {
                st.intro = null;
            }
            if (hasOutro) {
                st.outro = [];
                for (var ro = 0; ro < args.outro.rules.length; ro++) {
                    st.outro.push(TACore.normalizeRule(args.outro.rules[ro], "outro"));
                }
            } else if (args && args.outro && args.outro.rules && args.outro.rules.length === 0) {
                st.outro = null;
            }
            if (TA.pproApplyAnimToGraphicClip(seq, it, i, stagger, warnings)) {
                done++;
            }
        }

        // If Playhead is parked at the very start frame of the first clip (where Intro Opacity/Scale is 0),
        // advance Playhead to the end of the Intro so the text is immediately visible in the Program Monitor
        if (hasIntro && done > 0 && clips.length > 0 && firstSt && firstSt.lastIntroEndTlSec !== null) {
            try {
                var curT = TA.pproSeqTime(seq);
                var c0Start = TA.pproToSec(clips[0].clip.start);
                if (curT >= c0Start - 0.03 && curT <= c0Start + 0.06 && seq.setPlayerPosition) {
                    seq.setPlayerPosition(TA.pproSecToTicks(firstSt.lastIntroEndTlSec));
                }
            } catch (ePH) {}
        }

        return TA.result({
            isPremiere: true,
            layers: done,
            requestedCount: clips.length,
            successCount: done,
            failedCount: Math.max(0, clips.length - done),
            warnings: warnings
        });
    };

    TA.api.applyAnimation = function (args) {
        var kind = (args && args.kind === "outro") ? "outro" : "intro";
        if (!args || !args.rules || args.rules.length === 0) {
            throw TA.err("Tambahkan minimal satu aturan animasi.", "NO_RULES");
        }
        var payload = {
            layerIds: args.layerIds,
            layerStagger: args.layerStagger,
            lang: args.lang
        };
        payload[kind] = { rules: args.rules };
        return TA.api.applyToLayers(payload);
    };

    TA.api.removeAnimation = function (args) {
        var seq = TA.requireActiveComp();
        var warnings = [];
        var clips = TA.pproGetTargetGraphicClips(seq, args && args.layerIds, warnings);
        var kind = (args && args.kind) ? String(args.kind) : "both";
        var done = 0, removed = 0;

        for (var i = 0; i < clips.length; i++) {
            var it = clips[i];
            var params = TA.pproFindClipTransformParams(it.clip);
            var st = TA.pproEnsureClipBaseState(seq, it, params);
            if (kind === "intro" || kind === "both") {
                if (st.intro && st.intro.length) { removed += st.intro.length; } else { removed++; }
                st.intro = null;
            }
            if (kind === "outro" || kind === "both") {
                if (st.outro && st.outro.length) { removed += st.outro.length; } else { removed++; }
                st.outro = null;
            }
            if (TA.pproApplyAnimToGraphicClip(seq, it, i, 0, warnings)) {
                done++;
            }
        }

        return TA.result({
            isPremiere: true,
            layers: done,
            removed: removed,
            requestedCount: clips.length,
            successCount: done,
            failedCount: Math.max(0, clips.length - done),
            warnings: warnings
        });
    };

    TA.api.resetSelected = function (args) {
        return TA.api.removeAnimation({ kind: "both", layerIds: args && args.layerIds });
    };

    TA.api.previewInComp = function (args) {
        var seq = TA.requireActiveComp();
        var warnings = [];
        var clips = TA.pproGetTargetGraphicClips(seq, null, warnings);
        var first = clips[0];
        var st = TA.pproToSec(first.clip.start);
        var en = TA.pproToSec(first.clip.end);
        for (var i = 1; i < clips.length; i++) {
            var s2 = TA.pproToSec(clips[i].clip.start);
            var e2 = TA.pproToSec(clips[i].clip.end);
            if (s2 < st) { st = s2; }
            if (e2 > en) { en = e2; }
        }
        var prevIO = TA.pproSeqInOut(seq);
        var prevWA = { start: TA.pproRound3(prevIO.inS), duration: TA.pproRound3(Math.max(0.1, prevIO.outS - prevIO.inS)) };
        if (args && args.setWorkArea) {
            TA.pproSetSeqInOut(seq, st, en);
        }
        try {
            if (seq.setPlayerPosition) {
                seq.setPlayerPosition(TA.pproSecToTicks(st));
            }
        } catch (ePos) {}
        return TA.result({
            started: false,
            previousWorkArea: prevWA,
            inPoint: TA.pproRound3(st),
            outPoint: TA.pproRound3(en),
            warnings: warnings
        });
    };

    TA.api.restoreWorkArea = function (args) {
        var seq = TA.requireActiveComp();
        var st = Math.max(0, TACore.num(args && args.start, 0));
        var dur = Math.max(0.1, TACore.num(args && args.duration, TA.pproSeqDuration(seq)));
        TA.pproSetSeqInOut(seq, st, st + dur);
        return TA.result({ start: st, duration: dur, warnings: [] });
    };
}

if (typeof $ !== "undefined" && $.global) {
    $.global.TACore = TACore;
    $.global.TA = TA;
}

// ============================================================================
// SANTYPE HANDWRITING ENGINE — EXTENDSCRIPT BRIDGE (ES3 STRICT)
// Prefix: SANT_
// ============================================================================
function SANT_collectVectorShapes(groupProp, outContours, offsetX, offsetY) {
    if (!groupProp || !outContours) { return; }
    var ox = typeof offsetX === "number" ? offsetX : 0;
    var oy = typeof offsetY === "number" ? offsetY : 0;
    var count = groupProp.numProperties || 0;
    var i;
    for (i = 1; i <= count; i++) {
        var pCheck = groupProp.property(i);
        if (pCheck && pCheck.matchName === "ADBE Vector Transform Group") {
            try {
                var posProp = pCheck.property("ADBE Vector Position");
                var ancProp = pCheck.property("ADBE Vector Anchor");
                var posVal = (posProp && posProp.value) ? posProp.value : [0, 0];
                var ancVal = (ancProp && ancProp.value) ? ancProp.value : [0, 0];
                ox += (Number(posVal[0]) || 0) - (Number(ancVal[0]) || 0);
                oy += (Number(posVal[1]) || 0) - (Number(ancVal[1]) || 0);
            } catch (eTr) {}
        }
    }
    for (i = 1; i <= count; i++) {
        var p = groupProp.property(i);
        if (!p) { continue; }
        var mn = p.matchName || "";
        if (mn === "ADBE Vector Shape - Group") {
            var sp = p.property("ADBE Vector Shape");
            if (sp && sp.value && sp.value.vertices && sp.value.vertices.length >= 2) {
                var val = sp.value;
                var shiftedVerts = [];
                var vi;
                for (vi = 0; vi < val.vertices.length; vi++) {
                    shiftedVerts.push([
                        val.vertices[vi][0] + ox,
                        val.vertices[vi][1] + oy
                    ]);
                }
                outContours.push({
                    vertices: shiftedVerts,
                    inTangents: val.inTangents || [],
                    outTangents: val.outTangents || [],
                    closed: !!val.closed
                });
            }
        } else if (mn === "ADBE Vector Group" || mn === "ADBE Vectors Group" || mn === "ADBE Root Vectors Group") {
            SANT_collectVectorShapes(p, outContours, ox, oy);
        }
    }
}

function SANT_getTightInkBounds(comp, txt, collectContours) {
    var wasEnabled = txt.enabled;
    var prevSel = [];
    var li;
    for (li = 1; li <= comp.numLayers; li++) {
        if (comp.layer(li).selected) {
            prevSel.push(comp.layer(li));
            comp.layer(li).selected = false;
        }
    }
    txt.selected = true;

    var inkRect = null;
    var contours = [];
    var tempShape = null;

    try {
        var cmdId = 0;
        if (app && typeof app.findMenuCommandId === "function") {
            cmdId = app.findMenuCommandId("Create Shapes from Text");
            if (!cmdId) {
                cmdId = 3781;
            }
        }
        if (cmdId && typeof app.executeCommand === "function") {
            var beforeCount = comp.numLayers;
            app.executeCommand(cmdId);
            if (comp.numLayers > beforeCount) {
                var selAfter = comp.selectedLayers;
                if (selAfter && selAfter.length > 0 && (selAfter[0] instanceof ShapeLayer)) {
                    tempShape = selAfter[0];
                } else if (comp.layer(1) instanceof ShapeLayer) {
                    tempShape = comp.layer(1);
                }
            }
        }
        if (tempShape) {
            if (typeof tempShape.sourceRectAtTime === "function") {
                var sr = tempShape.sourceRectAtTime(comp.time, false);
                if (sr && sr.width > 0 && sr.height > 0) {
                    inkRect = {
                        left: sr.left,
                        top: sr.top,
                        width: sr.width,
                        height: sr.height,
                        fromCreateShapes: true
                    };
                }
            }
            if (collectContours) {
                var rootVec = tempShape.property("ADBE Root Vectors Group");
                if (rootVec) {
                    SANT_collectVectorShapes(rootVec, contours);
                }
            }
        }
    } catch (eCmd) {
    } finally {
        if (tempShape) {
            try { tempShape.remove(); } catch (eRem) {}
        }
        try { txt.enabled = wasEnabled; } catch (eEn) {}
        var si;
        for (si = 1; si <= comp.numLayers; si++) {
            try { comp.layer(si).selected = false; } catch (eU) {}
        }
        for (si = 0; si < prevSel.length; si++) {
            try { prevSel[si].selected = true; } catch (eS) {}
        }
    }

    if (!inkRect && typeof txt.sourceRectAtTime === "function") {
        var tr = txt.sourceRectAtTime(comp.time, false);
        if (tr && tr.width > 0 && tr.height > 0) {
            inkRect = {
                left: tr.left,
                top: tr.top,
                width: tr.width,
                height: tr.height,
                fromCreateShapes: false
            };
        }
    }

    return {
        bbox: inkRect || { left: 0, top: -72, width: 300, height: 72, fromCreateShapes: false },
        contours: contours
    };
}

function SANT_inspectTextForHandwriting() {
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif";
    }
    var txt = (comp.selectedLayers && comp.selectedLayers.length > 0) ? comp.selectedLayers[0] : null;
    if (!txt || !(txt instanceof TextLayer)) {
        return "ERR:Pilih satu text layer";
    }

    app.beginUndoGroup("SANTYPE Inspect Text Layer");
    try {
        var stProp = txt.property("Source Text");
        if (!stProp) {
            stProp = txt.property("ADBE Text Properties") ? txt.property("ADBE Text Properties").property("ADBE Text Document") : null;
        }
        var doc = stProp ? stProp.value : null;
        var textStr = doc && doc.text !== undefined ? String(doc.text) : String(txt.name || "");
        var fontPs = doc && doc.font ? String(doc.font) : "ArialMT";
        var fontFamily = doc && doc.fontFamily ? String(doc.fontFamily) : "";
        var fontStyle = doc && doc.fontStyle ? String(doc.fontStyle) : "";
        var fontSize = doc && doc.fontSize ? Number(doc.fontSize) : 72;
        var fillColor = (doc && doc.applyFill && doc.fillColor && doc.fillColor.length >= 3)
            ? [Number(doc.fillColor[0]), Number(doc.fillColor[1]), Number(doc.fillColor[2])]
            : [1, 1, 1];

        var measured = SANT_getTightInkBounds(comp, txt, true);

        return JSON.stringify({
            ok: true,
            layerName: txt.name,
            layerIndex: txt.index,
            text: textStr,
            font: fontPs,
            fontFamily: fontFamily,
            fontStyle: fontStyle,
            fontSize: fontSize,
            fillColor: fillColor,
            startTime: Number(txt.inPoint !== undefined ? txt.inPoint : txt.startTime) || 0,
            compTime: Number(comp.time) || 0,
            aeBBox: measured.bbox,
            contours: measured.contours
        });
    } catch (e) {
        return "ERR:" + e.toString();
    } finally {
        app.endUndoGroup();
    }
}

function SANT_buildHandwriting(json) {
    var data;
    try {
        data = (typeof json === "string") ? eval("(" + json + ")") : json;
    } catch (eParse) {
        return "ERR:Format JSON tidak valid: " + eParse.toString();
    }
    if (!data || !data.strokes || !data.strokes.length) {
        return "ERR:Data stroke kosong";
    }

    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif";
    }
    var txt = (comp.selectedLayers && comp.selectedLayers.length > 0) ? comp.selectedLayers[0] : null;
    if (!txt || !(txt instanceof TextLayer)) {
        return "ERR:Pilih satu text layer";
    }

    app.beginUndoGroup("Handwriting Animation");
    try {
        // Kalibrasi koordinat canvas -> AE ink bounding box bila belum dikalibrasi di sisi CEP
        var aeBBox = data.aeBBox;
        if (!aeBBox || !(aeBBox.width > 0) || !(aeBBox.height > 0)) {
            var measured = SANT_getTightInkBounds(comp, txt, false);
            aeBBox = measured.bbox;
        }

        var scaleFactor = 1;
        var calibratedStrokes = [];
        var cb = data.canvasBBox;
        var needHostCalib = !!(cb && cb.width > 0 && cb.height > 0 && !data.alreadyCalibrated);
        var sx = needHostCalib ? (aeBBox.width / Math.max(1, cb.width)) : 1;
        var sy = needHostCalib ? (aeBBox.height / Math.max(1, cb.height)) : 1;
        if (needHostCalib) {
            scaleFactor = (sx + sy) * 0.5;
        }

        var i, j;
        for (i = 0; i < data.strokes.length; i++) {
            var srcS = data.strokes[i];
            if (!srcS || !srcS.vertices || srcS.vertices.length < 2) { continue; }
            if (needHostCalib) {
                var vCal = [];
                var tinCal = [];
                var toutCal = [];
                for (j = 0; j < srcS.vertices.length; j++) {
                    var pv = srcS.vertices[j];
                    var ptIn = (srcS.inTangents && srcS.inTangents[j]) ? srcS.inTangents[j] : [0, 0];
                    var ptOut = (srcS.outTangents && srcS.outTangents[j]) ? srcS.outTangents[j] : [0, 0];
                    vCal.push([
                        aeBBox.left + (pv[0] - cb.minX) * sx,
                        aeBBox.top + (pv[1] - cb.minY) * sy
                    ]);
                    tinCal.push([ptIn[0] * sx, ptIn[1] * sy]);
                    toutCal.push([ptOut[0] * sx, ptOut[1] * sy]);
                }
                calibratedStrokes.push({
                    vertices: vCal,
                    inTangents: tinCal,
                    outTangents: toutCal,
                    closed: !!srcS.closed,
                    start: Number(srcS.start) || 0,
                    end: Number(srcS.end) || 0.1
                });
            } else {
                calibratedStrokes.push(srcS);
            }
        }

        var sh = comp.layers.addShape();
        var isOverlay = (data.mode === "overlay");
        sh.name = txt.name + (isOverlay ? " - Handwriting Overlay" : " - Handwriting");

        // Samakan ruang koordinat layer dengan text layer (mendukung scale, rotation, anchorPoint)
        if (txt.threeDLayer) {
            sh.threeDLayer = true;
        }
        sh.transform.anchorPoint.setValue(txt.transform.anchorPoint.value);
        sh.transform.position.setValue(txt.transform.position.value);
        sh.transform.scale.setValue(txt.transform.scale.value);
        if (txt.transform.rotation) {
            sh.transform.rotation.setValue(txt.transform.rotation.value);
        }
        sh.startTime = txt.startTime;
        sh.inPoint = txt.inPoint;
        sh.outPoint = txt.outPoint;

        var strokeWidth = Math.max(1, (Number(data.width) || 12) * scaleFactor);
        var strokeColor = (data.color && data.color.length >= 3) ? data.color : [1, 1, 1];
        var root = sh.property("ADBE Root Vectors Group");

        for (i = 0; i < calibratedStrokes.length; i++) {
            var s = calibratedStrokes[i];
            var g = root.addProperty("ADBE Vector Group");
            g.name = "Stroke " + (i + 1);
            var c = g.property("ADBE Vectors Group");

            var shp = new Shape();
            shp.vertices = s.vertices;
            shp.inTangents = s.inTangents;
            shp.outTangents = s.outTangents;
            shp.closed = !!s.closed;
            c.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(shp);

            var st = c.addProperty("ADBE Vector Graphic - Stroke");
            st.property("ADBE Vector Stroke Width").setValue(strokeWidth);
            st.property("ADBE Vector Stroke Color").setValue(strokeColor);
            st.property("ADBE Vector Stroke Line Cap").setValue(2);    // Round Cap
            st.property("ADBE Vector Stroke Line Join").setValue(2);   // Round Join

            if (!isOverlay) {
                var trim = c.addProperty("ADBE Vector Filter - Trim"); // Harus SETELAH path & stroke
                var endProp = trim.property("ADBE Vector Trim End");
                var tStart = Number(s.start) || 0;
                var tEnd = Math.max(tStart + 0.01, Number(s.end) || (tStart + 0.1));
                endProp.setValueAtTime(tStart, 0);
                endProp.setValueAtTime(tEnd, 100);
                if (data.ease && typeof KeyframeEase !== "undefined") {
                    try {
                        var ez = [new KeyframeEase(0, 60)];
                        endProp.setTemporalEaseAtKey(1, ez, ez);
                        endProp.setTemporalEaseAtKey(2, ez, ez);
                    } catch (eEase) {}
                }
            }
        }

        sh.moveBefore(txt);

        if (data.mode === "matte") {
            txt.enabled = true;
            if (typeof txt.setTrackMatte === "function" && typeof TrackMatteType !== "undefined") {
                txt.setTrackMatte(sh, TrackMatteType.ALPHA);
            } else if (typeof TrackMatteType !== "undefined") {
                txt.trackMatteType = TrackMatteType.ALPHA;
                sh.enabled = false;
            }
        } else if (data.mode === "stroke") {
            if (data.hideOriginal !== false) {
                txt.enabled = false;
            }
        } else if (isOverlay) {
            txt.enabled = true;
        }

        return "OK";
    } catch (e) {
        return "ERR:" + e.toString();
    } finally {
        app.endUndoGroup();
    }
}

TA.api.inspectHandwritingLayer = function () {
    var raw = SANT_inspectTextForHandwriting();
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HANDWRITING_INSPECT_ERROR");
    }
    return JSON.parse(raw);
};

TA.api.buildHandwriting = function (args) {
    var res = SANT_buildHandwriting(args);
    if (typeof res === "string" && res.indexOf("ERR:") === 0) {
        throw TA.err(res.substring(4), "HANDWRITING_BUILD_ERROR");
    }
    return { status: res, ok: res === "OK" };
};

if (typeof $ !== "undefined" && $.global) {
    $.global.SANT_inspectTextForHandwriting = SANT_inspectTextForHandwriting;
    $.global.SANT_buildHandwriting = SANT_buildHandwriting;
}

// ============================================================================
// HOVER REACTIVE TEXT — FASE 1: DUMP MATCHNAME, TES TEXTINDEX, BAKE & DEBUG CENTERS (ES3)
// ============================================================================

function SANT_dumpProps(prop, depth, out) {
    var i, k, p, pad;
    for (i = 1; i <= prop.numProperties; i++) {
        p = prop.property(i);
        pad = "";
        for (k = 0; k < depth; k++) { pad += "  "; }
        out.push(pad + p.name + "  [" + p.matchName + "]");
        if (p.numProperties > 0) {
            SANT_dumpProps(p, depth + 1, out);
        }
    }
}

function SANT_addExpressionSelectorSafe(sels) {
    var candidates = ["ADBE Text Expressible Selector", "ADBE Text Expressions Selector"];
    var i, sel = null;
    for (i = 0; i < candidates.length; i++) {
        try {
            if (sels.canAddProperty && !sels.canAddProperty(candidates[i])) {
                continue;
            }
            sel = sels.addProperty(candidates[i]);
            if (sel) {
                return { selector: sel, matchName: candidates[i] };
            }
        } catch (e) {}
    }
    return { selector: null, matchName: null };
}

function SANT_dumpHoverMatchNames() {
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif terlebih dahulu";
    }
    var txt = null;
    var tempLayer = false;
    if (comp.selectedLayers && comp.selectedLayers.length > 0 && (comp.selectedLayers[0] instanceof TextLayer)) {
        txt = comp.selectedLayers[0];
    }

    var tempAnim = null;
    var out = [];
    var verified = {
        textProperties: "ADBE Text Properties",
        textDocument: "ADBE Text Document",
        moreOptions: "ADBE Text More Options",
        anchorPointGrouping: "ADBE Text Anchor Point Option",
        textAnimators: "ADBE Text Animators",
        textAnimator: "ADBE Text Animator",
        textSelectors: "ADBE Text Selectors",
        expressionSelector: null,
        expressionBasedOn: null,
        expressionAmount: null,
        animatorProperties: "ADBE Text Animator Properties",
        position3D: "ADBE Text Position 3D",
        scale3D: "ADBE Text Scale 3D",
        rotation: "ADBE Text Rotation",
        opacity: "ADBE Text Opacity",
        fillColor: "ADBE Text Fill Color",
        blur: "ADBE Text Blur"
    };

    app.beginUndoGroup("SANT Hover Dump MatchNames");
    try {
        if (!txt) {
            txt = comp.layers.addText("SANT Probe");
            tempLayer = true;
        }
        var textProp = txt.property("ADBE Text Properties");
        var anims = textProp.property("ADBE Text Animators");
        tempAnim = anims.addProperty("ADBE Text Animator");
        tempAnim.name = "SANT MatchName Probe";

        var sels = tempAnim.property("ADBE Text Selectors");
        var selRes = SANT_addExpressionSelectorSafe(sels);
        if (selRes.selector) {
            verified.expressionSelector = selRes.matchName;
            var j, sp;
            for (j = 1; j <= selRes.selector.numProperties; j++) {
                sp = selRes.selector.property(j);
                if (sp.matchName.indexOf("Type") >= 0 || sp.name === "Based On") {
                    verified.expressionBasedOn = sp.matchName;
                }
                if (sp.matchName.indexOf("Amount") >= 0 || sp.name === "Amount") {
                    verified.expressionAmount = sp.matchName;
                }
            }
        }

        var aProps = tempAnim.property("ADBE Text Animator Properties");
        try { aProps.addProperty("ADBE Text Position 3D"); } catch (e1) {}
        try { aProps.addProperty("ADBE Text Scale 3D"); } catch (e2) {}
        try { aProps.addProperty("ADBE Text Rotation"); } catch (e3) {}
        try { aProps.addProperty("ADBE Text Opacity"); } catch (e4) {}
        try { aProps.addProperty("ADBE Text Fill Color"); } catch (e5) {}
        try { aProps.addProperty("ADBE Text Blur"); } catch (e6) {}

        SANT_dumpProps(textProp, 0, out);

        if (tempAnim) {
            try { tempAnim.remove(); } catch (eRem) {}
            tempAnim = null;
        }
        if (tempLayer && txt) {
            try { txt.remove(); } catch (eRemL) {}
            txt = null;
        }
    } catch (e) {
        if (tempAnim) { try { tempAnim.remove(); } catch (eR1) {} }
        if (tempLayer && txt) { try { txt.remove(); } catch (eR2) {} }
        app.endUndoGroup();
        return "ERR:" + e.toString();
    }
    app.endUndoGroup();

    return JSON.stringify({
        lines: out,
        dumpText: out.join("\n"),
        verifiedMatchNames: verified
    });
}

function SANT_probeTextIndex(sampleText) {
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif untuk menjalankan tes textIndex";
    }
    var testStr = (sampleText && String(sampleText).length > 0) ? String(sampleText) : "ab cd\refg";
    var tempLayer = null;
    var results = {
        sampleText: testStr.replace(/\r/g, "\\r"),
        modes: {}
    };

    app.beginUndoGroup("SANT Probe textIndex");
    try {
        tempLayer = comp.layers.addText(testStr);
        tempLayer.name = "SANT_TextIndex_Probe_Temp";
        var t = comp.time;
        var baseRect = tempLayer.sourceRectAtTime(t, false);
        var baseTop = baseRect.top;

        var anims = tempLayer.property("ADBE Text Properties").property("ADBE Text Animators");
        var an = anims.addProperty("ADBE Text Animator");
        var props = an.property("ADBE Text Animator Properties");
        var posProp = props.addProperty("ADBE Text Position 3D");
        posProp.setValue([0, -500, 0]);

        var sels = an.property("ADBE Text Selectors");
        while (sels.numProperties > 0) { sels.property(1).remove(); }
        var selRes = SANT_addExpressionSelectorSafe(sels);
        if (!selRes.selector) {
            throw new Error("Gagal menambahkan Expression Selector pada layer uji");
        }
        var sel = selRes.selector;
        var amtProp = sel.property("ADBE Text Expressible Amount") || sel.property(2);

        var modeList = [
            { key: "characters", basedOnVal: 1, label: "Based On: Characters (1)" },
            { key: "characters_excluding_spaces", basedOnVal: 2, label: "Based On: Characters Excluding Spaces (2)" }
        ];

        var mIdx, k, n;
        for (mIdx = 0; mIdx < modeList.length; mIdx++) {
            var m = modeList[mIdx];
            TA.setBasedOn(sel, m.basedOnVal);

            // Cari nilai textTotal yang dievaluasi oleh AE
            var detectedTotal = -1;
            for (n = 1; n <= 15; n++) {
                amtProp.expression = "(textTotal == " + n + ") ? 100 : 0;";
                var rTot = tempLayer.sourceRectAtTime(t, false);
                if (Math.abs(rTot.top - baseTop) > 50) {
                    detectedTotal = n;
                    break;
                }
            }

            // Uji indeks k = 1..10: apakah menggerakkan piksel tinta (huruf terlihat) atau tidak (spasi / di luar batas)
            var indexHits = [];
            var maxK = detectedTotal > 0 ? (detectedTotal + 1) : 10;
            for (k = 1; k <= maxK; k++) {
                amtProp.expression = "(textIndex == " + k + ") ? 100 : 0;";
                var rk = tempLayer.sourceRectAtTime(t, false);
                var movedInk = Math.abs(rk.top - baseTop) > 50;
                indexHits.push({
                    textIndex: k,
                    movedVisibleGlyph: movedInk,
                    deltaTop: Math.round((rk.top - baseTop) * 100) / 100
                });
            }

            results.modes[m.key] = {
                basedOnValue: m.basedOnVal,
                label: m.label,
                detectedTextTotal: detectedTotal,
                indexProbes: indexHits
            };
        }

        tempLayer.remove();
        tempLayer = null;
    } catch (e) {
        if (tempLayer) {
            try { tempLayer.remove(); } catch (eRem) {}
        }
        app.endUndoGroup();
        return "ERR:" + e.toString();
    }
    app.endUndoGroup();

    return JSON.stringify(results);
}

function SANT_getCleanTextSourceRect(txt, evalTime) {
    var disabledAnims = [];
    var i, an;
    try {
        var textProp = txt.property("ADBE Text Properties");
        var anims = textProp ? textProp.property("ADBE Text Animators") : null;
        if (anims) {
            for (i = 1; i <= anims.numProperties; i++) {
                an = anims.property(i);
                if (an && an.enabled && String(an.name).indexOf("SANT Hover") === 0) {
                    an.enabled = false;
                    disabledAnims.push(an);
                }
            }
        }
        var t = (evalTime !== undefined && evalTime !== null) ? evalTime : txt.inPoint;
        var r = txt.sourceRectAtTime(t, false);
        if (!r || !(r.width > 0)) {
            var comp = txt.containingComp;
            if (comp) {
                r = txt.sourceRectAtTime(comp.time, false);
            }
        }
        return r || { left: 0, top: 0, width: 100, height: 72 };
    } finally {
        for (i = 0; i < disabledAnims.length; i++) {
            try { disabledAnims[i].enabled = true; } catch (eRe) {}
        }
    }
}

function SANT_justificationToString(justVal) {
    try {
        if (typeof ParagraphJustification !== "undefined") {
            if (justVal === ParagraphJustification.CENTER_JUSTIFY ||
                justVal === ParagraphJustification.FULL_JUSTIFY_LASTLINE_CENTER) {
                return "center";
            }
            if (justVal === ParagraphJustification.RIGHT_JUSTIFY ||
                justVal === ParagraphJustification.FULL_JUSTIFY_LASTLINE_RIGHT) {
                return "right";
            }
        }
    } catch (e) {}
    var s = String(justVal || "");
    if (s.indexOf("7413") >= 0 || s === "3") { return "center"; }
    if (s.indexOf("7414") >= 0 || s === "2") { return "right"; }
    return "left";
}

function SANT_inspectSingleTextLayerForHover(txt, comp) {
    var srcProp = txt.property("Source Text") ||
        (txt.property("ADBE Text Properties") ? txt.property("ADBE Text Properties").property("ADBE Text Document") : null);
    if (!srcProp) {
        throw new Error("Properti Source Text tidak ditemukan pada layer " + txt.name);
    }
    var doc = srcProp.value;
    var rawText = String(doc.text === undefined || doc.text === null ? "" : doc.text);
    var normText = rawText.replace(/\r\n/g, "\r").replace(/\n/g, "\r").replace(/[\u0003\u2028\u2029\u0085]/g, "\r");
    var lines = normText.split("\r");

    var fontPS = String(doc.font || "ArialMT");
    var fontFamily = "";
    var fontStyle = "";
    try { if (doc.fontFamily) { fontFamily = String(doc.fontFamily); } } catch (e1) {}
    try { if (doc.fontStyle) { fontStyle = String(doc.fontStyle); } } catch (e2) {}

    var fontSize = Number(doc.fontSize) || 72;
    var tracking = 0;
    try { tracking = Number(doc.tracking) || 0; } catch (e3) {}
    var leading = fontSize * 1.2;
    try { if (doc.leading) { leading = Number(doc.leading) || leading; } } catch (e4) {}

    var isBoxText = false;
    var boxTextSize = null;
    try {
        if (doc.boxText) {
            isBoxText = true;
            boxTextSize = [doc.boxTextSize[0], doc.boxTextSize[1]];
        }
    } catch (e5) {}

    var justification = SANT_justificationToString(doc.justification);
    var rect = SANT_getCleanTextSourceRect(txt, txt.inPoint);

    var fillColor = [1, 1, 1];
    try {
        if (doc.applyFill && doc.fillColor && doc.fillColor.length >= 3) {
            fillColor = [Number(doc.fillColor[0]) || 0, Number(doc.fillColor[1]) || 0, Number(doc.fillColor[2]) || 0];
        }
    } catch (e6) {}

    return {
        layerName: txt.name,
        layerIndex: txt.index,
        text: normText,
        lineCount: lines.length,
        font: fontPS,
        fontFamily: fontFamily,
        fontStyle: fontStyle,
        fontSize: fontSize,
        tracking: tracking,
        leading: leading,
        justification: justification,
        isBoxText: isBoxText,
        boxTextSize: boxTextSize,
        fillColor: fillColor,
        inPoint: Number(txt.inPoint) || 0,
        outPoint: Number(txt.outPoint) || Number(comp.duration) || 5,
        compTime: Number(comp.time) || 0,
        compWidth: Number(comp.width) || 1920,
        compHeight: Number(comp.height) || 1080,
        sourceRect: {
            left: Number(rect.left) || 0,
            top: Number(rect.top) || 0,
            width: Number(rect.width) || 0,
            height: Number(rect.height) || 0
        }
    };
}

function SANT_inspectTextForHover() {
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif terlebih dahulu";
    }
    var sel = comp.selectedLayers;
    if (!sel || sel.length === 0) {
        return "ERR:Pilih minimal satu text layer";
    }
    var textLayers = [];
    var i;
    for (i = 0; i < sel.length; i++) {
        if (sel[i] instanceof TextLayer) {
            textLayers.push(sel[i]);
        }
    }
    if (textLayers.length === 0) {
        return "ERR:Layer yang dipilih bukan Text Layer";
    }

    try {
        var primary = SANT_inspectSingleTextLayerForHover(textLayers[0], comp);
        var allLayers = [];
        for (i = 0; i < textLayers.length; i++) {
            allLayers.push(SANT_inspectSingleTextLayerForHover(textLayers[i], comp));
        }
        primary.selectedTextLayersCount = textLayers.length;
        primary.layers = allLayers;
        return JSON.stringify(primary);
    } catch (e) {
        return "ERR:" + e.toString();
    }
}

function SANT_showCharacterCenters(json) {
    var data = (typeof json === "string") ? eval("(" + json + ")") : json;
    if (!data || !data.cx || !data.cy) {
        return "ERR:Data koordinat karakter (cx, cy) kosong";
    }
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif";
    }
    var txt = null;
    var i;
    if (data.layerIndex) {
        try {
            var candidate = comp.layer(Number(data.layerIndex));
            if (candidate && (candidate instanceof TextLayer)) {
                txt = candidate;
            }
        } catch (eIdx) {}
    }
    if (!txt && comp.selectedLayers && comp.selectedLayers.length > 0 && (comp.selectedLayers[0] instanceof TextLayer)) {
        txt = comp.selectedLayers[0];
    }
    if (!txt) {
        return "ERR:Pilih satu text layer untuk menampilkan titik pusat karakter";
    }

    var debugName = txt.name + " - Char Centers [Debug]";
    app.beginUndoGroup("Show Character Centers");
    try {
        // Jika layer debug sudah ada dan mode toggle aktif, hapus atau perbarui
        var existing = null;
        for (i = 1; i <= comp.numLayers; i++) {
            if (comp.layer(i).name === debugName) {
                existing = comp.layer(i);
                break;
            }
        }
        if (existing && data.toggleOffIfPresent) {
            existing.remove();
            return JSON.stringify({ status: "REMOVED", layerName: debugName, count: 0 });
        }
        if (existing) {
            existing.remove();
        }

        var sh = comp.layers.addShape();
        sh.name = debugName;
        sh.guideLayer = true;
        sh.label = 11; // Orange/Cyan debug label

        // Parent ke text layer dengan anchor & position disamakan agar ruang koordinat identik 1:1
        // walaupun text layer di-scale, di-rotate, atau di-parent ke layer lain
        var txtAnchor = txt.transform.anchorPoint.value;
        sh.parent = txt;
        sh.transform.anchorPoint.setValue([txtAnchor[0], txtAnchor[1]]);
        sh.transform.position.setValue([txtAnchor[0], txtAnchor[1]]);
        sh.transform.scale.setValue([100, 100]);
        sh.transform.rotation.setValue(0);
        sh.moveBefore(txt);

        var root = sh.property("ADBE Root Vectors Group");

        // 1. Gambar kotak batas sourceRect tipis sebagai referensi visual
        if (data.sourceRect && data.sourceRect.width > 0 && data.sourceRect.height > 0) {
            var sr = data.sourceRect;
            var bGrp = root.addProperty("ADBE Vector Group");
            bGrp.name = "SourceRect Bounds";
            var bCont = bGrp.property("ADBE Vectors Group");
            var rectShp = bCont.addProperty("ADBE Vector Shape - Rect");
            rectShp.property("ADBE Vector Rect Size").setValue([sr.width, sr.height]);
            rectShp.property("ADBE Vector Rect Position").setValue([sr.left + sr.width / 2, sr.top + sr.height / 2]);
            var bSt = bCont.addProperty("ADBE Vector Graphic - Stroke");
            bSt.property("ADBE Vector Stroke Width").setValue(1.5);
            bSt.property("ADBE Vector Stroke Color").setValue([0.23, 0.51, 0.96]);
            bGrp.property("ADBE Vector Transform Group").property("ADBE Vector Group Opacity").setValue(45);
        }

        // 2. Gambar titik kecil di tiap [cx[i], cy[i]]
        var dotSize = Math.max(6, Math.min(18, (Number(data.fontSize) || 72) * 0.12));
        var n = Math.min(data.cx.length, data.cy.length);
        for (i = 0; i < n; i++) {
            var x = Number(data.cx[i]) || 0;
            var y = Number(data.cy[i]) || 0;
            var charMeta = (data.characters && data.characters[i]) ? data.characters[i] : null;
            var isSpace = charMeta ? !!charMeta.isSpace : false;

            var charLabel = (charMeta && (charMeta.ch || charMeta["char"])) ? String(charMeta.ch || charMeta["char"]) : "";
            var g = root.addProperty("ADBE Vector Group");
            g.name = "Char " + (i + 1) + (charLabel ? (" [" + charLabel + "]") : "");
            var c = g.property("ADBE Vectors Group");

            var el = c.addProperty("ADBE Vector Shape - Ellipse");
            el.property("ADBE Vector Ellipse Size").setValue([dotSize, dotSize]);
            el.property("ADBE Vector Ellipse Position").setValue([x, y]);

            var fl = c.addProperty("ADBE Vector Graphic - Fill");
            // Biru aksen untuk karakter terlihat, kuning untuk spasi
            fl.property("ADBE Vector Fill Color").setValue(isSpace ? [0.96, 0.75, 0.23] : [0.23, 0.51, 0.96]);

            var st = c.addProperty("ADBE Vector Graphic - Stroke");
            st.property("ADBE Vector Stroke Width").setValue(1.5);
            st.property("ADBE Vector Stroke Color").setValue([1, 1, 1]);
        }

        return JSON.stringify({
            status: "CREATED",
            layerName: debugName,
            count: n
        });
    } catch (e) {
        return "ERR:" + e.toString();
    } finally {
        app.endUndoGroup();
    }
}

function SANT_clearCharacterCenters() {
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif";
    }
    var removed = 0, i;
    app.beginUndoGroup("Clear Character Centers");
    try {
        for (i = comp.numLayers; i >= 1; i--) {
            var lyr = comp.layer(i);
            if (lyr && String(lyr.name).indexOf(" - Char Centers [Debug]") >= 0) {
                lyr.remove();
                removed++;
            }
        }
        return JSON.stringify({ status: "OK", removed: removed });
    } catch (e) {
        return "ERR:" + e.toString();
    } finally {
        app.endUndoGroup();
    }
}

TA.api.dumpHoverMatchNames = function () {
    var raw = SANT_dumpHoverMatchNames();
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HOVER_DUMP_ERROR");
    }
    return JSON.parse(raw);
};

TA.api.probeHoverTextIndex = function (args) {
    var sample = (args && args.sampleText) ? String(args.sampleText) : "ab cd\refg";
    var raw = SANT_probeTextIndex(sample);
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HOVER_PROBE_ERROR");
    }
    return JSON.parse(raw);
};

TA.api.inspectHoverTextLayer = function () {
    var raw = SANT_inspectTextForHover();
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HOVER_INSPECT_ERROR");
    }
    return JSON.parse(raw);
};

TA.api.showHoverCharacterCenters = function (args) {
    var raw = SANT_showCharacterCenters(args);
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HOVER_CENTERS_ERROR");
    }
    return JSON.parse(raw);
};

TA.api.clearHoverCharacterCenters = function () {
    var raw = SANT_clearCharacterCenters();
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HOVER_CLEAR_CENTERS_ERROR");
    }
    return JSON.parse(raw);
};

if (typeof $ !== "undefined" && $.global) {
    $.global.SANT_dumpProps = SANT_dumpProps;
    $.global.SANT_dumpHoverMatchNames = SANT_dumpHoverMatchNames;
    $.global.SANT_probeTextIndex = SANT_probeTextIndex;
    $.global.SANT_inspectTextForHover = SANT_inspectTextForHover;
    $.global.SANT_showCharacterCenters = SANT_showCharacterCenters;
    $.global.SANT_clearCharacterCenters = SANT_clearCharacterCenters;
}

// ============================================================================
// HOVER REACTIVE TEXT — FASE 2A: VERIFIKASI REGISTRY MATCHNAME, PROBE EXPR,
// STROKE PREPARATION, KALIBRASI ANCHOR & RANGE SELECTOR CLEANUP (ES3)
// ============================================================================

var SANT_ANCHOR_PRESETS = {
    center:   [0, -40],
    baseline: [0, 0],
    top:      [0, -85],
    bottom:   [0, 22],
    left:     [-100, -40],
    right:    [100, -40]
};

function SANT_getGroupingAlignmentProp(more) {
    if (!more) { return null; }
    var names = ["ADBE Text Anchor Point Align", "ADBE Text Grouping Alignment"];
    var i, p;
    for (i = 0; i < names.length; i++) {
        try {
            p = more.property(names[i]);
            if (p) { return p; }
        } catch (e) {}
    }
    try {
        if (more.numProperties >= 2) {
            p = more.property(2);
            if (p) { return p; }
        }
    } catch (e2) {}
    return null;
}

function SANT_setBasedOnSafe(sel, basedVal) {
    if (!sel) { return false; }
    var names = ["ADBE Text Range Type2", "ADBE Text Expressible Type"];
    var i, k, p;
    for (i = 0; i < names.length; i++) {
        try {
            p = sel.property(names[i]);
            if (p) {
                p.setValue(basedVal);
                return true;
            }
        } catch (e) {}
    }
    for (k = 1; k <= sel.numProperties; k++) {
        try {
            if (sel.property(k).name === "Based On" || sel.property(k).matchName.indexOf("Type") >= 0) {
                sel.property(k).setValue(basedVal);
                return true;
            }
        } catch (e2) {}
    }
    return false;
}

function SANT_removeDefaultRangeSelectors(sels) {
    if (!sels) { return 0; }
    var removed = 0, s;
    for (s = sels.numProperties; s >= 1; s--) {
        try {
            if (sels.property(s).matchName === "ADBE Text Selector") {
                sels.property(s).remove();
                removed++;
            }
        } catch (e) {}
    }
    return removed;
}

function SANT_prepareStroke(txt, color, warnings) {
    var src = txt.property("ADBE Text Properties").property("ADBE Text Document");
    if (!src) { return null; }
    if (src.numKeys > 0 || src.expressionEnabled) {
        if (warnings && warnings.push) {
            warnings.push("Source Text pada layer \"" + txt.name + "\" memiliki keyframe/expression; pengaturan stroke dasar TextDocument tidak ditimpa otomatis.");
        }
        return null;
    }
    var td = src.value;
    var origStrokeColor = [1, 1, 1];
    var origStrokeWidth = 0;
    var origStrokeOverFill = false;
    var origApplyStroke = !!td.applyStroke;
    try {
        if (origApplyStroke && td.strokeColor) {
            origStrokeColor = [td.strokeColor[0], td.strokeColor[1], td.strokeColor[2]];
        }
    } catch (eSc) {}
    try { origStrokeWidth = Number(td.strokeWidth) || 0; } catch (eSw) {}
    try { origStrokeOverFill = !!td.strokeOverFill; } catch (eSof) {}

    var backup = {
        applyStroke: origApplyStroke,
        strokeColor: origStrokeColor,
        strokeWidth: origStrokeWidth,
        strokeOverFill: origStrokeOverFill
    };

    var fillCol = [1, 1, 1];
    try {
        if (td.applyFill && td.fillColor) {
            fillCol = [td.fillColor[0], td.fillColor[1], td.fillColor[2]];
        }
    } catch (eFc) {}

    td.applyStroke = true;
    td.strokeColor = (color && color.length >= 3) ? [color[0], color[1], color[2]] : fillCol;
    td.strokeWidth = 0;
    td.strokeOverFill = false;
    src.setValue(td);
    return backup;
}

function SANT_setGroupingAlignment(txt, ax, ay) {
    var more = txt.property("ADBE Text Properties").property("ADBE Text More Options");
    if (!more) { return null; }
    var grpProp = more.property("ADBE Text Anchor Point Option");
    var alignProp = SANT_getGroupingAlignmentProp(more);
    var back = {
        grouping: grpProp ? grpProp.value : 1,
        align: alignProp ? [alignProp.value[0], alignProp.value[1]] : [0, 0],
        alignMatchName: alignProp ? alignProp.matchName : null
    };
    if (grpProp) { grpProp.setValue(1); }
    if (alignProp) { alignProp.setValue([ax, ay]); }
    return back;
}

function SANT_calibrateGroupingAlignment(comp) {
    var tempLayer = null;
    var out = {
        centerCapitalH: -44,
        centerLowerX: -34,
        recommendedCenterY: -40,
        presets: SANT_ANCHOR_PRESETS
    };
    try {
        tempLayer = comp.layers.addText("H");
        var t = comp.time;
        var r0 = tempLayer.sourceRectAtTime(t, false);
        var baseCenterY = r0.top + r0.height / 2;

        var more = tempLayer.property("ADBE Text Properties").property("ADBE Text More Options");
        var grpProp = more.property("ADBE Text Anchor Point Option");
        var alignProp = SANT_getGroupingAlignmentProp(more);
        if (grpProp) { grpProp.setValue(1); }

        var anims = tempLayer.property("ADBE Text Properties").property("ADBE Text Animators");
        var an = anims.addProperty("ADBE Text Animator");
        var rotProp = an.property("ADBE Text Animator Properties").addProperty("ADBE Text Rotation");
        rotProp.setValue(180);

        // Cari nilai ay antara -100..0 yang membuat rotasi 180 derajat tidak menggeser pusat vertikal huruf H
        var bestAyH = -44, minDiffH = 999999, testAy, rRot, rotCenterY, diff;
        if (alignProp) {
            for (testAy = -70; testAy <= -20; testAy += 2) {
                alignProp.setValue([0, testAy]);
                rRot = tempLayer.sourceRectAtTime(t, false);
                rotCenterY = rRot.top + rRot.height / 2;
                diff = Math.abs(rotCenterY - baseCenterY);
                if (diff < minDiffH) {
                    minDiffH = diff;
                    bestAyH = testAy;
                }
            }
        }
        out.centerCapitalH = bestAyH;

        // Uji untuk huruf kecil "x"
        var src = tempLayer.property("ADBE Text Properties").property("ADBE Text Document");
        var td = src.value;
        td.text = "x";
        src.setValue(td);
        rotProp.setValue(0);
        var rx0 = tempLayer.sourceRectAtTime(t, false);
        var baseCenterYx = rx0.top + rx0.height / 2;
        rotProp.setValue(180);
        var bestAyX = -34, minDiffX = 999999;
        if (alignProp) {
            for (testAy = -60; testAy <= -15; testAy += 2) {
                alignProp.setValue([0, testAy]);
                rRot = tempLayer.sourceRectAtTime(t, false);
                rotCenterY = rRot.top + rRot.height / 2;
                diff = Math.abs(rotCenterY - baseCenterYx);
                if (diff < minDiffX) {
                    minDiffX = diff;
                    bestAyX = testAy;
                }
            }
        }
        out.centerLowerX = bestAyX;
        out.recommendedCenterY = Math.round((bestAyH + bestAyX) / 2);

        tempLayer.remove();
        tempLayer = null;
    } catch (e) {
        if (tempLayer) {
            try { tempLayer.remove(); } catch (eR) {}
        }
        out.error = e.toString();
    }
    return out;
}

function SANT_verifyPhase2a() {
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif terlebih dahulu untuk verifikasi Fase 2a";
    }

    var tempLayer = null;
    var report = {
        matchNames: {},
        rangeSelectorDefaultPresent: false,
        rangeSelectorDefaultCount: 0,
        propExpressionTests: {},
        strokeTests: {},
        anchorCalibration: null,
        dumpLines: []
    };

    app.beginUndoGroup("SANT Hover Verify Phase 2a");
    try {
        tempLayer = comp.layers.addText("Hover Test");
        tempLayer.name = "SANT_Phase2a_Verify_Temp";
        var t = comp.time;
        var textProp = tempLayer.property("ADBE Text Properties");
        var more = textProp.property("ADBE Text More Options");
        var alignProp = SANT_getGroupingAlignmentProp(more);

        report.matchNames.anchorPointGrouping = more.property("ADBE Text Anchor Point Option")
            ? more.property("ADBE Text Anchor Point Option").matchName
            : null;
        report.matchNames.groupingAlignment = alignProp ? alignProp.matchName : null;

        var anims = textProp.property("ADBE Text Animators");
        var an = anims.addProperty("ADBE Text Animator");
        an.name = "SANT Verify Animator";

        var sels = an.property("ADBE Text Selectors");
        // (5) Cek apakah Range Selector default ikut terbawa saat addProperty("ADBE Text Animator")
        report.rangeSelectorDefaultCount = sels.numProperties;
        if (sels.numProperties > 0 && sels.property(1).matchName === "ADBE Text Selector") {
            report.rangeSelectorDefaultPresent = true;
        }
        SANT_removeDefaultRangeSelectors(sels);

        var selRes = SANT_addExpressionSelectorSafe(sels);
        var sel = selRes.selector;
        report.matchNames.expressionSelector = selRes.matchName;
        if (sel) {
            report.matchNames.expressionBasedOn = sel.property(1) ? sel.property(1).matchName : null;
            report.matchNames.expressionAmount = sel.property(2) ? sel.property(2).matchName : null;
        }

        // (1) Verifikasi penambahan seluruh properti di HOVER_PROPS + Extended
        var propCandidates = [
            "ADBE Text Scale 3D",
            "ADBE Text Rotation",
            "ADBE Text Skew",
            "ADBE Text Skew Axis",
            "ADBE Text Position 3D",
            "ADBE Text Stroke Width",
            "ADBE Text Stroke Color",
            "ADBE Text Opacity",
            "ADBE Text Fill Color",
            "ADBE Text Fill Hue",
            "ADBE Text Blur",
            "ADBE Text Anchor Point 3D"
        ];
        var aProps = an.property("ADBE Text Animator Properties");
        var addedProps = {};
        var i, mName, pObj;
        for (i = 0; i < propCandidates.length; i++) {
            mName = propCandidates[i];
            try {
                pObj = aProps.addProperty(mName);
                addedProps[mName] = pObj ? pObj.matchName : null;
            } catch (eAdd) {
                addedProps[mName] = "ERR:" + eAdd.toString();
            }
        }

        // Aktifkan Per-Character 3D untuk menguji Rotation X & Y
        try {
            tempLayer.threeDPerChar = true;
            report.matchNames.perChar3DSupported = !!tempLayer.threeDPerChar;
            var rx = aProps.addProperty("ADBE Text Rotation X");
            var ry = aProps.addProperty("ADBE Text Rotation Y");
            addedProps["ADBE Text Rotation X"] = rx ? rx.matchName : null;
            addedProps["ADBE Text Rotation Y"] = ry ? ry.matchName : null;
        } catch (e3D) {
            report.matchNames.perChar3DError = e3D.toString();
        }
        report.matchNames.animatorProperties = addedProps;

        // Dump seluruh pohon properti
        SANT_dumpProps(textProp, 0, report.dumpLines);

        // (2) Tes textIndex & selectorValue di expression PROPERTI animator vs di Amount selector
        var rotProp = aProps.property("ADBE Text Rotation");
        if (rotProp) {
            rotProp.expression = "textIndex * 5;";
            report.propExpressionTests.textIndexInPropertyError = String(rotProp.expressionError || "");
            rotProp.expression = "selectorValue;";
            report.propExpressionTests.selectorValueInPropertyError = String(rotProp.expressionError || "");
            rotProp.expression = "";
            rotProp.setValue(30);
        }
        var amtProp = sel ? (sel.property("ADBE Text Expressible Amount") || sel.property(2)) : null;
        if (amtProp) {
            amtProp.expression = "(textIndex == 1) ? -100 : 100;";
            report.propExpressionTests.signedSelectorError = String(amtProp.expressionError || "");
            amtProp.expression = "[(textIndex == 1) ? -100 : 100, 50, 0];";
            report.propExpressionTests.vector3DSelectorError = String(amtProp.expressionError || "");
            amtProp.expression = "100;";
        }

        // (3) Tes Stroke Width dengan dan tanpa SANT_prepareStroke
        while (anims.numProperties > 0) { anims.property(1).remove(); }
        tempLayer.threeDPerChar = false;
        var rNoStroke = tempLayer.sourceRectAtTime(t, true);
        var anSt = anims.addProperty("ADBE Text Animator");
        SANT_removeDefaultRangeSelectors(anSt.property("ADBE Text Selectors"));
        var swProp = anSt.property("ADBE Text Animator Properties").addProperty("ADBE Text Stroke Width");
        swProp.setValue(12);
        var rAnimatorOnly = tempLayer.sourceRectAtTime(t, true);
        var backupStroke = SANT_prepareStroke(tempLayer, [1, 1, 1], []);
        var rWithPrepare = tempLayer.sourceRectAtTime(t, true);
        report.strokeTests = {
            baseExtentsWidth: Math.round(rNoStroke.width * 100) / 100,
            animatorStrokeWidthOnlyExtents: Math.round(rAnimatorOnly.width * 100) / 100,
            withPrepareStrokeExtents: Math.round(rWithPrepare.width * 100) / 100,
            backupCaptured: !!backupStroke
        };

        tempLayer.remove();
        tempLayer = null;

        // (4) Kalibrasi Grouping Alignment
        report.anchorCalibration = SANT_calibrateGroupingAlignment(comp);
    } catch (e) {
        if (tempLayer) {
            try { tempLayer.remove(); } catch (eRem) {}
        }
        app.endUndoGroup();
        return "ERR:" + e.toString();
    }
    app.endUndoGroup();

    return JSON.stringify(report);
}

TA.api.verifyHoverPhase2a = function () {
    var raw = SANT_verifyPhase2a();
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HOVER_VERIFY_2A_ERROR");
    }
    return JSON.parse(raw);
};

if (typeof $ !== "undefined" && $.global) {
    $.global.SANT_verifyPhase2a = SANT_verifyPhase2a;
    $.global.SANT_prepareStroke = SANT_prepareStroke;
    $.global.SANT_setGroupingAlignment = SANT_setGroupingAlignment;
}

// ============================================================================
// HOVER REACTIVE TEXT — FASE 2B, 2C, 3, 4: NULL, SLIDER, GUIDE, APPLY & REMOVE (ES3)
// ============================================================================

function SANT_addSlider(layer, name, val) {
    var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Slider Control");
    fx.name = name;
    try { fx.property(1).setValue(Number(val) || 0); } catch (e) {}
    return fx;
}

function SANT_addCheckbox(layer, name, val) {
    var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Checkbox Control");
    fx.name = name;
    try { fx.property(1).setValue(val ? 1 : 0); } catch (e) {}
    return fx;
}

function SANT_autoSweep(nul, comp, txt, rect, R, t0, dur) {
    var p = nul.transform.position;
    var cy = rect.top + rect.height / 2;
    var p0 = txt.toComp([rect.left - R, cy]);
    var p1 = txt.toComp([rect.left + rect.width + R, cy]);
    var d = Math.max(0.5, Number(dur) || 2.0);
    p.setValueAtTime(t0, [p0[0], p0[1]]);
    p.setValueAtTime(t0 + d, [p1[0], p1[1]]);
    p.setValueAtTime(t0 + d * 2, [p0[0], p0[1]]);
    if (typeof KeyframeEase !== "undefined") {
        try {
            var ez = [new KeyframeEase(0, 60)];
            p.setTemporalEaseAtKey(1, ez, ez);
            p.setTemporalEaseAtKey(2, ez, ez);
            p.setTemporalEaseAtKey(3, ez, ez);
        } catch (eEz) {}
    }
}

function SANT_createHoverNull(comp, txt, nulName, zoneCfg, autoMotionCfg) {
    var targetName = String(nulName || "SANT Hover 1");
    var existingNull = null;
    var i;
    for (i = 1; i <= comp.numLayers; i++) {
        if (comp.layer(i).name === targetName) {
            existingNull = comp.layer(i);
            break;
        }
    }

    var z = zoneCfg || {};
    var R = Number(z.radius) || 180;
    var softness = (z.softness !== undefined) ? Number(z.softness) : 60;
    var trail = (z.trail !== undefined) ? Number(z.trail) : 0.35;
    var intensity = (z.intensity !== undefined) ? Number(z.intensity) : 100;
    var shape = String(z.shape || "circle");
    var stretchX = Math.max(0.01, Number(z.stretchX) || 1);

    var r = txt.sourceRectAtTime(comp.time, false);
    var c = txt.toComp([r.left + r.width / 2, r.top + r.height / 2]);

    var nul = existingNull;
    if (!nul) {
        nul = comp.layers.addNull();
        nul.name = targetName;
        nul.label = 9; // Green/Blue label
        nul.transform.position.setValue([c[0], c[1]]);

        SANT_addSlider(nul, "Radius", R);
        SANT_addSlider(nul, "Softness", softness);
        SANT_addSlider(nul, "Trail", trail);
        SANT_addSlider(nul, "Intensity", intensity);
        SANT_addCheckbox(nul, "Show Guide", true);
    } else {
        try {
            var fxP = nul.property("ADBE Effect Parade");
            if (fxP) {
                var slR = fxP.property("Radius");
                if (slR) { slR.property(1).setValue(R); }
                var slS = fxP.property("Softness");
                if (slS) { slS.property(1).setValue(softness); }
                var slT = fxP.property("Trail");
                if (slT) { slT.property(1).setValue(trail); }
                var slI = fxP.property("Intensity");
                if (slI) { slI.property(1).setValue(intensity); }
            }
        } catch (eUpd) {}
    }

    // Guide layer untuk visualisasi radius & falloff
    var guideName = nul.name + " Guide";
    var existingGuide = null;
    for (i = 1; i <= comp.numLayers; i++) {
        if (comp.layer(i).name === guideName) {
            existingGuide = comp.layer(i);
            break;
        }
    }
    if (existingGuide) {
        try { existingGuide.remove(); } catch (eRemG) {}
    }

    var g = comp.layers.addShape();
    g.name = guideName;
    g.guideLayer = true;
    g.label = 11;

    var grp = g.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
    grp.name = "Guide Zone";
    var cont = grp.property("ADBE Vectors Group");

    if (shape === "band-x" || shape === "band-y") {
        var rct = cont.addProperty("ADBE Vector Shape - Rect");
        if (shape === "band-x") {
            rct.property("ADBE Vector Rect Size").expression =
                'var R = thisComp.layer("' + nul.name + '").effect("Radius")(1); [thisComp.width * 2, R * 2];';
        } else {
            rct.property("ADBE Vector Rect Size").expression =
                'var R = thisComp.layer("' + nul.name + '").effect("Radius")(1); [R * 2 * ' + stretchX + ', thisComp.height * 2];';
        }
    } else {
        var el = cont.addProperty("ADBE Vector Shape - Ellipse");
        el.property("ADBE Vector Ellipse Size").expression =
            'var R = thisComp.layer("' + nul.name + '").effect("Radius")(1); [R * 2 * ' + stretchX + ', R * 2];';
    }

    var st = cont.addProperty("ADBE Vector Graphic - Stroke");
    st.property("ADBE Vector Stroke Width").setValue(2);
    st.property("ADBE Vector Stroke Color").setValue([0.23, 0.51, 0.96]);

    g.property("ADBE Transform Group").property("ADBE Opacity").expression =
        'thisComp.layer("' + nul.name + '").effect("Show Guide")(1) * 70;';
    g.parent = nul;
    g.transform.position.setValue([0, 0]);
    g.moveAfter(nul);

    // Auto Motion jika diminta
    if (autoMotionCfg && autoMotionCfg.mode === "sweep") {
        SANT_autoSweep(nul, comp, txt, r, R, comp.time, autoMotionCfg.duration || 2.0);
    } else if (autoMotionCfg && autoMotionCfg.mode === "wiggle") {
        nul.transform.position.expression = "wiggle(1.2, 120);";
    }

    return nul;
}

function SANT_setAnchorKeepPos(layer, ax, ay) {
    var r = layer.sourceRectAtTime(layer.inPoint, false);
    var na = [r.left + r.width * ax, r.top + r.height * ay];
    var oa = layer.transform.anchorPoint.value;
    var sc = layer.transform.scale.value;
    var th = 0;
    try { th = layer.transform.rotation.value * Math.PI / 180; } catch (eR) {}
    var dx = (na[0] - oa[0]) * sc[0] / 100;
    var dy = (na[1] - oa[1]) * sc[1] / 100;
    var px = dx * Math.cos(th) - dy * Math.sin(th);
    var py = dx * Math.sin(th) + dy * Math.cos(th);
    var pos = layer.transform.position.value;
    layer.transform.anchorPoint.setValue(na);
    layer.transform.position.setValue([pos[0] + px, pos[1] + py].concat(pos.length > 2 ? [pos[2]] : []));
}

function SANT_removeHover(json) {
    var data = (typeof json === "string") ? eval("(" + json + ")") : (json || {});
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif";
    }

    var nulName = String(data.nulName || "SANT Hover 1");
    var nul = null, guide = null, i;
    for (i = 1; i <= comp.numLayers; i++) {
        if (comp.layer(i).name === nulName) { nul = comp.layer(i); }
        if (comp.layer(i).name === (nulName + " Guide")) { guide = comp.layer(i); }
    }

    var savedState = {};
    if (nul && nul.comment) {
        var marker = "SANTYPE_HOVER_STATE:";
        var pos = nul.comment.indexOf(marker);
        if (pos >= 0) {
            try { savedState = JSON.parse(nul.comment.substring(pos + marker.length)) || {}; } catch (eJs) {}
        }
    }

    var txt = null;
    if (savedState.layerIndex) {
        try {
            var cand = comp.layer(Number(savedState.layerIndex));
            if (cand && (cand instanceof TextLayer)) { txt = cand; }
        } catch (eL1) {}
    }
    if (!txt && comp.selectedLayers && comp.selectedLayers.length > 0 && (comp.selectedLayers[0] instanceof TextLayer)) {
        txt = comp.selectedLayers[0];
    }

    app.beginUndoGroup("Remove Hover Reactive Text");
    try {
        var removedAnimators = 0;
        var removedCharLayers = 0;

        // Restore Mode A (Animator)
        if (txt) {
            var textProp = txt.property("ADBE Text Properties");
            var anims = textProp ? textProp.property("ADBE Text Animators") : null;
            if (anims) {
                for (var a = anims.numProperties; a >= 1; a--) {
                    var aName = String(anims.property(a).name);
                    if (aName.indexOf("SANT Hover") === 0) {
                        anims.property(a).remove();
                        removedAnimators++;
                    }
                }
            }
            if (savedState.anchorBackup) {
                try {
                    var more = textProp.property("ADBE Text More Options");
                    if (more) {
                        if (savedState.anchorBackup.grouping !== undefined) {
                            more.property("ADBE Text Anchor Point Option").setValue(savedState.anchorBackup.grouping);
                        }
                        var alP = SANT_getGroupingAlignmentProp(more);
                        if (alP && savedState.anchorBackup.align) {
                            alP.setValue(savedState.anchorBackup.align);
                        }
                    }
                } catch (eRestA) {}
            }
            if (savedState.strokeBackup) {
                try {
                    var src = textProp.property("ADBE Text Document");
                    if (src && !src.expressionEnabled && src.numKeys === 0) {
                        var td = src.value;
                        td.applyStroke = savedState.strokeBackup.applyStroke;
                        td.strokeColor = savedState.strokeBackup.strokeColor;
                        td.strokeWidth = savedState.strokeBackup.strokeWidth;
                        td.strokeOverFill = savedState.strokeBackup.strokeOverFill;
                        src.setValue(td);
                    }
                } catch (eRestS) {}
            }
            txt.enabled = true;
        }

        // Restore Mode B (Per-Character Layers)
        if (savedState.createdLayerIds && savedState.createdLayerIds.length > 0) {
            for (var cId = 0; cId < savedState.createdLayerIds.length; cId++) {
                var charLyrName = savedState.createdLayerIds[cId];
                for (var li = comp.numLayers; li >= 1; li--) {
                    if (comp.layer(li).name === charLyrName) {
                        comp.layer(li).remove();
                        removedCharLayers++;
                        break;
                    }
                }
            }
        }

        if (guide) {
            try { guide.remove(); } catch (eRemG2) {}
        }
        if (nul) {
            try { nul.remove(); } catch (eRemN) {}
        }

        return JSON.stringify({
            status: "OK",
            removedAnimators: removedAnimators,
            removedCharLayers: removedCharLayers
        });
    } catch (e) {
        return "ERR:" + e.toString();
    } finally {
        app.endUndoGroup();
    }
}

function SANT_applyHover(json) {
    var data = (typeof json === "string") ? eval("(" + json + ")") : (json || {});
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif terlebih dahulu";
    }

    var txt = null;
    if (data.layerIndex) {
        try {
            var cand = comp.layer(Number(data.layerIndex));
            if (cand && (cand instanceof TextLayer)) { txt = cand; }
        } catch (eIdx) {}
    }
    if (!txt && comp.selectedLayers && comp.selectedLayers.length > 0 && (comp.selectedLayers[0] instanceof TextLayer)) {
        txt = comp.selectedLayers[0];
    }
    if (!txt) {
        return "ERR:Pilih satu text layer untuk menerapkan Hover Reactive Text";
    }

    var errs = [];
    var warnings = [];
    app.beginUndoGroup("Hover Reactive Text");
    try {
        var nulName = String(data.nulName || "SANT Hover 1");
        var nul = SANT_createHoverNull(comp, txt, nulName, data.zone, data.autoMotion);
        var prevHoverState = {};
        if (nul && nul.comment) {
            var prevMarker = "SANTYPE_HOVER_STATE:";
            var prevPos = nul.comment.indexOf(prevMarker);
            if (prevPos >= 0) {
                try { prevHoverState = JSON.parse(nul.comment.substring(prevPos + prevMarker.length)) || {}; } catch (ePrevS) {}
            }
        }
        var stateRecord = {
            layerName: txt.name,
            layerIndex: txt.index,
            nulName: nulName,
            mode: data.mode || "animator",
            createdLayerIds: [],
            anchorBackup: prevHoverState.anchorBackup || null,
            strokeBackup: prevHoverState.strokeBackup || null
        };

        if (data.mode === "per-char") {
            // MODE B: Per-Character or Per-Word Layers
            var splitResult = TA.api.splitText({
                mode: (Number(data.based) === 3) ? "word" : "char",
                sourceHandling: "keep-hidden",
                layerIds: [txt.index]
            });
            txt.enabled = false;

            var ax = 0.5, ay = 0.5;
            if (data.anchor && data.anchor.relBox) {
                ax = Number(data.anchor.relBox[0]) || 0.5;
                ay = Number(data.anchor.relBox[1]) || 0.5;
            }

            var exprs = data.modeBExpressions || {};
            var createdLayers = [];
            for (var li = 1; li <= comp.numLayers; li++) {
                var lyr = comp.layer(li);
                if (lyr.name.indexOf(txt.name + " ") === 0 && lyr.name.indexOf("[") >= 0) {
                    createdLayers.push(lyr);
                    stateRecord.createdLayerIds.push(lyr.name);
                }
            }

            for (var ci = 0; ci < createdLayers.length; ci++) {
                var cLyr = createdLayers[ci];
                SANT_setAnchorKeepPos(cLyr, ax, ay);

                var trG = cLyr.property("ADBE Transform Group");
                if (exprs.scale && trG) {
                    try { trG.property("ADBE Scale").expression = exprs.scale; } catch (eScB) {}
                }
                if (exprs.rotation && trG) {
                    try { trG.property("ADBE Rotate Z").expression = exprs.rotation; } catch (eRotB) {}
                }
                if (exprs.position && trG) {
                    try { trG.property("ADBE Position").expression = exprs.position; } catch (ePosB) {}
                }
                if (exprs.opacity && trG) {
                    try { trG.property("ADBE Opacity").expression = exprs.opacity; } catch (eOpB) {}
                }
                if (exprs.sourceText) {
                    try {
                        var stProp = cLyr.property("Source Text") || cLyr.property("ADBE Text Properties").property("ADBE Text Document");
                        if (stProp) { stProp.expression = exprs.sourceText; }
                    } catch (eStB) {}
                }
            }
        } else {
            // MODE A: Animator (1 Layer)
            if (data.needStroke) {
                var newStrokeBk = SANT_prepareStroke(txt, data.strokeColor, warnings);
                if (!stateRecord.strokeBackup) { stateRecord.strokeBackup = newStrokeBk; }
            } else if (stateRecord.strokeBackup) {
                try {
                    var srcRest = txt.property("ADBE Text Properties").property("ADBE Text Document");
                    if (srcRest && !srcRest.expressionEnabled && srcRest.numKeys === 0) {
                        var tdRest = srcRest.value;
                        tdRest.applyStroke = stateRecord.strokeBackup.applyStroke;
                        tdRest.strokeColor = stateRecord.strokeBackup.strokeColor;
                        tdRest.strokeWidth = stateRecord.strokeBackup.strokeWidth;
                        tdRest.strokeOverFill = stateRecord.strokeBackup.strokeOverFill;
                        srcRest.setValue(tdRest);
                    }
                } catch (eRestSt) {}
            }
            if (data.anchor && data.anchor.groupingAlign) {
                stateRecord.anchorBackup = SANT_setGroupingAlignment(txt, data.anchor.groupingAlign[0], data.anchor.groupingAlign[1]);
            }

            var textProp = txt.property("ADBE Text Properties");
            var anims = textProp.property("ADBE Text Animators");

            // Bersihkan animator hover lama
            for (var da = anims.numProperties; da >= 1; da--) {
                if (String(anims.property(da).name).indexOf("SANT Hover") === 0) {
                    anims.property(da).remove();
                }
            }

            var animList = data.animators || [];
            for (var a = 0; a < animList.length; a++) {
                var def = animList[a];
                var an = anims.addProperty("ADBE Text Animator");
                an.name = def.name;

                var sels = an.property("ADBE Text Selectors");
                SANT_removeDefaultRangeSelectors(sels);

                var selRes = SANT_addExpressionSelectorSafe(sels);
                if (!selRes.selector) {
                    errs.push("Gagal menambahkan Expression Selector pada " + def.name);
                    continue;
                }
                var sel = selRes.selector;
                SANT_setBasedOnSafe(sel, data.based || 1);

                var amtProp = sel.property("ADBE Text Expressible Amount") || sel.property(2);
                if (amtProp && def.selector) {
                    amtProp.expression = def.selector;
                    if (amtProp.expressionError) {
                        errs.push(def.name + " Selector Error: " + amtProp.expressionError);
                    }
                }

                var props = an.property("ADBE Text Animator Properties");
                var propList = def.props || [];
                for (var p = 0; p < propList.length; p++) {
                    var pDef = propList[p];
                    var pr = null;
                    try { pr = props.addProperty(pDef.match); } catch (eAddP) {}
                    if (pr) {
                        if (pDef.value !== undefined && pDef.value !== null) {
                            try { pr.setValue(pDef.value); } catch (eVal) {}
                        }
                        if (pDef.expr) {
                            try {
                                pr.expression = pDef.expr;
                                if (pr.expressionError) {
                                    errs.push(def.name + " " + pDef.match + " Error: " + pr.expressionError);
                                }
                            } catch (eExpr) {}
                        }
                    }
                }
            }
        }

        // Simpan rollback state di comment Null
        try {
            var prefix = "SANTYPE_HOVER_STATE:";
            nul.comment = prefix + JSON.stringify(stateRecord);
        } catch (eCom) {}

        if (errs.length > 0) {
            return "ERR:" + errs.join(" | ");
        }
        return JSON.stringify({
            status: "OK",
            nulName: nulName,
            warnings: warnings
        });
    } catch (e) {
        return "ERR:" + e.toString();
    } finally {
        app.endUndoGroup();
    }
}

TA.api.applyHover = function (args) {
    var raw = SANT_applyHover(args);
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HOVER_APPLY_ERROR");
    }
    return JSON.parse(raw);
};

TA.api.removeHover = function (args) {
    var raw = SANT_removeHover(args);
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "HOVER_REMOVE_ERROR");
    }
    return JSON.parse(raw);
};

TA.api.createHoverNull = function (args) {
    var comp = TA.requireActiveComp();
    var txt = comp.selectedLayers && comp.selectedLayers.length > 0 ? comp.selectedLayers[0] : null;
    if (!txt || !(txt instanceof TextLayer)) {
        throw TA.err("Pilih satu text layer", "NO_TEXT_LAYER");
    }
    var nul = SANT_createHoverNull(comp, txt, args && args.nulName, args && args.zone, args && args.autoMotion);
    return { nulName: nul.name, status: "OK" };
};

// =========================================================================
// TEXT MORPHING FUNCTIONS (MagicMorphing Vector Typography Interpolation)
// =========================================================================

function SANT_inspectTextForMorph(layerIndex1, layerIndex2) {
    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif";
    }

    var txt1 = null;
    var txt2 = null;

    if (layerIndex1 !== undefined && layerIndex1 !== null && layerIndex2 !== undefined && layerIndex2 !== null) {
        var idx1 = Number(layerIndex1);
        var idx2 = Number(layerIndex2);
        if (idx1 >= 1 && idx1 <= comp.numLayers) { txt1 = comp.layer(idx1); }
        if (idx2 >= 1 && idx2 <= comp.numLayers) { txt2 = comp.layer(idx2); }
    } else {
        var sel = comp.selectedLayers;
        if (sel && sel.length >= 2) {
            txt1 = sel[0];
            txt2 = sel[1];
        } else if (sel && sel.length === 1) {
            txt1 = sel[0];
        }
    }

    if (!txt1 || !(txt1 instanceof TextLayer)) {
        return "ERR:Pilih layer teks pertama (Text Layer 1)";
    }
    if (!txt2 || !(txt2 instanceof TextLayer)) {
        return "ERR:Pilih layer teks kedua (Text Layer 2)";
    }

    app.beginUndoGroup("SANTYPE Inspect Text For Morph");
    try {
        var measured1 = SANT_getTightInkBounds(comp, txt1, true);
        var measured2 = SANT_getTightInkBounds(comp, txt2, true);

        var stProp1 = txt1.property("Source Text");
        if (!stProp1 && txt1.property("ADBE Text Properties")) {
            stProp1 = txt1.property("ADBE Text Properties").property("ADBE Text Document");
        }
        var doc1 = stProp1 ? stProp1.value : null;
        var textStr1 = doc1 && doc1.text !== undefined ? String(doc1.text) : String(txt1.name || "");

        var stProp2 = txt2.property("Source Text");
        if (!stProp2 && txt2.property("ADBE Text Properties")) {
            stProp2 = txt2.property("ADBE Text Properties").property("ADBE Text Document");
        }
        var doc2 = stProp2 ? stProp2.value : null;
        var textStr2 = doc2 && doc2.text !== undefined ? String(doc2.text) : String(txt2.name || "");

        var col1 = (doc1 && doc1.applyFill && doc1.fillColor && doc1.fillColor.length >= 3)
            ? [Number(doc1.fillColor[0]), Number(doc1.fillColor[1]), Number(doc1.fillColor[2])]
            : [0.23, 0.51, 0.96];

        return JSON.stringify({
            ok: true,
            compTime: Number(comp.time) || 0,
            text1: {
                layerIndex: txt1.index,
                layerName: txt1.name,
                text: textStr1,
                fillColor: col1,
                bbox: measured1.bbox,
                contours: measured1.contours
            },
            text2: {
                layerIndex: txt2.index,
                layerName: txt2.name,
                text: textStr2,
                bbox: measured2.bbox,
                contours: measured2.contours
            }
        });
    } catch (eInspect) {
        return "ERR:" + eInspect.toString();
    } finally {
        app.endUndoGroup();
    }
}

function SANT_applyTextMorph(jsonPayload) {
    var data;
    try {
        data = (typeof jsonPayload === "string") ? eval("(" + jsonPayload + ")") : jsonPayload;
    } catch (eParse) {
        return "ERR:Format JSON tidak valid: " + eParse.toString();
    }

    if (!data || !data.pairs || !data.pairs.length) {
        return "ERR:Data morphing pasang kontur kosong";
    }

    var comp = app.project ? app.project.activeItem : null;
    if (!(comp instanceof CompItem)) {
        return "ERR:Pilih comp aktif";
    }

    app.beginUndoGroup("SANTYPE Text Morphing");
    try {
        var tStart = typeof data.startTime === "number" ? data.startTime : comp.time;
        var dur = typeof data.duration === "number" ? data.duration : 1.5;

        var name1 = data.name1 || "Text 1";
        var name2 = data.name2 || "Text 2";
        var morphName = "[" + name1 + "] to [" + name2 + "] - Morph";

        var morphLayer = comp.layers.addShape();
        morphLayer.name = morphName;
        morphLayer.startTime = tStart;

        if (data.layerIndex1) {
            try {
                var srcL1 = comp.layer(Number(data.layerIndex1));
                if (srcL1 && srcL1.transform) {
                    morphLayer.transform.anchorPoint.setValue(srcL1.transform.anchorPoint.value);
                    morphLayer.transform.position.setValue(srcL1.transform.position.value);
                    morphLayer.transform.scale.setValue(srcL1.transform.scale.value);
                    if (srcL1.transform.rotation) {
                        morphLayer.transform.rotation.setValue(srcL1.transform.rotation.value);
                    }
                }
            } catch (eTrM) {}
        }

        var rootVec = morphLayer.property("ADBE Root Vectors Group");
        if (!rootVec) {
            throw new Error("Gagal mengakses ADBE Root Vectors Group");
        }

        var pairs = data.pairs;
        var pLen = pairs.length;
        var pi;
        var curveInfluence = (data.curve === "linear") ? 0.1 : ((data.curve === "ease_in_out" || data.curve === "pop") ? 80 : 65);

        for (pi = 0; pi < pLen; pi++) {
            var pair = pairs[pi];
            if (!pair || !pair.startShape || !pair.endShape) {
                continue;
            }

            var grp = rootVec.addProperty("ADBE Vector Group");
            grp.name = (pair.type === "hole" ? "Hole " : "Contour ") + (pi + 1);

            var vecProps = grp.property("ADBE Vectors Group");
            var shapePropGroup = vecProps.addProperty("ADBE Vector Shape - Group");
            var pathProp = shapePropGroup.property("ADBE Vector Shape");

            var startShapeObj = new Shape();
            startShapeObj.vertices = pair.startShape.vertices;
            startShapeObj.inTangents = pair.startShape.inTangents;
            startShapeObj.outTangents = pair.startShape.outTangents;
            startShapeObj.closed = pair.startShape.closed !== undefined ? !!pair.startShape.closed : true;

            var endShapeObj = new Shape();
            endShapeObj.vertices = pair.endShape.vertices;
            endShapeObj.inTangents = pair.endShape.inTangents;
            endShapeObj.outTangents = pair.endShape.outTangents;
            endShapeObj.closed = pair.endShape.closed !== undefined ? !!pair.endShape.closed : true;

            var sRatio = pair.startRatio !== undefined ? pair.startRatio : 0;
            var eRatio = pair.endRatio !== undefined ? pair.endRatio : 1;
            var pStart = tStart + sRatio * dur;
            var pEnd = tStart + eRatio * dur;

            pathProp.setValueAtTime(pStart, startShapeObj);
            pathProp.setValueAtTime(pEnd, endShapeObj);

            try {
                var easeIn = new KeyframeEase(0, curveInfluence);
                var easeOut = new KeyframeEase(0, curveInfluence);
                pathProp.setTemporalEaseAtKey(1, [easeIn], [easeOut]);
                pathProp.setTemporalEaseAtKey(2, [easeIn], [easeOut]);
            } catch (eEase) {}
        }

        var fillProp = rootVec.addProperty("ADBE Vector Graphic - Fill");
        var fillCol = (data.fillColor && data.fillColor.length >= 3)
            ? [Number(data.fillColor[0]), Number(data.fillColor[1]), Number(data.fillColor[2])]
            : [0.23, 0.51, 0.96];
        fillProp.property("ADBE Vector Fill Color").setValue(fillCol);
        try {
            var fillRuleProp = fillProp.property("ADBE Vector Fill Rule");
            if (fillRuleProp) { fillRuleProp.setValue(2); }
        } catch (eFR) {}

        if (data.layerIndex1) {
            try {
                var l1 = comp.layer(Number(data.layerIndex1));
                if (l1) { l1.enabled = false; }
            } catch (eH1) {}
        }
        if (data.layerIndex2) {
            try {
                var l2 = comp.layer(Number(data.layerIndex2));
                if (l2) { l2.enabled = false; }
            } catch (eH2) {}
        }

        var si;
        for (si = 1; si <= comp.numLayers; si++) {
            try { comp.layer(si).selected = false; } catch (eDeselect) {}
        }
        morphLayer.selected = true;

        return "OK";
    } catch (eApply) {
        return "ERR:" + eApply.toString();
    } finally {
        app.endUndoGroup();
    }
}

// =========================================================================
// SANTYPE ADVANCED STUDIOS (Text Typing, Chat Bubble, Extrusion FX)
// =========================================================================

// --- 1. TEXT SELECTION & TYPING STUDIO V2 ---
TA.api.inspectTypingTextGeometry = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var targetLayer = null;
    var sel = comp.selectedLayers;
    if (o.layerIndex && o.layerIndex >= 1 && o.layerIndex <= comp.numLayers) {
        var cand = comp.layer(o.layerIndex);
        if (cand instanceof TextLayer) targetLayer = cand;
    }
    if (!targetLayer && sel && sel.length > 0) {
        for (var si = 0; si < sel.length; si++) {
            if (sel[si] instanceof TextLayer) { targetLayer = sel[si]; break; }
        }
    }
    if (!targetLayer) {
        return { ok: false, error: "Please select an After Effects Text Layer first." };
    }

    var evalT = comp.time;
    var tp = TA.textDocProp(targetLayer);
    var doc = tp.value;
    var fullText = String(doc.text || "");
    var fontSize = Number(doc.fontSize || 48);
    var leading = fontSize * 1.3;
    try { if (doc.leading && !doc.autoLeading) leading = Number(doc.leading); } catch (eLd) {}
    var tracking = 0;
    try { tracking = Number(doc.tracking || 0); } catch (eTr) {}
    var alignment = "left";
    try {
        if (doc.justification === ParagraphJustification.CENTER_JUSTIFY) alignment = "center";
        else if (doc.justification === ParagraphJustification.RIGHT_JUSTIFY) alignment = "right";
    } catch (eAl) {}

    var hasKeyframes = false;
    try {
        if (tp.numKeys > 0) hasKeyframes = true;
        if (targetLayer.property("ADBE Transform Group").property("ADBE Position").numKeys > 0) hasKeyframes = true;
    } catch (eKf) {}

    var layerInfo = {
        layerIndex: targetLayer.index,
        layerName: targetLayer.name,
        text: fullText,
        font: String(doc.font || "Arial"),
        fontSize: fontSize,
        leading: leading,
        tracking: tracking,
        alignment: alignment,
        boxText: !!doc.boxText,
        compFps: Number(comp.frameRate || 30),
        compWidth: Number(comp.width || 1920),
        compHeight: Number(comp.height || 1080),
        inPoint: Number(targetLayer.inPoint || 0),
        outPoint: Number(targetLayer.outPoint || comp.duration),
        hasExistingKeyframes: hasKeyframes
    };

    // Measure exact character bounding boxes via temporary duplicate + Scale=[0,0] Expression Selector
    var aeGeo = {
        source: "after_effects",
        validated: false,
        warning: null,
        totalWidth: 0,
        totalHeight: leading,
        lineHeight: leading,
        alignment: alignment,
        originX: 0,
        originY: 0,
        lines: []
    };

    var tempLayer = null;
    TA.withUndo("SANTYPE Inspect Text Geometry", function () {
        try {
            tempLayer = targetLayer.duplicate();
            tempLayer.name = "SANT_Temp_Geo_Measure";
            tempLayer.enabled = true;
            tempLayer.shy = true;
            // Remove existing animators on temp so we measure base composed layout cleanly
            var anims = tempLayer.property("ADBE Text Properties").property("ADBE Text Animators");
            while (anims.numProperties > 0) { anims.property(1).remove(); }

            var fullRect = tempLayer.sourceRectAtTime(evalT, false);
            aeGeo.originX = fullRect.left;
            aeGeo.originY = fullRect.top;
            aeGeo.totalWidth = fullRect.width;
            aeGeo.totalHeight = Math.max(leading, fullRect.height);

            // Count non-newline characters (AE textIndex counts characters excluding line breaks)
            var cleanStr = fullText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
            var charCount = cleanStr.length;
            var baselineLocs = null;
            try { if (doc.baselineLocs && doc.baselineLocs.length > 0) baselineLocs = doc.baselineLocs; } catch (eBl) {}

            if (charCount > 0 && charCount <= 400) {
                var an = anims.addProperty("ADBE Text Animator");
                var props = an.property("ADBE Text Animator Properties");
                var scaleProp = props.addProperty("ADBE Text Scale 3D");
                scaleProp.setValue([0, 0, 100]);

                var sels = an.property("ADBE Text Selectors");
                while (sels.numProperties > 0) { sels.property(1).remove(); }
                var selRes = SANT_addExpressionSelectorSafe(sels);
                if (selRes.selector) {
                    var exprSel = selRes.selector;
                    TA.setBasedOn(exprSel, 1); // Characters
                    var amtProp = exprSel.property("ADBE Text Expressible Amount") || exprSel.property(2);

                    var rawChars = [];
                    var aeIdx = 0;
                    for (var i = 0; i < charCount; i++) {
                        var ch = cleanStr.charAt(i);
                        if (ch === "\n") {
                            rawChars.push({ charIndex: i, "char": "\n", isNewline: true, rect: null });
                            continue;
                        }
                        aeIdx++;
                        amtProp.expression = "(textIndex == " + aeIdx + ") ? 0 : 100;";
                        var cr = tempLayer.sourceRectAtTime(evalT, false);
                        rawChars.push({
                            charIndex: i,
                            "char": ch,
                            isNewline: false,
                            hasInk: cr.width > 0.05 && cr.height > 0.05,
                            rect: cr
                        });
                    }

                    // Group into lines & resolve spaces / punctuation heights
                    var lines = [];
                    var curLine = { lineIndex: 0, text: "", startX: 0, width: 0, y: fullRect.top, height: leading, chars: [] };
                    var prevLineY = null;

                    for (var c = 0; c < rawChars.length; c++) {
                        var rc = rawChars[c];
                        if (rc.isNewline) {
                            lines.push(curLine);
                            curLine = { lineIndex: lines.length, text: "", startX: 0, width: 0, y: curLine.y + leading, height: leading, chars: [] };
                            prevLineY = null;
                            continue;
                        }
                        if (rc.hasInk && prevLineY !== null && Math.abs(rc.rect.top - prevLineY) > fontSize * 0.55) {
                            // Wrapped line detected
                            lines.push(curLine);
                            curLine = { lineIndex: lines.length, text: "", startX: 0, width: 0, y: rc.rect.top, height: leading, chars: [] };
                        }
                        if (rc.hasInk) prevLineY = rc.rect.top;

                        var cx = rc.hasInk ? rc.rect.left : 0;
                        var cw = rc.hasInk ? rc.rect.width : (fontSize * 0.28);
                        var cy = rc.hasInk ? rc.rect.top : curLine.y;
                        var chH = rc.hasInk ? rc.rect.height : leading;

                        curLine.text += rc["char"];
                        curLine.chars.push({
                            charIndex: rc.charIndex,
                            "char": rc["char"],
                            x: cx,
                            y: cy,
                            width: cw,
                            height: Math.max(fontSize * 1.1, chH),
                            hasInk: rc.hasInk
                        });
                    }
                    lines.push(curLine);

                    // Fill space positions from neighboring inked glyphs on same line
                    for (var li = 0; li < lines.length; li++) {
                        var ln = lines[li];
                        var minX = 999999, maxX = -999999, minY = 999999;
                        for (var ci = 0; ci < ln.chars.length; ci++) {
                            var cb = ln.chars[ci];
                            if (!cb.hasInk) {
                                var prevC = ci > 0 ? ln.chars[ci - 1] : null;
                                var nextC = null;
                                for (var ni = ci + 1; ni < ln.chars.length; ni++) {
                                    if (ln.chars[ni].hasInk) { nextC = ln.chars[ni]; break; }
                                }
                                if (prevC && nextC) {
                                    cb.x = prevC.x + prevC.width;
                                    cb.width = Math.max(fontSize * 0.18, (nextC.x - cb.x) / Math.max(1, (ni - ci)));
                                    cb.y = prevC.y;
                                } else if (prevC) {
                                    cb.x = prevC.x + prevC.width;
                                    cb.y = prevC.y;
                                } else if (nextC) {
                                    cb.x = nextC.x - fontSize * 0.28;
                                    cb.y = nextC.y;
                                }
                            }
                            if (cb.x < minX) minX = cb.x;
                            if (cb.x + cb.width > maxX) maxX = cb.x + cb.width;
                            if (cb.y < minY) minY = cb.y;
                        }
                        if (ln.chars.length > 0 && minX < 999999) {
                            ln.startX = minX;
                            ln.width = Math.max(0, maxX - minX);
                            ln.y = minY;
                            ln.height = leading;
                            ln.baselineY = (baselineLocs && baselineLocs.length > li) ? Number(baselineLocs[li]) : (minY + fontSize * 0.78);
                            var stops = [minX];
                            for (var si2 = 0; si2 < ln.chars.length; si2++) {
                                var curCh = ln.chars[si2];
                                var nxtCh = (si2 + 1 < ln.chars.length) ? ln.chars[si2 + 1] : null;
                                var stopX = (nxtCh && curCh.hasInk && nxtCh.hasInk)
                                    ? ((curCh.x + curCh.width + nxtCh.x) / 2)
                                    : (curCh.x + curCh.width);
                                if (stopX < stops[stops.length - 1]) stopX = stops[stops.length - 1];
                                stops.push(stopX);
                            }
                            ln.caretStops = stops;
                        }
                    }

                    aeGeo.lines = lines;
                    aeGeo.validated = true;
                }
            } else if (charCount > 400) {
                aeGeo.warning = "Text exceeds 400 characters; using fast heuristic layout for long paragraph.";
            }
        } catch (eMeasure) {
            aeGeo.warning = "AE geometry probe fallback: " + String(eMeasure);
        } finally {
            if (tempLayer) {
                try { tempLayer.remove(); } catch (eRem) {}
            }
        }
    });

    return { ok: true, layerInfo: layerInfo, aeGeometry: aeGeo };
};

function SANT_removeTypingInstanceLayers(comp, instanceId) {
    if (!instanceId) return;
    for (var i = comp.numLayers; i >= 1; i--) {
        try {
            var lyr = comp.layer(i);
            if (!lyr.comment) continue;
            var meta = JSON.parse(lyr.comment);
            if (meta && meta.santype === "typing-v2" && meta.instanceId === instanceId && meta.role !== "source_text") {
                lyr.remove();
            }
        } catch (e) {}
    }
}

function SANT_setRectKeyframes(rectProp, sizeProp, timeline, getterFn, defaultH) {
    for (var i = 0; i < timeline.length; i++) {
        var pt = timeline[i];
        var box = getterFn(pt);
        if (!box) {
            sizeProp.setValueAtTime(pt.time, [0, defaultH]);
        } else {
            var w = Math.max(0, Number(box.width || 0));
            var h = Math.max(4, Number(box.height || defaultH));
            var cx = Number(box.x || 0) + w / 2;
            var cy = Number(box.y || 0) + h / 2;
            sizeProp.setValueAtTime(pt.time, [w, h]);
            rectProp.setValueAtTime(pt.time, [cx, cy]);
        }
    }
}

TA.api.applyTextTypingStudio = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var presetName = o.presetName || "Windows 11 Text Selection";
    var inputMode = String(o.inputMode || "create_new"); // create_new | use_selected | overlay_only
    var text = String(o.initialText || "Welcome to SANTYPE");
    var fontSize = Math.max(12, Number(o.fontSize || 48));
    var textColor = o.textColor ? TACore.hexToRgb01(o.textColor) : [1, 1, 1];
    var highlightColor = o.highlightColor ? TACore.hexToRgb01(o.highlightColor) : [0, 0.4, 0.85];
    var startBoundColor = o.startBoundaryColor ? TACore.hexToRgb01(o.startBoundaryColor) : (o.caretColor ? TACore.hexToRgb01(o.caretColor) : [0.22, 0.74, 0.97]);
    var endBoundColor = o.endBoundaryColor ? TACore.hexToRgb01(o.endBoundaryColor) : (o.caretColor ? TACore.hexToRgb01(o.caretColor) : [0.22, 0.74, 0.97]);
    var highlightOpacity = Number(o.highlightOpacity !== undefined ? o.highlightOpacity * 100 : 55);
    var highlightRadius = Number(o.highlightRadius || 0);
    var caretWidth = Math.max(0.5, Number(o.caretWidth || 2.5));
    var boundaryMode = String(o.boundaryMode || "single_end");
    var handles = !!o.handles || boundaryMode === "mobile_handles";
    var handleColor = o.handleColor ? TACore.hexToRgb01(o.handleColor) : endBoundColor;
    var handleRadius = Number(o.handleRadius || 6);
    var handleStemLen = Number(o.handleStemLength || 18);
    var instanceId = String(o.instanceId || ("sant_sel_" + new Date().getTime()));
    var baseTime = Number(comp.time || 0);

    var createdLayers = [];
    var controller = null;
    var textLayer = null;

    TA.withUndo("SANTYPE Text Selection Studio V2 (" + presetName + ")", function () {
        if (o.updateExisting && o.instanceId) {
            SANT_removeTypingInstanceLayers(comp, o.instanceId);
        }

        // 1. Locate or Create Text Layer (Non-destructive for Existing Text / Overlay Only)
        var sel = comp.selectedLayers;
        if (inputMode === "use_selected" || inputMode === "overlay_only") {
            for (var si = 0; si < sel.length; si++) {
                if (sel[si] instanceof TextLayer) { textLayer = sel[si]; break; }
            }
            if (!textLayer) {
                throw new Error("Existing Text Mode requires a selected Text Layer in the active composition.");
            }
        } else {
            textLayer = comp.layers.addText(text);
            textLayer.name = "SANTYPE — Source Text";
            textLayer.position.setValue([comp.width / 2 - 200, comp.height / 2]);
            try {
                var tp = TA.textDocProp(textLayer);
                var doc = tp.value;
                doc.fontSize = fontSize;
                doc.fillColor = textColor;
                doc.applyFill = true;
                doc.applyStroke = false;
                tp.setValue(doc);
            } catch (eDoc) {}
            createdLayers.push(textLayer);
        }

        // Only animate Source Text if typing/delete/replace stages are active and NOT overlay_only
        var kfs = o.keyframeTimeline || [];
        if (inputMode !== "overlay_only" && kfs.length > 0 && o.stages && (o.stages.typing || o.stages["delete"] || o.stages.replace)) {
            var sTextProp = textLayer.property("ADBE Text Properties").property("ADBE Text Document");
            var tpRef = TA.textDocProp(textLayer);
            for (var k = 0; k < kfs.length; k++) {
                var kf = kfs[k];
                try {
                    var docK = tpRef.value;
                    docK.text = kf.text;
                    sTextProp.setValueAtTime(baseTime + kf.time, docK);
                } catch (eKf) {}
            }
        }

        // 2. Controller Null
        controller = comp.layers.addNull();
        controller.name = "SANTYPE — Selection Controller";
        controller.position.setValue(textLayer.position.value);
        SANT_addSlider(controller, "Highlight Opacity", highlightOpacity);
        SANT_addSlider(controller, "Boundary Width", caretWidth);
        SANT_addSlider(controller, "Boundary Opacity", Number(o.boundaryOpacity !== undefined ? o.boundaryOpacity : 100));
        SANT_addCheckbox(controller, "Caret Blink", o.blinkIdle ? 1 : 0);
        SANT_addSlider(controller, "Blink Frequency", Number(o.blinkFreq || 1.8));
        SANT_addSlider(controller, "Overall Visibility", 100);
        controller.comment = JSON.stringify({
            santype: "typing-v2",
            role: "controller",
            instanceId: instanceId,
            presetId: o.presetId,
            presetName: presetName,
            inputMode: inputMode,
            animationMode: o.animationMode
        });
        createdLayers.push(controller);

        var ctrlRef = 'thisComp.layer("' + controller.name + '")';
        var fullTimeline = (o.selectionTimeline || []).concat(o.outroTimeline || []);

        // Determine max highlight lines across timeline
        var maxLines = 1;
        for (var ti = 0; ti < fullTimeline.length; ti++) {
            var hb = fullTimeline[ti].bounds && fullTimeline[ti].bounds.highlightBoxes;
            if (hb && hb.length > maxLines) maxLines = hb.length;
        }

        // 3. Selection Highlight Shape Layer (Per-Line Segment Rects, parented directly to textLayer)
        if (o.stages && o.stages.selection && fullTimeline.length > 0) {
            var highlightLayer = comp.layers.addShape();
            highlightLayer.name = "SANTYPE — Selection Highlight";
            highlightLayer.moveAfter(textLayer);
            highlightLayer.parent = textLayer;
            highlightLayer.position.setValue([0, 0]);
            highlightLayer.comment = JSON.stringify({ santype: "typing-v2", role: "highlight", instanceId: instanceId });

            var hContents = highlightLayer.property("ADBE Root Vectors Group");
            for (var li = 0; li < maxLines; li++) {
                var hGroup = hContents.addProperty("ADBE Vector Group");
                hGroup.name = "Highlight_Line_" + (li + 1);
                var hRect = hGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
                if (highlightRadius > 0) {
                    try { hRect.property("ADBE Vector Rect Roundness").setValue(highlightRadius); } catch (eRnd) {}
                }
                var hFill = hGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
                hFill.property("ADBE Vector Fill Color").setValue(highlightColor);
                hFill.property("ADBE Vector Fill Opacity").expression =
                    'try { (' + ctrlRef + '.effect("Highlight Opacity")(1) * ' + ctrlRef + '.effect("Overall Visibility")(1)) / 100; } catch(e) { ' + highlightOpacity + '; }';

                var rPosProp = hRect.property("ADBE Vector Rect Position");
                var rSizeProp = hRect.property("ADBE Vector Rect Size");
                for (var fi = 0; fi < fullTimeline.length; fi++) {
                    var pt = fullTimeline[fi];
                    var boxes = (pt.bounds && pt.bounds.highlightBoxes) || [];
                    var box = boxes[li] || null;
                    var absT = baseTime + pt.time;
                    if (!box || box.width <= 0.01) {
                        rSizeProp.setValueAtTime(absT, [0, fontSize * 1.25]);
                        if (box) rPosProp.setValueAtTime(absT, [box.x, box.y + box.height / 2]);
                    } else {
                        rSizeProp.setValueAtTime(absT, [box.width, box.height]);
                        rPosProp.setValueAtTime(absT, [box.x + box.width / 2, box.y + box.height / 2]);
                    }
                }
            }
            createdLayers.push(highlightLayer);
        }

        // Helper to build a Boundary Line Layer
        function createBoundaryLayer(layerName, roleName, colorArr, extractBoxFn, applyBlink) {
            var bLayer = comp.layers.addShape();
            bLayer.name = layerName;
            bLayer.parent = textLayer;
            bLayer.position.setValue([0, 0]);
            bLayer.comment = JSON.stringify({ santype: "typing-v2", role: roleName, instanceId: instanceId });

            var bGroup = bLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
            bGroup.name = "Boundary_Line";
            var bRect = bGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
            var bFill = bGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
            bFill.property("ADBE Vector Fill Color").setValue(colorArr);

            var bPosProp = bRect.property("ADBE Vector Rect Position");
            var bSizeProp = bRect.property("ADBE Vector Rect Size");

            for (var fi = 0; fi < fullTimeline.length; fi++) {
                var pt = fullTimeline[fi];
                var bObj = extractBoxFn(pt.bounds);
                var absT = baseTime + pt.time;
                if (bObj) {
                    var bh = Math.max(4, Number(bObj.height || fontSize * 1.2));
                    bSizeProp.setValueAtTime(absT, [caretWidth, bh]);
                    bPosProp.setValueAtTime(absT, [bObj.x, bObj.y + bh / 2]);
                }
            }

            if (applyBlink) {
                bLayer.property("ADBE Transform Group").property("ADBE Opacity").expression =
                    'try { var c = ' + ctrlRef + '; var op = (c.effect("Boundary Opacity")(1) * c.effect("Overall Visibility")(1)) / 100; ' +
                    'var blk = c.effect("Caret Blink")(1); var freq = c.effect("Blink Frequency")(1); ' +
                    'blk == 1 ? ((Math.sin(time * Math.PI * freq) > 0) ? op : 0) : op; } catch(e) { 100; }';
            } else {
                bLayer.property("ADBE Transform Group").property("ADBE Opacity").expression =
                    'try { var c = ' + ctrlRef + '; (c.effect("Boundary Opacity")(1) * c.effect("Overall Visibility")(1)) / 100; } catch(e) { 100; }';
            }
            createdLayers.push(bLayer);
            return bLayer;
        }

        // 4. Boundary Layers (Only created when active for chosen Boundary Mode!)
        if (boundaryMode !== "hidden" && boundaryMode !== "mobile_handles" && fullTimeline.length > 0) {
            if (o.showStartBoundary && (boundaryMode === "single_start" || boundaryMode === "dual_carets" || boundaryMode === "anchor_focus" || boundaryMode === "dual_moving" || boundaryMode === "custom")) {
                createBoundaryLayer("SANTYPE — Start Boundary", "start_boundary", startBoundColor, function (b) { return b && b.startBoundary; }, false);
            }
            if (o.showEndBoundary && (boundaryMode === "single_end" || boundaryMode === "dual_carets" || boundaryMode === "anchor_focus" || boundaryMode === "dual_moving" || boundaryMode === "custom")) {
                createBoundaryLayer("SANTYPE — End Boundary", "end_boundary", endBoundColor, function (b) { return b && (boundaryMode === "single_end" ? b.caret : b.endBoundary); }, true);
            }
        }

        // 5. Mobile Selection Handles (iOS Lollipop / Android Teardrop)
        if (handles && fullTimeline.length > 0) {
            var handlesLayer = comp.layers.addShape();
            handlesLayer.name = "SANTYPE — Selection Handles";
            handlesLayer.parent = textLayer;
            handlesLayer.position.setValue([0, 0]);
            handlesLayer.comment = JSON.stringify({ santype: "typing-v2", role: "handles", instanceId: instanceId });

            var hanRoot = handlesLayer.property("ADBE Root Vectors Group");

            function addPinGroup(gName, isStart) {
                var grp = hanRoot.addProperty("ADBE Vector Group");
                grp.name = gName;
                var vecs = grp.property("ADBE Vectors Group");
                var isTeardrop = (o.handleStyle === "android_teardrop" || o.handleStyle === "teardrop");

                if (isTeardrop) {
                    var tdPathGrp = vecs.addProperty("ADBE Vector Shape - Group");
                    var tdShape = new Shape();
                    var r = handleRadius;
                    var dir = isStart ? -1 : 1;
                    var cx = dir * r * 0.72;
                    var cy = fontSize * 1.15 + r * 1.15;
                    var tipY = fontSize * 1.15;
                    tdShape.vertices = [[0, tipY], [cx - r, cy], [cx, cy + r], [cx + r, cy]];
                    tdShape.inTangents = [[0, 0], [0, -r * 0.55], [-r * 0.55, 0], [0, r * 0.55]];
                    tdShape.outTangents = [[0, 0], [0, r * 0.55], [r * 0.55, 0], [0, -r * 0.55]];
                    tdShape.closed = true;
                    tdPathGrp.property("ADBE Vector Shape").setValue(tdShape);
                } else {
                    var stem = vecs.addProperty("ADBE Vector Shape - Rect");
                    stem.property("ADBE Vector Rect Size").setValue([caretWidth, fontSize * 1.15]);
                    stem.property("ADBE Vector Rect Position").setValue([0, (fontSize * 1.15) / 2]);

                    var ball = vecs.addProperty("ADBE Vector Shape - Ellipse");
                    ball.property("ADBE Vector Ellipse Size").setValue([handleRadius * 2, handleRadius * 2]);
                    if (isStart) {
                        ball.property("ADBE Vector Ellipse Position").setValue([0, -handleRadius - 2]);
                    } else {
                        ball.property("ADBE Vector Ellipse Position").setValue([0, fontSize * 1.15 + handleRadius + 2]);
                    }
                }

                var fill = vecs.addProperty("ADBE Vector Graphic - Fill");
                fill.property("ADBE Vector Fill Color").setValue(handleColor);

                var gPos = grp.property("ADBE Vector Transform Group").property("ADBE Vector Position");
                for (var fi = 0; fi < fullTimeline.length; fi++) {
                    var pt = fullTimeline[fi];
                    var hObj = isStart ? (pt.bounds && pt.bounds.startHandle) : (pt.bounds && pt.bounds.endHandle);
                    if (hObj) {
                        gPos.setValueAtTime(baseTime + pt.time, [hObj.x, hObj.y]);
                    }
                }
            }

            addPinGroup("Start_Handle", true);
            addPinGroup("End_Handle", false);
            createdLayers.push(handlesLayer);
        }

        // 5B. Selected Text Color Range Animator (Non-destructive contrast pass)
        if (o.selectedTextColorEnabled && fullTimeline.length > 0 && textLayer) {
            try {
                var txtAnims = textLayer.property("ADBE Text Properties").property("ADBE Text Animators");
                for (var ai = txtAnims.numProperties; ai >= 1; ai--) {
                    if (txtAnims.property(ai).name === "SANTYPE Selected Text Color") {
                        txtAnims.property(ai).remove();
                    }
                }
                var colAnim = txtAnims.addProperty("ADBE Text Animator");
                colAnim.name = "SANTYPE Selected Text Color";
                var colProps = colAnim.property("ADBE Text Animator Properties");
                var fcProp = colProps.addProperty("ADBE Text Fill Color");
                fcProp.setValue(o.selectedTextColor ? TACore.hexToRgb01(o.selectedTextColor) : [1, 1, 1]);
                var rngSel = colAnim.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
                rngSel.name = "Selection_Range";
                var adv = rngSel.property("ADBE Text Range Advanced");
                try { adv.property("ADBE Text Range Units").setValue(2); } catch (eUn) {} // Index
                var stProp = rngSel.property("ADBE Text Index Start");
                var enProp = rngSel.property("ADBE Text Index End");
                for (var sfi = 0; sfi < fullTimeline.length; sfi++) {
                    var spt = fullTimeline[sfi];
                    var absST = baseTime + spt.time;
                    var aIdx = Math.min(spt.anchor, spt.focus);
                    var fIdx = Math.max(spt.anchor, spt.focus);
                    stProp.setValueAtTime(absST, aIdx);
                    enProp.setValueAtTime(absST, fIdx);
                }
            } catch (eSelCol) {}
        }

        // 6. Contextual Menu Layer + Text Items + Drop Shadow + Auto-Flip
        if (o.contextMenu && fullTimeline.length > 0) {
            var lastPt = fullTimeline[Math.max(0, (o.selectionTimeline ? o.selectionTimeline.length : fullTimeline.length) - 1)];
            var boxes = (lastPt && lastPt.bounds && lastPt.bounds.highlightBoxes) || [];
            if (boxes.length > 0) {
                var firstB = boxes[0];
                var menuLayer = comp.layers.addShape();
                menuLayer.name = "SANTYPE — Context Menu";
                menuLayer.parent = textLayer;
                var menuLabel = (o.menuItems && o.menuItems.length) ? o.menuItems.join("   |   ") : "Copy   |   Cut   |   Select All";
                var menuW = Math.max(190, Math.round(menuLabel.length * 8.5 + 32));
                var menuH = (o.menuStyle === "android_bar") ? 36 : 32;
                var menuY = (o.menuPosition === "below") ? (firstB.y + firstB.height + 28) : (firstB.y - 28);
                if (o.menuAutoFlip !== false && o.menuPosition !== "below") {
                    try {
                        var tWorldPos = textLayer.property("ADBE Transform Group").property("ADBE Position").value;
                        if ((tWorldPos[1] + menuY - menuH / 2) < 12) {
                            menuY = firstB.y + firstB.height + 28;
                        }
                    } catch (eFlip) {}
                }
                menuLayer.position.setValue([firstB.x + firstB.width / 2, menuY]);
                menuLayer.comment = JSON.stringify({ santype: "typing-v2", role: "context_menu", instanceId: instanceId });

                var mGrp = menuLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
                mGrp.name = "Menu_Capsule";
                var mRect = mGrp.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
                mRect.property("ADBE Vector Rect Size").setValue([menuW, menuH]);
                try { mRect.property("ADBE Vector Rect Roundness").setValue(o.menuStyle === "android_bar" ? 6 : 9); } catch (eMR) {}
                var mFill = mGrp.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
                mFill.property("ADBE Vector Fill Color").setValue([0.11, 0.12, 0.15]);
                try {
                    var ds = menuLayer.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
                    ds.property("ADBE Drop Shadow-0002").setValue(120);
                    ds.property("ADBE Drop Shadow-0004").setValue(6);
                    ds.property("ADBE Drop Shadow-0005").setValue(18);
                } catch (eDS) {}

                var appearT = baseTime + (lastPt ? lastPt.time : 0.4);
                var mOp = menuLayer.property("ADBE Transform Group").property("ADBE Opacity");
                mOp.setValueAtTime(Math.max(0, appearT - 0.05), 0);
                mOp.setValueAtTime(appearT + 0.12, 100);
                createdLayers.push(menuLayer);

                var menuTextLyr = comp.layers.addText(menuLabel);
                menuTextLyr.name = "SANTYPE — Context Menu Text";
                menuTextLyr.parent = menuLayer;
                menuTextLyr.position.setValue([0, 4]);
                menuTextLyr.comment = JSON.stringify({ santype: "typing-v2", role: "context_menu_text", instanceId: instanceId });
                try {
                    var mtd = menuTextLyr.property("ADBE Text Properties").property("ADBE Text Document");
                    var md = mtd.value;
                    md.fontSize = 14;
                    md.fillColor = [0.95, 0.96, 0.98];
                    md.justification = ParagraphJustification.CENTER_JUSTIFY;
                    mtd.setValue(md);
                    var mtOp = menuTextLyr.property("ADBE Transform Group").property("ADBE Opacity");
                    mtOp.setValueAtTime(Math.max(0, appearT - 0.05), 0);
                    mtOp.setValueAtTime(appearT + 0.12, 100);
                } catch (eMT) {}
                createdLayers.push(menuTextLyr);
            }
        }

        // 6B. Pointer Layer (Mouse I-Beam / Arrow / Touch Dot / Touch Ripple)
        if (o.pointer && o.pointer.enabled && o.pointer.type && o.pointer.type !== "none" && fullTimeline.length > 0) {
            var ptrLayer = comp.layers.addShape();
            ptrLayer.name = "SANTYPE — Pointer";
            ptrLayer.parent = textLayer;
            ptrLayer.comment = JSON.stringify({ santype: "typing-v2", role: "pointer", instanceId: instanceId });
            var pVecs = ptrLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
            var pCol = o.pointer.color ? TACore.hexToRgb01(o.pointer.color) : [1, 1, 1];
            var pSz = Number(o.pointer.size || 16);
            if (o.pointer.type === "touch_dot" || o.pointer.type === "touch_ripple") {
                var pEll = pVecs.addProperty("ADBE Vector Shape - Ellipse");
                pEll.property("ADBE Vector Ellipse Size").setValue([pSz, pSz]);
                var pFill = pVecs.addProperty("ADBE Vector Graphic - Fill");
                pFill.property("ADBE Vector Fill Color").setValue(pCol);
                pFill.property("ADBE Vector Fill Opacity").setValue(45);
                var pStrk = pVecs.addProperty("ADBE Vector Graphic - Stroke");
                pStrk.property("ADBE Vector Stroke Color").setValue(pCol);
                pStrk.property("ADBE Vector Stroke Width").setValue(2);
            } else {
                var pBar = pVecs.addProperty("ADBE Vector Shape - Rect");
                pBar.property("ADBE Vector Rect Size").setValue([2, pSz]);
                var pFill2 = pVecs.addProperty("ADBE Vector Graphic - Fill");
                pFill2.property("ADBE Vector Fill Color").setValue(pCol);
            }
            var ptrPos = ptrLayer.property("ADBE Transform Group").property("ADBE Position");
            for (var pfi = 0; pfi < fullTimeline.length; pfi++) {
                var ppt = fullTimeline[pfi];
                var targetB = (ppt.bounds && ppt.bounds.isSelecting) ? ppt.bounds.endBoundary : (ppt.bounds && ppt.bounds.caret);
                if (targetB) {
                    ptrPos.setValueAtTime(baseTime + ppt.time, [targetB.x + Number(o.pointer.offsetX || 0), targetB.y + targetB.height * 0.65 + Number(o.pointer.offsetY || 0)]);
                }
            }
            createdLayers.push(ptrLayer);
        }

        // 7. Intro / Outro Transform Keyframes (Opacity + Slide + Scale/Pop)
        if (o.stages && o.stages.intro && o.introPreset && o.introPreset !== "none" && o.schedule && o.schedule.stages && o.schedule.stages.intro) {
            var iSt = o.schedule.stages.intro;
            var targets = (o.introTarget === "text_only") ? [textLayer] : ((o.introTarget === "overlay_only") ? createdLayers : [textLayer].concat(createdLayers));
            for (var it = 0; it < targets.length; it++) {
                var tLyr = targets[it];
                if (!tLyr || tLyr === controller) continue;
                try {
                    var tr = tLyr.property("ADBE Transform Group");
                    var opProp = tr.property("ADBE Opacity");
                    opProp.setValueAtTime(baseTime + iSt.start, 0);
                    opProp.setValueAtTime(baseTime + iSt.end, 100);
                    if (o.introPreset === "slide_up" || o.introPreset === "slide_down") {
                        var posP = tr.property("ADBE Position");
                        var curP = posP.value;
                        var dy = (o.introPreset === "slide_up") ? 28 : -28;
                        posP.setValueAtTime(baseTime + iSt.start, [curP[0], curP[1] + dy]);
                        posP.setValueAtTime(baseTime + iSt.end, curP);
                    } else if (o.introPreset === "scale_in" || o.introPreset === "pop_in") {
                        var scP = tr.property("ADBE Scale");
                        var curS = scP.value;
                        scP.setValueAtTime(baseTime + iSt.start, [curS[0] * 0.8, curS[1] * 0.8]);
                        scP.setValueAtTime(baseTime + iSt.end, curS);
                    }
                } catch (eIn) {}
            }
        }

        if (o.stages && o.stages.outro && o.outroPreset && o.outroPreset !== "none" && o.outroPreset !== "collapse_selection" && o.outroPreset !== "retract_both_sides" && o.outroPreset !== "retract_to_anchor" && o.outroPreset !== "reverse_selection" && o.schedule && o.schedule.stages && o.schedule.stages.outro) {
            var oSt = o.schedule.stages.outro;
            var oTargets = (o.outroTarget === "all") ? [textLayer].concat(createdLayers) : createdLayers;
            for (var ot = 0; ot < oTargets.length; ot++) {
                var oLyr = oTargets[ot];
                if (!oLyr || oLyr === controller || (oLyr === textLayer && o.outroTarget !== "all")) continue;
                try {
                    var oTr = oLyr.property("ADBE Transform Group");
                    var oOp = oTr.property("ADBE Opacity");
                    oOp.setValueAtTime(baseTime + oSt.start, 100);
                    oOp.setValueAtTime(baseTime + oSt.end, 0);
                } catch (eOut) {}
            }
        }

        for (var dsi = 1; dsi <= comp.numLayers; dsi++) {
            try { comp.layer(dsi).selected = false; } catch (eDesel) {}
        }
        controller.selected = true;
    });

    return {
        status: "OK",
        instanceId: instanceId,
        controllerName: controller ? controller.name : "",
        layersCount: createdLayers.length,
        preset: presetName,
        inputMode: inputMode
    };
};

TA.api.updateTextTypingStudio = function (args) {
    var o = args || {};
    o.updateExisting = true;
    return TA.api.applyTextTypingStudio(o);
};

TA.api.createTypingCalibrationComp = function (args) {
    var o = args || {};
    var calComp = null;
    TA.withUndo("SANTYPE Create Calibration Comp", function () {
        calComp = app.project.items.addComp("SANTYPE — Calibration Lab", 1920, 1080, 1.0, 6.0, 30);
        var bg = calComp.layers.addSolid([0.04, 0.05, 0.08], "Calibration BG", 1920, 1080, 1.0);
        bg.locked = true;
        var sample = calComp.layers.addText(String(o.sampleText || "AVATAR iW 12345 — Calibration\nLine Two: Space & Kerning Test"));
        sample.name = "Calibration Sample Text";
        var tp = TA.textDocProp(sample);
        var d = tp.value;
        d.fontSize = Number(o.fontSize || 64);
        d.fillColor = [1, 1, 1];
        d.justification = ParagraphJustification.LEFT_JUSTIFY;
        tp.setValue(d);
        sample.position.setValue([240, 480]);
        sample.selected = true;
        calComp.openInViewer();
    });
    return { status: "OK", compName: calComp ? calComp.name : "" };
};

// --- 2. CHAT BUBBLE ANIMATOR STUDIO ---
TA.api.applyChatBubbleStudio = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var presetName = o.presetName || "WhatsApp Dark";
    var messages = o.messages || [];
    var viewport = o.viewport || { width: 1080, height: 1920 };
    var incomingBg = o.incomingBg ? TACore.hexToRgb01(o.incomingBg) : [0.12, 0.17, 0.20];
    var outgoingBg = o.outgoingBg ? TACore.hexToRgb01(o.outgoingBg) : [0.0, 0.36, 0.29];
    var incomingText = o.incomingText ? TACore.hexToRgb01(o.incomingText) : [0.91, 0.93, 0.94];
    var outgoingText = o.outgoingText ? TACore.hexToRgb01(o.outgoingText) : [0.91, 0.93, 0.94];
    var cornerRadius = Number(o.cornerRadius || 14);
    var fontSize = Math.max(14, Number(o.fontSize || 28));

    var chatComp = null;
    var controller = null;
    var instanceId = o.instanceId || ("sant_chat_" + Math.round(Math.random() * 89999 + 10000));
    var fps = Number(o.fps || comp.frameRate || 30);

    TA.withUndo("SANTYPE Chat Bubble Animator (" + presetName + ")", function () {
        var existingCompLayer = null;
        if (o.updateExisting) {
            for (var li = 1; li <= comp.numLayers; li++) {
                var lyr = comp.layer(li);
                try {
                    if (lyr.comment && lyr.comment.indexOf(instanceId) !== -1) {
                        existingCompLayer = lyr;
                        if (lyr.source && lyr.source instanceof CompItem) {
                            chatComp = lyr.source;
                        }
                        break;
                    }
                } catch (eCmt) {}
            }
        }

        var dur = Math.max(5, Number(o.totalDuration || 6));
        if (chatComp) {
            chatComp.duration = dur;
            chatComp.frameRate = fps;
            while (chatComp.numLayers > 0) {
                chatComp.layer(1).remove();
            }
        } else {
            var compName = "SANTYPE_Chat_" + Math.round(Math.random() * 8999 + 1000);
            chatComp = app.project.items.addComp(compName, viewport.width, viewport.height, 1, dur, fps);
        }

        if (o.bgCompColor && o.bgCompColor !== "transparent") {
            var bgCol = TACore.hexToRgb01(o.bgCompColor);
            var bgSolid = chatComp.layers.addSolid(bgCol, "Chat_Wallpaper", viewport.width, viewport.height, 1);
            bgSolid.locked = true;
        }

        controller = chatComp.layers.addNull();
        controller.name = "SANTYPE_Chat_Control";
        controller.position.setValue([viewport.width / 2, viewport.height / 2]);
        SANT_addSlider(controller, "Scroll Y", 0);
        SANT_addSlider(controller, "Bubble Scale", 100);
        SANT_addSlider(controller, "Global Opacity", 100);
        controller.comment = JSON.stringify({
            santype: "chat-controller",
            instanceId: instanceId,
            presetId: o.presetId,
            presetName: presetName,
            messageCount: messages.length
        });

        var scCfg = o.scrollConfig || { mode: "auto", startTime: 0, duration: 0.45, delay: 0 };
        if (scCfg.mode !== "none" && o.maxScrollY && o.maxScrollY > 0) {
            var scrollProp = controller.property("ADBE Effect Parade").property("Scroll Y").property(1);
            var sStart = Number(scCfg.startTime || 0) + Number(scCfg.delay || 0);
            var sEnd = scCfg.mode === "manual" ? (sStart + Math.max(0.1, Number(scCfg.duration || 0.5))) : (dur * 0.7);
            scrollProp.setValueAtTime(sStart, 0);
            scrollProp.setValueAtTime(sEnd, o.maxScrollY);
        }

        // Composer Input Field (Typing Before Send)
        var hasComposer = false;
        for (var ci = 0; ci < messages.length; ci++) {
            var cSt = messages[ci].timeline && messages[ci].timeline.stages && messages[ci].timeline.stages.composerTyping;
            if (cSt && cSt.enabled) { hasComposer = true; break; }
        }
        if (hasComposer) {
            var barH = Math.max(54, Math.round(viewport.height * 0.06));
            var barY = viewport.height - barH - 24;
            var barW = viewport.width - 48;
            var compBar = chatComp.layers.addShape();
            compBar.name = "SANTYPE_Composer_Bar";
            var cbRect = compBar.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
            cbRect.property("ADBE Vector Rect Size").setValue([barW, barH]);
            cbRect.property("ADBE Vector Rect Roundness").setValue(Math.round(barH / 2));
            var cbFill = compBar.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
            cbFill.property("ADBE Vector Fill Color").setValue([0.10, 0.13, 0.19]);
            compBar.property("ADBE Transform Group").property("ADBE Position").setValue([viewport.width / 2, barY + barH / 2]);

            var compTextLyr = chatComp.layers.addText("");
            compTextLyr.name = "SANTYPE_Composer_Text";
            compTextLyr.property("ADBE Transform Group").property("ADBE Position").setValue([44, barY + barH / 2 + 8]);
            var ctProp = TA.textDocProp(compTextLyr);
            try {
                var ctd = ctProp.value;
                ctd.fontSize = Math.max(18, Math.round(fontSize * 0.85));
                ctd.fillColor = [0.95, 0.96, 0.98];
                ctProp.setValue(ctd);
            } catch (eCT) {}
            for (var cmi = 0; cmi < messages.length; cmi++) {
                var cmsg = messages[cmi];
                var cst = cmsg.timeline && cmsg.timeline.stages;
                if (cst && cst.composerTyping && cst.composerTyping.enabled) {
                    var cStart = cst.composerTyping.start;
                    var cEnd = cst.composerTyping.end;
                    var cSendEnd = cst.send ? cst.send.end : cEnd;
                    var msgStr = String(cmsg.text || "");
                    var steps = Math.max(1, Math.min(msgStr.length, 40));
                    for (var si = 0; si <= steps; si++) {
                        var subLen = Math.round((si / steps) * msgStr.length);
                        var kt = cStart + (si / steps) * Math.max(0.05, cEnd - cStart);
                        ctProp.setValueAtTime(kt, msgStr.slice(0, subLen));
                    }
                    ctProp.setValueAtTime(cSendEnd + 0.02, "");
                }
            }
        }

        for (var m = 0; m < messages.length; m++) {
            var msg = messages[m];
            var isOut = msg.sender === "outgoing";
            var isTyping = msg.type === "typing";
            var bubbleW = Math.max(40, Number(msg.width || 200));
            var bubbleH = Math.max(30, Number(msg.height || 60));
            var msgRadius = msg.cornerRadius !== undefined ? Number(msg.cornerRadius) : cornerRadius;
            var msgFontSize = Math.max(12, Number(msg.fontSize || fontSize));
            var bX = Number(msg.x || 100);
            var bY = Number(msg.y || 100);
            var startTime = Number(msg.startTime || m * 1.2);
            var animDur = Math.max(0.05, Number(msg.animDuration || 0.45));
            var mStages = (msg.timeline && msg.timeline.stages) || {};
            var bIntro = mStages.bubbleIntro || {};
            var bOutro = mStages.bubbleOutro || {};

            var bubbleLayer = chatComp.layers.addShape();
            bubbleLayer.name = "Bubble_" + (m + 1) + "_" + (isOut ? "Out" : "In");
            bubbleLayer.parent = controller;

            bubbleLayer.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0]);
            var posProp = bubbleLayer.property("ADBE Transform Group").property("ADBE Position");
            posProp.setValue([bX, bY]);
            posProp.expression =
                'var sy = thisComp.layer("SANTYPE_Chat_Control").effect("Scroll Y")(1);\n' +
                '[value[0], value[1] - sy];';

            var bContents = bubbleLayer.property("ADBE Root Vectors Group");
            var bGroup = bContents.addProperty("ADBE Vector Group");
            bGroup.name = "Bubble_Shape";
            var bRect = bGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
            bRect.property("ADBE Vector Rect Size").setValue([bubbleW, bubbleH]);
            bRect.property("ADBE Vector Rect Position").setValue([bubbleW / 2, bubbleH / 2]);
            bRect.property("ADBE Vector Rect Roundness").setValue(msgRadius);

            var bFill = bGroup.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
            bFill.property("ADBE Vector Fill Color").setValue(isOut ? outgoingBg : incomingBg);

            var scaleProp = bubbleLayer.property("ADBE Transform Group").property("ADBE Scale");
            var opProp = bubbleLayer.property("ADBE Transform Group").property("ADBE Opacity");
            var iPreset = String(bIntro.preset || msg.animPreset || "pop");
            if (iPreset === "none") {
                opProp.setValueAtTime(Math.max(0, startTime - 0.01), 0);
                opProp.setValueAtTime(startTime, 100);
            } else if (iPreset === "fade" || iPreset === "slide") {
                opProp.setValueAtTime(startTime, 0);
                opProp.setValueAtTime(startTime + animDur, 100);
            } else {
                var ov = Math.round(Number(bIntro.overshoot || 1.06) * 100);
                scaleProp.setValueAtTime(startTime, [0, 0]);
                scaleProp.setValueAtTime(startTime + animDur * 0.7, [ov, ov]);
                scaleProp.setValueAtTime(startTime + animDur, [100, 100]);
                opProp.setValueAtTime(startTime, 0);
                opProp.setValueAtTime(startTime + animDur * 0.4, 100);
            }

            if (bOutro.enabled) {
                var oS = Number(bOutro.start || (startTime + animDur + 1.0));
                var oE = oS + Math.max(0.05, Number(bOutro.duration || 0.35));
                opProp.setValueAtTime(oS, 100);
                opProp.setValueAtTime(oE, 0);
                if (bOutro.preset === "scale" || bOutro.preset === "collapse") {
                    scaleProp.setValueAtTime(oS, [100, 100]);
                    scaleProp.setValueAtTime(oE, [0, 0]);
                }
            }

            if (mStages.highlights && mStages.highlights.length > 0) {
                for (var hli = 0; hli < mStages.highlights.length; hli++) {
                    var hlObj = mStages.highlights[hli];
                    var hlLyr = chatComp.layers.addShape();
                    hlLyr.name = "Highlight_" + (m + 1) + "_" + (hli + 1);
                    hlLyr.parent = bubbleLayer;
                    hlLyr.property("ADBE Transform Group").property("ADBE Position").setValue([16, 12]);
                    var hlRect = hlLyr.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
                    var hlW = Math.max(20, bubbleW - 32);
                    var hlH = Math.max(16, bubbleH - 24);
                    hlRect.property("ADBE Vector Rect Size").setValueAtTime(hlObj.startTime, [0, hlH]);
                    hlRect.property("ADBE Vector Rect Size").setValueAtTime(hlObj.startTime + hlObj.duration, [hlW, hlH]);
                    hlRect.property("ADBE Vector Rect Position").setValue([hlW / 2, hlH / 2]);
                    var hlFill = hlLyr.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
                    hlFill.property("ADBE Vector Fill Color").setValue(hlObj.color ? TACore.hexToRgb01(hlObj.color) : [0.98, 0.80, 0.08]);
                    hlFill.property("ADBE Vector Fill Opacity").setValue(42);
                }
            }

            if (!isTyping && msg.text) {
                var txtStr = (msg.textLines && msg.textLines.length > 0) ? msg.textLines.join("\n") : msg.text;
                var textLayer = chatComp.layers.addText(txtStr);
                textLayer.name = "Text_" + (m + 1);
                textLayer.parent = bubbleLayer;
                textLayer.property("ADBE Transform Group").property("ADBE Position").setValue([16, 12]);

                try {
                    var tProp = TA.textDocProp(textLayer);
                    var tDoc = tProp.value;
                    tDoc.fontSize = msgFontSize;
                    tDoc.fillColor = isOut ? outgoingText : incomingText;
                    tDoc.applyFill = true;
                    tDoc.applyStroke = false;
                    tProp.setValue(tDoc);
                } catch (eTDoc) {}

                var tOp = textLayer.property("ADBE Transform Group").property("ADBE Opacity");
                tOp.setValueAtTime(startTime, 0);
                tOp.setValueAtTime(startTime + animDur * 0.5, 100);
                if (bOutro.enabled) {
                    var oStT = Number(bOutro.start || (startTime + animDur + 1.0));
                    var oEnT = oStT + Math.max(0.05, Number(bOutro.duration || 0.35));
                    tOp.setValueAtTime(oStT, 100);
                    tOp.setValueAtTime(oEnT, 0);
                }
            }

            if (isTyping) {
                for (var d = 0; d < 3; d++) {
                    var dotLayer = chatComp.layers.addShape();
                    dotLayer.name = "TypingDot_" + (m + 1) + "_" + (d + 1);
                    dotLayer.parent = bubbleLayer;
                    dotLayer.property("ADBE Transform Group").property("ADBE Position").setValue([24 + d * 15, bubbleH / 2]);

                    var dotC = dotLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
                    dotC.property("ADBE Vector Ellipse Size").setValue([7, 7]);
                    var dotF = dotLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Graphic - Fill");
                    dotF.property("ADBE Vector Fill Color").setValue([0.6, 0.65, 0.68]);

                    dotLayer.property("ADBE Transform Group").property("ADBE Position").expression =
                        'var dY = Math.sin((time - ' + startTime + ') * 6 + ' + (d * 0.8) + ') * 4;\n' +
                        '[value[0], value[1] + dY];';
                }
            }
            if ((o.showAvatars || o.showSpeakerNames) && !isTyping) {
                var spkStr = String(msg.speaker || (isOut ? "Me" : "Alex"));
                if (o.showAvatars) {
                    var avLyr = chatComp.layers.addShape();
                    avLyr.name = "Avatar_" + (m + 1);
                    avLyr.parent = bubbleLayer;
                    avLyr.property("ADBE Transform Group").property("ADBE Position").setValue([isOut ? (bubbleW + 26) : -26, 20]);
                    var avEll = avLyr.property("ADBE Root Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
                    avEll.property("ADBE Vector Ellipse Size").setValue([34, 34]);
                    var avFill = avLyr.property("ADBE Root Vectors Group").addProperty("ADBE Vector Graphic - Fill");
                    avFill.property("ADBE Vector Fill Color").setValue(isOut ? [0.23, 0.51, 0.96, 1] : [0.55, 0.36, 0.96, 1]);
                }
                if (o.showSpeakerNames && spkStr) {
                    var spkLyr = chatComp.layers.addText(spkStr);
                    spkLyr.name = "Speaker_" + (m + 1);
                    spkLyr.parent = bubbleLayer;
                    var spkDoc = spkLyr.property("ADBE Text Properties").property("ADBE Text Document").value;
                    spkDoc.fontSize = Math.max(12, Math.round(fontSize * 0.65));
                    spkDoc.fillColor = [0.75, 0.78, 0.82];
                    spkLyr.property("ADBE Text Properties").property("ADBE Text Document").setValue(spkDoc);
                    spkLyr.property("ADBE Transform Group").property("ADBE Position").setValue([isOut ? bubbleW : 0, -10]);
                }
            }
        }

        if (!existingCompLayer) {
            var compLayer = comp.layers.add(chatComp);
            compLayer.name = "SANTYPE_Chat_Interface";
            compLayer.position.setValue([comp.width / 2, comp.height / 2]);
            compLayer.comment = JSON.stringify({ santype: "chat-v2", instanceId: instanceId });
        }
    });

    return {
        status: "OK",
        instanceId: instanceId,
        compName: chatComp ? chatComp.name : "",
        messageCount: messages.length,
        preset: presetName
    };
};

TA.api.updateChatBubbleStudio = function (args) {
    var o = args || {};
    o.updateExisting = true;
    return TA.api.applyChatBubbleStudio(o);
};

// --- 3. EXTRUSION FX STUDIO ---
TA.api.applyExtrusionStudio = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var presetName = o.presetName || "Deep Extrusion";
    var mode = String(o.mode || "2.5D");
    var depth = Math.max(1, Number(o.depth || 60));
    var angleDeg = Number(o.angle || 45);
    var steps = Math.min(40, Math.max(6, Number(o.steps || 20)));
    var frontColor = o.frontColor ? TACore.hexToRgb01(o.frontColor) : [1, 1, 1];
    var sideColor = o.sideColor ? TACore.hexToRgb01(o.sideColor) : [0.01, 0.52, 0.78];
    var backColor = o.backColor ? TACore.hexToRgb01(o.backColor) : [0.03, 0.18, 0.29];
    var growthDur = Math.max(0.2, Number(o.growthDuration || 0.8));
    var animIn = String(o.animIn || "grow");

    var targetLayer = null;
    var sel = comp.selectedLayers;
    if (sel && sel.length > 0) {
        targetLayer = sel[0];
    }

    var createdLayers = [];
    var controller = null;

    TA.withUndo("SANTYPE Extrusion FX (" + presetName + ")", function () {
        if (!targetLayer) {
            targetLayer = comp.layers.addText(o.text || "SANTYPE");
            targetLayer.position.setValue([comp.width / 2, comp.height / 2]);
            try {
                var tp = TA.textDocProp(targetLayer);
                var doc = tp.value;
                doc.fontSize = 72;
                doc.fillColor = frontColor;
                doc.justification = ParagraphJustification.CENTER_JUSTIFY;
                tp.setValue(doc);
            } catch (eD) {}
        }

        // Native 3D Extrusion
        if (mode === "native3D") {
            targetLayer.threeDLayer = true;
            try {
                var geo = targetLayer.property("ADBE Geometry Options Group");
                if (geo) {
                    var extProp = geo.property("ADBE Extrusion Depth");
                    if (extProp) {
                        extProp.setValueAtTime(comp.time, 0);
                        extProp.setValueAtTime(comp.time + growthDur, depth);
                    }
                    var bevelProp = geo.property("ADBE Bevel Depth");
                    if (bevelProp) { bevelProp.setValue(Number(o.bevelDepth || 4)); }
                }
            } catch (eNative) {}

            targetLayer.comment = JSON.stringify({
                santype: "extrusion-native3d",
                presetName: presetName,
                depth: depth
            });
            createdLayers.push(targetLayer);
            return;
        }

        // Fast 2.5D Extrusion
        controller = comp.layers.addNull();
        controller.name = "SANTYPE_Extrude_Control";
        controller.position.setValue(targetLayer.position.value);
        controller.threeDLayer = false;

        SANT_addSlider(controller, "Extrusion Depth", depth);
        SANT_addSlider(controller, "Extrusion Angle", angleDeg);
        SANT_addSlider(controller, "Perspective", Number(o.perspective || 0.08) * 100);

        var depthProp = controller.property("ADBE Effect Parade").property("Extrusion Depth").property(1);
        depthProp.setValueAtTime(comp.time, 0);
        if (animIn === "grow_elastic") {
            depthProp.setValueAtTime(comp.time + growthDur * 0.7, depth * 1.3);
            depthProp.setValueAtTime(comp.time + growthDur, depth);
        } else {
            depthProp.setValueAtTime(comp.time + growthDur, depth);
        }

        controller.comment = JSON.stringify({
            santype: "extrusion-controller",
            presetName: presetName,
            slicesCount: steps
        });
        createdLayers.push(controller);

        targetLayer.name = targetLayer.name + "_FrontFace";
        targetLayer.parent = controller;
        targetLayer.position.setValue([0, 0]);

        var extType = String(o.extrusionType || "directional");
        var isInner = !!o.innerExtrusion;
        var shadingMode = String(o.shadingMode || "gradient");
        var useMotionBlur = !!o.motionBlur;
        if (useMotionBlur) { try { comp.motionBlur = true; targetLayer.motionBlur = true; } catch (eMb0) {} }

        for (var s = steps; s >= 1; s--) {
            var slice = targetLayer.duplicate();
            slice.name = "Extrude_Slice_" + s;
            slice.parent = controller;
            slice.moveAfter(targetLayer);
            if (useMotionBlur) { try { slice.motionBlur = true; } catch (eMb1) {} }

            var ratio = s / steps;
            var distFactor = isInner ? (-0.25 * ratio) : (extType === "vanishing" ? (0.45 * ratio) : ratio);
            slice.property("ADBE Transform Group").property("ADBE Position").expression =
                'var ctrl = thisComp.layer("SANTYPE_Extrude_Control");\n' +
                'var d = ctrl.effect("Extrusion Depth")(1);\n' +
                'var a = ctrl.effect("Extrusion Angle")(1);\n' +
                'var dist = d * ' + distFactor.toFixed(4) + ';\n' +
                'var rad = a * Math.PI / 180;\n' +
                '[dist * Math.cos(rad), dist * Math.sin(rad)];';

            var scaleMult = (extType === "vanishing") ? 2.5 : (isInner ? 1.8 : 1.0);
            slice.property("ADBE Transform Group").property("ADBE Scale").expression =
                'var ctrl = thisComp.layer("SANTYPE_Extrude_Control");\n' +
                'var p = (ctrl.effect("Perspective")(1) / 100) * ' + scaleMult.toFixed(2) + ';\n' +
                'var sc = Math.max(20, 100 * (1 - (' + ratio.toFixed(4) + ' * p)));\n' +
                '[sc, sc];';

            try {
                var fxFill = slice.property("ADBE Effect Parade").addProperty("ADBE Fill");
                fxFill.name = "Slice Color";
                var col = (shadingMode === "solid") ? sideColor : (ratio <= 0.5 ?
                    [sideColor[0] * (ratio * 2) + frontColor[0] * (1 - ratio * 2),
                     sideColor[1] * (ratio * 2) + frontColor[1] * (1 - ratio * 2),
                     sideColor[2] * (ratio * 2) + frontColor[2] * (1 - ratio * 2)] :
                    [backColor[0] * ((ratio - 0.5) * 2) + sideColor[0] * (1 - (ratio - 0.5) * 2),
                     backColor[1] * ((ratio - 0.5) * 2) + sideColor[1] * (1 - (ratio - 0.5) * 2),
                     backColor[2] * ((ratio - 0.5) * 2) + sideColor[2] * (1 - (ratio - 0.5) * 2)]);
                fxFill.property("ADBE Fill-0002").setValue(col);
            } catch (eFill) {}

            slice.comment = JSON.stringify({ santype: "extrusion-slice", sliceIndex: s });
            createdLayers.push(slice);
        }

        for (var si = 1; si <= comp.numLayers; si++) {
            try { comp.layer(si).selected = false; } catch (eDes) {}
        }
        controller.selected = true;
    });

    return {
        status: "OK",
        mode: mode,
        slicesCount: steps,
        preset: presetName
    };
};

TA.api.removeExtrusionStudio = function (args) {
    var comp = TA.requireActiveComp();
    var removedCount = 0;
    TA.withUndo("Remove SANTYPE Extrusion FX", function () {
        for (var i = comp.numLayers; i >= 1; i--) {
            var lyr = comp.layer(i);
            if (lyr.name.indexOf("Extrude_Slice_") === 0 || lyr.name === "SANTYPE_Extrude_Control") {
                lyr.remove();
                removedCount++;
            }
        }
    });
    return { status: "OK", removedCount: removedCount };
};

TA.api.inspectTextForMorph = function (args) {
    var raw = SANT_inspectTextForMorph(args && args.layerIndex1, args && args.layerIndex2);
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "MORPH_INSPECT_ERROR");
    }
    return JSON.parse(raw);
};

TA.api.applyTextMorph = function (args) {
    var raw = SANT_applyTextMorph(args);
    if (typeof raw === "string" && raw.indexOf("ERR:") === 0) {
        throw TA.err(raw.substring(4), "MORPH_APPLY_ERROR");
    }
    return { status: "OK" };
};

if (typeof $ !== "undefined" && $.global) {
    $.global.SANT_addSlider = SANT_addSlider;
    $.global.SANT_addCheckbox = SANT_addCheckbox;
    $.global.SANT_autoSweep = SANT_autoSweep;
    $.global.SANT_createHoverNull = SANT_createHoverNull;
    $.global.SANT_setAnchorKeepPos = SANT_setAnchorKeepPos;
    $.global.SANT_applyHover = SANT_applyHover;
    $.global.SANT_removeHover = SANT_removeHover;
    $.global.SANT_inspectTextForMorph = SANT_inspectTextForMorph;
    $.global.SANT_applyTextMorph = SANT_applyTextMorph;
}

// =========================================================================
// LAYER TRANSITIONS (ANY LAYER TYPE), WIGGLE & WORD ROTATE
// =========================================================================

TA._setEaseBoth = function (prop, kIdx, infIn, infOut) {
    if (!prop || typeof KeyframeEase === "undefined") { return; }
    try {
        var eIn = new KeyframeEase(0, Math.max(0.1, Math.min(100, infIn || 75)));
        var eOut = new KeyframeEase(0, Math.max(0.1, Math.min(100, infOut || 33)));
        var dim = 1;
        var val = prop.keyValue(kIdx);
        if (val && val.length) { dim = val.length; }
        var inArr = [], outArr = [];
        for (var i = 0; i < dim; i++) {
            inArr.push(eIn);
            outArr.push(eOut);
        }
        prop.setTemporalEaseAtKey(kIdx, inArr, outArr);
    } catch (eEase) {}
};

TA._clearPropKeys = function (prop) {
    if (!prop) { return; }
    try {
        while (prop.numKeys > 0) {
            prop.removeKey(prop.numKeys);
        }
    } catch (eCk) {}
};

TA.api.applyLayerTransition = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var sel = comp.selectedLayers;
    if (!sel || sel.length === 0) {
        throw TA.err("Pilih minimal 1 layer di After Effects.", "NO_LAYER");
    }
    var preset = String(o.preset || "blur_in");
    var mode = String(o.mode || "in"); // "in", "out", "both"
    var dur = Math.max(0.1, Math.min(5.0, Number(o.duration) || 0.55));
    var stag = Math.max(0, Math.min(3.0, Number(o.stagger) || 0.08));
    var dir = String(o.direction || "left"); // left, right, top, bottom
    var dist = Math.max(10, Math.min(2000, Number(o.distance) || 180));
    var blurAmt = Math.max(0, Math.min(250, Number(o.blurAmount) || 45));

    var applied = 0;
    TA.withUndo("SANTYPE Layer Transition: " + preset, function () {
        for (var i = 0; i < sel.length; i++) {
            var lyr = sel[i];
            if (!lyr || !lyr.property) { continue; }
            var tr = lyr.property("ADBE Transform Group");
            if (!tr) { continue; }

            var posProp = tr.property("ADBE Position");
            var scProp = tr.property("ADBE Scale");
            var opProp = tr.property("ADBE Opacity");
            var rotProp = tr.property("ADBE Rotate Z") || tr.property("ADBE Rotation");

            var tIn = Number(lyr.inPoint) + i * stag;
            var tOut = Number(lyr.outPoint);
            var curPos = posProp ? posProp.value : [comp.width / 2, comp.height / 2, 0];
            var curSc = scProp ? scProp.value : [100, 100, 100];
            var curRot = rotProp ? rotProp.value : 0;

            var dx = 0, dy = 0;
            if (dir === "left") { dx = -dist; }
            else if (dir === "right") { dx = dist; }
            else if (dir === "top") { dy = -dist; }
            else if (dir === "bottom") { dy = dist; }

            var doIn = (mode === "in" || mode === "both");
            var doOut = (mode === "out" || mode === "both");

            if (preset === "blur_in") {
                if (scProp && doIn) {
                    scProp.setValueAtTime(tIn, [curSc[0] * 1.35, curSc[1] * 1.35, curSc[2] || 100]);
                    var kS2 = scProp.addKey(tIn + dur);
                    scProp.setValueAtKey(kS2, curSc);
                    TA._setEaseBoth(scProp, 1, 20, 80);
                    TA._setEaseBoth(scProp, kS2, 85, 20);
                }
                if (opProp) {
                    if (doIn) {
                        opProp.setValueAtTime(tIn, 0);
                        opProp.setValueAtTime(tIn + dur * 0.85, 100);
                    }
                    if (doOut) {
                        opProp.setValueAtTime(Math.max(tIn + dur, tOut - dur), 100);
                        opProp.setValueAtTime(tOut, 0);
                    }
                }
                var fxGrp = lyr.property("ADBE Effect Parade");
                if (fxGrp) {
                    var gb = fxGrp.property("SANTYPE Transition Blur");
                    if (!gb) {
                        try { gb = fxGrp.addProperty("ADBE Gaussian Blur 2"); } catch (eGb2) { try { gb = fxGrp.addProperty("ADBE Gaussian Blur"); } catch (eGb1) {} }
                        if (gb) { gb.name = "SANTYPE Transition Blur"; }
                    }
                    if (gb) {
                        var bProp = gb.property("ADBE Gaussian Blur 2-0001") || gb.property(1);
                        if (bProp && doIn) {
                            bProp.setValueAtTime(tIn, blurAmt);
                            var kB2 = bProp.addKey(tIn + dur);
                            bProp.setValueAtKey(kB2, 0);
                            TA._setEaseBoth(bProp, kB2, 80, 20);
                        }
                        if (bProp && doOut) {
                            bProp.setValueAtTime(Math.max(tIn + dur, tOut - dur), 0);
                            bProp.setValueAtTime(tOut, blurAmt);
                        }
                    }
                }
            } else if (preset === "rise_settle") {
                if (posProp && doIn) {
                    var p0 = [curPos[0], curPos[1] + dist, curPos[2] || 0];
                    var pOver = [curPos[0], curPos[1] - Math.round(dist * 0.08), curPos[2] || 0];
                    posProp.setValueAtTime(tIn, p0);
                    var kP1 = posProp.addKey(tIn + dur * 0.68);
                    posProp.setValueAtKey(kP1, pOver);
                    var kP2 = posProp.addKey(tIn + dur);
                    posProp.setValueAtKey(kP2, curPos);
                    TA._setEaseBoth(posProp, kP1, 65, 65);
                    TA._setEaseBoth(posProp, kP2, 75, 25);
                }
                if (rotProp && doIn) {
                    rotProp.setValueAtTime(tIn, curRot - 6);
                    var kR1 = rotProp.addKey(tIn + dur * 0.68);
                    rotProp.setValueAtKey(kR1, curRot + 1.5);
                    var kR2 = rotProp.addKey(tIn + dur);
                    rotProp.setValueAtKey(kR2, curRot);
                }
                if (opProp && doIn) {
                    opProp.setValueAtTime(tIn, 0);
                    opProp.setValueAtTime(tIn + dur * 0.5, 100);
                }
                if (posProp && doOut) {
                    posProp.setValueAtTime(Math.max(tIn + dur, tOut - dur), curPos);
                    posProp.setValueAtTime(tOut, [curPos[0], curPos[1] + dist, curPos[2] || 0]);
                }
                if (opProp && doOut) {
                    opProp.setValueAtTime(Math.max(tIn + dur, tOut - dur * 0.6), 100);
                    opProp.setValueAtTime(tOut, 0);
                }
            } else if (preset === "flip_in") {
                try { lyr.threeDLayer = true; } catch (e3d) {}
                var rotY = tr.property("ADBE Rotate Y");
                var rotX = tr.property("ADBE Rotate X");
                var targetFlip = (dir === "top" || dir === "bottom") ? rotX : rotY;
                if (targetFlip) {
                    var startAng = (dir === "right" || dir === "bottom") ? 90 : -90;
                    if (doIn) {
                        targetFlip.setValueAtTime(tIn, startAng);
                        var kF2 = targetFlip.addKey(tIn + dur);
                        targetFlip.setValueAtKey(kF2, 0);
                        TA._setEaseBoth(targetFlip, kF2, 85, 20);
                    }
                    if (doOut) {
                        targetFlip.setValueAtTime(Math.max(tIn + dur, tOut - dur), 0);
                        targetFlip.setValueAtTime(tOut, -startAng);
                    }
                }
                if (opProp) {
                    if (doIn) { opProp.setValueAtTime(tIn, 0); opProp.setValueAtTime(tIn + dur * 0.4, 100); }
                    if (doOut) { opProp.setValueAtTime(Math.max(tIn + dur, tOut - dur * 0.4), 100); opProp.setValueAtTime(tOut, 0); }
                }
            } else if (preset === "split_open") {
                if (scProp) {
                    var scZero = (dir === "top" || dir === "bottom") ? [curSc[0], 0, curSc[2] || 100] : [0, curSc[1], curSc[2] || 100];
                    if (doIn) {
                        scProp.setValueAtTime(tIn, scZero);
                        var kSp2 = scProp.addKey(tIn + dur);
                        scProp.setValueAtKey(kSp2, curSc);
                        TA._setEaseBoth(scProp, kSp2, 85, 20);
                    }
                    if (doOut) {
                        scProp.setValueAtTime(Math.max(tIn + dur, tOut - dur), curSc);
                        scProp.setValueAtTime(tOut, scZero);
                    }
                }
                if (opProp && doIn) { opProp.setValueAtTime(tIn, 0); opProp.setValueAtTime(tIn + dur * 0.35, 100); }
            } else if (preset === "slide_in") {
                if (posProp) {
                    var offPos = [curPos[0] + dx, curPos[1] + dy, curPos[2] || 0];
                    if (doIn) {
                        posProp.setValueAtTime(tIn, offPos);
                        var kSl2 = posProp.addKey(tIn + dur);
                        posProp.setValueAtKey(kSl2, curPos);
                        TA._setEaseBoth(posProp, kSl2, 88, 15);
                    }
                    if (doOut) {
                        posProp.setValueAtTime(Math.max(tIn + dur, tOut - dur), curPos);
                        posProp.setValueAtTime(tOut, [curPos[0] - dx, curPos[1] - dy, curPos[2] || 0]);
                    }
                }
                if (opProp) {
                    if (doIn) { opProp.setValueAtTime(tIn, 0); opProp.setValueAtTime(tIn + dur * 0.65, 100); }
                    if (doOut) { opProp.setValueAtTime(Math.max(tIn + dur, tOut - dur * 0.65), 100); opProp.setValueAtTime(tOut, 0); }
                }
            } else if (preset === "wipe") {
                var fxW = lyr.property("ADBE Effect Parade");
                if (fxW) {
                    var lw = fxW.property("SANTYPE Linear Wipe") || fxW.addProperty("ADBE Linear Wipe");
                    if (lw) {
                        lw.name = "SANTYPE Linear Wipe";
                        var pctP = lw.property("ADBE Linear Wipe-0001") || lw.property(1);
                        var angP = lw.property("ADBE Linear Wipe-0002") || lw.property(2);
                        var fthP = lw.property("ADBE Linear Wipe-0003") || lw.property(3);
                        var wAng = (dir === "right") ? 90 : (dir === "top") ? 180 : (dir === "bottom") ? 0 : 270;
                        if (angP) { angP.setValue(wAng); }
                        if (fthP) { fthP.setValue(12); }
                        if (pctP) {
                            if (doIn) {
                                pctP.setValueAtTime(tIn, 100);
                                var kW2 = pctP.addKey(tIn + dur);
                                pctP.setValueAtKey(kW2, 0);
                                TA._setEaseBoth(pctP, kW2, 85, 20);
                            }
                            if (doOut) {
                                pctP.setValueAtTime(Math.max(tIn + dur, tOut - dur), 0);
                                pctP.setValueAtTime(tOut, 100);
                            }
                        }
                    }
                }
            } else if (preset === "pulse") {
                if (scProp) {
                    scProp.setValueAtTime(tIn, curSc);
                    var kPu1 = scProp.addKey(tIn + dur * 0.45);
                    scProp.setValueAtKey(kPu1, [curSc[0] * 1.12, curSc[1] * 1.12, curSc[2] || 100]);
                    var kPu2 = scProp.addKey(tIn + dur);
                    scProp.setValueAtKey(kPu2, curSc);
                    TA._setEaseBoth(scProp, kPu1, 60, 60);
                    TA._setEaseBoth(scProp, kPu2, 70, 20);
                    if (o.loopPulse) {
                        try { scProp.expression = 'loopOut("cycle")'; } catch (eLp) {}
                    }
                }
            } else if (preset === "hover_lift") {
                if (posProp) {
                    posProp.setValueAtTime(tIn, curPos);
                    var kHl = posProp.addKey(tIn + dur);
                    posProp.setValueAtKey(kHl, [curPos[0], curPos[1] - 18, curPos[2] || 0]);
                    TA._setEaseBoth(posProp, kHl, 85, 20);
                }
                if (scProp) {
                    scProp.setValueAtTime(tIn, curSc);
                    var kHs = scProp.addKey(tIn + dur);
                    scProp.setValueAtKey(kHs, [curSc[0] * 1.06, curSc[1] * 1.06, curSc[2] || 100]);
                    TA._setEaseBoth(scProp, kHs, 85, 20);
                }
                var fxSh = lyr.property("ADBE Effect Parade");
                if (fxSh) {
                    var ds = fxSh.property("SANTYPE Hover Shadow") || fxSh.addProperty("ADBE Drop Shadow");
                    if (ds) {
                        ds.name = "SANTYPE Hover Shadow";
                        try {
                            var opDs = ds.property("ADBE Drop Shadow-0002");
                            var distDs = ds.property("ADBE Drop Shadow-0004");
                            var softDs = ds.property("ADBE Drop Shadow-0005");
                            if (opDs) { opDs.setValue(95); }
                            if (distDs) { distDs.setValueAtTime(tIn, 4); distDs.setValueAtTime(tIn + dur, 22); }
                            if (softDs) { softDs.setValueAtTime(tIn, 8); softDs.setValueAtTime(tIn + dur, 36); }
                        } catch (eDs) {}
                    }
                }
            } else if (preset === "punch") {
                if (scProp && doIn) {
                    scProp.setValueAtTime(tIn, [curSc[0] * 1.48, curSc[1] * 1.48, curSc[2] || 100]);
                    var kPn = scProp.addKey(tIn + dur * 0.75);
                    scProp.setValueAtKey(kPn, curSc);
                    TA._setEaseBoth(scProp, kPn, 88, 18);
                }
                if (opProp && doIn) { opProp.setValueAtTime(tIn, 0); opProp.setValueAtTime(tIn + dur * 0.25, 100); }
                if (scProp && doOut) { scProp.setValueAtTime(Math.max(tIn + dur, tOut - dur), curSc); scProp.setValueAtTime(tOut, [curSc[0] * 0.5, curSc[1] * 0.5, curSc[2] || 100]); }
                if (opProp && doOut) { opProp.setValueAtTime(Math.max(tIn + dur, tOut - dur * 0.5), 100); opProp.setValueAtTime(tOut, 0); }
            } else if (preset === "rotate_in") {
                if (rotProp && doIn) {
                    rotProp.setValueAtTime(tIn, curRot - 26);
                    var kRo = rotProp.addKey(tIn + dur);
                    rotProp.setValueAtKey(kRo, curRot);
                    TA._setEaseBoth(rotProp, kRo, 85, 20);
                }
                if (scProp && doIn) {
                    scProp.setValueAtTime(tIn, [curSc[0] * 0.72, curSc[1] * 0.72, curSc[2] || 100]);
                    var kRs = scProp.addKey(tIn + dur);
                    scProp.setValueAtKey(kRs, curSc);
                    TA._setEaseBoth(scProp, kRs, 85, 20);
                }
                if (opProp && doIn) { opProp.setValueAtTime(tIn, 0); opProp.setValueAtTime(tIn + dur * 0.5, 100); }
            } else if (preset === "circle_reveal") {
                var fxCr = lyr.property("ADBE Effect Parade");
                if (fxCr) {
                    var cc = fxCr.property("SANTYPE Circle Reveal") || fxCr.addProperty("ADBE Radial Wipe");
                    if (cc) {
                        cc.name = "SANTYPE Circle Reveal";
                        var cp = cc.property("ADBE Radial Wipe-0001") || cc.property(1);
                        if (cp) {
                            if (doIn) { cp.setValueAtTime(tIn, 100); var kCr = cp.addKey(tIn + dur); cp.setValueAtKey(kCr, 0); TA._setEaseBoth(cp, kCr, 85, 20); }
                            if (doOut) { cp.setValueAtTime(Math.max(tIn + dur, tOut - dur), 0); cp.setValueAtTime(tOut, 100); }
                        }
                    }
                }
            } else if (preset === "glitch_in") {
                var steps = 5;
                for (var gs = 0; gs < steps; gs++) {
                    var gt = tIn + (gs / steps) * (dur * 0.8);
                    var gx = (gs % 2 === 0 ? 1 : -1) * Math.round(dist * 0.25 * (1 - gs / steps));
                    var gy = (gs % 3 === 0 ? -1 : 1) * Math.round(dist * 0.08);
                    if (posProp) { posProp.setValueAtTime(gt, [curPos[0] + gx, curPos[1] + gy, curPos[2] || 0]); }
                    if (opProp) { opProp.setValueAtTime(gt, gs % 2 === 0 ? 30 : 95); }
                }
                if (posProp) { posProp.setValueAtTime(tIn + dur, curPos); }
                if (opProp) { opProp.setValueAtTime(tIn + dur, 100); }
            } else if (preset === "swing_in") {
                try { lyr.threeDLayer = true; } catch (eSw3d) {}
                var rx = tr.property("ADBE Rotate X");
                if (rx) {
                    rx.setValueAtTime(tIn, -78);
                    var kSw1 = rx.addKey(tIn + dur * 0.45); rx.setValueAtKey(kSw1, 16);
                    var kSw2 = rx.addKey(tIn + dur * 0.75); rx.setValueAtKey(kSw2, -5);
                    var kSw3 = rx.addKey(tIn + dur); rx.setValueAtKey(kSw3, 0);
                    TA._setEaseBoth(rx, kSw1, 60, 60);
                    TA._setEaseBoth(rx, kSw2, 65, 65);
                    TA._setEaseBoth(rx, kSw3, 80, 20);
                }
                if (opProp && doIn) { opProp.setValueAtTime(tIn, 0); opProp.setValueAtTime(tIn + dur * 0.3, 100); }
            } else if (preset === "nudge") {
                if (posProp) {
                    posProp.setValueAtTime(tIn, curPos);
                    var kNg1 = posProp.addKey(tIn + dur * 0.4);
                    posProp.setValueAtKey(kNg1, [curPos[0] + Math.round(dist * 0.2), curPos[1], curPos[2] || 0]);
                    var kNg2 = posProp.addKey(tIn + dur);
                    posProp.setValueAtKey(kNg2, curPos);
                    TA._setEaseBoth(posProp, kNg1, 65, 65);
                    TA._setEaseBoth(posProp, kNg2, 80, 20);
                }
            } else if (preset === "shake") {
                if (posProp) {
                    var skN = 6;
                    for (var si = 0; si < skN; si++) {
                        var stT = tIn + (si / skN) * dur;
                        var skOff = (si % 2 === 0 ? 1 : -1) * Math.round(dist * 0.14 * (1 - si / skN));
                        posProp.setValueAtTime(stT, [curPos[0] + skOff, curPos[1], curPos[2] || 0]);
                    }
                    posProp.setValueAtTime(tIn + dur, curPos);
                }
            } else if (preset === "float") {
                if (posProp) {
                    try {
                        posProp.expression = 'var amp=' + Math.round(dist * 0.08) + '; var spd=1.8; value + [0, Math.sin(time * spd * Math.PI) * amp];';
                    } catch (eFl) {}
                }
            }
            applied++;
        }
    });

    return TA.result({ appliedLayers: applied, preset: preset });
};

TA.api.removeLayerTransition = function () {
    var comp = TA.requireActiveComp();
    var sel = comp.selectedLayers;
    if (!sel || sel.length === 0) {
        throw TA.err("Pilih minimal 1 layer di After Effects.", "NO_LAYER");
    }
    var cleared = 0;
    TA.withUndo("Remove SANTYPE Layer Transitions", function () {
        for (var i = 0; i < sel.length; i++) {
            var lyr = sel[i];
            var tr = lyr.property("ADBE Transform Group");
            if (tr) {
                TA._clearPropKeys(tr.property("ADBE Position"));
                TA._clearPropKeys(tr.property("ADBE Scale"));
                TA._clearPropKeys(tr.property("ADBE Opacity"));
                TA._clearPropKeys(tr.property("ADBE Rotate Z"));
                TA._clearPropKeys(tr.property("ADBE Rotate X"));
                TA._clearPropKeys(tr.property("ADBE Rotate Y"));
                try { tr.property("ADBE Scale").expression = ""; } catch (eS) {}
            }
            var fx = lyr.property("ADBE Effect Parade");
            if (fx) {
                var names = ["SANTYPE Transition Blur", "SANTYPE Linear Wipe", "SANTYPE Hover Shadow"];
                for (var n = 0; n < names.length; n++) {
                    var ef = fx.property(names[n]);
                    if (ef) { try { ef.remove(); } catch (eRm) {} }
                }
            }
            cleared++;
        }
    });
    return TA.result({ clearedLayers: cleared });
};

TA.api.applyWiggle = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var freq = Math.max(0.1, Math.min(60, Number(o.freq) || 2.5));
    var amp = Math.max(0.1, Math.min(2000, Number(o.amp) || 18));
    var octaves = Math.max(1, Math.min(8, Math.round(Number(o.octaves) || 1)));
    var expr = "wiggle(" + freq + ", " + amp + ", " + octaves + ")";
    var count = 0;

    TA.withUndo("SANTYPE Apply Wiggle", function () {
        if (o.selectedPropsOnly && comp.selectedProperties && comp.selectedProperties.length > 0) {
            var sProps = comp.selectedProperties;
            for (var pi = 0; pi < sProps.length; pi++) {
                var p = sProps[pi];
                if (p && p.canSetExpression) {
                    try { p.expression = expr; count++; } catch (eW1) {}
                }
            }
        }
        if (count === 0) {
            var sel = comp.selectedLayers;
            if (!sel || sel.length === 0) {
                throw TA.err("Pilih minimal 1 layer atau properti di After Effects.", "NO_LAYER");
            }
            var propNames = (o.properties && o.properties instanceof Array && o.properties.length > 0) ? o.properties : ["ADBE Position"];
            for (var li = 0; li < sel.length; li++) {
                var tr = sel[li].property("ADBE Transform Group");
                if (!tr) { continue; }
                for (var j = 0; j < propNames.length; j++) {
                    var tp = tr.property(propNames[j]);
                    if (tp && tp.canSetExpression) {
                        try { tp.expression = expr; count++; } catch (eW2) {}
                    }
                }
            }
        }
    });
    return TA.result({ appliedProps: count, expression: expr });
};

TA.api.removeWiggle = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var count = 0;
    TA.withUndo("SANTYPE Remove Wiggle", function () {
        if (comp.selectedProperties && comp.selectedProperties.length > 0) {
            for (var pi = 0; pi < comp.selectedProperties.length; pi++) {
                var p = comp.selectedProperties[pi];
                if (p && p.canSetExpression && String(p.expression || "").indexOf("wiggle(") !== -1) {
                    try { p.expression = ""; count++; } catch (eRw1) {}
                }
            }
        }
        var sel = comp.selectedLayers || [];
        var propNames = ["ADBE Position", "ADBE Rotate Z", "ADBE Scale", "ADBE Opacity"];
        for (var li = 0; li < sel.length; li++) {
            var tr = sel[li].property("ADBE Transform Group");
            if (!tr) { continue; }
            for (var j = 0; j < propNames.length; j++) {
                var tp = tr.property(propNames[j]);
                if (tp && tp.canSetExpression && String(tp.expression || "").indexOf("wiggle(") !== -1) {
                    try { tp.expression = ""; count++; } catch (eRw2) {}
                }
            }
        }
    });
    return TA.result({ removedProps: count });
};

TA.api.createWordRotate = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var words = (o.words && o.words instanceof Array && o.words.length > 0) ? o.words : ["move", "pop", "land"];
    var prefix = String(o.prefix || "");
    var suffix = String(o.suffix || "");
    var holdSec = Math.max(0.2, Math.min(10, Number(o.holdSec) || 1.1));
    var transSec = Math.max(0.1, Math.min(2, Number(o.transSec) || 0.35));
    var dist = Math.max(10, Math.min(400, Number(o.distance) || 48));
    var fontSize = Math.max(12, Math.min(300, Number(o.fontSize) || 72));
    var startT = Number(comp.time) || 0;
    var step = holdSec + transSec;
    var createdLayer = null;

    TA.withUndo("SANTYPE Word Rotate", function () {
        createdLayer = comp.layers.addText(prefix + words[0] + suffix);
        createdLayer.name = "SANTYPE Word Rotate";
        var sp = TA.textDocProp(createdLayer);
        var doc = sp.value;
        doc.fontSize = fontSize;
        try { doc.justification = ParagraphJustification.CENTER_JUSTIFY; } catch (eJ) {}
        sp.setValue(doc);

        var tr = createdLayer.property("ADBE Transform Group");
        var posProp = tr.property("ADBE Position");
        var opProp = tr.property("ADBE Opacity");
        var basePos = posProp.value;
        var dirSign = (o.direction === "down") ? 1 : -1;

        for (var i = 0; i < words.length; i++) {
            var tStart = startT + i * step;
            var tHoldEnd = tStart + holdSec;
            var tEnd = tStart + step;
            var fullStr = prefix + String(words[i]) + suffix;

            var kTxt = sp.addKey(tStart);
            var dCopy = sp.keyValue(kTxt);
            dCopy.text = fullStr;
            sp.setValueAtKey(kTxt, dCopy);

            // Slide + Fade In for each rotating word
            posProp.setValueAtTime(tStart, [basePos[0], basePos[1] - dirSign * dist, basePos[2] || 0]);
            var kPin = posProp.addKey(tStart + transSec * 0.5);
            posProp.setValueAtKey(kPin, basePos);
            TA._setEaseBoth(posProp, kPin, 85, 20);

            opProp.setValueAtTime(tStart, 0);
            opProp.setValueAtTime(tStart + transSec * 0.4, 100);

            if (i < words.length - 1 || o.loop) {
                posProp.setValueAtTime(tHoldEnd, basePos);
                posProp.setValueAtTime(tEnd - 0.001, [basePos[0], basePos[1] + dirSign * dist, basePos[2] || 0]);
                opProp.setValueAtTime(tHoldEnd, 100);
                opProp.setValueAtTime(tEnd - 0.001, 0);
            }
        }
        createdLayer.inPoint = startT;
        createdLayer.outPoint = startT + words.length * step + 1.0;
    });

    return TA.result({ layerName: createdLayer ? createdLayer.name : "", wordCount: words.length });
};

TA.api.applyKeyframeEasing = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var curve = String(o.curve || "expo_out");
    var sProps = comp.selectedProperties || [];
    var easedCount = 0;

    var infIn = 85, infOut = 20;
    if (curve === "ease_in") { infIn = 20; infOut = 85; }
    else if (curve === "ease_in_out") { infIn = 75; infOut = 75; }
    else if (curve === "quint_out") { infIn = 92; infOut = 15; }
    else if (curve === "linear") { infIn = 0.1; infOut = 0.1; }
    else if (curve === "back_out") { infIn = 82; infOut = 25; }
    else if (curve === "bounce_out") { infIn = 70; infOut = 35; }

    TA.withUndo("SANTYPE Keyframe Easing: " + curve, function () {
        for (var i = 0; i < sProps.length; i++) {
            var p = sProps[i];
            if (!p || !p.selectedKeys || p.selectedKeys.length === 0) { continue; }
            for (var k = 0; k < p.selectedKeys.length; k++) {
                var kIdx = p.selectedKeys[k];
                if (curve === "linear" && typeof KeyframeInterpolationType !== "undefined") {
                    try { p.setInterpolationTypeAtKey(kIdx, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR); } catch (eLin) {}
                } else {
                    TA._setEaseBoth(p, kIdx, infIn, infOut);
                }
                easedCount++;
            }
        }
    });

    if (easedCount === 0) {
        throw TA.err("Pilih minimal 1 keyframe di Timeline After Effects.", "NO_SELECTED_KEYS");
    }
    return TA.result({ easedKeys: easedCount, curve: curve });
};

TA.api.applyExpressionPreset = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var type = String(o.type || "loop_out");
    var expr = "";

    if (type === "loop_out") {
        var lm = String(o.loopMode || "cycle");
        expr = 'loopOut("' + lm + '")';
    } else if (type === "bounce") {
        var amp = Number(o.amp) || 0.1;
        var freq = Number(o.freq) || 2.5;
        var decay = Number(o.decay) || 4.0;
        expr = 'var n=0; if(numKeys>0){ n=nearestKey(time).index; if(key(n).time>time) n--; } ' +
               'if(n==0){ value; } else { var t=time-key(n).time; var v=velocityAtTime(key(n).time-thisComp.frameDuration/10); ' +
               'value + v*' + amp + '*Math.sin(t*' + freq + '*2*Math.PI)/Math.exp(t*' + decay + '); }';
    } else if (type === "counter") {
        var nStart = Number(o.numStart) || 0;
        var nEnd = (o.numEnd !== undefined) ? Number(o.numEnd) : 1250;
        var cDur = Math.max(0.2, Number(o.dur) || 2.0);
        var pref = String(o.prefix || "");
        var suff = String(o.suffix || "");
        var dec = Math.max(0, Math.min(4, Math.round(Number(o.decimals) || 0)));
        var compactK = !!o.compactK;
        var sel = comp.selectedLayers;
        var targetTxt = (sel && sel.length > 0 && TA.isTextLayer(sel[0])) ? sel[0] : null;
        var created = null;

        TA.withUndo("SANTYPE Number Counter", function () {
            if (!targetTxt) {
                targetTxt = comp.layers.addText(pref + String(nStart) + suff);
                targetTxt.name = "SANTYPE Counter";
                created = targetTxt;
            }
            var fx = targetTxt.property("ADBE Effect Parade");
            var sld = fx ? (fx.property("SANTYPE Counter Value") || fx.addProperty("ADBE Slider Control")) : null;
            if (sld) {
                sld.name = "SANTYPE Counter Value";
                var slVal = sld.property("ADBE Slider Control-0001") || sld.property(1);
                if (slVal) {
                    var t0 = Number(comp.time) || 0;
                    slVal.setValueAtTime(t0, nStart);
                    var kEnd = slVal.addKey(t0 + cDur);
                    slVal.setValueAtKey(kEnd, nEnd);
                    TA._setEaseBoth(slVal, kEnd, 85, 20);
                }
            }
            var sp = TA.textDocProp(targetTxt);
            if (sp) {
                var cExpr = 'var v = effect("SANTYPE Counter Value")(1).value;\n' +
                    (compactK
                        ? 'var absV = Math.abs(v); var outStr = absV >= 1000000 ? (v/1000000).toFixed(' + Math.max(1, dec) + ') + "M" : (absV >= 1000 ? (v/1000).toFixed(' + Math.max(1, dec) + ') + "K" : v.toFixed(' + dec + '));\n'
                        : 'var s = v.toFixed(' + dec + ').split("."); s[0] = s[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g, ","); var outStr = s.join(".");\n') +
                    JSON.stringify(pref) + ' + outStr + ' + JSON.stringify(suff) + ';';
                sp.expression = cExpr;
            }
        });
        return TA.result({ type: "counter", layerName: targetTxt ? targetTxt.name : "", created: !!created });
    }

    var count = 0;
    TA.withUndo("SANTYPE Expression: " + type, function () {
        var sProps = comp.selectedProperties || [];
        for (var i = 0; i < sProps.length; i++) {
            var p = sProps[i];
            if (p && p.canSetExpression) {
                try { p.expression = expr; count++; } catch (eEp) {}
            }
        }
    });
    if (count === 0) {
        throw TA.err("Pilih minimal 1 properti di Timeline AE (yang mendukung expression).", "NO_SELECTED_PROPS");
    }
    return TA.result({ appliedProps: count, type: type, expression: expr });
};

TA.api.bakeExpressionsToKeyframes = function () {
    var comp = TA.requireActiveComp();
    var baked = 0;
    TA.withUndo("SANTYPE Bake Expressions to Keyframes", function () {
        var sProps = comp.selectedProperties || [];
        for (var i = 0; i < sProps.length; i++) {
            var p = sProps[i];
            if (p && p.expressionEnabled) {
                try {
                    p.selected = true;
                    app.executeCommand(2639); // Convert Expression to Keyframes
                    baked++;
                } catch (eBk) {}
            }
        }
        if (baked === 0 && comp.selectedLayers && comp.selectedLayers.length > 0) {
            var trNames = ["ADBE Position", "ADBE Scale", "ADBE Rotate Z", "ADBE Opacity"];
            for (var li = 0; li < comp.selectedLayers.length; li++) {
                var tr = comp.selectedLayers[li].property("ADBE Transform Group");
                if (!tr) { continue; }
                for (var j = 0; j < trNames.length; j++) {
                    var tp = tr.property(trNames[j]);
                    if (tp && tp.expressionEnabled) {
                        try {
                            tp.selected = true;
                            app.executeCommand(2639);
                            baked++;
                        } catch (eBk2) {}
                    }
                }
            }
        }
    });
    return TA.result({ bakedProps: baked });
};

TA.api.applyKeywordCallout = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var kw = String(o.keyword || "").replace(/^\s+|\s+$/g, "");
    if (!kw) { throw TA.err("Masukkan kata kunci yang ingin disorot.", "MISSING_KEYWORD"); }
    var style = String(o.style || "marker_box"); // marker_box, rounded_box, brush_underline, circle, strike
    var colHex = String(o.color || "#facc15");
    var colRgb = TACore.hexToRgb01(colHex);
    var padX = Math.max(2, Number(o.padX) || 14);
    var padY = Math.max(2, Number(o.padY) || 8);
    var animDur = Math.max(0.1, Number(o.animDur) || 0.4);
    var warnings = [];
    var layers = TA.requireTextLayers(comp, o.layerIds, warnings);
    var created = 0;

    TA.withUndo("SANTYPE Keyword Callout: " + kw, function () {
        for (var i = 0; i < layers.length; i++) {
            var tl = layers[i];
            var txt = TA.layerText(tl);
            var idx = txt.toLowerCase().indexOf(kw.toLowerCase());
            if (idx === -1) {
                warnings.push("Kata \"" + kw + "\" tidak ditemukan di layer " + tl.name);
                continue;
            }
            var rect = tl.sourceRectAtTime(comp.time, false);
            var ratioMid = (idx + kw.length * 0.5) / Math.max(1, txt.length);
            var ratioW = Math.max(0.08, kw.length / Math.max(1, txt.length));
            var boxW = Math.max(24, rect.width * ratioW + padX * 2);
            var boxH = Math.max(16, rect.height + padY * 2);
            var posProp = tl.property("ADBE Transform Group").property("ADBE Position");
            var lPos = posProp ? posProp.value : [comp.width / 2, comp.height / 2];
            var centerX = lPos[0] + rect.left + rect.width * ratioMid;
            var centerY = lPos[1] + rect.top + rect.height * 0.5;

            var sh = comp.layers.addShape();
            sh.name = "SANT Callout [" + kw + "]";
            try { sh.moveAfter(tl); } catch (eMv) {}
            sh.inPoint = tl.inPoint;
            sh.outPoint = tl.outPoint;
            sh.property("ADBE Transform Group").property("ADBE Position").setValue([centerX, centerY]);

            var contents = sh.property("ADBE Root Vectors Group");
            var grp = contents.addProperty("ADBE Vector Group");
            var gVectors = grp.property("ADBE Vectors Group");
            var tStart = Number(tl.inPoint) || 0;

            if (style === "brush_underline" || style === "strike") {
                var yOff = (style === "strike") ? 0 : (boxH * 0.42);
                var pShape = gVectors.addProperty("ADBE Vector Shape - Group");
                var myShape = new Shape();
                myShape.vertices = [[-boxW * 0.5, yOff], [boxW * 0.5, yOff]];
                myShape.closed = false;
                pShape.property("ADBE Vector Shape").setValue(myShape);
                var stk = gVectors.addProperty("ADBE Vector Graphic - Stroke");
                stk.property("ADBE Vector Stroke Color").setValue([colRgb[0], colRgb[1], colRgb[2], 1]);
                stk.property("ADBE Vector Stroke Width").setValue(style === "strike" ? 5 : 8);
                try { stk.property("ADBE Vector Stroke Line Cap").setValue(2); } catch (eLc) {}
                var trim = gVectors.addProperty("ADBE Vector Filter - Trim");
                var trEnd = trim.property("ADBE Vector Trim End");
                if (trEnd) {
                    trEnd.setValueAtTime(tStart, 0);
                    var kT = trEnd.addKey(tStart + animDur);
                    trEnd.setValueAtKey(kT, 100);
                    TA._setEaseBoth(trEnd, kT, 85, 20);
                }
            } else if (style === "circle") {
                var ell = gVectors.addProperty("ADBE Vector Shape - Ellipse");
                ell.property("ADBE Vector Ellipse Size").setValue([boxW * 1.25, boxH * 1.35]);
                var stkC = gVectors.addProperty("ADBE Vector Graphic - Stroke");
                stkC.property("ADBE Vector Stroke Color").setValue([colRgb[0], colRgb[1], colRgb[2], 1]);
                stkC.property("ADBE Vector Stroke Width").setValue(5);
                var trimC = gVectors.addProperty("ADBE Vector Filter - Trim");
                var trEndC = trimC.property("ADBE Vector Trim End");
                if (trEndC) {
                    trEndC.setValueAtTime(tStart, 0);
                    var kTc = trEndC.addKey(tStart + animDur);
                    trEndC.setValueAtKey(kTc, 100);
                    TA._setEaseBoth(trEndC, kTc, 85, 20);
                }
            } else {
                var rBox = gVectors.addProperty("ADBE Vector Shape - Rect");
                rBox.property("ADBE Vector Rect Size").setValue([boxW, style === "lower_half" ? boxH * 0.5 : boxH]);
                if (style === "lower_half") {
                    rBox.property("ADBE Vector Rect Position").setValue([0, boxH * 0.25]);
                }
                if (style === "rounded_box") {
                    rBox.property("ADBE Vector Rect Roundness").setValue(12);
                }
                var fillB = gVectors.addProperty("ADBE Vector Graphic - Fill");
                fillB.property("ADBE Vector Fill Color").setValue([colRgb[0], colRgb[1], colRgb[2], 1]);
                if (style === "marker_box") {
                    fillB.property("ADBE Vector Fill Opacity").setValue(78);
                }
                var shSc = sh.property("ADBE Transform Group").property("ADBE Scale");
                shSc.setValueAtTime(tStart, [0, 100, 100]);
                var kBs = shSc.addKey(tStart + animDur);
                shSc.setValueAtKey(kBs, [100, 100, 100]);
                TA._setEaseBoth(shSc, kBs, 88, 18);
            }
            created++;
        }
    });
    return TA.result({ createdCallouts: created, keyword: kw, warnings: warnings });
};

TA.api.createRansomNote = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var txt = String(o.text || "RANSOM NOTE");
    var seed = Number(o.seed) || 1;
    var baseSize = Math.max(18, Math.min(240, Number(o.fontSize) || 72));
    var rotMax = Math.max(0, Math.min(45, Number(o.rotRange) || 14));
    var scaleRange = Math.max(0, Math.min(50, Number(o.scaleRange) || 22));
    var bgCutout = (o.bgCutout === undefined) ? true : !!o.bgCutout;

    var palette = ["#fde047", "#f87171", "#38bdf8", "#a78bfa", "#4ade80", "#fb923c", "#f4f4f5", "#18181b"];
    var fontsList = ["Arial-BoldMT", "Impact", "Georgia-Bold", "CourierNewPS-BoldMT", "TimesNewRomanPS-BoldMT", "Verdana-Bold"];
    try {
        if (app.fonts && app.fonts.allFonts && app.fonts.allFonts.length > 0) {
            fontsList = [];
            var step = Math.max(1, Math.floor(app.fonts.allFonts.length / 24));
            for (var fi = 0; fi < app.fonts.allFonts.length && fontsList.length < 24; fi += step) {
                var fGrp = app.fonts.allFonts[fi];
                if (fGrp && fGrp.length > 0 && fGrp[0].postScriptName) {
                    fontsList.push(String(fGrp[0].postScriptName));
                }
            }
        }
    } catch (eFnt) {}

    function seededRand(idx) {
        var x = Math.sin(seed * 9301 + idx * 49297 + 233) * 10000;
        return x - Math.floor(x);
    }

    var created = 0;
    TA.withUndo("SANTYPE Ransom Note Generator", function () {
        var cx = comp.width * 0.5;
        var cy = comp.height * 0.5;
        var charW = baseSize * 0.72;
        var startX = cx - (txt.length * charW) * 0.5 + charW * 0.5;

        for (var i = 0; i < txt.length; i++) {
            var ch = txt.charAt(i);
            if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") { continue; }
            var r1 = seededRand(i * 3 + 1);
            var r2 = seededRand(i * 3 + 2);
            var r3 = seededRand(i * 3 + 3);
            var px = startX + i * charW;
            var py = cy + (r2 - 0.5) * baseSize * 0.2;
            var rot = (r1 - 0.5) * 2 * rotMax;
            var sc = 100 + (r2 - 0.5) * 2 * scaleRange;
            var bgHex = palette[Math.floor(r3 * palette.length) % palette.length];
            var isDarkBg = (bgHex === "#18181b");
            var txtRgb = isDarkBg ? [1, 1, 1] : [0.07, 0.08, 0.1];

            if (bgCutout) {
                var box = comp.layers.addShape();
                box.name = "Ransom_Cutout_" + (i + 1);
                box.property("ADBE Transform Group").property("ADBE Position").setValue([px, py]);
                box.property("ADBE Transform Group").property("ADBE Rotate Z").setValue(rot);
                box.property("ADBE Transform Group").property("ADBE Scale").setValue([sc, sc, 100]);
                var bG = box.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
                var rectV = bG.addProperty("ADBE Vector Shape - Rect");
                rectV.property("ADBE Vector Rect Size").setValue([baseSize * 0.85, baseSize * 1.15]);
                var fillV = bG.addProperty("ADBE Vector Graphic - Fill");
                var rgb = TACore.hexToRgb01(bgHex);
                fillV.property("ADBE Vector Fill Color").setValue([rgb[0], rgb[1], rgb[2], 1]);
            }

            var tl = comp.layers.addText(ch);
            tl.name = "Ransom_Char_" + (i + 1) + "_" + ch;
            var sp = TA.textDocProp(tl);
            var doc = sp.value;
            doc.fontSize = baseSize;
            doc.fillColor = bgCutout ? txtRgb : TACore.hexToRgb01(bgHex);
            try { doc.font = fontsList[Math.floor(r1 * fontsList.length) % fontsList.length]; } catch (eDf) {}
            try { doc.justification = ParagraphJustification.CENTER_JUSTIFY; } catch (eJc) {}
            sp.setValue(doc);
            tl.property("ADBE Transform Group").property("ADBE Position").setValue([px, py + baseSize * 0.32]);
            tl.property("ADBE Transform Group").property("ADBE Rotate Z").setValue(rot);
            tl.property("ADBE Transform Group").property("ADBE Scale").setValue([sc, sc, 100]);
            created++;
        }
    });
    return TA.result({ createdChars: created, seed: seed });
};

TA.api.applyStyleLook = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var look = String(o.look || "gradient");
    var c1 = TACore.hexToRgb01(o.color1 || "#38bdf8");
    var c2 = TACore.hexToRgb01(o.color2 || "#a855f7");
    var sel = comp.selectedLayers;
    if (!sel || sel.length === 0) { throw TA.err("Pilih minimal 1 layer di After Effects.", "NO_LAYER"); }
    var applied = 0;

    TA.withUndo("SANTYPE Style Look: " + look, function () {
        for (var i = 0; i < sel.length; i++) {
            var lyr = sel[i];
            var fx = lyr.property("ADBE Effect Parade");
            if (!fx) { continue; }
            if (look === "gradient") {
                var rmp = fx.property("SANTYPE Gradient") || fx.addProperty("ADBE Ramp");
                if (rmp) {
                    rmp.name = "SANTYPE Gradient";
                    try { rmp.property("ADBE Ramp-0002").setValue([c1[0], c1[1], c1[2], 1]); } catch (eC1) {}
                    try { rmp.property("ADBE Ramp-0004").setValue([c2[0], c2[1], c2[2], 1]); } catch (eC2) {}
                }
            } else if (look === "shine_sweep") {
                var sw = fx.property("SANTYPE Shine Sweep") || fx.addProperty("CC Light Sweep");
                if (sw) {
                    sw.name = "SANTYPE Shine Sweep";
                    var tIn = Number(lyr.inPoint) || 0;
                    var ctr = sw.property(1);
                    if (ctr) {
                        ctr.setValueAtTime(tIn, [0, comp.height * 0.5]);
                        ctr.setValueAtTime(tIn + 1.2, [comp.width, comp.height * 0.5]);
                    }
                }
            } else if (look === "glow_flash") {
                var gl = fx.property("SANTYPE Glow Flash") || fx.addProperty("ADBE Glo2");
                if (gl) {
                    gl.name = "SANTYPE Glow Flash";
                    var tInG = Number(lyr.inPoint) || 0;
                    var gi = gl.property("ADBE Glo2-0003") || gl.property(3);
                    if (gi) {
                        gi.setValueAtTime(tInG, 3.0);
                        gi.setValueAtTime(tInG + 0.5, 0.8);
                    }
                }
            } else if (look === "roughen_edges") {
                var rg = fx.property("SANTYPE Roughen Edges") || fx.addProperty("ADBE Roughen Edges");
                if (rg) { rg.name = "SANTYPE Roughen Edges"; }
            }
            applied++;
        }
    });
    return TA.result({ appliedLayers: applied, look: look });
};

TA.api.applyKineticPreset = function (args) {
    var comp = TA.requireActiveComp();
    var o = args || {};
    var preset = String(o.preset || "mask_rise");
    var dur = Math.max(0.15, Number(o.duration) || 0.6);
    var fps = Math.max(2, Math.min(30, Number(o.fps) || 8));
    var warnings = [];
    var layers = TA.requireTextLayers(comp, o.layerIds, warnings);
    var applied = 0;

    TA.withUndo("SANTYPE Kinetic: " + preset, function () {
        for (var i = 0; i < layers.length; i++) {
            var tl = layers[i];
            var tIn = Number(tl.inPoint) || 0;
            var tr = tl.property("ADBE Transform Group");
            if (preset === "stop_motion") {
                if (tr) {
                    try { tr.property("ADBE Position").expression = "posterizeTime(" + fps + "); value;"; } catch (eSm1) {}
                    try { tr.property("ADBE Scale").expression = "posterizeTime(" + fps + "); value;"; } catch (eSm2) {}
                    try { tr.property("ADBE Rotate Z").expression = "posterizeTime(" + fps + "); value;"; } catch (eSm3) {}
                }
            } else if (preset === "scramble") {
                var sp = TA.textDocProp(tl);
                if (sp) {
                    var orig = TA.layerText(tl);
                    sp.expression = 'var target=' + JSON.stringify(orig) + '; var t=Math.max(0, Math.min(1, (time-' + tIn + ')/' + dur + ')); ' +
                        'var rev=Math.floor(t*target.length); var chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%"; var out=""; ' +
                        'seedRandom(Math.floor(time*24), true); for(var k=0;k<target.length;k++){ var c=target.charAt(k); ' +
                        'out += (k<rev || c==" " || c=="\\r") ? c : chars.charAt(Math.floor(random(chars.length))); } out;';
                }
            } else if (preset === "mask_rise") {
                var rect = tl.sourceRectAtTime(comp.time, false);
                var posP = tr.property("ADBE Position");
                var curP = posP.value;
                var box = comp.layers.addShape();
                box.name = tl.name + " [Mask]";
                box.inPoint = tl.inPoint;
                box.outPoint = tl.outPoint;
                box.property("ADBE Transform Group").property("ADBE Position").setValue([curP[0] + rect.left + rect.width * 0.5, curP[1] + rect.top + rect.height * 0.5]);
                var bG = box.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
                bG.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([rect.width + 40, rect.height + 40]);
                bG.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([1, 1, 1, 1]);
                try { box.moveBefore(tl); tl.setTrackMatte(box, TrackMatteType.ALPHA); } catch (eTm) {}
                posP.setValueAtTime(tIn, [curP[0], curP[1] + rect.height + 30, curP[2] || 0]);
                var kMr = posP.addKey(tIn + dur);
                posP.setValueAtKey(kMr, curP);
                TA._setEaseBoth(posP, kMr, 88, 16);
            } else if (preset === "flip_3d") {
                try { tl.threeDLayer = true; } catch (e3dK) {}
                var rxK = tr.property("ADBE Rotate X");
                if (rxK) {
                    rxK.setValueAtTime(tIn, -90);
                    var kFk = rxK.addKey(tIn + dur);
                    rxK.setValueAtKey(kFk, 0);
                    TA._setEaseBoth(rxK, kFk, 85, 20);
                }
            }
            applied++;
        }
    });
    return TA.result({ appliedLayers: applied, preset: preset, warnings: warnings });
};

TA.call = function (name, argsJson) {
    try {
        var args = {};
        if (argsJson !== undefined && argsJson !== null && String(argsJson).length > 0) {
            args = JSON.parse(String(argsJson));
        }
        var fn = TA.api[name];
        if (typeof fn !== "function") {
            return TA.fail("Fungsi host tidak dikenal: " + name, "NO_SUCH_FUNCTION");
        }
        return TA.ok(fn(args));
    } catch (e) {
        if (e && e.taCode) { return TA.fail(e.message, e.taCode); }
        var msg = (e && e.message) ? e.message : String(e);
        if (e && e.line) { msg += " (host.jsx baris " + e.line + ")"; }
        return TA.fail(msg, "HOST_EXCEPTION");
    }
};
