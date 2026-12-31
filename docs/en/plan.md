# BorneoGram Patch Plan — patch-tg

Status: **draft, awaiting approval**. No patch has been applied to BorneoGram and no Android build has been run.

## 1. Goals and non-goals

**Goal.** Produce a set of patch files in `patch-tg/` that can be reviewed, applied one by one, and built on the user's computer, without changing BorneoGram code from this side.

**Non-goals.**
- Do not edit, stage, or commit anything in `BorneoGram/`. All interaction with BorneoGram is read-only (`apply --check`, copying files to a scratch directory).
- Do not run Gradle, APK installation, device tests, or heap profiling on this machine.
- Do not merge the whole Inugram patchset, the machine plugin, or native changes.
- Do not promise that the patches are leak-free; what can be shown here is only textual applicability and patch composition.

## 2. Measured facts (baseline)

All numbers below come from local checks against the current checkout.

- BorneoGram HEAD [`378037ad3c81fe838d8e16fbf3af0b4b58e9f0df`](https://github.com/notfitra/BorneoGram/commit/378037ad3c81fe838d8e16fbf3af0b4b58e9f0df) (Telegram 13.4.0 / 7371); `inugram/upstream-commit` contains the same commit, so the two repos have an identical base.
- `inugram/series` contains **475 patches**: 266 bugfix, 141 feature, 38 debloat, 16 misc, 14 hooks.
- `git apply --check` per patch against BorneoGram: **376 pass, 99 fail**. Failures mean different context (e.g. `feature/id-in-profile.patch`, `misc/remove-play.patch`, `feature/web-preview.patch`).
- Of the 376 that pass, **142 add references to Inugram-only symbols** (`desu.inugram`, `InuConfig`, `R.string.Inu*`, `InuUtils`, `InuHooks`). Such patches **pass apply but will not compile** on BorneoGram because those classes/strings do not exist. The remaining **234 patches are clean** of external references.
- Composition test on a scratch copy: 9 lifecycle/leak patches applied in sequence → **9/9 succeed**. All 234 clean patches applied in sequence → **234/234 succeed without conflict**.

The numbers above prove mechanical feasibility, not runtime feasibility. Compilation, behavior, and memory retention must still be proven by a user build.

## 3. Limits and risks

1. **`apply --check` pass ≠ compile pass.** The biggest case is the 142 patches with `InuConfig`; this is the most predictable build failure source.
2. **Inugram-specific naming.** Patches use the `inu_` prefix on fields/methods. That is compile-safe when declared in the same patch, but it makes tracking harder when combined with other patches.
3. **Patch dependencies.** Some patches depend on other Inugram patches (e.g. cache/OOM patches that use helpers from an earlier patch). The order in `series` is not a safe order for selective porting.
4. **Same file, many patches.** `ChatActivity.java` is touched by 91 patches and `ChatMessageCell.java` by 41. Composition passes on the clean subset, but every new patch must be retested.
5. **Default behavior.** Features that change defaults (e.g. checking "delete for everyone") change user behavior without being asked if preferences are not prepared.
6. **No runtime evidence.** No heap dump, device test, or CI result. All stability claims are unverified.

## 4. Phases and tasks

Each task has an id, dependencies, allowed write scope (all inside `patch-tg/`), and a re-runnable done check.

| ID | Task | Depends | Write scope | Done check |
|---|---|---|---|---|
| T1 | Baseline inventory: a script that repeats `apply --check` + classifies external symbols, result saved as JSON | — | `patch-tg/tools/inventory.py`, `patch-tg/tools/inventory.json` | Script runs and prints `475 total, 376 apply, 142 external, 234 clean` |
| T2 | Batch harness: a script that copies affected files to scratch, applies patches in sequence, and reports conflicts | T1 | `patch-tg/tools/check_batch.py` | Script run on Wave A prints `9/9 stacked, 0 conflict, 0 external refs` |
| T3 | **Wave A — lifecycle stability**: 2 cleanup Runnable/adapter patches copied; manifest [`../../waves/wave-a.txt`](../../waves/wave-a.txt) adds 7 more leak patches that stack cleanly | T2 | `patch-tg/patches/inugram/*`, `patch-tg/patches/inugram/README.md`, `patch-tg/waves/wave-a.txt` | `check_batch.py --list waves/wave-a.txt` prints `9/9 stacked, 0 conflict, 0 external refs`; wave A patch files are copied to [`../../patches/inugram/`](../../patches/inugram/) before handoff for build |
| T4 | **Wave B — bugfix without preferences**: pick 12–15 clean patches (≤25 lines, one file) with clear impact, group by file | T3 | `patch-tg/patches/inugram/wave-b/`, backlog entry in [`../id/feature-client.md`](../id/feature-client.md) | `check_batch.py --list waves/wave-b.txt` prints `N/N stacked, 0 conflict, 0 external refs`; every patch has one description line in the backlog |
| T5 | **Borneo preference helper**: one small patch adding a local boolean read so `InuConfig`-based features can be ported without bringing `InuConfig` | T3 | `patch-tg/patches/borneo/pref-helper.patch`, note in [`../../patches/borneo/README.md`](../../patches/borneo/README.md) | Patch passes `apply --check`; a symbol scan on it prints `0` references to `desu.inugram`/`InuConfig` |
| T6 | **Wave C — small features**: `show-seconds`, `disable-rounding`, `default-delete-for-both`, rewritten using the T5 helper | T5 | `patch-tg/patches/inugram/wave-c/` | All three pass `apply --check` and stack in sequence; each default is off so built-in behavior does not change |
| T7 | **Closing gate**: user build results recorded; regressions become new fix tasks with their own ids, then the gate is re-run | T4, T6 | `patch-tg/walkthrough.md` | A walkthrough entry contains the build command, variant, result, and observed crash/leak; at most two fix rounds before an open finding is reported |

Suggested order: **T3 first** (user build → confirmation), then **T4**, then **T5 → T6**.

Current implementation status (updated 3 December 2026): T1 done (script + report), T2 done (harness tested on Wave A), T3 artifacts done but **build not yet verified**. It currently contains: Wave A 4 lifecycle patches, Wave M 11 Mercurygram commits, Wave BM 62 patches; all stack together at **77/77** without conflict on BorneoGram 13.4.4. T4–T7 have not started and all still await user build results. Wave C does not start before Wave A is proven not to break anything, because preference plumbing touches a wider path.

## 5. Acceptance criteria

1. Every patch can be checked alone (`git apply --check`) and as a batch (`check-batch.sh`).
2. No patch adds a reference to a symbol that does not exist in BorneoGram; the symbol scan must print zero.
3. No change to the BorneoGram directory; `git status --porcelain` stays empty after each session.
4. Every patch has one description line in [`feature-client.md`](feature-client.md) (what changes, files, risk, status) and one entry in [`walkthrough.md`](walkthrough.md).
5. Any feature that changes default behavior always ships with the preference off by default.
6. A user build is the proof of passing; without it, status stays "ready for review", not "verified".

## 6. Review focus

Things that cannot be proven by the checks planned above, ordered from most likely:

1. **Real life cycle**: destroy → reopen chat → return. Cleanup patches may call `onDestroy()` on an adapter still in use; the T3 owner needs repeated open/close tests.
2. **Rotation/config change** while a hint or sheet is still pending; a cancelled Runnable may disappear before its time. T3 owner.
3. **Multiple accounts**: patches touch per-`ChatActivity` state; an account-switch test is needed. T3/T7 owner.
4. **Low-RAM devices and large media**: OOM/cache patches in Wave B may change allocation. T4 owner.
5. **Interaction with official features**: visibility or default changes may clash with active Premium/Telegram features. T6 owner.

## 7. File roles

- [`../id/feature-client.md`](../id/feature-client.md) — feature and patch backlog description: what is proposed, where it comes from, which files it touches, status.
- [`walkthrough.md`](walkthrough.md) — append-only activity history: what was checked, the commands, the results, and what is still open.
- [`plan.md`](plan.md) — this document: work order and acceptance criteria.
- [`../../patches/`](../../patches/) — patch artifacts, grouped by source and wave.
