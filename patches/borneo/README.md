# Borneo-ported patches with in-app toggles

Twenty-seven patches: twenty-two switches under **Settings → BorneoGram**, per account, one performance backport, and one per-chat action. Written against BorneoGram 13.4.0 source; the Mercurygram, Inugram and Momogram commits they derive from cannot be applied directly on this base.

Apply in order — `03` onwards read settings registered by `01`, and `11`–`17` edit files created or changed earlier in the series.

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

Verified: `27/27 stacked, 0 conflict, 0 external refs`; with Wave A and Wave M, **46/46 patches stack with 0 conflict**. Eighteen patches (`01`, `02`, `04`, `11`–`27`) cannot be checked standalone because they edit files created earlier in the series; they are verified by the sequential stack only.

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
- **Always spoiler media (per chat)** — adds **Always spoiler media** to the chat's ⋮ menu. The dialog id goes into `BorneoSpoilerChats`, stored in the account's preferences, and `MessageObject.hasMediaSpoilers()` returns true for every message of that chat. Toggle it again to remove the chat. No global switch: the per-chat menu entry is the control.
- **Allow eight accounts** — `UserConfig.MAX_ACCOUNT_COUNT` becomes 8 and `Defines.h`/`ConnectionsManager.cpp` get instances 5–7, all compile-time. The Premium gate is runtime: when the switch is off, `freeAccounts` still subtracts `MAX_ACCOUNT_COUNT - MAX_ACCOUNT_DEFAULT_COUNT`, so a free account keeps upstream's three; when on, the subtraction is skipped and all eight slots are usable. `MAX_ACCOUNT_DEFAULT_COUNT` stays 3 so the Premium upsell text is unchanged.
- **Readable by screen readers** — replaces the `currentEncryptedChat != null` gates with `hideMessagesFromAccessibility()`, plus an `onResume` hook. Enabling it means every accessibility service, not only the screen reader, can read decrypted text.

## Deliberate simplifications

- **No string resources.** Title and labels are literals; adding them to `values/strings.xml` would conflict with translation updates.
- **Per account, not per device.** `26` moves every switch into the account's own preferences (`userconfing` / `userconfigN`); the screen edits the account you are using. Background controllers pass their account explicitly.
- **No new icon.** The Settings row reuses `R.drawable.settings_features`.
- **Settings row id 40.** The list uses 1–27; 40 avoids collisions with future upstream ids.

## Patch 19 has no switch

`19-large-account-performance` is a backport of [Mercurygram a22e41fe9](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9): deletion transactions, the `reply_to_message_id` query plan, badge recount from memory, one delete-task loop per account, stalled-download timeout, and mark-all-as-read sending only unread requests. It changes behaviour and SQL, so it needs a build and a large account to judge. Details: `PERFORMANCE.md`.

## Not ported here

Mercurygram commits that need more than a mechanical port, with the reason each was left out:

- **System font** (`77a5b5b37`) — needs `MgSystemFont`, a mapping from asset path to system fontface; not a one-line gate.
- **Hide All Chats tab** (`f6060dba9`) — attempted then stopped: 13.4.0 has no `FilterTabsView.showAllChatsTab` and no `selectTabWithStableId`, and the no-folder branch resets `viewPages[0].selectedType` to `filterTabsView.getDefaultTabId()`, which assumes the default tab exists. Hiding it safely means changing folder paging, tab ids and that fallback together, then verifying on a device.
- **Default launch folder** (`9d284c46f`) — needs a stable-id tab lookup plus a stored folder id and a launch hook; also built on the pre-13.4 tab bar.
- **Disable link previews** (`c007ceff1`) — six files across the send path.
- **Default-permission screen** — `ChatUsersActivity` still has the combined "Stickers & GIFs" toggle; only the per-user rights editor was split. Splitting the defaults screen is the next increment.
- **System emoji renderer** (`514ae0fe1`) — 222 lines in the emoji pipeline; separate from a toggle.

## Limits of this verification

- `apply --check` and sequential stacking are proven; **compilation is not**. No JDK, Gradle, or Android SDK here.
- Applied-result inspection in scratch confirmed every hook: drafts 1, open-links 4, accessibility 4 plus helper, translate 2 plus controller method, secret compose 1, internal links 2 files, stories 3, motion photos 4, global search 1, proximity 1, URL cleaner 5 call sites plus the 323-line class, AI editor 3 buttons and 3 summary branches, Instant View summary 1, 15 check rows, 15 settings.
- Runtime still needs a device: counter/limit overlap, draft sync across two devices, TalkBack on a secret chat, translate-bar return mid-translation, stories bar with folders, motion-photo upload, and proximity during voice playback.

## Commands

```sh
cd /path/to/patch-tg

python3 tools/check_batch.py --target /path/to/BorneoGram \
  --patch-dir patches/borneo --list waves/wave-bm.txt

for p in patches/borneo/[0-9]*.patch; do git -C /path/to/BorneoGram apply "$p"; done
```
