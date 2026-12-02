# Large-account performance backport (Wave BM #19)

Part of Wave BM, with no toggle. One patch, derived from [Mercurygram a22e41fe9](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9) ("fix upstream slowdowns on large accounts") after the Mercurygram clone was refreshed; the commit was rewritten upstream and its SHA changed from `fc6f8d4ee`.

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

- Applies cleanly to BorneoGram 13.4.0 on its own: `git apply --check` passes.
- Stacks as the last Wave BM patch: **19/19**, and **38/38** with Waves A and M, measured in a scratch copy.
- **Compilation not verified**, no device testing, no performance measurement. The SQL plan change and the mark-all-as-read behaviour need a build plus a real large account to judge.

## Apply

```sh
git -C /path/to/BorneoGram apply patches/borneo/19-large-account-performance.patch
```

Keep it out if you only want toggles; apply it after Wave BM if you want the performance work. Its `DialogsActivity` hunks touch the same file as [`11-hide-stories.patch`](11-hide-stories.patch), so order matters: Wave BM first, then this.