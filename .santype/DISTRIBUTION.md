# SANTYPE Distribution Packages & Integrity Registry

This document records the official distribution ZIP packages built for SANTYPE across After Effects and Premiere Pro editions, including exact byte lengths and cryptographic SHA-256 hashes.

> [!IMPORTANT]
> SHA-256 hashes are verifiable checksums. Never invent or forge hashes. When a build is pending or not yet provided, mark it explicitly as `NOT YET PROVIDED`.

---

## Official Distribution Package Matrix (Last Built & Verified: 2026-11-10)

**Distribution Output Root**: `C:\Users\ADMIN\Documents\Asyan\Text Animator\`
**Extracted Folder Sync Target**: `C:\Users\ADMIN\Documents\Asyan\Text Animator\SANTYPE-EDITION-OFFLINE-AI\`
**Live CEP Runtime Target**: `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator\`

### 1. After Effects — Standard Edition
- **File Name**: `SANTYPE-EDITION-STANDARD.zip`
- **Target Application**: Adobe After Effects (2022 v22.0 - 2026+)
- **Package Size**: `504,875 bytes` (`0.48 MB`)
- **SHA-256 Checksum**:
  ```text
  2C0C31B23B2CC0F1084AC7E55A36F948774C90D554B046C37FE913B7A9C17C45
  ```
- **Contents**: Full CEP panel, ExtendScript host engine, preset library, handwriting engine (with PostScript self-healing fallback & momentum junction continuity), hover reactive text engine. Excludes local Whisper AI binaries.

---

### 2. After Effects — Offline AI Edition
- **File Name**: `SANTYPE-EDITION-OFFLINE-AI.zip`
- **Target Application**: Adobe After Effects (2022 v22.0 - 2026+)
- **Package Size**: `312,428,910 bytes` (`297.96 MB`)
- **SHA-256 Checksum**:
  ```text
  D4314ED10C496F50F53F9BFBFC5494538604547771D26A9AAFE35EC9D6159A3A
  ```
- **Contents**: Complete standard extension bundle PLUS standalone local AI transcription stack (`bin/whisper/whisper-cli.exe`, `ffmpeg.exe`, GGML architecture DLLs, and Whisper AI quantized neural model weights).

---

### 3. Premiere Pro — Standard Edition
- **File Name**: `SANTYPE-PREMIERE-PRO-STANDARD.zip`
- **Target Application**: Adobe Premiere Pro (v14.0 - 2026+)
- **Package Size**: `504,908 bytes` (`0.48 MB`)
- **SHA-256 Checksum**:
  ```text
  71D635E823278B928B42ECE27CFADB1778BD429EC1B424E8582BC40EB3C800F6
  ```
- **Contents**: Premiere Pro adapted CEP panel, Graphic Clip Intro/Outro animation engine, native `.srt` caption track bridging scripts, and core motion presets.

---

### 4. Premiere Pro — Offline AI Edition
- **File Name**: `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip`
- **Target Application**: Adobe Premiere Pro (v14.0 - 2026+)
- **Package Size**: `312,428,942 bytes` (`297.96 MB`)
- **SHA-256 Checksum**:
  ```text
  F94A6B3FD3F52BC6C0836D71138480923BABEE63E5111A00D75D8E41F5DA4AFD
  ```
- **Contents**: Premiere Pro adapted extension bundle with complete bundled offline Whisper transcription stack (`whisper-cli.exe`, `ffmpeg.exe`, `ggml-base-q5_1.bin`, `ggml-small-q5_1.bin`, `ggml-silero-vad.bin`).

---

## Integrity Verification Command

To verify any distributed package on Windows PowerShell:
```powershell
Get-FileHash -Path ".\path\to\package.zip" -Algorithm SHA256 | Format-List
```
