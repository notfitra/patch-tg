# Walkthrough log — patch-tg (English)

This file is an append-only activity record for the patch preparation in this repository. Add new dated entries at the end; do not replace or remove earlier entries. Record scope, files, checks, outcomes, and known gaps. A check-only result must not be described as a patch applied or as a successful Android build.

> Language note: the log was written in English for its first entries. From `2026-12-02 04:28 CET` onward the entries were recorded in Indonesian and are preserved in [`docs/id/walkthrough.md`](../id/walkthrough.md). This file keeps those original English entries unchanged and appends English entries; nothing here is translated into another language or edited in place.

This file is an append-only activity record for the patch preparation in this directory. Add new dated entries at the end; do not replace or remove earlier entries. Record scope, files, checks, outcomes, and known gaps. A check-only result must not be described as a patch applied or as a successful Android build.

## Initial history entry (recorded from this conversation)

- Analyzed the locally available feature documentation for Mercurygram, Momogram, and Inugram to create [`feature-client.md`](../id/feature-client.md) as a feature-selection catalog. BorneoGram was treated as a read-only base and was not modified.
- Compared suitability for starting patch work. Inugram was selected first because its pinned base commit matches the local BorneoGram HEAD; this is a compatibility advantage, not proof that Inugram is leak-free or more stable at runtime.
- No [`walkthrough.md`](walkthrough.md) existed when this log was initialized, so this entry preserves the earlier activity from the conversation rather than replacing a prior log.

## 2026-12-02 03:43 CET — first patch-preparation batch

### Scope

- Donor: Inugram patchset.
- Target context for read-only compatibility checks: BorneoGram HEAD [`378037ad3c81fe838d8e16fbf3af0b4b58e9f0df`](https://github.com/notfitra/BorneoGram/commit/378037ad3c81fe838d8e16fbf3af0b4b58e9f0df).
- Inugram pin: `upstream-commit` is the same commit; Inugram checkout HEAD is [`26b262014fec56b8dcbe2b5facf70ed28d0ff964`](https://github.com/teidesu/inugram/commit/26b262014fec56b8dcbe2b5facf70ed28d0ff964).
- The requested work was confined to `/home/fitra/patch-tg`. BorneoGram was not to be edited.

### Actions

1. Inspected the donor diffs and BorneoGram's corresponding lifecycle code read-only.
2. Copied the two selected Inugram diffs, byte-for-byte, into [`patches/inugram/`](../../patches/inugram/):
   - [`chat-hint-runnable-leak.patch`](../../patches/inugram/chat-hint-runnable-leak.patch) — keeps stable Runnable identities for three delayed chat hints and cancels them on chat-fragment teardown.
   - [`chat-attach-alert-adapter-leak.patch`](../../patches/inugram/chat-attach-alert-adapter-leak.patch) — calls `onDestroy()` on `ChatAttachAlert`'s mention adapter during teardown.
3. Added [`patches/inugram/README.md`](../../patches/inugram/README.md) with provenance, scope, check-only commands, and verification limitations.
4. Deferred the small UI feature phase until after the lifecycle patches are reviewed. No feature preference/default was selected or added in this batch, avoiding an unrequested behavior change. Candidate selection remains a next step.
5. Did not run an Android build, install, or device test, as requested.

### Verification and result

- `git apply --check` passed individually for both patch files against the local BorneoGram checkout. This confirms textual applicability only; neither patch was applied.
- SHA-256 matched exactly between each Inugram source patch and its copy in `patch-tg`:
  - [`chat-hint-runnable-leak.patch`](../../patches/inugram/chat-hint-runnable-leak.patch): `d0af5a46cbabbe1ae4590739bcf732a5861bb40af06d762f24c745b2e3ccdc45`
  - [`chat-attach-alert-adapter-leak.patch`](../../patches/inugram/chat-attach-alert-adapter-leak.patch): `c2afcb6a6f400a1872ad9fe509d5cb07d539300208b6ffa341a88c746e54a128`
- Android compilation, runtime behavior, and heap/leak behavior remain unverified. Build is intentionally left for the user's computer.
- At the time of this batch, BorneoGram's working tree was clean before the checks. Final status verification is recorded below after the artifact checks.

## 2026-12-02 03:46 CET — final verification

- Both candidate patches passed individual `git apply --check` and the combined check against BorneoGram. No patch was applied.
- `git diff --check` and `git diff --cached --check` in `patch-tg` returned without whitespace errors.
- Final `git status`, `git diff --exit-code`, and `git diff --cached --exit-code` checks in BorneoGram showed no changes; its working tree remains clean.
- Final patch artifacts are confined to `patch-tg/patches/inugram/`. Android build/device tests were not run. Lifecycle, memory-retention, and regression behavior remain to be tested on the user's machine.

## 2027-01-01 — split docs into English and Indonesian

### Actions

1. Moved the Indonesian plan, build-universal, and feature-client documents into `docs/id/` (`plan.md`, `build-universal.md`, `feature-client.md`) and added English versions at `docs/en/plan.md`, `docs/en/build-universal.md`, and `docs/en/feature-client.md`. The moves used `git mv`, so history is preserved; the English files are new translations.
2. Split `walkthrough.md` at its language boundary: the three early English entries (through `2026-12-02 03:46 CET`) are in `docs/en/walkthrough.md`; entries from `2026-12-02 04:28 CET` onward were recorded in Indonesian and are in `docs/id/walkthrough.md`. No entry was translated or edited — each is preserved verbatim in its original language.
3. Rewrote the README links to `docs/en/...`, removed the trailing Indonesian paragraph from `README.md` (it now lives in `README.id.md`, a full Indonesian translation with links to `docs/id/...`), and fixed a stale `../tools/` link in `patches/borneo/README.md` to `../../tools/`.
4. `patches/borneo/README.md` stays in place: it is English and its patch-relative links depend on its location.
5. Did not modify patch contents, donors, or the remote; no amend, no force push, no commit rewrite.

### Verification

- `test -f docs/id/plan.md` → present (done-when condition).
- Link check over all Markdown files: 195 links checked. Only two links remain broken, both pre-existing and historical in `docs/en/walkthrough.md`: `patches/inugram/chat-attach-alert-adapter-leak.patch` was created in [`544ce4d`](https://github.com/notfitra/patch-tg/commit/544ce4d) and replaced by `mg-memory-leaks.patch` in [`5c49a86`](https://github.com/notfitra/patch-tg/commit/5c49a86); it is not present today. All new and relocated links resolve.
- Language check: every file under `docs/en/` is English-dominant, every file under `docs/id/` is Indonesian-dominant, `README.md` is English, and `README.id.md` is Indonesian. No docs file mixes two languages.
- `git status --short` after the move/split shows the three renames, the deleted flat `walkthrough.md`, `README.id.md`, and the `docs/en/`/`docs/id/walkthrough.md` additions.
- No Gradle/Android build was run; this is a documentation-only change.

### Notes

- The Indonesian documents in `docs/id/` are the original texts; the English documents in `docs/en/` are translations. Code identifiers, patch names, commit hashes, commands, and file paths were not translated.
- The English walkthrough intentionally covers only the entries originally written in English; the rest of the log is Indonesian and lives in `docs/id/walkthrough.md`. Both files stay append-only.

### Addendum — commit and verify-task

- Documentation split commit: [`94070c2ae442`](https://github.com/notfitra/patch-tg/commit/94070c2ae442) ("patch-tg: split docs into English and Indonesian").
- `omh coding verify-task --board default --task-id t_170a9300` → PASSED for [`94070c2ae442`](https://github.com/notfitra/patch-tg/commit/94070c2ae442).
- This entry is appended in a follow-up commit so the log stays append-only; no amend and no force push were used.
