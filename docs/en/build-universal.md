# Universal build, Docker, logo, and APK size

This document explains how to build a universal BorneoGram 13.5.0 APK — one APK containing the native libraries for all four architectures — with Docker and without Docker, plus logo/adaptive-icon preparation and how to measure/reduce APK size.

**Documentation status:** no Gradle/Android build was run on this machine. All commands below are steps to run on your machine; no build result is claimed here. This document does not modify modules, patches, donors, or the remote.

## 1. What "universal" means in BorneoGram 13.5.0

There is no task or variant named `universal` in the BorneoGram build files. What exists is the `afat` flavor (APK) and `bundleAfat` (AAB), and both filter native libraries to four architectures:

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

Because there is no `splits` block in any module (`splits`, `universalApk`, or a universal variant was not found in `*.gradle`), Gradle does not create per-ABI splits. Consequently `assembleAfatRelease` produces **one APK** containing all four `.so` sets — that is what "universal" means here. This is not a build-result claim; it is the result of reading the build files, and must be confirmed with `unzip -l` after the build (section 4).

Practical consequences:

- One APK for `armeabi-v7a`, `arm64-v8a`, `x86`, and `x86_64`. The APK is larger than a per-ABI APK, but it is a single file for all devices.
- `bundleBundleAfatRelease` produces an **AAB**, not a universal APK. AAB for Google Play is per-device on the Play side; for sideload use an APK, not an AAB.
- `assembleAfatRelease` for the `:TMessagesProj_App` module uses the output name `app.apk` (`telegramApp { apkName = "app.apk" }`).
- `assembleAfatStandalone` (module `:TMessagesProj_AppStandalone`, build type `standalone` + flavor `afat`) also outputs `app.apk`, with `applicationIdSuffix ".web"`, `minifyEnabled true`, and `shrinkResources true`.
- `assembleAfatRelease` for `:TMessagesProj_AppHuawei` outputs `app-huawei.apk` (this module is used only when patch 64 is not applied); release build type has `minifyEnabled true` but `shrinkResources false`.
- The version code digit for each flavor is added by `TelegramBuildAppPlugin`: `afat` → `9`, `bundleAfat` → `1`. With `APP_VERSION_CODE=7494`, the results are `74949` (afat) and `74941` (bundleAfat).

- Do not enable `splits { abi { enable = true } }` just to "make universal": per-ABI splits produce multiple outputs, while this project assumes one APK per variant (`app.apk`) with a version-code digit per flavor. The universal required here is one multi-ABI APK, not a split.

Quick check after the build (section 4):

```sh
unzip -l app.apk | grep -E 'lib/(armeabi-v7a|arm64-v8a|x86|x86_64)/.*\.so$'
```

Expected: `lib/` entries for all four ABI directories. If only one ABI is present, the flavor/`abiFilters` or the split differs from this assumption.

## 2. Tooling, SDK, and NDK versions

The numbers below are read from build files, not assumed:

| Component | Version | Source |
|---|---|---|
| Gradle | 9.9.2 | `gradle/wrapper/gradle-wrapper.properties`; Docker image `gradle:9.9.2-jdk17` |
| JDK | 17 | Docker image tag; Java 17 `compileOptions` in the app module |
| Android Gradle Plugin (AGP) | 9.5.2 | root `build.gradle` (`classpath 'com.android.tools.build:gradle:9.5.2'`) |
| Kotlin | 2.2.10 | root `build.gradle` (`kotlin-gradle-plugin:2.2.10`) |
| `compileSdk` / `targetSdk` | 36 | `TMessagesProj_App/build.gradle`, `TMessagesProj_AppStandalone`, `TMessagesProj_AppHuawei` |
| `minSdk` | 23 | app module `defaultConfig` |
| `buildToolsVersion` | 36.0.0 | app module; Dockerfile installs `build-tools;36.0.0` |
| NDK | 27.2.12479018 | app module `ndkVersion`; Dockerfile `ANDROID_NDK_VERSION` |
| CMake | 3.22.1 | `externalNativeBuild.cmake.version`; Dockerfile installs `cmake;3.22.1` |
| Android command-line tools | 15859902 | Dockerfile `ANDROID_CMDLINE_TOOLS_VERSION` |
| App version | `7494` / `13.5.0` | `gradle.properties` (`APP_VERSION_CODE`, `APP_VERSION_NAME`) |
| Native targets | `tmessages.49`, `twidget` | `externalNativeBuild.cmake.targets` |
| STL / NDK platform | `c++_static` / `android-23` | CMake arguments in the app module |

Gradle flags active in `gradle.properties` that affect size: `android.enableR8.fullMode=true`, `android.r8.optimizedResourceShrinking=true`, `android.enableResourceOptimizations=true`. `android.enableJetifier=true` is also active, but that is a dependency transformation during the build, not an APK size reducer.

Docker uses the system `gradle` 9.9.2 inside the image, not the `./gradlew` wrapper. Both are 9.9.2, so versions stay consistent; for non-Docker builds use the wrapper to keep the version pinned.

## 3. Build with Docker

The Dockerfile is at the root of BorneoGram (`/path/to/BorneoGram/Dockerfile`). It contains:

- `FROM gradle:9.9.2-jdk17`
- installs command-line tools 15859902, platform `android-36`, build-tools `36.0.0`, NDK `27.2.12479018`, and CMake `3.22.1` via `sdkmanager`
- `CMD` copies `/home/source` to `/home/gradle`, runs the build tasks, then copies outputs back to `/home/source`. With `64-no-huawei.patch` applied there are two tasks (no Huawei); without that patch there are three (including Huawei):

```
:TMessagesProj_App:bundleBundleAfatRelease
:TMessagesProj_AppStandalone:assembleAfatStandalone
:TMessagesProj_AppHuawei:assembleAfatRelease   # only when patch 64 is not applied
```

Note the scope: the Dockerfile **does not** build `:TMessagesProj_App:assembleAfatRelease` (the regular APK). It builds the `bundleAfat` AAB and the standalone APK; the Huawei APK appears only when patch 64 is not applied. With `64`, `settings.gradle` does not include the Huawei module, so the Huawei task is unavailable. For a regular universal APK, run Gradle (section 4) or add that task to `CMD`.

Steps:

```sh
cd /path/to/BorneoGram

# Required submodules: tdlib, ffmpeg, libvpx, dav1d, and the included media3 build.
git submodule update --init --recursive --depth=1

docker build -t borneogram-build .

docker run --rm -v "$PWD":/home/source borneogram-build
```

When finished, outputs are in staging inside the checkout:

```
TMessagesProj/build/outputs/apk/          # standalone APK (and Huawei when patch 64 is not applied; copied by the Dockerfile)
TMessagesProj/build/outputs/bundle/       # bundleAfat AAB
TMessagesProj/build/outputs/mapping/...   # mapping for two modules (three without patch 64)
```

`TMessagesProj/build/outputs/apk` is a staging directory created by the Dockerfile, not the normal app module output. File names follow each module's `apkName`: `app.apk` (standalone) and, when patch 64 is not applied, `app-huawei.apk` (Huawei). Check with `ls -l`; do not assume the order.

If you need a regular APK through Docker without changing the Dockerfile, run the same task inside the image and copy the output back:

```sh
docker run --rm -v "$PWD":/home/source borneogram-build sh -c '
  cp -R /home/source/. /home/gradle &&
  cd /home/gradle &&
  gradle --parallel :TMessagesProj_App:assembleAfatRelease --stacktrace &&
  mkdir -p /home/source/TMessagesProj/build/outputs/apk &&
  cp -R /home/gradle/TMessagesProj_App/build/outputs/apk/. /home/source/TMessagesProj/build/outputs/apk/
'
```

This command is only an example; if you use it repeatedly, it is better to add that task to `CMD` in the Dockerfile so there is one source of truth.

Notes:

- A Docker build needs initialized submodules; without `tdlib`, `ffmpeg`, `libvpx`, `dav1d`, or `TMessagesProj_Modules/media`, the native/included build will fail.
- The Docker build uses a dummy keystore at `TMessagesProj/config/release.keystore` and the password in `gradle.properties` (`android`). That is for local builds, not distribution.
- The Gradle cache (`GRADLE_USER_HOME`) is not persistent unless you volume it; the next build may take longer.
- If outputs look owned by `root`, adjust file ownership after the container exits (depends on your Docker/user configuration on your machine).
- No Docker build was run for this document.

## 4. Build Without Docker

### Prerequisites

- JDK 17 (`java -version` shows 17).
- Android SDK with: `platforms;android-36`, `build-tools;36.0.0`, `ndk;27.2.12479018`, `cmake;3.22.1`, `platform-tools`, and command-line tools 15859902 (for `sdkmanager`).
- `ANDROID_HOME` or `local.properties` containing `sdk.dir` to that SDK. `settings.gradle` also copies `sdk.dir` to `TMessagesProj_Modules/media/local.properties`; if it is missing, AGP falls back to `ANDROID_HOME` — behavior like the Docker build.
- Submodules initialized (same as Docker).

```sh
cd /path/to/BorneoGram
git submodule update --init --recursive --depth=1

# Adjust your SDK path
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

`local.properties` is in `.gitignore`; do not commit your machine's path.

### Build

```sh
cd /path/to/BorneoGram

# Regular universal APK (afat, release)
./gradlew :TMessagesProj_App:assembleAfatRelease

# Standalone APK (.web, minify + shrink)
./gradlew :TMessagesProj_AppStandalone:assembleAfatStandalone

# Huawei APK (minify, no resource shrink; only when patch 64 is not applied — the module is not included by settings.gradle)
./gradlew :TMessagesProj_AppHuawei:assembleAfatRelease
```

For a debug build (faster, no minify, full symbols):

```sh
./gradlew :TMessagesProj_App:assembleAfatDebug
```

The debug build uses `applicationIdSuffix ".beta"` and debug signing; for device testing that is appropriate, not for distribution.

### Locate and verify output

Output subdirectory names depend on the AGP version; use `find` instead of assuming a path:

```sh
find . -path '*/build/outputs/apk/*' -name '*.apk' -print
```

Take the APK you want (example variable), then confirm universality and integrity:

```sh
APK=/path/to/TMessagesProj_App/build/outputs/apk/<path>/app.apk

# All four ABIs must be present
unzip -l "$APK" | grep -E 'lib/(armeabi-v7a|arm64-v8a|x86|x86_64)/.*\.so$'

# Alignment and signature
zipalign -c -p 4 "$APK"
apksigner verify --verbose "$APK"
```

`zipalign` and `apksigner` are not compression tools; they ensure alignment and authenticity. An APK that fails both will not install/publish safely.

Keystore note: release builds sign with `TMessagesProj/config/release.keystore` and the password/alias in `gradle.properties`. This checkout includes a dummy keystore and a placeholder `google-services.json` (per the BorneoGram README). Replace them with your keystore and Firebase config before publishing; do not distribute with the dummy keystore.

No build was run on this machine for this document. After you build, record the variant, command, and result (including APK size and the ABI list) in `walkthrough.md` — that is evidence, not an assumption.

## 5. Logo and adaptive-icon preparation

Rule: do not use the standard Telegram logo (white plane in a blue circle) and do not copy assets from the Telegram repository/site. The BorneoGram README itself forbids the name "Telegram" without an unofficial note and forbids that standard logo. Create or use an original mark (or a package with a license and attribution).

Icon structure used by the app:

- Adaptive icon: `TMessagesProj/src/main/res/mipmap-anydpi-v26/ic_launcher.xml` and `ic_launcher_round.xml`.
- Legacy icons: `mipmap-*/ic_launcher.png` and `mipmap-*/ic_launcher_round.png` (mdpi through xxxhdpi).
- Manifest references: `@mipmap/ic_launcher` and `@mipmap/ic_launcher_round` (`TMessagesProj/src/main/AndroidManifest.xml`).
- The current adaptive icon uses `@drawable/icon_background`, `@mipmap/icon_foreground`, and `@drawable/icon_plane` (plus `_round` / `_sa` variants). Open it on a device/emulator and make sure it is not the Telegram paper-plane/circle style. If it is, replace it.

Preparation steps:

1. **Design an original mark** with background, foreground, and a monochrome version (for themed icons). Adaptive-icon canvas: viewport 108dp, safe zone 72dp; foreground is explored at 432×432 px for design, then resolved per density.
2. **Export foreground/background** as needed for layers. For legacy icons, standard sizes: mdpi 48, hdpi 72, xhdpi 96, xxhdpi 144, xxxhdpi 192 px (for both `ic_launcher.png` and `_round.png`).
3. **Replace files with the same names** so the manifest needs no change: `mipmap-anydpi-v26/ic_launcher.xml`, `ic_launcher_round.xml`, and the PNGs in `mipmap-*/`. If you replace a source vector/drawable, update the reference in the adaptive-icon XML.
4. **Check other variants** in the tree: there are `icon_2` … `icon_6` (`icon_2_launcher.png`, and so on). They may be alternatives, but verify each is original and none came from Telegram.
5. **App name**: check `app_name` in `strings.xml`; avoid the official "Telegram" name/branding without an unofficial marker.
6. **Test**: build a debug APK, install it on an emulator/device, check the launcher on the home screen, the themed icon (monochrome), and the round icon. Also run `aapt2 dump badging app.apk` to list the icons used.

Do not copy icon files from the Telegram project or an external source without permission/license. If you use a third-party icon package, keep its attribution and license terms in the repo.

## 6. Measuring and reducing APK size

An APK is already a ZIP; "compression" here means what is packaged and decompressed during the build, not re-zipping the APK file. Re-zipping a signed APK breaks the signature; if repacking is truly needed, run `zipalign` then `apksigner` again, and re-measure.

What is already active in the build files (do not assume it applies to every module):

- R8 full mode, optimized resource shrinking, and resource optimizations (`gradle.properties`).
- `minifyEnabled true` + `shrinkResources true` for `:TMessagesProj_App` release and `:TMessagesProj_AppStandalone` standalone.
- `:TMessagesProj_AppHuawei` release (without patch 64): `minifyEnabled true` but `shrinkResources false` — resource/minification shrink is not active for this module.
- The root `build.gradle` drops the JLatexMath fonts that are not shipped (about 764 KB total in `assets/org/scilab/forge/jlatexmath/fonts/`, with about 290 KB dropped for `latin/optional/` and `maths/optional/`).

The size sources that usually dominate are native libraries (`libtd`, `libtgnet`, `libtwidget`, etc.) and debug symbols. Some levers, ordered by what is most worth measuring:

1. **Native debug symbols.** All app build types set `ndk.debugSymbolLevel = 'FULL'`, including release. For a sideload APK, consider `NO_SYMBOLS` (or `SYMBOLS`) in the release/standalone build type. This often removes the largest part of the `.so`. Trade-off: native crashes lose symbols in that build; keep `FULL` for CI/debug builds or store separate symbols. This is a build-file change — test it afterward; do not assume the reduction.
2. **One multi-ABI APK vs per-ABI.** A universal APK carries four `.so` sets, so it is larger. A per-ABI APK is much smaller but not universal. Choose based on distribution needs, not size alone.
3. **`packaging.jniLibs.useLegacyPackaging`.** App/Standalone set it to `true` (legacy packaging: `.so` is not compressed in the APK, packaged and extracted at install). Disabling it compresses `.so` — a smaller APK, but slower install/first launch. Measure on the same device before adopting it.
4. **Unused resources and assets.** `shrinkResources` only works with R8/minify. `androidResources.localeFilters += ["zz"]` and `noCompress += "pack"` are already present; check whether the `assets/pack` directory really must stay uncompressed. If not, removing that `noCompress` entry may reduce size, but do not do it without knowing what is in `pack`.
5. **AAB for Play.** `bundleBundleAfatRelease` gives per-device delivery from Play (smaller download on the device), but it is not a universal APK for sideload.
6. **Huawei module (without patch 64).** Because `shrinkResources` is false, enabling it can reduce size, but there is a risk of losing Huawei-specific resources; test Huawei features afterward. With patch 64 the module is not built at all.

Measure, do not guess:

```sh
ls -l app.apk
unzip -l app.apk | tail -1                  # entry count
unzip -l app.apk | sort -k1 -n -r | head -30 # largest entries
```

Compare before/after builds on the same commit, with the same command and signature. State in `walkthrough.md` which numbers changed and what the trade-off is. Do not claim "smaller" without before/after numbers.

What does not reduce size: `zipalign`, `apksigner`, or adding symbols. Both just add metadata/signature overhead.

## 7. Verification summary

After building (on your machine), these must be proven, not assumed:

- [ ] The regular universal APK exists and contains `lib/` for all four ABIs (`unzip -l`).
- [ ] `zipalign -c -p 4` and `apksigner verify` pass.
- [ ] Version code/name match the build (`74949`/`13.5.0` for afat release, or whichever flavor was used).
- [ ] The installed logo/adaptive icon is not the Telegram logo and displays correctly (including themed/round).
- [ ] If a size configuration changed (symbols, legacy packaging, shrink), there are before/after numbers and a trade-off note.
- [ ] The result is recorded in `walkthrough.md` with the command and output.

This document does not run a build and does not modify patches, donors, or the remote.
