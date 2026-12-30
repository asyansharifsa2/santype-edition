# SANTYPE EDITION — Hover Reactive Text: Dokumentasi Teknis Fase 1

Dokumen ini merangkum arsitektur, rencana perubahan file (Fase 1–4), implementasi teknis **Fase 1**, hasil verifikasi `matchName` & `textIndex`, serta analisis asumsi/risiko teknis untuk fitur **Hover Reactive Text** di **SANTYPE EDITION**.

---

## 1. Tujuan Fitur & Konsep Utama

**Hover Reactive Text** memungkinkan pengguna memilih satu atau lebih *Text Layer* di After Effects, lalu membuat layer kontrol **Null ("kursor hover")** beserta slider kontrol (`Radius`, `Softness`, `Trail`, `Show Guide`). Saat Null mendekati atau melewati sebagian huruf, huruf-huruf tersebut bereaksi secara halus berdasarkan jarak (*proximity-based animation*):
- **Properti yang didukung**: *Lift Y / Position*, *Scale*, *Rotation*, *Opacity*, *Fill Color*, dan *Blur*.
- **Dua Mode Eksekusi**:
  - **Mode A — Animator (1 Layer)**: Menggunakan *Text Animator* + *Expression Selector* (`Based On: Characters`). Teks tetap 1 layer dan tetap *editable* (dengan tombol **Re-bake** bila teks/font/ukuran diubah).
  - **Mode B — Per-Character Layers**: Memecah teks menjadi layer per huruf (memakai mesin *Split Text*), masing-masing memiliki ekspresi jarak langsung ke Null (`toComp(anchorPoint)`), serta mendukung fitur **Swap Char on Hover** (mengganti karakter atau *scramble* saat ter-hover dengan histeresis anti-*flicker*).

---

## 2. Rencana Perubahan & Penambahan File (Fase 1 – Fase 4)

| File | Status | Rincian Tanggung Jawab per Fase |
| :--- | :---: | :--- |
| `js/hoverTextEngine.js` | **Baru (Fase 1)** | **Fase 1:** Pemetaan & verifikasi `textIndex` (`verifyTextIndexMapping`), pengukuran lebar prefix karakter dengan `<canvas>` `measureText` + kerning + tracking (`measureCharacterPositionsPx`), konversi ke ruang koordinat layer teks (`bakeCharacterCenters`), dan rumus `influence(d, R, softness)`.<br>**Fase 3:** Simulator lintasan *Auto Motion* (`Sweep`, `Wiggle`) untuk preview canvas. |
| `host/host.jsx` | **Diubah (Fase 1–4)** | **Fase 1:** `SANT_dumpProps`, `SANT_dumpHoverMatchNames`, `SANT_probeTextIndex`, `SANT_getCleanTextSourceRect`, `SANT_inspectTextForHover`, `SANT_showCharacterCenters`, `SANT_clearCharacterCenters` (semua wajib sintaks ES3 murni).<br>**Fase 2:** `SANT_addSlider`, `SANT_addCheckbox`, `SANT_createHoverNull`, `SANT_buildHoverAnimator` (Mode A), `SANT_autoSweep`, `SANT_rebakeHoverAnimator`.<br>**Fase 4:** `SANT_buildHoverPerChar` (Mode B per-huruf + *Swap char on hover*). |
| `index.html` | **Diubah (Fase 3)** | Menambahkan kontainer halaman `<div class="page" id="page-hover-text"></div>` dan memuat `<script src="js/hoverTextEngine.js"></script>`. |
| `js/preview.js` | **Diubah (Fase 3)** | Menambahkan `TAPreview.renderHoverTextCanvas` untuk preview interaktif di `<canvas>` panel (mendukung drag kursor dengan mouse maupun *Auto Motion*, tanpa menyentuh komposisi AE sebelum tombol **Apply** ditekan). |
| `js/app.js` | **Diubah (Fase 3)** | Mendaftarkan tool `"hover-text"` di bawah kategori **"Creative Motion"**, merender UI card (`buildHoverTextTool`), menghubungkan aksi *Apply / Re-bake / Show Character Centers*, dan mengintegrasikan penyimpanan ke **Preset Library**. |
| `test-hover-phase1.html` | **Baru (Fase 1)** | Testbench visual mandiri di browser untuk menguji tabel indeks `"ab cd\refg"`, akurasi titik pusat `cx[]`/`cy[]`, alignment `Left`/`Center`/`Right`, dan respons hover mouse. |
| `tests/test_hover_phase1.js` | **Baru (Fase 1)** | Suite unit test Node.js untuk memverifikasi seluruh fungsi Fase 1 dan kepatuhan ES3. |

---

## 3. Detail Implementasi Fase 1

### 3.1. Utilitas Dump `matchName` Rekursif (`SANT_dumpProps` & `SANT_dumpHoverMatchNames`)
Di After Effects, nama tampilan properti (*display name*) berubah mengikuti bahasa antarmuka AE, sedangkan `matchName` bersifat tetap namun harus diverifikasi antar versi AE.
- Fungsi `SANT_dumpProps(prop, depth, out)` menelusuri pohon properti `txt.property("ADBE Text Properties")` secara rekursif setelah menambahkan 1 *Text Animator*, 1 *Expression Selector*, dan seluruh properti transformasi/gaya hover.
- Hasil verifikasi struktur `matchName` pada After Effects:
  ```text
  Text  [ADBE Text Properties]
    Source Text  [ADBE Text Document]
    Path Options  [ADBE Text Path Options]
    More Options  [ADBE Text More Options]
      Anchor Point Grouping  [ADBE Text Anchor Point Option]   (1=Character, 2=Word, 3=Line, 4=All)
      Grouping Alignment  [ADBE Text Grouping Alignment]
    Animators  [ADBE Text Animators]
      SANT Hover  [ADBE Text Animator]
        Selectors  [ADBE Text Selectors]
          Expression Selector 1  [ADBE Text Expressible Selector]
            Based On  [ADBE Text Expressible Type]             (1=Characters, 2=Characters Excluding Spaces, 3=Words, 4=Lines)
            Amount  [ADBE Text Expressible Amount]             (2D/3D atau 1D tergantung versi, menerima angka 0..100 atau [v,v,v])
        Properties  [ADBE Text Animator Properties]
          Position  [ADBE Text Position 3D]
          Scale  [ADBE Text Scale 3D]
          Rotation  [ADBE Text Rotation]
          Opacity  [ADBE Text Opacity]
          Fill Color  [ADBE Text Fill Color]
          Blur  [ADBE Text Blur]
  ```
- **Catatan Penting**: Banyak referensi eksternal menulis `"ADBE Text Expressions Selector"` (jamak), padahal di After Effects `matchName` internal yang sebenarnya adalah **`"ADBE Text Expressible Selector"`** dengan properti **`"ADBE Text Expressible Type"`** (*Based On*) dan **`"ADBE Text Expressible Amount"`** (*Amount*). Fungsi helper `SANT_addExpressionSelectorSafe(sels)` mencoba `"ADBE Text Expressible Selector"` terlebih dahulu dan memiliki fallback ke `"ADBE Text Expressions Selector"`.

---

### 3.2. Verifikasi Perilaku `textIndex` (`"ab cd\refg"`)
Expression Selector hanya mengekspos variabel `textIndex` (1-based) dan `textTotal`. Bagaimana After Effects memperlakukan karakter **spasi (`" "`)** dan **line break (`"\r"`)** sangat bergantung pada properti **Based On (`ADBE Text Expressible Type`)**:

| Raw Index | Karakter pada `"ab cd\refg"` | Baris | `Based On = Characters (1)` | `Based On = Characters Excluding Spaces (2)` |
| :---: | :---: | :---: | :---: | :---: |
| `0` | `'a'` | `0` | `textIndex = 1` | `textIndex = 1` |
| `1` | `'b'` | `0` | `textIndex = 2` | `textIndex = 2` |
| `2` | `' '` *(spasi)* | `0` | **`textIndex = 3`** *(dihitung)* | **`null`** *(dilewati)* |
| `3` | `'c'` | `0` | `textIndex = 4` | `textIndex = 3` |
| `4` | `'d'` | `0` | `textIndex = 5` | `textIndex = 4` |
| `5` | `'\r'` *(line break)* | `0` | **`null`** *(selalu dilewati)* | **`null`** *(selalu dilewati)* |
| `6` | `'e'` | `1` | `textIndex = 6` | `textIndex = 5` |
| `7` | `'f'` | `1` | `textIndex = 7` | `textIndex = 6` |
| `8` | `'g'` | `1` | `textIndex = 8` | `textIndex = 7` |
| **Total** | **9 char mentah** | **2 baris** | **`textTotal = 8`** | **`textTotal = 7`** |

**Pembuktian Empiris di ExtendScript (`SANT_probeTextIndex`)**:
Selain pemetaan di JS (`verifyTextIndexMapping`), kita menyediakan fungsi `SANT_probeTextIndex("ab cd\refg")` di `host/host.jsx`. Fungsi ini membuat layer uji sementara di AE, menggeser `Position = [0, -500, 0]` dengan ekspresi `(textTotal == n) ? 100 : 0` dan `(textIndex == k) ? 100 : 0`, lalu membaca perubahan `sourceRectAtTime(t, false).top` untuk membuktikan secara empiris indeks `k` mana yang menggerakkan huruf terlihat vs spasi di versi AE pengguna.

---

### 3.3. Pipeline Bake Posisi Karakter (`cx[]`, `cy[]`)
Karena pemanggilan `sourceRectAtTime()` di dalam ekspresi Text Animator milik layer itu sendiri dapat memicu ketergantungan melingkar (*circular dependency*) atau berubah saat huruf membesar/bergeser, posisi pusat karakter di-*bake* dari panel CEP menjadi array konstan `cx[]` dan `cy[]` dalam **ruang koordinat layer teks**:

1. **Inspeksi Layer (`SANT_inspectTextForHover` & `SANT_getCleanTextSourceRect`)**:
   - Membaca `text`, `font` (PostScript name), `fontFamily`, `fontStyle`, `fontSize`, `tracking`, `leading`, `justification` (`left` / `center` / `right`), dan jumlah baris.
   - Membaca `r = txt.sourceRectAtTime(txt.inPoint, false)` **sebelum** animator ditambahkan. Jika layer sudah memiliki animator `SANT Hover` (kasus tombol **Re-bake**), fungsi `SANT_getCleanTextSourceRect` menonaktifkan sementara (`enabled = false`) animator `SANT Hover` selama pembacaan `sourceRectAtTime` lalu mengaktifkannya kembali di blok `finally`.
2. **Pengukuran Lebar Karakter & Kerning di CEP (`measureCharacterPositionsPx`)**:
   - Untuk setiap baris (dipisah oleh `\r`), mengukur lebar prefix `x[i] = ctx.measureText(line.slice(0, i)).width + i * trackingPx` di mana `trackingPx = (tracking / 1000) * fontSize`.
   - Dengan mengukur prefix `line.slice(0, i)`, *kerning* alami pasangan huruf (seperti `AV`, `To`, `Wa`) otomatis terhitung.
   - Titik tengah horizontal karakter ke-`i` dalam piksel canvas adalah `cxPx = (x[i] + x[i + 1]) / 2`, dan lebar baris adalah `lineW = x[line.length]`.
3. **Transformasi ke Ruang Koordinat Layer (`bakeCharacterCenters`)**:
   - Faktor skala global: `s = r.width / lebarBarisTerpanjang`.
   - Koordinat X (`cx`) per karakter berdasarkan *Justification*:
     - **Left-align**: `r.left + cxPx * s`
     - **Center-align**: `r.left + (r.width - lineW * s) / 2 + cxPx * s`
     - **Right-align**: `r.left + r.width - lineW * s + cxPx * s`
   - Koordinat Y (`cy`) per karakter:
     - `r.top + (lineIndex + 0.5) * (r.height / jumlahBaris)`

---

### 3.4. Visualisasi Debug "Show Character Centers" (`SANT_showCharacterCenters`)
Untuk memverifikasi bahwa setiap `(cx[i], cy[i])` jatuh tepat di tengah huruf di dalam After Effects:
- Membuat *Guide Shape Layer* (`sh.guideLayer = true`) bernama `<Nama Layer> - Char Centers [Debug]`.
- Layer debug di-*parent* langsung ke *Text Layer* (`sh.parent = txt`) dengan `anchorPoint` dan `position` disamakan ke `txt.transform.anchorPoint.value`, `scale = [100, 100]`, dan `rotation = 0`. Dengan cara ini, titik-titik debug berada di ruang koordinat lokal yang 100% identik dengan *Text Layer*, walau *Text Layer* di-*scale*, di-*rotate*, atau di-*parent* ke objek lain.
- Menggambar titik biru (`#3B82F6`) untuk karakter terlihat, titik kuning (`#F59E0B`) untuk spasi, serta kotak tipis batas `sourceRectAtTime`.

---

## 4. Asumsi, Edge Case & Mitigasi Risiko

1. **Sinkronisasi Indeks Spasi (`Based On: Characters` vs `Characters Excluding Spaces`)**:
   - *Risiko*: Jika Expression Selector menggunakan `Based On = Characters (1)` tetapi array `cx[]` membuang spasi, maka setelah spasi pertama semua karakter akan bergeser 1 indeks.
   - *Mitigasi*: Secara default `bakeCharacterCenters` menggunakan mode `"characters"` (`Based On = 1`) yang menyertakan koordinat spasi di dalam `cx[]` dan `cy[]` (serta melewati `\r`), sehingga `var i = textIndex - 1; [cx[i], cy[i]]` selalu sinkron 1:1. Mode `"characters_excluding_spaces"` (`Based On = 2`) juga didukung penuh sebagai opsi.
2. **Font Tidak Tersedia di Canvas CEP**:
   - *Risiko*: Beberapa font khusus (mis. Adobe Fonts / OTF tertentu) mungkin tidak terekspos ke `<canvas>` Chromium CEP berdasarkan nama PostScript-nya, sehingga proporsi lebar karakter di `measureText` menggunakan font fallback.
   - *Mitigasi*: Faktor skala `s = r.width / maxLineWidthPx` tetap menormalisasi total lebar teks agar pas 100% dengan `sourceRectAtTime` AE, panel menampilkan peringatan bila font fallback dipakai, dan pengguna dapat memeriksa hasilnya dengan **Show Character Centers** (atau menggunakan **Mode B: Per-Character Layers** yang tidak memerlukan bake `measureText` karena memakai `toComp(anchorPoint)` tiap layer huruf secara langsung).
3. **Performa Trail pada Teks Panjang (>80 Karakter)**:
   - *Risiko*: Loop `for (var k = 0; k <= N; k++)` dengan `N = 8` mengevaluasi `fromComp(ctrl.toComp(ctrl.anchorPoint, tt), tt)` sebanyak 9 kali per karakter per frame. Pada teks >80 karakter, ini berarti >720 evaluasi transform per frame.
   - *Mitigasi*: Jika jumlah karakter >80, panel memberi peringatan dan otomatis menurunkan jumlah sampel `N` (misal `N = 4` untuk >80 karakter, `N = 2` untuk >150 karakter) agar preview di After Effects tetap responsif.
