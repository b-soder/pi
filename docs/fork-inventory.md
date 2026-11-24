# Pi fork inventory

This inventory summarizes user-visible changes from the upstream Pi base. The current line is based on upstream v1.6.0 (`127a4053a`, recorded as the upstream 1.6.0 merge); the repository also has local annotated release tags `forge-v0.1.0` and `forge-v0.2.0`. These are fork release labels, not upstream Pi versions. The current PX checkout's `compatibility.json` records `piVersion: 1.6.0` and `piTag: forge-v0.1.0`; its `piCommits` map records earlier candidate pins. PX consumes the fork as a paired host: it pins the exact Pi commit/tag and uses its package output/extension APIs, with compatibility checked by PX's validation scripts. The v0.2.0 tag is present locally but is not yet the `piTag` recorded in the inspected PX ledger.

## User-facing changes

| Fork change | User documentation |
| --- | --- |
| Consecutive thinking sections are grouped in interactive transcripts; open/closed group behavior, click expansion, and the persisted visibility toggle are fork-specific. | [Interactive usage](../packages/coding-agent/docs/usage.md#follow-pis-work), [keybindings](../packages/coding-agent/docs/keybindings.md#models-and-thinking), [settings](../packages/coding-agent/docs/settings.md#model-and-thinking) |
| Four-panel fullscreen mode adds separate tools, conversation, input, and status areas, plus viewport scrolling, selection, and copy. | [The Pi fork](devenv-fork.md#interactive-host-and-input), [settings](../packages/coding-agent/docs/settings.md) |
| Embedded Neovim input is optional, four-panel-only, and controlled through `/input`; Neovim-specific submit/quit/clear commands are documented with it. | [The Pi fork](devenv-fork.md#interactive-host-and-input) |
| Fork-specific input bindings, visible-output clearing, timestamp dividers, and routing of PX/subagent/Intrapi notices affect interactive presentation. | [The Pi fork](devenv-fork.md#interactive-host-and-input), [keybindings](../packages/coding-agent/docs/keybindings.md) |
| Extensions can add right-aligned divider status and slash-command argument hints. These are presentation metadata, not command validation. | [The Pi fork](devenv-fork.md#session-model-and-extension-presentation), [Extensions](../packages/coding-agent/docs/extensions.md) |
| Model selectors prefer model names; resume filtering and session/model border colors have fork-specific behavior. | [The Pi fork](devenv-fork.md#session-model-and-extension-presentation), [Settings](../packages/coding-agent/docs/settings.md) |
| Coding-agent Bash timeout validation requires a finite positive duration up to 24 hours; Durable Bash/PowerShell descriptions clarify that timeout is optional and in seconds. These are tool behavior/documentation changes, not new tools. | [The Pi fork](devenv-fork.md#shell-chord-dependencies-and-tests), [Durable tools](../packages/durable/README.md#tools) |
| TUI updates add selection-continuation forwarding through containers, `Box`, and `MouseRegion`; stack-entry `onLayout` callbacks; inset-aware `renderLayoutFrame()`; and configurable hardware cursor styles. These are component APIs, not additional Pi commands. | [TUI reference](../packages/coding-agent/docs/tui.md), [TUI package](../packages/tui/README.md) |

## Release notes for forge-v0.2.0

The Pi fork adds grouped thinking to the interactive transcript. Consecutive thinking sections remain together until visible conversation content closes the group; tool-log-only entries do not close it. Open groups show the latest section and summarize earlier sections, while closed groups collapse to a clickable summary. `app.thinking.toggle` (`Ctrl+T` by default) toggles transcript-wide visibility and saves `hideThinkingBlock`. See [interactive usage](../packages/coding-agent/docs/usage.md#follow-pis-work), [keybindings](../packages/coding-agent/docs/keybindings.md#models-and-thinking), and [settings](../packages/coding-agent/docs/settings.md#model-and-thinking).

## Scope and history

The fork-owned source set and its coverage are recorded in [fork-owned coverage](fork-owned-coverage.md). User-facing changes are described above; code-only fixes, test/fixture portability work, upstream merges, and internal Chord/Durable implementation must not be presented as standalone product features. Chord and Durable existed upstream; this branch includes selected fixes and adaptations, not wholesale additions. The commit subjects in `git log upstream/main..HEAD --oneline` include grouped-thinking implementation and tests, TUI component behavior coverage, and the coverage-reporting follow-up, alongside older fork UI, shell, extension, and Chord work. Commit history includes merges and maintenance commits, so it is not itself a one-to-one feature list.

PX compatibility is maintained separately in PX's `compatibility.json`; update its exact commit/tag and package compatibility through the PX release workflow rather than inferring a pin from this inventory. See [the fork operations guide](devenv-fork.md#px-compatibility-pin) for the recorded compatibility-ledger workflow.
