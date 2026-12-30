# SANTYPE EDITION — Baseline 1.1.1 Validation Framework
## Runtime, Logical, and Integration Quality Standards

---

### 1. Test Environment Specifications

| Component | Target Requirement | Host System Actual | Status |
| :--- | :--- | :--- | :--- |
| **Operating System** | Windows 10/11 x64 | Windows 11 Home Single Language x64 | MATCH |
| **Host Application** | Adobe After Effects 2024+ | Adobe After Effects 2024 (v24.6.2.2) | MATCH |
| **CEP Runtime** | CSXS 11.0 / 12.0 | CSXS 11.0 / PlayerDebugMode=1 | MATCH |
| **Test Node Runtime**| Node.js 24 | Node.js 24.22.1 (`C:\Users\ADMIN\AppData\Local\Programs\nodejs24\node.exe`) | MATCH |
| **Bundled CC Node**  | Node.js 18.x | Node.js 18.20.2 (`Adobe Creative Cloud Experience\libs\node.exe`) | MATCH |
| **Whisper Binary**   | whisper.cpp CLI x64 | `bin/whisper/whisper-cli.exe` + AVX2 CPU DLLs | MATCH |
| **FFmpeg Binary**    | FFmpeg 6.x / 7.x x64 | `bin/ffmpeg/ffmpeg.exe` + `bin/whisper/ffmpeg.exe` | MATCH |
| **Bundled Model**    | Base Multilingual Q5_1 | `models/ggml-base-q5_1.bin` (59,707,625 bytes, verified SHA256) | MATCH |

---

### 2. Validation Test Matrix

The test suite is structured into dedicated automated suites:

1. **`tests/regression.cjs`**: Primary unified regression suite covering the 7 baseline invariants, model downloader integrity, audio cache eviction/concurrency, and active cue indexing.
2. **`tests/test_offline_ai_subtitle_studio_qa.js`**: Studio transcription, cue editing (split, merge, retime), preset loading, and project serialization.
3. **`tests/test_audio_export_elimination_qa.js`**: Strict direct file extraction without AE Render Queue.
4. **`tests/test_direct_audio_extraction_qa.js`**: Direct FFmpeg trimming, stretch compensation, and multi-layer strategy A/B.
5. **`tests/logic-tests.js`**: 27 core engine tests covering animcore, box creation, layer comment state, and fallback handling.
6. **`scripts/audit_es3_reserved.js`**: Static analysis guaranteeing 0 ES3 reserved word violations in `host/`.
7. **`scripts/sync-core.js --check`**: Guarantees 0% drift between `host/animcore.js` and embedded `TACore` in `host/host.jsx`.

---

### 3. Assertion Standards

Per project instructions, assertions are strictly enforced:
- **No Mock Softening**: No assertion shall be relaxed or stubbed out merely to present a false pass.
- **Environment Distinction**: Automated logic tests are executed via Node.js 24; live AE host integrations are executed via ExtendScript CLI / AfterFX commands.
- **Reproducibility**: All benchmark timings, memory readings, and cache metrics must be verifiable and deterministic.
