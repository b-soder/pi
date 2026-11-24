import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test, vi } from "vitest";
import { Editor } from "../../tui/src/components/editor.ts";
import { VIEWPORT_TUI } from "../../tui/src/tui.ts";
import { TuiMainScreen } from "../../tui/src/tui-main-screen.ts";
import { defaultEditorTheme } from "../../tui/test/test-themes.ts";
import { VirtualTerminal } from "../../tui/test/virtual-terminal.ts";
import type { AgentSessionEvent } from "../src/core/agent-session.ts";
import { BORDER_BRIGHTNESS_ENV, BORDER_COLOR_ENV } from "../src/modes/interactive/border-color.ts";
import { NeovimViewport } from "../src/modes/interactive/components/neovim-viewport.ts";
import {
	getInputSessionStatePath,
	readInputSessionState,
	writeInputSessionState,
} from "../src/modes/interactive/input-session-state.ts";
import { InteractiveMode } from "../src/modes/interactive/interactive-mode.ts";
import { initTheme } from "../src/modes/interactive/theme/theme.ts";

const hasNeovim = spawnSync(process.env.NVIM ?? "nvim", ["--version"], { stdio: "ignore" }).status === 0;

type NvimMock = {
	getText: () => string;
	setText: (text: string) => void;
	ready?: Promise<void>;
	getCursorPosition?: () => Promise<{ line: number; col: number }>;
	setCursorPosition?: (cursor: { line: number; col: number }) => Promise<void>;
};
type EditorMock = {
	getText: () => string;
	setText: (text: string) => void;
	setCursor?: (line: number, col: number) => void;
	getCursor?: () => { line: number; col: number };
};

type InputPanelMode = "orig" | "nvim" | "both";
type InputPanelModeThis = {
	inputPanelMode: InputPanelMode;
	nvimViewportContainer?: NvimMock;
	editor: EditorMock;
	ui: { requestRender: () => void; setFocus: (component: unknown) => void };
	scheduleInputSessionStateSave: () => void;
	handleInputStateError: (action: "restore" | "save", error: unknown) => void;
};
type InputCommandThis = {
	inputPanelMode: InputPanelMode;
	toolOutputEnabled: boolean;
	showStatus: (message: string) => void;
	showError: (message: string) => void;
	setInputPanelMode: (mode: InputPanelMode) => void;
};
type TogglePanelThis = {
	toolOutputEnabled: boolean;
	inputPanelMode: InputPanelMode;
	renderer: { hasOverlay: () => boolean; [VIEWPORT_TUI]?: true };
	setInputPanelMode: (mode: InputPanelMode) => void;
};
type InputPersistenceThis = {
	inputPanelMode: InputPanelMode;
	inputSessionDraft: string;
	nvimInputMode: "i" | "n";
	restoringInputState: boolean;
	persistedBorderColor: string | null | undefined;
	inputStateSaveTimer?: NodeJS.Timeout;
	inputStateSaveWarningShown: boolean;
	isInitialized: boolean;
	inputSessionStatePath: () => string | undefined;
	sessionManager: {
		getSessionFile: () => string | undefined;
		getSessionId: () => string;
		isPersisted: () => boolean;
		ensureSessionFile: () => void;
	};
	editor: EditorMock;
	persistInputSessionState: () => void;
	showWarning: (message: string) => void;
	handleInputStateError: (action: "restore" | "save", error: unknown) => void;
};
type InterruptThis = {
	session: { isStreaming: boolean; isBashRunning: boolean; abortBash: () => void };
	restoreQueuedMessagesToEditor: (options: { abort: boolean }) => void;
	isBashMode: boolean;
	editor: EditorMock;
	updateEditorBorderColor: () => void;
};
type NvimModeThis = {
	nvimInputMode: "i" | "n";
	restoringInputState: boolean;
	scheduleInputSessionStateSave: () => void;
};
type PanelListenerTui = {
	[VIEWPORT_TUI]?: true;
	addInputListener: (listener: (data: string) => unknown) => () => void;
};
type BindInputPanelThis = {
	toolOutputEnabled: boolean;
	removeInputPanelKeyListener?: () => void;
	handlePanelInput: (data: string, tui: PanelListenerTui) => unknown;
};
type PanelInputThis = {
	keybindings: { matches: (data: string, key: string) => boolean };
	nvimViewportContainer?: NvimMock;
	editor: EditorMock;
	defaultEditor: { isShowingAutocomplete: () => boolean };
	handlePiInterrupt: () => void;
	toggleInputPanel: () => void;
	handleCtrlZ: () => void;
};

type InputStateThis = {
	inputSessionDraft: string;
	nvimInputMode: "i" | "n";
	restoringInputState: boolean;
	isBashMode: boolean;
	nvimViewportContainer?: NvimMock;
	editor: EditorMock;
	updateEditorBorderColor: () => void;
	scheduleInputSessionStateSave: () => void;
	defaultEditor: { onSubmit?: (text: string) => void };
	ui: { requestRender: () => void };
	renderer?: { getFocusedComponent: () => unknown };
};

type HandleModelEntryThis = {
	isInitialized: boolean;
	footer: { invalidate: () => void };
	programStatus: { handleEvent: (event: AgentSessionEvent) => void };
	entriesRenderedByBoundaryCompaction: Set<string>;
	applyModelBorderColor: (provider: string | undefined, modelId: string | undefined) => void;
};
type ModelBorderThis = {
	settingsManager: { getGlobalSettings: () => { modelBorderColors?: Record<string, string> } };
	viewportBorderColor: string | undefined;
	persistedBorderColor: string | null | undefined;
	viewportBorderBrightness: number;
	scheduleInputSessionStateSave: () => void;
	renderer?: object;
};
type BorderCommandThis = {
	viewportBorderColor: string | undefined;
	persistedBorderColor: string | null | undefined;
	scheduleInputSessionStateSave: () => void;
	showError: (message: string) => void;
	showStatus: (message: string) => void;
	renderer?: object;
};
type RestoreBorderThis = {
	startupBorderColor: string | undefined;
	viewportBorderColor: string | undefined;
	persistedBorderColor: string | null | undefined;
	inputPanelMode: "orig" | "nvim" | "both";
	inputSessionDraft: string;
	nvimInputMode: "i" | "n";
	restoringInputState: boolean;
	inputSessionStatePath: () => string | undefined;
	sessionManager: { getSessionId: () => string };
	editor: EditorMock;
	isInitialized: boolean;
	nvimViewportContainer?: NvimMock & {
		ready: Promise<void>;
		restoreState: (text: string, mode: "i" | "n") => Promise<void>;
	};
	session: { model?: { provider: string; id: string } };
	settingsManager: { getGlobalSettings: () => { modelBorderColors?: Record<string, string> } };
	applyModelBorderColor: (provider: string | undefined, modelId: string | undefined) => void;
	scheduleInputSessionStateSave: () => void;
	renderer?: object;
	ui: { requestRender: () => void; setFocus: (component: unknown) => void };
};

const prototype = InteractiveMode.prototype as unknown as {
	handleEvent(this: HandleModelEntryThis, event: AgentSessionEvent): Promise<void>;
	handleBorderCommand(this: BorderCommandThis, text: string): void;
	applyViewportBorderStyle(
		this: { viewportBorderColor: string | undefined; viewportBorderBrightness: number },
		renderer: { setViewportBorderStyle: (style: (text: string) => string) => void },
	): void;
	applyModelBorderColor(this: ModelBorderThis, provider: string | undefined, modelId: string | undefined): void;
	restoreInputStateForCurrentSession(this: RestoreBorderThis): void;
	handleOriginalInputChange(this: InputStateThis, text: string): void;
	handleNeovimDraftChange(this: InputStateThis, text: string, mode: "i" | "n"): void;
	submitFromNeovim(this: InputStateThis, text: string): void;
	handleOriginalCursorChange(this: CursorStateThis, cursor: { line: number; col: number }): void;
	handleNeovimCursorChange(this: CursorStateThis, cursor: { line: number; col: number }): void;
	insertClipboardTextAtCursor(this: ClipboardStateThis, text: string): void;
	inputSessionStatePath(this: {
		sessionManager: Pick<InputPersistenceThis["sessionManager"], "getSessionFile" | "isPersisted">;
	}): string | undefined;
	scheduleInputSessionStateSave(this: InputPersistenceThis): void;
	persistInputSessionState(this: InputPersistenceThis): void;
	handleInputStateError(this: InputPersistenceThis, action: "restore" | "save", error: unknown): void;
	handlePiInterrupt(this: InterruptThis): void;
	handleNeovimModeChange(this: NvimModeThis, mode: "i" | "n"): void;
	bindInputPanelKeyListener(this: BindInputPanelThis, tui: PanelListenerTui): void;
	handleInputCommand(this: InputCommandThis, text: string): void;
	handlePanelInput(
		this: PanelInputThis,
		data: string,
		tui: { hasOverlay: () => boolean; getFocusedComponent: () => unknown },
	): { consume?: true; data?: string } | undefined;
	toggleInputPanel(this: TogglePanelThis): void;
	setInputPanelMode(this: InputPanelModeThis, mode: InputPanelMode): void;
};

type CursorStateThis = {
	syncingInputCursor: boolean;
	nvimViewportContainer?: NvimMock;
	editor: EditorMock;
	renderer: { getFocusedComponent: () => unknown };
};

type ClipboardStateThis = {
	editor: EditorMock & {
		insertTextAtCursor: (text: string) => void;
	};
	handleOriginalCursorChange: (cursor: { line: number; col: number }) => void;
};

describe("InteractiveMode input state", () => {
	test("returns the persisted session UI-state path only for persisted sessions", () => {
		const sessionFile = "/tmp/session.jsonl";
		const manager = { isPersisted: () => true, getSessionFile: () => sessionFile };
		expect(prototype.inputSessionStatePath.call({ sessionManager: manager })).toBe(
			getInputSessionStatePath(sessionFile),
		);
		expect(
			prototype.inputSessionStatePath.call({ sessionManager: { ...manager, isPersisted: () => false } }),
		).toBeUndefined();
		expect(
			prototype.inputSessionStatePath.call({ sessionManager: { ...manager, getSessionFile: () => undefined } }),
		).toBeUndefined();
	});

	test("debounces state writes and skips persistence while restoring or without a state path", async () => {
		vi.useFakeTimers();
		const persist = vi.fn();
		const context = {
			restoringInputState: false,
			inputStateSaveTimer: undefined,
			inputSessionStatePath: () => "/tmp/session.jsonl.ui-state.json",
			persistInputSessionState: persist,
		} as unknown as InputPersistenceThis;
		try {
			prototype.scheduleInputSessionStateSave.call(context);
			const firstTimer = context.inputStateSaveTimer;
			prototype.scheduleInputSessionStateSave.call(context);
			expect(context.inputStateSaveTimer).not.toBe(firstTimer);
			await vi.advanceTimersByTimeAsync(250);
			expect(persist).toHaveBeenCalledOnce();
			expect(context.inputStateSaveTimer).toBeUndefined();

			context.restoringInputState = true;
			prototype.scheduleInputSessionStateSave.call(context);
			context.restoringInputState = false;
			context.inputSessionStatePath = () => undefined;
			prototype.scheduleInputSessionStateSave.call(context);
			expect(persist).toHaveBeenCalledOnce();
		} finally {
			vi.useRealTimers();
		}
	});

	test("persists only meaningful session UI state and handles failed saves", () => {
		const tempDir = mkdtempSync(join(tmpdir(), "pi-input-persist-"));
		const sessionFile = join(tempDir, "session.jsonl");
		const statePath = getInputSessionStatePath(sessionFile);
		const ensureSessionFile = vi.fn(() => writeFileSync(sessionFile, "", "utf8"));
		const context: InputPersistenceThis = {
			inputPanelMode: "nvim",
			inputSessionDraft: "stale",
			nvimInputMode: "i",
			restoringInputState: false,
			persistedBorderColor: null,
			inputStateSaveWarningShown: false,
			isInitialized: false,
			inputSessionStatePath: () => statePath,
			sessionManager: {
				getSessionFile: () => sessionFile,
				getSessionId: () => "input-persist",
				isPersisted: () => true,
				ensureSessionFile,
			},
			editor: { getText: () => "draft text", setText: vi.fn() },
			persistInputSessionState: () => {},
			showWarning: vi.fn(),
			handleInputStateError: vi.fn(),
		};

		try {
			context.inputStateSaveTimer = setTimeout(() => {}, 10_000);
			context.inputSessionStatePath = () => undefined;
			prototype.persistInputSessionState.call(context);
			expect(context.inputStateSaveTimer).toBeUndefined();
			expect(ensureSessionFile).not.toHaveBeenCalled();
			context.inputSessionStatePath = () => statePath;
			context.editor = { getText: () => "", setText: vi.fn() };
			context.inputPanelMode = "orig";
			context.nvimInputMode = "n";
			context.persistedBorderColor = undefined;
			prototype.persistInputSessionState.call(context);
			expect(ensureSessionFile).not.toHaveBeenCalled();

			context.editor = { getText: () => "draft text", setText: vi.fn() };
			context.persistedBorderColor = null;
			prototype.persistInputSessionState.call(context);
			expect(ensureSessionFile).toHaveBeenCalledOnce();
			expect(context.inputSessionDraft).toBe("draft text");
			expect(context.handleInputStateError).not.toHaveBeenCalled();
			expect(readFileSync(statePath, "utf8")).toContain('"sessionId":"input-persist"');
			expect(readInputSessionState(statePath, "input-persist")).toEqual({
				sessionId: "input-persist",
				draft: "draft text",
				inputPanelMode: "orig",
				nvimMode: "n",
				borderColor: null,
			});

			context.sessionManager.ensureSessionFile = () => {
				throw new Error("disk full");
			};
			context.sessionManager.getSessionFile = () => join(tempDir, "another-session.jsonl");
			context.inputSessionStatePath = () => getInputSessionStatePath(join(tempDir, "another-session.jsonl"));
			prototype.persistInputSessionState.call(context);
			expect(context.handleInputStateError).toHaveBeenCalledWith("save", expect.any(Error));
		} finally {
			rmSync(tempDir, { recursive: true, force: true });
		}
	});

	test("reports one input-state restore or save warning per mode instance", () => {
		const showWarning = vi.fn();
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const context = {
			inputStateSaveWarningShown: false,
			isInitialized: true,
			showWarning,
		} as unknown as InputPersistenceThis;
		try {
			prototype.handleInputStateError.call(context, "restore", new Error("bad state"));
			prototype.handleInputStateError.call(context, "save", "other error");
			expect(showWarning).toHaveBeenCalledOnce();
			expect(showWarning).toHaveBeenCalledWith("Could not restore the session input draft: bad state");
			context.inputStateSaveWarningShown = false;
			context.isInitialized = false;
			prototype.handleInputStateError.call(context, "save", "disk full");
			expect(warn).toHaveBeenCalledWith("Could not save the session input draft: disk full");
		} finally {
			warn.mockRestore();
		}
	});

	test("parses /input status, aliases, unsupported values, and unavailable layout", () => {
		const showStatus = vi.fn();
		const showError = vi.fn();
		const setInputPanelMode = vi.fn();
		const context: InputCommandThis = {
			inputPanelMode: "orig",
			toolOutputEnabled: true,
			showStatus,
			showError,
			setInputPanelMode,
		};

		prototype.handleInputCommand.call(context, "/input");
		prototype.handleInputCommand.call(context, "/input o");
		prototype.handleInputCommand.call(context, "/input vi");
		prototype.handleInputCommand.call(context, "/input both");
		prototype.handleInputCommand.call(context, "/input unsupported");
		context.toolOutputEnabled = false;
		prototype.handleInputCommand.call(context, "/input nvim");

		expect(showStatus).toHaveBeenCalledWith("Input panels: orig");
		expect(setInputPanelMode.mock.calls.map(([mode]) => mode)).toEqual(["orig", "nvim", "both"]);
		expect(showError.mock.calls.map(([message]) => message)).toEqual([
			"Usage: /input orig|o|nvim|vi|n|both|b",
			"/input is available only in the experimental fullscreen panel layout",
		]);
	});

	test("routes panel interrupts, autocomplete escape, panel toggles, and suspend", () => {
		const handlePiInterrupt = vi.fn();
		const toggleInputPanel = vi.fn();
		const handleCtrlZ = vi.fn();
		const editor = { getText: () => "", setText: vi.fn() };
		const context: PanelInputThis = {
			keybindings: { matches: (data, key) => data === key },
			editor,
			defaultEditor: { isShowingAutocomplete: () => false },
			handlePiInterrupt,
			toggleInputPanel,
			handleCtrlZ,
		};
		const tui = {
			hasOverlay: () => false,
			getFocusedComponent: () => editor,
		} as const;

		expect(
			prototype.handlePanelInput.call(context, "app.input.interrupt", { ...tui, hasOverlay: () => true }),
		).toEqual({
			data: "\x1b",
		});
		context.defaultEditor = { isShowingAutocomplete: () => true };
		expect(prototype.handlePanelInput.call(context, "app.input.interrupt", tui)).toEqual({ data: "\x1b" });
		context.defaultEditor = { isShowingAutocomplete: () => false };
		expect(prototype.handlePanelInput.call(context, "app.input.interrupt", tui)).toEqual({ consume: true });
		expect(handlePiInterrupt).toHaveBeenCalledOnce();
		expect(prototype.handlePanelInput.call(context, "app.input.toggle", { ...tui, hasOverlay: () => true })).toEqual({
			consume: true,
		});
		expect(prototype.handlePanelInput.call(context, "app.input.toggle", tui)).toEqual({ consume: true });
		expect(toggleInputPanel).toHaveBeenCalledOnce();
		expect(
			prototype.handlePanelInput.call(context, "app.suspend", { ...tui, getFocusedComponent: () => ({}) }),
		).toBeUndefined();
		const nvim = { getText: () => "", setText: vi.fn() };
		context.nvimViewportContainer = nvim;
		context.keybindings.matches = (_data, key) => key === "app.suspend";
		expect(prototype.handlePanelInput.call(context, "unused", { ...tui, getFocusedComponent: () => nvim })).toEqual({
			consume: true,
		});
		expect(handleCtrlZ).toHaveBeenCalledOnce();
	});

	test("toggles the input panel only for visible fullscreen panel layouts", () => {
		const setInputPanelMode = vi.fn();
		const viewport = { [VIEWPORT_TUI]: true as const, hasOverlay: () => false };
		const context: TogglePanelThis = {
			toolOutputEnabled: true,
			inputPanelMode: "orig",
			renderer: viewport,
			setInputPanelMode,
		};

		prototype.toggleInputPanel.call(context);
		context.inputPanelMode = "nvim";
		prototype.toggleInputPanel.call(context);
		context.renderer = { [VIEWPORT_TUI]: true, hasOverlay: () => true };
		prototype.toggleInputPanel.call(context);
		context.renderer = { hasOverlay: () => false } as TogglePanelThis["renderer"];
		prototype.toggleInputPanel.call(context);
		context.renderer = viewport;
		context.toolOutputEnabled = false;
		prototype.toggleInputPanel.call(context);

		expect(setInputPanelMode.mock.calls.map(([mode]) => mode)).toEqual(["nvim", "orig"]);
	});

	test("moves focus and cursor between the original editor and Neovim", async () => {
		const editor = {
			getText: () => "draft",
			setText: vi.fn(),
			getCursor: () => ({ line: 2, col: 4 }),
			setCursor: vi.fn(),
		};
		const nvim = {
			getText: () => "draft",
			setText: vi.fn(),
			ready: Promise.resolve(),
			getCursorPosition: vi.fn(async () => ({ line: 1, col: 3 })),
			setCursorPosition: vi.fn(async () => {}),
		};
		const setFocus = vi.fn();
		const requestRender = vi.fn();
		const scheduleSave = vi.fn();
		const context: InputPanelModeThis = {
			inputPanelMode: "orig",
			nvimViewportContainer: nvim,
			editor,
			ui: { requestRender, setFocus },
			scheduleInputSessionStateSave: scheduleSave,
			handleInputStateError: vi.fn(),
		};

		prototype.setInputPanelMode.call(context, "nvim");
		await vi.waitFor(() => expect(setFocus).toHaveBeenCalledWith(nvim));
		context.inputPanelMode = "nvim";
		prototype.setInputPanelMode.call(context, "orig");
		await vi.waitFor(() => expect(editor.setCursor).toHaveBeenCalledWith(1, 3));
		context.inputPanelMode = "orig";
		prototype.setInputPanelMode.call(context, "both");

		expect(setFocus).toHaveBeenLastCalledWith(editor);
		expect(scheduleSave).toHaveBeenCalledTimes(3);
		expect(requestRender).toHaveBeenCalledTimes(3);

		context.inputPanelMode = "orig";
		context.nvimViewportContainer = {
			getText: () => "draft",
			setText: vi.fn(),
			ready: Promise.resolve(),
			setCursorPosition: async () => {
				throw new Error("nvim cursor unavailable");
			},
		};
		prototype.setInputPanelMode.call(context, "nvim");
		await vi.waitFor(() => expect(context.handleInputStateError).toHaveBeenCalledWith("restore", expect.any(Error)));

		context.inputPanelMode = "nvim";
		context.nvimViewportContainer = {
			getText: () => "draft",
			setText: vi.fn(),
			getCursorPosition: async () => {
				throw new Error("nvim cursor unavailable");
			},
		};
		prototype.setInputPanelMode.call(context, "orig");
		await vi.waitFor(() => expect(context.handleInputStateError).toHaveBeenCalledTimes(2));
	});

	test("routes Pi interrupts to the active stream, bash process, or command editor", () => {
		const restoreQueuedMessagesToEditor = vi.fn();
		const abortBash = vi.fn();
		const updateEditorBorderColor = vi.fn();
		const editor = { getText: () => "! command", setText: vi.fn() };
		const context: InterruptThis = {
			session: { isStreaming: true, isBashRunning: true, abortBash },
			restoreQueuedMessagesToEditor,
			isBashMode: true,
			editor,
			updateEditorBorderColor,
		};

		prototype.handlePiInterrupt.call(context);
		expect(restoreQueuedMessagesToEditor).toHaveBeenCalledWith({ abort: true });
		expect(abortBash).not.toHaveBeenCalled();
		context.session.isStreaming = false;
		prototype.handlePiInterrupt.call(context);
		expect(abortBash).toHaveBeenCalledOnce();
		context.session.isBashRunning = false;
		prototype.handlePiInterrupt.call(context);
		expect(editor.setText).toHaveBeenCalledWith("");
		expect(updateEditorBorderColor).toHaveBeenCalledOnce();
	});

	test("saves changed Neovim modes but ignores duplicate mode notifications", () => {
		const schedule = vi.fn();
		const context: NvimModeThis = {
			nvimInputMode: "n",
			restoringInputState: false,
			scheduleInputSessionStateSave: schedule,
		};

		prototype.handleNeovimModeChange.call(context, "n");
		expect(schedule).not.toHaveBeenCalled();
		prototype.handleNeovimModeChange.call(context, "i");
		expect(context.nvimInputMode).toBe("i");
		expect(schedule).toHaveBeenCalledOnce();
		context.restoringInputState = true;
		prototype.handleNeovimModeChange.call(context, "n");
		expect(schedule).toHaveBeenCalledOnce();
	});

	test("registers the panel input listener only for the enabled viewport renderer", () => {
		const handlePanelInput = vi.fn();
		const existingRemove = vi.fn();
		let listener: ((data: string) => unknown) | undefined;
		const remove = vi.fn();
		const viewport: PanelListenerTui = {
			[VIEWPORT_TUI]: true,
			addInputListener: (next) => {
				listener = next;
				return remove;
			},
		};
		const context: BindInputPanelThis = {
			toolOutputEnabled: true,
			removeInputPanelKeyListener: existingRemove,
			handlePanelInput,
		};

		prototype.bindInputPanelKeyListener.call(context, { addInputListener: () => remove });
		expect(existingRemove).toHaveBeenCalledOnce();
		expect(context.removeInputPanelKeyListener).toBeUndefined();
		prototype.bindInputPanelKeyListener.call(context, viewport);
		listener?.("panel-key");
		expect(handlePanelInput).toHaveBeenCalledWith("panel-key", viewport);
		expect(context.removeInputPanelKeyListener).toBe(remove);
		context.removeInputPanelKeyListener = remove;
		context.toolOutputEnabled = false;
		prototype.bindInputPanelKeyListener.call(context, viewport);
		expect(remove).toHaveBeenCalledOnce();
		expect(context.removeInputPanelKeyListener).toBeUndefined();
	});

	test("restores a saved border override and keeps /border default explicit", () => {
		const tempDir = mkdtempSync(join(tmpdir(), "pi-border-state-"));
		const statePath = getInputSessionStatePath(join(tempDir, "session.jsonl"));
		const previousColor = process.env[BORDER_COLOR_ENV];
		const previousBrightness = process.env[BORDER_BRIGHTNESS_ENV];
		const context: RestoreBorderThis = {
			startupBorderColor: "#112233",
			viewportBorderColor: "#112233",
			persistedBorderColor: undefined,
			inputPanelMode: "orig",
			inputSessionDraft: "",
			nvimInputMode: "n",
			restoringInputState: false,
			inputSessionStatePath: () => statePath,
			sessionManager: { getSessionId: () => "px-session" },
			editor: { getText: () => "", setText: vi.fn() },
			isInitialized: false,
			session: {},
			settingsManager: { getGlobalSettings: () => ({}) },
			applyModelBorderColor: vi.fn(),
			scheduleInputSessionStateSave: vi.fn(),
			ui: { requestRender: vi.fn(), setFocus: vi.fn() },
		};

		try {
			writeInputSessionState(statePath, {
				sessionId: "px-session",
				draft: "",
				inputPanelMode: "orig",
				nvimMode: "n",
				borderColor: "#A1B2C3",
			});
			prototype.restoreInputStateForCurrentSession.call(context);
			expect(context.viewportBorderColor).toBe("#A1B2C3");
			expect(process.env[BORDER_COLOR_ENV]).toBe("#A1B2C3");

			writeInputSessionState(statePath, {
				sessionId: "px-session",
				draft: "",
				inputPanelMode: "orig",
				nvimMode: "n",
				borderColor: null,
			});
			prototype.restoreInputStateForCurrentSession.call(context);
			expect(context.viewportBorderColor).toBeUndefined();
			expect(context.persistedBorderColor).toBeNull();
			expect(process.env[BORDER_COLOR_ENV]).toBeUndefined();
		} finally {
			if (previousColor === undefined) delete process.env[BORDER_COLOR_ENV];
			else process.env[BORDER_COLOR_ENV] = previousColor;
			if (previousBrightness === undefined) delete process.env[BORDER_BRIGHTNESS_ENV];
			else process.env[BORDER_BRIGHTNESS_ENV] = previousBrightness;
			rmSync(tempDir, { recursive: true, force: true });
		}
	});

	test("restores the saved Neovim panel and focuses it after its state is ready", async () => {
		const tempDir = mkdtempSync(join(tmpdir(), "pi-input-restore-panel-"));
		const statePath = getInputSessionStatePath(join(tempDir, "session.jsonl"));
		writeInputSessionState(statePath, {
			sessionId: "restore-panel",
			draft: "saved draft",
			inputPanelMode: "nvim",
			nvimMode: "n",
		});
		const setCursorPosition = vi.fn(async () => {});
		const restoreState = vi.fn(async () => {});
		const nvim = {
			getText: () => "",
			setText: vi.fn(),
			ready: Promise.resolve(),
			restoreState,
			setCursorPosition,
		};
		const editor = {
			getText: () => "draft",
			setText: vi.fn(),
			getCursor: () => ({ line: 2, col: 4 }),
		};
		const setFocus = vi.fn();
		const requestRender = vi.fn();
		const context: RestoreBorderThis = {
			startupBorderColor: undefined,
			viewportBorderColor: undefined,
			persistedBorderColor: undefined,
			inputPanelMode: "nvim",
			inputSessionDraft: "",
			nvimInputMode: "n",
			restoringInputState: false,
			inputSessionStatePath: () => statePath,
			sessionManager: { getSessionId: () => "restore-panel" },
			editor,
			isInitialized: true,
			nvimViewportContainer: nvim,
			session: {},
			settingsManager: { getGlobalSettings: () => ({}) },
			applyModelBorderColor: vi.fn(),
			scheduleInputSessionStateSave: vi.fn(),
			ui: { requestRender, setFocus },
		};

		try {
			prototype.restoreInputStateForCurrentSession.call(context);
			await vi.waitFor(() => expect(setFocus).toHaveBeenCalledWith(nvim));
			expect(restoreState).toHaveBeenCalledWith("saved draft", "n");
			expect(setCursorPosition).toHaveBeenCalledWith({ line: 2, col: 4 });
			expect(requestRender).toHaveBeenCalledOnce();
			expect(context.restoringInputState).toBe(false);
		} finally {
			rmSync(tempDir, { recursive: true, force: true });
		}
	});

	test("applies a mapped color when a model-change session entry is emitted", async () => {
		const applyModelBorderColor = vi.fn();
		const context: HandleModelEntryThis = {
			isInitialized: true,
			footer: { invalidate: vi.fn() },
			programStatus: { handleEvent: vi.fn() },
			entriesRenderedByBoundaryCompaction: new Set(),
			applyModelBorderColor,
		};

		await prototype.handleEvent.call(context, {
			type: "entry_appended",
			entry: {
				type: "model_change",
				id: "model-change",
				parentId: null,
				timestamp: new Date().toISOString(),
				provider: "github-copilot",
				modelId: "gpt-6.1-terra",
			},
		});

		expect(applyModelBorderColor).toHaveBeenCalledWith("github-copilot", "gpt-6.1-terra");
	});

	test("model colors override manual colors on matching model changes and leave unmapped models alone", () => {
		const previousColor = process.env[BORDER_COLOR_ENV];
		const previousBrightness = process.env[BORDER_BRIGHTNESS_ENV];
		const scheduleSave = vi.fn();
		const context: ModelBorderThis = {
			settingsManager: {
				getGlobalSettings: () => ({
					modelBorderColors: {
						"github-copilot/gpt-6-luna": "#00FFFF",
						"github-copilot/gpt-6.1-sol": "#FF0000",
					},
				}),
			},
			viewportBorderColor: "#112233",
			persistedBorderColor: "#112233",
			viewportBorderBrightness: 0.5,
			scheduleInputSessionStateSave: scheduleSave,
		};

		try {
			prototype.applyModelBorderColor.call(context, "github-copilot", "gpt-6-luna");
			expect(context.viewportBorderColor).toBe("#00FFFF");
			expect(context.persistedBorderColor).toBe("#00FFFF");
			expect(context.viewportBorderBrightness).toBe(1);
			expect(process.env[BORDER_COLOR_ENV]).toBe("#00FFFF");
			expect(process.env[BORDER_BRIGHTNESS_ENV]).toBe("1");

			context.viewportBorderColor = "#A1B2C3";
			context.persistedBorderColor = "#A1B2C3";
			prototype.applyModelBorderColor.call(context, "github-copilot", "unmapped-model");
			expect(context.viewportBorderColor).toBe("#A1B2C3");
			expect(context.persistedBorderColor).toBe("#A1B2C3");
			expect(scheduleSave).toHaveBeenCalledOnce();

			prototype.applyModelBorderColor.call(context, "github-copilot", "gpt-6.1-sol");
			expect(context.viewportBorderColor).toBe("#FF0000");
			expect(context.persistedBorderColor).toBe("#FF0000");
			expect(scheduleSave).toHaveBeenCalledTimes(2);
		} finally {
			if (previousColor === undefined) delete process.env[BORDER_COLOR_ENV];
			else process.env[BORDER_COLOR_ENV] = previousColor;
			if (previousBrightness === undefined) delete process.env[BORDER_BRIGHTNESS_ENV];
			else process.env[BORDER_BRIGHTNESS_ENV] = previousBrightness;
		}
	});

	test("persists /border color and explicit theme-default changes", () => {
		const previousColor = process.env[BORDER_COLOR_ENV];
		const scheduleSave = vi.fn();
		const showError = vi.fn();
		const showStatus = vi.fn();
		const context: BorderCommandThis = {
			viewportBorderColor: undefined,
			persistedBorderColor: undefined,
			scheduleInputSessionStateSave: scheduleSave,
			showError,
			showStatus,
		};

		try {
			prototype.handleBorderCommand.call(context, "/border");
			prototype.handleBorderCommand.call(context, "/border not-a-color");
			expect(showStatus).toHaveBeenCalledWith("Fullscreen border color: theme default");
			expect(showError).toHaveBeenCalledWith("Usage: /border #RRGGBB (or /border default)");
			prototype.handleBorderCommand.call(context, "/border #12abef");
			expect(context.viewportBorderColor).toBe("#12ABEF");
			expect(context.persistedBorderColor).toBe("#12ABEF");
			expect(process.env[BORDER_COLOR_ENV]).toBe("#12ABEF");

			prototype.handleBorderCommand.call(context, "/border default");
			expect(context.viewportBorderColor).toBeUndefined();
			expect(context.persistedBorderColor).toBeNull();
			expect(process.env[BORDER_COLOR_ENV]).toBeUndefined();
			expect(scheduleSave).toHaveBeenCalledTimes(2);
		} finally {
			if (previousColor === undefined) delete process.env[BORDER_COLOR_ENV];
			else process.env[BORDER_COLOR_ENV] = previousColor;
		}
	});

	test("applies theme and explicit border colors to the fullscreen viewport", () => {
		initTheme("dark");
		const renderedBorders: string[] = [];
		const renderer = {
			setViewportBorderStyle: (style: (text: string) => string) => renderedBorders.push(style("│")),
		};
		const context: { viewportBorderColor: string | undefined; viewportBorderBrightness: number } = {
			viewportBorderColor: undefined,
			viewportBorderBrightness: 1,
		};

		prototype.applyViewportBorderStyle.call(context, renderer);
		expect(renderedBorders[0]).toContain("│");
		context.viewportBorderColor = "#FF0000";
		context.viewportBorderBrightness = 0.5;
		prototype.applyViewportBorderStyle.call(context, renderer);
		expect(renderedBorders[1]).toContain("│");
		expect(renderedBorders[1]).not.toBe(renderedBorders[0]);
	});

	test("syncs original-editor changes into Neovim and schedules persistence", () => {
		const setNvimText = vi.fn();
		const scheduleSave = vi.fn();
		const context = {
			inputSessionDraft: "",
			nvimInputMode: "i" as const,
			restoringInputState: false,
			isBashMode: false,
			nvimViewportContainer: { getText: () => "", setText: setNvimText },
			editor: { getText: () => "draft", setText: vi.fn() },
			updateEditorBorderColor: vi.fn(),
			scheduleInputSessionStateSave: scheduleSave,
			defaultEditor: {},
			ui: { requestRender: vi.fn() },
		};

		prototype.handleOriginalInputChange.call(context, "draft");

		expect(context.inputSessionDraft).toBe("draft");
		expect(setNvimText).toHaveBeenCalledWith("draft");
		expect(scheduleSave).toHaveBeenCalledOnce();
	});

	test("syncs Neovim changes back without an echo loop", () => {
		const nvim = {
			text: "draft",
			getText() {
				return this.text;
			},
			setText: vi.fn(function (this: { text: string }, text: string) {
				this.text = text;
			}),
		};
		const scheduleSave = vi.fn();
		const context: InputStateThis = {
			inputSessionDraft: "",
			nvimInputMode: "i",
			restoringInputState: false,
			isBashMode: false,
			nvimViewportContainer: nvim,
			editor: {
				getText: () => "",
				setText: (text) => {
					prototype.handleOriginalInputChange.call(context, text);
				},
			},
			updateEditorBorderColor: vi.fn(),
			scheduleInputSessionStateSave: scheduleSave,
			defaultEditor: {},
			ui: { requestRender: vi.fn() },
			renderer: { getFocusedComponent: () => nvim },
		};

		prototype.handleNeovimDraftChange.call(context, "draft", "n");

		expect(context.inputSessionDraft).toBe("draft");
		expect(context.nvimInputMode).toBe("n");
		expect(nvim.setText).not.toHaveBeenCalled();
		expect(scheduleSave).toHaveBeenCalledOnce();
	});

	test("ignores delayed Neovim echoes while the original editor is focused", () => {
		const nvim = { getText: () => "older draft", setText: vi.fn() };
		const editor = { getText: () => "current draft", setText: vi.fn() };
		const context: InputStateThis = {
			inputSessionDraft: "current draft",
			nvimInputMode: "i",
			restoringInputState: false,
			isBashMode: false,
			nvimViewportContainer: nvim,
			editor,
			updateEditorBorderColor: vi.fn(),
			scheduleInputSessionStateSave: vi.fn(),
			defaultEditor: {},
			ui: { requestRender: vi.fn() },
			renderer: { getFocusedComponent: () => editor },
		};

		prototype.handleNeovimDraftChange.call(context, "older draft", "i");

		expect(context.inputSessionDraft).toBe("current draft");
		expect(editor.setText).not.toHaveBeenCalled();
	});

	test("mirrors original-editor cursor changes into Neovim", async () => {
		const setCursorPosition = vi.fn(async () => {});
		const editor = { getText: () => "first\nsecond", setText: vi.fn() };
		const nvim = { getText: () => "first\nsecond", setText: vi.fn(), setCursorPosition };
		const context: CursorStateThis = {
			syncingInputCursor: false,
			nvimViewportContainer: nvim,
			editor,
			renderer: { getFocusedComponent: () => editor },
		};

		prototype.handleOriginalCursorChange.call(context, { line: 1, col: 3 });

		expect(setCursorPosition).toHaveBeenCalledWith({ line: 1, col: 3 });
	});

	test("mirrors focused Neovim cursor changes into the original editor", () => {
		const editor = { getText: () => "first\nsecond", setText: vi.fn(), setCursor: vi.fn() };
		const nvim = { getText: () => "first\nsecond", setText: vi.fn() };
		const context: CursorStateThis = {
			syncingInputCursor: false,
			nvimViewportContainer: nvim,
			editor,
			renderer: { getFocusedComponent: () => nvim },
		};

		prototype.handleNeovimCursorChange.call(context, { line: 1, col: 3 });

		expect(editor.setCursor).toHaveBeenCalledWith(1, 3);
		expect(context.syncingInputCursor).toBe(false);
	});

	test("syncs the cursor after clipboard text is inserted programmatically", () => {
		const cursor = { line: 4, col: 10 };
		const insertTextAtCursor = vi.fn();
		const handleOriginalCursorChange = vi.fn();
		const context: ClipboardStateThis = {
			editor: {
				getText: () => "",
				setText: vi.fn(),
				getCursor: () => cursor,
				insertTextAtCursor,
			},
			handleOriginalCursorChange,
		};

		prototype.insertClipboardTextAtCursor.call(context, "multiline clipboard text");

		expect(insertTextAtCursor).toHaveBeenCalledWith("multiline clipboard text");
		expect(handleOriginalCursorChange).toHaveBeenCalledWith(cursor);
	});

	test("does not let hidden Neovim cursor updates move the active original editor", () => {
		const editor = { getText: () => "draft", setText: vi.fn(), setCursor: vi.fn() };
		const nvim = { getText: () => "draft", setText: vi.fn() };
		const context: CursorStateThis = {
			syncingInputCursor: false,
			nvimViewportContainer: nvim,
			editor,
			renderer: { getFocusedComponent: () => editor },
		};

		prototype.handleNeovimCursorChange.call(context, { line: 0, col: 2 });

		expect(editor.setCursor).not.toHaveBeenCalled();
	});

	test.skipIf(!hasNeovim)(
		"keeps the same cursor after multiline paste, panel switches, and Neovim movement",
		async () => {
			const tui = new TuiMainScreen(new VirtualTerminal(40, 40));
			const editor = new Editor(tui, defaultEditorTheme);
			const text = "1234567890\n\n1234567890x\n\n1234567890";
			let context: InteractiveMode;
			const viewport = new NeovimViewport(
				tui,
				{
					onSubmit: () => {},
					onQuit: () => {},
					onDraftChange: (draft, mode) => prototype.handleNeovimDraftChange.call(context as any, draft, mode),
					onCursorChange: (cursor) => prototype.handleNeovimCursorChange.call(context as any, cursor),
					initialMode: "i",
				},
				["--embed", "-n", "-u", "NONE"],
			);
			context = Object.assign(Object.create(InteractiveMode.prototype), {
				inputPanelMode: "orig",
				inputSessionDraft: "",
				nvimInputMode: "i",
				restoringInputState: false,
				syncingInputCursor: false,
				isBashMode: false,
				nvimViewportContainer: viewport,
				editor,
				renderer: tui,
				ui: tui,
				updateEditorBorderColor: () => {},
				scheduleInputSessionStateSave: () => {},
			}) as InteractiveMode;
			editor.onChange = (draft) => prototype.handleOriginalInputChange.call(context as any, draft);
			tui.setFocus(editor);
			try {
				await viewport.ready;
				editor.insertTextAtCursor(text);
				const expected = { line: 4, col: 10 };
				expect(editor.getCursor()).toEqual(expected);
				prototype.handleOriginalCursorChange.call(context as any, expected);
				viewport.setViewportSize(40, viewport.getNaturalHeight(40, 40));
				prototype.setInputPanelMode.call(context as unknown as InputPanelModeThis, "nvim");
				await vi.waitFor(() => expect(tui.getFocusedComponent()).toBe(viewport));
				await vi.waitFor(async () => expect(await viewport.getBufferLines()).toEqual(text.split("\n")));
				await vi.waitFor(async () => expect(await viewport.getCursorPosition()).toEqual(expected));
				await vi.waitFor(() => expect((viewport as any).cursor.row).toBe(4));

				viewport.handleInput("\x1b[D");
				await vi.waitFor(() => expect(editor.getCursor()).toEqual({ line: 4, col: 9 }));
				prototype.setInputPanelMode.call(context as unknown as InputPanelModeThis, "orig");
				await vi.waitFor(() => expect(tui.getFocusedComponent()).toBe(editor));
				expect(editor.getCursor()).toEqual({ line: 4, col: 9 });
			} finally {
				viewport.dispose();
			}
		},
	);

	test("Neovim submission uses Pi's normal submit handler and clears both editors", () => {
		const editor = { getText: () => "draft", setText: vi.fn() };
		const nvim = { getText: () => "draft", setText: vi.fn() };
		const onSubmit = vi.fn();
		const requestRender = vi.fn();
		const context: InputStateThis = {
			inputSessionDraft: "draft",
			nvimInputMode: "i",
			restoringInputState: false,
			isBashMode: false,
			nvimViewportContainer: nvim,
			editor,
			updateEditorBorderColor: vi.fn(),
			scheduleInputSessionStateSave: vi.fn(),
			defaultEditor: { onSubmit },
			ui: { requestRender },
		};

		prototype.submitFromNeovim.call(context, " /model ");

		expect(editor.setText).toHaveBeenCalledWith("");
		expect(nvim.setText).toHaveBeenCalledWith("");
		expect(onSubmit).toHaveBeenCalledWith("/model");
		expect(requestRender).toHaveBeenCalledOnce();
	});
});
