# Mercurygram patches

Eleven Mercurygram commits that apply cleanly to BorneoGram 13.5.0 ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d)) and add no Mercurygram-only symbols. Packaged here for review; nothing has been applied to BorneoGram.

Verified: `11/11 stacked, 0 conflict, 0 external refs` via `python3 tools/check_batch.py --patch-dir patches/mercurygram --list waves/wave-m.txt`.

Mercurygram was rebased onto Telegram 13.4.3 ([`ac44f6f261e74c46f0775e87860fd06669e61b09`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f261e74c46f0775e87860fd06669e61b09), "update to 13.4.3 (7403)"), so its local HEAD [`7d69694983e53d8fff5ffc64556e3f523d830e43`](https://github.com/Mercurygram/Mercurygram/commit/7d69694983e53d8fff5ffc64556e3f523d830e43) ("[MG] add Simplified Chinese translation", 2026-12-25) sits one release behind BorneoGram's 13.5.0 (7494). The rebase rewrote commit SHAs; the eleven commits below are all present in the current [`7d69694983e53d8fff5ffc64556e3f523d830e43`](https://github.com/Mercurygram/Mercurygram/commit/7d69694983e53d8fff5ffc64556e3f523d830e43) history under the full SHAs listed below. Each packaged patch is content-identical to its current commit (checked by diffing the commit with `README.md` excluded and ignoring index hashes, hunk offsets and the trailing patch footer); only [`2f24abf44`](https://github.com/Mercurygram/Mercurygram/commit/2f24abf44) (memory leaks) drops its `README.md` change and two `AND +uid` hunks that later upstream versions already contain.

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

## Full commit hashes

| Role | Commit | Subject |
|---|---|---|
| Donor HEAD | [7d69694983e53d8fff5ffc64556e3f523d830e43](https://github.com/Mercurygram/Mercurygram/commit/7d69694983e53d8fff5ffc64556e3f523d830e43) | [MG] add Simplified Chinese translation |
| Donor base (13.4.3) | [ac44f6f261e74c46f0775e87860fd06669e61b09](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f261e74c46f0775e87860fd06669e61b09) | update to 13.4.3 (7403) |
| Patch 1 | [2f24abf442004a375851a3179557a9e4d8e6d7be](https://github.com/Mercurygram/Mercurygram/commit/2f24abf442004a375851a3179557a9e4d8e6d7be) | [MG] fix upstream memory leaks |
| Patch 2 | [e73ab7323713338ec5238a15520e375141ee44da](https://github.com/Mercurygram/Mercurygram/commit/e73ab7323713338ec5238a15520e375141ee44da) | [MG] show user ID in Profile |
| Patch 3 | [cfc78a9c0bf1db538e74ac6694281f89e9b8fc32](https://github.com/Mercurygram/Mercurygram/commit/cfc78a9c0bf1db538e74ac6694281f89e9b8fc32) | [MG] load all profile photos, not just the first 80 |
| Patch 4 | [3431ad06744041f341723652c14e9f17d2e4ef58](https://github.com/Mercurygram/Mercurygram/commit/3431ad06744041f341723652c14e9f17d2e4ef58) | [MG] fix secret-chat delete-for-everyone not propagating to peer |
| Patch 5 | [d6a3ddb869aed72330153caaa34269d5bdfe31a0](https://github.com/Mercurygram/Mercurygram/commit/d6a3ddb869aed72330153caaa34269d5bdfe31a0) | [MG] add administrators menu item in group/channel info |
| Patch 6 | [6d5e252b4347ffcf0839d3a2baa55187e00a78ac](https://github.com/Mercurygram/Mercurygram/commit/6d5e252b4347ffcf0839d3a2baa55187e00a78ac) | [MG] always allow copying inline <code> tap-to-copy |
| Patch 7 | [bffc81c7c2960451ae2d17008f9c242a5ce1bbaa](https://github.com/Mercurygram/Mercurygram/commit/bffc81c7c2960451ae2d17008f9c242a5ce1bbaa) | [MG] fix dice sticker cache restamping and cross-thread reads |
| Patch 8 | [41ffa4b19ace1087383a70edbe0902924098b087](https://github.com/Mercurygram/Mercurygram/commit/41ffa4b19ace1087383a70edbe0902924098b087) | [MG] allow hiding stories from non-contacts and non-joined channels |
| Patch 9 | [b63af3121f174160edd48367c38c14a5383c1274](https://github.com/Mercurygram/Mercurygram/commit/b63af3121f174160edd48367c38c14a5383c1274) | [MG] show all stored recent stickers in picker, not just 20 |
| Patch 10 | [a35f586787109d860b8026ea49882d1717b8611e](https://github.com/Mercurygram/Mercurygram/commit/a35f586787109d860b8026ea49882d1717b8611e) | [TF] support geo: intent sharing |
| Patch 11 | [a8d172c05469e91659e9dd9e536de53b731369b4](https://github.com/Mercurygram/Mercurygram/commit/a8d172c05469e91659e9dd9e536de53b731369b4) | [MG] fix theme colours not refreshing in release builds |

## mg-memory-leaks

Donor commit [`2f24abf442004a375851a3179557a9e4d8e6d7be`](https://github.com/Mercurygram/Mercurygram/commit/2f24abf442004a375851a3179557a9e4d8e6d7be) touches 19 files; the packaging drops its `README.md` change, leaving 18 files and 175 added lines. What it fixes, and how it overlaps Wave A:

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
