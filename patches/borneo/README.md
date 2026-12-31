# Borneo-ported patches with in-app toggles

Sixty-four patches: forty-eight switches under **Settings → BorneoGram**, per account, one performance backport, two per-chat actions, the app label set to **BorneoGram**, and `64-no-huawei.patch` removing the Huawei module and its build targets. Written against BorneoGram 13.4.0 source; the Mercurygram, Inugram and Momogram commits they derive from cannot be applied directly on this base.

Apply in order — `03` onwards read settings registered by `01`, and `11`–`17` edit files created or changed earlier in the series.

## Patch commits and provenance

The patch set is maintained in this repository. The commits that added or refreshed the patches, and the donor HEADs behind the Source column, are:

| What | Commit |
|---|---|
| Patch 63 — app label | [`508f90aee340906a58c2f6489b9cdda13dfb5a47`](https://github.com/notfitra/patch-tg/commit/508f90aee340906a58c2f6489b9cdda13dfb5a47) |
| Patch 64 — no-Huawei build | [`e5b9def6cc7884c84f3e00e32d85b6ffea672e41`](https://github.com/notfitra/patch-tg/commit/e5b9def6cc7884c84f3e00e32d85b6ffea672e41) |
| Docs split (English/Indonesian) | [`94070c2ae4427c58b89a4758519798d6531d5005`](https://github.com/notfitra/patch-tg/commit/94070c2ae4427c58b89a4758519798d6531d5005) |
| Walkthrough addendum | [`109b1bc1c34e993e7f88b5210fbcb49546cce40b`](https://github.com/notfitra/patch-tg/commit/109b1bc1c34e993e7f88b5210fbcb49546cce40b) |
| Re-anchor Wave BM, clear 23 conflicts | [`30cc8b46ab848a5411eeee0a0908375a85a6c8f8`](https://github.com/notfitra/patch-tg/commit/30cc8b46ab848a5411eeee0a0908375a85a6c8f8) |
| Re-pin donors to 13.5.0 heads | [`941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7`](https://github.com/notfitra/patch-tg/commit/941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7) |
| Refresh patches for current donor heads | [`938b6d906d00239a23926c95d0f9fb790ce37098`](https://github.com/notfitra/patch-tg/commit/938b6d906d00239a23926c95d0f9fb790ce37098) |
| Performance backport #19 introduced | [`a7595169b35137e643e9faa9b5d8333f717d2cf7`](https://github.com/notfitra/patch-tg/commit/a7595169b35137e643e9faa9b5d8333f717d2cf7) |

| Donor | HEAD |
|---|---|
| Inugram | [`4a379d80cb78e65a090f17e041c540ffe8161b06`](https://github.com/teidesu/inugram/commit/4a379d80cb78e65a090f17e041c540ffe8161b06) (`changelog and strings`) |
| Mercurygram | [`7d69694983e53d8fff5ffc64556e3f523d830e43`](https://github.com/Mercurygram/Mercurygram/commit/7d69694983e53d8fff5ffc64556e3f523d830e43) (`[MG] add Simplified Chinese translation`) |
| Momogram | [`dfb0c8f1e58511ad99004eaeb5e43be7d7f26586`](https://github.com/im030/Momogram/commit/dfb0c8f1e58511ad99004eaeb5e43be7d7f26586) (`misc: relicense`) |
| BorneoGram target | [`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d) (`update to 13.5.0 (7494)`) |

The short hashes in the Source column below link to the same donor commits; the tables above give the full hashes for the patch-set commits and donor heads. No patch content, donor or remote was changed by any of these commits.

| # | Patch | Files | What it does |
|---|---|---|---|
| 01 | [`01-settings-prefs.patch`](01-settings-prefs.patch) | 1 new | `BorneoSettings`: twelve persisted booleans |
| 02 | [`02-settings-screen.patch`](02-settings-screen.patch) | 1 new + `SettingsActivity` | `BorneoSettingsActivity` titled **BorneoGram**, plus its Settings row |
| 03 | [`03-hide-premium-promo.patch`](03-hide-premium-promo.patch) | 3 | Hides premium/business/gifting rows in hints, Profile, Settings |
| 04 | [`04-char-counter.patch`](04-char-counter.patch) | 2 | Live character counter above the input field |
| 05 | [`05-keep-drafts-local.patch`](05-keep-drafts-local.patch) | 1 | Stops uploading drafts to the server |
| 06 | [`06-open-links-in-browser.patch`](06-open-links-in-browser.patch) | 1 | Opens links in the browser instead of Instant View |
| 07 | [`07-secret-chat-accessibility.patch`](07-secret-chat-accessibility.patch) | 1 | Lets accessibility services read secret chats |
| 08 | [`08-new-chats-as-secret.patch`](08-new-chats-as-secret.patch) | 1 | Compose button starts a secret chat |
| 09 | [`09-confirm-internal-links.patch`](09-confirm-internal-links.patch) | 2 | Asks before opening `t.me`/`tg://` links |
| 10 | [`10-hide-translate-bar.patch`](10-hide-translate-bar.patch) | 2 | Keeps the translate bar out of view |
| 11 | [`11-hide-stories.patch`](11-hide-stories.patch) | 4 | Removes the stories bar and story presence |
| 12 | [`12-disable-motion-photos.patch`](12-disable-motion-photos.patch) | 4 | Treats live photos as still images |
| 13 | [`13-disable-global-search.patch`](13-disable-global-search.patch) | 3 | Keeps search local |
| 14 | [`14-disable-proximity-sensor.patch`](14-disable-proximity-sensor.patch) | 3 | Never registers the proximity sensor |
| 15 | [`15-strip-tracking.patch`](15-strip-tracking.patch) | 7 | Strips click-tracking query parameters from links |
| 16 | [`16-disable-ai-features.patch`](16-disable-ai-features.patch) | 6 | Hides the AI text editor and stops AI summaries |
| 17 | [`17-hide-iv-ai-summary.patch`](17-hide-iv-ai-summary.patch) | 1 | Drops Telegram's "Cocoon AI Summary" block in Instant View |
| 18 | [`18-split-sticker-permissions.patch`](18-split-sticker-permissions.patch) | 7 | Splits the group "Stickers & GIFs" restriction into stickers, GIFs, games and inline bots |
| 19 | [`19-large-account-performance.patch`](19-large-account-performance.patch) | 7 | Storage/queue performance fixes for accounts in many chats (no toggle) |
| 20 | [`20-group-thousands.patch`](20-group-thousands.patch) | 3 | Full counts with thousands separators instead of K/M |
| 21 | [`21-hide-chatlist-fab.patch`](21-hide-chatlist-fab.patch) | 2 | Hides the chat-list compose button |
| 22 | [`22-hide-message-side-buttons.patch`](22-hide-message-side-buttons.patch) | 2 | Hides the media message side buttons |
| 23 | [`23-share-without-caption.patch`](23-share-without-caption.patch) | 3 | Adds "Send without caption" to the share sheet |
| 24 | [`24-ban-from-join-requests.patch`](24-ban-from-join-requests.patch) | 2 | Adds a Ban button to join requests |
| 25 | [`25-unlock-eight-accounts.patch`](25-unlock-eight-accounts.patch) | 8 | Raises the account limit to eight and skips the Premium gate |
| 26 | `26-per-account-settings.patch` | 6 | Stores every switch in the account's own preferences |
| 27 | `27-per-chat-spoiler.patch` | 3 | Chat menu action: always show media in this chat as a spoiler |
| 28 | `28-more-settings.patch` | 2 | Adds the nine `Chats` switches and their rows |
| 29 | `29-copy-profile-name.patch` | 1 | Long-press the name in a profile to copy it |
| 30 | `30-select-all-chats.patch` | 1 | "Select all" in the chat-list menu |
| 31 | `31-hashtag-channel-tab.patch` | 1 | Hashtag search can open the channel tab directly |
| 32 | `32-keep-peer-search.patch` | 1 | Filter survives picking a contact |
| 33 | `33-join-request-member-count.patch` | 1 | Group size on the join-request sheet |
| 34 | `34-reply-long-press.patch` | 1 | Long-press replies to a message in the replies list |
| 35 | `35-hq-sticker-previews.patch` | 1 | Full-quality sticker previews over Wi-Fi or from cache |
| 36 | `36-user-deeplink.patch` | 1 | `tg:user` links open the profile |
| 37 | `37-select-failed-messages.patch` | 3 | Failed messages can be selected, saved and deleted |
| 38 | `38-more-settings.patch` | 2 | Adds five more `Chats` switches |
| 39 | `39-save-to-downloads.patch` | 2 | Media saves to Downloads instead of Pictures/Movies/Music |
| 40 | `40-loop-folder-swipe.patch` | 1 | Folder swipe wraps at the ends |
| 41 | `41-switch-account-menu.patch` | 1 | Other accounts listed in the chat-list menu |
| 42 | `42-hide-bottom-tabs.patch` | 1 | Bottom navigation bar hidden |
| 43 | `43-no-join-discuss.patch` | 2 | Post in a discussion without joining, via `BorneoChatHelper` |
| 44 | `44-settings-clicks.patch` | 1 | Wires the tap handlers for switches `23`–`36`, which `28` and `38` drew but never connected |
| 45 | `45-block-widgets.patch` | 6 | Renders widget messages as a blocked notice |
| 46 | `46-delete-after-send-store.patch` | 1 | `BorneoDeleteAfterSend` keeps the chosen chats in account preferences |
| 47 | `47-delete-after-send-wiring.patch` | 2 | Deletes each sent message once the server accepts it |
| 48 | `48-delete-after-send-menu.patch` | 1 | Adds **Delete after send** to the chat's ⋮ menu |
| 49 | `49-system-font.patch` | 4 | "Use the system font", with `BorneoSystemFont` and a typeface-cache clear |
| 50 | `50-no-link-previews.patch` | 6 | "Never fetch link previews", via `BorneoLinkPreview` |
| 51 | `51-chat-default-permissions.patch` | 1 | Splits the group default-permission row into Stickers / GIFs / Games / Inline bots |
| 52 | `52-long-tap-mention.patch` | 3 | Long-press a mention to insert it through a small editor |
| 53 | `53-show-seconds.patch` | 3 | Seconds in timestamps |
| 54 | `54-hide-sticker-time.patch` | 3 | Keeps the timestamp off stickers |
| 55 | `55-hide-news-tab.patch` | 3 | Hides the News tab and everything it opens |
| 56 | `56-force-news-tab.patch` | 3 | Shows the News tab even when the server config does not offer it (experimental) |
| 57 | `57-hide-phone-number.patch` | 3 | Drops the phone row from profiles |
| 58 | `58-hide-profile-rating.patch` | 3 | Hides the star rating next to the name |
| 59 | `59-no-profile-blur.patch` | 3 | Removes the blurred backdrop behind the profile photo |
| 60 | `60-hide-account-phone.patch` | 1 | Same switch also drops the number from the Settings header |
| 61 | `61-per-account-theme.patch` | 5 | Each account keeps its own theme, applied on start and on account switch |
| 62 | [`62-per-account-wallpaper.patch`](62-per-account-wallpaper.patch) | 3 | Wallpapers are stored per account (`<theme>_owp_a<N>`) and reloaded on switch |
| 63 | [`63-app-name.patch`](63-app-name.patch) | 5 manifests | Sets the launcher label to **BorneoGram** in the release, debug, SDK23 and standalone config manifests (literal, no new string resource, no assets) |
| 64 | [`64-no-huawei.patch`](64-no-huawei.patch) | `settings.gradle`, root `build.gradle`, `Dockerfile` | Removes `include ':TMessagesProj_AppHuawei'`, the Huawei buildscript repository/classpath, and the Dockerfile's Huawei Gradle task and APK/mapping copies; non-Huawei modules and tasks stay |

Verified against BorneoGram **13.5.0 ([`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa))**: `64/64 stacked, 0 conflict, 0 external refs`; with Wave A (4) and Wave M (11), **79/79 patches stack with 0 conflict**. Against 13.4.4 (7407, [`7606ec2c4`](https://github.com/notfitra/BorneoGram/commit/7606ec2c4)) the same series was `62/62` and `77/77`; 13.4.4 moved `MessageObject.isDocument()` to `getDocumentFast()`, so patch `12` was regenerated against it and no longer applies to 13.4.0–13.4.3. Thirty patches (`11`–`16`, `18`, `20`–`23`, `25`, `26`, `28`, `38`, `44`, `45`, `48`–`50`, `52`–`59`, `61`, `62`) cannot be checked standalone — they fail `apply --check` on the pristine tree and stack only after earlier patches; the other 34, including `63` and `64`, apply alone and are verified by the sequential stack only.

## Adaptation to BorneoGram 13.5.0 ([`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa))

The series was written against 13.4.0. 13.5.0 changed `MessageObject.isDocument()` to `getDocumentFast()` and renamed many generated `TLRPC.*` types to `TLGen_*`. Thirteen patches were adapted by 3-way merge against their 13.4.4 text: `03`, `05`, `09`, `10`, `18`, `19`, `24`, `25`, `26`, `37`, `43`, `45`, `47`. The rest keep their 13.4.4 line numbers.

Nineteen patches were re-anchored or rewritten in the follow-up pass: `16`, `18`, `25`, `26`, `28`, `38`, `45`, `49`, `50`, `52`–`59`, `61`, `62`. `20`–`23` need no edit: their conflicts were the shared `BorneoSettingsActivity` block that `18`/`25`/`26` no longer carry, and each of those patches still adds its own switch, case and settings key. The rewrites keep each patch's logic files and drop only the shared settings-screen block, so every switch is added by exactly one patch; the final stack has 48 settings, 48 IDs and 48 case handlers with no duplicate IDs. Patch `26` now only changes the three per-account call sites it owns (`keepDraftsLocal`, `splitStickerPermissions`, `disableAiSummary`) to `.get(currentAccount)`. Patch `50` keeps the `BorneoLinkPreview` helper, its UI row and its setting, and restores the `ChatActivity` suppression before `TLMethod_messages_getWebPagePreview` is created; the 13.4 `WebPageLoader`/`BotShareSheet` sites are obsolete because those classes no longer exist in 13.5.0.

Measured on BorneoGram [`6121048fa`](https://github.com/notfitra/BorneoGram/commit/6121048fa) with `python3 tools/check_batch.py --patch-dir patches/borneo --list waves/wave-bm.txt`: `63/63 stacked, 0 conflict, 0 external refs, 36 depend on earlier patches`, exit 0. Wave A is `4/4` and Wave M `11/11` with 0 conflict. The first 62 patches still stack `62/62` with 0 conflict before `63` is added; `63` and `64` are two of the 34 patches that apply standalone. The full command output and the per-patch notes are in [`tools/wave-bm-report.txt`](../../tools/wave-bm-report.txt). `check_batch` is a textual stacking test, not a compiler; no Gradle/Android build was run for this card.

## Switches and defaults

| Switch | Key | Default | Source |
|---|---|---|---|
| Hide Premium promo | `borneo_hide_premium_promo` | on | [MG 8cc7236d1](https://github.com/Mercurygram/Mercurygram/commit/8cc7236d1) |
| Character counter | `borneo_char_counter` | on | [MG 276ca0acb](https://github.com/Mercurygram/Mercurygram/commit/276ca0acb) |
| Hide translate bar | `borneo_hide_translate_bar` | off | [MG f5716f321](https://github.com/Mercurygram/Mercurygram/commit/f5716f321) |
| Hide stories | `borneo_hide_stories` | off | [Inugram `debloat/hide-stories`](https://github.com/teidesu/inugram/blob/main/patches/debloat/hide-stories.patch) |
| Disable motion photos | `borneo_disable_motion_photos` | off | [Inugram `debloat/motion-photos`](https://github.com/teidesu/inugram/blob/main/patches/debloat/motion-photos.patch) |
| Keep drafts on this device | `borneo_keep_drafts_local` | off | [Inugram `debloat/cloud-drafts`](https://github.com/teidesu/inugram/blob/main/patches/debloat/cloud-drafts.patch) |
| Confirm t.me links | `borneo_confirm_internal_links` | off | [Inugram `feature/confirm-internal-links`](https://github.com/teidesu/inugram/blob/main/patches/feature/confirm-internal-links.patch) |
| Open links in browser | `borneo_open_links_in_browser` | off | [MG 14bb29ec2](https://github.com/Mercurygram/Mercurygram/commit/14bb29ec2) |
| Disable global search | `borneo_disable_global_search` | off | [MG ef763496e](https://github.com/Mercurygram/Mercurygram/commit/ef763496e) |
| Disable proximity sensor | `borneo_disable_proximity_sensor` | off | [MG 5ac8a6f85](https://github.com/Mercurygram/Mercurygram/commit/5ac8a6f85) |
| Strip tracking parameters | `borneo_strip_tracking_params` | off | [MG be0bb65e7](https://github.com/Mercurygram/Mercurygram/commit/be0bb65e7) |
| Disable AI text editor | `borneo_disable_ai_editor` | off | [MG cc89756b0](https://github.com/Mercurygram/Mercurygram/commit/cc89756b0) |
| Disable AI summaries | `borneo_disable_ai_summary` | off | [MG cc89756b0](https://github.com/Mercurygram/Mercurygram/commit/cc89756b0), [Momogram d79a61003](https://github.com/im030/Momogram/commit/d79a61003) |
| Split sticker permissions | `borneo_split_sticker_permissions` | off | [MG ab14b6c53](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53) |
| Full numbers, no K/M | `borneo_group_thousands` | off | [Momogram 0217a8a68](https://github.com/im030/Momogram/commit/0217a8a68) |
| Hide chat-list button | `borneo_hide_chatlist_fab` | off | [Momogram d8de1e078](https://github.com/im030/Momogram/commit/d8de1e078) |
| Hide message side buttons | `borneo_hide_message_side_buttons` | off | [Momogram 582c27783](https://github.com/im030/Momogram/commit/582c27783) |
| Share without caption | `borneo_share_without_caption` | off | [Momogram 53caa997e](https://github.com/im030/Momogram/commit/53caa997e) |
| Ban from join requests | `borneo_ban_from_join_requests` | off | [Momogram 7cf482b80](https://github.com/im030/Momogram/commit/7cf482b80) |
| Allow eight accounts | `borneo_unlock_eight_accounts` | off | [Inugram `feature/multi-account`](https://github.com/teidesu/inugram/blob/main/patches/feature/multi-account.patch), [MG 2bf58edb1](https://github.com/Mercurygram/Mercurygram/commit/2bf58edb1) |
| Start new chats as secret | `borneo_prefer_secret_chats` | off | [MG 4b6d6c5f6](https://github.com/Mercurygram/Mercurygram/commit/4b6d6c5f6) |
| Readable by screen readers | `borneo_secret_chat_accessibility` | off | [MG c04c0cc1a](https://github.com/Mercurygram/Mercurygram/commit/c04c0cc1a) |

Defaults differ on purpose: the two BorneoGram improvements are on, everything that changes privacy, media or link behaviour is opt-in, so a fresh install behaves like upstream until the user opens the screen.

### Chats section

| Switch | Key | Default | Source |
|---|---|---|---|
| Copy name on long press | `borneo_copy_profile_name` | on | [Inugram `feature/profile-copy-name`](https://github.com/teidesu/inugram/blob/main/patches/feature/profile-copy-name.patch) |
| Select all chats | `borneo_select_all_dialogs` | on | [Inugram `feature/select-all-dialogs`](https://github.com/teidesu/inugram/blob/main/patches/feature/select-all-dialogs.patch) |
| Hashtag search: channel tab first | `borneo_hashtag_channel_tab` | off | [Inugram `feature/hashtag-default-tab`](https://github.com/teidesu/inugram/blob/main/patches/feature/hashtag-default-tab.patch) |
| Keep filter when picking a contact | `borneo_keep_peer_search` | on | [Inugram `feature/keep-search-peer-select`](https://github.com/teidesu/inugram/blob/main/patches/feature/keep-search-peer-select.patch) |
| Member count on join requests | `borneo_join_request_count` | on | [Inugram `feature/join-request-member-count`](https://github.com/teidesu/inugram/blob/main/patches/feature/join-request-member-count.patch) |
| Reply on long press in replies | `borneo_reply_long_press` | on | [Inugram `feature/long-press-reply-in-replies`](https://github.com/teidesu/inugram/blob/main/patches/feature/long-press-reply-in-replies.patch) |
| High-quality sticker previews | `borneo_hq_stickers` | on | [Inugram `feature/hq-sticker-previews`](https://github.com/teidesu/inugram/blob/main/patches/feature/hq-sticker-previews.patch) |
| Open `tg:user` links as profiles | `borneo_user_deeplink` | on | [Inugram `feature/user-deeplink`](https://github.com/teidesu/inugram/blob/main/patches/feature/user-deeplink.patch) |
| Select failed messages | `borneo_select_failed` | on | [Inugram `feature/select-failed-messages`](https://github.com/teidesu/inugram/blob/main/patches/feature/select-failed-messages.patch) |
| Save to Downloads | `borneo_save_to_downloads` | off | [Momogram `a8f2f64b0`](https://github.com/im030/Momogram/commit/a8f2f64b0) |
| Loop folder swipe | `borneo_loop_folders` | off | [Momogram `00c9c4652`](https://github.com/im030/Momogram/commit/00c9c4652) |
| Switch account from chat menu | `borneo_switch_account_menu` | off | [Momogram `5f8da0a37`](https://github.com/im030/Momogram/commit/5f8da0a37) |
| Hide bottom tabs | `borneo_hide_bottom_tabs` | off | [Momogram `9a537bd2b`](https://github.com/im030/Momogram/commit/9a537bd2b) |
| Post in discussion without joining | `borneo_no_join_discuss` | off | [Inugram `feature/no-join-discuss`](https://github.com/teidesu/inugram/blob/main/patches/feature/no-join-discuss.patch) |
| Block widget messages | `borneo_block_widgets` | off | [Momogram `4accddf7f`](https://github.com/im030/Momogram/commit/4accddf7f) |
| Use the system font | `borneo_system_font` | off | [MG `77a5b5b37`](https://github.com/Mercurygram/Mercurygram/commit/77a5b5b37) |
| Never fetch link previews | `borneo_disable_link_previews` | off | [MG `c007ceff1`](https://github.com/Mercurygram/Mercurygram/commit/c007ceff1) |
| Edit a mention on long press | `borneo_long_tap_mention` | off | [Inugram `feature/long-tap-mention-name`](https://github.com/teidesu/inugram/blob/main/patches/feature/long-tap-mention-name.patch) |
| Show seconds in timestamps | `borneo_show_seconds` | off | [Inugram `feature/show-seconds`](https://github.com/teidesu/inugram/blob/main/patches/feature/show-seconds.patch) |
| Hide News tab | `borneo_hide_news` | off | BorneoGram (no donor) |
| Show News anyway (experimental) | `borneo_force_news` | off | BorneoGram (no donor) |
| Different theme per account | `borneo_per_account_theme` | off | BorneoGram (no donor) |
| Hide phone numbers | `borneo_hide_phone` | off | [Momogram `HidePhone`](https://github.com/im030/Momogram/blob/0e5480992/TMessagesProj/src/main/java/moe/hx030/momogram/MomoConfig.java) |
| Hide profile rating | `borneo_hide_rating` | off | [Momogram `HideProfileRating`](https://github.com/im030/Momogram/blob/0e5480992/TMessagesProj/src/main/java/moe/hx030/momogram/MomoConfig.java) |
| No blur behind the profile photo | `borneo_profile_no_blur` | off | [Momogram `EnableAvatarBlur`](https://github.com/im030/Momogram/blob/0e5480992/TMessagesProj/src/main/java/moe/hx030/momogram/MomoConfig.java) |
| Hide time on stickers | `borneo_hide_sticker_time` | off | [Momogram `HideTimeForSticker`](https://github.com/im030/Momogram/blob/0e5480992/TMessagesProj/src/main/java/moe/hx030/momogram/MomoConfig.java) |

### Not ported from this batch

| Patch | Why |
|---|---|
| `no-join-discuss` | **Rescued in `43`.** Inugram's Kotlin `ChatHelper` is gone; `BorneoChatHelper.isEffectivelyInChat` now carries the one method this patch needs. |
| `long-tap-mention-name` | Same missing class: `ChatHelper.maybeHandleMentionLongTap`. |
| `double-tap-delay` | It only makes `DOUBLE_TAP_TIMEOUT` mutable; nothing sets the value, so it compiles and changes nothing. A delay needs a numeric setting, not a boolean. |

## What each toggle actually changes

- **Hide Premium promo** — suppresses entry points only. `premiumFeaturesBlocked()` and `premiumPurchaseBlocked()` still gate availability, so purchased features keep working.
- **Character counter** — code-point count already computed by `afterTextChanged`, i.e. the unit the Bot API reports. Yields to the upstream remaining-characters counter.
- **Hide translate bar** — adds `TranslateController.isTranslateBarHidden()`: per-chat Hide **or** the global switch while the chat is not being translated. "Translate" in the chat menu still works, and the bar returns mid-translation so "Show original" stays reachable. Local only.
- **Hide stories** — clears `onlySelfStories` and forces the bar hidden in `DialogsActivity.updateDialogsHeader`, and makes `StoriesController.hasStories()` return false so the ring disappears everywhere.
- **Disable motion photos** — `MediaController.PhotoEntry.isLivePhoto()` returns false and `isLivePhotoLoaded()` returns true, so nothing tries to parse or play the video part; `MessageObject.isLivePhoto()`/`isDocument()` follow so sent photos go out as stills.
- **Keep drafts local** — skips `messages.saveDraft` in `MediaDataController`. Drafts stay on this device; encrypted chats are already excluded upstream.
- **Confirm t.me links** — `shouldShowUrlInAlert` returns true for internal URLs, and `showOpenUrlAlert` no longer short-circuits internal URLs while the switch is on.
- **Open links in browser** — three chat entry points pass `tryTelegraph=false`: the cached-page intercept, the `processExternalUrl` fallback, and `didPressWebPage`. The explicit Instant View button on a preview still works.
- **Disable global search** — `DialogsSearchAdapter` stops asking the server for public usernames/channels; results come from the local database only.
- **Disable proximity sensor** — `MediaController.startRaiseToEarSensors()` returns early, so raise-to-ear and voice playback never register the sensor. In-call sensor handling in `VoIPService` is **not** covered.
- **Start new chats as secret** — sets `createSecretChat` on the `ContactsActivity` bundle from `openWriteContacts` only. Secret chats do not sync across devices.
- **Strip tracking parameters** — `BorneoUrlCleaner` (a renamed `MgUrlCleaner`) removes campaign parameters on copy, paste, browser open and shared text. The rule list is hand-written, not downloaded: a privacy toggle that fetches its rules defeats itself. Host-scoped rules keep parameters that other sites use for real (`si` on YouTube/Spotify, `tag` on Amazon).
- **Disable AI text editor** — gates `showAiButton()` in `ChatActivityEnterView`, `ChatAttachAlert` and `CaptionPhotoViewer`.
- **Disable AI summaries** — `TranslateController.isSummarizable()` returns false and both summary-request branches are skipped, so no summary is requested and the side button disappears. The Instant View half is `17`: `ArticleViewer` drops a blockquote whose text ends with `Cocoon AI Summary`, the same marker Momogram keys on, adapted to the 13.4 `TL_iv` block model.
- **Split sticker permissions** — adds `ACTION_SEND_GIFS/GAMES/INLINE` to `ChatObject` and three `canSend*` helpers; the send path, `MentionsAdapter` inline gate and the rights editor follow the individual flags instead of the combined `send_stickers`. The four extra rights rows appear in `ChatRightsEditActivity` only while the switch is on; the combined row keeps its old behaviour when it is off.
- **Full numbers** — `LocaleController.formatShortNumber` returns `formatNumber(number, ',')` instead of rounding to 1.2K/3.4M.
- **Hide chat-list button** — `updateFloatingButtonVisibility` treats the FAB as hidden; the search and folder conditions are unchanged.
- **Hide message side buttons** — `ChatMessageCell.drawSideButton` returns early except for draw states 4 and 5 (go-to-discussion and share), matching the Momogram commit.
- **Share without caption** — adds a third entry to the share sheet's send menu that forwards with `hideCaption=true`, mirroring `sendInternal(withSound, withCaption)`. Text and comment sending is unchanged.
- **Ban from join requests** — adds a Ban button next to Approve/Dismiss in the join-request list. It sends `channels.editBanned` with the full restriction set, then hides the request and shows a bulletin. Only rendered while the switch is on, so the list is unchanged by default.
- **Delete after send (per chat)** — adds **Delete after send** to the chat's ⋮ menu. While it is on, every message sent in that chat is deleted as soon as the server confirms it: `SendMessagesHelper` hands the sent `MessageObject`s back through `messageObjectsListener`, `ChatActivityEnterView` remembers the negative ids and calls `deleteMessages` on the `messageReceivedByServer2` callback, and drops them again on `messageSendError`. Toggle it off in the same menu.
- **Always spoiler media (per chat)** — adds **Always spoiler media** to the chat's ⋮ menu. The dialog id goes into `BorneoSpoilerChats`, stored in the account's preferences, and `MessageObject.hasMediaSpoilers()` returns true for every message of that chat. Toggle it again to remove the chat. No global switch: the per-chat menu entry is the control.
- **Allow eight accounts** — `UserConfig.MAX_ACCOUNT_COUNT` becomes 8 and `Defines.h`/`ConnectionsManager.cpp` get instances 5–7, all compile-time. The Premium gate is runtime: when the switch is off, `freeAccounts` still subtracts `MAX_ACCOUNT_COUNT - MAX_ACCOUNT_DEFAULT_COUNT`, so a free account keeps upstream's three; when on, the subtraction is skipped and all eight slots are usable. `MAX_ACCOUNT_DEFAULT_COUNT` stays 3 so the Premium upsell text is unchanged.
- **Readable by screen readers** — replaces the `currentEncryptedChat != null` gates with `hideMessagesFromAccessibility()`, plus an `onResume` hook. Enabling it means every accessibility service, not only the screen reader, can read decrypted text.

## Deliberate simplifications

- **No string resources.** Title and labels are literals; adding them to `values/strings.xml` would conflict with translation updates. Patch `63` follows this: the launcher label is the literal `BorneoGram` in the config manifests.
- **Per account, not per device.** `26` moves every switch into the account's own preferences (`userconfing` / `userconfigN`); the screen edits the account you are using. Background controllers pass their account explicitly.
- **No new icon.** The Settings row reuses `R.drawable.settings_features`.
- **Settings row id 40.** The list uses 1–27; 40 avoids collisions with future upstream ids.

## Patch 19 has no switch

`19-large-account-performance` is a backport of [Mercurygram a22e41fe9](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9): deletion transactions, the `reply_to_message_id` query plan (upstream 13.4.1 adopted the `+uid` form itself, so those two hunks are no longer in the patch), badge recount from memory, one delete-task loop per account, stalled-download timeout, and mark-all-as-read sending only unread requests. It changes behaviour and SQL, so it needs a build and a large account to judge. Details: `PERFORMANCE.md`.

## Not ported here

Commits that need more than a mechanical port, with the reason each was left out:

- **Hide All Chats tab** ([`f6060dba9`](https://github.com/Mercurygram/Mercurygram/commit/f6060dba9)) — attempted then stopped: 13.4.0 has no `FilterTabsView.showAllChatsTab` and no `selectTabWithStableId`, and the no-folder branch resets `viewPages[0].selectedType` to `filterTabsView.getDefaultTabId()`, which assumes the default tab exists. Hiding it safely means changing folder paging, tab ids and that fallback together, then verifying on a device.
- **Default launch folder** ([`9d284c46f`](https://github.com/Mercurygram/Mercurygram/commit/9d284c46f)) — needs a stable-id tab lookup plus a stored folder id and a launch hook; also built on the pre-13.4 tab bar.
- **System emoji renderer** ([`514ae0fe1`](https://github.com/Mercurygram/Mercurygram/commit/514ae0fe1)) — 222 lines in the emoji pipeline; separate from a toggle.
- **Momogram folder cosmetics** — icon-only tabs, folder icons in the chat list, select-all inside a folder, custom "All chats" name. They sit on Neko's `NekoConfig`/`FolderIconHelper` and a set of PNG assets that BorneoGram does not have; see `feature-client.md` §9.5.

## Limits of this verification

- `apply --check` and sequential stacking are proven; **compilation is not**. No JDK, Gradle, or Android SDK here.
- Applied-result inspection in scratch confirmed every hook: drafts 1, open-links 4, accessibility 4 plus helper, translate 2 plus controller method, secret compose 1, internal links 2 files, stories 3, motion photos 4, global search 1, proximity 1, URL cleaner 5 call sites plus the 323-line class, AI editor 3 buttons and 3 summary branches, Instant View summary 1, 15 check rows, 15 settings.
- Patch `63` inspection: exactly five `android:label` lines changed (`debug/AndroidManifest.xml`, `debug/AndroidManifest_SDK23.xml`, `release/AndroidManifest.xml`, `release/AndroidManifest_SDK23.xml`, `release/AndroidManifest_standalone.xml`); no other line in those manifests, and no asset or string resource.
- Patch `64` inspection: touches only `settings.gradle`, root `build.gradle` and `Dockerfile`, and removes only Huawei references (the module include, the Huawei buildscript repository/classpath, and the Dockerfile Huawei task plus APK/mapping copies). In a clone with `01`–`63` applied, `git apply --check` of `64` passes and applying it leaves no `AppHuawei` text in those three files, while the `App`, `AppHockeyApp`, `AppStandalone` and `AppTests` includes and the `bundleBundleAfatRelease`/`assembleAfatStandalone` tasks remain.
- Runtime still needs a device: counter/limit overlap, draft sync across two devices, TalkBack on a secret chat, translate-bar return mid-translation, stories bar with folders, motion-photo upload, and proximity during voice playback.

## Commands

```sh
cd /path/to/patch-tg

python3 tools/check_batch.py --target /path/to/BorneoGram \
  --patch-dir patches/borneo --list waves/wave-bm.txt

for p in patches/borneo/[0-9]*.patch; do git -C /path/to/BorneoGram apply "$p"; done
```