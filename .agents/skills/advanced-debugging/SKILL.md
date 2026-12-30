---
name: advanced-debugging
description: Diagnosing and resolving complex bugs across CEF Chromium panel, ExtendScript host, IPC bridge, and After Effects expressions. Use when troubleshooting panel crashes, silent ExtendScript failures, matchName errors, bridge timeouts, or canvas dropouts.
---

# Advanced Debugging Skill (SANTYPE EDITION)

This skill provides systematic diagnosis protocols for resolving defects across the multi-runtime SANTYPE architecture (CEF browser, Node.js process, ExtendScript VM, and After Effects expression engine).

---

## 1. Remote Chrome DevTools Inspection (Port 8088)

When troubleshooting CEP frontend UI, events, or Node integrations:

1. **Verify `.debug` File**:
   Ensure `.debug` exists at extension root (`%APPDATA%\Adobe\CEP\extensions\TextAnimator\.debug`):
   ```xml
   <ExtensionList>
     <Extension Id="com.syan.textanimator.panel">
       <HostList>
         <Host Name="AEFT" Port="8088" />
         <Host Name="PPRO" Port="8089" />
       </HostList>
     </Extension>
   </ExtensionList>
   ```

2. **Verify PlayerDebugMode in Windows Registry**:
   Set `HKCU\Software\Adobe\CSXS.[7-12]\PlayerDebugMode = "1"`. Run `Enable-Debug-Mode.bat` if unsigned panels fail to load.

3. **Attach DevTools**:
   Open Google Chrome or Microsoft Edge and navigate to:
   `http://localhost:8088`
   Click the `Text Animator` extension link to inspect live DOM, Console, Network, and Memory heaps.

---

## 2. ExtendScript Host Debugging & Property Dumps

ExtendScript silent failures are the #1 source of Adobe CEP defects. Follow this protocol:

### A. Recursive Property Stream Dump
When an animator property or matchName fails to bind, NEVER guess the name. Execute `SANT_dumpProps` in `host/host.jsx`:
```javascript
function SANT_dumpProps(group, depth) {
    depth = depth || 0;
    var indent = "";
    for (var d = 0; d < depth; d++) indent += "  ";
    for (var i = 1; i <= group.numProperties; i++) {
        var p = group.property(i);
        $.writeln(indent + "[" + i + "] " + p.name + " (" + p.matchName + ") [type=" + p.propertyType + "]");
        if (p.propertyType === PropertyType.NAMED_GROUP || p.propertyType === PropertyType.INDEXED_GROUP) {
            SANT_dumpProps(p, depth + 1);
        }
    }
}
```

### B. Catching ExtendScript Syntax & Runtime Traps
ExtendScript errors do not produce standard V8 stack traces. Use this wrapper:
```javascript
try {
    // operation
} catch (e) {
    var errInfo = e.toString() + "\nFile: " + (e.fileName || "unknown") + "\nLine: " + e.line;
    $.writeln("[SANT ERROR] " + errInfo);
    return JSON.stringify({ ok: false, error: errInfo });
}
```

---

## 3. CEF Log Inspection

If the panel fails to render or opens as a blank grey window, check the CEP HTML engine logs:
- Path: `C:\Users\<USER>\AppData\Local\Temp\`
- Files:
  - `CEPHtmlEngine11-AEFT-*-com.syan.textanimator.panel.log` (Main process)
  - `CEPHtmlEngine11-AEFT-*-com.syan.textanimator.panel-renderer.log` (Renderer process)

To increase verbosity, set `HKCU\Software\Adobe\CSXS.11\LogLevel = 6` (DWORD).

---

## 4. Bridge Communication Deadlock Diagnosis

If `bridge.call()` hangs indefinitely:
1. **ExtendScript Modal Alert**: Verify After Effects is not halted on a native modal dialog (e.g., missing font, color profile prompt). ExtendScript evaluation is blocked while modal dialogs are open.
2. **Infinite Loop in ExtendScript**: Inspect whether a loop lacks exit conditions or is iterating over an unexpectedly empty collection.
3. **Circular JSON in Result**: Ensure data returned from host does not contain cyclical layer or property references. Always serialize sanitized scalar data.
