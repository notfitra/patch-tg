# patch-tg

Patch set and analysis for BorneoGram. Patch files here are prepared for review; nothing is applied to BorneoGram automatically.

- [`feature-client.md`](feature-client.md) — feature catalog, patch backlog, and per-wave notes for Inugram, Mercurygram, and Momogram.
- [`plan.md`](plan.md) — roadmap: goals, measured baseline, tasks T1–T7, acceptance criteria.
- [`walkthrough.md`](walkthrough.md) — append-only record of actions, checks, results, and open items.
- [`patches/inugram/`](patches/inugram/) — Wave A: 9 lifecycle-cleanup patches (stack 9/9).
- [`patches/mercurygram/`](patches/mercurygram/) — Wave M: 10 Mercurygram commits that apply cleanly (stack 10/10).
- [`patches/borneo/`](patches/borneo/) — Wave BM: 48 patches adding the **BorneoGram** settings screen with thirty-seven per-account switches, one performance backport, and two per-chat actions (stack 48/48).
- [`waves/`](waves/) — batch manifests: which patches go together, in what order.
- [`tools/inventory.py`](tools/inventory.py) — donor inventory (`apply --check` + donor-only symbol scan).
- [`tools/check_batch.py`](tools/check_batch.py) — batch conflict test in a scratch copy; target stays read-only.

All 67 patches across the three waves stack together with `0 conflict`.

```sh
cd /path/to/patch-tg
python3 tools/check_batch.py --target /path/to/BorneoGram --list waves/wave-a.txt
python3 tools/check_batch.py --target /path/to/BorneoGram --patch-dir patches/mercurygram --list waves/wave-m.txt
python3 tools/check_batch.py --target /path/to/BorneoGram --patch-dir patches/borneo --list waves/wave-bm.txt
```

Wave BM adds Settings → **BorneoGram** with twenty-two switches: hide Premium promo and character counter (on by default), plus hide translate bar, hide stories, disable motion photos, disable AI text editor, disable AI summaries, keep drafts local, confirm t.me links, open links in browser, disable global search, disable proximity sensor, strip tracking parameters, split sticker permissions, start new chats as secret, secret chats readable by screen readers, full numbers instead of K/M, hide the chat-list button, hide message side buttons, share without caption, ban from join requests, and allow eight accounts (all off by default). Values persist in the app's existing preferences.

Scope: patch preparation only. BorneoGram is kept read-only, and Android build, device tests, and heap profiling are left for the user's machine.

## Repositories

- [BorneoGram](https://github.com/notfitra/BorneoGram) — the base client these patches target (kept read-only here)
- [Mercurygram](https://github.com/Mercurygram/Mercurygram) — Wave M donor
- [Momogram](https://github.com/im030/Momogram) — idea donor for Waves BM 17 and 20–24
- [Inugram](https://github.com/teidesu/inugram) — Wave A donor and patch-set reference
- [patch-tg](https://github.com/notfitra/patch-tg) — this repository