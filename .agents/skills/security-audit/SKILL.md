---
name: security-audit
description: Security auditing protocol and hardening guidelines for Adobe CEP extensions with Node.js integration. Use when reviewing subprocess executions, evalScript injection risks, path traversal vulnerabilities, or file system access in SANTYPE.
---

# Security Audit Skill (SANTYPE EDITION)

This skill governs the security posture, vulnerability prevention protocols, and threat auditing for the SANTYPE extension running under Adobe CEPHtmlEngine with mixed-context Node.js privileges.

---

## 1. Threat Model & Risk Vectors

Because SANTYPE runs with `<Parameter>--enable-nodejs</Parameter>` in `CSXS/manifest.xml`, the panel JavaScript runtime has access to Node's `child_process`, `fs`, `path`, and native OS APIs. This requires strict security boundaries:

```
[Untrusted Input / File Data] 
       |
       v
+-------------------------------+
| Sanitization & Validation Gate| <--- Must enforce strict allowlist & parameter escaping
+-------------------------------+
       |
       +-------------> ExtendScript evalScript (IPC)
       |
       +-------------> child_process spawn (Binaries)
       |
       +-------------> fs read/write (Temp WAV, SRT)
```

---

## 2. Mandatory Security Rules

### A. Subprocess Invocation (`child_process`)
1. **Never use `child_process.exec()` with raw concatenated strings**:
   - ❌ `exec("ffmpeg -i " + userInputPath + " output.wav")`
   - ✅ Always use `child_process.spawn()` or `execFile()` with an explicit arguments array:
     ```javascript
     const proc = spawn(ffmpegPath, [
         "-y",
         "-i", sanitizedInputPath,
         "-vn",
         "-ac", "1",
         "-ar", "16000",
         outputPath
     ], { windowsHide: true });
     ```
2. **Binary Path Verification**:
   - Ensure external binaries (`ffmpeg.exe`, `whisper-cli.exe`) are loaded strictly from the extension's verified `bin/` directory (`path.join(__dirname, "../bin/...")`).
   - Never resolve binaries from arbitrary user directories or system PATH without verification.

### B. ExtendScript `evalScript` Injection Prevention
1. **Zero Raw String Concatenation**:
   - Never construct ExtendScript commands using unescaped string interpolation:
     - ❌ `csInterface.evalScript('alert("' + userText + '")')`
     - ✅ Always serialize payloads via `JSON.stringify()`:
       ```javascript
       const payload = JSON.stringify({ text: userText, radius: radiusVal });
       bridge.call("myExtendScriptFunction", payload);
       ```
2. **ExtendScript JSON Parsing**:
   - Inside ExtendScript, deserialize with `JSON.parse(payloadString)` before accessing properties.

### C. Path Traversal & File System Safety
1. **Path Normalization**:
   - Always resolve paths with `path.resolve()` or `path.normalize()` before writing files.
   - Reject paths containing `..` sequences that attempt to write outside designated temp or project directories.
2. **Safe Temporary File Cleanup**:
   - Audio extraction files (`.wav`) generated in `%TEMP%` must be deleted immediately after transcription completes or upon error.

---

## 3. Automated Security Audit Procedure

Run the security check checklist before certifying releases:
1. Scan for raw `child_process.exec` calls.
2. Scan for unquoted shell arguments in `.bat` or `.ps1` helpers.
3. Verify that all external URLs in the UI open via `cep.util.openURLInDefaultBrowser()` rather than direct webview navigation.
