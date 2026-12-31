# Inugram patch candidates

Donor diffs staged for review. None of them has been applied to BorneoGram; the tree there stays untouched.

## Wave A — lifecycle cleanup (4 patches)

Apply in the order listed in [`waves/wave-a.txt`](../../waves/wave-a.txt). All four passed `git apply --check` individually and stacked together (`4/4 stacked, 0 conflict, 0 external refs`).

| Patch | File | What it changes |
|---|---|---|
| [`chat-hint-runnable-leak.patch`](chat-hint-runnable-leak.patch) | `ChatActivity.java` | Three callback hints become long-lived `Runnable`s and are cancelled when the fragment is destroyed |
| [`article-sheet-observers-leak.patch`](article-sheet-observers-leak.patch) | `ArticleViewer.java` | Unregisters the sheet observer and destroys `activityVisibilityController` |
| [`story-viewer-leaks.patch`](story-viewer-leaks.patch) | `PeerStoriesView.java` | Detaches the adapter in `onDestroy()` when the viewer is released |
| [`chat-reply-line-leak.patch`](chat-reply-line-leak.patch) | `ReplyMessageLine.java` | `sticker.detach()` |

Five other Inugram leak fixes (`chat-attach-alert-adapter-leak`, `chat-avatar-leak`, `launch-activity-leaks`, `photo-viewer-leaks`, `reaction-overlay-fragment-leak`) are **superseded** by Mercurygram's [`mg-memory-leaks.patch`](../mercurygram/mg-memory-leaks.patch) in Wave M: that commit contains the same lines and covers more files. The one not covered — the hint runnable in `ChatActivity` — stays here.

## Provenance and compatibility

- Source: `/home/fitra/inugram/patches/bugfix/`; donor HEAD [`4a379d80cb78e65a090f17e041c540ffe8161b06`](https://github.com/teidesu/inugram/commit/4a379d80cb78e65a090f17e041c540ffe8161b06) (`changelog and strings`, 2026-12-20).
- Inugram's `upstream-commit` is [`7606ec2c479e52973bb7f6bee76ce30dfa925370`](https://github.com/notfitra/BorneoGram/commit/7606ec2c479e52973bb7f6bee76ce30dfa925370) (Telegram 13.4.4 / 7407) — the base the donor patches were cut from. BorneoGram is 13.5.0 ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d)), so the four patches are adapted by context, not re-cut from the donor.
- All four copies are byte-identical to the donor files at [`4a379d80cb78e65a090f17e041c540ffe8161b06`](https://github.com/teidesu/inugram/commit/4a379d80cb78e65a090f17e041c540ffe8161b06) (`cmp` checked). `chat-hint-runnable-leak` and `article-sheet-observers-leak` were refreshed from the current donor in [`45b2f27ad40dd3fa70a6919437d5ff039291ace2`](https://github.com/notfitra/patch-tg/commit/45b2f27ad40dd3fa70a6919437d5ff039291ace2), re-applied in [`938b6d906d00239a23926c95d0f9fb790ce37098`](https://github.com/notfitra/patch-tg/commit/938b6d906d00239a23926c95d0f9fb790ce37098); only hunk line numbers moved — the added/removed lines are unchanged.
- On BorneoGram 13.5.0: `4/4 stacked, 0 conflict, 0 external refs, 0 depend on earlier patches` (`python3 tools/check_batch.py --patch-dir patches/inugram --list waves/wave-a.txt`).
- `apply --check` proves textual applicability only. Compilation, runtime behavior, and absence of leaks are unverified; Android build and device/heap testing happen on the user's machine.

## Commands

```sh
# per-patch compatibility, from a BorneoGram checkout
git apply --check /path/to/patch-tg/patches/inugram/chat-hint-runnable-leak.patch

# batch stacking test (target stays read-only, work happens in scratch)
cd /path/to/patch-tg
python3 tools/check_batch.py --target /path/to/BorneoGram --list waves/wave-a.txt

# actual application, one patch at a time
git -C /path/to/BorneoGram apply /path/to/patch-tg/patches/inugram/chat-hint-runnable-leak.patch
```
