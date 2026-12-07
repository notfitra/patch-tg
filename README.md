# patch-tg

Patch set and analysis for BorneoGram. Patch files here are prepared for review; nothing is applied to BorneoGram automatically.

- [`feature-client.md`](feature-client.md) — feature catalog, patch backlog, and per-wave notes for Inugram, Mercurygram, and Momogram.
- [`plan.md`](plan.md) — roadmap: goals, measured baseline, tasks T1–T7, acceptance criteria.
- [`walkthrough.md`](walkthrough.md) — append-only record of actions, checks, results, and open items.
- [`patches/inugram/`](patches/inugram/) — Wave A: 4 lifecycle-cleanup patches (stack 4/4).
- [`patches/mercurygram/`](patches/mercurygram/) — Wave M: 11 Mercurygram commits that apply cleanly (stack 11/11), including one memory-leak commit that replaces five smaller Inugram leak fixes.
- [`patches/borneo/`](patches/borneo/) — Wave BM: 62 patches adding the **BorneoGram** settings screen with forty-seven per-account switches, one performance backport, and two per-chat actions (stack 62/62).
- [`waves/`](waves/) — batch manifests: which patches go together, in what order.
- [`tools/inventory.py`](tools/inventory.py) — donor inventory (`apply --check` + donor-only symbol scan).
- [`tools/check_batch.py`](tools/check_batch.py) — batch conflict test in a scratch copy; target stays read-only.

All 77 patches across the three waves stack together with `0 conflict`. Scope: patch preparation only — BorneoGram is kept read-only here, and the Android build, device tests, and heap profiling happen on your machine.

```sh
cd /path/to/patch-tg
python3 tools/check_batch.py --target /path/to/BorneoGram --list waves/wave-a.txt
python3 tools/check_batch.py --target /path/to/BorneoGram --patch-dir patches/mercurygram --list waves/wave-m.txt
python3 tools/check_batch.py --target /path/to/BorneoGram --patch-dir patches/borneo --list waves/wave-bm.txt
```

## Applying the patches

Prerequisites: a **clean BorneoGram 13.4.4** checkout (`7606ec2c4`, what `git log -1` should show), git, JDK 17 and the Android SDK. The patches carry exact context lines from it. 13.4.4 changed `MessageObject.isDocument()` to `getDocumentFast()`, so patch `12` (and therefore everything after it) does not stack on 13.4.0–13.4.3 any more; those trees need the pre-13.4.4 revision of that patch.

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

Patch `25` edits `TMessagesProj/jni/Defines.h`, so the native libraries rebuild as part of the Gradle run — do not skip it by reusing an older build directory.

After installing, open **Settings → BorneoGram** for the 48 app-wide switches (Interface, Chats, Privacy, Secret chats), and the chat's **⋮** menu for the two per-chat actions (*Always spoiler media*, *Delete after send*). The full switch table, with keys and defaults, is in [`patches/borneo/README.md`](patches/borneo/README.md).

Revert everything (patches add new files, so `checkout` alone is not enough):

```sh
git checkout -- .
git clean -fd TMessagesProj/src
```

Notes:

- The settings screen is `BorneoSettingsActivity`; values are stored per account in the account's own preferences.
- If an apply stops, the failing patch names the file and hunk. Compare the tree version: `git -C /path/to/BorneoGram log -1` should be `7606ec2c4 update to 13.4.4 (7407)`.
- `tools/check_batch.py` reproduces this stacking in a scratch copy without touching BorneoGram; see the commands above.

## Repositories

- [BorneoGram](https://github.com/notfitra/BorneoGram) — the base client these patches target (kept read-only here); current HEAD `7606ec2c4`, Telegram 13.4.4
- [Mercurygram](https://github.com/Mercurygram/Mercurygram) — Wave M donor, rebased onto Telegram 13.4.3; local HEAD `2374ce85c` sits on `ac44f6f26`, one release behind BorneoGram, and its patches still stack
- [Momogram](https://github.com/im030/Momogram) — idea donor for Waves BM 17 and 20–24; local HEAD `0e5480992`, still based on its own 13.2.2 fork
- [Inugram](https://github.com/teidesu/inugram) — Wave A donor and patch-set reference; local HEAD `db745ba8`, `upstream-commit` = BorneoGram's `7606ec2c4` (13.4.4)
- [Telegram X](https://github.com/TGX-Android/Telegram-X) — reference only (Kotlin/TDLib client; local HEAD `85316ba2`). Its per-account theme and wallpaper keying informed patches 61–62; no X code can be applied to BorneoGram
- [patch-tg](https://github.com/notfitra/patch-tg) — this repository