#!/usr/bin/env node
"use strict";

/*
 * Inventory of donor patches against a read-only target checkout.
 *
 * Reads a donor patch series, tests each patch with `git apply --check` against
 * the target repository, and classifies whether the patch adds references to
 * symbols the target does not have (donor-only config classes, resources, etc.).
 *
 * Writes a JSON report and prints a summary. Never modifies the target repo.
 *
 * Usage:
 *   node tools/inventory.js --donor /path/to/inugram --target /home/fitra/BorneoGram \
 *         --series series --out inventory.json
 */

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

// Symbols that exist in Inugram but not in a stock Telegram/BorneoGram tree.
// A patch that adds these textually applies but cannot compile against the target.
const EXTERNAL_SYMBOLS = /InuConfig|desu\.inugram|R\.string\.Inu|InuUtils|InuHooks|\bInu[A-Z]\w+/g;

const USAGE = `Usage:
  inventory.js --donor <dir> --target <repo> [--series <name>] [--out <file>]

Inventory of donor patches against a read-only target checkout.

Reads a donor patch series, tests each patch with \`git apply --check\` against
the target repository, and classifies whether the patch adds references to
symbols the target does not have (donor-only config classes, resources, etc.).

Writes a JSON report and prints a summary. Never modifies the target repo.

Options:
  --donor <dir>       donor checkout holding patches/ and the series file
  --target <repo>     target checkout (read-only)
  --series <name>     series file inside the donor (default: series)
  --out <file>        JSON report path (default: inventory.json)
`;

// Python str.splitlines(): split on the same set of boundaries, CRLF as one.
function splitLines(text) {
  // Python text mode (newline=None) translates \r\n and a lone \r to \n before
  // splitlines(), so the boundary set is applied to that normalized text.
  const normalized = text.replace(/\r\n?/g, "\n");
  if (normalized === "") return [];
  const lines = normalized.split(/\n|\v|\f|\x1c|\x1d|\x1e|\x85|\u2028|\u2029/);
  // A trailing newline does not produce an extra element, as in Python.
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

function patchMeta(file) {
  const lines = splitLines(fs.readFileSync(file, "utf8"));
  const added = lines.filter((l) => l.startsWith("+") && !l.startsWith("+++"));
  const removed = lines.filter((l) => l.startsWith("-") && !l.startsWith("---"));
  return {
    add: added.length,
    remove: removed.length,
    files: lines.filter((l) => l.startsWith("+++ b/")).map((l) => l.slice(6).trim()),
    external: [...new Set(added.join("\n").match(EXTERNAL_SYMBOLS) ?? [])].sort(),
  };
}

const PROG = path.basename(process.argv[1] || "inventory.js");

// argparse prints the usage wrapped at 80 columns, indenting the remainder by
// the "usage: <prog> " prefix; mirror that so usage errors match byte for byte.
function usageText() {
  const one = `usage: ${PROG} [-h] --donor DONOR --target TARGET [--series SERIES] [--out OUT]`;
  if (one.length <= 80) return one;
  const first = `usage: ${PROG} [-h] --donor DONOR --target TARGET [--series SERIES]`;
  return `${first}\n${" ".repeat(`usage: ${PROG} `.length)}[--out OUT]`;
}

function usageError(message) {
  fs.writeSync(2, `${usageText()}\n${PROG}: error: ${message}\n`);
  process.exit(2);
}

function fail(message, code) {
  fs.writeSync(2, `inventory.js: error: ${message}\n`);
  process.exit(code);
}

function parseArgs(argv) {
  const opts = {
    donor: null,
    target: null,
    series: "series",
    out: "inventory.json",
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
      if (i + 1 >= argv.length) usageError(`argument ${name} expected one argument`);
      return argv[++i];
    };
    switch (name) {
      case "--donor": opts.donor = take(); break;
      case "--target": opts.target = take(); break;
      case "--series": opts.series = take(); break;
      case "--out": opts.out = take(); break;
      default: usageError(`unrecognized arguments: ${arg}`);
    }
  }
  if (!opts.donor) usageError("the following arguments are required: --donor");
  if (!opts.target) usageError("the following arguments are required: --target");
  return opts;
}

// Python: stderr.strip()[:200] — the report keeps the whole message,
// truncated to 200 characters.
function detail(stderr) {
  return (stderr || "").trim().slice(0, 200);
}

function git(args, cwd) {
  return spawnSync("git", args, { cwd, encoding: "utf8" });
}

// Python os.path.join(donor, series): an absolute series replaces the donor.
function seriesPath(donor, series) {
  return path.isAbsolute(series) ? series : path.join(donor, series);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  const seriesPathValue = seriesPath(opts.donor, opts.series);
  let seriesText;
  try {
    seriesText = fs.readFileSync(seriesPathValue, "utf8");
  } catch {
    // Python: FileNotFoundError traceback on stderr, exit 1.
    fail(`series not found: ${seriesPathValue}`, 1);
  }
  const entries = splitLines(seriesText)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  if (!entries.length) {
    // Python: sys.exit(f"empty series: {series_path}") — raw message, exit 1,
    // without a tool prefix (same convention as check_batch.js).
    fs.writeSync(2, `empty series: ${seriesPathValue}\n`);
    process.exit(1);
  }

  const results = [];
  for (const entry of entries) {
    const patchPath = path.join(opts.donor, "patches", entry);
    if (!fs.existsSync(patchPath)) {
      results.push({ patch: entry, missing: true });
      continue;
    }
    const check = git(["-C", opts.target, "apply", "--check", patchPath]);
    const rec = {
      patch: entry,
      ok: check.status === 0,
      error: detail(check.stderr),
    };
    const meta = patchMeta(patchPath);
    rec.add = meta.add;
    rec.remove = meta.remove;
    rec.files = meta.files;
    rec.external_symbols = meta.external;
    rec.group = entry.split("/")[0];
    results.push(rec);
  }

  const present = results.filter((r) => !r.missing);
  const ok = present.filter((r) => r.ok);
  const external = ok.filter((r) => r.external_symbols.length);
  const clean = ok.filter((r) => !r.external_symbols.length);

  const summary = {
    total: present.length,
    applies: ok.length,
    fails: present.length - ok.length,
    external_symbol_refs: external.length,
    clean: clean.length,
    by_group: {},
  };
  for (const group of [...new Set(present.map((r) => r.group))].sort()) {
    const rows = present.filter((r) => r.group === group);
    summary.by_group[group] = {
      total: rows.length,
      applies: rows.filter((r) => r.ok).length,
    };
  }

  const report = { summary, patches: results };
  fs.writeFileSync(opts.out, JSON.stringify(report, null, 1));

  const s = summary;
  console.log(
    `${s.total} total, ${s.applies} apply, ${s.fails} fail, ` +
      `${s.external_symbol_refs} external, ${s.clean} clean`
  );
  for (const [group, v] of Object.entries(s.by_group)) {
    console.log(`  ${group}: ${v.applies}/${v.total} apply`);
  }
  console.log(`report: ${opts.out}`);
}

main();