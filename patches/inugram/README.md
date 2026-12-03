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

- Source: `/home/fitra/inugram/patches/bugfix/` at [Inugram 26b262014fec56b8dcbe2b5facf70ed28d0ff964](https://github.com/teidesu/inugram/commit/26b262014fec56b8dcbe2b5facf70ed28d0ff964).
- Inugram's `upstream-commit` is `378037ad3c81fe838d8e16fbf3af0b4b58e9f0df` (Telegram 13.4.0 / 7371).
- Copies are byte-identical to the donor files (SHA-256 checked).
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
