# patch-tg

Patch set and analysis for BorneoGram. Patch files here are prepared for review; nothing is applied to BorneoGram automatically.

- [`feature-client.md`](feature-client.md) — feature catalog, patch backlog, and per-wave notes for Inugram, Mercurygram, and Momogram.
- [`plan.md`](plan.md) — roadmap: goals, measured baseline, tasks T1–T7, acceptance criteria.
- [`walkthrough.md`](walkthrough.md) — append-only record of actions, checks, results, and open items.
- [`patches/inugram/`](patches/inugram/) — Wave A: 4 lifecycle-cleanup patches (stack 4/4).
- [`patches/mercurygram/`](patches/mercurygram/) — Wave M: 11 Mercurygram commits that apply cleanly (stack 11/11), including one memory-leak commit that replaces five smaller Inugram leak fixes.
- [`patches/borneo/`](patches/borneo/) — Wave BM: 62 patches adding the **BorneoGram** settings screen with forty-seven per-account switches, one performance backport, and two per-chat actions (stack 62/62).
- [`waves/`](waves/) — batch manifests: which patches go together, in what order.
- [`tools/inventory.js`](tools/inventory.js) — donor inventory in Node (`apply --check` + donor-only symbol scan); the primary tool.
- [`tools/inventory.py`](tools/inventory.py) — the same inventory in Python, kept for reference until the JS port is removed.
- [`tools/check_batch.js`](tools/check_batch.js) — batch conflict test in a scratch copy (Node, no dependencies; the primary tool). Target stays read-only.
- [`tools/check_batch.py`](tools/check_batch.py) — the same test in Python, kept for reference until the JS port is removed.

The inventory is a snapshot, not a gate. Refresh it after a donor or target change with `node tools/inventory.js --donor /path/to/inugram --target /path/to/BorneoGram --series series --out tools/inventory.json`. An entry with `"ok": false` does not apply textually to the target, and an entry with non-empty `external_symbols` applies but adds Inugram-only symbols, so it can still fail to compile — both are gaps to triage, not a reason to distrust the other entries.

All 77 patches across the three waves are prepared for review; on BorneoGram 13.5.0 (`6121048fa20114a8a44534ffad0758a5587be63d`) Wave A stacks `4/4` and Wave M `11/11`, while Wave BM is adapted patch-by-patch: `39/62` stack (23 conflict) and the rest are documented gaps (see [`walkthrough.md`](walkthrough.md) and [`patches/borneo/README.md`](patches/borneo/README.md)). Scope: patch preparation only — BorneoGram is kept read-only here, and the Android build, device tests, and heap profiling happen on your machine.

## Applying the patches

Check the batch first in a scratch copy — the target stays read-only — with `node tools/check_batch.js`, the primary tool:

```sh
cd /path/to/patch-tg
node tools/check_batch.js --target /path/to/BorneoGram --list waves/wave-a.txt
node tools/check_batch.js --target /path/to/BorneoGram --patch-dir patches/mercurygram --list waves/wave-m.txt
node tools/check_batch.js --target /path/to/BorneoGram --patch-dir patches/borneo --list waves/wave-bm.txt
```

The Python tools are still in the tree and behave identically — `python3 tools/check_batch.py ...` prints the same summary, writes the same `batch-report.json`, and exits 0 without conflicts or 2 with them — so either interpreter can be used while the JS port is the primary one.

Prerequisites: a **clean BorneoGram 13.5.0** checkout (`6121048fa20114a8a44534ffad0758a5587be63d`, what `git log -1` should show), git, JDK 17 and the Android SDK. The patches carry exact context lines from it. 13.5.0 changed `MessageObject.isDocument()` to `getDocumentFast()` and renamed many generated `TLRPC.*` types to `TLGen_*` (e.g. `TLRPC.Dialog` → `TLGen_Dialog`), so patches written against 13.4.0–13.4.4 need the adapted copies in this tree; patches `12` and everything after it do not stack on 13.4.0–13.4.3, and the 13.4.4 revision of patch `12` is superseded here.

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
- If an apply stops, the failing patch names the file and hunk. Compare the tree version: `git -C /path/to/BorneoGram log -1` should be `6121048fa update to 13.5.0 (7494)`.
- `tools/check_batch.js` reproduces this stacking in a scratch copy without touching BorneoGram; see the commands above. The Python `tools/check_batch.py` is the retained equivalent with the same output and exit codes.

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
- No new dependencies: the tooling stays dependency-free Node.
- Documentation work does not edit patch files, donor files, or `tools/inventory.json`.

If `git push` stops at authentication, check the key with `ssh -T git@github.com`; do not change the repository URL to work around it.

## Repositories

- [BorneoGram](https://github.com/notfitra/BorneoGram) — the base client these patches target (kept read-only here); current HEAD `6121048fa20114a8a44534ffad0758a5587be63d`, Telegram 13.5.0 (7494)
- [Mercurygram](https://github.com/Mercurygram/Mercurygram) — Wave M donor; local HEAD `7d6969498` (`[MG] add Simplified Chinese translation`), clean, and its 11 commits still stack 11/11
- [Momogram](https://github.com/im030/Momogram) — idea donor for Waves BM 17 and 20–24; local HEAD `dfb0c8f1e` (`misc: relicense`), clean
- [Inugram](https://github.com/teidesu/inugram) — Wave A donor and patch-set reference; local HEAD `4a379d80` (`changelog and strings`), clean; Wave A stacks 4/4 on 13.5.0
- [Telegram X](https://github.com/TGX-Android/Telegram-X) — reference only (Kotlin/TDLib client; local HEAD `85316ba2`). Its per-account theme and wallpaper keying informed patches 61–62; no X code can be applied to BorneoGram
- [patch-tg](https://github.com/notfitra/patch-tg) — this repository