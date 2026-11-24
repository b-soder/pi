# Fork-owned code coverage

## Scope and reproducible run

The measured revision range is `upstream/main...HEAD` (base `faac585884ae2c013a6b1400f3e9e77f10b34bac`; head `127a4053a`, before this coverage follow-up). The range contains 52 changed paths under `packages/*/src`: 49 TypeScript files reported per file below, plus two JSON theme data files and one embedded Lua asset. All 49 changed TypeScript files are included, including files with zero executable statements. Deleted/renamed files are not included. Other repo changes are outside this source-coverage cohort.

One reproducible coverage command, using the repository's supported test runner and writing artifacts outside the worktree:

```sh
node scripts/coverage-px-pi.mjs --base upstream/main --output /tmp/pi-coverage-fork-final
```

Required local setup, when artifacts are absent: install from the existing offline cache with `npm ci --offline --ignore-scripts`; make the already-generated `packages/ai/src/providers/data` available locally (the run here used a temporary symlink to the main checkout's existing generated data); run `npm run build:offline`; then run `cargo build --locked --offline` from `packages/env/daemon`. No credentials or provider API calls are used. The output directory contains the full sanitized suite log, per-workspace coverage reports, raw V8 profiles, and `report.json`. For this run, baseline artifacts are under `/tmp/pi-coverage-fork-baseline-clean` and final artifacts under `/tmp/pi-coverage-fork-final`.

The denominator for whole-file line coverage is Istanbul executable statement-start lines; branch and function denominators are Istanbul's branch arms and function records. `Fork-added lines` counts executable statement-start lines on added diff lines only. It is the hunk-level line check; whole-file percentages are shown separately because the same file can contain substantial upstream code. Coverage by line/branch/function for a file with no executable statements is `n/a`.

## Aggregate results

The test-only changes in this follow-up add two reducer behavior tests. Whole-file coverage over all changed TypeScript files varies slightly between full runs because process-level V8 coverage is nondeterministic for some upstream startup paths; the cohort and denominators are identical.

| Cohort metric | Baseline | Final |
| --- | ---: | ---: |
| Whole-file lines | 10,247/14,780 (69.33%) | 10,242/14,780 (69.30%) |
| Whole-file branches | 7,275/10,882 (66.85%) | 7,274/10,882 (66.84%) |
| Whole-file functions | 1,817/2,793 (65.06%) | 1,816/2,793 (65.02%) |
| Fork-added executable lines | 1,381/1,756 (78.64%) | 1,378/1,756 (78.47%) |

The requested >=90% line / >=80% branch bar is **not met** for the measured full fork-owned set. The aggregate hunk-level executable-line rate is below target, and several substantial additions (notably `interactive-mode.ts`, `settings-selector.ts`, and TUI components) remain under-covered. No files were dropped to improve the denominator. Whole-file aggregates are lower than hunk-level coverage because they also include unchanged upstream statements; per-file details make that distinction visible. Added-hunk branch coverage is not currently calculated by the report, so the aggregate branch figure must not be interpreted as fork-hunk-only coverage.

The two new tests exercise tracker streaming replacement, whitespace handling, tool-only entries, closure reporting, and closed-group updates. The reducer's whole-file branch coverage increased from 23/28 to 26/28; its 41 executable statements are all covered. Four source mutations were applied one at a time and reverted; each caused an asserting test failure (details below).

## Per-file coverage

Each coverage cell is `covered/total (percent)`. The last column is fork-added executable lines covered/total.

| Fork-owned TypeScript file | Baseline lines | Final lines | Baseline branches | Final branches | Baseline functions | Final functions | Fork-added lines |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `packages/chord/src/node/plugins/plugins.ts` | 122/124 (98.38%) | 122/124 (98.38%) | 60/68 (88.23%) | 60/68 (88.23%) | 44/46 (95.65%) | 44/46 (95.65%) | 1/1 |
| `packages/chord/src/node/plugins/reconcile.ts` | 137/139 (98.56%) | 137/139 (98.56%) | 86/96 (89.58%) | 86/96 (89.58%) | 20/20 (100%) | 20/20 (100%) | 137/139 |
| `packages/chord/src/node/plugins/watcher.ts` | 272/278 (97.84%) | 272/278 (97.84%) | 199/219 (90.86%) | 199/219 (90.86%) | 75/79 (94.93%) | 75/79 (94.93%) | 33/33 |
| `packages/coding-agent/src/cli/session-picker.ts` | 7/27 (25.92%) | 7/27 (25.92%) | 4/8 (50%) | 4/8 (50%) | 6/16 (37.5%) | 6/16 (37.5%) | 7/7 |
| `packages/coding-agent/src/cli/setup.ts` | 11/11 (100%) | 11/11 (100%) | 8/8 (100%) | 8/8 (100%) | 2/4 (50%) | 2/4 (50%) | 7/7 |
| `packages/coding-agent/src/core/agent-session.ts` | 1432/1552 (92.26%) | 1432/1552 (92.26%) | 915/1081 (84.64%) | 915/1081 (84.64%) | 299/332 (90.06%) | 299/332 (90.06%) | 7/7 |
| `packages/coding-agent/src/core/extensions/types.ts` | 1/10 (10%) | 1/10 (10%) | 0/0 (n/a) | 0/0 (n/a) | 1/10 (10%) | 1/10 (10%) | 0/0 |
| `packages/coding-agent/src/core/keybindings.ts` | 47/50 (94%) | 47/50 (94%) | 44/59 (74.57%) | 44/59 (74.57%) | 12/13 (92.3%) | 12/13 (92.3%) | 1/1 |
| `packages/coding-agent/src/core/session-manager.ts` | 675/720 (93.75%) | 675/720 (93.75%) | 383/466 (82.18%) | 383/466 (82.18%) | 122/129 (94.57%) | 122/129 (94.57%) | 9/9 |
| `packages/coding-agent/src/core/settings-defaults.ts` | 1/1 (100%) | 1/1 (100%) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 |
| `packages/coding-agent/src/core/settings-manager.ts` | 416/573 (72.6%) | 416/573 (72.6%) | 288/399 (72.18%) | 288/399 (72.18%) | 137/187 (73.26%) | 137/187 (73.26%) | 4/4 |
| `packages/coding-agent/src/core/settings-schema.ts` | 20/20 (100%) | 20/20 (100%) | 1/1 (100%) | 1/1 (100%) | 4/4 (100%) | 4/4 (100%) | 0/0 |
| `packages/coding-agent/src/core/slash-commands.ts` | 1/1 (100%) | 1/1 (100%) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 |
| `packages/coding-agent/src/core/tools/bash.ts` | 161/168 (95.83%) | 161/168 (95.83%) | 108/121 (89.25%) | 108/121 (89.25%) | 20/23 (86.95%) | 20/23 (86.95%) | 6/6 |
| `packages/coding-agent/src/core/tools/renderers/bash.ts` | 42/44 (95.45%) | 42/44 (95.45%) | 31/40 (77.5%) | 31/40 (77.5%) | 7/8 (87.5%) | 7/8 (87.5%) | 3/3 |
| `packages/coding-agent/src/main.ts` | 77/446 (17.26%) | 77/446 (17.26%) | 49/384 (12.76%) | 49/384 (12.76%) | 5/58 (8.62%) | 5/58 (8.62%) | 0/1 |
| `packages/coding-agent/src/modes/interactive/border-color.ts` | 18/18 (100%) | 18/18 (100%) | 23/23 (100%) | 23/23 (100%) | 7/7 (100%) | 7/7 (100%) | 18/18 |
| `packages/coding-agent/src/modes/interactive/chat-viewport.ts` | 171/180 (95%) | 171/180 (95%) | 151/178 (84.83%) | 151/178 (84.83%) | 38/42 (90.47%) | 38/42 (90.47%) | 169/178 |
| `packages/coding-agent/src/modes/interactive/components/assistant-message.ts` | 103/117 (88.03%) | 103/117 (88.03%) | 57/74 (77.02%) | 57/74 (77.02%) | 15/17 (88.23%) | 15/17 (88.23%) | 9/9 |
| `packages/coding-agent/src/modes/interactive/components/conversation-log.ts` | 79/102 (77.45%) | 79/102 (77.45%) | 48/80 (60%) | 48/80 (60%) | 15/22 (68.18%) | 15/22 (68.18%) | 79/102 |
| `packages/coding-agent/src/modes/interactive/components/custom-editor.ts` | 56/75 (74.66%) | 56/75 (74.66%) | 42/72 (58.33%) | 42/72 (58.33%) | 12/12 (100%) | 12/12 (100%) | 18/18 |
| `packages/coding-agent/src/modes/interactive/components/footer.ts` | 101/119 (84.87%) | 101/119 (84.87%) | 91/119 (76.47%) | 91/119 (76.47%) | 5/12 (41.66%) | 5/12 (41.66%) | 1/1 |
| `packages/coding-agent/src/modes/interactive/components/message-timestamp.ts` | 9/9 (100%) | 9/9 (100%) | 4/4 (100%) | 4/4 (100%) | 4/4 (100%) | 4/4 (100%) | 9/9 |
| `packages/coding-agent/src/modes/interactive/components/model-selector.ts` | 179/213 (84.03%) | 179/213 (84.03%) | 97/148 (65.54%) | 97/148 (65.54%) | 20/30 (66.66%) | 20/30 (66.66%) | 3/3 |
| `packages/coding-agent/src/modes/interactive/components/neovim-viewport.ts` | 459/511 (89.82%) | 456/511 (89.23%) | 424/570 (74.38%) | 421/570 (73.85%) | 78/96 (81.25%) | 77/96 (80.2%) | 456/511 |
| `packages/coding-agent/src/modes/interactive/components/session-selector.ts` | 423/542 (78.04%) | 423/542 (78.04%) | 188/303 (62.04%) | 188/303 (62.04%) | 62/83 (74.69%) | 62/83 (74.69%) | 5/6 |
| `packages/coding-agent/src/modes/interactive/components/settings-selector.ts` | 134/264 (50.75%) | 134/264 (50.75%) | 62/159 (38.99%) | 62/159 (38.99%) | 45/68 (66.17%) | 45/68 (66.17%) | 0/5 |
| `packages/coding-agent/src/modes/interactive/components/thinking-group.ts` | 40/46 (86.95%) | 40/46 (86.95%) | 24/31 (77.41%) | 24/31 (77.41%) | 8/10 (80%) | 8/10 (80%) | 40/46 |
| `packages/coding-agent/src/modes/interactive/components/thinking-groups.ts` | 41/41 (100%) | 41/41 (100%) | 23/28 (82.14%) | 26/28 (92.85%) | 7/7 (100%) | 7/7 (100%) | 41/41 |
| `packages/coding-agent/src/modes/interactive/components/visual-truncate.ts` | 28/29 (96.55%) | 28/29 (96.55%) | 23/26 (88.46%) | 23/26 (88.46%) | 5/5 (100%) | 5/5 (100%) | 7/7 |
| `packages/coding-agent/src/modes/interactive/input-session-state.ts` | 23/29 (79.31%) | 23/29 (79.31%) | 28/32 (87.5%) | 28/32 (87.5%) | 5/5 (100%) | 5/5 (100%) | 23/29 |
| `packages/coding-agent/src/modes/interactive/interactive-mode.ts` | 1437/3734 (38.48%) | 1437/3734 (38.48%) | 847/2171 (39.01%) | 847/2171 (39.01%) | 254/772 (32.9%) | 254/772 (32.9%) | 160/366 |
| `packages/coding-agent/src/modes/interactive/theme/system-theme.ts` | 157/167 (94.01%) | 157/167 (94.01%) | 100/116 (86.2%) | 100/116 (86.2%) | 37/38 (97.36%) | 37/38 (97.36%) | 0/0 |
| `packages/coding-agent/src/modes/interactive/theme/theme-tokens.ts` | 9/9 (100%) | 9/9 (100%) | 4/6 (66.66%) | 4/6 (66.66%) | 1/1 (100%) | 1/1 (100%) | 0/0 |
| `packages/coding-agent/src/modes/interactive/tui-renderer.ts` | 30/39 (76.92%) | 30/39 (76.92%) | 12/20 (60%) | 12/20 (60%) | 8/16 (50%) | 8/16 (50%) | 3/5 |
| `packages/coding-agent/src/modes/rpc/rpc-mode.ts` | 125/265 (47.16%) | 125/265 (47.16%) | 46/130 (35.38%) | 46/130 (35.38%) | 26/74 (35.13%) | 26/74 (35.13%) | 0/0 |
| `packages/coding-agent/src/modes/rpc/rpc-types.ts` | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 (n/a) | 0/0 |
| `packages/durable/src/tools/bash.ts` | 25/45 (55.55%) | 25/45 (55.55%) | 15/40 (37.5%) | 15/40 (37.5%) | 6/9 (66.66%) | 6/9 (66.66%) | 0/0 |
| `packages/tui/src/components/box.ts` | 31/68 (45.58%) | 31/68 (45.58%) | 18/36 (50%) | 18/36 (50%) | 4/13 (30.76%) | 4/13 (30.76%) | 0/16 |
| `packages/tui/src/components/editor.ts` | 823/1125 (73.15%) | 823/1125 (73.15%) | 566/814 (69.53%) | 566/814 (69.53%) | 75/107 (70.09%) | 75/107 (70.09%) | 10/16 |
| `packages/tui/src/components/markdown.ts` | 444/547 (81.17%) | 442/547 (80.8%) | 323/411 (78.58%) | 322/411 (78.34%) | 59/65 (90.76%) | 59/65 (90.76%) | 22/29 |
| `packages/tui/src/components/mouse-region.ts` | 2/8 (25%) | 2/8 (25%) | 0/4 (0%) | 0/4 (0%) | 1/6 (16.66%) | 1/6 (16.66%) | 0/2 |
| `packages/tui/src/components/stack.ts` | 27/51 (52.94%) | 27/51 (52.94%) | 62/87 (71.26%) | 62/87 (71.26%) | 10/18 (55.55%) | 10/18 (55.55%) | 0/0 |
| `packages/tui/src/components/text.ts` | 51/74 (68.91%) | 51/74 (68.91%) | 17/32 (53.12%) | 17/32 (53.12%) | 1/8 (12.5%) | 1/8 (12.5%) | 20/23 |
| `packages/tui/src/keys.ts` | 364/429 (84.84%) | 364/429 (84.84%) | 594/661 (89.86%) | 594/661 (89.86%) | 42/46 (91.3%) | 42/46 (91.3%) | 2/2 |
| `packages/tui/src/layout-node.ts` | 3/3 (100%) | 3/3 (100%) | 2/2 (100%) | 2/2 (100%) | 1/1 (100%) | 1/1 (100%) | 0/0 |
| `packages/tui/src/layout.ts` | 157/197 (79.69%) | 157/197 (79.69%) | 121/153 (79.08%) | 121/153 (79.08%) | 23/32 (71.87%) | 23/32 (71.87%) | 1/7 |
| `packages/tui/src/tui-alt-screen.ts` | 813/979 (83.04%) | 813/979 (83.04%) | 726/950 (76.42%) | 726/950 (76.42%) | 92/114 (80.7%) | 92/114 (80.7%) | 57/70 |
| `packages/tui/src/tui.ts` | 463/581 (79.69%) | 463/581 (79.69%) | 361/452 (79.86%) | 361/452 (79.86%) | 97/124 (78.22%) | 97/124 (78.22%) | 10/19 |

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

- Final supported full suite: `node scripts/coverage-px-pi.mjs --base upstream/main --output /tmp/pi-coverage-fork-final` completed with exit 0. It covers the root `./test.sh` suite and package runners.
- Focused reducer tests: 18 passed.
- Coverage helper tests: `node --test scripts/coverage-px-pi.test.mjs`, 5 passed.
- `npm run build:offline` passed using the existing generated model data; `cargo build --locked --offline` passed.
- `npm run check` passed.
- No production source behavior was changed. No production bug was confirmed; the initial pre-build test failures disappeared after correcting the worktree to use offline-installed local dependencies and locally built workspace outputs.

The broad-suite report includes the reducer tests added in this follow-up. Coverage artifacts are local temporary files, not committed.
