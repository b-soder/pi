import { fauxAssistantMessage } from "@earendil-works/pi-ai";
import { SettingsList } from "@earendil-works/pi-tui";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderLayoutFrame } from "../../tui/src/layout.ts";
import type { Component } from "../../tui/src/tui.ts";
import { VirtualTerminal } from "../../tui/test/virtual-terminal.ts";
import type { AgentSessionEvent } from "../src/core/agent-session.ts";
import type { AgentSessionRuntime } from "../src/core/agent-session-runtime.ts";
import { InteractiveMode } from "../src/modes/interactive/interactive-mode.ts";
import { createHarness } from "./suite/harness.ts";

const viewportStats = vi.hoisted(() => ({
	created: 0,
	disposed: 0,
	layoutCalls: 0,
	naturalHeightCalls: 0,
	commandRowCalls: 0,
	cursorWrites: [] as Array<{ line: number; col: number }>,
	callbacks: undefined as
		| {
				onSubmit: (text: string) => void;
				onQuit: () => void;
				onInterrupt: () => void;
				onDraftChange: (text: string, mode: "i" | "n") => void;
				onModeChange: (mode: "i" | "n") => void;
				onCursorChange: (cursor: { line: number; col: number }) => void;
		  }
		| undefined,
}));

vi.mock("../src/modes/interactive/components/neovim-viewport.ts", () => ({
	NeovimViewport: class {
		focused = false;
		readonly ready = Promise.resolve();
		private text = "";
		private cursor = { line: 0, col: 0 };
		private readonly callbacks: {
			onSubmit: (text: string) => void;
			onQuit: () => void;
			onInterrupt: () => void;
			onDraftChange: (text: string, mode: "i" | "n") => void;
			onModeChange: (mode: "i" | "n") => void;
			onCursorChange: (cursor: { line: number; col: number }) => void;
		};

		constructor(
			_tui: unknown,
			callbacks: {
				onSubmit: (text: string) => void;
				onQuit: () => void;
				onInterrupt: () => void;
				onDraftChange: (text: string, mode: "i" | "n") => void;
				onModeChange: (mode: "i" | "n") => void;
				onCursorChange: (cursor: { line: number; col: number }) => void;
			},
		) {
			this.callbacks = callbacks;
			viewportStats.created++;
			viewportStats.callbacks = callbacks;
			this.callbacks.onDraftChange(this.text, "n");
		}

		render(width: number): string[] {
			return ["nvim".padEnd(width)];
		}

		invalidate(): void {}

		setText(text: string): void {
			this.text = text;
		}

		getText(): string {
			return this.text;
		}

		setViewportSize(_width: number, _height: number): void {
			viewportStats.layoutCalls++;
		}

		getNaturalHeight(_width: number, _maxHeight: number): number {
			viewportStats.naturalHeightCalls++;
			return 2;
		}

		renderCommandRow(_width: number): string {
			viewportStats.commandRowCalls++;
			return " NORMAL ";
		}

		getCursorPosition(): Promise<{ line: number; col: number }> {
			return Promise.resolve(this.cursor);
		}

		setCursorPosition(cursor: { line: number; col: number }): Promise<void> {
			this.cursor = cursor;
			viewportStats.cursorWrites.push(cursor);
			return Promise.resolve();
		}

		restoreState(text: string, _mode: "i" | "n"): Promise<void> {
			this.text = text;
			return Promise.resolve();
		}

		dispose(): void {
			viewportStats.disposed++;
		}
	},
}));

vi.mock("../src/utils/tools-manager.ts", async (importOriginal) => ({
	...(await importOriginal()),
	ensureTool: async () => undefined,
}));
vi.mock("../src/utils/syntax-highlight.ts", async (importOriginal) => ({
	...(await importOriginal()),
	loadAllHighlightLanguages: async () => {},
}));

describe("InteractiveMode four-panel initialization", () => {
	afterEach(() => {
		viewportStats.created = 0;
		viewportStats.disposed = 0;
		viewportStats.layoutCalls = 0;
		viewportStats.naturalHeightCalls = 0;
		viewportStats.commandRowCalls = 0;
		viewportStats.cursorWrites = [];
		viewportStats.callbacks = undefined;
	});

	it("builds and lays out four panels, then switches the active input", async () => {
		const harness = await createHarness({
			settings: { experimentalTuiLayout: "four-panel", quietStartup: true },
		});
		const terminal = new VirtualTerminal(80, 24);
		let beforeSessionInvalidate: (() => void) | undefined;
		let rebindSession: ((session: typeof harness.session) => Promise<void>) | undefined;
		const runtimeHost = {
			session: harness.session,
			services: { agentDir: harness.tempDir },
			setBeforeSessionInvalidate: (callback?: () => void) => {
				beforeSessionInvalidate = callback;
			},
			setRebindSession: (callback?: (session: typeof harness.session) => Promise<void>) => {
				rebindSession = callback;
			},
			takeUnreportedDiagnostics: () => [],
		} as unknown as AgentSessionRuntime;
		const mode = new InteractiveMode(runtimeHost, { terminal, tuiMode: "fullscreen" });
		const testable = mode as unknown as {
			rebindCurrentSession: () => Promise<void>;
			renderInitialMessages: () => void;
			updateAvailableProviderCount: () => Promise<void>;
			defaultEditor: {
				onSubmit?: (text: string) => Promise<void> | void;
				getCursor: () => { line: number; col: number };
			};
			maybeShowThinkingDropNotice: (message: unknown) => void;
			maybeShowCacheMissNotice: (message: unknown) => void;
			showSettingsSelector: () => void;
			handleEvent: (event: AgentSessionEvent) => Promise<void>;
			renderer: { getFocusedComponent: () => unknown };
			fullscreenLayoutRoot: Component;
			conversationLog: { addAssistantMessage: (message: ReturnType<typeof fauxAssistantMessage>) => void };
			addMessageToChat: (message: ReturnType<typeof fauxAssistantMessage>) => void;
			inputPanelMode: "orig" | "nvim" | "both";
			handleCtrlD: () => void;
			stop: () => void;
		};
		testable.rebindCurrentSession = async () => {};
		testable.renderInitialMessages = () => {};
		testable.updateAvailableProviderCount = async () => {};
		testable.handleCtrlD = vi.fn();
		testable.maybeShowThinkingDropNotice = vi.fn();
		testable.maybeShowCacheMissNotice = vi.fn();
		testable.inputPanelMode = "nvim";

		try {
			await mode.init();
			await vi.waitFor(() => expect(testable.renderer.getFocusedComponent()).toBeDefined());
			expect(viewportStats.created).toBe(1);
			expect(viewportStats.callbacks).toBeDefined();
			viewportStats.callbacks?.onSubmit("   ");
			viewportStats.callbacks?.onQuit();
			viewportStats.callbacks?.onInterrupt();
			viewportStats.callbacks?.onModeChange("i");
			viewportStats.callbacks?.onCursorChange({ line: 1, col: 2 });
			expect(testable.handleCtrlD).toHaveBeenCalledOnce();
			beforeSessionInvalidate?.();
			await rebindSession?.(harness.session);
			const renderPanels = () => renderLayoutFrame(testable.fullscreenLayoutRoot, 80, 24, () => {});
			expect(viewportStats.naturalHeightCalls).toBeGreaterThan(0);

			await testable.defaultEditor.onSubmit?.("/input nvim");
			await vi.waitFor(() => expect(testable.renderer.getFocusedComponent()).not.toBeNull());
			renderPanels();
			expect(viewportStats.layoutCalls).toBeGreaterThan(0);
			expect(viewportStats.commandRowCalls).toBeGreaterThan(0);
			const thinking = fauxAssistantMessage("unused");
			thinking.content = [{ type: "thinking", thinking: "initial reasoning" }];
			await testable.handleEvent({ type: "message_start", message: thinking });
			const update = { ...thinking, content: [{ type: "thinking" as const, thinking: "latest reasoning" }] };
			await testable.handleEvent({
				type: "message_update",
				message: update,
				assistantMessageEvent: { type: "thinking_delta", contentIndex: 0, delta: "", partial: update },
			});
			await testable.handleEvent({ type: "message_end", message: update });
			const replay = fauxAssistantMessage("unused");
			replay.content = [
				{ type: "thinking", thinking: "replayed reasoning" },
				{ type: "toolCall", id: "replay-call", name: "example", arguments: {} },
				{ type: "text", text: "replayed answer" },
			];
			testable.conversationLog.addAssistantMessage(replay);
			testable.addMessageToChat(replay);
			testable.showSettingsSelector();
			const settingsList = testable.renderer.getFocusedComponent() as SettingsList;
			expect(settingsList).toBeInstanceOf(SettingsList);
			settingsList.selectItem("experimental-tui-layout");
			settingsList.handleInput("\r");
			expect(harness.settingsManager.getExperimentalTuiLayout()).toBe("standard");
			await testable.defaultEditor.onSubmit?.("/border #FF0000");
			await testable.defaultEditor.onSubmit?.("/border default");
			await testable.defaultEditor.onSubmit?.("/cl");
			await testable.defaultEditor.onSubmit?.("/input orig");
			await testable.defaultEditor.onSubmit?.("/input both");
			renderPanels();
		} finally {
			testable.stop();
			harness.cleanup();
		}

		expect(viewportStats.disposed).toBe(1);
		expect(viewportStats.cursorWrites.length).toBeGreaterThan(0);
	});
});
