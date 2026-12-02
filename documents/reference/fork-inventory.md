---
title: Pi fork inventory
description: User-visible changes of the fork relative to upstream Pi, with pointers to their documentation.
owner: pi
tag: forge-v0.2.0
---

# Pi fork inventory

This inventory summarizes user-visible changes from the upstream Pi base. Fork release labels (`forge-v0.x.y`) are not upstream Pi versions. PX pins the fork through its own `compatibility.json`; see [the fork operations guide](../architecture/devenv-fork.md#px-compatibility-pin). Code-only fixes, test portability work, upstream merges and internal Chord/Durable changes are not product features; Chord and Durable existed upstream. `git log <upstream-base>..HEAD --oneline` is not a one-to-one feature list.

## User-facing changes

| Fork change | User documentation |
| --- | --- |
| Consecutive thinking sections are grouped in interactive transcripts; open/closed group behavior, click expansion, and the persisted visibility toggle are fork-specific. | [Interactive usage](../../packages/coding-agent/docs/usage.md#follow-pis-work), [keybindings](../../packages/coding-agent/docs/keybindings.md#models-and-thinking), [settings](../../packages/coding-agent/docs/settings.md#model-and-thinking) |
| Four-panel fullscreen mode adds separate tools, conversation, input, and status areas, plus viewport scrolling, selection, and copy. | [The Pi fork](../architecture/devenv-fork.md#interactive-host-and-input), [settings](../../packages/coding-agent/docs/settings.md) |
| Embedded Neovim input is optional, four-panel-only, and controlled through `/input`; Neovim-specific submit/quit/clear commands are documented with it. | [The Pi fork](../architecture/devenv-fork.md#interactive-host-and-input) |
| Fork-specific input bindings, visible-output clearing, timestamp dividers, and routing of PX/subagent/Intrapi notices affect interactive presentation. | [The Pi fork](../architecture/devenv-fork.md#interactive-host-and-input), [keybindings](../../packages/coding-agent/docs/keybindings.md) |
| Extensions can add right-aligned divider status and slash-command argument hints. These are presentation metadata, not command validation. | [The Pi fork](../architecture/devenv-fork.md#session-model-and-extension-presentation), [Extensions](../../packages/coding-agent/docs/extensions.md) |
| Model selectors prefer model names; resume filtering and session/model border colors have fork-specific behavior. | [The Pi fork](../architecture/devenv-fork.md#session-model-and-extension-presentation), [Settings](../../packages/coding-agent/docs/settings.md) |
| Coding-agent Bash timeout validation requires a finite positive duration up to 24 hours; Durable Bash/PowerShell descriptions clarify that timeout is optional and in seconds. These are tool behavior/documentation changes, not new tools. | [The Pi fork](../architecture/devenv-fork.md#shell-chord-dependencies-and-tests), [Durable tools](../../packages/durable/README.md#tools) |
| TUI updates add selection-continuation forwarding through containers, `Box`, and `MouseRegion`; stack-entry `onLayout` callbacks; inset-aware `renderLayoutFrame()`; and configurable hardware cursor styles. These are component APIs, not additional Pi commands. | [TUI reference](../../packages/coding-agent/docs/tui.md), [TUI package](../../packages/tui/README.md) |

Grouped thinking: consecutive thinking sections stay together until visible conversation content closes the group; tool-log-only entries do not close it. `app.thinking.toggle` (`Ctrl+T` by default) toggles transcript-wide visibility and saves `hideThinkingBlock`.
