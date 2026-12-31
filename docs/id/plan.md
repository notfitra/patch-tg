# Rencana Patch BorneoGram — patch-tg

Status: **draft, menunggu persetujuan**. Belum ada patch yang diterapkan ke BorneoGram dan belum ada build Android yang dijalankan.

## 1. Tujuan dan non-tujuan

**Tujuan.** Menghasilkan kumpulan berkas patch di `patch-tg/` yang bisa diperiksa, diterapkan satu per satu, dan dibangun di komputer pengguna, tanpa mengubah kode BorneoGram dari sisi ini.

**Non-tujuan.**
- Tidak mengedit, men-stage, atau meng-commit apa pun di `BorneoGram/`. Semua interaksi dengan BorneoGram bersifat baca saja (`apply --check`, salinan berkas ke direktori scratch).
- Tidak menjalankan Gradle, instalasi APK, uji perangkat, atau profiling heap di mesin ini.
- Tidak menggabungkan seluruh patchset Inugram, mesin plugin, atau perubahan native.
- Tidak menjanjikan bahwa patch bebas memory leak; yang bisa dibuktikan di sini hanya kecocokan tekstual dan komposisi patch.

## 2. Fakta terukur (baseline)

Semua angka di bawah dihasilkan dari pemeriksaan lokal terhadap checkout saat ini.

- BorneoGram HEAD [`378037ad3c81fe838d8e16fbf3af0b4b58e9f0df`](https://github.com/notfitra/BorneoGram/commit/378037ad3c81fe838d8e16fbf3af0b4b58e9f0df) (Telegram 13.4.0 / 7371); `inugram/upstream-commit` berisi commit yang sama, sehingga basis kedua repo identik.
- `inugram/series` berisi **475 patch**: 266 bugfix, 141 feature, 38 debloat, 16 misc, 14 hooks.
- `git apply --check` per patch terhadap BorneoGram: **376 lolos, 99 gagal**. Yang gagal berarti konteks berbeda (mis. `feature/id-in-profile.patch`, `misc/remove-play.patch`, `feature/web-preview.patch`).
- Dari 376 yang lolos, **142 menambahkan referensi ke simbol khusus Inugram** (`desu.inugram`, `InuConfig`, `R.string.Inu*`, `InuUtils`, `InuHooks`). Patch seperti ini **lolos apply tetapi tidak akan kompilasi** di BorneoGram karena kelas/string tersebut tidak ada. Sisanya **234 patch bersih** dari referensi eksternal.
- Uji komposisi di salinan scratch: 9 patch lifecycle/leak diterapkan berurutan → **9/9 berhasil**. Seluruh 234 patch bersih diterapkan berurutan → **234/234 berhasil tanpa konflik**.

Angka di atas membuktikan kelayakan mekanis, bukan kelayakan runtime. Kompilasi, perilaku, dan retensi memori tetap harus dibuktikan lewat build pengguna.

## 3. Batasan dan risiko

1. **`apply --check` lolos ≠ kompilasi lolos.** Kasus terbesar adalah 142 patch ber-`InuConfig`; ini sumber kegagalan build paling dapat diprediksi.
2. **Penamaan khusus Inugram.** Patch memakai prefiks `inu_` pada field/metode. Itu aman secara kompilasi bila dideklarasikan di dalam patch yang sama, tetapi menyulitkan pelacakan saat digabung dengan patch lain.
3. **Ketergantungan antar-patch.** Sebagian patch bergantung pada patch Inugram lain (mis. cache/OOM yang memakai helper dari patch sebelumnya). Urutan di `series` bukan urutan yang aman untuk port selektif.
4. **Berkas yang sama, banyak patch.** `ChatActivity.java` disentuh 91 patch dan `ChatMessageCell.java` 41 patch. Komposisi lolos di subset bersih, tetapi setiap penambahan patch baru harus diuji ulang.
5. **Perilaku default.** Fitur yang mengubah default (mis. centang "hapus untuk semua") mengubah perilaku pengguna tanpa diminta bila preferensi tidak disiapkan.
6. **Tidak ada bukti runtime.** Tidak ada heap dump, uji perangkat, atau hasil CI. Semua klaim stabilitas berstatus belum diverifikasi.

## 4. Fase dan tugas

Setiap tugas punya id, dependensi, berkas yang boleh ditulis (semua di dalam `patch-tg/`), dan pemeriksaan selesai yang bisa dijalankan ulang.

| ID | Tugas | Depends | Write scope | Done check |
|---|---|---|---|---|
| T1 | Baseline inventaris: skrip yang mengulang `apply --check` + klasifikasi simbol eksternal, hasil disimpan sebagai JSON | — | `patch-tg/tools/inventory.py`, `patch-tg/tools/inventory.json` | Skrip jalan dan mencetak `475 total, 376 apply, 142 external, 234 clean` |
| T2 | Harness batch: skrip yang menyalin berkas terdampak ke scratch, menerapkan patch berurutan, dan melaporkan konflik | T1 | `patch-tg/tools/check_batch.py` | Skrip dijalankan pada Wave A dan mencetak `9/9 stacked, 0 conflict, 0 external refs` |
| T3 | **Wave A — stabilitas lifecycle**: 2 patch cleanup Runnable/adapter sudah disalin; manifest [`waves/wave-a.txt`](../../waves/wave-a.txt) menambahkan 7 patch leak lain yang lolos stack | T2 | `patch-tg/patches/inugram/*`, `patch-tg/patches/inugram/README.md`, `patch-tg/waves/wave-a.txt` | `check_batch.py --list waves/wave-a.txt` mencetak `9/9 stacked, 0 conflict, 0 external refs`; berkas patch wave A disalin ke [`patches/inugram/`](../../patches/inugram/) sebelum diserahkan untuk build |
| T4 | **Wave B — bugfix tanpa preferensi**: pilih 12–15 patch bersih (≤25 baris, satu berkas) yang berdampak jelas, kelompokkan per berkas | T3 | `patch-tg/patches/inugram/wave-b/`, entri backlog di [`feature-client.md`](feature-client.md) | `check_batch.py --list waves/wave-b.txt` mencetak `N/N stacked, 0 conflict, 0 external refs`; setiap patch punya satu baris uraian di backlog |
| T5 | **Helper preferensi Borneo**: satu patch kecil yang menambahkan pembacaan boolean lokal agar fitur ber-`InuConfig` bisa diport tanpa membawa `InuConfig` | T3 | `patch-tg/patches/borneo/pref-helper.patch`, catatan di [`patches/borneo/README.md`](../../patches/borneo/README.md) | Patch lolos `apply --check`; pemindaian simbol pada patch itu mencetak `0` referensi `desu.inugram`/`InuConfig` |
| T6 | **Wave C — fitur kecil**: `show-seconds`, `disable-rounding`, `default-delete-for-both`, ditulis ulang memakai helper dari T5 | T5 | `patch-tg/patches/inugram/wave-c/` | Ketiganya lolos `apply --check` dan stack berurutan; masing-masing default mati sehingga perilaku bawaan tidak berubah |
| T7 | **Gerbang penutup**: laporan build pengguna dicatat; temuan regresi menjadi tugas perbaikan baru dengan id sendiri, lalu gerbang dijalankan ulang | T4, T6 | `patch-tg/walkthrough.md` | Entri walkthrough memuat perintah build, varian, hasil, dan crash/leak yang teramati; maksimal dua putaran perbaikan sebelum temuan terbuka dilaporkan |

Urutan yang disarankan: **T3 dulu** (build pengguna → konfirmasi), baru **T4**, lalu **T5 → T6**.

Status pelaksanaan saat ini (diperbarui 3 Desember 2026): T1 selesai (skrip + laporan), T2 selesai (harness diuji pada Wave A), T3 artefaknya selesai tetapi **belum diverifikasi build**. Isinya sekarang: Wave A 4 patch lifecycle, Wave M 11 commit Mercurygram, Wave BM 62 patch; ketiganya stack bersama **77/77** tanpa konflik pada BorneoGram 13.4.4. T4–T7 belum dimulai dan semuanya masih menunggu hasil build pengguna. Wave C tidak dimulai sebelum Wave A terbukti tidak merusak apa pun, karena plumbing preferensi menyentuh jalur yang lebih luas.

## 5. Kriteria penerimaan

1. Setiap patch bisa diperiksa sendiri (`git apply --check`) dan sebagai batch (`check-batch.sh`).
2. Tidak ada patch yang menambahkan referensi ke simbol yang tidak ada di BorneoGram; pemindaian simbol harus mencetak nol.
3. Tidak ada perubahan pada direktori BorneoGram; `git status --porcelain` tetap kosong setelah setiap sesi.
4. Setiap patch punya satu baris uraian di [`feature-client.md`](feature-client.md) (apa yang berubah, berkas, risiko, status) dan satu entri di [`walkthrough.md`](walkthrough.md).
5. Fitur yang mengubah perilaku default selalu datang dengan preferensi nonaktif secara bawaan.
6. Build pengguna adalah bukti kelulusan; tanpa itu, status tetap "siap diperiksa", bukan "terverifikasi".

## 6. Review Focus

Hal yang tidak bisa dibuktikan oleh pemeriksaan yang direncanakan di atas, diurutkan dari yang paling mungkin:

1. **Siklus hidup nyata**: destroy → buka ulang chat → kembali. Patch cleanup bisa memanggil `onDestroy()` pada adapter yang masih dipakai; pemilik T3 perlu uji buka-tutup berulang.
2. **Rotasi/perubahan konfigurasi** saat hint atau sheet masih tertunda; Runnable yang dibatalkan bisa hilang sebelum waktunya. Pemilik T3.
3. **Akun ganda**: patch menyentuh state per-`ChatActivity`; perlu uji pindah akun. Pemilik T3/T7.
4. **Perangkat RAM rendah dan media besar**: berkas OOM/cache di Wave B berpotensi mengubah alokasi. Pemilik T4.
5. **Interaksi dengan fitur resmi**: perubahan visibilitas atau default dapat bertabrakan dengan fitur Premium/Telegram yang aktif. Pemilik T6.

## 7. Peran berkas

- [`feature-client.md`](feature-client.md) — uraian fitur dan backlog patch: apa yang diusulkan, dari mana, menyentuh berkas apa, status.
- [`walkthrough.md`](walkthrough.md) — riwayat aktivitas append-only: apa yang diperiksa, perintahnya, hasilnya, dan yang masih terbuka.
- [`plan.md`](plan.md) — dokumen ini: urutan kerja dan kriteria penerimaan.
- [`patches/`](../../patches/) — artefak patch, dikelompokkan per sumber dan wave.
