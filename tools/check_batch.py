#!/usr/bin/env python3
"""Test a batch of donor patches for stacking against a read-only target tree.

Copies every file a batch touches from the target repository into a scratch
directory, applies the patches in the given order there with `git apply`, and
reports conflicts. The target repository is only read, never written.

Two checks per batch:
  1. textual applicability of each patch alone (`git apply --check` on target)
  2. sequential stacking in scratch (`git apply` in the copy)

Usage:
    check_batch.py --target /home/fitra/BorneoGram --donor /home/fitra/inugram \
                   --list waves/wave-a.txt --work /tmp/stacktest
"""
import argparse
import json
import os
import shutil
import subprocess
import sys

EXTERNAL_SYMBOLS = __import__("re").compile(
    r"InuConfig|desu\.inugram|R\.string\.Inu|InuUtils|InuHooks|\bInu[A-Z]\w+"
)


def patch_meta(path):
    text = open(path, errors="replace").read()
    added = "\n".join(l for l in text.splitlines() if l.startswith("+") and not l.startswith("+++"))
    return {
        "files": [l[6:].strip() for l in text.splitlines() if l.startswith("+++ b/")],
        "external": sorted(set(EXTERNAL_SYMBOLS.findall(added))),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--target", required=True)
    ap.add_argument("--patch-dir", default=None,
                    help="directory holding the batch's patch files (default: patches/, then donor)")
    ap.add_argument("--donor", default=None,
                    help="donor checkout; used only for patches not packaged locally")
    ap.add_argument("--list", required=True, help="file with one patch path per line")
    ap.add_argument("--work", default="/tmp/patch-stack-test")
    args = ap.parse_args()

    entries = [l.strip() for l in open(args.list) if l.strip() and not l.startswith("#")]
    if not entries:
        sys.exit(f"empty batch list: {args.list}")

    local_patches = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "patches")
    patches = []
    for entry in entries:
        candidates = []
        if os.path.isdir(args.patch_dir or ""):
            candidates.append(os.path.join(args.patch_dir, entry))
        candidates.append(os.path.join(local_patches, entry))
        if args.donor:
            candidates.append(os.path.join(args.donor, "patches", entry))
        path = next((c for c in candidates if os.path.exists(c)), None)
        if path is None:
            sys.exit(f"missing patch: {entry} (looked in {', '.join(candidates)})")
        patches.append((entry, os.path.abspath(path), patch_meta(path)))

    files = sorted({f for _, _, meta in patches for f in meta["files"]})
    if os.path.isdir(args.work):
        shutil.rmtree(args.work)
    for rel in files:
        src = os.path.join(args.target, rel)
        if not os.path.exists(src):
            # Patch creates this file; staging it is the patch's job.
            continue
        dst = os.path.join(args.work, rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)

    stacked, conflicts, external, dependent = [], [], [], []
    for entry, path, meta in patches:
        # A patch may modify a file an earlier patch creates; then it cannot be
        # checked against the pristine target, only against the scratch stack.
        all_exist = all(os.path.exists(os.path.join(args.target, rel)) for rel in meta["files"])
        if all_exist:
            alone = subprocess.run(["git", "-C", args.target, "apply", "--check", path],
                                   capture_output=True, text=True)
            if alone.returncode != 0:
                # The patch may still be fine on top of the patches already
                # stacked; that is what the caller cares about. Only a patch
                # that also fails there is a real conflict.
                on_stack = subprocess.run(["git", "apply", "--check", path],
                                          cwd=args.work, capture_output=True, text=True)
                if on_stack.returncode != 0:
                    conflicts.append({"patch": entry, "stage": "apply-check",
                                      "detail": alone.stderr.strip()[:200]})
                    continue
                dependent.append(entry)
        else:
            dependent.append(entry)
        app = subprocess.run(["git", "apply", "--whitespace=nowarn", path],
                             cwd=args.work, capture_output=True, text=True)
        if app.returncode != 0:
            conflicts.append({"patch": entry, "stage": "stack",
                              "detail": app.stderr.strip()[:200]})
            continue
        stacked.append(entry)
        if meta["external"]:
            external.append({"patch": entry, "symbols": meta["external"]})

    print(f"{len(stacked)}/{len(patches)} stacked, {len(conflicts)} conflict, "
          f"{len(external)} external refs, {len(dependent)} depend on earlier patches")
    for c in conflicts:
        print(f"  CONFLICT [{c['stage']}] {c['patch']}: {c['detail'].splitlines()[0]}")
    for e in external:
        print(f"  EXTERNAL {e['patch']}: {', '.join(e['symbols'])}")
    print(f"scratch: {args.work}")

    report = {"stacked": stacked, "conflicts": conflicts, "external": external}
    with open(os.path.join(os.path.dirname(os.path.abspath(args.work)) or ".",
                           "batch-report.json"), "w") as f:
        json.dump(report, f, indent=1)

    sys.exit(0 if not conflicts else 2)


if __name__ == "__main__":
    main()
