# Adobe After Effects ExtendScript Technical Reference

**Authority Sources:**
- Adobe ExtendScript Reference: https://extendscript.docsforadobe.dev/
- Adobe After Effects Scripting Guide: https://ae-scripting.docsforadobe.dev/
- Verified binary inspection (`BEE.dll` / `AfterFXLib.dll`) for Text MatchNames

---

## 1. ExtendScript ECMAScript 3 (ES3) Invariants

After Effects ExtendScript runs in an **ECMAScript 3** environment (JavaScript 1.5, 1999).
Strict rules must be adhered to in all `.jsx` and `host/` files:

### 1.1 Strictly Forbidden Syntaxes in ExtendScript
- **NO `let` or `const`**: Use `var` only.
- **NO Arrow Functions**: Use `function () {}` only.
- **NO Template Literals**: Use string concatenation `"" + ""` only.
- **NO Destructuring**: Do not use `const { a, b } = obj;`.
- **NO Default Parameter Values**: Check `arg = (arg !== undefined) ? arg : def;`.
- **NO Rest/Spread Operators**: Do not use `...args`.
- **NO `Array.prototype.forEach`, `map`, `filter`, `includes`, `find`**: Use standard `for (var i = 0; i < len; i++)` loops.
- **NO `Object.assign`, `Object.keys`, `Object.values`**: Use manual property enumeration.
- **NO Native `JSON`**: Always include `json2.js`.

### 1.2 Reserved Word Traps in ES3
In ES3, reserved keywords cannot be used as unquoted property names or variable names:
```javascript
// ILLEGAL in ES3 (Throws Syntax Error / Crashes host):
var x = obj.default;
var y = obj.catch;
var z = obj.delete;
function test(case) {}

// REQUIRED in ES3:
var x = obj["default"];
var y = obj["catch"];
var z = obj["delete"];
```

**Full Reserved List checked by `scripts/audit_es3_reserved.js`:**
`abstract`, `boolean`, `byte`, `case`, `catch`, `char`, `class`, `const`, `debugger`, `default`, `delete`, `do`, `double`, `enum`, `export`, `extends`, `final`, `finally`, `float`, `goto`, `implements`, `import`, `in`, `instanceof`, `int`, `interface`, `long`, `native`, `package`, `private`, `protected`, `public`, `short`, `static`, `super`, `synchronized`, `throws`, `transient`, `volatile`.

---

## 2. Text Layer & Text Animator Architecture

### 2.1 Verified MatchNames in Adobe After Effects (2022–2026)

| Functional Item | Verified MatchName | Legacy / Fallback MatchName | Notes |
| :--- | :--- | :--- | :--- |
| Text Properties | `ADBE Text Properties` | - | Root text property group |
| Text Document | `ADBE Text Document` | - | Contains text, font, size, fill, stroke |
| More Options | `ADBE Text More Options` | - | Layer-level alignment & grouping |
| Anchor Point Grouping | `ADBE Text Anchor Point Option` | - | 1=Character, 2=Word, 3=Line, 4=All |
| Grouping Alignment | `ADBE Text Anchor Point Align` | `ADBE Text Grouping Alignment` | 2D vector [X%, Y%] |
| Text Animators Container | `ADBE Text Animators` | - | Collection of animators |
| Text Animator Item | `ADBE Text Animator` | - | Individual animator |
| Selectors Container | `ADBE Text Selectors` | - | Collection of selectors within animator |
| Range Selector | `ADBE Text Selector` | - | Standard range selector (added by default!) |
| Expression Selector | `ADBE Text Expressible Selector` | `ADBE Text Expressions Selector` | Selector driven by expression code |
| Selector Based On | `ADBE Text Range Type2` | `ADBE Text Expressible Type` | 1=Chars, 2=Chars Excl Space, 3=Words, 4=Lines |
| Selector Amount | `ADBE Text Expressible Amount` | - | 3D vector [-100..100, -100..100, -100..100] |
| Animator Properties | `ADBE Text Animator Properties` | - | Contains Position, Scale, Rotation, etc. |

### 2.2 Critical Animator Traps
1. **Range Selector 1 Default**: When adding a new animator with `animators.addProperty("ADBE Text Animator")`, AE automatically inserts a default Range Selector 1 (`ADBE Text Selector`) with 100% influence. If an Expression Selector is added without deleting Range Selector 1, the effect is applied fully to all characters regardless of expression output!
   **Rule:** Always locate and delete `ADBE Text Selector` before adding `ADBE Text Expressible Selector`.
2. **Amount is 3D Vector**: `ADBE Text Expressible Amount` is a 3-element vector `[x, y, z]`. Even when controlling 1D properties like Opacity or Rotation, the Expression Selector's Amount expression must return an array `[val, val, val]` or single scalar that AE coerces.
3. **Property vs Selector Output**: An animator property expression determines the maximum delta (e.g. Scale = 150%, Rotation = 25°). The Expression Selector calculates the percentage (0% to 100%) applied to each character `textIndex`.

---

## 3. Atomic Undo Groups

Every user-triggered operation from CEP must be wrapped inside a named Undo Group:
```javascript
app.beginUndoGroup("SANTYPE: " + operationName);
try {
    // Perform all comp/layer mutations here
} catch (err) {
    // Handle error, log details
} finally {
    app.endUndoGroup();
}
```
If an error occurs midway, ensure `app.endUndoGroup()` is still called to prevent corrupting After Effects' undo stack.
