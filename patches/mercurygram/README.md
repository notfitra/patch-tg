# Mercurygram patches

Ten Mercurygram commits that apply cleanly to BorneoGram 13.4.0 and add no Mercurygram-only symbols. Packaged here for review; nothing has been applied to BorneoGram.

Verified: `10/10 stacked, 0 conflict, 0 external refs` via `tools/check_batch.py --patch-dir patches/mercurygram --list waves/wave-m.txt`.

## Which commit each patch is

| File | Commit | Subject |
|---|---|---|
| [`mg-profile-id.patch`](mg-profile-id.patch) | [`618f4f497`](https://github.com/Mercurygram/Mercurygram/commit/618f4f497) | show user ID in Profile |
| [`mg-profile-photos-all.patch`](mg-profile-photos-all.patch) | [`1817d4a9e`](https://github.com/Mercurygram/Mercurygram/commit/1817d4a9e) | load all profile photos, not just the first 80 |
| [`mg-secret-delete-for-everyone.patch`](mg-secret-delete-for-everyone.patch) | [`931c06a7f`](https://github.com/Mercurygram/Mercurygram/commit/931c06a7f) | fix secret-chat delete-for-everyone not propagating |
| [`mg-admin-menu-item.patch`](mg-admin-menu-item.patch) | [`79bf04f17`](https://github.com/Mercurygram/Mercurygram/commit/79bf04f17) | add administrators menu item in group/channel info |
| [`mg-inline-code-copy.patch`](mg-inline-code-copy.patch) | [`d4b19e0cb`](https://github.com/Mercurygram/Mercurygram/commit/d4b19e0cb) | always allow copying inline `<code>` tap-to-copy |
| [`mg-dice-cache-fix.patch`](mg-dice-cache-fix.patch) | [`5de7feced`](https://github.com/Mercurygram/Mercurygram/commit/5de7feced) | fix dice sticker cache restamping and cross-thread reads |
| [`mg-hide-stories-non-contacts.patch`](mg-hide-stories-non-contacts.patch) | [`a97eca680`](https://github.com/Mercurygram/Mercurygram/commit/a97eca680) | allow hiding stories from non-contacts and non-joined |
| [`mg-all-recent-stickers.patch`](mg-all-recent-stickers.patch) | [`4ae755578`](https://github.com/Mercurygram/Mercurygram/commit/4ae755578) | show all stored recent stickers in picker |
| [`mg-geo-intent-share.patch`](mg-geo-intent-share.patch) | [`9843c49d7`](https://github.com/Mercurygram/Mercurygram/commit/9843c49d7) | support `geo:` intent sharing |
| [`mg-proguard-theme-colors.patch`](mg-proguard-theme-colors.patch) | [`173ca8d46`](https://github.com/Mercurygram/Mercurygram/commit/173ca8d46) | fix theme colours not refreshing in release builds |

## Deliberately not included

Push/notification transport (UnifiedPush, gateways, watchdog, foreground service), Tor plugin, encrypted vault, IPv6 proxy fix (native), and documentation/build-metadata commits. Notifications stay on the official Telegram-FOSS path.

## Caveats

- `mg-profile-id` supersedes Inugram's `feature/id-in-profile.patch`, which fails `apply --check` on BorneoGram.
- `mg-all-recent-stickers` overlaps Inugram's `feature/all-recent-stickers`; keep only one.
- `mg-proguard-theme-colors` edits `proguard-rules.pro`; check it does not loosen BorneoGram's R8 rules beyond that file's intent.
- Textual applicability is proven only. Compilation and runtime behavior are unverified; build on the user's machine.

## Commands

```sh
cd /path/to/patch-tg
python3 tools/check_batch.py --target /path/to/BorneoGram \
  --patch-dir patches/mercurygram --list waves/wave-m.txt

# per patch
git -C /path/to/BorneoGram apply --check /path/to/patch-tg/patches/mercurygram/mg-profile-id.patch
```
