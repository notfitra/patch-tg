# Inugram patch candidates

Donor diffs staged for review. None of them has been applied to BorneoGram; the tree there stays untouched.

## Wave A — lifecycle cleanup (4 patches)

Apply in the order listed in [`waves/wave-a.txt`](../../waves/wave-a.txt). All four passed `git apply --check` individually and stacked together (`4/4 stacked, 0 conflict, 0 external refs`).

| Patch | Berkas | Yang diubah |
|---|---|---|
| [`chat-hint-runnable-leak.patch`](chat-hint-runnable-leak.patch) | `ChatActivity.java` | Tiga callback hint jadi `Runnable` tetap dan dibatalkan saat fragment dihancurkan |
| [`article-sheet-observers-leak.patch`](article-sheet-observers-leak.patch) | `ArticleViewer.java` | Unregister observer sheet dan hancurkan `activityVisibilityController` |
| [`story-viewer-leaks.patch`](story-viewer-leaks.patch) | `PeerStoriesView.java` | `onDestroy()` adapter mention saat viewer dilepas |
| [`chat-reply-line-leak.patch`](chat-reply-line-leak.patch) | `ReplyMessageLine.java` | `sticker.detach()` |

Lima perbaikan leak lain di Inugram (`chat-attach-alert-adapter-leak`, `chat-avatar-leak`, `launch-activity-leaks`, `photo-viewer-leaks`, `reaction-overlay-fragment-leak`) **digantikan** [Mercurygram `mg-memory-leaks.patch`](../mercurygram/mg-memory-leaks.patch) di Wave M: commit itu memuat baris-baris yang sama dan mencakup lebih banyak berkas. Yang tidak tercakup — hint runnable `ChatActivity` — tetap di sini.

## Provenance and compatibility

- Source: `/home/fitra/inugram/patches/bugfix/`, donor HEAD `4a379d80` (`changelog and strings`, 2026-12-20).
- Inugram's `upstream-commit` is `7606ec2c479e52973bb7f6bee76ce30dfa925370` (Telegram 13.4.4 / 7407) — the base the donor patches were cut from. BorneoGram is 13.5.0 (`6121048fa`), so the four patches are adapted by context, not re-cut from the donor.
- All four copies are byte-identical to the donor files at `4a379d80` (`cmp` checked). `chat-hint-runnable-leak` and `article-sheet-observers-leak` were refreshed on 2027-01-01 from the current donor; only hunk line numbers moved — the added/removed lines are unchanged.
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
