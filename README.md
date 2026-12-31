# patch-tg

Patch set and analysis for BorneoGram. Patch files here are prepared for review; nothing is applied to BorneoGram automatically.

- [`docs/en/feature-client.md`](docs/en/feature-client.md) — feature catalog, patch backlog, and per-wave notes for Inugram, Mercurygram, and Momogram.
- [`docs/en/plan.md`](docs/en/plan.md) — roadmap: goals, measured baseline, tasks T1–T7, acceptance criteria.
- [`docs/en/walkthrough.md`](docs/en/walkthrough.md) — append-only record of actions, checks, results, and open items.
- [`docs/en/build-universal.md`](docs/en/build-universal.md) — universal APK (one APK for all four ABIs), Docker vs `Without Docker` builds, tooling/SDK/NDK versions, logo/adaptive-icon prep, and APK size/compression checks.
- [`patches/inugram/`](patches/inugram/) — Wave A: 4 lifecycle-cleanup patches (stack 4/4).
- [`patches/mercurygram/`](patches/mercurygram/) — Wave M: 11 Mercurygram commits that apply cleanly (stack 11/11), including one memory-leak commit that replaces five smaller Inugram leak fixes.
- [`patches/borneo/`](patches/borneo/) — Wave BM: 64 patches adding the **BorneoGram** settings screen with forty-eight per-account switches, one performance backport, two per-chat actions, the app label set to **BorneoGram** by `63-app-name.patch` (patch-tg [`508f90aee340`](https://github.com/notfitra/patch-tg/commit/508f90aee340)), and `64-no-huawei.patch` (patch-tg [`e5b9def6cc78`](https://github.com/notfitra/patch-tg/commit/e5b9def6cc78)) removing the Huawei module and its Docker/Gradle targets (stack 64/64).
- [`waves/`](waves/) — batch manifests: which patches go together, in what order.
- [`tools/inventory.py`](tools/inventory.py) — donor inventory (`apply --check` + donor-only symbol scan); the primary tool.
- [`tools/check_batch.py`](tools/check_batch.py) — batch conflict test in a scratch copy (Python standard library, no dependencies); the primary tool. Target stays read-only.

The inventory is a snapshot, not a gate. The checked-in [`tools/inventory.json`](tools/inventory.json) is the 526-entry snapshot from Inugram [`4a379d80`](https://github.com/teidesu/inugram/commit/4a379d80) against BorneoGram [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa): 304 apply, 222 fail, 90 external, 214 clean. Regenerate it after a donor or target change with `python3 tools/inventory.py --donor /path/to/inugram --target /path/to/BorneoGram --series series --out tools/inventory.json`; its output must match the checked-in file byte for byte. An entry with `"ok": false` does not apply textually to the target, and an entry with non-empty `external_symbols` applies but adds Inugram-only symbols, so it can still fail to compile — both are gaps to triage, not a reason to distrust the other entries.

All 79 patches across the three waves are prepared for review; on BorneoGram 13.5.0 ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d)) Wave A stacks `4/4` and Wave M `11/11`, while Wave BM stacks `64/64` with `0 conflict` (23 patches re-anchored or rewritten; see [`tools/wave-bm-report.txt`](tools/wave-bm-report.txt) and [`docs/en/walkthrough.md`](docs/en/walkthrough.md)). Scope: patch preparation only — BorneoGram is kept read-only here, and the Android build, device tests, and heap profiling happen on your machine.

## Applying the patches

Check the batch first in a scratch copy — the target stays read-only — with `python3 tools/check_batch.py`, the primary tool:

```sh
cd /path/to/patch-tg
python3 tools/check_batch.py --target /path/to/BorneoGram --list waves/wave-a.txt
python3 tools/check_batch.py --target /path/to/BorneoGram --patch-dir patches/mercurygram --list waves/wave-m.txt
python3 tools/check_batch.py --target /path/to/BorneoGram --patch-dir patches/borneo --list waves/wave-bm.txt
```

The tool is pure Python standard library (no dependencies): it prints the same summary, writes the same `batch-report.json`, and exits 0 without conflicts or 2 with them. It never writes to the target; all stacking happens in a scratch copy.

Prerequisites: a **clean BorneoGram 13.5.0** checkout ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d), what `git log -1` should show), git, JDK 17 and the Android SDK. The patches carry exact context lines from it. 13.5.0 changed `MessageObject.isDocument()` to `getDocumentFast()` and renamed many generated `TLRPC.*` types to `TLGen_*` (e.g. `TLRPC.Dialog` → `TLGen_Dialog`), so patches written against 13.4.0–13.4.4 need the adapted copies in this tree; patches `12` and everything after it do not stack on 13.4.0–13.4.3, and the 13.4.4 revision of patch `12` is superseded here.

```sh
PATCH_ROOT=/path/to/patch-tg
cd /path/to/BorneoGram
git status --porcelain          # must print nothing
```

Each wave has a manifest in `waves/`; apply them **in order**, `wave-a` → `wave-m` → `wave-bm`:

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

To dry-run first, add `--check` instead of applying:

```sh
git apply --check "$PATCH_ROOT/patches/borneo/01-settings-prefs.patch"
```

Build and install:

```sh
./gradlew TMessagesProj_App:assembleAfatDebug
adb install -r TMessagesProj_App/build/outputs/apk/afat/debug/*.apk
```

For universal variants (one APK for four ABIs), Docker options, logo/adaptive-icon prep, and how to measure/reduce APK size, see [docs/en/build-universal.md](docs/en/build-universal.md). That document does not run a build; follow its commands on your machine and record the results in [`docs/en/walkthrough.md`](docs/en/walkthrough.md).

Patch `25` edits `TMessagesProj/jni/Defines.h`, so the native libraries rebuild as part of the Gradle run — do not skip it by reusing an older build directory.

Patch `63-app-name.patch` ([`508f90aee340906a58c2f6489b9cdda13dfb5a47`](https://github.com/notfitra/patch-tg/commit/508f90aee340906a58c2f6489b9cdda13dfb5a47)) changes exactly five `android:label` lines — `debug/AndroidManifest.xml`, `debug/AndroidManifest_SDK23.xml`, `release/AndroidManifest.xml`, `release/AndroidManifest_SDK23.xml` and `release/AndroidManifest_standalone.xml` — from `@string/AppName`/`@string/AppNameBeta` to the literal `BorneoGram`. It adds no string resource, asset or code, and is one of the patches that apply standalone.

Patch `64-no-huawei.patch` ([`e5b9def6cc7884c84f3e00e32d85b6ffea672e41`](https://github.com/notfitra/patch-tg/commit/e5b9def6cc7884c84f3e00e32d85b6ffea672e41)) removes `include ':TMessagesProj_AppHuawei'` from `settings.gradle`, the Huawei buildscript repository/classpath from the root `build.gradle`, and the Huawei task/output copies from `Dockerfile`. The regular `:TMessagesProj_App:assembleAfatRelease` and `:TMessagesProj_AppStandalone:assembleAfatStandalone` builds are untouched; apply `64` before building if the Huawei APK is not wanted.

After installing, open **Settings → BorneoGram** for the 48 app-wide switches (Interface, Chats, Privacy, Secret chats), and the chat's **⋮** menu for the two per-chat actions (*Always spoiler media*, *Delete after send*). The full switch table, with keys and defaults, is in [`patches/borneo/README.md`](patches/borneo/README.md).

Revert everything (patches add new files, so `checkout` alone is not enough):

```sh
git checkout -- .
git clean -fd TMessagesProj/src
```

Notes:

- The settings screen is `BorneoSettingsActivity`; values are stored per account in the account's own preferences.
- If an apply stops, the failing patch names the file and hunk. Compare the tree version: `git -C /path/to/BorneoGram log -1` should be [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa) update to 13.5.0 (7494).
- `tools/check_batch.py` reproduces this stacking in a scratch copy without touching BorneoGram; see the commands above.

## Documentation layout

`README.md` is English; `README.id.md` is its Indonesian translation, and the detailed documents live in `docs/en/` (English) or `docs/id/` (Indonesian), each linked from the matching README. The split into two languages is commit [`94070c2ae4427c58b89a4758519798d6531d5005`](https://github.com/notfitra/patch-tg/commit/94070c2ae4427c58b89a4758519798d6531d5005) ("patch-tg: split docs into English and Indonesian"), followed by the walkthrough addendum [`109b1bc1c34e993e7f88b5210fbcb49546cce40b`](https://github.com/notfitra/patch-tg/commit/109b1bc1c34e993e7f88b5210fbcb49546cce40b). Neither commit changed patch content, donors or the remote.

Key hashes at this state:

| What | Commit |
|---|---|
| Patch 63 — app label | [`508f90aee340906a58c2f6489b9cdda13dfb5a47`](https://github.com/notfitra/patch-tg/commit/508f90aee340906a58c2f6489b9cdda13dfb5a47) |
| Patch 64 — no-Huawei build | [`e5b9def6cc7884c84f3e00e32d85b6ffea672e41`](https://github.com/notfitra/patch-tg/commit/e5b9def6cc7884c84f3e00e32d85b6ffea672e41) |
| Docs split (English/Indonesian) | [`94070c2ae4427c58b89a4758519798d6531d5005`](https://github.com/notfitra/patch-tg/commit/94070c2ae4427c58b89a4758519798d6531d5005) |
| Walkthrough addendum | [`109b1bc1c34e993e7f88b5210fbcb49546cce40b`](https://github.com/notfitra/patch-tg/commit/109b1bc1c34e993e7f88b5210fbcb49546cce40b) |
| BorneoGram target | [`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d) |
| Inugram donor | [`4a379d80cb78e65a090f17e041c540ffe8161b06`](https://github.com/teidesu/inugram/commit/4a379d80cb78e65a090f17e041c540ffe8161b06) |
| Mercurygram donor | [`7d69694983e53d8fff5ffc64556e3f523d830e43`](https://github.com/Mercurygram/Mercurygram/commit/7d69694983e53d8fff5ffc64556e3f523d830e43) |
| Momogram donor | [`dfb0c8f1e58511ad99004eaeb5e43be7d7f26586`](https://github.com/im030/Momogram/commit/dfb0c8f1e58511ad99004eaeb5e43be7d7f26586) |

## Committing

Work in this repository; BorneoGram stays read-only. Run the batch check for the wave you touched (see "Applying the patches"), review the diff, then commit on `main` and publish it over the SSH remote (`git@github.com:notfitra/patch-tg.git`):

```sh
cd /path/to/patch-tg
git status --short
git diff --stat
git add <changed files>
git commit -m "patch-tg: <summary of the change>"
git push origin main
```

Verify the push landed:

```sh
git status -sb        # expect: ## main...origin/main
git log --oneline -1
```

Rules:

- Never amend or rewrite a commit that is already on `origin/main`; make a new commit instead, and never force-push `main`.
- Do not change `remote.origin.url` or add a remote — the existing SSH remote is the target.
- No new dependencies: the tooling stays dependency-free Python (standard library only).
- Documentation work does not edit patch files or donor files; `tools/inventory.json` is regenerated with `tools/inventory.py` only when the donor/target/series changes.

If `git push` stops at authentication, check the key with `ssh -T git@github.com`; do not change the repository URL to work around it.

## Repositories

- [BorneoGram](https://github.com/notfitra/BorneoGram) — the base client these patches target (kept read-only here); current HEAD [`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d), Telegram 13.5.0 (7494)
- [Mercurygram](https://github.com/Mercurygram/Mercurygram) — Wave M donor; local HEAD [`7d6969498`](https://github.com/Mercurygram/Mercurygram/commit/7d6969498) (`[MG] add Simplified Chinese translation`), clean, and its 11 commits still stack 11/11
- [Momogram](https://github.com/im030/Momogram) — idea donor for Waves BM 17 and 20–24; local HEAD [`dfb0c8f1e`](https://github.com/im030/Momogram/commit/dfb0c8f1e) (`misc: relicense`), clean
- [Inugram](https://github.com/teidesu/inugram) — Wave A donor and patch-set reference; local HEAD [`4a379d80`](https://github.com/teidesu/inugram/commit/4a379d80) (`changelog and strings`), clean; Wave A stacks 4/4 on 13.5.0
- [Telegram X](https://github.com/TGX-Android/Telegram-X) — reference only (Kotlin/TDLib client; local HEAD [`85316ba2`](https://github.com/TGX-Android/Telegram-X/commit/85316ba2)). Its per-account theme and wallpaper keying informed patches 61–62; no X code can be applied to BorneoGram
- [patch-tg](https://github.com/notfitra/patch-tg) — this repository