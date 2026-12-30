# SANTYPE EDITION — Hover Reactive Text (Laporan Penyelesaian Fase 1 – Fase 4)

Dokumen ini merangkum penyelesaian implementasi menyeluruh dari **Fase 1 hingga Fase 4** untuk fitur **Hover Reactive Text** pada **SANTYPE EDITION (After Effects & Premiere Pro)**.

---

## 1. Arsitektur & Ringkasan Fitur per Fase

```mermaid
flowchart TD
    A["Teks & Font Layer"] --> B["Bake Engine (js/hoverTextEngine.js)"]
    B -->|cx, cy, w, line| C{"Mode Eksekusi"}
    C -->|Mode A: Animator 1 Layer| D["buildAnimators() (CEP)"]
    D --> E["SANT Hover Core<br>(Scale, Thickness, Opacity, Fill, Blur)"]
    D --> F["SANT Hover Core Dir / Vec<br>(Rotate, Skew, Push, Jitter)"]
    D --> G["SANT Hover Room<br>(Make Room - Dock Magnify)"]
    D --> H["SANT Hover Others / Vec<br>(Dim, Repel, Outer Blur)"]
    C -->|Mode B: Per-Character| I["TA.api.splitText('char')"]
    I --> J["SANT_setAnchorKeepPos()"]
    J --> K["Layer Expressions (Scale, Rot, Pos, Opacity, SourceText)"]
    E & F & G & H & K --> L["Null Controller (SANT Hover 1)<br>Radius, Softness, Trail, Intensity, Show Guide"]
```

### Fase 1: Dasar Pengukuran & Bake Koordinat
- **Pemetaan Indeks AE (`verifyTextIndexMapping`)**: Memverifikasi perilaku After Effects Expression Selector (`Based On = 1` vs `2`). Spasi dihitung pada indeks 3 (`textIndex = 3`), sedangkan line break (`\r`) selalu dilewati tanpa mengubah urutan indeks.
- **Pengukuran Prefix & Kerning (`measureCharacterPositionsPx`)**: Menghitung posisi horizontal per karakter menggunakan prefix `line.slice(0, i)` ditambah *tracking* `(tracking / 1000) * fontSize`.
- **Bake Ruang Koordinat Layer (`bakeCharacterCenters`)**: Menghasilkan `cx[]`, `cy[]`, lebar karakter `w[]`, dan indeks baris `line[]` secara deterministik tanpa ketergantungan melingkar pada `sourceRectAtTime()`.

### Fase 2a: Verifikasi Biner C++ AE (`BEE.dll`), Stroke, & Kalibrasi Anchor
- **Verifikasi Simbol Biner C++**:
  - Ditemukan koreksi kritis: `matchName` resmi Grouping Alignment adalah **`"ADBE Text Anchor Point Align"`** (bukan `"ADBE Text Grouping Alignment"`).
  - Expression Selector `Based On` menggunakan **`"ADBE Text Range Type2"`** pada `sel.property(1)`.
- **Hasil Pengujian Properti**: Menemukan bahwa `textIndex` tidak didefinisikan di dalam ekspresi properti individual animator. Oleh karena itu, kita memisahkan animator secara data-driven:
  - **`SANT Hover Core`**: Selector unsigned `0..100%` untuk Scale, Thickness, Opacity, Fill, Blur, Fixed Position.
  - **`SANT Hover Core Dir`**: Selector signed `-100..+100%` (`s * pop(hov(R)) * K * 100`) untuk Rotasi dan Skew berarah (*away* / *toward* / *random*).
  - **`SANT Hover Core Vec`**: Selector vektor 3D `[vx * inf, vy * inf, 0]` untuk pergeseran 2D (*radial push*, horizontal, vertikal, dan *jitter*).
  - **`SANT Hover Room`**: Selector khusus untuk efek *Make Room* (pergeseran horizontal kumulatif ala macOS Dock).
- **Penyiapan Stroke (`SANT_prepareStroke`)**: Mengamankan `TextDocument` agar memiliki `applyStroke = true`, `strokeWidth = 0`, dan warna fill asli sebelum animator ditambahkan, serta mencadangkan nilai asli untuk pemulihan (*restore*).
- **Kalibrasi Grouping Alignment**:
  - Huruf kapital (`"H"`): `ay = -44%`.
  - Huruf kecil (`"x"`): `ay = -34%`.
  - Terkalibrasi untuk teks campuran: `[0, -40]`.

### Fase 2b & 2c: Generator Expression ES5, Null Controller, Others, & Make Room
- **Generator di Sisi CEP (`js/hoverTextEngine.js`)**: Menghasilkan ekspresi After Effects yang bersih tanpa ES6 (`let`, `const`, `=>`, backticks), menggunakan `effect("Radius")(1)` yang kebal terhadap perbedaan bahasa antarmuka AE.
- **Grup Huruf Luar (`Others`)**: Mendukung opsi `reach` (kelipatan radius) atau `global` (seluruh huruf di luar radius), *push radial away/toward*, *dimming*, dan *outer blur*.
- **Make Room (macOS Dock Magnify)**: Menghitung simpangan ruang tambahan `SX * cw[j]` pada huruf-huruf tetangga secara horizontal sehingga huruf yang membesar tidak menabrak huruf di sebelahnya.
- **Null Controller & Auto Motion (`SANT_createHoverNull`)**: Membuat Null bernama `SANT Hover 1` dengan slider `Radius`, `Softness`, `Trail`, `Intensity` (0..100%), dan checkbox `Show Guide`. Mendukung keyframe otomatis *Smooth Sweep* bolak-balik atau *Wiggle*.

### Fase 3: UI Card "Creative Motion", Kanvas Preview 60fps & Preset Library
- **UI Card Terstruktur di [`js/app.js`](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/js/app.js)**:
  - Mendaftar di bawah kategori **`CREATIVE MOTION`** di sidebar plugin.
  - Bagian kontrol: **Zona Hover**, **Huruf Inti (Core)**, **Huruf Luar (Others & Make Room)**, **Titik Pivot (Anchor)**, dan **Null & Auto Motion**.
- **Pratinjau Kanvas Interaktif Mandiri ([`js/preview.js`](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/js/preview.js))**:
  - Menggunakan rumus matematika yang 100% identik dengan ekspresi After Effects.
  - Mendukung interaksi mouse langsung: gerakkan atau drag mouse di atas kanvas untuk menguji respon jarak kursor Null secara *real-time* tanpa menyentuh komposisi After Effects.
- **5 Preset Bawaan Lengkap**:
  1. **Dock Magnify**: Zona pita horizontal (*band-x*), scale 160%, Make Room aktif, lift Y -20px.
  2. **Fat Lean**: Stroke thickness 4px, rotasi menjauhi kursor 8°, condong 12°, scale 115%.
  3. **Repel**: Huruf luar terdorong radial 40px dan meredup ke 60%, huruf inti scale 120%.
  4. **Spotlight**: Huruf luar global meredup ke 25% dan blur 3px, huruf inti menyala dan sedikit menebal.
  5. **Stretch Wave**: Regang vertikal Y 160% dengan volume-preserve X 85%, terangkat -30px dengan pantulan overshoot dan jejak lingering trail.
- **Preset Library**: Mendukung penyimpanan konfigurasi aktif sebagai preset kustom baru dan dapat dibuka kembali kapan saja.

### Fase 4: Mode B (Per-Character Layers) & Source Text Swap
- **Mode B**: Menggunakan mesin `TA.api.splitText({ mode: "char", sourceHandling: "keep-hidden" })` untuk memecah teks per karakter grafis.
- **Anchor Compensation (`SANT_setAnchorKeepPos`)**: Menyetel titik pivot per huruf dengan kompensasi posisi agar huruf tidak melompat.
- **Ekspresi Per-Layer**: Menempatkan ekspresi jarak langsung pada `Transform (Scale, Rotation, Position, Opacity)` dan `Source Text`.
- **Swap Char on Hover**: Opsi menukar karakter atau beralih ke font tebal saat ter-hover dengan ambang histeresis (`infl > 0.5`) anti-*flicker*.

---

## 2. Hasil Pengujian & Quality Gates

Semua pengujian unit test, audit statis ES3, pengecekan sinkronisasi TACore, dan regresi penuh berjalan dengan hasil **100% lolos (PASS)**:

1. **`test_hover_phase1.js`**: **5 passed, 0 failed** (Pemetaan `textIndex`, pengukuran prefix, bake koordinat, smoothstep influence).
2. **`test_hover_phase2a.js`**: **4 passed, 0 failed** (Kecocokan 100% `HOVER_PROPS` terhadap biner `BEE.dll`, verifikasi trap matchName).
3. **`test_hover_expr.js`**: **5 passed, 0 failed** (Ekspresi ES5 bersih, evaluasi sandbox After Effects, Mode B).
4. **`regression.cjs`**: **42 passed, 0 failed** (Termasuk pengujian end-to-end `HOVER-FULL` dan `HW-FULL`).
5. **`scripts/audit_es3_reserved.js`**: **0 pelanggaran ES3** di seluruh file ExtendScript.
6. **`scripts/sync-core.js --check`**: **0% drift** (byte-for-byte identical).

---

## 3. Paket Distribusi ZIP Terbaru

Seluruh 4 paket distribusi di `C:\Users\ADMIN\Documents\Asyan\Text Animator` telah selesai dibangun dan diverifikasi integritasnya:

| No | Paket Distribusi ZIP | Ukuran | SHA-256 Checksum |
| :---: | :--- | :---: | :--- |
| 1 | [`SANTYPE-EDITION-STANDARD.zip`](file:///C:/Users/ADMIN/Documents/Asyan/Text%20Animator/SANTYPE-EDITION-STANDARD.zip) | 498,626 bytes (~0.48 MB) | `2CE6E42F9B2B1FBA38A12BC61CBF8C66D5AFC2B662967F94E80A2230705AD85E` |
| 2 | [`SANTYPE-EDITION-OFFLINE-AI.zip`](file:///C:/Users/ADMIN/Documents/Asyan/Text%20Animator/SANTYPE-EDITION-OFFLINE-AI.zip) | 312,422,661 bytes (~297.9 MB) | `4913CC84A4942C4A3198C41C9C19692E995F60EC76F4EB04F8E6E456D2DA2070` |
| 3 | [`SANTYPE-PREMIERE-PRO-STANDARD.zip`](file:///C:/Users/ADMIN/Documents/Asyan/Text%20Animator/SANTYPE-PREMIERE-PRO-STANDARD.zip) | 498,659 bytes (~0.48 MB) | `B60DF1DED36403700909B22F4DC49BD88EBE425AF44B80756C8564D3DA1CBFD9` |
| 4 | [`SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip`](file:///C:/Users/ADMIN/Documents/Asyan/Text%20Animator/SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip) | 312,422,693 bytes (~297.9 MB) | `1487081EE24058C9FE5F8B5BED798602D68D4F47F06D376C1938108D4F9953B6` |

> [!NOTE]
> Instalasi lokal pada `%APPDATA%\Adobe\CEP\extensions\TextAnimator` tetap dalam status uninstalled sesuai permintaan sebelumnya, dan paket distribusi siap digunakan/didistribusikan.
