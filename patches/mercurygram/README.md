# Mercurygram patches

Eleven Mercurygram commits that apply cleanly to BorneoGram 13.4.x and add no Mercurygram-only symbols. Packaged here for review; nothing has been applied to BorneoGram.

Verified: `11/11 stacked, 0 conflict, 0 external refs` via `python3 tools/check_batch.py --patch-dir patches/mercurygram --list waves/wave-m.txt`.

Mercurygram was rebased onto Telegram 13.4.3, so its local HEAD `7d6969498` (`[MG] add Simplified Chinese translation`, 2026-12-25) sits on `ac44f6f26` — one release behind BorneoGram's 13.4.4, which does not affect these patches. The rebase rewrote commit SHAs; the eleven commits below are all present in the current `7d6969498` history under the new SHAs listed in the table. Each packaged patch is content-identical to its current commit (checked by diffing the commit with `README.md` excluded and ignoring index hashes, hunk offsets and the trailing patch footer); only `2f24abf44` (memory leaks) drops its `README.md` change and two `AND +uid` hunks that 13.4.x already contains upstream.

## Which commit each patch is

| File | Commit | Subject |
|---|---|---|
| [`mg-memory-leaks.patch`](mg-memory-leaks.patch) | [`2f24abf44`](https://github.com/Mercurygram/Mercurygram/commit/2f24abf44) | fix upstream memory leaks (18 files; replaces five Inugram leak patches) |
| [`mg-profile-id.patch`](mg-profile-id.patch) | [`e73ab7323`](https://github.com/Mercurygram/Mercurygram/commit/e73ab7323) | show user ID in Profile |
| [`mg-profile-photos-all.patch`](mg-profile-photos-all.patch) | [`cfc78a9c0`](https://github.com/Mercurygram/Mercurygram/commit/cfc78a9c0) | load all profile photos, not just the first 80 |
| [`mg-secret-delete-for-everyone.patch`](mg-secret-delete-for-everyone.patch) | [`3431ad067`](https://github.com/Mercurygram/Mercurygram/commit/3431ad067) | fix secret-chat delete-for-everyone not propagating |
| [`mg-admin-menu-item.patch`](mg-admin-menu-item.patch) | [`d6a3ddb86`](https://github.com/Mercurygram/Mercurygram/commit/d6a3ddb86) | add administrators menu item in group/channel info |
| [`mg-inline-code-copy.patch`](mg-inline-code-copy.patch) | [`6d5e252b4`](https://github.com/Mercurygram/Mercurygram/commit/6d5e252b4) | always allow copying inline `<code>` tap-to-copy |
| [`mg-dice-cache-fix.patch`](mg-dice-cache-fix.patch) | [`bffc81c7c`](https://github.com/Mercurygram/Mercurygram/commit/bffc81c7c) | fix dice sticker cache restamping and cross-thread reads |
| [`mg-hide-stories-non-contacts.patch`](mg-hide-stories-non-contacts.patch) | [`41ffa4b19`](https://github.com/Mercurygram/Mercurygram/commit/41ffa4b19) | allow hiding stories from non-contacts and non-joined |
| [`mg-all-recent-stickers.patch`](mg-all-recent-stickers.patch) | [`b63af3121`](https://github.com/Mercurygram/Mercurygram/commit/b63af3121) | show all stored recent stickers in picker |
| [`mg-geo-intent-share.patch`](mg-geo-intent-share.patch) | [`a35f58678`](https://github.com/Mercurygram/Mercurygram/commit/a35f58678) | support `geo:` intent sharing |
| [`mg-proguard-theme-colors.patch`](mg-proguard-theme-colors.patch) | [`a8d172c05`](https://github.com/Mercurygram/Mercurygram/commit/a8d172c05) | fix theme colours not refreshing in release builds |

## mg-memory-leaks

Donor commit `2f24abf44` touches 19 files; the packaging drops its `README.md` change, leaving 18 files and 175 added lines. What it fixes, and how it overlaps Wave A:

- `ChatAttachAlert`, `ChatAvatarContainer`, `LaunchActivity`, `PhotoViewer` (+`BlurredBackgroundDrawableViewFactory`) and `ReactionsEffectOverlay` are the same fixes Inugram carried, in some places written differently (`shutdownPaintView()` helper, `forget()` on the statics, `dismissByFragment()` wired from `BaseFragment`); those five Inugram patches were removed.
- `ChatActivity` here fixes a different leak (the in-flight comments observer), so Inugram's `chat-hint-runnable-leak` stays in Wave A.
- Extra coverage not present in Wave A: `ImageLoader`, `Bulletin`, `EmojiView`, `IntroActivity`, `BotWebViewContainer`, `FeedWidgetService`, `MusicBrowserService`, `VideoAds`, `MessagesController`, `BaseFragment`.

Do not apply this patch and the five removed Inugram patches together — they conflict in seven files.

## Deliberately not included

Push/notification transport (UnifiedPush, gateways, watchdog, foreground service), Tor plugin, encrypted vault, IPv6 proxy fix (native), and documentation/build-metadata commits. Notifications stay on the official Telegram-FOSS path.

## Caveats

- `mg-profile-id` supersedes Inugram's `feature/id-in-profile.patch`, which fails `apply --check` on BorneoGram.
- `mg-all-recent-stickers` overlaps Inugram's `feature/all-recent-stickers`; keep only one.
- `mg-proguard-theme-colors` edits `proguard-rules.pro`; check it does not loosen BorneoGram's R8 rules beyond that file's intent.
- `mg-memory-leaks` is a behavior fix, not a toggle, and it has no BorneoGram switch. The leak it targets is only observable with a heap profile on device.
- Textual applicability is proven only. Compilation and runtime behavior are unverified; build on the user's machine.

## Commands

```sh
cd /path/to/patch-tg
python3 tools/check_batch.py --target /path/to/BorneoGram \
  --patch-dir patches/mercurygram --list waves/wave-m.txt

# per patch
git -C /path/to/BorneoGram apply --check /path/to/patch-tg/patches/mercurygram/mg-profile-id.patch
```
