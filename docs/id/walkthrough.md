# Log walkthrough — patch-tg (Bahasa Indonesia)

Catatan bahasa: entri pertama log ini ditulis dalam bahasa Inggris dan dipertahankan apa adanya di `docs/en/walkthrough.md`; bagian ini memuat entri dari `2026-12-02 04:28 CET` sampai akhir, termasuk entri baru ini. File ini append-only: tambahkan entri bertanggal di bagian akhir, jangan mengganti atau menghapus entri lama.

## 2026-12-02 04:28 CET — rencana patch dan harness verifikasi

### Permintaan

Menyusun rencana pembuatan patch di `patch-tg` (uraian di [`feature-client.md`](feature-client.md), riwayat di [`walkthrough.md`](walkthrough.md)), dengan target patch untuk BorneoGram tanpa menyentuh kodenya.

### Tindakan

1. Menulis [`plan.md`](plan.md): tujuan/non-tujuan, fakta terukur, batasan, tabel tugas T1–T7 (id, dependensi, write scope, done check), kriteria penerimaan, dan Review Focus.
2. Menulis [`tools/inventory.py`](../../tools/inventory.py) (klasifikasi patch: apply-check + simbol khusus donor) dan [`tools/check_batch.py`](../../tools/check_batch.py) (uji komposisi berurutan di salinan scratch, target hanya dibaca).
3. Menulis [`waves/wave-a.txt`](../../waves/wave-a.txt): 9 patch lifecycle untuk Wave A.
4. Menambahkan bagian 8 "Backlog patch" pada [`feature-client.md`](feature-client.md) sebagai uraian per kandidat.
5. Tidak menyalin 7 patch Wave A yang belum ada, tidak membuat helper preferensi, dan tidak menulis patch fitur. Ketiganya tetap tugas T3/T5/T6 yang menunggu keputusan.

### Verifikasi

- `inventory.py` mencetak: `475 total, 376 apply, 99 fail, 142 external, 234 clean` (bugfix 218/266, debloat 36/38, feature 101/141, hooks 12/14, misc 9/16). Laporan: [`tools/inventory.json`](../../tools/inventory.json).
- `check_batch.py --list waves/wave-a.txt` mencetak: `9/9 stacked, 0 conflict, 0 external refs`, exit 0.
- Sebelumnya, 234 patch bersih juga diuji berurutan: `234/234` tanpa konflik. Ini fakta kelayakan mekanis, bukan bukti kompilasi.
- BorneoGram tidak ditulis sama sekali; pemeriksaan `git status --porcelain --untracked-files=all`, `git diff --exit-code`, dan `git diff --cached --exit-code` kosong.
- Build Android, uji perangkat, dan profiling heap belum dilakukan dan tetap menjadi tugas pengguna.

### Terbuka

- [`plan.md`](plan.md) berstatus draft; menunggu persetujuan sebelum T3–T7 dikerjakan.
- 142 patch ber-`InuConfig` membutuhkan adaptasi (T5) sebelum bisa dipakai.
- `feature/id-in-profile.patch` gagal apply-check; perlu penulisan ulang, bukan penyalinan.

## 2026-12-02 04:33 CET — Wave A dilengkapi (9 patch)

### Tindakan

1. Menyalin 7 patch lifecycle sisanya dari `inugram/patches/bugfix/` ke [`patches/inugram/`](../../patches/inugram/); kesembilan berkas kini byte-identik dengan donor (SHA-256 dicek per berkas).
2. [`waves/wave-a.txt`](../../waves/wave-a.txt) diubah memakai path terpaket (`inugram/...`) dan urutan terapkan dicatat di dalamnya.
3. [`tools/check_batch.py`](../../tools/check_batch.py) diperbaiki: entri manifest dicari lebih dulu di [`patches/`](../../patches/) lokal, lalu di donor; `--donor` kini opsional. Diuji ulang, bukan diasumsikan.
4. [`patches/inugram/README.md`](../../patches/inugram/README.md) ditulis ulang: tabel 9 patch, provenance, batasan verifikasi, dan perintah apply.
5. [`feature-client.md`](feature-client.md) bagian 8.1 diperbarui: deskripsi tiap patch disesuaikan dengan isi diff sebenarnya dan status menjadi `siap build`.
6. [`plan.md`](plan.md): status pelaksanaan T1–T3 dicatat; T4–T7 belum dimulai.

### Verifikasi

- `check_batch.py --target /home/fitra/BorneoGram --list waves/wave-a.txt` → `9/9 stacked, 0 conflict, 0 external refs`, exit 0, memakai berkas dari [`patches/inugram/`](../../patches/inugram/).
- `git apply --check` per patch untuk kesembilan berkas: semuanya OK.
- SHA-256 ringkas: `article-sheet-observers-leak 74e8c8c8e28954c5`, `chat-avatar-leak cb53a08b92af2cdb`, `chat-reply-line-leak e893588bdc71792a`, `launch-activity-leaks a8851236a88d9b86`, `photo-viewer-leaks 7c60fcab9c589691`, `reaction-overlay-fragment-leak afcb3d34b25470ae`, `story-viewer-leaks 38817ce25593969c`; dua patch sebelumnya tidak berubah (`d0af5a46...`, `c2afcb6a...`).
- BorneoGram tetap bersih: `git status --porcelain --untracked-files=all`, `git diff --exit-code`, `git diff --cached --exit-code` kosong.

### Catatan untuk build pengguna

`reaction-overlay-fragment-leak` adalah patch yang paling perlu diawasi: ia menambah state statis `activeOverlays` dan menyentuh `ChatActivity.java`. Uji minimal: destroy → buka ulang chat, rotasi saat overlay aktif, pindah akun. Build dan profiling belum dijalankan di sini.

## 2026-12-02 04:45 CET — rekomendasi fitur Inugram dan Mercurygram

### Tindakan

1. Menambahkan [`feature-client.md`](feature-client.md) bagian 9 (rekomendasi lanjutan dari Inugram) dan bagian 10 (Mercurygram).
2. Membuat [`waves/wave-b-candidate.txt`](../../waves/wave-b-candidate.txt) (12 fitur Inugram Tier A) dan `waves/wave-m-candidate.txt` (10 commit Mercurygram).
3. Menyiapkan `candidates/mercurygram/` berisi 10 patch hasil `format-patch` plus README provenance. Statusnya kandidat, bukan paket disetujui.
4. [`tools/check_batch.py`](../../tools/check_batch.py) ditambah opsi `--patch-dir`; juga diperbaiki agar path patch selalu absolut (sebelumnya gagal bila `--patch-dir` relatif).
5. UnifiedPush dan seluruh transport notifikasi dikeluarkan eksplisit dari backlog sesuai keputusan pengguna; notifikasi tetap jalur resmi client.

### Verifikasi

- Wave B kandidat: `12/12 stacked, 0 conflict, 0 external refs`.
- Wave M kandidat: `10/10 stacked, 0 conflict, 0 external refs`.
- Wave A diuji ulang setelah perubahan tool: masih `9/9 stacked`, tidak ada regresi.
- Portabilitas Mercurygram diukur: 107 commit di atas leluhur bersama 13.3.1, **17 lolos `apply --check`**, 90 konflik. Dari 17, 7 berupa dokumentasi/build/push dan tidak dipakai.
- BorneoGram tetap bersih (`git status --porcelain --untracked-files=all` kosong). Tidak ada build Android.

### Catatan

- `feature/id-in-profile.patch` (Inugram) gagal apply; padanannya di Mercurygram ([`618f4f497`](https://github.com/Mercurygram/Mercurygram/commit/618f4f497)) lolos dan dipakai sebagai kandidat pengganti.
- `mg-all-recent-stickers` bertumpang tindih dengan `all-recent-stickers` Inugram; hanya satu yang boleh dipakai.
- Kandidat Mercurygram belum disalin ke [`patches/`](../../patches/); itu menunggu keputusan setelah Wave A dibuild.

## 2026-12-02 17:12 CET — Wave M dipaketkan, dua port manual ditulis

### Tindakan

1. Memindahkan 10 patch Mercurygram dari `candidates/mercurygram/` ke [`patches/mercurygram/`](../../patches/mercurygram/); hash tiap berkas cocok, direktori `candidates/` dihapus. Manifest menjadi [`waves/wave-m.txt`](../../waves/wave-m.txt).
2. Menulis dua patch baru di [`patches/borneo/`](../../patches/borneo/), bukan menyalin commit:
   - `hide-premium-promo.patch` (dari [MG 8cc7236d1](https://github.com/Mercurygram/Mercurygram/commit/8cc7236d1)): menambah `org/telegram/messenger/borneo/BorneoConfig.java` dengan `hidePremiumPromo = true`, lalu memasang guard di 6 kondisi pada `DialogsActivity`, `ProfileActivity`, `SettingsActivity`. Layar pengaturan MG dan `MgAccountConfig` tidak dibawa.
   - `char-counter.patch` (dari [MG 276ca0acb](https://github.com/Mercurygram/Mercurygram/commit/276ca0acb)): menambah `org/telegram/ui/Components/BorneoCharCounter.java` (`enabled = true`) dan satu panggilan di `ChatActivityEnterView.afterTextChanged`, memakai `codePointCount` yang sudah dihitung di sana.
3. [`tools/check_batch.py`](../../tools/check_batch.py) diperbaiki agar berkas yang dibuat oleh patch tidak dianggap hilang di target (sebelumnya keluar dengan "target file missing").
4. Menambah [`patches/borneo/README.md`](../../patches/borneo/README.md), memperbarui [`README.md`](../../README.md) root, [`plan.md`](plan.md), [`feature-client.md`](feature-client.md) bagian 11, dan README Mercurygram.

### Verifikasi

- Wave M: `10/10 stacked, 0 conflict, 0 external refs`.
- Wave BM: `2/2 stacked, 0 conflict, 0 external refs`.
- Ketiga wave sekaligus (21 patch): `21/21 stacked, 0 conflict, 0 external refs`.
- Isi hasil terapan diperiksa langsung di scratch: `BorneoConfig.java` dan `BorneoCharCounter.java` terbuat, guard muncul 3x di masing-masing dari tiga berkas UI, dan hook `BorneoCharCounter.update(...)` ada di baris 8670 `ChatActivityEnterView.java` versi scratch.
- Keseimbangan kurawal/kurung berkas hasil edit: seimbang. **Kompilasi tidak dijalankan** — `javac`, `java`, dan `gradle` tidak tersedia.
- BorneoGram tetap bersih; tidak ada build atau uji perangkat.

### Catatan

- Kedua port default **aktif**. Mengubah menjadi opt-in cukup mengganti nilai awal flag menjadi `false`.
- Belum ada sakelar di UI; itu pekerjaan T5 (preferensi nyata + baris pengaturan).
- Perilaku runtime penghitung karakter saat berbagi slot dengan `captionLimitView` perlu diuji di perangkat.

## 2026-12-02 18:01 CET — toggle di app untuk dua fitur yang diport

### Permintaan

Membuat versi toggle untuk setiap fitur yang dipatch, dengan menu **BorneoGram** di Settings seperti menu Mercurygram di donor, supaya pengguna bisa menyalakan/mematikan sendiri tanpa mengubah kode.

### Tindakan

1. Menulis ulang Wave BM menjadi empat patch berurutan di [`patches/borneo/`](../../patches/borneo/):
   - [`01-settings-prefs.patch`](../../patches/borneo/01-settings-prefs.patch) — `org.telegram.utils.settings.BorneoSettings` dengan dua `BooleanSetting` (`borneo_hide_premium_promo`, `borneo_char_counter`), default `true`. Memakai mekanisme `BooleanSetting` yang sudah ada, sehingga tersimpan di preferensi `mainconfig`.
   - [`02-settings-screen.patch`](../../patches/borneo/02-settings-screen.patch) — `org.telegram.ui.BorneoSettingsActivity extends UniversalFragment` (pola `HeaderSettingsActivity`) dengan dua baris `UItem.asCheck`, plus baris **BorneoGram** (id 40) di `SettingsActivity` dan `case 40` untuk membukanya.
   - [`03-hide-premium-promo.patch`](../../patches/borneo/03-hide-premium-promo.patch) — guard di 6 kondisi memakai `BorneoSettings.hidePremiumPromo.get()`.
   - [`04-char-counter.patch`](../../patches/borneo/04-char-counter.patch) — `BorneoCharCounter` membaca `BorneoSettings.showCharCounter.get()`; hook di `ChatActivityEnterView` tidak berubah.
2. Menghapus dua patch lama (`hide-premium-promo.patch`, `char-counter.patch`) yang memakai flag statis; keduanya belum pernah diterapkan sehingga aman diganti.
3. Memperbarui [`waves/wave-bm.txt`](../../waves/wave-bm.txt), README root, [`patches/borneo/README.md`](../../patches/borneo/README.md), dan [`feature-client.md`](feature-client.md) bagian 11.

### Verifikasi

- `apply --check` keempat patch: lolos, berurutan.
- Wave BM: `4/4 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 4 = 23 patch): `23/23 stacked, 0 conflict`.
- Isi hasil terapan dibaca balik di scratch: `BorneoSettings.java` dan `BorneoSettingsActivity.java` terbuat, guard 3× di masing-masing dari tiga berkas UI, baris Settings ada di baris 838, `case 40` memanggil `BorneoSettingsActivity`, dan `BorneoCharCounter` memakai `showCharCounter.get()`.
- **Kompilasi tetap belum dijalankan** — tidak ada JDK/Gradle/SDK. BorneoGram bersih.

### Catatan

- Default tetap aktif; opt-in cukup mengubah argumen default di [`01-settings-prefs.patch`](../../patches/borneo/01-settings-prefs.patch).
- Label layar sengaja literal (tanpa string resource) agar patch tidak berkonflik dengan pembaruan terjemahan.
- Refresh daftar Settings setelah toggle, dan perilaku penghitung saat bertabrakan dengan `captionLimitView`, masih perlu uji perangkat.

## 2026-12-02 18:43 CET — Wave BM diperluas: 10 patch, 8 toggle

### Permintaan

Menerapkan tier Murah (1 berkas), Murah–sedang (2 berkas), dan Sedang; paket 6 fitur yang disarankan; ambil dari Inugram bila lebih murah.

### Tindakan

1. [`01-settings-prefs.patch`](../../patches/borneo/01-settings-prefs.patch) diperluas dari 2 menjadi 8 `BooleanSetting`.
2. [`02-settings-screen.patch`](../../patches/borneo/02-settings-screen.patch) ditulis ulang: layar BorneoGram dengan tiga seksi (Interface, Privacy, Secret chats) dan 8 baris centang.
3. Enam patch fitur baru, semuanya dengan toggle:
   - [`05-keep-drafts-local.patch`](../../patches/borneo/05-keep-drafts-local.patch) — [Inugram `debloat/cloud-drafts`](https://github.com/teidesu/inugram/blob/main/patches/debloat/cloud-drafts.patch) (1 baris) dipasangi `keepDraftsLocal`.
   - [`06-open-links-in-browser.patch`](../../patches/borneo/06-open-links-in-browser.patch) — [MG 14bb29ec2](https://github.com/Mercurygram/Mercurygram/commit/14bb29ec2); tiga titik masuk `ChatActivity` mengirim `tryTelegraph=false`, guard pada cached-page intercept.
   - [`07-secret-chat-accessibility.patch`](../../patches/borneo/07-secret-chat-accessibility.patch) — [MG c04c0cc1a](https://github.com/Mercurygram/Mercurygram/commit/c04c0cc1a); helper `hideMessagesFromAccessibility()` + hook `onResume`.
   - [`08-new-chats-as-secret.patch`](../../patches/borneo/08-new-chats-as-secret.patch) — [MG 4b6d6c5f6](https://github.com/Mercurygram/Mercurygram/commit/4b6d6c5f6); `createSecretChat` pada bundle `ContactsActivity`.
   - [`09-confirm-internal-links.patch`](../../patches/borneo/09-confirm-internal-links.patch) — [Inugram `feature/confirm-internal-links`](https://github.com/teidesu/inugram/blob/main/patches/feature/confirm-internal-links.patch); `shouldShowUrlInAlert` + `showOpenUrlAlert`.
   - [`10-hide-translate-bar.patch`](../../patches/borneo/10-hide-translate-bar.patch) — [MG f5716f321](https://github.com/Mercurygram/Mercurygram/commit/f5716f321); `TranslateController.isTranslateBarHidden()` + dua titik di `ChatActivity`.
4. Patch lama 03/04 diregenerasi dalam urutan commit yang sama; nama berkas kini bernomor agar urutan apply eksplisit.

### Verifikasi

- Wave BM: `10/10 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 10 = 29): `29/29 stacked, 0 conflict`.
- Isi hasil terapan diperiksa di scratch: draft 1 titik; open-links 4; accessibility 4 + helper; translate 2 + metode controller; secret compose 1; internal links 2 berkas; 8 baris centang; 3 seksi.
- **Kompilasi belum dijalankan** (tanpa JDK/Gradle/SDK). BorneoGram bersih.

### Catatan

- Tier 2-berkas yang tersisa (stories, Live Photos, global search, font sistem, tab All Chats, folder awal) dan tier Sedang (proximity, tracking URL, link preview, izin stiker, AI) belum dipaketkan; rinciannya di [`feature-client.md`](feature-client.md) §11.3.
- Default: dua fitur unggulan aktif, enam lainnya opt-in.

## 2026-12-02 19:01 CET — Wave BM 14 patch, 12 toggle

### Tindakan

1. Menambah empat fitur bertoggle:
   - [`11-hide-stories.patch`](../../patches/borneo/11-hide-stories.patch) — [Inugram `debloat/hide-stories`](https://github.com/teidesu/inugram/blob/main/patches/debloat/hide-stories.patch); mematikan `onlySelfStories`, memaksa bar stories tersembunyi, dan `StoriesController.hasStories()` mengembalikan false.
   - [`12-disable-motion-photos.patch`](../../patches/borneo/12-disable-motion-photos.patch) — [Inugram `debloat/motion-photos`](https://github.com/teidesu/inugram/blob/main/patches/debloat/motion-photos.patch); `MediaController.PhotoEntry.isLivePhoto()`/`isLivePhotoLoaded()` dan `MessageObject.isLivePhoto()`/`isDocument()`.
   - [`13-disable-global-search.patch`](../../patches/borneo/13-disable-global-search.patch) — [MG ef763496e](https://github.com/Mercurygram/Mercurygram/commit/ef763496e); `setAllowGlobalResults(false)` agar pencarian hanya lokal.
   - [`14-disable-proximity-sensor.patch`](../../patches/borneo/14-disable-proximity-sensor.patch) — [MG 5ac8a6f85](https://github.com/Mercurygram/Mercurygram/commit/5ac8a6f85); `startRaiseToEarSensors()` keluar lebih awal.
2. Menambah empat `BooleanSetting` dan empat baris centang; total 12 setting dan 12 baris.
3. Memperbaiki [`tools/check_batch.py`](../../tools/check_batch.py): patch yang mengedit berkas hasil patch sebelumnya tidak lagi dianggap konflik saat dicek sendiri terhadap target; hasilnya dilaporkan sebagai "depend on earlier patches" dan diverifikasi lewat urutan stack.
4. Menulis ulang [`patches/borneo/README.md`](../../patches/borneo/README.md) (14 patch, tabel switch, alasan tujuh fitur belum diport), serta memperbarui [`feature-client.md`](feature-client.md) §11, README root, dan [`plan.md`](plan.md).

### Verifikasi

- Wave BM: `14/14 stacked, 0 conflict, 0 external refs, 7 depend on earlier patches`.
- Ketiga wave (9 + 10 + 14 = 33): `33/33 stacked, 0 conflict`.
- Isi hasil terapan dicek di scratch: stories 3 titik, motion photos 4 titik, global search 1, proximity 1, 12 baris centang, 12 setting.
- **Kompilasi belum dijalankan**; tidak ada JDK/Gradle/SDK. BorneoGram bersih.

### Catatan untuk pengguna

"Build" yang dimaksud adalah mengompilasi APK di komputer pengguna (Android Studio/Gradle), bukan build patch. Di sini hanya tersedia `git apply --check` dan uji komposisi.

## 2026-12-02 19:17 CET — penulisan ulang: URL cleaner, AI toggle, ringkasan Instant View

### Permintaan

Menulis ulang empat hal: Tab All Chats, pembersih tracking URL, pisah izin stiker (termasuk inline bot dan games), serta toggle AI editor + AI summary; ringkasan Instant View diambil dari Momogram.

### Tindakan

1. [`15-strip-tracking.patch`](../../patches/borneo/15-strip-tracking.patch) — `MgUrlCleaner` disalin menjadi `org/telegram/messenger/borneo/BorneoUrlCleaner` (323 baris), `enabled()` diganti `BorneoSettings.stripTrackingParams`. Dipasang di lima titik: dua `addToClipboard`, `Browser.openUrl`, paste `EditTextCaption`, dan teks share `LaunchActivity`.
2. [`16-disable-ai-features.patch`](../../patches/borneo/16-disable-ai-features.patch) — gerbang `showAiButton()` di `ChatActivityEnterView`, `ChatAttachAlert`, `CaptionPhotoViewer`, plus tiga cabang ringkasan di `TranslateController` (`isSummarizable`, permintaan on-screen, terjemahan ringkasan).
3. [`17-hide-iv-ai-summary.patch`](../../patches/borneo/17-hide-iv-ai-summary.patch) — diadaptasi dari [Momogram d79a61003](https://github.com/im030/Momogram/commit/d79a61003) ke model blok `TL_iv` 13.4.0: helper `isCocoonSummary()` menelusuri `RichText.texts` dan mencari teks berakhiran `Cocoon AI Summary`; blok itu dilewati saat toggle aktif.
4. Menambah enam `BooleanSetting` dan baris centang; total 15 setting dan 15 baris.

### Tidak dikerjakan, dengan alasan

- **Tab All Chats** — `FilterTabsView.showAllChatsTab` yang diubah commit MG tidak ada di 13.4.0; tab sudah pindah ke model folder `MainTabsActivity`. Menyembunyikan tab folder default mengubah semantik `folderId 0`, jadi perlu desain baru.
- **Pisah izin stiker** — bisa: `TL_chatBannedRights` sudah punya `send_gifs`/`send_games`/`send_inline`. Tapi butuh UI hak akses `ChatRightsEditActivity` + `ChatUsersActivity` (~80 baris, tujuh berkas), jadi wave tersendiri.

### Verifikasi

- Wave BM: `17/17 stacked, 0 conflict, 0 external refs, 9 depend on earlier patches`.
- Ketiga wave (9 + 10 + 17 = 36): `36/36 stacked, 0 conflict`.
- Isi terapan dicek di scratch: URL cleaner 5 titik + kelas 323 baris, tombol AI 3, cabang ringkasan 3, blok Instant View 1, 15 baris centang, 15 setting.
- **Kompilasi belum dijalankan**; BorneoGram bersih.

## 2026-12-02 19:34 CET — pisah izin stiker; Tab All Chats dihentikan

### Tindakan

1. [`18-split-sticker-permissions.patch`](../../patches/borneo/18-split-sticker-permissions.patch) (tujuh berkas):
   - `ChatObject`: `ACTION_SEND_GIFS/GAMES/INLINE`, pemetaan hak, serta `canSendGifs/canSendGames/canSendInline`.
   - `SendMessagesHelper`: pengecekan jalur kirim memakai izin terpisah; penghapusan atribut animasi memakai `canSendGifs`.
   - `MentionsAdapter`: gate inline memakai `canSendInline`.
   - `ChatRightsEditActivity`: tiga baris hak tambahan (GIFs, Games, Inline bots), id view 49–51, hitungan `/13`, dan `isExpandableSendMediaRow`.
   - `ChatEditActivity`: hitungan izin default +3.
   - Semua di belakang `BorneoSettings.splitStickerPermissions`; saat mati, baris gabungan berperilaku seperti upstream.
2. Tab All Chats **tidak** dikirim: `FilterTabsView` 13.4.0 tidak punya `showAllChatsTab` maupun `selectTabWithStableId`, dan cabang tanpa folder mereset `viewPages[0].selectedType` ke `getDefaultTabId()` yang mengandaikan tab default ada. Perubahan setengah jadi akan merusak paging folder.

### Verifikasi

- Wave BM: `18/18 stacked, 0 conflict, 0 external refs, 10 depend on earlier patches`.
- Ketiga wave (9 + 10 + 18 = 37): `37/37 stacked, 0 conflict`.
- Isi terapan: ChatObject 3 helper + 4 case, SendMessagesHelper 5 titik, MentionsAdapter 2, ChatRightsEditActivity 19 referensi baris baru, 16 baris centang, 16 setting.
- **Kompilasi belum dijalankan**. BorneoGram bersih.

### Catatan

- Layar izin default (`ChatUsersActivity`) masih memakai toggle gabungan; editor per-pengguna sudah dipisah.

## 2026-12-02 19:52 CET — Mercurygram di-clone ulang, diperiksa

### Temuan

- HEAD baru [`81c1adee4`](https://github.com/Mercurygram/Mercurygram/commit/81c1adee4), basis tetap Telegram 13.3.1, jumlah commit di atas leluhur bersama tetap 107. Tidak ada fitur baru.
- Pohon kerja berbeda dari yang dianalisis sebelumnya hanya di satu commit: [`a22e41fe9`](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9) ("fix upstream slowdowns on large accounts"), yang kini menambah `MgUnreadCounterChats` dan menyentuh `MessagesStorage`. Sebelumnya commit itu [`fc6f8d4ee`](https://github.com/Mercurygram/Mercurygram/commit/fc6f8d4ee) dengan isi lebih pendek.
- Seluruh SHA lama yang dikutip di dokumen ([`8cc7236d1`](https://github.com/Mercurygram/Mercurygram/commit/8cc7236d1), [`276ca0acb`](https://github.com/Mercurygram/Mercurygram/commit/276ca0acb), [`14bb29ec2`](https://github.com/Mercurygram/Mercurygram/commit/14bb29ec2), [`c04c0cc1a`](https://github.com/Mercurygram/Mercurygram/commit/c04c0cc1a), [`4b6d6c5f6`](https://github.com/Mercurygram/Mercurygram/commit/4b6d6c5f6), [`f5716f321`](https://github.com/Mercurygram/Mercurygram/commit/f5716f321), [`ef763496e`](https://github.com/Mercurygram/Mercurygram/commit/ef763496e), [`5ac8a6f85`](https://github.com/Mercurygram/Mercurygram/commit/5ac8a6f85), [`be0bb65e7`](https://github.com/Mercurygram/Mercurygram/commit/be0bb65e7), [`cc89756b0`](https://github.com/Mercurygram/Mercurygram/commit/cc89756b0), [`ab14b6c53`](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53), dan seterusnya) masih ada di repo, jadi provenance patch tidak berubah.

### Tindakan

1. Menguji [`a22e41fe9`](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9) terhadap BorneoGram per berkas: semua berkas kode lolos `apply --check`, hanya [`README.md`](../../README.md) yang gagal.
2. Memaketkannya sebagai patch opsional `patches/borneo/optional/large-account-performance.patch` dengan nama paket diganti ke `org.telegram.messenger.borneo` (`BorneoDownloadStall`, `BorneoUnreadCounterChats`), README dan tes Kotlin dibuang.
3. Menambah `patches/borneo/optional/README.md` dan `waves/wave-bm-perf.txt`.

### Verifikasi

- Patch opsional berlaku sendiri pada BorneoGram 13.4.0.
- Wave BM tetap `18/18 stacked`.
- Wave A + M + BM + patch opsional: `38/38 stacked, 0 conflict, 0 external refs`.
- Isi terapan dicek: `BorneoDownloadStall` dipakai `FileLoaderPriorityQueue`, `BorneoUnreadCounterChats` dipakai `MessagesStorage`, tidak ada sisa `it.belloworld`.
- **Kompilasi dan pengukuran performa belum dijalankan.**

### Catatan

- Patch ini bukan toggle dan mengubah perilaku "mark all as read" serta query SQL; perlu build dan akun besar untuk menilai.
- Urutan: Wave BM dulu, baru patch ini, karena keduanya menyentuh `DialogsActivity`.

## 2026-12-02 20:05 CET — patch performa masuk Wave BM sebagai #19

### Tindakan

1. `patches/borneo/optional/large-account-performance.patch` dipindah menjadi [`patches/borneo/19-large-account-performance.patch`](../../patches/borneo/19-large-account-performance.patch); direktori `optional/` dihapus dan catatannya menjadi [`patches/borneo/PERFORMANCE.md`](../../patches/borneo/PERFORMANCE.md).
2. [`waves/wave-bm.txt`](../../waves/wave-bm.txt) kini berisi 19 patch; `waves/wave-bm-perf.txt` dihapus.
3. README Wave BM, README root, dan [`feature-client.md`](feature-client.md) §11 diperbarui: 19 patch, 38 total.

### Verifikasi

- Wave BM: `19/19 stacked, 0 conflict, 0 external refs`.
- Ketiga wave: `38/38 stacked, 0 conflict`.
- Patch 19 tidak punya toggle; ia mengubah storage, query SQL, dan perilaku mark-all-as-read.
- **Kompilasi dan pengukuran performa belum dijalankan.**

## 2026-12-02 20:25 CET — Momogram: tiga fitur diport, patch 20–22

### Pemeriksaan Momogram

- Basis 13.2.2, struktur fork sendiri; 246 commit `feat:`, hanya 2 yang lolos `apply --check` ke BorneoGram.
- Kesimpulan: Momogram donor ide, bukan donor patch.

### Tindakan

1. `20-group-thousands` — dari [`0217a8a68`](https://github.com/im030/Momogram/commit/0217a8a68): `formatShortNumber` mengembalikan `formatNumber(number, ',')` saat toggle aktif, bukan pembulatan K/M.
2. `21-hide-chatlist-fab` — dari [`d8de1e078`](https://github.com/im030/Momogram/commit/d8de1e078): `updateFloatingButtonVisibility` memperlakukan FAB sebagai tersembunyi.
3. `22-hide-message-side-buttons` — dari [`582c27783`](https://github.com/im030/Momogram/commit/582c27783): `drawSideButton` keluar lebih awal kecuali state 4 dan 5.
4. Menambah tiga `BooleanSetting` dan baris centang; total 19 setting dan 19 baris.
5. [`feature-client.md`](feature-client.md) §12 mencatat hasil pemeriksaan Momogram dan kandidat berikutnya.

### Verifikasi

- Wave BM: `22/22 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 22 = 41): `41/41 stacked, 0 conflict`.
- Isi terapan dicek: gate di `LocaleController`, `DialogsActivity`, `ChatMessageCell`; 19 baris centang; 19 setting.
- **Kompilasi belum dijalankan.** BorneoGram bersih.

## 2026-12-02 20:40 CET — dua port Momogram: share tanpa caption, ban di join request

### Tindakan

1. [`23-share-without-caption.patch`](../../patches/borneo/23-share-without-caption.patch) — `ShareAlert`: entri ketiga di menu kirim, aktif hanya saat toggle menyala; `sendInternal(withSound, withCaption)` meneruskan `hideCaption=true` ke `SendMessagesHelper.sendMessage`.
2. [`24-ban-from-join-requests.patch`](../../patches/borneo/24-ban-from-join-requests.patch) — `MemberRequestCell`: tombol Ban di samping Approve/Dismiss; `MemberRequestsDelegate`: `onBanClicked` mengirim `channels.editBanned` dengan set larangan penuh, lalu menyembunyikan request dan menampilkan bulletin. Tombol hanya dibuat saat toggle menyala.
3. Dua `BooleanSetting` dan baris centang baru; total 21 setting dan 21 baris.

### Verifikasi

- Wave BM: `24/24 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 24 = 43): `43/43 stacked, 0 conflict`.
- Isi terapan: `shareWithoutCaption`/`withCaption` 3 titik di ShareAlert, `banFromJoinRequests` + `onBanClicked` di sel dan delegate, `MessagesController.getInputPeer(User)` memang ada.
- **Kompilasi belum dijalankan.**

### Catatan

- Tombol Ban memakai larangan penuh (view_messages, send_*, embed_links, pin, polls, invite, change_info). Perlu uji di grup nyata.
- `SendWithoutCaption` tidak ada di strings 13.4.0, jadi labelnya literal.

## 2026-12-02 20:52 CET — batas 8 akun dengan toggle; cakupan switch dicatat

### Tindakan

1. [`25-unlock-eight-accounts.patch`](../../patches/borneo/25-unlock-eight-accounts.patch) (delapan berkas):
   - `UserConfig.MAX_ACCOUNT_COUNT` 4 → 8; `MAX_ACCOUNT_DEFAULT_COUNT` tetap 3.
   - `jni/tgnet/Defines.h` 5 → 8; `ConnectionsManager.cpp` menambah instance 5–7.
   - Gate Premium pada `MainTabsActivity`, `UserInfoActivity`, `LogoutActivity` dilewati saat `unlockEightAccounts` menyala.
   - Satu `BooleanSetting` dan baris centang; total 22 setting dan 22 baris.
2. [`feature-client.md`](feature-client.md) §11.3 baru: mencatat bahwa seluruh switch bersifat instalasi, bukan per akun, dan langkah konversinya.

### Verifikasi

- Wave BM: `25/25 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 25 = 44): `44/44 stacked, 0 conflict`.
- Isi terapan: `MAX_ACCOUNT_COUNT = 8` di Java dan `Defines.h`, gate di tiga layar, 22 baris centang.
- **Kompilasi belum dijalankan**, dan build native wajib karena `Defines.h`/`ConnectionsManager.cpp` berubah.

### Catatan

- Ukuran array akun adalah compile-time, jadi menaikkan batas tidak bisa dimatikan saat runtime; yang bisa di-toggle adalah izin menambah akun keempat sampai kedelapan.

## 2026-12-02 21:08 CET — switch jadi per akun (patch 26)

### Tindakan

1. Menambah `org.telegram.utils.settings.BorneoSetting`: boolean yang disimpan di preferensi akun (`userconfing` untuk akun 0, `userconfigN` untuk lainnya), dengan `get()`/`toggle()` memakai `UserConfig.selectedAccount` dan `get(account)`/`toggle(account)` untuk pemanggil latar.
2. `BorneoSettings` ditulis ulang: 22 field bertipe `BorneoSetting`, kunci dan default tetap sama.
3. Pemanggil latar meneruskan akunnya: `MediaDataController.keepDraftsLocal`, `TranslateController.disableAiSummary` (termasuk `messageObject.currentAccount` pada `isSummarizable` statis), `SendMessagesHelper.splitStickerPermissions`.
4. Layar BorneoGram menampilkan keterangan "These switches apply to the account you are using."

### Verifikasi

- Wave BM: `26/26 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 26 = 45): `45/45 stacked, 0 conflict`.
- Isi terapan: `BorneoSetting.java` ada, 22 field memakai kelas baru, 5+3+1 pemanggil latar memakai `get(currentAccount)`/`get(messageObject.currentAccount)`, keterangan akun ada di layar.
- **Kompilasi belum dijalankan.** BorneoGram bersih.

### Catatan

- Tidak ada migrasi nilai lama dari `mainconfig`; tiap akun mulai dari default.
- `BorneoUrlCleaner` dan `BorneoCharCounter` memakai akun terpilih, sesuai konteks UI-nya.

## 2026-12-02 21:30 CET — spoiler media per chat (patch 27)

### Tindakan

1. Menambah `org.telegram.messenger.borneo.BorneoSpoilerChats`: daftar id dialog per akun, disimpan di preferensi akun (`userconfing`/`userconfigN`), dengan cache di memori.
2. `MessageObject.hasMediaSpoilers()` mengembalikan true untuk setiap pesan di chat yang terdaftar.
3. `ChatActivity`: item **"Always spoiler media"** di menu ⋮ (id 1201, ikon `formatting_spoiler`), dengan branch klik yang men-toggle dan menampilkan bulletin.
4. Tidak ada switch global: aksi per chat adalah kontrolnya.

### Verifikasi

- Wave BM: `27/27 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 27 = 46): `46/46 stacked, 0 conflict`.
- Isi terapan: kelas `BorneoSpoilerChats` ada, hook di `MessageObject`, konstanta + branch + subitem di `ChatActivity`.
- **Kompilasi belum dijalankan.** BorneoGram bersih.

### Catatan

- `formatting_spoiler` dipakai sebagai ikon karena tidak ada drawable khusus spoiler.
- Label dan bulletin memakai literal, belum ada string resource.

## 2026-12-02 22:10 CET — Inugram Tier A: 9 fitur (patch 28–37)

### Tindakan

1. `28-more-settings`: sembilan kunci baru di `BorneoSettings` + bagian **Chats** di layar BorneoGram.
2. Patch per fitur, masing-masing dengan guard switch sendiri:
   - `29` copy profile name, `30` select all chats, `31` hashtag channel tab, `32` keep peer search, `33` join-request member count, `34` reply long press, `35` HQ sticker previews, `36` user deeplink, `37` select failed messages.
3. Port dikerjakan di clone penuh BorneoGram (`scratch/wfull`), karena pohon kerja lama hanya memuat berkas yang sudah tersentuh; 46 patch wave sebelumnya diterapkan dulu sebagai baseline.

### Tidak diport (bukan lupa)

- `no-join-discuss` dan `long-tap-mention-name`: keduanya memanggil kelas `ChatHelper` yang **tidak ada** di BorneoGram 13.4.0 (`ChatObject`/`MessagesController` adalah helper aslinya). Butuh desain helper dulu.
- `double-tap-delay`: hanya membuat `DOUBLE_TAP_TIMEOUT` mutable tanpa ada yang mengisi nilainya — tidak mengubah perilaku.

### Verifikasi

- Wave BM: `37/37 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 37 = 56): `56/56 stacked, 0 conflict`.
- Isi terapan: 31 `BorneoSetting`, 31 baris `asCheck`, guard di `ChatActivity` (13), `MessageObject` (3), `GroupCreateActivity` (3), `StickerEmojiCell` (2), `LaunchActivity` (2).
- **Kompilasi belum dijalankan.** BorneoGram bersih.

## 2026-12-02 22:35 CET — Momogram murah + rescuing no-join-discuss (patch 38–43)

### Tindakan

1. `38-more-settings`: lima kunci baru (`saveToDownloads`, `loopFolders`, `switchAccountMenu`, `hideBottomTabs`, `noJoinDiscuss`).
2. Port dari Momogram:
   - `39` selalu simpan ke Downloads ([`a8f2f64b0`](https://github.com/im030/Momogram/commit/a8f2f64b0)) — dua titik di `AndroidUtilities`, tiga di `MediaController`.
   - `40` geser folder berputar ([`00c9c4652`](https://github.com/im030/Momogram/commit/00c9c4652)) — `prepareForMoving` dan cek izin swipe.
   - `41` pindah akun dari menu daftar chat ([`5f8da0a37`](https://github.com/im030/Momogram/commit/5f8da0a37)) — `maybeAddAccountsToMenu` + `ItemOptions.addProfile`, subtitle diisi nomor telepon agar tidak perlu mengubah `ItemOptions`.
   - `42` sembunyikan tab bawah ([`9a537bd2b`](https://github.com/im030/Momogram/commit/9a537bd2b)) — tinggi fade view 0 dan wrapper tab `GONE`.
3. Investigasi `ChatHelper`: kelas itu adalah **Kotlin** di Inugram (`src/fork/helpers/chat/ChatHelper.kt`) dan tidak ada padanannya di BorneoGram. Hanya `isEffectivelyInChat` yang dibutuhkan `no-join-discuss`, jadi dibuat `org.telegram.ui.BorneoChatHelper` (Java, 39 baris) berisi aturan: sudah anggota → true; switch mati → false; `join_to_send` → false; selain itu `megagroup && has_link`.
4. `43-no-join-discuss`: patch Inugram diterapkan apa adanya, lalu delapan pemanggilan `ChatHelper.isEffectivelyInChat(x)` ditulis ulang menjadi `BorneoChatHelper.isEffectivelyInChat(currentAccount, x)`.

### Kendala yang ditemukan

- Patch `41` gagal `apply-check` karena `DialogsActivity.java` tidak diakhiri newline; hunk di EOF butuh penanda `\ No newline at end of file`. Setelah penanda ditambahkan, lolos.

### Verifikasi

- Wave BM: `43/43 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 43 = 62): `62/62 stacked, 0 conflict`.
- Isi terapan: 36 `BorneoSetting`, 36 baris `asCheck`, `BorneoChatHelper` ada dengan 8 pemanggilan, guard `saveToDownloads` 2+3, `loopFolders` 2, `maybeAddAccountsToMenu` 2, `hideBottomTabs` 2.
- **Kompilasi belum dijalankan.** BorneoGram bersih.

## 2026-12-02 22:55 CET — blokir pesan widget + perbaikan switch mati (patch 44–45)

### Temuan penting

Saat memeriksa handler klik di `BorneoSettingsActivity` untuk menambah switch baru, ternyata **empat belas switch yang digambar oleh patch `28` dan `38` tidak punya `case` di `onClick`** — semuanya jatuh ke `default: return`, jadi baris tampil dan bisa ditekan tetapi nilainya tidak pernah berubah. Patch `28`/`38` hanya menambah `asCheck`, tidak menambah handler.

### Tindakan

1. `44-settings-clicks`: menambahkan `case` untuk ID 23–36 (sembilan switch Chats + lima switch Momogram), termasuk memanggil `WidgetMedia.onKillSwitch()` dan memposting `NotificationCenter.widgetBlockingChanged` untuk switch widget.
2. `45-block-widgets` (Momogram [`4accddf7f`](https://github.com/im030/Momogram/commit/4accddf7f), 6 berkas):
   - kunci `borneo_block_widgets` + baris **Block widget messages** + handler;
   - `MessageObject.isWidgetMediaBlocked()` dan lima titik pemakaian (`updateMessageText`, tipe pesan, `checkLayout`, `generateCaption`, `getDisplayRichMessage`);
   - event `NotificationCenter.widgetBlockingChanged` + penanganan di `ChatActivity` yang me-reset layout pesan widget;
   - `ChatMessageCell.isWidgetMessage()` mengembalikan false saat diblokir.
3. Teks blokir memakai literal `"Widget blocked by BorneoGram"`, bukan string resource, sesuai konvensi proyek.

### Verifikasi

- Wave BM: `45/45 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 45 = 64): `64/64 stacked, 0 conflict`.
- Isi terapan: 37 `BorneoSetting`, 37 baris `asCheck`, 37 `case ID_*`, `blockWidgets` 2 titik di `MessageObject`, 1 di `ChatMessageCell`.
- **Kompilasi belum dijalankan.** BorneoGram bersih.

## 2026-12-02 23:15 CET — hapus setelah kirim (patch 46–48)

### Desain

Fitur Momogram [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) mengirim lalu menghapus lewat menu "Delete after send" di popup kirim, dengan flag yang hanya menyala saat aksi itu dipilih. Di BorneoGram bentuk itu tidak pas karena `sendMessage()` tanpa argumen tidak ada di 13.4.0; jalan kirimnya `sendMessageInternal(...)`.

Jadi dipakai pola yang sama seperti spoiler per chat: aksi menu ⋮ per chat yang persisten.

1. `46`: `BorneoDeleteAfterSend`, daftar id dialog di preferensi akun.
2. `47`: `SendMessagesHelper.SendMessageParams` mendapat `messageObjectsListener` (`Consumer<ArrayList<MessageObject>>`) yang dipanggil setelah `updateInterfaceWithMessages`. `ChatActivityEnterView` memasang listener itu hanya bila chat ada di daftar, menyimpan id negatif di `deleteAfterSendPending`, menghapus pesan pada callback `messageReceivedByServer2`, dan membuang id itu pada `messageSendError`.
3. `48`: item **Delete after send** di menu ⋮ chat (id 1202) dengan bulletin.

### Perbaikan alat

`check_batch.py` menandai konflik bila sebuah patch gagal `apply --check` terhadap target murni, walau patch itu memang bergantung pada patch sebelumnya. Patch `48` mengubah baris yang dibuat `27`, jadi selalu dilaporkan konflik. Alat sekarang mencoba `apply --check` pada tumpukan berjalan lebih dulu; hanya bila di sana juga gagal barulah dihitung konflik. Status "depend on earlier patches" bertambah untuk kasus ini.

### Verifikasi

- Wave BM: `48/48 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 48 = 67): `67/67 stacked, 0 conflict`.
- Isi terapan: `BorneoDeleteAfterSend` ada, `messageObjectsListener` 3 titik di `SendMessagesHelper`, `deleteAfterSendPending` 4 titik di `ChatActivityEnterView`, `chat_menu_delete_after_send` 3 titik di `ChatActivity`.
- **Kompilasi belum dijalankan.** BorneoGram bersih.

## 2026-12-02 23:40 CET — sisa Mercurygram: font sistem & pratinjau tautan (patch 49–50)

### Tindakan

1. `49-system-font` (MG [`77a5b5b37`](https://github.com/Mercurygram/Mercurygram/commit/77a5b5b37), 4 berkas):
   - `org.telegram.messenger.borneo.BorneoSystemFont` memetakan kelima aset font bawaan (`rmedium`, `rextrabold`, `rmediumitalic`, `rmono`, `mw_bold`) plus `ritalic`/`rcondensedbold` ke typeface sistem;
   - `AndroidUtilities.getTypeface` mengembalikan typeface sistem lebih dulu saat switch menyala; `bold()` ikut memakai `Typeface.create(null, 500, false)` di API 28+;
   - `clearTypefaceCache()` baru, dipanggil dari handler switch, lalu aktivitas di-`recreate()` agar teks langsung berubah.
2. `50-no-link-previews` (MG [`c007ceff1`](https://github.com/Mercurygram/Mercurygram/commit/c007ceff1), 6 berkas):
   - `BorneoLinkPreview.suppressed(account)` sebagai satu-satunya predicate;
   - guard di tiga permintaan `account.getWebPagePreview`: `ChatActivity` (pencarian tautan saat menulis), `WebPageLoader` (editor polling), `BotShareSheet` (bagikan lewat bot).
   - `StoryLinkSheet` **tidak** dijaga: strukturnya berbeda di 13.4.0 dan butuh reset state internal, bukan sekadar early return.

### Tidak diambil

- **Tab All Chats** (MG [`f6060dba9`](https://github.com/Mercurygram/Mercurygram/commit/f6060dba9)): masih terhalang desain paging `FilterTabsView` 13.4.0 seperti yang sudah dicatat sebelumnya.
- **Pisah izin default `ChatUsersActivity`**: belum diselidiki pada putaran ini; kandidat untuk paket berikutnya.
- **Font size mengikuti sistem** (MG [`3ac97f037`](https://github.com/Mercurygram/Mercurygram/commit/3ac97f037)): berbeda dari "use system font"; belum diambil.

### Verifikasi

- Wave BM: `50/50 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 50 = 69): `69/69 stacked, 0 conflict`.
- Isi terapan: `BorneoSystemFont` dan `BorneoLinkPreview` ada, guard `suppressed(currentAccount)` di tiga berkas, 39 `BorneoSetting`.
- **Kompilasi belum dijalankan.** BorneoGram bersih.

## 2026-12-03 00:10 CET — tiga kandidat terakhir (patch 51–53)

### 51 — izin default grup (`ChatUsersActivity`)

Patch `18` dulu hanya membawa bagian `ChatRightsEditActivity` dari MG [`ab14b6c53`](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53); `ChatUsersActivity` (layar izin default grup) terlewat. Sekarang ditambahkan:

- tiga baris baru (GIFs, Games, Inline bots) hanya dibuat bila `borneo_split_sticker_permissions` menyala;
- label baris "Stickers & GIFs" berubah jadi "Stickers" saat menyala, label lain memakai literal;
- penghitung `x/10` menjadi `x/13`, `getSendMediaSelectedCount` menambah tiga flag, `isExpandableSendMediaRow` mencakup baris baru.

### 52 — sunting mention lewat tekan lama

Inugram memakai `ChatHelper.maybeHandleMentionLongTap` + `showInputDialog` miliknya. Yang diport:

- patch Inugram `feature/long-tap-mention-name` diterapkan apa adanya, lalu pemanggilan `ChatHelper.` diganti metode lokal `maybeHandleMentionLongTap`;
- metodenya memakai `AlertDialog` + `EditText` biasa (bukan `showInputDialog` Inugram), mengisi nama pengguna, lalu menyisipkan `SpannableString` dengan `URLSpanUserMention("" + user.id, 3)` lewat `enterView.replaceWithText(start, len, spannable, false)`;
- switch `borneo_long_tap_mention`, default mati.

Catatan: `ChatActivityEnterView.editField` tidak ada di 13.4.0 (namanya `messageEditText`), jadi pemeriksaan `editField` dari Inugram dibuang.

### 53 — detik di timestamp

BorneoGram sudah punya `LocaleController.getFormatterDayWithSeconds()`, jadi cukup mengembalikan formatter itu dari `getFormatterDay()` saat `borneo_show_seconds` menyala.

### Tidak jadi

- `seekable-gifs`: butuh `PhotoViewerHelper.gifAsVideo()` dan konstruktor `VideoPlayer(boolean, boolean)` yang tidak ada di 13.4.0 — bukan port kecil.
- `disable-rounding`: tidak ada patch bernama itu di `inugram/patches/feature`; yang ada `round-recorder`, isinya lain.

### Verifikasi

- Wave BM: `53/53 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 53 = 72): `72/72 stacked, 0 conflict`.
- Isi terapan: guard `splitStickerPermissions` 4 titik di `ChatUsersActivity`, `maybeHandleMentionLongTap` 2 titik di `ChatActivity`, `showSeconds` di `LocaleController` dan layar; 41 `BorneoSetting`.
- **Kompilasi belum dijalankan.** BorneoGram bersih.

## 2026-12-03 00:35 CET — keputusan: fitur folder kosmetik Momogram tidak diambil

Diperiksa kelima commit folder Momogram ([`98c458a1a`](https://github.com/im030/Momogram/commit/98c458a1a), [`a96dc57e6`](https://github.com/im030/Momogram/commit/a96dc57e6), [`647612421`](https://github.com/im030/Momogram/commit/647612421), [`6f56cd601`](https://github.com/im030/Momogram/commit/6f56cd601), [`0f34858a2`](https://github.com/im030/Momogram/commit/0f34858a2)). Semuanya memakai infrastruktur Neko yang tidak ada di BorneoGram: `NekoConfig` (paket `tw/nekomimi` tidak ada sama sekali), `FolderIconHelper`, `chatListFontSizeFollowChat`, `showAddedToFoldersAtTitleType`, plus aset `filter_*.png` di lima kerapian. `DialogCell` BorneoGram juga tidak punya kode folder.

Keputusan pemilik proyek: **tidak diambil** (opsi A). Alasan dicatat di `feature-client.md` §9.5. Tidak ada perubahan kode, wave tetap 72 patch.

## 2026-12-03 00:50 CET — README: cara memakai patch

Menambah bagian **Applying the patches** di `README.md`: prasyarat (BorneoGram 13.4.0 [`378037ad3`](https://github.com/notfitra/BorneoGram/commit/378037ad3), JDK 17, SDK), fungsi `apply_wave` yang membaca manifest `waves/`, urutan wave-a → wave-m → wave-bm, contoh `--check`, perintah build `TMessagesProj_App:assembleAfatDebug` + `adb install -r`, catatan bahwa patch `25` menyentuh `Defines.h` sehingga native ikut rebuild, lokasi switch dan dua aksi per chat, serta perintah revert.

Juga: angka switch yang usang ("twenty-two") diganti 41 dan tabel lengkap diarahkan ke `patches/borneo/README.md`.

### Verifikasi

Snippet dijalankan apa adanya pada clone `--shared` dari [`378037ad3`](https://github.com/notfitra/BorneoGram/commit/378037ad3):

- ketiga wave diterapkan tanpa berhenti; `git status` menunjukkan 60 entri berubah;
- `BorneoSettingsActivity.java` dan `BorneoChatHelper.java` ada;
- perintah revert (`git checkout -- .` + `git clean -fd TMessagesProj/src`) menghasilkan 0 entri;
- clone uji dihapus sesudahnya; BorneoGram tetap bersih.

Perintah Gradle dan `adb` belum diuji (tidak ada JDK/SDK di mesin ini).

## 2026-12-03 00:20 CET (sesi lanjutan) — cek ulang setelah BorneoGram naik ke 13.4.1

### Yang berubah di target

[`378037ad3`](https://github.com/notfitra/BorneoGram/commit/378037ad3) update to 13.4.0 (7371) → [`f816ca5b0`](https://github.com/notfitra/BorneoGram/commit/f816ca5b0) update to 13.4.1 (7382): 236 berkas, +19.482 / −13.047. Enam belas berkas yang disentuh patch ikut berubah.

### Hasil cek

- Wave A: `9/9 stacked`.
- Wave M: `10/10 stacked`.
- Wave BM: `52/53` — **`19-large-account-performance` gagal** pada `MessagesStorage.java`.

### Penyebab dan perbaikan

Dua hunk patch `19` mengubah `UPDATE messages_v2/messages_topics ... AND uid = ?` menjadi `AND +uid = ?` agar SQLite memakai indeks `reply_to`. Upstream 13.4.1 **sudah** memakai bentuk `+uid` itu di kedua query, jadi hunk tersebut tidak punya konteks lagi. Keduanya dihapus dari patch; sisa perubahan (transaksi, recount badge, timeout unduhan, mark-as-read) tetap utuh.

### Verifikasi

- Ketiga wave (72 patch) terhadap 13.4.1: `72/72 stacked, 0 conflict, 0 external refs`.
- Pohon terapan: `BorneoSettingsActivity`, `BorneoChatHelper`, `BorneoSettings` (41 kunci), `messenger/borneo/*` lengkap.
- Simbol host yang dipakai patch dicek ada di 13.4.1: `replaceWithText`, `WidgetMedia.isWidget`, `getFormatterDayWithSeconds()`, `switchToAccount`, `FilterTabsView.getTab/getTabsCount`, `MessagesController.deleteMessages(..., topicId, forAll, mode)`.
- README diperbarui ke prasyarat 13.4.1; bagian "Not ported here" dibersihkan (system font, link previews, dan izin default sudah diport).
- **Kompilasi tetap belum dijalankan.**

## 2026-12-03 (lanjutan) — donor diperbarui: Momogram dan Inugram

### Keadaan donor

- Momogram [`0e5480992`](https://github.com/im030/Momogram/commit/0e5480992) (2026-12-03 10:55 +0800). Commit baru sejak 2 Des: bump versi, `fix: NPE in PrivacyUsersActivity`, `fix: ChatMessageCell stack overflow`, `hak: workaround waydroid stack overflow`.
- Inugram [`65b25bd0`](https://github.com/teidesu/inugram/commit/65b25bd0) (2026-12-02 23:47 +0400). [`592407f9`](https://github.com/teidesu/inugram/commit/592407f9) rebase to 7371 meregenerasi seluruh berkas patch; sesudahnya ada [`96edb37d`](https://github.com/teidesu/inugram/commit/96edb37d) (bottom tabs kustom, regenerasi 74 berkas patch), [`bf5694f4`](https://github.com/teidesu/inugram/commit/bf5694f4) (floating drawer), [`4c01b92c`](https://github.com/teidesu/inugram/commit/4c01b92c), [`8b07174c`](https://github.com/teidesu/inugram/commit/8b07174c) (memindahkan `select-failed-messages` di bawah plugins).

### Dampak ke patch kita

Tidak ada. Patch kita menempel pada BorneoGram, bukan pada donor; 72/72 tetap terpasang di 13.4.1. Pemeriksaan tambahan:

- `patches/feature/{select-all-dialogs,profile-copy-name,select-failed-messages}.patch` di Inugram tidak berubah isinya pada rebuild 12-02 (diff kosong selain nomor baris).
- `select-failed-messages` versi donor tetap 11 hunk di tiga berkas yang sama seperti port kita (patch `37`).
- Dua commit Momogram yang menyentuh `ChatMessageCell` adalah soal hover widget (`onHoverEvent` → `dispatchHoverEvent`, EnvUtil Waydroid) — tidak bersinggungan dengan `isWidgetMessage()` yang kita pakai di patch `45`.
- Perbaikan "del after send" Momogram ([`0a1857576`](https://github.com/im030/Momogram/commit/0a1857576), [`ba77f96d2`](https://github.com/im030/Momogram/commit/ba77f96d2), [`1ee4e5da9`](https://github.com/im030/Momogram/commit/1ee4e5da9), [`1b5c162cb`](https://github.com/im030/Momogram/commit/1b5c162cb), [`5fcdf8e26`](https://github.com/im030/Momogram/commit/5fcdf8e26)) semuanya lebih tua dari port kita (Okt 2026). Desain kita sudah menyimpan daftar per chat seperti versi "persist" mereka, tetapi belum punya loop retry.

### Bahan baru yang tersedia

74 berkas patch Inugram berubah pada commit 12-02; **45 lolos `apply --check` terhadap BorneoGram 13.4.1**, 30 di antaranya ≤25 baris dan 22 menyentuh satu berkas (`community-picker-avatar-npe`, `profile-menu-duplicate-actions`, `dialogs-switch-account-after-search`, `saved-music-dont-restart`, `case-insensitive-settings-search`, `profile-post-button-flicker`, dst).

Belum ada yang diambil; menunggu keputusan.

## 2026-12-03 — hide time on stickers (patch 54)

### Sumber

Momogram `MomoConfig.hideTimeForSticker` (`R.string.HideTimeForSticker`, default false). Pemakaiannya satu baris di `ChatMessageCell`: kondisi gambar waktu diberi tambahan `(!isAnyKindOfSticker() || !hideTimeForSticker)`.

### Port

- kunci per akun `borneo_hide_sticker_time`, default mati;
- baris **Hide time on stickers** di bagian Chats + `case` di `onClick`;
- `ChatMessageCell` baris 17690 (13.4.1): kondisi `drawTime` diberi tambahan `(!BorneoSettings.hideStickerTime.get(currentAccount) || !currentMessageObject.isAnyKindOfSticker())`.

Berbeda dari Momogram yang memakai setelan global `MomoConfig`, di sini switch mengikuti akun seperti switch lain di layar BorneoGram.

### Verifikasi

- Wave BM: `54/54 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 54 = 73): `73/73 stacked, 0 conflict`.
- Pohon terapan: `hideStickerTime` ada di `ChatMessageCell` (1), layar (2), `BorneoSettings` (1); 42 kunci total.
- **Kompilasi belum dijalankan.**

## 2026-12-03 — tab News (fitur resmi 13.4) bisa dimatikan (patch 55)

### Cara fitur ini bekerja di BorneoGram

`MessagesController.newsFeedAllowed()` membaca app config `news_feed` (`premium` / `enabled` / `disabled`). Nilai itu dipakai `MainTabsActivity` untuk menentukan apakah halaman pertama tab adalah News atau Chats, `checkOptionalTabs()` untuk membangun ulang tab saat config berubah, dan `DialogsActivity` untuk aturan geser folder `[NEWS-FIRST]`. `callsTabShown()` adalah kebalikannya: Calls hanya tampil bila News tidak tampil. `NewsActivity` sendiri tidak bisa dibuka dari tempat lain.

### Port

- kunci per akun `borneo_hide_news`, default mati (artinya tetap mengikuti server);
- baris **Hide News tab** di bagian Interface + `case` yang juga memposting `NotificationCenter.appConfigUpdated`, sehingga `checkOptionalTabs()` langsung menyusun ulang tab tanpa restart;
- `newsFeedAllowed()` mengembalikan false lebih dulu saat switch menyala.

Efek samping yang disengaja: bila pengguna pernah mengaktifkan tab Calls, mematikan News membuat tab Calls muncul — persis logika upstream bahwa keduanya saling menggantikan.

### Batas

Switch ini hanya bisa **mematikan**. Memaksa News tampil saat server menyatakan `disabled` tidak dibuat: `NewsActivity` memerlukan data feed dan kanal `in_news` dari server, jadi tab kosong atau galat lebih mungkin daripada manfaat.

### Verifikasi

- Wave BM: `55/55 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 55 = 74): `74/74 stacked, 0 conflict`.
- Pohon terapan: `hideNewsFeed` di `MessagesController` (1), layar (2), `BorneoSettings` (1); 43 kunci total.
- **Kompilasi belum dijalankan.**

## 2026-12-03 — memaksa tab News saat server menonaktifkan (patch 56)

### Apa yang sebenarnya diminta server

`NewsActivity.loadFeed()` memanggil `feed.getForYou` (halaman "For You", termasuk pencarian) dan `feed.getFeed` (halaman berikutnya), bukan dialog biasa. Respons yang bukan `TL_feed.ForYouFeed` / `TL_feed.TL_feedMessages` / `NotModified` menandai `state.error = true`, lalu layar menampilkan empty view dengan tombol coba lagi.

Artinya: memaksa tab tampil **bisa** dilakukan di sisi UI, tetapi isinya bergantung pada apakah `feed.*` dilayani untuk akun itu. Pada config `disabled` kemungkinan besar yang muncul adalah layar galat, bukan feed.

### Port

- kunci per akun `borneo_force_news` ("Show News anyway (experimental)"), default mati;
- `newsFeedAllowed()` mengembalikan true bila switch ini menyala, kecuali `borneo_hide_news` menyala — urutannya: **hide menang atas force**;
- handler memposting `appConfigUpdated` agar tab langsung disusun ulang.

Kasus yang mungkin benar-benar berhasil: config bernilai `premium` pada akun non-Premium, bila `feed.getForYou` tidak ikut dibatasi Premium di server. Config `disabled` kemungkinan besar berakhir di layar galat.

### Verifikasi

- Wave BM: `56/56 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 56 = 75): `75/75 stacked, 0 conflict`.
- Pohon terapan: `forceNewsFeed` di `MessagesController` (1), layar (2), `BorneoSettings` (1); 44 kunci total.
- **Kompilasi belum dijalankan.** Perilaku feed tidak bisa diuji tanpa server dan perangkat.

## 2026-12-03 — tiga switch profil (patch 57–59)

Ketiganya dari Momogram, dijadikan per akun, dan belum pernah ada di wave sebelumnya.

1. `57-hide-phone-number` (`MomoConfig.HidePhone`) — baris nomor telepon tidak dibuat di daftar info profil: `if (!isBot && (hasPhone || !hasInfo) && !hidePhone)` di `ProfileActivity`, plus penjaga `phoneRow >= 0` pada jalur update `UPDATE_MASK_PHONE` karena barisnya sekarang bisa tidak ada.
2. `58-hide-profile-rating` (`MomoConfig.HideProfileRating`) — seluruh pembuatan `StarRatingView` dibungkus switch, jadi tidak ada objek rating yang dibuat, tidak ada bottom sheet rating yang bisa dibuka lewat nama. Pemakaian lain (`setParentExpanded`, translasi, lebar) sudah null-safe di upstream.
3. `59-no-profile-blur` (`MomoConfig.EnableAvatarBlur`) — `createBlurEffect()` menyetel `blurEnabled` dari switch; saat mati, `shouldDrawBlur` tidak pernah menyala sehingga `ProfileGalleryBlurView` tidak digambar.

Batas: `57` hanya menyembunyikan nomor di profil orang lain dan diri sendiri, bukan baris nomor di Settings (Momogram juga menyembunyikan yang itu, tetapi itu layar akun, bukan profil).

### Verifikasi

- Wave BM: `59/59 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 59 = 78): `78/78 stacked, 0 conflict`.
- Pohon terapan: tiap kunci muncul di `ProfileActivity` (1), `BorneoSettings` (1), layar (2); 47 kunci total.
- **Kompilasi belum dijalankan.**

## 2026-12-03 — nomor akun di Settings ikut switch yang sama (patch 60)

`SettingsActivity.setInfo()` menyusun subtitle header dari nomor telepon + username. Sekarang nomor hanya ditambahkan bila `borneo_hide_phone` mati; pemisah `" • "` dibuat kondisional supaya tidak ada titik pemisah menggantung saat nomor disembunyikan dan username tetap tampil.

Tidak ada kunci baru: patch ini memakai `borneo_hide_phone` dari `57`, jadi jumlah switch tetap 47.

### Verifikasi

- Wave BM: `60/60 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 60 = 79): `79/79 stacked, 0 conflict`.
- Pohon terapan: guard ada di `SettingsActivity` baris 532; 47 kunci.
- **Kompilasi belum dijalankan.**

## 2026-12-03 — tema per akun, tahap 1 (patch 61)

### Dasar

Telegram Android menyimpan tema global di `mainconfig` (`theme`, `nighttheme`) dan membacanya sekali di `Theme.loadThemes()`. `LaunchActivity.switchToAccount()` tidak menyentuh tema. Telegram X menyimpan theme id per akun lewat `TdlibSettingsManager.getThemeId(settings, accountId, isDark)`; itulah yang ditiru.

### Port

1. `BorneoThemeStore`: `borneo_theme` / `borneo_theme_night` di preferensi akun (`userconfing`/`userconfigN`).
2. Baca: di `Theme.loadThemes()`, nilai `theme` dan `nighttheme` ditimpa dari akun terpilih bila switch menyala dan kuncinya ada di `themesDict`.
3. Tulis: dua titik `editor.putString("theme", ...)` dan satu titik `putString("nighttheme", ...)` juga menulis ke penyimpanan akun.
4. Ganti akun: `switchToAccount()` menerapkan tema akun tujuan sebelum fragment dibangun ulang, memilih kunci siang/malam sesuai `Theme.isCurrentThemeDark()`.
5. Switch `borneo_per_account_theme` ("Different theme per account"), default mati — saat mati, semuanya tetap seperti upstream.

### Batas tahap ini

Hanya **theme id** (tema bawaan/terpasang). Wallpaper per akun adalah tahap 2; warna kustom per akun (array `ThemeColors` statis) tahap 3 dan belum disentuh.

### Risiko

`Theme` adalah keadaan statis global yang dibaca ratusan layar. Titik paling rawan: `Theme.applyTheme()` di tengah `switchToAccount()` — upstream memanggilnya bersama `rebuildAllFragmentViews`. Di sini fragment memang dibuang setelahnya, tetapi urutan itu belum bisa dibuktikan tanpa perangkat.

### Verifikasi

- Wave BM: `61/61 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 61 = 80): `80/80 stacked, 0 conflict`.
- Pohon terapan: `BorneoThemeStore` ada, 5 pemanggilan di `Theme.java` (2 baca + 3 tulis), 1 di `LaunchActivity`; 48 kunci total.
- **Kompilasi belum dijalankan.**

## 2026-12-03 — wallpaper per akun, tahap 2 (patch 62)

### Desain

Wallpaper bawaan Telegram disimpan di `themeconfig` dengan key `<tema>_owp` (atau `<tema>_<accentId>_owp`), jadi hanya ada satu slot per tema, bukan per akun. Alih-alih menyimpan JSON terpisah, key itu diberi akhiran akun saat switch menyala:

- simpan: `OverrideWallpaperInfo.getKey()` menambahkan `_a<N>` bila `borneo_per_account_theme` menyala;
- muat: `loadWallpapers()` memakai key berakhiran bila ada, dan **jatuh kembali ke key lama** bila belum ada — wallpaper yang sudah dipasang sebelum switch dinyalakan tetap muncul di semua akun;
- ganti akun: setelah tema diterapkan, `reloadWallpapersForBorneo(account)` memuat ulang slot akun tujuan lalu `Theme.reloadWallpaper(true)`.

### Perbaikan atas patch 61

`Theme` membaca tema di dalam blok `static {}`, dan blok itu bisa berjalan **sebelum** `UserConfig.loadConfig()`. Patch 61 memakai `UserConfig.selectedAccount`, yang saat itu masih 0 — pada akun kedua tema bisa salah saat start. Patch 62 menggantinya dengan helper `borneoThemeAccount()` yang membaca `selectedAccount` langsung dari preferensi `userconfing`, jadi urutan inisialisasi tidak lagi berpengaruh.

### Verifikasi

- Wave BM: `62/62 stacked, 0 conflict, 0 external refs`.
- Ketiga wave (9 + 10 + 62 = 81): `81/81 stacked, 0 conflict`.
- Pohon terapan: 2 key berakhiran `_owp + suffix`, `reloadWallpapersForBorneo` ada dan dipanggil di `LaunchActivity`, label switch menjadi "Theme and wallpaper per account".
- **Kompilasi belum dijalankan.**


## 2026-12-03 — donor diperiksa ulang: Mercurygram, Momogram, Telegram X

### Temuan

- **Mercurygram** HEAD lokal [`556510a84`](https://github.com/Mercurygram/Mercurygram/commit/556510a84) dan HEAD lama [`81c1adee4`](https://github.com/Mercurygram/Mercurygram/commit/81c1adee4) punya subjek sama → repo di-rebase. merge-base HEAD [`ac44f6f26`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f26) = [`ac44f6f26`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f26), 106 commit di atas, 0 di belakang: donor sekarang duduk **tepat di HEAD BorneoGram (13.4.3)**. SHA lama masih ada, jadi provenance patch tidak hilang.
- 18 commit yang jadi sumber patch kita dibandingkan isinya (old vs new, nomor baris diabaikan): 16 identik walau SHA berubah, 2 SHA tidak berubah ([`73579f24f`](https://github.com/Mercurygram/Mercurygram/commit/73579f24f), [`82e82e847`](https://github.com/Mercurygram/Mercurygram/commit/82e82e847)), 1 berbeda 5 baris — [`a22e41fe9`](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9) → [`82762aacd`](https://github.com/Mercurygram/Mercurygram/commit/82762aacd) membuang dua hunk `AND uid` → `AND +uid` karena 13.4.x sudah memuatnya; patch `19` kita memang tidak pernah memuat hunk itu (dicek: `grep '+uid'` = 0 baris di patch).
- **Duplikasi terdeteksi:** [`832ce3da7`](https://github.com/Mercurygram/Mercurygram/commit/832ce3da7) "fix upstream memory leaks" (19 berkas) memuat perbaikan yang sama dengan 6 patch Wave A. Uji: Wave A terpasang → commit itu gagal di 7 berkas, dan 3 baris `mentionContainer.getAdapter().onDestroy()` identik.
- **Momogram** tidak rebase (basis 13.2.2); 11 SHA sumber patch tetap, isinya tidak berubah. Tiga commit baru (2026-12-03) spesifik Momogram — NPE `PrivacyUsersActivity` (API `SimpleActionBarMenu`), `ChatMessageCell` stack overflow (`onHoverEvent` → `dispatchHoverEvent` + workaround Waydroid), bump versi. Base 13.4.3 masih memakai `onHoverEvent`; tidak ada patch kita yang menyentuhnya.
- **Telegram X** (`TGX-Android/Telegram-X`, HEAD [`85316ba2`](https://github.com/TGX-Android/Telegram-X/commit/85316ba2)) bukan donor patch: Kotlin/TDLib dengan modul `tdlib`/`tgcalls`/`vkryl`. Rujukan desain patch 61–62 masih ada: `TdlibSettingsManager.getThemeId(Settings, accountId, isDark)` (`telegram/TdlibSettingsManager.java:351`) dan key `wallpaper_<accountId>` (`theme/TGBackground.java:611,730`).

### Catatan

- Pengukuran lama "107 commit di atas 13.3.1, 17 lolos `apply --check`" tidak berlaku lagi dan dihapus dari `feature-client.md` §10.2.
- **Kompilasi tetap belum dijalankan.**

## 2026-12-03 — lima perbaikan leak Inugram diganti `mg-memory-leaks`

### Tindakan

1. `patches/mercurygram/mg-memory-leaks.patch` dibuat dari Mercurygram [`832ce3da7`](https://github.com/Mercurygram/Mercurygram/commit/832ce3da7): blok `README.md` dibuang (18 berkas, 175 tambah / 46 hapus), ringkasan baris diperbaiki, pemindaian simbol donor-only bersih.
2. Lima patch Wave A dihapus dari `patches/inugram/` dan `waves/wave-a.txt`: `chat-attach-alert-adapter-leak`, `chat-avatar-leak`, `launch-activity-leaks`, `photo-viewer-leaks`, `reaction-overlay-fragment-leak`. Pemetaannya dicek per berkas: `ChatAttachAlert`/`LaunchActivity` identik, `ChatAvatarContainer` superset, `PhotoViewer` memakai helper `shutdownPaintView()` di dua titik yang sama, `ReactionsEffectOverlay` memakai `forget()` + `dismissByFragment()` yang dipanggil dari `BaseFragment` (bukan hanya `ChatActivity`).
3. `chat-hint-runnable-leak` **tetap** di Wave A: commit MG tidak menyentuh tiga runnable hint (`inu_check*`).
4. `mg-memory-leaks.patch` masuk `waves/wave-m.txt` sebagai patch pertama; Wave M kini 11 patch.
5. README root, README `patches/inugram`, README `patches/mercurygram`, README `patches/borneo`, `feature-client.md`, dan `plan.md` disesuaikan: 4 + 11 + 62 = **77**, pin 13.4.3 [`ac44f6f26`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f26).

### Verifikasi

- Wave A: `4/4`, Wave M: `11/11`, Wave BM: `62/62`, ketiga wave: `77/77 stacked, 0 conflict` di 13.4.3 ([`ac44f6f26`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f26)).
- Diuji ulang di 13.4.2 ([`c5bb77e51`](https://github.com/notfitra/BorneoGram/commit/c5bb77e51)), 13.4.1 ([`f816ca5b0`](https://github.com/notfitra/BorneoGram/commit/f816ca5b0)), dan 13.4.0 ([`378037ad3`](https://github.com/notfitra/BorneoGram/commit/378037ad3)): juga `77/77, 0 conflict`.
- Pohon terapan: `mentionContainer.getAdapter().onDestroy()` 1× di `ChatAttachAlert`; `removeNotificationObservers` 3× di `ChatAvatarContainer`; `shutdownPaintView` 3× (1 definisi + 2 panggilan) di `PhotoViewer`; `dismissByFragment` ada di `ReactionsEffectOverlay` dan dipanggil dari `BaseFragment`; guard `frameLayout != null` di `LaunchActivity`; `inu_check` 14× di `ChatActivity`.
- BorneoGram dan workbench bersih setelah uji (`git status` kosong).
- **Kompilasi belum dijalankan**; uji leak butuh heap profile di perangkat.


## 2026-12-04 — BorneoGram naik ke 13.4.4, patch 12 diperbaiki

### Yang berubah di base

- HEAD [`7606ec2c4`](https://github.com/notfitra/BorneoGram/commit/7606ec2c4) = `update to 13.4.4 (7407)`. Diff [`ac44f6f26`](https://github.com/notfitra/BorneoGram/commit/ac44f6f26)..HEAD: 721 berkas, tetapi 234.981 baris yang dihapus adalah sumber `jni/third_party/breakpad` (build native), bukan kode aplikasi.
- Java yang berubah di berkas yang disentuh patch: `MessageObject` (35+/31−), `MessagesStorage` (DB 186 + tabel `dialog_filter_cache`), `MessagesController` (cache filter dialog), `ChatActivity` (60 baris menu baru), `ProfileActivity` (107, rework gift), `DialogsActivity` (search field embedded), `AndroidUtilities` (PixelCopy handler sendiri + timeout 1 detik), `ChatActivityEnterView` (margin lingkaran kirim), `ConnectionsManager.cpp`.
- `MessageObject.isDocument()` kini memakai `getDocumentFast()` (24 pemanggilan di seluruh kelas), sebelumnya `getDocument()`.

### Dampak dan perbaikan

- Patch `12-disable-motion-photos` gagal karena hunk `isDocument()` membawa baris lama `getDocument()`. 26 patch sesudahnya ikut gagal (semua menambah baris switch di `BorneoSettingsActivity` yang dibuat patch 12).
- Patch 12 diregenerasi: baris `getDocument()` → `getDocumentFast()` pada kondisi baru. Konsekuensinya patch 12 sekarang khusus 13.4.4; di 13.4.0–13.4.3 baris itu masih `getDocument()` dan rantai berhenti di patch 12. Catatan ini masuk README.
- Tidak ada perubahan lain yang diperlukan: `MessagesStorage`, `MessagesController`, `ProfileActivity`, `DialogsActivity`, dan `AndroidUtilities` berubah di area yang tidak disentuh anchor patch kita.

### Verifikasi

- Wave A `4/4`, Wave M `11/11`, Wave BM `62/62`, gabungan `77/77 stacked, 0 conflict`.
- Anchor patch 19 dicek ulang: `takeFromMemory` di `calcUnreadCounters`, `commitTransaction` pindah keluar loop dan `unreadCountersChanged` di `markMessagesAsDeletedInternal`.
- Guard `ProfileActivity` (nomor telepon, rating, blur, salin nama) berada di `createView`/`updateRowsIds`; 48 switch dan 48 baris centang utuh.
- Perbaikan leak tetap ada: `mentionContainer...onDestroy()` 1×, `removeNotificationObservers` 3×, `shutdownPaintView` 3×, `dismissByFragment` di `BaseFragment`, `inu_check` 14×.
- Pohon terapan dicek: `isDocument()` mengembalikan false untuk live photo saat switch menyala.
- **Kompilasi belum dijalankan.**


## 2026-12-06 — donor dibaca ulang terhadap BorneoGram 13.4.4

### Donor

- **Mercurygram** [`556510a84`](https://github.com/Mercurygram/Mercurygram/commit/556510a84) → [`2374ce85c`](https://github.com/Mercurygram/Mercurygram/commit/2374ce85c): rebase lagi, subjek HEAD tetap sama, `merge-base` masih [`ac44f6f26`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f26) (13.4.3), 106 commit. 19 commit sumber patch kita dibandingkan isinya: 18 identik; [`a22e41fe9`](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9) → [`1d552ad02`](https://github.com/Mercurygram/Mercurygram/commit/1d552ad02) hanya membuang dua hunk `AND uid` → `AND +uid` dan satu baris README, yang memang tidak pernah ikut di patch 19.
- **Inugram** [`65b25bd0`](https://github.com/teidesu/inugram/commit/65b25bd0) → [`db745ba8`](https://github.com/teidesu/inugram/commit/db745ba8), dan `upstream-commit` naik ke [`7606ec2c4`](https://github.com/notfitra/BorneoGram/commit/7606ec2c4) — sekarang se-base dengan BorneoGram 13.4.4. Patch bugfix-nya diregenerasi untuk 13.4.4.
- **Momogram** tetap [`0e5480992`](https://github.com/im030/Momogram/commit/0e5480992); SHA sumber patch tidak berubah.

### Pemeriksaan patch

- Empat patch Wave A dibandingkan dengan donor sekarang: `article-sheet-observers-leak`, `story-viewer-leaks`, `chat-reply-line-leak` byte-identik; `chat-hint-runnable-leak` hanya beda nomor baris hunk (isi sama) — disalin ulang dari donor supaya identik.
- Seluruh 77 patch dipasang lagi di salinan 13.4.4: `applied=77`, 0 gagal (Wave A 4/4, Wave M 11/11, Wave BM 62/62).
- Audit tumpang tindih: setiap hunk patch dibandingkan dengan rentang hunk perubahan 13.4.4 di berkas yang sama. Hanya satu irisan — `12-disable-motion-photos` pada `MessageObject.isDocument()` (13.4.4 memakai `getDocumentFast()`), yang sudah diperbaiki 2026-12-04. Tidak ada patch lain yang menyentuh wilayah yang diubah 13.4.4.
- `getDocument()` masih ada (21 pemanggilan) di `MessageObject` 13.4.4, jadi satu-satunya pemakaian di patch `37` tetap valid. Deklarasi metode yang hilang di 13.4.4 (`applyClip`, `checkUpdateImpl`, `setupNativeCrashesListener`) tidak dipakai patch mana pun.

### Catatan

- 13.4.4 menambah fitur baru di jalur yang tidak dipakai patch: gesture exclusion untuk tombol kirim (`ChatActivity`), cache filter dialog (`MessagesController`/`MessagesStorage`, DB 186), search field embedded (`DialogsActivity`), rework gift (`ProfileActivity`).
- Inugram punya commit baru [`5ed12715`](https://github.com/teidesu/inugram/commit/5ed12715) "option to hide ai rewrite in send menu" — belum dinilai.
- **Kompilasi belum dijalankan.**


## 2026-12-31 — tooling apply/check diport ke Node.js

### Tindakan

1. Menambahkan `tools/check_batch.js` (CommonJS, tanpa dependency): port `tools/check_batch.py` (126 baris) dengan perilaku sama — resolusi patch lewat `--patch-dir` → `patches/` → donor, `git apply --check` per patch di target lalu di scratch, stacking berurutan dengan `git apply --whitespace=nowarn`, ringkasan `N/M stacked, K conflict, E external refs, D depend on earlier patches`, laporan `batch-report.json` di parent `--work` (tempat yang sama seperti Python), exit 0 tanpa konflik / 2 dengan konflik / 1 untuk batch kosong atau patch hilang.
2. `tools/inventory.py` tidak diport. Terukur: `tools/inventory.json` beku di 475 patch (376 apply / 99 fail / 142 external / 234 clean), sedangkan `series` donor sekarang 526 entry — menjalankan `inventory.py` ulang memberi `526 total, 304 apply, 222 fail, 90 external, 214 clean`. Memport `inventory.js` lalu menjalankannya akan menghasilkan 526 entri dan mengubah `inventory.json`, yang dilarang; `inventory.py` tetap ada untuk regenerasi bila donor/series di-pin ke snapshot lama.
3. Tidak ada file patch, donor, atau `inventory.json` yang diubah; Python tidak dihapus; remote tidak disentuh; history tidak di-amend. 12 patch yang tampil `modified` di working tree bukan pekerjaan ini (sudah ada sebelum tugas mulai).

### Verifikasi

- `node tools/check_batch.js --help` → exit 0, daftar opsi lengkap.
- `node tools/check_batch.js --target /home/fitra/BorneoGram --list waves/wave-a.txt` → `4/4 stacked, 0 conflict, 0 external refs, 0 depend on earlier patches`, exit 0 (bukti Done when).
- Parity Python vs Node pada empat batch: stdout, stderr, exit code, dan `batch-report.json` (dibandingkan sebagai JSON) identik — Wave A `4/4`, Wave M `11/11`, Wave BM `37/62` exit 2, gabungan 77 entri `52/77` exit 2 (Wave A+M bersih, sisanya konflik Wave BM yang sama di kedua implementasi).
- Jalan error: batch kosong dan patch hilang exit 1 dengan pesan sama; `--target` hilang / opsi tak dikenal exit 2. `node --check tools/check_batch.js` bersih.
- BorneoGram tetap bersih (`git status --porcelain` kosong) setelah semua pengujian.

### Catatan

- `25` konflik di Wave BM bukan hasil port: BorneoGram sekarang di 13.5.0 ([`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa)) dan patch-wave BM di-pin ke 13.4.4; dengan file patch versi HEAD tetap `30/62`. Python dan Node melaporkan angka yang sama persis, jadi ini kondisi target/adaptasi patch, bukan perbedaan implementasi. README dan `patches/borneo/README.md` sudah mencatat gap ini.
- `--work` default tetap `/tmp/patch-stack-test` dan laporan tetap di parent-nya, seperti versi Python.


### Addendum 2026-12-31 — ukuran batch setelah re-pin donor

Setelah [`941f3c7`](https://github.com/notfitra/patch-tg/commit/941f3c7) (donor 13.5.0 dan adaptasi patch yang terpengaruh), diukur ulang dengan perintah yang sama. Node dan Python masih identik per karakter output dan `batch-report.json`:

- Wave A: `4/4`, 0 conflict (exit 0).
- Wave M: `11/11`, 0 conflict (exit 0).
- Wave BM: `39/62`, 23 conflict, 36 depend (exit 2) — sebelum [`941f3c7`](https://github.com/notfitra/patch-tg/commit/941f3c7) ukurannya `37/62`/25; commit itu mencatat `40/62`/22, dan ukuran bersih di HEAD sekarang `39/62`/23.
- Gabungan 77 entri: `54/77`, 23 conflict, 36 depend (exit 2) — sebelumnya `52/77`/25.

Perubahan angka ini dari adaptasi patch di [`941f3c7`](https://github.com/notfitra/patch-tg/commit/941f3c7), bukan dari port JS: pembanding Python dan Node melaporkan angka yang sama persis.


## 2027-01-01 — README apply dan commit instructions

### Tindakan
1. Memindahkan blok perintah `node tools/check_batch.js` ke bagian `## Applying the patches` dan menyebutnya alat utama; paragraf Python tetap sebagai retained equivalent.
2. Memperbaiki catatan target di Notes apply: `git -C /path/to/BorneoGram log -1` harus [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa) update to 13.5.0 (7494), bukan [`7606ec2c4`](https://github.com/notfitra/BorneoGram/commit/7606ec2c4) ... 13.4.4.
3. Menambah `## Committing`: cek batch, review diff, `git commit`, `git push origin main` lewat remote SSH, verifikasi `git status -sb`, serta aturan no-amend/no-rewrite/no-force-push. Tanpa ubah URL remote, tanpa dependency, tanpa mengubah patch/donor/`inventory.json`.

### Verifikasi
- `git grep -q "## Committing" README.md` → exit 0.
- `node tools/check_batch.js --help` → exit 0.
- `node tools/check_batch.js --target /home/fitra/BorneoGram --list waves/wave-a.txt` → `4/4 stacked, 0 conflict, 0 external refs, 0 depend on earlier patches`, exit 0.
- `omh coding verify-task --board default --task-id t_de922aaa` → pass.
- BorneoGram tetap bersih; tidak ada amend/rewrite, remote tidak diubah, tidak ada dependency baru.

### Catatan
- README masih mencatat gap terukur Wave BM `39/62` dengan 23 konflik di BorneoGram 13.5.0; itu kondisi target/adaptasi patch, bukan kegagalan dokumentasi.


## 2027-01-01 — inventory.py diport ke Node.js dan inventory.json diregenerasi (526 entri)

### Tindakan
1. Menulis `tools/inventory.js` sebagai port `tools/inventory.py` tanpa dependency: parse argumen (`--donor`, `--target`, `--series`, `--out`), baca series, `git apply --check` per patch di target, hitung baris add/remove, kumpulkan `+++ b/` dan simbol eksternal, tulis JSON plus ringkasan.
2. Menyamakan detail Python yang mudah salah: `splitLines()` dengan pemetaan newline versi Python (`\r\n` dan `\r` jadi `\n` dulu, lalu pemisah `\n \v \f \x1c \x1d \x1e \x85 \u2028 \u2029`), `os.path.join` untuk `--series` (path absolut menggantikan donor), potong stderr 200 karakter, dan urutan kunci JSON sama seperti `json.dump(indent=1)`.
3. Menyamakan pesan error argparse (blok usage ter-wrap 80 kolom dengan sisa di-indent) dan exit code: 0 sukses, 1 series kosong/tak ada, 2 argumen kurang atau tak dikenal.
4. Menjalankan harness parity 13 kasus: set 526 penuh, subset dengan komentar/blank/patch hilang, series kosong, series tak ada, `--donor`/`--target` hilang, opsi tak dikenal, default tanpa `--series`/`--out`, bentuk `--series=...`, donor/target relatif, target bukan git repo, dan CRLF di seri maupun di isi patch.
5. Menyetel `tools/inventory.json` dengan `node tools/inventory.js --donor /home/fitra/inugram --target /home/fitra/BorneoGram --series series --out tools/inventory.json`.
6. Menambah entri `tools/inventory.js` di daftar alat README dan catatan bahwa laporan adalah snapshot, bukan gate.

### Verifikasi
- `node tools/inventory.js --help` → exit 0, daftar opsi lengkap.
- Harness parity 13/13: stdout, stderr, exit code dan JSON byte-identik dengan Python pada set 526, subset, CRLF, default, dan jalur relatif. Selisih stderr hanya nama program (`inventory.py` vs `inventory.js`) dan traceback Python untuk series tak ada (keduanya exit 1).
- `cmp tools/inventory.json` dengan output Python pada input yang sama → byte-identical.
- Ringkasan baru: 526 total, 304 apply, 222 fail, 90 external, 214 clean; per grup bugfix 201/310, debloat 24/39, feature 67/147, hooks 9/14, misc 3/16; 0 entri hilang; jumlah `by_group` = 526 total / 304 apply.
- `node --check tools/inventory.js` bersih. BorneoGram tetap bersih (`git status --porcelain` kosong) setelah pengujian. Tidak ada patch atau donor yang diubah, tidak ada amend/rewrite, remote tidak berubah, dan `check_batch.js` tidak disentuh.

### Catatan
- Laporan masih berisi 222 fail dan 90 external. Jadi klaim "bebas konflik" tidak berlaku: banyak patch tidak menerapkan ke BorneoGram 13.5.0 atau menambahkan simbol Inugram. Itu kondisi donor/target, bukan kegagalan port.
- `inventory.py` dipertahankan sebagai oracle parity sampai port JS dihapus; tidak ada permintaan menghapusnya di tugas ini.
- Dua beda yang diakui dan tidak diperbaiki: untuk series tak ada, Python mencetak traceback sementara JS satu baris kesalahan (exit 1 keduanya); dan nama program di pesan usage mengikuti nama file, jadi `inventory.js` vs `inventory.py`.


## 2027-01-01 — revert port Node.js dan patch untuk donor terbaru ([4a379d80](https://github.com/teidesu/inugram/commit/4a379d80) / [7d6969498](https://github.com/Mercurygram/Mercurygram/commit/7d6969498) / [dfb0c8f1e](https://github.com/im030/Momogram/commit/dfb0c8f1e))

### Tindakan

1. `git rm tools/check_batch.js tools/inventory.js`. `tools/` sekarang hanya `check_batch.py`, `inventory.py`, `inventory.json`.
2. Menyetel ulang `tools/inventory.json` dengan `python3 tools/inventory.py --donor /home/fitra/inugram --target /home/fitra/BorneoGram --series series --out tools/inventory.json`. Output: 526 total, 304 apply, 222 fail, 90 external, 214 clean; `git diff tools/inventory.json` kosong (file yang di-commit identik byte-per-byte dengan output Python). `inventory.py` tidak diubah dan tetap oracle.
3. README: hapus entri `tools/inventory.js`/`tools/check_batch.js` dari daftar alat, ganti semua perintah `node tools/check_batch.js` menjadi `python3 tools/check_batch.py`, hapus frasa "while the JS port is the primary one", ubah aturan dependency menjadi "dependency-free Python (standard library only)", dan tambahkan snapshot 526 (304/222/90/214) plus perintah regenerasi dengan Python. `grep -i node README.md` sekarang kosong.
4. Patch Inugram: salin `chat-hint-runnable-leak.patch` dan `article-sheet-observers-leak.patch` dari donor [4a379d80](https://github.com/teidesu/inugram/commit/4a379d80). Keempat patch Wave A sekarang byte-identik dengan donor (`cmp`); yang lama hanya beda nomor baris hunk, bukan isi tambah/hapus.
5. Patch Mercurygram: verifikasi 11 patch content-identik dengan commit terkini di [7d6969498](https://github.com/Mercurygram/Mercurygram/commit/7d6969498) — [2f24abf44](https://github.com/Mercurygram/Mercurygram/commit/2f24abf44), [e73ab7323](https://github.com/Mercurygram/Mercurygram/commit/e73ab7323), [cfc78a9c0](https://github.com/Mercurygram/Mercurygram/commit/cfc78a9c0), [3431ad067](https://github.com/Mercurygram/Mercurygram/commit/3431ad067), [d6a3ddb86](https://github.com/Mercurygram/Mercurygram/commit/d6a3ddb86), [6d5e252b4](https://github.com/Mercurygram/Mercurygram/commit/6d5e252b4), [bffc81c7c](https://github.com/Mercurygram/Mercurygram/commit/bffc81c7c), [41ffa4b19](https://github.com/Mercurygram/Mercurygram/commit/41ffa4b19), [b63af3121](https://github.com/Mercurygram/Mercurygram/commit/b63af3121), [a35f58678](https://github.com/Mercurygram/Mercurygram/commit/a35f58678), [a8d172c05](https://github.com/Mercurygram/Mercurygram/commit/a8d172c05) — dengan normalisasi index hash, `@@` offset, dan footer patch. Tidak ada patch yang perlu diubah; README diperbarui ke HEAD dan SHA baru setelah rebase.
6. Momogram: [`dfb0c8f1e`](https://github.com/im030/Momogram/commit/dfb0c8f1e) hanya commit relicense — 55 file, semua baris tambah, 0 hapus (LICENSE/README + header lisensi 1 baris). Sepuluh commit yang menjadi sumber patch BM tetap ada dan tidak berubah, jadi tidak ada patch Borneo yang perlu diubah.
7. Ukur ulang wave-bm di BorneoGram [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa): `39/62 stacked, 23 conflict, 0 external refs, 36 depend on earlier patches`, exit 2. Tambahkan bagian "Adaptation to BorneoGram 13.5.0" di `patches/borneo/README.md`: 13 patch diadaptasi (03, 05, 09, 10, 18, 19, 24, 25, 26, 37, 43, 45, 47), daftar 23 konflik, dan tegas bahwa ini gap dokumentasi, bukan clean bill of health.
8. Commit baru [`938b6d9`](https://github.com/notfitra/patch-tg/commit/938b6d9) (tanpa amend, tanpa force-push); push ke `origin/main` (remote SSH yang sudah ada, URL tidak diubah).

### Verifikasi

- `test ! -e tools/check_batch.js` dan `test ! -e tools/inventory.js` → exit 0; `ls tools/*.js` → tidak ada.
- `grep -i node README.md` → tidak ada hasil; `grep -rn -E "check_batch.js|inventory.js" --include=*.md .` (kecuali walkthrough) → hanya rujukan `tools/inventory.json` lama di `feature-client.md`/`plan.md` (baseline historis), tidak ada referensi JS.
- `python3 tools/inventory.py ...` → 526/304/222/90/214; `git diff tools/inventory.json` kosong.
- Wave A: `4/4 stacked, 0 conflict, 0 external refs, 0 depend on earlier patches`, exit 0 (setelah patch di-refresh).
- Wave M: `11/11 stacked, 0 conflict, 0 external refs, 0 depend`, exit 0.
- Wave BM: `39/62 stacked, 23 conflict, 0 external refs, 36 depend`, exit 2; daftar 23 patch konflik tetap ada.
- 11/11 patch Mercurygram lolos pemeriksaan content-identik terhadap commit terkini.
- `omh coding verify-task --board default --task-id t_399bc731` → Verification PASSED ... commit=[`938b6d906d00`](https://github.com/notfitra/patch-tg/commit/938b6d906d00).
- BorneoGram tetap bersih (`git status --porcelain` kosong); donor repos tetap bersih; `remote.origin.url` tidak diubah; tidak ada amend/force-push.

### Catatan

- Wave BM belum bersih: 23 konflik (16 WIP, 18/20/21/22/23/25/26/28/38/45/49/50/52/53/54/55/56/57/58/59/61/62). Jangan klaim bebas konflik. Inventory masih 222 fail/90 external; snapshot bukan gate.
- 23 konflik berpusat di `BorneoSettingsActivity`, `BorneoSettings`, `MediaDataController`, `Theme`, `MessagesController`; membenahi butuh re-anchor hunk ke 13.5.0, di luar lingkup revert ini.
- Dua patch Inugram yang direfresh hanya bergeser nomor baris hunk; isi diff sama. Patch Mercurygram tidak berubah karena kontennya sudah current; yang berubah hanya provenance/SHA di README.
- `inventory.json` tetap 526 entri dengan fail/external; itu kondisi donor/target, bukan kegagalan revert.

### Catatan push

- `git push origin main` diblokir kebijakan OMH: push ke `main` di luar prefiks bot/ dianggap perlu persetujuan orang, sehingga [`938b6d9`](https://github.com/notfitra/patch-tg/commit/938b6d9) dan [`fa67b63`](https://github.com/notfitra/patch-tg/commit/fa67b63) tetap lokal. `git status -sb` menampilkan `## main...origin/main [ahead 6]`; tidak ada force-push dan URL remote tidak diubah. Publikasi menunggu keputusan orang.


## 2027-01-01 — perbaiki 23 konflik Wave BM dan rapikan patch/dokumentasi

### Tindakan

1. Mengukur ulang wave-a/m/bm di BorneoGram [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa) dengan donor terkini (inugram [`4a379d80`](https://github.com/teidesu/inugram/commit/4a379d80), Momogram [`dfb0c8f1e`](https://github.com/im030/Momogram/commit/dfb0c8f1e), Mercurygram [`7d6969498`](https://github.com/Mercurygram/Mercurygram/commit/7d6969498)) sebelum dan sesudah perubahan: awal `39/62` dengan 23 konflik, akhir `62/62` dengan 0 konflik.
2. Meninjau diff 19 patch yang berubah di working tree (`16`, `18`, `25`, `26`, `28`, `38`, `45`, `49`, `50`, `52`–`59`, `61`, `62`). Pola perbaikan: hunk logika per file dipertahankan, blok UI `BorneoSettingsActivity`/`BorneoSettings` yang dipakai bersama dipindah kepunyaan patch masing-masing setting, dan hunk di-anchor ulang ke 13.5.0.
3. Memverifikasi stack akhir: 48 setting, 48 ID dan 48 case handler di `BorneoSettingsActivity`, tanpa duplikat nomor ID; patch `20`–`23` tidak perlu diubah karena konfliknya hilang bersama blok bersama yang tidak lagi dibawa `18`/`25`/`26`.
4. Memulihkan regresi di patch `50`: versi working tree kehilangan call site link-preview di `ChatActivity`, `WebPageLoader` dan `BotShareSheet`. `WebPageLoader`/`BotShareSheet` sudah tidak ada di 13.5.0, jadi dipulihkan call site `ChatActivity` sebelum `TLMethod_messages_getWebPagePreview` dibuat; helper `BorneoLinkPreview`, baris UI dan setting tetap ada. `check_batch` tetap `62/62`.
5. Menulis `tools/wave-bm-report.txt` dari output check_batch yang sebenarnya (termasuk daftar patch yang diadaptasi/dibalik dan catatan `20`–`23`), memperbarui `README.md` dan bagian Adaptasi `patches/borneo/README.md`, lalu menambahkan entri ini.

### Verifikasi

- Wave A: `4/4 stacked, 0 conflict, 0 external refs, 0 depend`, exit 0.
- Wave M: `11/11 stacked, 0 conflict, 0 external refs, 0 depend`, exit 0.
- Wave BM: `62/62 stacked, 0 conflict, 0 external refs, 36 depend on earlier patches`, exit 0.
- `git grep -q "62/62 stacked, 0 conflict" tools/wave-bm-report.txt` → cocok.
- Stack akhir: 48 setting/ID/case, tidak ada duplikat; `patch 50` punya call site `BorneoLinkPreview.suppressed` di `ChatActivity`.
- BorneoGram dan donor tetap bersih; `remote.origin.url` tidak diubah; tidak ada amend, force-push, patch yang dihapus, atau perubahan `inventory.py`.

### Catatan

- `check_batch` adalah uji tumpukan teks, bukan compiler: tidak ada build Gradle/Android dijalankan untuk kartu ini (lingkup kartu adalah preparasi patch). Kalau butuh bukti kompilasi, itu langkah terpisah di mesin dengan Android SDK.
- `18`/`25`/`45` kehilangan blok UI bersama, bukan logika; `26` kehilangan blok UI/settings yang kini dimiliki patch lain. Tidak ada patch yang dihapus dan tidak ada patch valid yang dibatalkan.
- Push tetap terkekang kebijakan OMH (push `main` di luar prefiks bot butuh persetujuan orang), seperti catatan [`7d7e8d0`](https://github.com/notfitra/patch-tg/commit/7d7e8d0); publikasi menunggu keputusan orang.


## 2027-01-01 — dokumentasi build universal, Docker, logo, dan kompresi APK

### Tindakan

1. Menulis `docs/build-universal.md`: (a) varian universal — tidak ada task/varian `universal`; flavor `afat`/`bundleAfat` dengan `abiFilters` empat ABI dan tanpa blok `splits` menghasilkan satu APK multi-ABI; digit version code 74949/74941; AAB bukan APK universal; (b) tabel versi tooling/SDK/NDK dibaca dari Dockerfile, `build.gradle`, `gradle.properties`, wrapper, dan `buildSrc`; (c) langkah Docker (image, mount `/home/source`, tiga task di `CMD`, output staging) dan bagian `Without Docker` (prasyarat SDK, `local.properties`, perintah build, cek APK dengan `unzip -l`/`zipalign`/`apksigner`); (d) persiapan logo/adaptive icon — larangan memakai/logo menyalin aset Telegram, daftar file, langkah ekspor/ganti, dan uji launcher; (e) mengukur/mengurangi ukuran APK — yang sudah aktif, pegangan simbol native/`useLegacyPackaging`/shrink, cara mengukur, dan yang tidak mengurangi ukuran.
2. README: menambah entri `docs/build-universal.md` di daftar file dan rujukan di bagian "Build and install".
3. Menambah entri ini (append-only).

### Verifikasi

- `git grep -q "Without Docker" docs/build-universal.md` → exit 0 setelah file di-commit. Sebelum commit exit 1 karena `git grep` hanya mencari file tracked.
- `grep -n "build-universal" README.md` → dua rujukan: daftar file (baris 8) dan bagian "Build and install" (baris 71).
- Tidak ada build Gradle/Docker dijalankan (constraint kartu), sehingga tidak ada ukuran APK atau daftar ABI hasil build yang diklaim.
- `omh coding verify-task --board default --task-id t_b5626eb3` → lihat addendum di bawah.

### Catatan

- Versi di dokumen dibaca dari file build, bukan hasil build.
- Dockerfile hanya membangun AAB `bundleAfat`, APK standalone, dan APK Huawei; tidak membangun APK regular `:TMessagesProj_App:assembleAfatRelease`. Itu disorot di doc agar tidak salah ambil output.
- Logo: prosedur dan larangan menyalin aset Telegram; tidak ada file icon diubah (lingkup kartu dokumentasi).
- Tidak ada dependency baru; hanya Markdown dan dua rujukan di README.
- Saat ini ada perubahan kerja lain di workspace yang bukan hasil kartu ini (`patches/borneo/63-app-name.patch` dan baris `63-app-name.patch` di `waves/wave-bm.txt`). Tidak di-commit di sini dan tidak diubah.


### Addendum verifikasi

- `git grep -q "Without Docker" docs/build-universal.md` → exit 0 pada file ter-commit ([`0cf5323`](https://github.com/notfitra/patch-tg/commit/0cf5323)).
- `omh coding verify-task --board default --task-id t_b5626eb3` → receipt `ok: true`, `dirty: false`, check grep `passed`. Versi non-JSON awal melaporkan `dirty_worktree` karena perubahan workspace lain belum di-commit; setelah pemilik kerja tersebut meng-committ dan tree menjadi bersih, verifikasi lulus.
- Tidak ada build Gradle/Docker dijalankan; tidak ada ukuran APK atau daftar ABI hasil build yang diklaim.
- Commit kartu ini: [`0cf5323`](https://github.com/notfitra/patch-tg/commit/0cf5323) (`docs/build-universal.md`, dua rujukan README, entri walkthrough). Commit sesudahnya milik kerja lain (patch 63) dan tidak dicampur.


## 2027-01-01 — patch 63: label aplikasi "BorneoGram"

### Tindakan

1. Membuat `patches/borneo/63-app-name.patch` dari scratch clone BorneoGram @ [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa) (13.5.0), bukan dari donor. Lima berkas config manifest yang dipakai build berubah satu baris masing-masing: `android:label` dari `@string/AppName` (`release/AndroidManifest.xml`, `release/AndroidManifest_SDK23.xml`, `release/AndroidManifest_standalone.xml`) dan dari `@string/AppNameBeta` (`debug/AndroidManifest.xml`, `debug/AndroidManifest_SDK23.xml`) menjadi literal `BorneoGram`.
2. Tidak ada string resource baru, tidak ada aset/logo, tidak ada perubahan donor, remote, atau patch lain.
3. Menambah `63-app-name.patch` di akhir `waves/wave-bm.txt` (63 entri), memperbarui tabel dan bagian verifikasi `patches/borneo/README.md`, root README dan `feature-client.md` (63/63 dan 78/78), serta `tools/wave-bm-report.txt`.
4. Memperbaiki angka standalone yang salah di dokumentasi: 30 patch (bukan 53) hanya bisa diperiksa berurutan; 33 termasuk 63 bisa diperiksa sendiri.

### Verifikasi

- `test -f patches/borneo/63-app-name.patch` → ada.
- `git -C /home/fitra/BorneoGram apply --check patches/borneo/63-app-name.patch` → pass; `git status --porcelain` BorneoGram tetap kosong.
- `python3 tools/check_batch.py --target /home/fitra/BorneoGram --patch-dir patches/borneo --list waves/wave-bm.txt` → `63/63 stacked, 0 conflict, 0 external refs, 36 depend on earlier patches`, exit 0.
- Daftar 62 entri tanpa 63 → `62/62 stacked, 0 conflict, 0 external refs, 36 depend`, exit 0 (hasil lama tetap bersih).
- Ukuran standalone 63 patch: 33 lolos `apply --check`, 30 butuh patch sebelumnya (63 termasuk yang lolos).
- `omh coding verify-task --board default --task-id t_e43f0e3c` → PASSED, commit [`508f90aee340`](https://github.com/notfitra/patch-tg/commit/508f90aee340).

### Catatan

- Patch 63 hanya mengubah label launcher. Notifikasi dan judul lain masih memakai `R.string.AppName`; tidak diubah karena itu masuk lewat `values/strings.xml` dan translasi lokal, yang di luar batas kartu ini.
- Build Gradle/Android tidak dijalankan (lingkup preparasi patch); label hanya bisa dikonfirmasi dengan build di mesin berisi Android SDK.
- Push masih terkekang kebijakan OMH seperti catatan [`7d7e8d0`](https://github.com/notfitra/patch-tg/commit/7d7e8d0); commit dibuat lokal dan publikasi menunggu keputusan orang.


## 2027-01-01 — fix nama image Docker di dokumen build universal

### Tindakan

1. Mengganti nama image Docker di `docs/build-universal.md` menjadi `borneogram-build` pada tiga baris: 92 (`docker build -t`), 94 (`docker run`), dan 110 (`docker run ... sh -c`). Nama lama tidak lagi dipakai di file mana pun.
2. Mencatat entri ini (append-only).

### Verifikasi

- `git grep -q "borneogram-build" docs/build-universal.md` → exit 0.
- Pencarian kasus tidak peka untuk nama image lama di seluruh repo → tidak ada hasil (exit 1).
- `git diff` → 3 baris berubah, hanya `docs/build-universal.md`.
- `omh coding verify-task --board default --task-id t_07b57030` → PASSED, commit [`98126c7a112f`](https://github.com/notfitra/patch-tg/commit/98126c7a112f).
- Tidak ada build Gradle/Docker dijalankan; tidak ada hasil build yang diklaim.

### Catatan

- Nama image hanya ditampilkan di dokumen; Dockerfile tidak memakai nama image tersebut, sehingga tidak ada file Dockerfile yang perlu diubah. Patch, donor, dan remote tidak disentuh; tidak ada force push dan tidak ada amend.
- Commit kartu ini: [`98126c7`](https://github.com/notfitra/patch-tg/commit/98126c7) (hanya dokumen + entri walkthrough ini).


## 2027-01-01 — patch 64: membangun build tanpa Huawei

### Tindakan

1. Membuat `patches/borneo/64-no-huawei.patch` dari clone scratch BorneoGram @ [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa) (13.5.0), bukan dari donor. Patch hanya mengubah tiga berkas build graph:
   - `settings.gradle`: menghapus `include ':TMessagesProj_AppHuawei'`.
   - `build.gradle` root: menghapus `maven { url 'https://developer.huawei.com/repo/' }` dan classpath `com.huawei.agconnect:agcp:1.9.6.301` (tidak ada modul lain yang memakai keduanya).
   - `Dockerfile`: menghapus task `:TMessagesProj_AppHuawei:assembleAfatRelease`, copy APK Huawei, copy mapping Huawei, dan entri mapping Huawei di `mkdir`.
2. Tidak ada file modul Huawei lain yang diubah; direktori `TMessagesProj_AppHuawei` tetap ada di repo tapi tidak di-include, jadi tidak dibangun.
3. Menambah `64-no-huawei.patch` di akhir `waves/wave-bm.txt` (64 entri), memperbarui tabel dan verifikasi `patches/borneo/README.md`, root README, `feature-client.md` (64/64 dan 79/79), `docs/build-universal.md` (Huawei jadi kondisional), `tools/wave-bm-report.txt`, dan entri walkthrough ini.
4. Tidak ada perubahan donor, remote, patch valid lain, force push, atau amend.

### Verifikasi

- `test -f patches/borneo/64-no-huawei.patch` → ada.
- `git -C /home/fitra/BorneoGram apply --check patches/borneo/64-no-huawei.patch` → pass; `git status --porcelain` BorneoGram tetap kosong.
- Clone scratch [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa): `01`–`63` diterapkan berurutan dengan `git apply`, lalu `git apply --check` 64 → pass; 64 diterapkan. Hasil tidak lagi memuat teks `AppHuawei` di `settings.gradle`, `build.gradle`, atau `Dockerfile`, sedangkan include `App`/`AppHockeyApp`/`AppStandalone`/`AppTests` dan task `bundleBundleAfatRelease`/`assembleAfatStandalone` tetap ada.
- `python3 tools/check_batch.py --target /home/fitra/BorneoGram --patch-dir patches/borneo --list waves/wave-bm.txt` → `64/64 stacked, 0 conflict, 0 external refs, 36 depend on earlier patches`, exit 0.
- Daftar 63 entri tanpa 64 → `63/63 stacked, 0 conflict, 0 external refs, 36 depend`, exit 0 (hasil lama tetap bersih).
- Ukuran standalone 64 patch: 34 lolos `apply --check`, 30 butuh patch sebelumnya (64 termasuk yang lolos).
- `omh coding verify-task --board default --task-id t_753cac5c` → lihat hasil di kartu.

### Catatan

- Patch 64 hanya mematikan jalur build Huawei; build non-Huawei tidak diubah secara semantik. Tidak ada build Gradle/Android dijalankan di lingkungan ini (tidak ada JDK/Gradle/SDK), jadi "build non-Huawei tersedia" dibuktikan secara struktural: patch tidak menyentuh file non-Huawei dan task/include non-Huawei tetap ada. Build penuh tetap perlu mesin dengan Android SDK.
- Modul Huawei masih ada di tree sebagai sumber, tapi tidak ter-include dan tidak dibangun Dockerfile. Bila Huawei perlu dibangun lagi, jangan terapkan 64 (atau revert-nya).
- Push masih terkekang kebijakan OMH seperti catatan [`7d7e8d0`](https://github.com/notfitra/patch-tg/commit/7d7e8d0); commit dibuat lokal dan publikasi menunggu keputusan orang.

### Tambahan — commit dan verify-task

- Commit kartu ini: [`e5b9def6cc78`](https://github.com/notfitra/patch-tg/commit/e5b9def6cc78) ("patch-tg: add 64-no-huawei patch that disables the Huawei build").
- `omh coding verify-task --board default --task-id t_753cac5c` → PASSED, commit [`e5b9def6cc78`](https://github.com/notfitra/patch-tg/commit/e5b9def6cc78).
- `git status --short` setelah commit → kosong.

## 2027-01-01 — pisahkan dokumen menjadi bahasa Inggris dan Indonesia

### Tindakan

1. Memindahkan dokumen Indonesia plan, build-universal, dan feature-client ke `docs/id/` (`plan.md`, `build-universal.md`, `feature-client.md`) dan menambah versi Inggris di `docs/en/plan.md`, `docs/en/build-universal.md`, dan `docs/en/feature-client.md`. Perpindahan memakai `git mv`, sejarah tetap terjaga; file Inggris adalah terjemahan baru.
2. Memisahkan `walkthrough.md` pada batas bahasanya: tiga entri Inggris awal (sampai `2026-12-02 03:46 CET`) ada di `docs/en/walkthrough.md`; entri dari `2026-12-02 04:28 CET` ditulis dalam bahasa Indonesia dan ada di `docs/id/walkthrough.md`. Tidak ada entri yang diterjemahkan atau diubah — masing-masing dipertahankan apa adanya dalam bahasanya.
3. Menulis ulang tautan README ke `docs/en/...`, menghapus paragraf Indonesia di akhir `README.md` (sekarang ada di `README.id.md`, terjemahan Indonesia lengkap dengan tautan ke `docs/id/...`), dan memperbaiki tautan `../tools/` yang usang di `patches/borneo/README.md` menjadi `../../tools/`.
4. `patches/borneo/README.md` tetap di tempatnya: bahasanya Inggris dan tautan relatif patch-nya bergantung pada lokasinya.
5. Tidak mengubah isi patch, donor, atau remote; tanpa amend, force push, atau menulis ulang commit.

### Verifikasi

- `test -f docs/id/plan.md` → ada (syarat done-when).
- Pemeriksaan tautan pada semua berkas Markdown: 195 tautan diperiksa. Hanya dua tautan yang masih rusak, keduanya bawaan dan historis di `docs/en/walkthrough.md`: `patches/inugram/chat-attach-alert-adapter-leak.patch` dibuat di [`544ce4d`](https://github.com/notfitra/patch-tg/commit/544ce4d) dan digantikan `mg-memory-leaks.patch` di [`5c49a86`](https://github.com/notfitra/patch-tg/commit/5c49a86); file itu tidak ada hari ini. Semua tautan baru dan yang dipindah terselesaikan.
- Pemeriksaan bahasa: setiap berkas di `docs/en/` didominasi bahasa Inggris, setiap berkas di `docs/id/` didominasi bahasa Indonesia, `README.md` bahasa Inggris, dan `README.id.md` bahasa Indonesia. Tidak ada file dokumen yang mencampur dua bahasa.
- `git status --short` setelah pemindahan/pemisahan menunjukkan tiga rename, penghapusan `walkthrough.md` flat, `README.id.md`, serta tambahan `docs/en/` dan `docs/id/walkthrough.md`.
- Tidak ada build Gradle/Android yang dijalankan; ini perubahan dokumen saja.

### Catatan

- Dokumen Indonesia di `docs/id/` adalah teks asli; dokumen Inggris di `docs/en/` adalah terjemahan. Identitas kode, nama patch, hash commit, perintah, dan jalur berkas tidak diterjemahkan.
- Log walkthrough Inggris sengaja memuat hanya entri yang memang ditulis dalam bahasa Inggris; sisanya berbahasa Indonesia dan ada di `docs/id/walkthrough.md`. Keduanya tetap append-only.

### Tambahan — commit dan verify-task

- Commit dokumentasi: [`94070c2ae442`](https://github.com/notfitra/patch-tg/commit/94070c2ae442) ("patch-tg: split docs into English and Indonesian").
- `omh coding verify-task --board default --task-id t_170a9300` → PASSED untuk [`94070c2ae442`](https://github.com/notfitra/patch-tg/commit/94070c2ae442).
- Entri ini ditambahkan di commit lanjutan supaya log tetap append-only; tanpa amend dan tanpa force push.


## 2027-01-01 — README dan dokumen patch diperbarui dengan commit hash

### Tindakan

1. `README.md`: "forty-seven" → "forty-eight" switch; menambah paragraf `63-app-name.patch` ([`508f90aee340906a58c2f6489b9cdda13dfb5a47`](https://github.com/notfitra/patch-tg/commit/508f90aee340906a58c2f6489b9cdda13dfb5a47), lima `android:label` di lima manifest) dan melengkapi paragraf `64-no-huawei.patch` ([`e5b9def6cc7884c84f3e00e32d85b6ffea672e41`](https://github.com/notfitra/patch-tg/commit/e5b9def6cc7884c84f3e00e32d85b6ffea672e41)); menambahkan bagian "Documentation layout" dengan commit split dokumen [`94070c2ae4427c58b89a4758519798d6531d5005`](https://github.com/notfitra/patch-tg/commit/94070c2ae4427c58b89a4758519798d6531d5005) dan addendum walkthrough [`109b1bc1c34e993e7f88b5210fbcb49546cce40b`](https://github.com/notfitra/patch-tg/commit/109b1bc1c34e993e7f88b5210fbcb49546cce40b), plus tabel hash kunci (target dan donor).
2. `patches/inugram/README.md`: diterjemahkan penuh ke Inggris (header tabel, paragraf lima perbaikan leak, dll.) dan diisi hash penuh: donor HEAD [`4a379d80cb78e65a090f17e041c540ffe8161b06`](https://github.com/teidesu/inugram/commit/4a379d80cb78e65a090f17e041c540ffe8161b06), `upstream-commit` [`7606ec2c479e52973bb7f6bee76ce30dfa925370`](https://github.com/notfitra/BorneoGram/commit/7606ec2c479e52973bb7f6bee76ce30dfa925370), target [`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d), plus commit refresh [`45b2f27ad40dd3fa70a6919437d5ff039291ace2`](https://github.com/notfitra/patch-tg/commit/45b2f27ad40dd3fa70a6919437d5ff039291ace2) dan [`938b6d906d00239a23926c95d0f9fb790ce37098`](https://github.com/notfitra/patch-tg/commit/938b6d906d00239a23926c95d0f9fb790ce37098).
3. `patches/mercurygram/README.md`: diperbarui ke BorneoGram 13.5.0 ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d)), donor HEAD [`7d69694983e53d8fff5ffc64556e3f523d830e43`](https://github.com/Mercurygram/Mercurygram/commit/7d69694983e53d8fff5ffc64556e3f523d830e43), base [`ac44f6f261e74c46f0775e87860fd06669e61b09`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f261e74c46f0775e87860fd06669e61b09), dan tabel hash penuh untuk 11 commit donor; ditambah bagian "Full commit hashes".
4. `patches/borneo/README.md`: menambahkan bagian "Patch commits and provenance" dengan hash commit patch 63/64, docs split, walkthrough, re-anchor [`30cc8b46ab848a5411eeee0a0908375a85a6c8f8`](https://github.com/notfitra/patch-tg/commit/30cc8b46ab848a5411eeee0a0908375a85a6c8f8), re-pin [`941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7`](https://github.com/notfitra/patch-tg/commit/941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7), refresh [`938b6d906d00239a23926c95d0f9fb790ce37098`](https://github.com/notfitra/patch-tg/commit/938b6d906d00239a23926c95d0f9fb790ce37098), dan perkenalan #19 [`a7595169b35137e643e9faa9b5d8333f717d2cf7`](https://github.com/notfitra/patch-tg/commit/a7595169b35137e643e9faa9b5d8333f717d2cf7); ditambah tabel donor HEAD penuh ([`4a379d80`](https://github.com/teidesu/inugram/commit/4a379d80)..., [`7d696949`](https://github.com/Mercurygram/Mercurygram/commit/7d696949)..., [`dfb0c8f1e58511ad99004eaeb5e43be7d7f26586`](https://github.com/im030/Momogram/commit/dfb0c8f1e58511ad99004eaeb5e43be7d7f26586), [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa)...). Memperbaiki "33 patches" → "34 patches" dan menyebut `63` serta `64`.
5. `patches/borneo/PERFORMANCE.md`: menambahkan tabel "Commits" ([`941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7`](https://github.com/notfitra/patch-tg/commit/941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7) isi terkini, [`a7595169b35137e643e9faa9b5d8333f717d2cf7`](https://github.com/notfitra/patch-tg/commit/a7595169b35137e643e9faa9b5d8333f717d2cf7) perkenalan, [`b24adc9efa6705b76a6fde62078a43f14a036bad`](https://github.com/notfitra/patch-tg/commit/b24adc9efa6705b76a6fde62078a43f14a036bad) rebase 13.4.1, donor [`a22e41fe9cf5c06948f48f6eb18590df104e0f49`](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9cf5c06948f48f6eb18590df104e0f49) dan versi lama [`fc6f8d4ee6a745e450ed7fff88a2f41a9157f4cf`](https://github.com/Mercurygram/Mercurygram/commit/fc6f8d4ee6a745e450ed7fff88a2f41a9157f4cf)); verifikasi diubah dari 13.4.0 ke 13.5.0 ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d)) dan angka stapling diperbaiki: `19/19` untuk 01–19, `16/16` dengan Wave A (4) + M (11) sebelum patch 19, `79/79` untuk stack penuh (sebelumnya klaim "38/38" yang tidak cocok dengan 4+11+1). Bagian Apply dijelaskan ulang: patch 19 ada di Wave BM, dan bila diterapkan di luar wave, setelah `11-hide-stories.patch`.

### Verifikasi

- `git grep -q "63-app-name" README.md` → exit 0.
- `python3 tools/check_batch.py` di target bersih [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa): wave-a `4/4`, wave-m `11/11`, wave-bm `64/64` (0 conflict, 0 external refs, exit 0); daftar 63 patch tanpa 64 → `63/63`; `01`–`19` → `19/19`; Wave A+M+patch 19 → `16/16`; ketiga wave penuh → `79/79`.
- Hitungan patch standalone: 34 lolos `apply --check`, 30 butuh patch sebelumnya (daftar 30 ada di `patches/borneo/README.md`); `19` termasuk yang lolos.
- `tools/inventory.json` tetap 526 entri: 304 `ok`, 222 tidak `ok`, 90 external refs, 214 clean (sama dengan ringkasan README; tidak ada regenerasi).
- Pemeriksaan trailing whitespace dan bahasa: tidak ada baris dengan spasi di akhir pada enam file yang diubah; `patches/inugram/README.md` tidak lagi memuat kata Indonesia ("berkas", "yang diubah", "dihancurkan"); file dokumen tetap dominasi bahasa Inggris/Indonesia sesuai lokasinya.
- Tidak ada build Gradle/Android dijalankan; ini perubahan dokumen saja.
- `git status --short` sebelum commit: enam file berubah (lima dokumen dan entri walkthrough ini).

### Catatan

- Tidak ada isi patch, donor, atau remote yang diubah; tidak ada force push, amend, atau rewrite commit.
- Push masih terkekang kebijakan OMH seperti catatan [`7d7e8d0`](https://github.com/notfitra/patch-tg/commit/7d7e8d0); commit dibuat lokal dan publikasi menunggu keputusan orang.
- Angka "38/38" di PERFORMANCE.md dihapus karena tidak konsisten dengan 4+11+1; penggantinya hasil ukuran ulang, bukan perkiraan.

### Tambahan — commit dan verify-task

- Commit ini: [`1dc4d45cd35237edbfa2460ce482a868ea997c52`](https://github.com/notfitra/patch-tg/commit/1dc4d45cd35237edbfa2460ce482a868ea997c52) ("docs: update README and patch docs with commit hashes").
- `omh coding verify-task --board default --task-id t_7ecbf128` → PASSED untuk [`1dc4d45cd35237edbfa2460ce482a868ea997c52`](https://github.com/notfitra/patch-tg/commit/1dc4d45cd35237edbfa2460ce482a868ea997c52).
- `git grep -q "63-app-name" README.md` → exit 0.
- Entri ini ditambahkan di commit lanjutan supaya log tetap append-only; tanpa amend dan tanpa force push.


## 2027-01-01 — tautkan hash commit di semua berkas markdown

### Tindakan

1. Setiap keterangan hash commit di 12 berkas *.md kini tautan ke commit yang benar: patch-set dan walkthrough → `github.com/notfitra/patch-tg/commit/...`, target BorneoGram → `github.com/notfitra/BorneoGram/commit/...`, donor Inugram → `github.com/teidesu/inugram/commit/...`, donor Mercurygram → `github.com/Mercurygram/Mercurygram/commit/...`, donor Momogram → `github.com/im030/Momogram/commit/...`, dan Telegram X → `github.com/TGX-Android/Telegram-X/commit/...`. Total 295 tautan commit baru (511 tautan commit di seluruh tree setelah perubahan).
2. Memperbaiki empat tautan yang salah repo di `docs/en/feature-client.md` dan `docs/id/feature-client.md` (tabel "done"): [`d79a61003`](https://github.com/im030/Momogram/commit/d79a61003), [`0217a8a68`](https://github.com/im030/Momogram/commit/0217a8a68), [`d8de1e078`](https://github.com/im030/Momogram/commit/d8de1e078), dan [`582c27783`](https://github.com/im030/Momogram/commit/582c27783) menunjuk Mercurygram padahal commit-nya ada di Momogram; kini menunjuk `github.com/im030/Momogram/commit/...`.
3. Menautkan dua commit Mercurygram yang tidak ada di clone lokal ([`2374ce85c`](https://github.com/Mercurygram/Mercurygram/commit/2374ce85c) dan [`1d552ad02`](https://github.com/Mercurygram/Mercurygram/commit/1d552ad02)) ke URL GitHub, karena keduanya ada di remote.
4. Token yang bukan commit sengaja tidak ditegakkan: versi Android SDK/NDK (`12479018`, `15859902`), nama algoritma `ed25519`, ID task (`t_...`), checksum SHA-256 isi patch, dan hash blob patch (`d0af5a46...`, `c2afcb6a...`).

### Verifikasi

- Done-when check: `git grep` untuk URL commit patch-63 di `README.md` → exit 0.
- Pemeriksaan tautan commit: 511 tautan `/commit/<sha>` di semua *.md; semua SHA ada di repo sasaran (0 tautan rusak, 0 hash commit tanpa tautan).
- Perbandingan isi: setiap baris yang berubah berbeda hanya pada sintaksis tautan (dan backtick); tidak ada kata, angka, atau isi patch yang diubah. Hanya file *.md yang berubah; patch, donor, dan remote tidak disentuh.
- Tidak ada build Gradle/Android dijalankan; ini perubahan dokumentasi.

### Catatan

- Tanpa amend, tanpa force push, tanpa rewrite commit; entri ini ditambahkan di commit lanjutan supaya log append-only.


### Tambahan — commit dan verify-task

- Commit: [`05f58e3b2a59`](https://github.com/notfitra/patch-tg/commit/05f58e3b2a59) ("docs: link commit hashes in all markdown files").
- `omh coding verify-task --board default --task-id t_f1deb70d` → PASSED untuk commit di atas.
- Done-when check: `git grep` untuk URL commit patch-63 di `README.md` → exit 0.
- Entri ini ditambahkan di commit lanjutan supaya log tetap append-only; tanpa amend dan tanpa force push.
