# Feature Client — Feature Inventory for BorneoGram Patch Candidates

> Read-only analysis of Mercurygram, Momogram, and Inugram. Its purpose is a catalog for choosing features that can later be patched into BorneoGram. No BorneoGram file is modified.
>
> **How to read:** features are summarized from documentation available in the local checkout (README and, for Inugram, `FEATURES.md`). This is not a guarantee that every feature is still active at a given commit/build. Features marked *needs code audit* must be traced through implementation, dependencies, permissions, UI, preference migration, and compatibility before porting. Features that depend on a service/server/Android version are annotated.

## 1. Executive summary

| Client | Main character | Most prominent areas |
|---|---|---|
| Mercurygram | Privacy, anti-tracking, network/notification control and local behavior | Optional Tor, UnifiedPush, privacy protection, local translation/transcription, local folders |
| Momogram | Many chat utilities, webview/mini-app, customization and translation | PGP, search/filter, chat actions, WebView control, media, UI |
| Inugram | Very broad customization and deep UX changes, including exclusive features | Drawer/tabs, chat/message settings, privacy/paranoia, editor/media, many upstream bugfixes |

Some features appear in more than one client: hiding Stories/upsell, removing tracking URL parameters, translation, display controls, message search, action shortcuts, QR login or account management, and UnifiedPush. Implementations are not automatically equivalent; compare semantics and scope before choosing one as a base.

## 2. Mercurygram

### 2.1 Product features and UX
- **Identity/profile:** show ID in the profile; long-press a profile title to copy the chat/group/channel/user name; administrator shortcuts in group/channel info.
- **Chat list/folders:** set an initial folder per account; hide the All Chats tab; add a chat to a folder while that folder is open; remove a folder pin when the chat is removed.
- **Mercurygram local folders:** folders can be stored outside the Telegram folder API so they do not use server folder/chat-count limits; they can be moved to/from Telegram folders (shared folders are not supported); chats and pins are preserved. Mercurygram-to-Mercurygram sync goes through JSON in Saved Messages, not a third-party server. The format is described in `MercurygramFolders.md`.
- **Folder pinning:** documentation mentions up to 100 pins in All Chats without Premium; order is kept locally and re-synced after a server refresh. Other servers/clients only see pins received from the server.
- **Chat and input:** hide the keyboard while scrolling; rear camera as default for video messages; live character counter; a "delete for everyone" choice that is checked from the start; message search using operators `from:`, `before:`, `after:`, `date:`, `type:` combinable with text; jump to the first message.
- **Chat management:** add/remove chats to a folder from the active folder; an action to delete all proxies; separate group permission controls for stickers, GIFs, games, and inline bots.
- **Accounts/login:** QR login from an existing session; up to 8 accounts without a Premium gate; premium app icons open; account reordering and hidden accounts behind a passcode.
- **Emoji:** import custom emoji packs from ZIP, the Telegram APK, or `emoji.pack`; use the system emoji font with per-glyph fallback to Noto.
- **Translation:** Do Not Translate and Translate Entire Chats lists are available to non-Premium users; translate text being typed from the selection toolbar, with a choice to replace the selection.
- **Display:** Monet theme; hide the Stories bar and Premium/Business/gifting promotion UI (only hides the upsell, does not open Premium features); text and icon controls.
- **Debug:** debug options for Message Details, UnifiedPush, Secure Flags, and sponsor/proxy messages. Secure Flags and sponsor removal are explicitly for debugging only.

### 2.2 Notifications and network
- UnifiedPush: installed distributor screen, registration status, notification/decryption statistics, and WebPush gateway configuration.
- Built-in Google FCM distributor without Google/Firebase libraries; selection can use a self-configured gateway via a VAPID public key; there is a warning about Google visibility.
- A push watchdog re-registers pushes and periodically restores connections; alarms are re-enabled after reboot/update.
- Disabling built-in DNS-over-HTTPS to avoid proxy leaks to Google and rely on Android DNS-over-TLS.
- Tor through an optional APK companion: bootstrap via a SOCKS loopback to prevent direct connections during activation; idle auto-stop; recovery while the app is active/push; ordinary proxy conflicts are rejected while Tor is active; stale proxies are restored when Tor is off.

### 2.3 Privacy and anti-tracking (Mercurygram-only per the README)
- **Reduce network tracking:** an opt-in option reduces linkage of the stable `auth_key_id` on MTProto traffic; do not assume this masks all network metadata.
- **Private translation provider:** on-device engine, alternative HTTP/Mozhi and engine/instance choices; secret chats are forced on-device and fail-closed. Message and draft translation use the same path.
- **Local voice transcription:** whisper.cpp Tiny/Base/Small; download/import models; audio stays on the device; no Premium required.
- **Disable global search:** local search only, suppressing the global search RPC.
- **Disable link previews:** prevents preview requests while a URL is typed and when sending a message with `no_webpage`; incoming message previews are unaffected.
- **Disable AI text editor and AI summaries:** hides the UI paths that send drafts/messages to Telegram's AI services.
- **Open links in a browser:** ordinary links go to the configured browser; the explicit Instant View button still works.
- **Strip tracking URLs:** common campaign parameters and site-specific parameters are dropped when opening, pasting, copying, or receiving a share into the app. Clipboard from other apps cannot be intercepted.
- **Local drafts:** stop uploading drafts to the server; drafts do not sync across devices.
- **Internal link confirmation:** a prompt before `t.me`/`tg://` is opened.
- **Private map:** OpenStreetMap/MapLibre rendered locally with OpenFreeMap tiles, Telegram server-rendered tiles, or no preview; Google/Yandex only if the server advertises them.
- **Start a secret chat:** the New Message button creates a secret chat when enabled; it does not affect other ways of opening a chat.
- **Anti-delete/edit history:** deleted messages are kept as ghosts and previous edit versions; exceptions for secret chats, TTL, and self-destruct; your own deleted messages are not retained.

### 2.4 Upstream bugfixes explicitly mentioned
The README contains a long bugfix list. Visible themes include Android 16 notifications, profile/forward/community crashes, audio/video and media quality, photo editor, folders/chat list, translation, and various sync problems. Some are backports from Inugram. **Do not treat the bugfix list as patch-ready features without a repro and the source diff:** verify whether the bug still exists on the BorneoGram base and whether the patch introduces a regression.

## 3. Momogram

Primary summary source: the “New Features” section of the [`README.md`](../../README.md); the README states that the added list can grow with releases.

### 3.1 General
- Additional translation providers: Firefox local translate, custom DeepLX instances, Lingva.
- Allow bots to appear in direct share.
- Chat preview on tablets in portrait orientation.
- Auto-dismiss/ban accounts that were deleted or match a regex from a join request.
- Prevent auto-login with a Telegram account when opening certain links.
- Language filtering in the target-language translation choice.
- Hide birthday reminders and various Premium upsells.
- Client-side anti-spam (the README description is very brief; the mechanism needs an audit).
- Momogram settings can be searched.
- Last-seen sharing settings only to people who want to check your last-seen.
- Override the device performance class.
- Remove tracking URL queries.
- Automatic restart after a critical issue.
- Play/stream video with an external player; swipe the music mini-player to change track.
- Do not check “share my number” by default when adding a contact.

### 3.2 Chat and messages
- Automatic decryption of PGP messages.
- Automatically choose the best video quality.
- Ban button on the join-request list.
- Block specific chats/channels from search results.
- Client-side fban.
- Copy images/stickers from the menu.
- Detect Data Saver and use the roaming auto-download preset when active.
- Spoiler for all media in a selected chat.
- Local chat name (not synced to the server).
- Mute group notifications from blocked users/bots.
- New double-tap action.
- Reply as a quote by default.
- Remove one emoji from the recently used list.
- Schedule sending after the slow-mode timer ends without waiting in the chat.
- Search messages by type.
- Show the vote count before choosing.
- Speech-to-text via Cloudflare or local Whisper inference.
- Translate text messages before sending; also quoted-free forwarded text.
- Marquee for long chat titles.

### 3.3 Customization
- Always-visible download buttons in the chat list.
- Custom folder icons, including official emojis and local custom emojis.
- Custom app/chat-list title text; use the account name as the chat-list title.
- Disable remote chat wallpapers.
- Hide the unread counter on folder tabs.
- Hide ratings on the profile page.

### 3.4 Mini-apps and WebView
- Default block bots without deleting history.
- Confirmation before opening external links from the WebView.
- Custom search engine for the in-app browser.
- Copy-link button.
- Do not open bots when a tab is reopened; do not send `/start` on bot restart.
- Hide the bottom overlay while in chat/sharing.
- Open pages (e.g. games) in mini-app mode.
- Prevent WebView pausing when opening a chat from a notification/menu.
- Skip confirmation when closing a tab.
- Toggle geolocation and Safe Browsing.

### 3.5 Notifications
- Basic UnifiedPush; requires a distributor app. The README mentions ntfy as a verified/recommended distributor and suggests disabling UnifiedPush and using the built-in background service if it is unstable.

## 4. Inugram

Primary source `FEATURES.md` (the list is explicitly non-exhaustive) plus the README. Many options can be set in Settings → Inugram. An exclusive marker mentioned by a source does not mean it has been verified against every client.

### 4.1 Display, navigation, and accessibility
- A navigation drawer can run alongside or replace bottom tabs; drawer items are customizable; an optional bottom account switcher; a night-mode shortcut.
- Predictive-back integration, including drawer behavior; Material 3 and Monet/Material You styling.
- Bottom tabs: compact mode, hide Contacts/bar, hide on scroll, pill indicator; double-tap an account for the next account; long-press Chats to pick a folder.
- Classic UI mode for the folder bar, shared-media tab, global search, chat elements, and the header.
- Stackable `.icons` icon packs (SVG/PNG/WebP/Lottie + metadata), animated splash screen following the icon/theme.
- Custom title text, second-level timestamps, performance class, animation speed, app-wide and monospace fonts, media-editor fonts; import TTF/OTF/TTC fonts.
- Options to reduce motion, blur/scrim, glare, fade, wallpaper/parallax, and animations; Material 3 settings across components.
- Themes, notification icons, account/group/channel date status; hide your own phone number; settings export/import JSON and cloud sync via web app storage.
- MapLibre map view and provider preview; in-app updater; crash-report sheet.

### 4.2 Dialog list, folders, and global search
- Folder tabs: title/icon; unread counter that can exclude muted chats; hide All Chats; suggest adding a new chat; tab repositioning; custom title.
- Chat-list swipe actions can open/show archive, Saved Messages, search, or be disabled; archive item placement follows the choice.
- Chat-list FAB is customizable (primary/secondary action, side, hide-on-scroll); create a group directly as a supergroup.
- Quick-open from global search uses a deeplink, username, or peer-ID cache.
- Interactive chat preview from the avatar; community view mode; all chats load for select-all.
- Cross-account chats and forwards (experimental): open chats/forwards across accounts; forwarding passes through private chats across accounts and is cleaned up afterward.

### 4.3 Chat, messages, search, and menu
- Sticker size, recent stickers, full-quality preview, timestamp controls, creator button; refresh pack.
- Compact mode per chat type; bubble tails; edit/timestamp indicators; buttons to the discussion and the start of the chat; reply/history management and bot drafts.
- Placeholder for deleted messages; hide the pinned panel, bottom bar, and keyboard while scrolling; send to a discussion without joining; member count on private invites.
- Search filters by media/sender and “show only matches”; user search outside chats; hashtag defaults to this chat's tab.
- Reactions: static pinned reaction, easier-to-reach bar and seen-by, customizable double-tap actions.
- Additional message actions: details/JSON/stats, delete one cache file, repeat, save sticker/emoji to Downloads, send a sticker without a pack, preview a `t.me` link on the exact message, web-preview refetch, and chat/admin menu buttons.
- Chat context and menus can be reordered/hidden; quick actions; actions such as Recent actions, Go to beginning, Go to message ID, delete my messages, admin shortcuts.
- Forum topics layout per chat; read-only admin page; separate media-restriction controls.
- Select multiple messages: select a range, raise the 100-message limit with automatic chunking, two-finger select, failed messages can be selected; more bulk actions and shared media.
- In-place translation, web preview, Instant View; local language choice; optional original text.
- Original forward time display, forward-channel count, long-press for forward mode; custom mentions; send inline-bot results as a normal message.
- Hide selected user/channel messages (spoiler or fully), including a reply option; does not apply to chats owned by that party.
- Extra menu: ban/report from an avatar, join request, stop bot (block), copy callback text/data.

### 4.4 Input, media, and player
- Custom input row count; voice recorder moved to the attachment drawer; camera placed as instant/static/floating/tab.
- Formatting popup UI and text classifier; edit a queued message while still sending.
- Round recorder: zoom slider and zoom curve, disable dual camera, quality/bitrate and experimental options.
- Photo viewer: Ultra HDR/PQ-HLG, spoiler, copy photo/frame, DC/platform info, seek GIF MP4, speed control, profile-photo label.
- Save stickers/emoji, send without pack, original video quality, MP4 as video, broader formats/codecs when an Android decoder is available; a media storage folder.
- Better media gallery, animated attachment panel, photo quality up to a limit and full load on zoom/edit; minimize-selection option on the discard dialog.
- Admin/event log: inline edit diff and extra message details.

### 4.5 Accounts, privacy, behavior, and security controls
- Passkey/QR login; QR from the gallery; password-manager hints; 8-account limit; custom account order; a launcher shortcut that picks an account.
- Per-account passcode, hidden accounts, panic code, and hidden settings deeplink.
- **Paranoia mode:** hide selected/channels or a whitelist; hide secret chats; exit with a code in search; optionally switch accounts, hide settings, disguise as stock Telegram, mute notifications, hide accounts/folders/stories/wallet/stars; launcher shortcut.
- Biometric confirmation before delete/clear chat or logout.
- Behavior settings: call/reaction/internal-link confirmation; predictive back; disable pull-to-next-channel, swipe-to-unarchive, motion photos, notification bubbles; save back stack; disable cloud drafts, autoplay widgets, parallax, profile motion, autoplay, and volume-key playback.
- Proxy: auto-disable the proxy when a VPN is active; import many proxy links from the clipboard.
- Distracting-UI controls: hide trending stickers, AI, Stories, hints, paid upsells, hashtag suggestions, rich editor, bot commands/webview buttons, server suggestions, and more.
- Money wallet: import raw ed25519 keys/key rotation, explorer links; privacy/paranoia can hide balance/history. **Financial/secret-key features are high-risk, need special security review, and are not recommended for porting without an explicit need.**

### 4.6 Note on the Inugram bugfix list
`FEATURES.md` also has hundreds of bugfix entries outside UX features. Groups include network/MTProto, cache/database, cross-device notifications, media/photo viewer/editor, stickers, reactions, layout/scroll, input, WebView/widget, crashes/resource leaks, and rendering. This is not a ready-to-port feature list: each bugfix needs commit/diff identification and validation against the BorneoGram version.

## 5. Initial patch-selection matrix

| Area | Mercurygram | Momogram | Inugram | Initial portability notes |
|---|---|---|---|---|
| Link/tracking privacy | Strip URLs, internal-link confirmation, preview/search/AI controls | Remove tracking query | Strip/unwrap redirects, preview and link controls | Relatively self-contained candidate; audit every paste/share/open/copy path |
| Translation | Private provider, local, secret-chat fail-closed, drafts | Firefox/DeepLX/Lingva; before sending | In-place/Instant View, auto language | Needs dependency/network policy, UI, and fallback; do not combine providers without a design |
| Push notifications | Full UnifiedPush, gateway, watchdog, FCM/Tor options | Basic UnifiedPush | Notification controls and many bugfixes | System/manifest/permission integration; large scope |
| Folders/chat list | Local folders, 100 pins, per-account launch | Icon/title/counter | Drawer/tabs/FAB, cross-account, folder modes | Data model/persistence and server sync must be confirmed |
| Messages/search | Operator search, jump to first, character count | Type search, PGP, actions | Rich filters, bulk select, translate, menu | Staged UI candidates; RPC/schema and server rules need checks |
| UI customization | Monet, simple options | Custom titles/icons, settings search | Drawer, M3, fonts, icon packs, animations | Potentially wide conflicts with the official Telegram base |
| Media | HQ photo editor, video, emoji packs | External player, auto quality | HDR, recorder/editor, codecs, attachments | Native/JNI, codecs, permissions, resource-intensive |
| Accounts/security | QR login, 8 accounts, hidden accounts | Auto-login control | Passkey/QR, paranoia, biometrics, wallet | QR/accounts relatively separate; paranoia/wallet high risk |
| Bugfixes | Many specific bugfixes | Backport list | Hundreds of bugfixes | Port only with a repro, source patch, and regression tests |

### Low-to-medium-risk candidates for the first evaluation
Not a final recommendation; order after checking the BorneoGram code base:
1. Local UI actions: show ID/copy name, jump-to-first-message, custom title, hide upsells/Stories.
2. Tracking-parameter remover and internal-link confirmation (ensure all entry points are covered).
3. Message search filter or character counter (ensure the available Android Telegram API).
4. Copy image/sticker action or delete one cache item.
5. Folder/tab customization that does not change the sync protocol.

### Complex/high-risk candidates
- Tor and UnifiedPush watchdog/FCM gateway; connection/boot service/manifest changes.
- PGP, wallet/raw private keys, paranoia mode, hidden account/passcode bypass, anti-delete history.
- Local translation/transcription models or external services; dependency sets and privacy implications.
- Media JNI/codec patches, HDR, editors, and send-format changes.
- Cross-account chat/forward and local folder sync, because they touch the model, storage, and network behavior.
- Large bugfixes that change MTProto, databases, caches, or lifecycle.

## 6. Recommended porting workflow
1. Pick one feature and define acceptance criteria, default preference, account scope, and offline/server behavior.
2. Find the correct upstream implementation (commit/file); do not rely only on the README description.
3. Compare APIs/classes/versions between the source fork and BorneoGram; identify dependencies, resources, translations, manifest, JNI, schema, preference migration, and licenses.
4. Create an isolated, reversible patch; do not copy the entire upstream change.
5. Add unit/manual QA steps, including dual-account, offline, theme/locale, minimum supported Android, and official-feature regression cases.
6. Verify build/tests and ensure the diff covers only the chosen feature.

## 7. Local sources reviewed
- `Mercurygram/README.md` — Features list and Privacy & anti-tracking.
- `Mercurygram/MercurygramFolders.md`, `Mercurygram/Notifications.md`, `Mercurygram/MercurygramVault.md` are available as supporting documentation; not all implementation details were audited.
- `Momogram/README.md` — New Features General/Chat/Customization/Mini-app-Webview.
- `inugram/FEATURES.md` — non-exhaustive feature and bugfix list; `inugram/README.md`.
- The `BorneoGram` directory was not modified. This analysis has not compared source code between forks per file/commit, and it does not claim that every feature was built or tested.

## 8. Patch backlog (description per candidate)

The “Status” column states only the patch-file stage, not a build result: `patched-in-patch-tg` = the file has been copied to `patch-tg/patches/`, `manifest` = listed in [`waves/`](../../waves/) but the file has not been copied, `proposed` = candidate, `on hold` = needs adaptation.

### 8.1 Wave A — lifecycle stability (source: Inugram)

Four patches remain in Wave A and have been copied to [`patches/inugram/`](../../patches/inugram/), ordered in [`waves/wave-a.txt`](../../waves/wave-a.txt), tested `4/4 stacked, 0 conflict, 0 external refs`. Five others — `chat-attach-alert-adapter-leak`, `chat-avatar-leak`, `launch-activity-leaks`, `photo-viewer-leaks`, `reaction-overlay-fragment-leak` — are **superseded** by [`mg-memory-leaks.patch`](../../patches/mercurygram/mg-memory-leaks.patch) (Mercurygram [`832ce3da7`](https://github.com/Mercurygram/Mercurygram/commit/832ce3da7)) in Wave M, because that commit contains the same fixes more broadly.

| Patch | File | Size | What it changes | Risk | Status |
|---|---|---|---|---|---|
| `chat-hint-runnable-leak` | `ChatActivity.java` | 22 lines | Three hint callbacks kept as stable `Runnable`s, cancelled when the fragment is destroyed | Low; test destroy → reopen chat | build-ready |
| `chat-attach-alert-adapter-leak` | `ChatAttachAlert.java` | 3 lines | `mentionContainer.getAdapter().onDestroy()` on teardown | Low; ensure the adapter is not used after destroy | superseded by `mg-memory-leaks` (Wave M) |
| `chat-avatar-leak` | `ChatAvatarContainer.java` | 19 lines | Detach notification observer, `parentFragment`, and emoji/verification drawable | Medium; access after `onDestroy` | superseded by `mg-memory-leaks` (Wave M) |
| `article-sheet-observers-leak` | `ArticleViewer.java` | 9 lines | Unregister five NotificationCenter observers and destroy `activityVisibilityController` | Medium; close → reopen sheet | build-ready |
| `story-viewer-leaks` | `PeerStoriesView.java` | 4 lines | `mentionContainer.getAdapter().onDestroy()` when the viewer is detached | Low | build-ready |
| `launch-activity-leaks` | `LaunchActivity.java` | 4 lines | `Bulletin.removeDelegate(frameLayout)` on destroy | Low | superseded by `mg-memory-leaks` (Wave M) |
| `photo-viewer-leaks` | `PhotoViewer.java`, `BlurredBackgroundDrawableViewFactory.java` | 26 lines | `unsubscribe(view)` on the position watcher and blur factory | Medium; viewer reused | superseded by `mg-memory-leaks` (Wave M) |
| `reaction-overlay-fragment-leak` | `ChatActivity.java`, `ReactionsEffectOverlay.java` | 24 lines | Active-overlay list + `dismissByFragment(this)` when the chat is destroyed | Medium; short-lived overlay | superseded by `mg-memory-leaks` (Wave M) |
| `chat-reply-line-leak` | `ReplyMessageLine.java` | 2 lines | `sticker.detach()` on the reply line | Low | build-ready |

This replacement also removes one risk: `reaction-overlay-fragment-leak` added a static `activeOverlays` list, whereas the Mercurygram version uses `dismissByFragment()` called from `BaseFragment` and clears statics in `surfaceDestroyed` without an extra list. `mg-memory-leaks` is not a toggle and has no BorneoGram switch; its effect is visible only through a heap profile on a device.

### 8.2 Wave C — small features (source: Inugram), waiting on the preference helper

| Feature | Patch | Size | Dependency | Note |
|---|---|---|---|---|
| Show seconds in timestamps | `show-seconds` | 3 lines | `InuConfig.SHOW_SECONDS` | Needs the T5 preference helper; default off |
| Disable number rounding | `disable-rounding` | 4 lines | `InuConfig.DISABLE_ROUNDING` | Changes the display of large numbers; default off |
| Default-checked “delete for everyone” | `default-delete-for-both` | 9 lines | `InuConfig.DELETE_FOR_BOTH_*` | Changes the delete default; must be off by default |

### 8.3 Wave B candidates — bugfixes without preferences

The full dashboard is in [`tools/inventory.json`](../../tools/inventory.json) (234 clean patches). Final selection happens in T4 with these criteria: ≤25 lines, one file, visible impact, no Inugram-specific symbols, and no MTProto/database/native changes.

### 8.4 Feasibility note

`feature/id-in-profile.patch` **fails** `apply --check` on BorneoGram even though it was previously considered a candidate; the `ProfileActivity.java` context has changed. The patch needs rewriting, not copying.

## 9. Next feature recommendations (after Wave A)

Basis: [`tools/inventory.json`](../../tools/inventory.json) (475 patches, 376 apply, 234 clean) and local composition tests. Status here is a proposal, not completed work.

### 9.1 Decisions already made

**UnifiedPush is not taken.** BorneoGram notifications keep using the official Telegram client path (FCM/GMS as upstream). Therefore all notification transport work was removed from the backlog:

- Mercurygram: UnifiedPush, distributors, WebPush gateway, push watchdog, `TMessagesProj_PluginTor`.
- Momogram: UnifiedPush and distributor providers.
- Inugram: `hooks/notifications-controller.patch`, `debloat/notification-bubbles.patch`, `bugfix/notification-channel-id.patch`, `misc/debug-notifications.patch`.

Other Inugram notification patches that are pure display bugfixes (e.g. `bugfix/suggest-photo-notification.patch`, which passes the check and has no donor symbols) may still be considered separately, because they do not change the push delivery path.

### 9.2 Tier A — result: 9 of 12 ported

The first nine patches are already Wave BM `29`–`37` (see §11). The other three cannot be used as-is on 13.4.0:

| Patch | Reason |
|---|---|
| `no-join-discuss` | Calls `ChatHelper.isEffectivelyInChat`; the `ChatHelper` class does not exist in BorneoGram 13.4.0. |
| `long-tap-mention-name` | Calls `ChatHelper.maybeHandleMentionLongTap`; same class. |
| `double-tap-delay` | Only makes `DOUBLE_TAP_TIMEOUT` changeable; nothing writes it. Needs a numeric setting. |

### 9.2a Tier A — initial list

12 patches, one file each except two, no donor symbols, and **12/12 stack** against BorneoGram: only `feature` patches, no `bugfix` mixed in.

| Feature | Patch | Lines | Effect |
|---|---|---|---|
| Send to a discussion without joining | `no-join-discuss` | 16 | Can reply in a discussion without being a member |
| Copy name from profile | `profile-copy-name` | 9 | Long-press name → clipboard |
| Long-press mention | `long-tap-mention-name` | 10 | Mention menu from a name in a message |
| Select all chats | `select-all-dialogs` | 11 | Select-all action on the chat list |
| Hashtag defaults to this channel | `hashtag-default-tab` | 2 | Default search tab changes |
| Keep search in the peer picker | `keep-search-peer-select` | 4 | Filter is not lost when picking a contact |
| Member count on join requests | `join-request-member-count` | 2 | Group size before approving |
| Reply from the reply list | `long-press-reply-in-replies` | 6 | Long-press to reply |
| Double-tap delay | `double-tap-delay` | 6 | Avoids accidental reactions |
| HQ sticker previews | `hq-sticker-previews` | 5 | Better preview quality |
| User deeplink | `user-deeplink` | 17 | Direct navigation from a user link |
| Select failed messages | `select-failed-messages` | 30 | Failed messages can be selected/removed |

Note: `multi-account` (17 lines) **does not** enter this tier despite being small, because it touches `ConnectionsManager.cpp` and `Defines.h` — a native change, not UI.

### 9.3 Tier B — display features that need the preference helper (T5)

All pass `apply --check` but add `InuConfig`/`desu.inugram` references, so T5 must come first. They are small (1–16 core lines); the real cost is preference plumbing and the settings screen.

- `show-seconds` (3), `disable-rounding` (4) — number/time formatting.
- `default-delete-for-both` (9) — checked delete default; must be disabled.
- `hide-keyboard-on-scroll` (7), `max-chat-input-lines` (2), `hide-pinned-panel` (11).
- `confirm-internal-links` (3), `all-recent-stickers` (3), `hide-stories` (5), `hide-trending-stickers` (4), `hide-ai-features` (9).
- `download-stickers` (13), `send-mp4-as-video` (13), `seekable-gifs` (19).

### 9.4 Tier C — multi-file changes, defer until two waves are stable

- `message-menu` (201 lines, 7 files) — a message menu that can be reordered/customized.
- `forwarded-time` (31/5), `remember-all-replies` (56/4), `minimize-attach-panel` (49/3).
- `hide-bubble-tails` (53/3), `forward-options` (11/2), `custom-formatting-ui` (27/4).
- `double-tap-action` (31/2) — extends double-tap actions.

### 9.5 Not recommended for adoption

- **Momogram cosmetic folder features** — `icon-only folder tab`, folder icons in the chat list, `select all` inside a folder, a custom “All chats” name. All depend on Neko infrastructure (`NekoConfig`, `FolderIconHelper`, `filter_*.png` assets in five densities) that does not exist in BorneoGram; porting them means importing Neko's tab system, not copying 3–80-line patches. Decided not to take them.
- `feature/plugins.patch` and the `src/native` ecosystem (QuickJS/JNI/LSPlant) — the largest risk surface.
- `wallet-private-key`, `paranoia`/hidden accounts, PGP — security and data risk.
- `non-island-ui` (1320 lines, 60 files), `monet-theme`, `bottom-tabs` — broad redesigns that clash with upstream UI.
- Media/camera/HDR pipeline changes and other native patches.
- `cross-account-chats`, database/schema changes.

### 9.6 Candidates from Mercurygram/Momogram (manual port, not apply)

Both bases are older (13.3.1 and 13.2.2), so patches cannot be copied directly. Worth pursuing once Inugram is stable:

- **Mercurygram:** tracking-parameter cleaner, local folders without server limits, jump to the first message, search operators (`from:`, `before:`, `type:`), emoji-pack import from ZIP/APK, show ID in profile, an account limit above 4 (native-based, needs review), QR login from an existing session.
- **Momogram:** local chat names (not synced), search messages by type, block chats from search results, spoiler for all media in a selected chat, copy images/stickers from the menu, search in the settings screen.

Practical priority: take the tracking cleaner and the profile-ID report first because they have direct impact and do not touch notification transport.

## 10. Mercurygram — what was taken

### 10.1 Stated limits
Notifications keep using the official client path (upstream FCM/GMS). Therefore, from Mercurygram, **none** of the following was taken:

- UnifiedPush with its distributor, `WebPushDecryptor`, gateway ([`48ba25847`](https://github.com/Mercurygram/Mercurygram/commit/48ba25847)), and push settings.
- [`8eef21a27`](https://github.com/Mercurygram/Mercurygram/commit/8eef21a27) push watchdog, [`a462ad279`](https://github.com/Mercurygram/Mercurygram/commit/a462ad279) notification-permission prompt, [`d62fc935f`](https://github.com/Mercurygram/Mercurygram/commit/d62fc935f) foreground push service on Oreo+.
- `TMessagesProj_PluginTor` and the Tor toggle.
- [`14bf5b2a0`](https://github.com/Mercurygram/Mercurygram/commit/14bf5b2a0) encrypted vault for private notes (crypto + new storage).
- [`78d7d57e8`](https://github.com/Mercurygram/Mercurygram/commit/78d7d57e8) IPv6 proxy fixes (native `ConnectionSocket.cpp`, connection path).

### 10.2 Portability test results

**Updated 4 December 2026.** Mercurygram has been rebased to Telegram 13.4.3, so local HEAD [`556510a84`](https://github.com/Mercurygram/Mercurygram/commit/556510a84) sits on top of [`ac44f6f26`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f26) — one release behind BorneoGram, now at 13.4.4 ([`7606ec2c4`](https://github.com/notfitra/BorneoGram/commit/7606ec2c4)) — but the patch contents still apply. The large context shift is gone: the old measurement of “107 commits over 13.3.1, 17 pass `apply --check`” no longer applies and was deliberately removed. Of the 18 source patch commits, the contents are identical after the rebase except [`82762aacd`](https://github.com/Mercurygram/Mercurygram/commit/82762aacd): two hunks `AND uid` → `AND +uid` were dropped because 13.4.x already includes them — patch 19 never loaded that hunk anyway.

The limiter now is not portability but feature selection and the availability of BorneoGram preference helpers.

### 10.3 Ready-to-use candidates (11 patches, tested 11/11 stack)

Files are in [`patches/mercurygram/`](../../patches/mercurygram/), manifest [`waves/wave-m.txt`](../../waves/wave-m.txt). Ten original patches remain; `mg-memory-leaks` (see 8.1) enters as the eleventh.

| Patch | Commit | Lines | What you get |
|---|---|---|---|
| `mg-profile-id` | [`618f4f497`](https://github.com/Mercurygram/Mercurygram/commit/618f4f497) | 40 | ID lines in the profile; tap to copy a dialog ID |
| `mg-profile-photos-all` | [`1817d4a9e`](https://github.com/Mercurygram/Mercurygram/commit/1817d4a9e) | 36 | Load all profile photos, not just the first 80 |
| `mg-secret-delete-for-everyone` | [`931c06a7f`](https://github.com/Mercurygram/Mercurygram/commit/931c06a7f) | 33 | Delete-for-everyone in secret chats actually reaches the counterpart |
| `mg-admin-menu-item` | [`79bf04f17`](https://github.com/Mercurygram/Mercurygram/commit/79bf04f17) | 15 | “Administrators” menu in group/channel info |
| `mg-inline-code-copy` | [`d4b19e0cb`](https://github.com/Mercurygram/Mercurygram/commit/d4b19e0cb) | 11 | Inline `code` is always tappable to copy |
| `mg-dice-cache-fix` | [`5de7feced`](https://github.com/Mercurygram/Mercurygram/commit/5de7feced) | 9 | Dice-sticker cache: `WHERE emoji` + cross-thread reads |
| `mg-hide-stories-non-contacts` | [`a97eca680`](https://github.com/Mercurygram/Mercurygram/commit/a97eca680) | 5 | Stories from non-contacts/non-members can be hidden |
| `mg-all-recent-stickers` | [`4ae755578`](https://github.com/Mercurygram/Mercurygram/commit/4ae755578) | 4 | All used stickers appear in the picker, not the last 20 |
| `mg-geo-intent-share` | [`9843c49d7`](https://github.com/Mercurygram/Mercurygram/commit/9843c49d7) | 59 | Sharing a location via a `geo:` intent arrives as a venue/location |
| `mg-proguard-theme-colors` | [`173ca8d46`](https://github.com/Mercurygram/Mercurygram/commit/173ca8d46) | 3 | ProGuard rules so theme colors do not break in release builds |

Selection notes:

- `mg-profile-id` **replaces** Inugram's `feature/id-in-profile.patch`, which fails to apply. It is self-contained (the `mgDialogIdForProfile()` method is declared in that patch itself).
- `mg-all-recent-stickers` overlaps Inugram's `feature/all-recent-stickers` (needs `InuConfig`). Pick one; the Mercurygram version is cheaper but has no toggle.
- `mg-dice-cache-fix` is a bugfix + cross-thread access fix, not a feature; it is still worth taking because it is small and localized.
- `mg-proguard-theme-colors` touches build configuration, not application code — check for conflicts with BorneoGram's R8 rules.

### 10.4 Needs a manual port (not apply)

Sizes below are the number of files the original commit touched; more files means more cost.

| Feature | Commit | Files | Note |
|---|---|---|---|
| Tracking-parameter cleaner | [`be0bb65e7`](https://github.com/Mercurygram/Mercurygram/commit/be0bb65e7) | 19 | Core logic is 324 lines in `MgUrlCleaner`; audit every open/copy/paste/share point |
| Telegram link confirmation | [`1454a4424`](https://github.com/Mercurygram/Mercurygram/commit/1454a4424) | 15 | Needs a preference + dialog; an Inugram equivalent exists but differs in version |
| Keep drafts on device | [`ee31ae35a`](https://github.com/Mercurygram/Mercurygram/commit/ee31ae35a) | 14 | The Inugram [`debloat/cloud-drafts`](https://github.com/teidesu/inugram/blob/main/patches/debloat/cloud-drafts.patch) equivalent (2 lines, needs a pref) is cheaper |
| Open links in a browser, not Instant View | [`14bb29ec2`](https://github.com/Mercurygram/Mercurygram/commit/14bb29ec2) | 14 | Needs a preference and respect for the explicit Instant View button |
| Hide Premium promotions | [`8cc7236d1`](https://github.com/Mercurygram/Mercurygram/commit/8cc7236d1) | 16 | Many UI points; prone to upstream conflicts |
| Character counter | [`276ca0acb`](https://github.com/Mercurygram/Mercurygram/commit/276ca0acb) | 15 | Small in UI, large in plumbing |
| Jump to the first message | [`f966ab757`](https://github.com/Mercurygram/Mercurygram/commit/f966ab757) | 12 | Inugram's `jump-to-beginning` (9 lines) applies cleanly, so it is cheaper |
| Copy chat name | [`0e376dc97`](https://github.com/Mercurygram/Mercurygram/commit/0e376dc97) | 2 | Inugram `profile-copy-name` already applies cleanly; use that |
| Mercurygram folders + Saved Messages sync | [`0dcde971e`](https://github.com/Mercurygram/Mercurygram/commit/0dcde971e), [`a05befc8f`](https://github.com/Mercurygram/Mercurygram/commit/a05befc8f) | 19 + 16 | Large feature: local folder model, pins, JSON sync |
| Pin more chats | [`246923687`](https://github.com/Mercurygram/Mercurygram/commit/246923687) | 7 | Depends on MG folders |
| QR login | [`b0a2bc4bb`](https://github.com/Mercurygram/Mercurygram/commit/b0a2bc4bb) | 14 | Auth path; needs login regression tests |
| Reorder accounts | [`189fc5596`](https://github.com/Mercurygram/Mercurygram/commit/189fc5596) | 14 | Touches `UserConfig` and account state |
| System emoji | [`514ae0fe1`](https://github.com/Mercurygram/Mercurygram/commit/514ae0fe1) | 16 | Emoji renderer; needs per-glyph fallback |
| Mention menu in the toolbar | [`3e35dc12a`](https://github.com/Mercurygram/Mercurygram/commit/3e35dc12a) | 14 | Formatting UI |
| Split the “Stickers & GIFs” permission | [`ab14b6c53`](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53) | 18 | Touches chat permissions |
| 8-account limit / premium | [`2bf58edb1`](https://github.com/Mercurygram/Mercurygram/commit/2bf58edb1) | 10 | Partly native (`ConnectionsManager.cpp`, `Defines.h`) |
| Reduce network tracking | [`ade5e7541`](https://github.com/Mercurygram/Mercurygram/commit/ade5e7541) | — | MTProto path; high risk |
| Private translation and Whisper transcription | `—` | — | Large dependency (whisper.cpp/models, external engine) |
| Private map provider | [`b43ebea8d`](https://github.com/Mercurygram/Mercurygram/commit/b43ebea8d) | 15 | Tile provider + settings screen |

### 10.5 Order I suggest

1. Wave A (Inugram, 4 patches) — build first.
2. Wave M (Mercurygram, 11 patches from 10.3) — small, no preferences, 11/11 stack.
3. T5 preference helper, then Inugram Wave B (Tier A features) — 12/12 stack.
4. Then mid-cost manual features: tracking cleaner, link confirmation, local drafts.
5. Defer: MG folders, QR login, system emoji, batch accounts, maps, translation/transcription.

## 11. Manual ports with in-app toggles

Wave BM now contains **62 patches** and **48 toggles** on the **BorneoGram** screen (Settings → BorneoGram). Ten were written from Mercurygram, four use the cheaper Inugram versions, one adapts a Momogram idea, and the rest are infrastructure.

| Patch | Origin | Content | Default |
|---|---|---|---|
| `01-settings-prefs` | new | `BorneoSettings`, eight `BooleanSetting`s | — |
| `02-settings-screen` | new | BorneoGram screen + Settings row (id 40) | — |
| `03-hide-premium-promo` | [MG 8cc7236d1](https://github.com/Mercurygram/Mercurygram/commit/8cc7236d1) | Hide Premium/Business/Gift rows | on |
| `04-char-counter` | [MG 276ca0acb](https://github.com/Mercurygram/Mercurygram/commit/276ca0acb) | Character counter in the message field | on |
| `05-keep-drafts-local` | [Inugram `debloat/cloud-drafts`](https://github.com/teidesu/inugram/blob/main/patches/debloat/cloud-drafts.patch) | Drafts are not uploaded to the server | off |
| `06-open-links-in-browser` | [MG 14bb29ec2](https://github.com/Mercurygram/Mercurygram/commit/14bb29ec2) | Links open in a browser, not Instant View | off |
| `07-secret-chat-accessibility` | [MG c04c0cc1a](https://github.com/Mercurygram/Mercurygram/commit/c04c0cc1a) | Secret chats are readable by accessibility services | off |
| `08-new-chats-as-secret` | [MG 4b6d6c5f6](https://github.com/Mercurygram/Mercurygram/commit/4b6d6c5f6) | The write button starts a secret chat | off |
| `09-confirm-internal-links` | [Inugram `feature/confirm-internal-links`](https://github.com/teidesu/inugram/blob/main/patches/feature/confirm-internal-links.patch) | Confirm `t.me`/`tg://` links | off |
| `10-hide-translate-bar` | [MG f5716f321](https://github.com/Mercurygram/Mercurygram/commit/f5716f321) | The translate bar is not shown | off |
| `11-hide-stories` | [Inugram `debloat/hide-stories`](https://github.com/teidesu/inugram/blob/main/patches/debloat/hide-stories.patch) | The stories bar and story ring disappear | off |
| `12-disable-motion-photos` | [Inugram `debloat/motion-photos`](https://github.com/teidesu/inugram/blob/main/patches/debloat/motion-photos.patch) | Live photos are treated as still images | off |
| `13-disable-global-search` | [MG ef763496e](https://github.com/Mercurygram/Mercurygram/commit/ef763496e) | Search is local only, no server lookup | off |
| `14-disable-proximity-sensor` | [MG 5ac8a6f85](https://github.com/Mercurygram/Mercurygram/commit/5ac8a6f85) | The proximity sensor is not registered for raise-to-ear | off |
| `15-strip-tracking` | [MG be0bb65e7](https://github.com/Mercurygram/Mercurygram/commit/be0bb65e7) | Tracking parameters are dropped on copy, paste, open, and share | off |
| `16-disable-ai-features` | [MG cc89756b0](https://github.com/Mercurygram/Mercurygram/commit/cc89756b0) | The AI editor button is hidden; AI summaries are not requested | off |
| `17-hide-iv-ai-summary` | [Momogram d79a61003](https://github.com/im030/Momogram/commit/d79a61003) | The “Cocoon AI Summary” block in Instant View is dropped | off |
| `18-split-sticker-permissions` | [MG ab14b6c53](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53) | Sticker permission split: stickers, GIFs, games, inline bots | off |
| `19-large-account-performance` | [MG a22e41fe9](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9) | Storage/queue fixes for accounts with hundreds of chats | no toggle |
| `20-group-thousands` | [Momogram 0217a8a68](https://github.com/im030/Momogram/commit/0217a8a68) | Full numbers with thousands separators, not K/M | off |
| `21-hide-chatlist-fab` | [Momogram d8de1e078](https://github.com/im030/Momogram/commit/d8de1e078) | The chat-list write button is hidden | off |
| `22-hide-message-side-buttons` | [Momogram 582c27783](https://github.com/im030/Momogram/commit/582c27783) | Media side buttons are hidden | off |
| `23-share-without-caption` | [Momogram 53caa997e](https://github.com/im030/Momogram/commit/53caa997e) | “Send without caption” entry in the share sheet | off |
| `24-ban-from-join-requests` | [Momogram 7cf482b80](https://github.com/im030/Momogram/commit/7cf482b80) | Ban button on the join-request list | off |
| `25-unlock-eight-accounts` | Inugram `multi-account`, [MG 2bf58edb1](https://github.com/Mercurygram/Mercurygram/commit/2bf58edb1) | 8-account limit and the Premium gate are bypassed | off |
| `26-per-account-settings` | new | Every switch is stored per account | — |
| `27-per-chat-spoiler` | Momogram [`f1618f48d`](https://github.com/im030/Momogram/commit/f1618f48d) | Chat menu action: media in this chat is always a spoiler | per chat |
| `28-more-settings` | new | Nine `Chats` switches | — |
| `29-copy-profile-name` | Inugram `feature/profile-copy-name` | Long-press the profile name → copy | on |
| `30-select-all-chats` | Inugram `feature/select-all-dialogs` | “Select all” in the chat-list menu | on |
| `31-hashtag-channel-tab` | Inugram `feature/hashtag-default-tab` | Hashtag search goes straight to the channel tab | off |
| `32-keep-peer-search` | Inugram `feature/keep-search-peer-select` | The filter survives picking a contact | on |
| `33-join-request-member-count` | Inugram `feature/join-request-member-count` | Member count on the join-request sheet | on |
| `34-reply-long-press` | Inugram `feature/long-press-reply-in-replies` | Long-press in the reply list → reply | on |
| `35-hq-sticker-previews` | Inugram `feature/hq-sticker-previews` | Full-quality sticker previews | on |
| `36-user-deeplink` | Inugram `feature/user-deeplink` | `tg:user` opens the profile | on |
| `37-select-failed-messages` | Inugram `feature/select-failed-messages` | Failed messages can be selected, saved, deleted | on |
| `38-more-settings` | new | Five additional switches | — |
| `39-save-to-downloads` | Momogram [`a8f2f64b0`](https://github.com/im030/Momogram/commit/a8f2f64b0) | Media is saved to Downloads | off |
| `40-loop-folder-swipe` | Momogram [`00c9c4652`](https://github.com/im030/Momogram/commit/00c9c4652) | Folder swiping loops at the end | off |
| `41-switch-account-menu` | Momogram [`5f8da0a37`](https://github.com/im030/Momogram/commit/5f8da0a37) | Other accounts appear in the chat-list menu | off |
| `42-hide-bottom-tabs` | Momogram [`9a537bd2b`](https://github.com/im030/Momogram/commit/9a537bd2b) | Bottom tabs are hidden | off |
| `43-no-join-discuss` | Inugram `feature/no-join-discuss` + `BorneoChatHelper` | Send to a discussion without joining | off |
| `44-settings-clicks` | fix | Wires up taps for switches 23–36 | — |
| `45-block-widgets` | Momogram [`4accddf7f`](https://github.com/im030/Momogram/commit/4accddf7f) | Widget messages appear as blocked | off |
| `46-delete-after-send-store` | Momogram [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) | Chat-list storage for delete-after-send | per chat |
| `47-delete-after-send-wiring` | Momogram [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) | Messages are deleted after the server accepts them | per chat |
| `48-delete-after-send-menu` | Momogram [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) | Chat menu action | per chat |
| `49-system-font` | MG [`77a5b5b37`](https://github.com/Mercurygram/Mercurygram/commit/77a5b5b37) | Device system font | off |
| `50-no-link-previews` | MG [`c007ceff1`](https://github.com/Mercurygram/Mercurygram/commit/c007ceff1) | Never request a link preview | off |
| `51-chat-default-permissions` | MG [`ab14b6c53`](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53) (part of `ChatUsersActivity`) | Group default permissions split four ways | follows `18` |
| `52-long-tap-mention` | Inugram `feature/long-tap-mention-name` | Long-press a mention opens a small editor | off |
| `53-show-seconds` | Inugram `feature/show-seconds` | Seconds in timestamps | off |
| `54-hide-sticker-time` | Momogram `HideTimeForSticker` | The time on stickers is hidden | off |
| `55-hide-news-tab` | new (official 13.4 feature) | The News tab is hidden | off |
| `56-force-news-tab` | new | The News tab is forced on without server support | off |
| `57-hide-phone-number` | Momogram `HidePhone` | The phone-number row disappears from the profile | off |
| `58-hide-profile-rating` | Momogram `HideProfileRating` | The star rating on the profile is hidden | off |
| `59-no-profile-blur` | Momogram `EnableAvatarBlur` | The background blur behind the profile photo is off | off |
| `60-hide-account-phone` | Momogram `HidePhone` (part of Settings) | The account number in the Settings header also disappears | follows `57` |
| `61-per-account-theme` | new (TGX idea) | Theme stored per account, applied at start and when switching accounts | off |
| `62-per-account-wallpaper` | new (TGX idea `wallpaper_<accountId>`) | Wallpaper stored per account, reloaded when switching accounts | follows `61` |

Two BorneoGram flagship features are on by default; everything that changes privacy or link behavior is opt-in so a fresh install stays like upstream until the user opens that screen.

### 11.1 Important semantics

- **Local drafts:** goes through `messages.saveDraft`; drafts stop syncing across devices. Encrypted chats were already excluded upstream.
- **Link confirmation:** `shouldShowUrlInAlert` returns true for internal URLs, and `showOpenUrlAlert` no longer shortcuts internal URLs while the switch is active.
- **Open in browser:** three chat entry points send `tryTelegraph=false`; the explicit Instant View button on a preview still works.
- **New secret chat:** only `openWriteContacts` is changed; old chats and other paths are unaffected.
- **Screen reader:** the `currentEncryptedChat != null` gate is replaced by the `hideMessagesFromAccessibility()` helper, plus an `onResume` hook so changes apply when the chat is in the back stack. While active, all accessibility services — not only the screen reader — can read decrypted text.
- **Translate bar:** the per-chat Hide still wins; the bar returns while the chat is being translated so “Show original” is reachable. Local only; nothing is sent to the server.

### 11.2 Verification

- `apply --check` for ten patches in sequence: passes.
- Wave BM: `64/64 stacked, 0 conflict, 0 external refs`; thirty of the patches can only be checked in sequence (they fail `apply --check` on a clean tree and stack only on top of earlier patches).
- All three waves (4 + 11 + 64 = 79 patches): `79/79 stacked, 0 conflict` on 13.5.0; 13.4.4 is `77/77`, and patch `12` is now 13.4.4-specific because `isDocument()` uses `getDocumentFast()` there.
- Applied content was checked in scratch: drafts 1, open-links 4, accessibility 4 + helper, translate 2 + controller method, secret compose 1, internal links 2 files, stories 3, motion photos 4, global search 1, proximity 1, URL cleaner 5 points + a 323-line class, AI button 3 + summary branch 3, Instant View summary 1, 15 checkbox lines, 15 settings.
- **Compilation has not been run**; there is no JDK/Gradle/SDK. Device tests are still needed for two-device draft sync, TalkBack on secret chats, and translate-bar behavior.

### 11.3 Scope: per account

Patch `26` moves switch storage from `mainconfig` to per-account preferences (`userconfing` for account 0, `userconfigN` for other accounts) through the `BorneoSetting` class:

- `get()` and `toggle()` use `UserConfig.selectedAccount`, so the BorneoGram screen edits the active account.
- Background controllers pass their own account: `MediaDataController` (drafts), `TranslateController` (summaries, including `messageObject.currentAccount` on static methods), and `SendMessagesHelper` (sticker permissions).
- There is no migration of old values: new installs start from each account's defaults.

### 11.4 Not ported yet and why

- **All Chats tab** ([MG f6060dba9](https://github.com/Mercurygram/Mercurygram/commit/f6060dba9)) — tried then stopped: 13.4.0 lacks `FilterTabsView.showAllChatsTab` and `selectTabWithStableId`, and the folder-less branch resets `viewPages[0].selectedType` to `filterTabsView.getDefaultTabId()`, which assumes a default tab exists. Hiding it would require changing folder paging, tab ids, and that fallback together, then verifying on a device.
- **Initial folder when opening the app** ([MG 9d284c46f](https://github.com/Mercurygram/Mercurygram/commit/9d284c46f)) — also built in the pre-13.4 tab bar; needs a stable-id lookup, folder-id storage, and a launch hook.
- **System font** ([MG 77a5b5b37](https://github.com/Mercurygram/Mercurygram/commit/77a5b5b37)) — needs `MgSystemFont` and asset-path-to-system-typeface mapping.
- **Disable link previews** ([MG c007ceff1](https://github.com/Mercurygram/Mercurygram/commit/c007ceff1)) — six files on the send path.
- **Default permission screen** — `ChatUsersActivity` still uses the combined “Stickers & GIFs” toggle; only a separate per-user permission editor exists. Splitting the default screen is the next increment.
- **System emoji** ([MG 514ae0fe1](https://github.com/Mercurygram/Mercurygram/commit/514ae0fe1)) — 222 lines in the emoji pipeline, separate from the toggle.

## 12. Momogram — review results

The Momogram base is **13.2.2** with its own fork structure (`moe.hx030.momogram`, `MomoConfig`). Of 246 `feat:` commits in that repo, **only 2 pass `apply --check`** against BorneoGram: [`762d12171`](https://github.com/im030/Momogram/commit/762d12171) (hide the summary side button, 2 lines) and [`7cf482b80`](https://github.com/im030/Momogram/commit/7cf482b80) (ban button on the join-request list, 67 lines).

So Momogram is an **idea** donor, not a patch donor. What was taken and rewritten:

| Feature | Commit | Core files | Status |
|---|---|---|---|
| Hide the “Cocoon AI Summary” block in Instant View | [`d79a61003`](https://github.com/im030/Momogram/commit/d79a61003) | 1 | done, patch 17 |
| Full numbers with thousands separators | [`0217a8a68`](https://github.com/im030/Momogram/commit/0217a8a68) | 1 | done, patch 20 |
| Hide the chat-list write button | [`d8de1e078`](https://github.com/im030/Momogram/commit/d8de1e078) | 1 | done, patch 21 |
| Hide the media side buttons | [`582c27783`](https://github.com/im030/Momogram/commit/582c27783) | 1 | done, patch 22 |

Already taken: [`53caa997e`](https://github.com/im030/Momogram/commit/53caa997e) (patch 23), [`7cf482b80`](https://github.com/im030/Momogram/commit/7cf482b80) (patch 24), and [`f1618f48d`](https://github.com/im030/Momogram/commit/f1618f48d) (patch 27).

Next candidates, ordered by cost (core file `org/telegram`):

- **1 file** — [`53caa997e`](https://github.com/im030/Momogram/commit/53caa997e) drop the caption from the share alert (25 lines); [`880cdd022`](https://github.com/im030/Momogram/commit/880cdd022) hide the AI editor button (already covered by patch 16).
- **2 files** — [`00c9c4652`](https://github.com/im030/Momogram/commit/00c9c4652) loop folder swipe (13); [`5f8da0a37`](https://github.com/im030/Momogram/commit/5f8da0a37) move accounts from the chat-list menu (51); [`9a537bd2b`](https://github.com/im030/Momogram/commit/9a537bd2b) hide bottom tabs + menu (72); [`7cf482b80`](https://github.com/im030/Momogram/commit/7cf482b80) ban button on join requests (67, **clean apply**); [`a8f2f64b0`](https://github.com/im030/Momogram/commit/a8f2f64b0) always save to Downloads (74).
- **3+ files** — [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) delete after send (78); [`ce772e7b2`](https://github.com/im030/Momogram/commit/ce772e7b2) auto-ban from a join message (213); [`4accddf7f`](https://github.com/im030/Momogram/commit/4accddf7f) block widget messages (71); [`ecbf2814a`](https://github.com/im030/Momogram/commit/ecbf2814a) copy file refs (188).

Not worth porting: [`38dd53010`](https://github.com/im030/Momogram/commit/38dd53010) secret-chat backup, [`c1d41501b`](https://github.com/im030/Momogram/commit/c1d41501b) pre-send translation (313 lines, 16 strings), [`b4ca2327f`](https://github.com/im030/Momogram/commit/b4ca2327f) custom forum style, [`908f692a2`](https://github.com/im030/Momogram/commit/908f692a2) inline-permission limits (already covered by patch 18).

Note: all candidates above need rewriting against 13.4.0 like patches 17 and 20–22; none can be copied. [`7cf482b80`](https://github.com/im030/Momogram/commit/7cf482b80) happens to pass `apply --check`, but it must still be read before use because of the `ChatUsersActivity` 13.2.2 → 13.4.0 differences.
