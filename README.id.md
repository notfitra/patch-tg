# patch-tg

Kumpulan patch dan analisis untuk BorneoGram. File patch di sini disiapkan untuk tinjauan; tidak ada yang diterapkan ke BorneoGram secara otomatis.

- [`docs/id/feature-client.md`](docs/id/feature-client.md) — katalog fitur, backlog patch, dan catatan per wave untuk Inugram, Mercurygram, dan Momogram.
- [`docs/id/plan.md`](docs/id/plan.md) — peta jalan: tujuan, baseline terukur, tugas T1–T7, kriteria penerimaan.
- [`docs/id/walkthrough.md`](docs/id/walkthrough.md) — catatan append-only dari tindakan, pemeriksaan, hasil, dan hal masih terbuka.
- [`docs/id/build-universal.md`](docs/id/build-universal.md) — APK universal (satu APK untuk empat ABI), build Docker vs `Without Docker`, versi tooling/SDK/NDK, persiapan logo/adaptive icon, dan pemeriksaan ukuran/kompresi APK.
- [`patches/inugram/`](patches/inugram/) — Wave A: 4 patch pembersihan lifecycle (stack 4/4).
- [`patches/mercurygram/`](patches/mercurygram/) — Wave M: 11 commit Mercurygram yang terapkan bersih (stack 11/11), termasuk satu commit perbaikan bocor yang menggantikan lima perbaikan bocor kecil Inugram.
- [`patches/borneo/`](patches/borneo/) — Wave BM: 64 patch yang menambahkan layar pengaturan **BorneoGram** dengan empat puluh tujuh switch per akun, satu backport performa, dua aksi per chat, label aplikasi **BorneoGram**, dan `64-no-huawei.patch` yang menghapus modul Huawei beserta target Docker/Gradle-nya (stack 64/64).
- [`waves/`](waves/) — manifes batch: patch mana yang digabung, dalam urutan apa.
- [`tools/inventory.py`](tools/inventory.py) — inventaris donor (`apply --check` + pemindaian simbol donor-only); alat utama.
- [`tools/check_batch.py`](tools/check_batch.py) — uji konflik batch di salinan scratch (Python standar, tanpa dependensi); alat utama. Target tetap read-only.

Dokumen bahasa Inggris ada di `docs/en/` dan README di root; versi Indonesia dari dokumen-dokumen itu ada di `docs/id/`. `patches/borneo/README.md` tetap bahasa Inggris karena berisi tautan relatif ke berkas patch dan tidak dipindah.

Inventaris ini adalah snapshot, bukan gate. [`tools/inventory.json`](tools/inventory.json) yang di-commit adalah snapshot 526 entri dari Inugram [`4a379d80`](https://github.com/teidesu/inugram/commit/4a379d80) terhadap BorneoGram [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa): 304 apply, 222 fail, 90 external, 214 clean. Hasilkannya dipakai ulang setelah donor/target berubah dengan `python3 tools/inventory.py --donor /path/to/inugram --target /path/to/BorneoGram --series series --out tools/inventory.json`; outputnya harus sama persis dengan file yang di-commit. Entri dengan `"ok": false` tidak terapkan teks terhadap target, dan entri dengan `external_symbols` tidak kosong tetap terapkan tetapi menambahkan simbol khas Inugram, sehingga bisa tetap gagal dikompilasi — keduanya celah yang perlu triase, bukan alasan meragukan entri lain.

Seluruh 79 patch di tiga wave disiapkan untuk tinjauan; di BorneoGram 13.5.0 ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d)) Wave A stack `4/4` dan Wave M `11/11`, sedangkan Wave BM stack `64/64` dengan `0 conflict` (23 patch di-anchor ulang atau ditulis ulang; lihat [`tools/wave-bm-report.txt`](tools/wave-bm-report.txt) dan [`docs/id/walkthrough.md`](docs/id/walkthrough.md)). Cakupan: hanya preparasi patch — BorneoGram dipertahankan read-only di sini, sedangkan build Android, uji perangkat, dan profiling heap dilakukan di mesin Anda.

## Menerapkan patch

Periksa batch pertama di salinan scratch — target tetap read-only — dengan `python3 tools/check_batch.py`, alat utama:

```sh
cd /path/to/patch-tg
python3 tools/check_batch.py --target /path/to/BorneoGram --list waves/wave-a.txt
python3 tools/check_batch.py --target /path/to/BorneoGram --patch-dir patches/mercurygram --list waves/wave-m.txt
python3 tools/check_batch.py --target /path/to/BorneoGram --patch-dir patches/borneo --list waves/wave-bm.txt
```

Alat ini murni Python standar (tanpa dependensi): mencetak ringkasan yang sama, menulis `batch-report.json` yang sama, dan keluar 0 tanpa konflik atau 2 bila ada konflik. Alat ini tidak pernah menulis ke target; semua penyusunan bertumpuk terjadi di salinan scratch.

Prasyarat: checkout BorneoGram 13.5.0 yang **bersih** ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d), yang harus muncul dari `git log -1`), git, JDK 17, dan Android SDK. Patch membawa baris konteks persis dari checkout itu. 13.5.0 mengubah `MessageObject.isDocument()` menjadi `getDocumentFast()` dan menamai banyak jenis `TLRPC.*` generik menjadi `TLGen_*` (mis. `TLRPC.Dialog` → `TLGen_Dialog`), sehingga patch yang ditulis terhadap 13.4.0–13.4.4 butuh salinan yang sudah beradaptasi di repo ini; patch `12` dan sesudahnya tidak menumpuk di 13.4.0–13.4.3, dan revisi 13.4.4 patch `12` sudah digantikan di sini.

```sh
PATCH_ROOT=/path/to/patch-tg
cd /path/to/BorneoGram
git status --porcelain          # harus kosong
```

Setiap wave punya manifes di `waves/`; terapkan **berurutan**, `wave-a` → `wave-m` → `wave-bm`:

```sh
apply_wave() {
  dir=$1; list=$2
  while IFS= read -r name; do
    case "$name" in ''|'#'*) continue ;; esac
    name=${name#inugram/}
    git apply --whitespace=nowarn "$PATCH_ROOT/$dir/$name" || { echo "stopped at $dir/$name"; return 1; }
  done < "$PATCH_ROOT/$list"
}

apply_wave patches/inugram     waves/wave-a.txt &&
apply_wave patches/mercurygram waves/wave-m.txt &&
apply_wave patches/borneo      waves/wave-bm.txt
```

Untuk dry-run lebih dulu, tambah `--check` alih-alih menerapkan:

```sh
git apply --check "$PATCH_ROOT/patches/borneo/01-settings-prefs.patch"
```

Build dan instal:

```sh
./gradlew TMessagesProj_App:assembleAfatDebug
adb install -r TMessagesProj_App/build/outputs/apk/afat/debug/*.apk
```

Untuk varian universal (satu APK untuk empat ABI), opsi Docker, persiapan logo/adaptive icon, dan cara mengukur/mengurangi ukuran APK, lihat [docs/id/build-universal.md](docs/id/build-universal.md). Dokumen itu tidak menjalankan build; ikuti perintahnya di mesin Anda dan catat hasilnya di `docs/id/walkthrough.md`.

Patch `25` mengubah `TMessagesProj/jni/Defines.h`, sehingga pustaka native dibangun ulang sebagai bagian dari run Gradle — jangan dilewati dengan memakai direktori build yang lebih lama.

Patch `64-no-huawei.patch` menghapus `include ':TMessagesProj_AppHuawei'` dari `settings.gradle`, repository/classpath buildscript Huawei dari `build.gradle` root, dan task/output salinan Huawei dari `Dockerfile`. Build regular `:TMessagesProj_App:assembleAfatRelease` dan `:TMessagesProj_AppStandalone:assembleAfatStandalone` tidak diubah; terapkan `64` sebelum build bila APK Huawei tidak diinginkan.

Setelah terpasang, buka **Settings → BorneoGram** untuk 48 switch global (Interface, Chats, Privacy, Secret chats), dan menu **⋮** chat untuk dua aksi per chat (*Always spoiler media*, *Delete after send*). Tabel switch lengkap beserta kunci dan default ada di [`patches/borneo/README.md`](patches/borneo/README.md).

Batalkan semuanya (patch menambah file baru, jadi `checkout` saja tidak cukup):

```sh
git checkout -- .
git clean -fd TMessagesProj/src
```

Catatan:

- Layar pengaturan adalah `BorneoSettingsActivity`; nilai disimpan per akun di preferensi akun itu sendiri.
- Bila apply berhenti, patch yang gagal menyebut berkas dan hunknya. Bandingkan versi tree: `git -C /path/to/BorneoGram log -1` seharusnya [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa) update to 13.5.0 (7494).
- `tools/check_batch.py` mereproduksi penyusunan bertumpuk di salinan scratch tanpa menyentuh BorneoGram; lihat perintah di atas.

## Committing

Kerjakan di repo ini; BorneoGram tetap read-only. Jalankan pemeriksaan batch untuk wave yang Anda sentuh (lihat "Menerapkan patch"), tinjau diff, lalu commit di `main` dan publikasikan lewat remote SSH (`git@github.com:notfitra/patch-tg.git`):

```sh
cd /path/to/patch-tg
git status --short
git diff --stat
git add <berkas yang berubah>
git commit -m "patch-tg: <ringkasan perubahan>"
git push origin main
```

Verifikasi push sampai:

```sh
git status -sb        # harapan: ## main...origin/main
git log --oneline -1
```

Aturan:

- Jangan pernah amend atau menulis ulang commit yang sudah ada di `origin/main`; buat commit baru, dan jangan force-push `main`.
- Jangan mengubah `remote.origin.url` atau menambah remote — remote SSH yang ada adalah target.
- Tidak ada dependensi baru: alat tetap bebas dependensi Python (hanya standar).
- Kerja dokumentasi tidak mengedit file patch atau donor; `tools/inventory.json` dihasilkan ulang dengan `tools/inventory.py` hanya saat donor/target/series berubah.

Bila `git push` berhenti di autentikasi, periksa kuncinya dengan `ssh -T git@github.com`; jangan mengubah URL repo sebagai jalan keluar.

## Repositories

- [BorneoGram](https://github.com/notfitra/BorneoGram) — klien dasar yang ditargetkan patch ini (tetap read-only di sini); HEAD [`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d), Telegram 13.5.0 (7494)
- [Mercurygram](https://github.com/Mercurygram/Mercurygram) — donor Wave M; HEAD lokal [`7d6969498`](https://github.com/Mercurygram/Mercurygram/commit/7d6969498) (`[MG] add Simplified Chinese translation`), bersih, dan 11 commit-nya tetap stack 11/11
- [Momogram](https://github.com/im030/Momogram) — donor ide untuk Wave BM 17 dan 20–24; HEAD lokal [`dfb0c8f1e`](https://github.com/im030/Momogram/commit/dfb0c8f1e) (`misc: relicense`), bersih
- [Inugram](https://github.com/teidesu/inugram) — donor Wave A dan rujukan set patch; HEAD lokal [`4a379d80`](https://github.com/teidesu/inugram/commit/4a379d80) (`changelog and strings`), bersih; Wave A stack 4/4 di 13.5.0
- [Telegram X](https://github.com/TGX-Android/Telegram-X) — rujukan saja (klien Kotlin/TDLib; HEAD lokal [`85316ba2`](https://github.com/TGX-Android/Telegram-X/commit/85316ba2)). Tema per-akun dan pengikatan key wallpaper-nya menginspirasi patch 61–62; tidak ada kode X yang bisa diterapkan ke BorneoGram
- [patch-tg](https://github.com/notfitra/patch-tg) — repo ini
