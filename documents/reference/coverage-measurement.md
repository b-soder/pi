---
title: Fork coverage measurement
description: How fork-owned code coverage is measured with scripts/coverage-px-pi.mjs.
owner: pi
tag: forge-v0.2.0
---

# Fork coverage measurement

## Summary

`scripts/coverage-px-pi.mjs` runs the supported `./test.sh` package suite with coverage and reports only executable TypeScript under `packages/*/src` that changed from a base ref. The report records whole-file line, branch and function coverage, and coverage of executable lines added by the fork diff. Files with no executable statements are listed with zero denominators.

## Mechanism

- Chord, coding-agent and Durable use Vitest V8 coverage. The TUI `node:test` suite and spawned Node processes are collected through `NODE_V8_COVERAGE`. Empty V8 profile files are ignored; non-empty invalid profiles fail report generation.
- Raw Node profiles are merged by script URL before source-map remapping. If Node and Vitest executable-line sets match, line hits merge by source line. Branch hits combine only when statement/function/branch identities match; otherwise the Vitest branch map is kept and both sources are recorded.
- Line denominator: Istanbul executable statement-start lines. Branch and function denominators: Istanbul branch arms and function records. "Fork-added lines" counts executable statement-start lines on added diff lines only.
- The output directory holds test logs, per-workspace coverage JSON, raw V8 profiles and `report.json` (base/head, source/test/config hashes, worktree state, changed paths, exclusions, per-file and package metrics, generated model-data manifest).

## Run

```sh
node scripts/coverage-px-pi.mjs --base <upstream-base-ref> --output <absolute empty dir>
```

Options: `--base <ref>` (without it, the script measures against the fork's current upstream base: the newest upstream `vX.Y.Z` release tag merged into `HEAD`, resolved locally with no network; when no such tag is merged it refuses and asks for an explicit `--base`), `--output <absolute dir>` (must be empty unless `--report-only`), `--report-only` (rebuild `report.json` from an existing output directory). Any other argument throws `Unknown argument`; there is no `--help`. Pass `--base` explicitly to measure a historical base (for example Pi 1.7.0: `fb0fe8235`).

The runner's own dependencies (`@babel/parser`, `@bcoe/v8-coverage`, `ast-v8-to-istanbul`, `istanbul-lib-coverage`) are declared root devDependencies, so `npm ci` provides them in a fresh worktree.

The runner does not build, install, hydrate catalogs or use the network. Prepare the worktree first: `npm ci --offline --ignore-scripts`, generated model data made available locally, `npm run build:offline`, and `(cd packages/env/daemon && cargo build --locked --offline)`. Do not copy credentials, sessions or user configuration into the test environment.

Helper tests, with no generated outputs needed:

```sh
node --test scripts/coverage-px-pi.test.mjs
```

## Related

- [Fork operations](../architecture/devenv-fork.md)
