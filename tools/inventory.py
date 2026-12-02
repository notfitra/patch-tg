#!/usr/bin/env python3
"""Inventory of donor patches against a read-only target checkout.

Reads a donor patch series, tests each patch with `git apply --check` against
the target repository, and classifies whether the patch adds references to
symbols the target does not have (donor-only config classes, resources, etc.).

Writes a JSON report and prints a summary. Never modifies the target repo.

Usage:
    inventory.py --donor /path/to/inugram --target /home/fitra/BorneoGram \
                 --series series --out inventory.json
"""
import argparse
import json
import os
import re
import subprocess
import sys

# Symbols that exist in Inugram but not in a stock Telegram/BorneoGram tree.
# A patch that adds these textually applies but cannot compile against the target.
EXTERNAL_SYMBOLS = re.compile(
    r"InuConfig|desu\.inugram|R\.string\.Inu|InuUtils|InuHooks|\bInu[A-Z]\w+"
)


def patch_stats(path):
    text = open(path, errors="replace").read()
    added = [l for l in text.splitlines() if l.startswith("+") and not l.startswith("+++")]
    removed = [l for l in text.splitlines() if l.startswith("-") and not l.startswith("---")]
    files = [l[6:].strip() for l in text.splitlines() if l.startswith("+++ b/")]
    external = sorted(set(EXTERNAL_SYMBOLS.findall("\n".join(added))))
    return {
        "add": len(added),
        "remove": len(removed),
        "files": files,
        "external_symbols": external,
        "group": None,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--donor", required=True)
    ap.add_argument("--target", required=True)
    ap.add_argument("--series", default="series")
    ap.add_argument("--out", default="inventory.json")
    args = ap.parse_args()

    series_path = os.path.join(args.donor, args.series)
    entries = [l.strip() for l in open(series_path) if l.strip() and not l.startswith("#")]
    if not entries:
        sys.exit(f"empty series: {series_path}")

    results = []
    for entry in entries:
        path = os.path.join(args.donor, "patches", entry)
        if not os.path.exists(path):
            results.append({"patch": entry, "missing": True})
            continue
        check = subprocess.run(
            ["git", "-C", args.target, "apply", "--check", path],
            capture_output=True, text=True,
        )
        rec = {"patch": entry, "ok": check.returncode == 0,
               "error": check.stderr.strip()[:200]}
        rec.update(patch_stats(path))
        rec["group"] = entry.split("/")[0]
        results.append(rec)

    present = [r for r in results if not r.get("missing")]
    ok = [r for r in present if r["ok"]]
    external = [r for r in ok if r["external_symbols"]]
    clean = [r for r in ok if not r["external_symbols"]]

    summary = {
        "total": len(present),
        "applies": len(ok),
        "fails": len(present) - len(ok),
        "external_symbol_refs": len(external),
        "clean": len(clean),
        "by_group": {},
    }
    for group in sorted({r["group"] for r in present}):
        rows = [r for r in present if r["group"] == group]
        summary["by_group"][group] = {
            "total": len(rows),
            "applies": sum(1 for r in rows if r["ok"]),
        }

    with open(args.out, "w") as f:
        json.dump({"summary": summary, "patches": results}, f, indent=1)

    s = summary
    print(f"{s['total']} total, {s['applies']} apply, {s['fails']} fail, "
          f"{s['external_symbol_refs']} external, {s['clean']} clean")
    for group, v in s["by_group"].items():
        print(f"  {group}: {v['applies']}/{v['total']} apply")
    print(f"report: {args.out}")


if __name__ == "__main__":
    main()
