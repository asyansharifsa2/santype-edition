---
name: extendscript-ae-specialist
description: Deep expertise in Adobe ExtendScript (strict ES3 engine) and After Effects Object Model. Use when writing, refactoring, or reviewing ExtendScript host scripts in host/host.jsx, text animator matchNames, expression selectors, property streams, or AE undo groups.
---

# ExtendScript & After Effects Specialist Skill

This skill governs all ExtendScript programming, After Effects Object Model manipulation, Text Animator architectures, and Expression Selector construction in SANTYPE.

---

## 1. Strict ES3 Compliance Rules

Adobe After Effects executes `host/host.jsx` in the **ExtendScript ES3 virtual machine** (vintage JavaScript 1.5 / ECMAScript 3). Any ES5+ or ES6+ syntax will immediately crash the script engine with a silent failure or syntax alert.

### Forbidden Syntax (Zero Tolerance):
1. **NO `let` or `const`**: Use `var` only.
2. **NO Arrow Functions**: Use `function () {}` explicitly.
3. **NO Template Literals**: Use string concatenation `"" + val`.
4. **NO Default Parameter Values**: Check inside body: `param = param || defaultValue;`.
5. **NO Destructuring**: `var a = obj.a, b = obj.b;`.
6. **NO Modern Array Methods**: Do NOT call `.forEach()`, `.map()`, `.filter()`, `.find()`, `.reduce()`. Use standard `for (var i = 0; i < len; i++)` loops.
7. **NO Object Utility Methods**: Do NOT call `Object.keys()`, `Object.assign()`, `Object.values()`. Use `for (var k in obj)` with `hasOwnProperty`.
8. **NO Unquoted Reserved Identifiers**: Never access properties using reserved keywords as dot identifiers:
   - ❌ `rule.default` -> ✅ `rule["default"]`
   - ❌ `obj.catch` -> ✅ `obj["catch"]`
   - ❌ `item.delete` -> ✅ `item["delete"]`
   - ❌ `prop.in` -> ✅ `prop["in"]`

Audit automated check: `node scripts/audit_es3_reserved.js`. Must always report 0 violations.

---

## 2. Verified After Effects MatchNames

All property access in text animators and expression selectors MUST use verified `matchName` strings (audited against `BEE.dll` and `SANT_dumpProps`):

| Conceptual Property | Exact matchName | Notes |
|---|---|---|
| Text Properties Group | `ADBE Text Properties` | Root property group on TextLayer |
| Text Document | `ADBE Text Document` | Value contains font, text, fontSize, justification |
| More Options | `ADBE Text More Options` | Layer-level alignment & render order |
| Anchor Point Grouping | `ADBE Text Anchor Point Option` | 1=Character, 2=Word, 3=Line, 4=All |
| Grouping Alignment | `ADBE Text Anchor Point Align` | 2D vector `[X%, Y%]`; fallback `ADBE Text Grouping Alignment` |
| Text Animators Group | `ADBE Text Animators` | Collection of animators on layer |
| Text Animator Item | `ADBE Text Animator` | An individual animator group |
| Text Selectors Group | `ADBE Text Selectors` | Holds range, wiggly, or expression selectors |
| Range Selector (Default) | `ADBE Text Selector` | Always remove when adding expression selector |
| Expression Selector | `ADBE Text Expressible Selector` | Fallback `ADBE Text Expressions Selector` |
| Selector Based On | `ADBE Text Range Type2` | Fallback `ADBE Text Expressible Type` (1=Chars, 2=Chars No Space, 3=Words, 4=Lines) |
| Selector Amount | `ADBE Text Expressible Amount` | 3D stream: value is `[amountX, amountY, amountZ]` |
| Animator Properties | `ADBE Text Animator Properties` | Property stream container |
| Position 3D | `ADBE Text Position 3D` | 3D position offset `[x, y, z]` |
| Scale 3D | `ADBE Text Scale 3D` | 3D scale percentage `[x%, y%, z%]` |
| Rotation | `ADBE Text Rotation` | 1D rotation in degrees |
| Skew | `ADBE Text Skew` | 1D skew angle in degrees |
| Skew Axis | `ADBE Text Skew Axis` | 1D skew axis angle in degrees |
| Opacity | `ADBE Text Opacity` | 1D percentage `[0..100]` |
| Blur | `ADBE Text Blur` | 2D vector `[blurX, blurY]` |
| Stroke Width | `ADBE Text Stroke Width` | Requires stroke color property enabled |

---

## 3. Text Animator & Expression Selector Construction Protocol

When creating text animators via ExtendScript:

1. **Purge Default Range Selector**: Adding a new animator automatically instantiates a default Range Selector with 100% influence. You MUST delete this default selector:
   ```javascript
   var selGroup = animator.property("ADBE Text Selectors");
   while (selGroup.numProperties > 0) {
       selGroup.property(1).remove();
   }
   ```

2. **Add Expression Selector Cleanly**:
   ```javascript
   var exprSel = selGroup.addProperty("ADBE Text Expressible Selector");
   // Set Based On to Characters (1)
   var basedOnProp = exprSel.property("ADBE Text Range Type2") || exprSel.property("ADBE Text Expressible Type");
   if (basedOnProp) { basedOnProp.setValue(1); }
   ```

3. **Coordinate Space Parity**:
   The Null controller position must always be evaluated in text layer local coordinate space:
   ```javascript
   // Inside generated After Effects expression:
   var ctrl = thisComp.layer("SANT Hover 1");
   var pNull = fromComp(ctrl.toComp(ctrl.anchorPoint));
   ```
   This guarantees that parented, rotated, or 3D-oriented text layers evaluate proximity accurately.

4. **Zero Circular Dependencies**:
   NEVER call `sourceRectAtTime()` inside an expression on a text animator. Always pre-bake coordinates in CEP via `bakeCharacterCenters` and write them as constant literal arrays into the expression string.

---

## 4. Atomic Undo Group Pattern

Every ExtendScript entry point called by the panel must wrap its entire operation in a named undo group:

```javascript
app.beginUndoGroup("SANTYPE: " + operationName);
try {
    // ... all property modifications ...
    app.endUndoGroup();
    return JSON.stringify({ ok: true, data: result });
} catch (e) {
    app.endUndoGroup();
    return JSON.stringify({ ok: false, error: e.toString() + " (line " + e.line + ")" });
}
```
