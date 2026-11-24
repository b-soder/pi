import assert from "node:assert";
import { describe, it } from "node:test";
import { Box } from "../src/components/box.ts";
import type { Component } from "../src/tui.ts";

describe("Box selection geometry", () => {
	it("translates child joiners and continuation indentation through padding and sibling heights", () => {
		const calls: Array<{ row: number; width: number }> = [];
		const child = (lines: string[], indent: number): Component => ({
			render: (width) => {
				calls.push({ row: -1, width });
				return lines;
			},
			getSelectionJoinerAfterRow: (row, width) => {
				calls.push({ row, width });
				return row === 0 ? "" : undefined;
			},
			getSelectionContinuationIndent: (row, width) => {
				calls.push({ row, width });
				return indent + row;
			},
			invalidate() {},
		});
		const box = new Box(2, 1);
		box.addChild(child(["one"], 3));
		box.addChild(child(["two", "three"], 4));

		assert.strictEqual(box.getSelectionJoinerAfterRow(0, 12), undefined, "top padding is not a child row");
		assert.strictEqual(box.getSelectionJoinerAfterRow(1, 12), undefined, "a one-row child has no following row");
		assert.strictEqual(box.getSelectionJoinerAfterRow(2, 12), "");
		assert.strictEqual(box.getSelectionJoinerAfterRow(3, 12), undefined, "last visual row has no joiner");
		assert.strictEqual(box.getSelectionJoinerAfterRow(4, 12), undefined, "bottom padding is not a child row");
		assert.strictEqual(box.getSelectionContinuationIndent(2, 12), 6);
		assert.strictEqual(box.getSelectionContinuationIndent(3, 12), 7);
		assert.strictEqual(box.getSelectionContinuationIndent(4, 12), 0);
		assert.ok(calls.some(({ row, width }) => row === 1 && width === 8));
	});

	it("adds only its own horizontal padding when a child has no selection geometry", () => {
		const box = new Box(3, 0);
		box.addChild({ render: () => ["line"], invalidate() {} });

		assert.strictEqual(box.getSelectionJoinerAfterRow(0, 10), undefined);
		assert.strictEqual(box.getSelectionContinuationIndent(0, 10), 3);
		assert.strictEqual(box.getSelectionContinuationIndent(1, 10), 0);
	});
});
