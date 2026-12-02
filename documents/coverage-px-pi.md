# Isolated fork coverage measurement

The fork-owned code cohort and the baseline/final per-file results are documented in [fork-owned-coverage.md](fork-owned-coverage.md). The measured source set is executable TypeScript under `packages/*/src` changed from `upstream/main`; files with no executable statements remain listed with zero denominators. The report separately records whole-file line, branch, and function coverage and coverage for executable lines added by the fork diff.

## Reproducible command

```sh
node scripts/coverage-px-pi.mjs --base upstream/main --output /tmp/pi-coverage-px-pi
```

This invokes the supported `./test.sh` package suite with coverage instrumentation, preserves its sanitized/offline environment, and places test logs, per-workspace coverage JSON, raw Node V8 profiles, and `report.json` in the requested output directory. Chord, coding-agent, and Durable use Vitest V8 coverage. The TUI `node:test` suite and spawned Node processes are collected through `NODE_V8_COVERAGE`. Empty V8 profile files left by process shutdown are ignored; non-empty invalid profiles still fail report generation.

## Local prerequisites

The coverage runner does not build, install, hydrate catalogs, or contact the network. Prepare the worktree separately using already available artifacts/cache. On this run, `npm ci --offline --ignore-scripts` created local dependencies, generated model data was linked from the main checkout without modification, then `npm run build:offline` and `(cd packages/env/daemon && cargo build --locked --offline)` produced local ignored outputs. A previously built environment daemon and workspace `dist/` output can also be supplied as local non-secret test artifacts. Do not copy credentials, sessions, or user configuration into the isolated test environment.

Raw Node profiles are merged by script URL before source-map remapping. If Node and Vitest executable-line sets match, line hits are merged by source line. Branch hits combine only when statement/function/branch source identities and arm identities match; otherwise the Vitest branch map is retained and both sources are recorded. The aggregate branch metric uses the retained per-file maps, not an exhaustive union of incompatible maps. The report captures its base/head, source/test/config hashes, worktree state, changed paths, exclusions, per-file and package metrics, and the generated model-data manifest.

Run measurement-helper tests without preparing generated outputs:

```sh
node --test scripts/coverage-px-pi.test.mjs
```

## Script behavior notes

`scripts/coverage-px-pi.mjs` has no `--help`; its options are `--base <ref>` (default `v1.5.2`), `--output <absolute dir>` (must be empty unless `--report-only`) and `--report-only` (rebuild `report.json` from an existing output directory without running the suite). Any other argument throws `Unknown argument`. For a current Pi 1.7.0 measurement use `--base fb0fe8235` (upstream v1.7.0); `upstream/main` moves and no longer matches the fork base. The figures in [fork-owned-coverage.md](fork-owned-coverage.md) are a dated snapshot and were not re-run (a run executes the full suite and needs built outputs).
