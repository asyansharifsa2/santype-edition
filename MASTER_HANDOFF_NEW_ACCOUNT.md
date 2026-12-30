# SANTYPE — DOKUMEN TRANSFER MEMORI PROYEK (AKUN BARU ANTIGRAVITY)

Dokumen ini dibuat khusus untuk memindahkan seluruh konteks, riwayat pengembangan, arsitektur, dan status fitur SANTYPE ke sesi/akun baru di Google Antigravity tanpa kehilangan memori sedikit pun.

---

## 1. Pesan Prompt Singkat untuk Akun Baru

Saat Anda membuka Antigravity dengan akun baru, buka folder workspace:
`C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2`

Lalu kirim prompt ini di chat baru:

```text
Halo Antigravity! Saya melanjutkan proyek SANTYPE EDITION dari sesi sebelumnya.
Tolong baca file panduan utama AGENTS.md, GEMINI.md, dan seluruh memori proyek di folder .santype/ (khususnya .santype/HANDOFF.md, .santype/TASK_BOARD.md, dan .santype/PROJECT_CONTEXT.md).

Semua skill (39 skills) sudah terpasang di .agents/skills/.
Konfirmasi bahwa kamu sudah membaca dan memahami seluruh konteks proyek ini sebelum kita melanjutkan.
```

---

## 2. Ringkasan Status Proyek Terkini

### A. Identitas Proyek
- **Nama Proyek**: SANTYPE EDITION (v1.1.2)
- **Jenis**: Ekstensi Adobe CEP untuk After Effects & Premiere Pro
- **Path Proyek Utama**: `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2`
- **Path Ekstensi Terpasang di AE**: `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator`
- **Git Portable**: `C:\Users\ADMIN\.gemini\antigravity\bin\mingit\cmd\git.exe`

### B. Fitur yang Selesai & Berjalan
1. **Intro & Outro Animation**: Text Animator berbasis Expressible Selector (42/42 regression tests pass).
2. **Dynamic Text Box & Outline**: Bounding box otomatis berbasis koordinat teks.
3. **Offline Speech-to-Text Studio**: Whisper.cpp + Silero VAD lokal tanpa API cloud.
4. **Handwriting Animation**: Ekstraksi centerline stroke write-on path skeleton.
5. **Hover Reactive Text (Phase 1 & 2a)**:
   - Efek hover berbasis jarak kursor null (scale, stretch, rotate, push, skew, thickness, make room).
   - Masalah `root is not defined` pada `preview.js` sudah diperbaiki dan teruji di panel terpasang maupun workspace.
6. **Desain Logo Instagram 1:1**:
   - Tersedia di `assets/logo/` dalam format PNG (1080x1080) dan SVG vektor, versi minimalis tanpa bulatan kanan atas.

### C. Ekosistem Multi-Agent & Skill (39 Skills)
- **25 Open-Source Skills**: Matt Pocock (TDD, Architecture), Emil Kowalski (Animation, UI Polish), Addy Osmani (Security, Spec-Driven Dev).
- **14 Custom SANTYPE Skills**: `santype-architect`, `cep-specialist`, `extendscript-ae-specialist`, `ui-ux-specialist`, dll.
- **14 Dokumen Memori di `.santype/`**:
  `PROJECT_CONTEXT.md`, `ARCHITECTURE.md`, `TASK_BOARD.md`, `DEVELOPMENT_LOG.md`, `DECISIONS.md`, `BUG_TRACKER.md`, `HANDOFF.md`, `FILE_OWNERSHIP.md`, `TEST_MATRIX.md`, `FEATURES.md`, `DISTRIBUTION.md`, `CODEX_CONTEXT.md`, `ANTIGRAVITY_CONTEXT.md`, `COLLABORATION_PROTOCOL.md`.

---

## 3. Lokasi Backup Fisik di Komputer

Jika Anda ingin menyimpan salinan utuh seluruh database chat dari akun lama:
1. Database percakapan: `C:\Users\ADMIN\.gemini\antigravity\conversations\`
2. Transkrip teks lengkap & artefak: `C:\Users\ADMIN\.gemini\antigravity\brain\`
3. Database rangkuman percakapan: `C:\Users\ADMIN\.gemini\antigravity\conversation_summaries.db`
