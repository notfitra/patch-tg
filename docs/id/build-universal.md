# Build universal, Docker, logo, dan ukuran APK

Dokumen ini menjelaskan cara membangun APK universal BorneoGram 13.5.0 — satu APK yang memuat native library untuk keempat arsitektur — lewat Docker dan tanpa Docker, plus persiapan logo/adaptive icon dan cara mengukur/mengurangi ukuran APK.

**Status dokumentasi:** tidak ada build Gradle/Android yang dijalankan di mesin ini. Semua perintah di bawah adalah langkah untuk dijalankan di mesin Anda; hasil build tidak diklaim di sini. Modul, patch, donor, dan remote tidak diubah oleh dokumen ini.

## 1. Apa arti "universal" di BorneoGram 13.5.0

Tidak ada task atau varian bernama `universal` di build files BorneoGram. Yang ada adalah flavor `afat` (APK) dan `bundleAfat` (AAB), dan keduanya men-filter native library ke empat arsitektur:

```groovy
// TMessagesProj_App/build.gradle, productFlavors
afat {
    ndk { abiFilters "armeabi-v7a", "arm64-v8a", "x86", "x86_64" }
    ...
}
bundleAfat {
    ndk { abiFilters "armeabi-v7a", "arm64-v8a", "x86", "x86_64" }
    ...
}
```

Karena tidak ada blok `splits` di modul mana pun (`splits`, `universalApk`, atau varian universal tidak ditemukan di `*.gradle`), Gradle tidak membuat split per-ABI. Akibatnya `assembleAfatRelease` menghasilkan **satu APK** yang memuat keempat set `.so` — itu yang dipakai sebagai "universal" di sini. Ini bukan klaim hasil build; ini hasil membaca build file, dan harus dikonfirmasi dengan `unzip -l` setelah build (bagian 4).

Konsekuensi praktis:

- Satu APK untuk `armeabi-v7a`, `arm64-v8a`, `x86`, dan `x86_64`. APK lebih besar daripada APK per-ABI, tapi satu file untuk semua perangkat.
- `bundleBundleAfatRelease` menghasilkan **AAB**, bukan APK universal. AAB untuk Google Play dibedakan per perangkat di sisi Play; untuk sideload pakai APK, bukan AAB.
- `assembleAfatRelease` untuk modul `:TMessagesProj_App` memakai nama output `app.apk` (`telegramApp { apkName = "app.apk" }`).
- `assembleAfatStandalone` (modul `:TMessagesProj_AppStandalone`, build type `standalone` + flavor `afat`) juga output `app.apk`, dengan `applicationIdSuffix ".web"`, `minifyEnabled true`, dan `shrinkResources true`.
- `assembleAfatRelease` untuk `:TMessagesProj_AppHuawei` output `app-huawei.apk` (modul ini hanya dipakai bila patch 64 tidak dipakai); build type release `minifyEnabled true` tetapi `shrinkResources false`.
- Versi code tiap flavor ditambahkan digit oleh `TelegramBuildAppPlugin`: `afat` → `9`, `bundleAfat` → `1`. Dengan `APP_VERSION_CODE=7494`, hasilnya `74949` (afat) dan `74941` (bundleAfat).

- Jangan aktifkan `splits { abi { enable = true } }` hanya untuk "membuat universal": split per-ABI menghasilkan beberapa output, sedangkan proyek ini mengasumsikan satu APK per variant (`app.apk`) dengan digit version code per flavor. Universal yang diminta di sini adalah satu APK multi-ABI, bukan split.

Cek cepat setelah build (bagian 4):

```sh
unzip -l app.apk | grep -E 'lib/(armeabi-v7a|arm64-v8a|x86|x86_64)/.*\.so$'
```

Yang diharapkan: entri `lib/` untuk keempat direktori ABI tersebut. Kalau hanya satu ABI ada, flavor/`abiFilters` atau split sedang berbeda dari asumsi ini.

## 2. Versi tooling, SDK, dan NDK

Angka di bawah dibaca dari file build, bukan dari asumsi:

| Komponen | Versi | Sumber |
|---|---|---|
| Gradle | 9.9.2 | `gradle/wrapper/gradle-wrapper.properties`; image Docker `gradle:9.9.2-jdk17` |
| JDK | 17 | tag image Docker; `compileOptions` Java 17 di modul app |
| Android Gradle Plugin (AGP) | 9.5.2 | `build.gradle` root (`classpath 'com.android.tools.build:gradle:9.5.2'`) |
| Kotlin | 2.2.10 | `build.gradle` root (`kotlin-gradle-plugin:2.2.10`) |
| `compileSdk` / `targetSdk` | 36 | `TMessagesProj_App/build.gradle`, `TMessagesProj_AppStandalone`, `TMessagesProj_AppHuawei` |
| `minSdk` | 23 | `defaultConfig` modul app |
| `buildToolsVersion` | 36.0.0 | modul app; Dockerfile memasang `build-tools;36.0.0` |
| NDK | 27.2.12479018 | `ndkVersion` modul app; Dockerfile `ANDROID_NDK_VERSION` |
| CMake | 3.22.1 | `externalNativeBuild.cmake.version`; Dockerfile memasang `cmake;3.22.1` |
| Android command-line tools | 15859902 | Dockerfile `ANDROID_CMDLINE_TOOLS_VERSION` |
| Versi aplikasi | `7494` / `13.5.0` | `gradle.properties` (`APP_VERSION_CODE`, `APP_VERSION_NAME`) |
| Target native | `tmessages.49`, `twidget` | `externalNativeBuild.cmake.targets` |
| STL / platform NDK | `c++_static` / `android-23` | argument CMake di modul app |

Flag gradle yang aktif di `gradle.properties` dan berpengaruh pada ukuran: `android.enableR8.fullMode=true`, `android.r8.optimizedResourceShrinking=true`, `android.enableResourceOptimizations=true`. `android.enableJetifier=true` juga aktif, tetapi itu transformasi dependency saat build, bukan pengurang ukuran APK.

Docker memakai `gradle` system 9.9.2 di dalam image, bukan `./gradlew` wrapper. Keduanya 9.9.2, jadi versi konsisten; untuk build non-Docker, pakai wrapper supaya versi tetap terkunci.

## 3. Build dengan Docker

Dockerfile ada di root BorneoGram (`/path/to/BorneoGram/Dockerfile`). Isinya:

- `FROM gradle:9.9.2-jdk17`
- memasang command-line tools 15859902, platform `android-36`, build-tools `36.0.0`, NDK `27.2.12479018`, dan CMake `3.22.1` lewat `sdkmanager`
- `CMD` menyalin `/home/source` ke `/home/gradle`, lalu menjalankan tugas build, lalu menyalin output kembali ke `/home/source`. Dengan `64-no-huawei.patch` terpakai, ada dua tugas (tanpa Huawei); tanpa patch itu, ada tiga (termasuk Huawei):

```
:TMessagesProj_App:bundleBundleAfatRelease
:TMessagesProj_AppStandalone:assembleAfatStandalone
:TMessagesProj_AppHuawei:assembleAfatRelease   # hanya bila patch 64 tidak dipakai
```

Perhatikan cakupan itu: Dockerfile **tidak** membangun `:TMessagesProj_App:assembleAfatRelease` (APK regular). Ia membangun AAB `bundleAfat` dan APK standalone; APK Huawei hanya muncul bila patch 64 tidak dipakai. Dengan `64`, `settings.gradle` tidak memuat modul Huawei, jadi task Huawei tidak tersedia. Untuk APK regular universal, jalankan Gradle (bagian 4) atau tambah task tersebut ke `CMD`.

Langkah:

```sh
cd /path/to/BorneoGram

# Submodule wajib ada: tdlib, ffmpeg, libvpx, dav1d, dan included build media3.
git submodule update --init --recursive --depth=1

docker build -t borneogram-build .

docker run --rm -v "$PWD":/home/source borneogram-build
```

Setelah selesai, output di staging di dalam checkout:

```
TMessagesProj/build/outputs/apk/          # APK standalone (dan Huawei bila patch 64 tidak dipakai; disalin Dockerfile)
TMessagesProj/build/outputs/bundle/       # AAB bundleAfat
TMessagesProj/build/outputs/mapping/...   # mapping untuk dua modul (tiga tanpa patch 64)
```

`TMessagesProj/build/outputs/apk` adalah direktori staging yang dibuat Dockerfile, bukan output modul app biasa. Nama file mengikuti `apkName` masing-masing modul: `app.apk` (standalone) dan, bila patch 64 tidak dipakai, `app-huawei.apk` (Huawei). Cek dengan `ls -l`, jangan mengasumsikan urutan.

Kalau Anda butuh APK regular lewat Docker tanpa mengubah Dockerfile, jalankan task yang sama di dalam image dan salin outputnya kembali:

```sh
docker run --rm -v "$PWD":/home/source borneogram-build sh -c '
  cp -R /home/source/. /home/gradle &&
  cd /home/gradle &&
  gradle --parallel :TMessagesProj_App:assembleAfatRelease --stacktrace &&
  mkdir -p /home/source/TMessagesProj/build/outputs/apk &&
  cp -R /home/gradle/TMessagesProj_App/build/outputs/apk/. /home/source/TMessagesProj/build/outputs/apk/
'
```

Perintah ini hanya contoh; kalau Anda memakainya berulang, lebih baik tambah task itu ke `CMD` di Dockerfile supaya satu sumber kebenaran.

Catatan:

- Build Docker butuh submodule terinisialisasi; tanpa `tdlib`, `ffmpeg`, `libvpx`, `dav1d`, atau `TMessagesProj_Modules/media`, native/included build akan gagal.
- Build Docker memakai keystore dummy di `TMessagesProj/config/release.keystore` dan password di `gradle.properties` (`android`). Itu untuk build lokal, bukan distribusi.
- Cache Gradle (`GRADLE_USER_HOME`) tidak persist antar-kalau tidak Anda volume; build berikutnya bisa lebih lama.
- Jika output terlihat milik `root`, sesuaikan kepemilikan file setelah container selesai (bergantung konfigurasi Docker/user di mesin Anda).
- Tidak ada build Docker dijalankan untuk dokumen ini.

## 4. Build Without Docker

### Prasyarat

- JDK 17 (`java -version` menampilkan 17).
- Android SDK dengan: `platforms;android-36`, `build-tools;36.0.0`, `ndk;27.2.12479018`, `cmake;3.22.1`, `platform-tools`, dan command-line tools 15859902 (untuk `sdkmanager`).
- `ANDROID_HOME` atau `local.properties` berisi `sdk.dir` ke SDK tersebut. `settings.gradle` juga menyalin `sdk.dir` ke `TMessagesProj_Modules/media/local.properties`; kalau tidak ada, AGP jatuh ke `ANDROID_HOME` — perilaku seperti build Docker.
- Submodule terinisialisasi (sama seperti Docker).

```sh
cd /path/to/BorneoGram
git submodule update --init --recursive --depth=1

# Sesuaikan jalur SDK Anda
echo "sdk.dir=/path/to/Android/sdk" > local.properties

export ANDROID_HOME=/path/to/Android/sdk
yes | sdkmanager --sdk_root="$ANDROID_HOME" --licenses
sdkmanager --sdk_root="$ANDROID_HOME" \
  "platforms;android-36" \
  "build-tools;36.0.0" \
  "ndk;27.2.12479018" \
  "cmake;3.22.1" \
  "platform-tools"
```

`local.properties` ada di `.gitignore`; jangan commit path mesin Anda.

### Build

```sh
cd /path/to/BorneoGram

# APK regular universal (afat, release)
./gradlew :TMessagesProj_App:assembleAfatRelease

# APK standalone (.web, minify + shrink)
./gradlew :TMessagesProj_AppStandalone:assembleAfatStandalone

# APK Huawei (minify, tanpa resource shrink; hanya bila patch 64 tidak dipakai — modulnya tidak di-include oleh settings.gradle)
./gradlew :TMessagesProj_AppHuawei:assembleAfatRelease
```

Untuk build debug (lebih cepat, tanpa minify, simbol penuh):

```sh
./gradlew :TMessagesProj_App:assembleAfatDebug
```

Build debug memakai `applicationIdSuffix ".beta"` dan signing debug; untuk pengujian perangkat itu yang sesuai, bukan distribusi.

### Cari dan verifikasi output

Lokasi subdirektori output bergantung versi AGP; pakai `find` daripada mengasumsikan jalur:

```sh
find . -path '*/build/outputs/apk/*' -name '*.apk' -print
```

Ambil APK yang Anda mau (contoh variabel), lalu konfirmasi universal dan keutuhan:

```sh
APK=/path/to/TMessagesProj_App/build/outputs/apk/<path>/app.apk

# Keempat ABI harus ada
unzip -l "$APK" | grep -E 'lib/(armeabi-v7a|arm64-v8a|x86|x86_64)/.*\.so$'

# Alignment dan signature
zipalign -c -p 4 "$APK"
apksigner verify --verbose "$APK"
```

`zipalign` dan `apksigner` bukan alat kompresi; mereka memastikan alignment dan keaslian. APK yang tidak lolos keduanya tidak akan diinstal/diterbitkan dengan aman.

Catatan keystore: build release menandatangani dengan `TMessagesProj/config/release.keystore` dan password/alias di `gradle.properties`. Checkout ini menyertakan keystore dummy dan `google-services.json` placeholder (sesuai README BorneoGram). Ganti dengan keystore dan Firebase config Anda sebelum menerbitkan; jangan distribusikan dengan keystore dummy.

Tidak ada build dijalankan di mesin ini untuk dokumen ini. Setelah Anda membangun, catat varian, command, dan hasil (termasuk ukuran APK dan daftar ABI) di `walkthrough.md` — itu bukti, bukan asumsi.

## 5. Persiapan logo dan adaptive icon

Aturan: jangan memakai logo standar Telegram (plane putih di lingkaran biru) dan jangan menyalin aset dari repositori/site Telegram. README BorneoGram sendiri melarang nama "Telegram" tanpa catatan unofficial dan logo standar tersebut. Buat atau gunakan mark asli (atau paket dengan lisensi dan atribusi jelas).

Struktur icon yang dipakai app:

- Adaptive icon: `TMessagesProj/src/main/res/mipmap-anydpi-v26/ic_launcher.xml` dan `ic_launcher_round.xml`.
- Icon legacy: `mipmap-*/ic_launcher.png` dan `mipmap-*/ic_launcher_round.png` (mdpi sampai xxxhdpi).
- Referensi di manifest: `@mipmap/ic_launcher` dan `@mipmap/ic_launcher_round` (`TMessagesProj/src/main/AndroidManifest.xml`).
- Icon adaptive saat ini memakai `@drawable/icon_background`, `@mipmap/icon_foreground`, dan `@drawable/icon_plane` (plus varian `_round` / `_sa`). Buka hasilnya di perangkat/emulator dan pastikan bukan paper plane/lingkaran gaya Telegram. Kalau iya, ganti.

Langkah persiapan:

1. **Rancang mark asli** dengan latar, foreground, dan versi monokrom (untuk ikon themed). Ukuran kanvas adaptive icon: viewport 108dp, area aman 72dp; foreground dieksplorasi 432×432 px untuk desain, lalu di-resolve per densitas.
2. **Ekspor foreground/background** sesuai kebutuhan layer. Untuk icon legacy, ukuran standar: mdpi 48, hdpi 72, xhdpi 96, xxhdpi 144, xxxhdpi 192 px (per `ic_launcher.png` dan `_round.png`).
3. **Ganti file dengan nama yang sama** agar manifest tidak perlu diubah: `mipmap-anydpi-v26/ic_launcher.xml`, `ic_launcher_round.xml`, dan file PNG di `mipmap-*/`. Jika mengganti source vector/drawable, perbarui referensi di XML adaptive icon.
4. **Periksa varian lain** di tree: ada `icon_2` … `icon_6` (`icon_2_launcher.png`, dan seterusnya). Itu bisa menjadi alternatif, tapi verifikasi masing-masing asli dan tidak ada yang ditarik dari Telegram.
5. **Nama aplikasi**: cek `app_name` di `strings.xml`; hindari nama/branding resmi "Telegram" tanpa penanda unofficial.
6. **Uji**: build debug, instal ke emulator/perangkat, lihat launcher di layar utama, ikon themed (monokrom), dan ikon round. Cek juga `aapt2 dump badging app.apk` untuk daftar icon yang dipakai.

Jangan menyalin file icon dari proyek Telegram atau eksternal tanpa izin/lisensi. Jika memakai paket ikon pihak ketiga, simpan atribusi dan syarat licensenya di repo.

## 6. Mengukur dan mengurangi ukuran APK

APK sudah berupa ZIP; "kompresi" di sini berarti apa yang dipaketkan dan didekompresi saat build, bukan men-zip ulang file APK. Men-zip ulang APK yang sudah ditandatangani akan merusak signature; kalau benar-benar perlu repak, lakukan `zipalign` lalu `apksigner` lagi, dan ukur ulang.

Yang sudah aktif di build files (jangan dianggap otomatis berlaku untuk semua modul):

- R8 full mode, optimized resource shrinking, dan resource optimizations (`gradle.properties`).
- `minifyEnabled true` + `shrinkResources true` untuk `:TMessagesProj_App` release dan `:TMessagesProj_AppStandalone` standalone.
- `:TMessagesProj_AppHuawei` release (tanpa patch 64): `minifyEnabled true` tetapi `shrinkResources false` — ijin/resource shrink tidak aktif untuk modul ini.
- Root `build.gradle` membuang font JLatexMath yang tidak dikirim (total ~764 KB di `assets/org/scilab/forge/jlatexmath/fonts/`, dengan ~290 KB dibuang untuk `latin/optional/` dan `maths/optional/`).

Sumber ukuran yang biasanya paling dominan adalah library native (`libtd`, `libtgnet`, `libtwidget`, dll.) dan simbol debug. Beberapa pegangan, berurut dari yang paling perlu diukur:

1. **Simbol debug native.** Semua build type app menetapkan `ndk.debugSymbolLevel = 'FULL'`, termasuk release. Untuk APK sideload, pertimbangkan `NO_SYMBOLS` (atau `SYMBOLS`) di build type release/standalone. Ini sering menghapus bagian terbesar dari `.so`. Trade-off: crash native kehilangan simbol di build tersebut; pertahankan `FULL` untuk build CI/debug atau simpan symbol terpisah. Ini perubahan build file — uji setelahnya, jangan asumsikan pengurangannya.
2. **Satu APK multi-ABI vs per-ABI.** Universal memuat empat set `.so`, jadi lebih besar. APK per-ABI jauh lebih kecil, tapi tidak universal. Pilih berdasarkan kebutuhan distribusi, bukan sekadar ukuran.
3. **`packaging.jniLibs.useLegacyPackaging`.** App/Standalone menetapkan `true` (packing legacy: `.so` tidak ter-compress di APK, dipaketkan dan diekstrak saat instal). Mematikannya membuat `.so` ter-compress — APK lebih kecil, instal/first launch bisa lebih lambat. Ukur di perangkat yang sama sebelum mengadopsinya.
4. **Resource dan asset yang tidak dipakai.** `shrinkResources` hanya bekerja bersama R8/minify. `androidResources.localeFilters += ["zz"]` dan `noCompress += "pack"` sudah ada; cek apakah direktori `assets/pack` memang harus tanpa kompresi. Kalau tidak, menghapus entri `noCompress` itu bisa mengurangi ukuran, tetapi jangan dilakukan tanpa tahu isi `pack`.
5. **AAB untuk Play.** `bundleBundleAfatRelease` memberi pengiriman per perangkat dari Play (download lebih kecil di perangkat), tetapi bukan APK universal untuk sideload.
6. **Modul Huawei (tanpa patch 64).** Karena `shrinkResources false`, mengaktifkannya bisa mengurangi ukuran, tetapi risiko hilang resource spesifik Huawei; uji fitur Huawei setelahnya. Dengan patch 64, modul ini tidak dibangun sama sekali.

Ukur, jangan menebak:

```sh
ls -l app.apk
unzip -l app.apk | tail -1                  # jumlah entri
unzip -l app.apk | sort -k1 -n -r | head -30 # entri terbesar
```

Bandingkan build sebelum/sesudah pada commit yang sama, dengan command dan tanda tangan yang sama. Sebutkan angka apa yang berubah dan apa trade-offnya di `walkthrough.md`. Jangan klaim "lebih kecil" tanpa angka sebelum/sesudah.

Yang tidak mengurangi ukuran: `zipalign`, `apksigner`, atau menambah simbol. Keduanya justru menambah overhead metadata/signature.

## 7. Ringkasan verifikasi

Setelah build (di mesin Anda), ini yang harus terbukti, bukan diasumsikan:

- [ ] APK regular universal ada dan memuat `lib/` untuk keempat ABI (`unzip -l`).
- [ ] `zipalign -c -p 4` dan `apksigner verify` lolos.
- [ ] Versi code/name sesuai build (`74949`/`13.5.0` untuk afat release, atau sesuai flavor yang dipakai).
- [ ] Logo/adaptive icon yang terpasang bukan logo Telegram dan tampil benar (termasuk themed/round).
- [ ] Jika mengubah konfigurasi ukuran (simbol, legacy packaging, shrink), ada angka sebelum/sesudah dan catatan trade-off.
- [ ] Hasil dicatat di `walkthrough.md` dengan command dan keluaran.

Dokumen ini tidak menjalankan build dan tidak mengubah patch, donor, atau remote.
