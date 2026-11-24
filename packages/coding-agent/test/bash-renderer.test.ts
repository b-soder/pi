import { describe, expect, it } from "vitest";
import type { ToolRenderContext } from "../src/core/extensions/types.ts";
import { createShellRenderers, formatShellTimeout } from "../src/core/tools/renderers/bash.ts";
import { initTheme, theme } from "../src/modes/interactive/theme/theme.ts";
import { stripAnsi } from "../src/utils/ansi.ts";

describe("formatShellTimeout", () => {
	it("formats timeout values supplied in seconds", () => {
		expect(formatShellTimeout(120)).toBe("2m");
		expect(formatShellTimeout(30)).toBe("30s");
	});

	it("omits falsey timeouts and renders minute and second suffixes", () => {
		initTheme("dark");
		const renderer = createShellRenderers("$ ");
		const renderCall = (timeout?: number) => {
			const args = timeout === undefined ? { command: "echo hello" } : { command: "echo hello", timeout };
			const context: ToolRenderContext<Record<string, never>, typeof args> = {
				args,
				toolCallId: "call",
				invalidate() {},
				lastComponent: undefined,
				state: {},
				cwd: process.cwd(),
				executionStarted: false,
				argsComplete: false,
				isPartial: false,
				expanded: false,
				showImages: false,
				isError: false,
				durationMs: undefined,
				outputPad: 0,
				keyText: () => "",
				keyHint: () => "",
			};
			const renderCall = renderer.renderCall;
			if (!renderCall) throw new Error("Shell renderer did not provide renderCall");
			const component = renderCall(args, theme, context);
			return stripAnsi(component.render(80).join(""));
		};

		expect(renderCall(0)).not.toContain("timeout");
		expect(renderCall(60)).toContain("timeout 1m");
		expect(renderCall(30)).toContain("timeout 30s");
	});
});
