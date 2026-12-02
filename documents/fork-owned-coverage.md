# Fork-owned code coverage

> **Snapshot, not current.** The figures below measure the range `upstream/main...HEAD` with head `127a4053a` (Pi 1.6.0 line), not the current Pi 1.7.0 line (code-parent `dab1f9f42`, `main` at the `forge-v0.2.0` tag). They were not re-run for this document. Use them as historical evidence only; a current measurement needs a new run of the command below.

## Scope and reproducible run

The measured revision range is `upstream/main...HEAD` (base `faac585884ae2c013a6b1400f3e9e77f10b34bac`; head `127a4053a`, before this coverage follow-up). The range contains 52 changed paths under `packages/*/src`: 49 TypeScript files reported per file below, plus two JSON theme data files and one embedded Lua asset. All 49 changed TypeScript files are included, including files with zero executable statements. Deleted/renamed files are not included. Other repo changes are outside this source-coverage cohort.

One reproducible coverage command, using the repository's supported test runner and writing artifacts outside the worktree:

```sh
node scripts/coverage-px-pi.mjs --base upstream/main --output /tmp/pi-coverage-fork-final
```

Required local setup, when artifacts are absent: install from the existing offline cache with `npm ci --offline --ignore-scripts`; make the already-generated `packages/ai/src/providers/data` available locally (the run here used a temporary symlink to the main checkout's existing generated data); run `npm run build:offline`; then run `cargo build --locked --offline` from `packages/env/daemon`. No credentials or provider API calls are used. The output directory contains the full sanitized suite log, per-workspace coverage reports, raw V8 profiles, and `report.json`. For this run, baseline artifacts are under `/tmp/pi-coverage-fork-baseline-clean` and final artifacts under `/tmp/pi-coverage-fork-final`.

The denominator for whole-file line coverage is Istanbul executable statement-start lines; branch and function denominators are Istanbul's branch arms and function records. `Fork-added lines` counts executable statement-start lines on added diff lines only. It is the hunk-level line check; whole-file percentages are shown separately because the same file can contain substantial upstream code. Coverage by line/branch/function for a file with no executable statements is `n/a`.

## Aggregate results

The follow-up adds behavior tests across the reducer, interactive mode, TUI components, and input/session flows. Full-suite measurements can vary slightly for whole-file V8 coverage because of nondeterministic process startup paths; the cohort and denominators remain the same.

| Cohort metric | Earlier measurement | Final (2026-11-24) |
| --- | ---: | ---: |
| Whole-file lines | 10,247/14,780 (69.33%) | 10,780/14,780 (72.94%) |
| Whole-file branches | 7,275/10,882 (66.85%) | 7,557/10,882 (69.44%) |
| Whole-file functions | 1,817/2,793 (65.06%) | 1,922/2,793 (68.81%) |
| Fork-added executable lines | 1,381/1,756 (78.64%) | 1,589/1,756 (90.49%) |
| Fork-added executable branches | not measured | 1,308/1,626 (80.44%) |

The requested >=90% fork-added line / >=80% fork-added branch bar is met. These hunk-level branch counts include branch expressions or arms whose source locations begin on added diff lines, as implemented by the coverage report. No files were dropped to improve the denominator. Whole-file aggregates also include unchanged upstream statements and are shown separately below.

Reducer tests exercise tracker streaming replacement, whitespace handling, tool-only entries, closure reporting, and closed-group updates. The reducer's whole-file branch coverage increased from 23/28 to 26/28; its 41 executable statements are all covered. Four source mutations were applied one at a time and reverted; each caused an asserting test failure (details below).

## Per-file coverage

Each whole-file coverage cell is `covered/total (percent)`. The final columns are fork-added executable lines and branches covered/total.

| Fork-owned TypeScript file | Baseline lines | Final lines | Baseline branches | Final branches | Baseline functions | Final functions | Fork-added lines | Fork-added branches |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `packages/chord/src/node/plugins/plugins.ts` | 122/124 (98.38%) | 122/124 (98.39%) | 60/68 (88.23%) | 60/68 (88.24%) | 44/46 (95.65%) | 44/46 (95.65%) | 1/1 | 3/4 |
| `packages/chord/src/node/plugins/reconcile.ts` | 137/139 (98.56%) | 137/139 (98.56%) | 86/96 (89.58%) | 86/96 (89.58%) | 20/20 (100%) | 20/20 (100%) | 137/139 | 86/96 |
| `packages/chord/src/node/plugins/watcher.ts` | 272/278 (97.84%) | 272/278 (97.84%) | 199/219 (90.86%) | 200/219 (91.32%) | 75/79 (94.93%) | 75/79 (94.94%) | 33/33 | 31/35 |
| `packages/coding-agent/src/cli/session-picker.ts` | 7/27 (25.92%) | 7/27 (25.93%) | 4/8 (50%) | 4/8 (50%) | 6/16 (37.5%) | 6/16 (37.50%) | 7/7 | 4/4 |
| `packages/coding-agent/src/cli/setup.ts` | 11/11 (100%) | 11/11 (100%) | 8/8 (100%) | 8/8 (100%) | 2/4 (50%) | 2/4 (50%) | 7/7 | 8/8 |
| `packages/coding-agent/src/core/agent-session.ts` | 1432/1552 (92.26%) | 1435/1552 (92.46%) | 915/1081 (84.64%) | 916/1081 (84.74%) | 299/332 (90.06%) | 302/332 (90.96%) | 7/7 | 2/2 |
| `packages/coding-agent/src/core/extensions/types.ts` | 1/10 (10%) | 1/10 (10%) | 0/0 (n/a) | 0/0 (n/a) | 1/10 (10%) | 1/10 (10%) | 0/0 | 0/0 |
| `packages/coding-agent/src/core/keybindings.ts` | 47/50 (94%) | 47/50 (94%) | 44/59 (74.57%) | 44/59 (74.58%) | 12/13 (92.3%) | 12/13 (92.31%) | 1/1 | 2/2 |
| `packages/coding-agent/src/core/session-manager.ts` | 675/720 (93.75%) | 677/720 (94.03%) | 383/466 (82.18%) | 386/466 (82.83%) | 122/129 (94.57%) | 123/129 (95.35%) | 9/9 | 6/6 |
| `packages/coding-agent/src/core/settings-defaults.ts` | 1/1 (100%) | 1/1 (100%) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 | 0/0 |
| `packages/coding-agent/src/core/settings-manager.ts` | 416/573 (72.6%) | 440/573 (76.79%) | 288/399 (72.18%) | 317/399 (79.45%) | 137/187 (73.26%) | 153/187 (81.82%) | 4/4 | 2/2 |
| `packages/coding-agent/src/core/settings-schema.ts` | 20/20 (100%) | 20/20 (100%) | 1/1 (100%) | 1/1 (100%) | 4/4 (100%) | 4/4 (100%) | 0/0 | 0/0 |
| `packages/coding-agent/src/core/slash-commands.ts` | 1/1 (100%) | 1/1 (100%) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 | 0/0 |
| `packages/coding-agent/src/core/tools/bash.ts` | 161/168 (95.83%) | 161/168 (95.83%) | 108/121 (89.25%) | 108/121 (89.26%) | 20/23 (86.95%) | 20/23 (86.96%) | 6/6 | 2/2 |
| `packages/coding-agent/src/core/tools/renderers/bash.ts` | 42/44 (95.45%) | 42/44 (95.45%) | 31/40 (77.5%) | 32/40 (80%) | 7/8 (87.5%) | 7/8 (87.50%) | 3/3 | 4/4 |
| `packages/coding-agent/src/main.ts` | 77/446 (17.26%) | 77/446 (17.26%) | 49/384 (12.76%) | 49/384 (12.76%) | 5/58 (8.62%) | 5/58 (8.62%) | 0/1 | 0/0 |
| `packages/coding-agent/src/modes/interactive/border-color.ts` | 18/18 (100%) | 18/18 (100%) | 23/23 (100%) | 23/23 (100%) | 7/7 (100%) | 7/7 (100%) | 18/18 | 23/23 |
| `packages/coding-agent/src/modes/interactive/chat-viewport.ts` | 171/180 (95%) | 171/180 (95%) | 151/178 (84.83%) | 154/178 (86.52%) | 38/42 (90.47%) | 38/42 (90.48%) | 169/178 | 146/168 |
| `packages/coding-agent/src/modes/interactive/components/assistant-message.ts` | 103/117 (88.03%) | 103/117 (88.03%) | 57/74 (77.02%) | 57/74 (77.03%) | 15/17 (88.23%) | 15/17 (88.24%) | 9/9 | 8/8 |
| `packages/coding-agent/src/modes/interactive/components/conversation-log.ts` | 79/102 (77.45%) | 90/102 (88.24%) | 48/80 (60%) | 54/80 (67.50%) | 15/22 (68.18%) | 19/22 (86.36%) | 90/102 | 54/80 |
| `packages/coding-agent/src/modes/interactive/components/custom-editor.ts` | 56/75 (74.66%) | 56/75 (74.67%) | 42/72 (58.33%) | 42/72 (58.33%) | 12/12 (100%) | 12/12 (100%) | 18/18 | 12/14 |
| `packages/coding-agent/src/modes/interactive/components/footer.ts` | 101/119 (84.87%) | 103/119 (86.55%) | 91/119 (76.47%) | 94/119 (78.99%) | 5/12 (41.66%) | 8/12 (66.67%) | 1/1 | 3/3 |
| `packages/coding-agent/src/modes/interactive/components/message-timestamp.ts` | 9/9 (100%) | 9/9 (100%) | 4/4 (100%) | 4/4 (100%) | 4/4 (100%) | 4/4 (100%) | 9/9 | 4/4 |
| `packages/coding-agent/src/modes/interactive/components/model-selector.ts` | 179/213 (84.03%) | 179/213 (84.04%) | 97/148 (65.54%) | 97/148 (65.54%) | 20/30 (66.66%) | 20/30 (66.67%) | 3/3 | 4/4 |
| `packages/coding-agent/src/modes/interactive/components/neovim-viewport.ts` | 459/511 (89.82%) | 459/511 (89.82%) | 424/570 (74.38%) | 425/570 (74.56%) | 78/96 (81.25%) | 78/96 (81.25%) | 459/511 | 425/570 |
| `packages/coding-agent/src/modes/interactive/components/session-selector.ts` | 423/542 (78.04%) | 423/542 (78.04%) | 188/303 (62.04%) | 188/303 (62.05%) | 62/83 (74.69%) | 62/83 (74.70%) | 5/6 | 2/2 |
| `packages/coding-agent/src/modes/interactive/components/settings-selector.ts` | 134/264 (50.75%) | 149/264 (56.44%) | 62/159 (38.99%) | 76/159 (47.80%) | 45/68 (66.17%) | 50/68 (73.53%) | 5/5 | 6/6 |
| `packages/coding-agent/src/modes/interactive/components/thinking-group.ts` | 40/46 (86.95%) | 40/46 (86.96%) | 24/31 (77.41%) | 24/31 (77.42%) | 8/10 (80%) | 8/10 (80%) | 40/46 | 24/31 |
| `packages/coding-agent/src/modes/interactive/components/thinking-groups.ts` | 41/41 (100%) | 41/41 (100%) | 23/28 (82.14%) | 26/28 (92.86%) | 7/7 (100%) | 7/7 (100%) | 41/41 | 26/28 |
| `packages/coding-agent/src/modes/interactive/components/visual-truncate.ts` | 28/29 (96.55%) | 28/29 (96.55%) | 23/26 (88.46%) | 23/26 (88.46%) | 5/5 (100%) | 5/5 (100%) | 7/7 | 8/10 |
| `packages/coding-agent/src/modes/interactive/input-session-state.ts` | 23/29 (79.31%) | 23/29 (79.31%) | 28/32 (87.5%) | 28/32 (87.50%) | 5/5 (100%) | 5/5 (100%) | 23/29 | 28/32 |
| `packages/coding-agent/src/modes/interactive/interactive-mode.ts` | 1437/3734 (38.48%) | 1888/3734 (50.56%) | 847/2171 (39.01%) | 1030/2171 (47.44%) | 254/772 (32.9%) | 323/772 (41.84%) | 329/366 | 236/289 |
| `packages/coding-agent/src/modes/interactive/theme/system-theme.ts` | 157/167 (94.01%) | 157/167 (94.01%) | 100/116 (86.2%) | 100/116 (86.21%) | 37/38 (97.36%) | 37/38 (97.37%) | 0/0 | 0/0 |
| `packages/coding-agent/src/modes/interactive/theme/theme-tokens.ts` | 9/9 (100%) | 9/9 (100%) | 4/6 (66.66%) | 4/6 (66.67%) | 1/1 (100%) | 1/1 (100%) | 0/0 | 0/0 |
| `packages/coding-agent/src/modes/interactive/tui-renderer.ts` | 30/39 (76.92%) | 32/39 (82.05%) | 12/20 (60%) | 13/20 (65%) | 8/16 (50%) | 10/16 (62.50%) | 5/5 | 2/2 |
| `packages/coding-agent/src/modes/rpc/rpc-mode.ts` | 125/265 (47.16%) | 125/265 (47.17%) | 46/130 (35.38%) | 46/130 (35.38%) | 26/74 (35.13%) | 26/74 (35.14%) | 0/0 | 0/0 |
| `packages/coding-agent/src/modes/rpc/rpc-types.ts` | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 | 0/0 |
| `packages/durable/src/tools/bash.ts` | 25/45 (55.55%) | 25/45 (55.56%) | 15/40 (37.5%) | 15/40 (37.50%) | 6/9 (66.66%) | 6/9 (66.67%) | 0/0 | 0/0 |
| `packages/tui/src/components/box.ts` | 31/68 (45.58%) | 41/68 (60.29%) | 18/36 (50%) | 30/36 (83.33%) | 4/13 (30.76%) | 4/13 (30.77%) | 10/16 | 12/12 |
| `packages/tui/src/components/editor.ts` | 823/1125 (73.15%) | 824/1125 (73.24%) | 566/814 (69.53%) | 569/814 (69.90%) | 75/107 (70.09%) | 75/107 (70.09%) | 11/16 | 12/18 |
| `packages/tui/src/components/markdown.ts` | 444/547 (81.17%) | 444/547 (81.17%) | 323/411 (78.58%) | 323/411 (78.59%) | 59/65 (90.76%) | 59/65 (90.77%) | 22/29 | 11/14 |
| `packages/tui/src/components/mouse-region.ts` | 2/8 (25%) | 3/8 (37.50%) | 0/4 (0%) | 2/4 (50%) | 1/6 (16.66%) | 2/6 (33.33%) | 0/2 | 1/2 |
| `packages/tui/src/components/stack.ts` | 27/51 (52.94%) | 27/51 (52.94%) | 62/87 (71.26%) | 64/87 (73.56%) | 10/18 (55.55%) | 10/18 (55.56%) | 0/0 | 2/2 |
| `packages/tui/src/components/text.ts` | 51/74 (68.91%) | 52/74 (70.27%) | 17/32 (53.12%) | 21/32 (65.63%) | 1/8 (12.5%) | 1/8 (12.50%) | 21/23 | 9/12 |
| `packages/tui/src/keys.ts` | 364/429 (84.84%) | 364/429 (84.85%) | 594/661 (89.86%) | 595/661 (90.02%) | 42/46 (91.3%) | 42/46 (91.30%) | 2/2 | 4/4 |
| `packages/tui/src/layout-node.ts` | 3/3 (100%) | 3/3 (100%) | 2/2 (100%) | 2/2 (100%) | 1/1 (100%) | 1/1 (100%) | 0/0 | 0/0 |
| `packages/tui/src/layout.ts` | 157/197 (79.69%) | 157/197 (79.70%) | 121/153 (79.08%) | 121/153 (79.08%) | 23/32 (71.87%) | 23/32 (71.88%) | 1/7 | 4/5 |
| `packages/tui/src/tui-alt-screen.ts` | 813/979 (83.04%) | 815/979 (83.25%) | 726/950 (76.42%) | 727/950 (76.53%) | 92/114 (80.7%) | 92/114 (80.70%) | 59/70 | 74/100 |
| `packages/tui/src/tui.ts` | 463/581 (79.69%) | 471/581 (81.07%) | 361/452 (79.86%) | 369/452 (81.64%) | 97/124 (78.22%) | 98/124 (79.03%) | 17/19 | 18/18 |

## Stage 1: prioritized TUI and component gaps

The five requested component gaps were measured after running their focused package tests: TUI Node tests for `box.ts`, `layout.ts`, `editor.ts`, and `tui.ts`, plus the coding-agent Vitest settings-selector test. Added branches are counted when the branch's Istanbul location begins on an added diff line; this is the accounting rule now used for the stage-specific targeted maps.

| Fork-owned file | Before added lines | Stage 1 covered added lines | Stage 1 added branches |
| --- | ---: | ---: | ---: |
| `packages/tui/src/components/box.ts` | 0/16 | 16/16 | 12/12 |
| `packages/tui/src/layout.ts` | 1/7 | 7/7 | 5/5 |
| `packages/coding-agent/src/modes/interactive/components/settings-selector.ts` | 0/5 | 5/5 | 4/4 |
| `packages/tui/src/components/editor.ts` | 10/16 | 16/16 | 18/18 |
| `packages/tui/src/tui.ts` | 10/19 | 19/19 | 18/18 |
| **Stage 1 total** | **21/63** | **63/63 (100%)** | **57/57 (100%)** |

Tests exercise Box and nested Container row mapping/padding, layout inset and cache compatibility plus `onLayout`, both settings callbacks and warning defaults, Editor hidden/visible border clicks and cursor clamping, and all hardware cursor styles including an idempotent style set. The focused run passed 308 TUI tests and 8 coding-agent tests. Stage 1 results cover all added lines and branches in these five testable files.

## Stage 2: interactive and component behavior coverage

The next test-only stage added behavior assertions across interactive-mode input, panel and output-routing flows, component rendering, and TUI event handling. The full-suite final report measures 1,589/1,756 fork-added lines (90.49%) and 1,308/1,626 fork-added branches (80.44%); both ownership thresholds are met. The final per-file table below includes whole-file lines, branches and functions, plus fork-added line and branch counts. The new mouse-region test specifically checks rendering and invalidation forwarding, delegated-event priority, and handler fallback.

## Hunk-level exclusions and non-executable assets

No changed TypeScript file was removed from the whole-file report, including files with trivial or type-only edits. These additions have zero executable added-line denominator according to the AST/Istanbul start-line rule; file sizes below are `added/deleted` lines from `git diff --numstat upstream/main...HEAD`:

- Type-only/no executable additions: `core/extensions/types.ts` 7/0; `core/settings-defaults.ts` 2/0; `core/settings-schema.ts` 13/0; `core/slash-commands.ts` 5/0; `interactive/theme/system-theme.ts` 2/0; `interactive/theme/theme-tokens.ts` 5/0; `modes/rpc/rpc-mode.ts` 1/0; `modes/rpc/rpc-types.ts` 2/0; `durable/src/tools/bash.ts` 6/2; `tui/src/components/stack.ts` 2/0; `tui/src/layout-node.ts` 1/0.
- `packages/coding-agent/src/main.ts` has one added executable line, not covered (0/1). `packages/coding-agent/src/modes/interactive/components/settings-selector.ts` has five added executable lines, none covered (0/5). `packages/tui/src/components/box.ts` adds 16 executable lines, none covered (0/16). These remain in scope and are not exclusions.
- `packages/coding-agent/src/modes/interactive/assets/pi-embedded-nvim.lua` (136 added lines) is excluded from V8 coverage because it is an embedded Neovim Lua runtime, not JavaScript/TypeScript; running its behavior requires Neovim. `packages/coding-agent/src/modes/interactive/theme/dark.json` and `light.json` (one added line each) are theme data, not executable source.

## Mutation sanity

Each mutation below was applied temporarily to `thinking-groups.ts`, then reverted before final validation. The named tests failed under the mutation:

1. Changed tool-log-only entries from ignored to group-producing: 4 reducer tests failed, including tool-log grouping and replay.
2. Prevented an open group from closing on visible content: 7 reducer tests failed, including explicit closure and restarting after closure.
3. Accepted whitespace-only sections: 2 reducer tests failed, including empty-section filtering and blank tracker entries.
4. Appended streaming updates instead of replacing the latest section: the streaming-update test failed.

## Validation and findings

- Final supported full suite: `node scripts/coverage-px-pi.mjs --base upstream/main --output /tmp/pi-coverage-px-pi-final` completed with exit 0; 49 changed TypeScript source files were reported. It covers the root `./test.sh` suite and package runners.
- Focused mouse-component tests: `node --test packages/tui/test/mouse-components.test.ts`, 14 passed.
- `npm run check` passed.
- `git diff --check` passed.
- No production source behavior was changed. No production bug was confirmed.

Coverage artifacts are local temporary files, not committed.
