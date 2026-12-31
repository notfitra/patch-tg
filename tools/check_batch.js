#!/usr/bin/env node
"use strict";

/*
 * Test a batch of donor patches for stacking against a read-only target tree.
 *
 * Copies every file a batch touches from the target repository into a scratch
 * directory, applies the patches in the given order there with `git apply`, and
 * reports conflicts. The target repository is only read, never written.
 *
 * Two checks per batch:
 *   1. textual applicability of each patch alone (`git apply --check` on target)
 *   2. sequential stacking in scratch (`git apply` in the copy)
 *
 * Usage:
 *   node tools/check_batch.js --target /home/fitra/BorneoGram \
 *         --list waves/wave-a.txt --work /tmp/stacktest
 */

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

// Symbols that exist in Inugram but not in a stock Telegram/BorneoGram tree.
// A patch that adds these textually applies but cannot compile against the target.
const EXTERNAL_SYMBOLS = /InuConfig|desu\.inugram|R\.string\.Inu|InuUtils|InuHooks|\bInu[A-Z]\w+/g;

const USAGE = `Usage:
  check_batch.js --target <repo> --list <file> [--patch-dir <dir>] [--donor <dir>] [--work <dir>]

Test a batch of donor patches for stacking against a read-only target tree.

Copies every file a batch touches from the target repository into a scratch
directory, applies the patches in the given order there with git apply, and
reports conflicts. The target repository is only read, never written.

Options:
  --target <repo>     target checkout (read-only)
  --patch-dir <dir>   directory holding the batch's patch files (default: patches/, then donor)
  --donor <dir>       donor checkout; used only for patches not packaged locally
  --list <file>       file with one patch path per line
  --work <dir>        scratch directory for the stacked copy (default: /tmp/patch-stack-test)
`;

// Python str.splitlines(): split on the same set of boundaries, CRLF as one.
function splitLines(text) {
  return text.split(/\r\n|[\n\v\f\x1c\x1d\x1e\x85\u2028\u2029]/);
}

function patchMeta(file) {
  const lines = splitLines(fs.readFileSync(file, "utf8"));
  const added = lines.filter((l) => l.startsWith("+") && !l.startsWith("+++"));
  return {
    files: lines.filter((l) => l.startsWith("+++ b/")).map((l) => l.slice(6).trim()),
    external: [...new Set(added.join("\n").match(EXTERNAL_SYMBOLS) ?? [])].sort(),
  };
}

function fail(message, code) {
  fs.writeSync(2, `check_batch.js: error: ${message}\n`);
  process.exit(code);
}

function parseArgs(argv) {
  const opts = {
    target: null,
    patchDir: null,
    donor: null,
    list: null,
    work: "/tmp/patch-stack-test",
  };
  for (let i = 0; i < argv.length; i++) {
    let arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      process.stdout.write(USAGE);
      process.exit(0);
    }
    let name = arg;
    let value = null;
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq !== -1) {
        name = arg.slice(0, eq);
        value = arg.slice(eq + 1);
      }
    }
    const take = () => {
      if (value !== null) return value;
      if (i + 1 >= argv.length) fail(`argument ${name} expected one argument`, 2);
      return argv[++i];
    };
    switch (name) {
      case "--target": opts.target = take(); break;
      case "--patch-dir": opts.patchDir = take(); break;
      case "--donor": opts.donor = take(); break;
      case "--list": opts.list = take(); break;
      case "--work": opts.work = take(); break;
      default:
        fail(`unrecognized arguments: ${arg}`, 2);
    }
  }
  if (!opts.target) fail("the following arguments are required: --target", 2);
  if (!opts.list) fail("the following arguments are required: --list", 2);
  return opts;
}

// First line of captured stderr, as Python prints it (splitlines()[0]).
function firstLine(stderr) {
  const lines = splitLines(stderr);
  return lines.length ? lines[0] : "";
}

// Python: stderr.strip()[:200] — the report keeps the whole message,
// truncated to 200 characters; the printout uses its first line.
function detail(stderr) {
  return stderr.trim().slice(0, 200);
}

function git(args, cwd) {
  return spawnSync("git", args, { cwd, encoding: "utf8" });
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  const entries = splitLines(fs.readFileSync(opts.list, "utf8"))
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  if (!entries.length) {
    // Python: sys.exit(f"empty batch list: {args.list}") — raw message, exit 1.
    fs.writeSync(2, `empty batch list: ${opts.list}\n`);
    process.exit(1);
  }

  const localPatches = path.resolve(__dirname, "..", "patches");
  const patches = [];
  for (const entry of entries) {
    const candidates = [];
    if (opts.patchDir && fs.existsSync(opts.patchDir) && fs.statSync(opts.patchDir).isDirectory()) {
      candidates.push(path.resolve(opts.patchDir, entry));
    }
    candidates.push(path.resolve(localPatches, entry));
    if (opts.donor) candidates.push(path.resolve(opts.donor, "patches", entry));
    const found = candidates.find((c) => fs.existsSync(c));
    if (!found) {
      fs.writeSync(2, `missing patch: ${entry} (looked in ${candidates.join(", ")})\n`);
      process.exit(1);
    }
    patches.push({ entry, path: found, meta: patchMeta(found) });
  }

  const files = [...new Set(patches.flatMap((p) => p.meta.files))].sort();
  if (fs.existsSync(opts.work)) fs.rmSync(opts.work, { recursive: true, force: true });
  fs.mkdirSync(opts.work, { recursive: true });
  for (const rel of files) {
    const src = path.join(opts.target, rel);
    if (!fs.existsSync(src)) {
      // Patch creates this file; staging it is the patch's job.
      continue;
    }
    const dst = path.join(opts.work, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }

  const stacked = [];
  const conflicts = [];
  const external = [];
  const dependent = [];
  for (const { entry, path: patchPath, meta } of patches) {
    // A patch may modify a file an earlier patch creates; then it cannot be
    // checked against the pristine target, only against the scratch stack.
    const allExist = meta.files.every((rel) => fs.existsSync(path.join(opts.target, rel)));
    if (allExist) {
      const alone = git(["-C", opts.target, "apply", "--check", patchPath]);
      if (alone.status !== 0) {
        // The patch may still be fine on top of the patches already
        // stacked; that is what the caller cares about. Only a patch
        // that also fails there is a real conflict.
        const onStack = git(["apply", "--check", patchPath], opts.work);
        if (onStack.status !== 0) {
          conflicts.push({ patch: entry, stage: "apply-check", detail: detail(alone.stderr) });
          continue;
        }
        dependent.push(entry);
      }
    } else {
      dependent.push(entry);
    }
    const app = git(["apply", "--whitespace=nowarn", patchPath], opts.work);
    if (app.status !== 0) {
      conflicts.push({ patch: entry, stage: "stack", detail: detail(app.stderr) });
      continue;
    }
    stacked.push(entry);
    if (meta.external.length) external.push({ patch: entry, symbols: meta.external });
  }

  console.log(
    `${stacked.length}/${patches.length} stacked, ${conflicts.length} conflict, ` +
      `${external.length} external refs, ${dependent.length} depend on earlier patches`
  );
  for (const c of conflicts) {
    console.log(`  CONFLICT [${c.stage}] ${c.patch}: ${firstLine(c.detail)}`);
  }
  for (const e of external) {
    console.log(`  EXTERNAL ${e.patch}: ${e.symbols.join(", ")}`);
  }
  console.log(`scratch: ${opts.work}`);

  const report = { stacked, conflicts, external };
  // Same location as the Python tool: the parent of the scratch directory.
  const reportPath = path.join(path.dirname(path.resolve(opts.work)), "batch-report.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 1));

  // Let stdout flush (it may be a pipe) instead of exiting mid-write.
  process.exitCode = conflicts.length ? 2 : 0;
}

main();