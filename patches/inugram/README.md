# Inugram patch candidates

Donor diffs staged for review. None of them has been applied to BorneoGram; the tree there stays untouched.

## Wave A — lifecycle cleanup (9 patches, complete)

Apply in the order listed in [`waves/wave-a.txt`](../../waves/wave-a.txt). All nine passed `git apply --check` individually and stacked together (`9/9 stacked, 0 conflict, 0 external refs`).

| Patch | Berkas | Yang diubah |
|---|---|---|
| [`chat-hint-runnable-leak.patch`](chat-hint-runnable-leak.patch) | `ChatActivity.java` | Tiga callback hint jadi `Runnable` tetap dan dibatalkan saat fragment dihancurkan |
| [`chat-attach-alert-adapter-leak.patch`](chat-attach-alert-adapter-leak.patch) | `ChatAttachAlert.java` | `mentionContainer.getAdapter().onDestroy()` saat teardown |
| [`chat-avatar-leak.patch`](chat-avatar-leak.patch) | `ChatAvatarContainer.java` | Lepas observer, `parentFragment`, detach emoji/verification drawable |
| [`article-sheet-observers-leak.patch`](article-sheet-observers-leak.patch) | `ArticleViewer.java` | Unregister observer sheet dan hancurkan `activityVisibilityController` |
| [`story-viewer-leaks.patch`](story-viewer-leaks.patch) | `PeerStoriesView.java` | `onDestroy()` adapter mention saat viewer dilepas |
| [`launch-activity-leaks.patch`](launch-activity-leaks.patch) | `LaunchActivity.java` | `Bulletin.removeDelegate(frameLayout)` |
| [`photo-viewer-leaks.patch`](photo-viewer-leaks.patch) | `PhotoViewer.java`, `BlurredBackgroundDrawableViewFactory.java` | `unsubscribe(view)` pada position watcher dan blur factory |
| [`reaction-overlay-fragment-leak.patch`](reaction-overlay-fragment-leak.patch) | `ChatActivity.java`, `ReactionsEffectOverlay.java` | Daftar overlay aktif + `dismissByFragment(this)` |
| [`chat-reply-line-leak.patch`](chat-reply-line-leak.patch) | `ReplyMessageLine.java` | `sticker.detach()` |

## Provenance and compatibility

- Source: `/home/fitra/inugram/patches/bugfix/` at [Inugram 26b262014fec56b8dcbe2b5facf70ed28d0ff964](https://github.com/teidesu/inugram/commit/26b262014fec56b8dcbe2b5facf70ed28d0ff964).
- Inugram's `upstream-commit` and BorneoGram HEAD are both `378037ad3c81fe838d8e16fbf3af0b4b58e9f0df` (Telegram 13.4.0 / 7371).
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
