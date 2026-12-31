# Large-account performance backport (Wave BM #19)

Part of Wave BM, with no toggle. One patch, derived from [Mercurygram `a22e41fe9cf5c06948f48f6eb18590df104e0f49`](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9cf5c06948f48f6eb18590df104e0f49) ("fix upstream slowdowns on large accounts") after the Mercurygram clone was refreshed; the commit was rewritten upstream and its SHA changed from [`fc6f8d4ee6a745e450ed7fff88a2f41a9157f4cf`](https://github.com/Mercurygram/Mercurygram/commit/fc6f8d4ee6a745e450ed7fff88a2f41a9157f4cf). The current patch content is in patch-tg [`941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7`](https://github.com/notfitra/patch-tg/commit/941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7) ("patch-tg: re-pin donors to 13.5.0 heads and adapt affected patches"); it was introduced in [`a7595169b35137e643e9faa9b5d8333f717d2cf7`](https://github.com/notfitra/patch-tg/commit/a7595169b35137e643e9faa9b5d8333f717d2cf7) and rebased onto 13.4.1 in [`b24adc9efa6705b76a6fde62078a43f14a036bad`](https://github.com/notfitra/patch-tg/commit/b24adc9efa6705b76a6fde62078a43f14a036bad).

## Commits

| What | Commit |
|---|---|
| This patch (current content) | [`941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7`](https://github.com/notfitra/patch-tg/commit/941f3c7fb59f7a6ab33b0b3cc3954477da6ac4b7) |
| Patch 19 introduced | [`a7595169b35137e643e9faa9b5d8333f717d2cf7`](https://github.com/notfitra/patch-tg/commit/a7595169b35137e643e9faa9b5d8333f717d2cf7) |
| Rebase onto 13.4.1 (7382) | [`b24adc9efa6705b76a6fde62078a43f14a036bad`](https://github.com/notfitra/patch-tg/commit/b24adc9efa6705b76a6fde62078a43f14a036bad) |
| Donor commit (current) | [`a22e41fe9cf5c06948f48f6eb18590df104e0f49`](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9cf5c06948f48f6eb18590df104e0f49) |
| Donor commit before rewrite | [`fc6f8d4ee6a745e450ed7fff88a2f41a9157f4cf`](https://github.com/Mercurygram/Mercurygram/commit/fc6f8d4ee6a745e450ed7fff88a2f41a9157f4cf) |

## Why it is separate

It is a performance and storage fix, not a user-facing switch. It changes:

- `MessagesStorage` — deletion transactions, `reply_to_message_id` query plan (`+uid` term), badge recount source, mark-all-as-read batching.
- `MessagesController` — community admin lookup, dialog insert rules, delete-dialog filtering.
- `FileLoaderPriorityQueue` / `FileLoadOperation` — a stalled high-priority download no longer blocks low-priority ones for more than 10 s.
- `DialogsActivity` — mark-all-as-read sends requests only for unread chats and topics.
- Two new helper classes.

## What differs from the Mercurygram commit

- Package and class names: `it.belloworld.mercurygram.MgDownloadStall` → `org.telegram.messenger.borneo.BorneoDownloadStall`, same for `MgUnreadCounterChats`, so the patch adds no `it.belloworld` tree to BorneoGram.
- [`README.md`](README.md) hunk dropped (it describes Mercurygram's own docs).
- Kotlin instrumented test `MgDownloadStallTest.kt` dropped: BorneoGram's `TMessagesProj_AppTests` layout was not verified for it.
- A private field keeps its original name `mgStall`; cosmetic only.

## Verification

- Applies cleanly to BorneoGram 13.5.0 ([`6121048fa20114a8a44534ffad0758a5587be63d`](https://github.com/notfitra/BorneoGram/commit/6121048fa20114a8a44534ffad0758a5587be63d)) on its own: `git apply --check` passes; it is one of the 34 patches that apply standalone.
- Stacks as patch 19 of Wave BM: `19/19` with `01`–`19` in order, `16/16` with Waves A (4) and M (11) applied before it, and `79/79` for the full Wave BM+A+M stack — all measured in scratch copies with `tools/check_batch.py`. The tool's `depend on earlier patches` count also includes patches that add new files; `19` itself applies standalone.
- **Compilation not verified**, no device testing, no performance measurement. The SQL plan change and the mark-all-as-read behaviour need a build plus a real large account to judge.

## Apply

```sh
git -C /path/to/BorneoGram apply patches/borneo/19-large-account-performance.patch
```

Keep it out if you only want toggles. It is patch 19 inside Wave BM, which applies `01`–`64` in order; if you apply it outside the wave, apply it after `11-hide-stories.patch`, whose `DialogsActivity` hunks it shares.
