import assert from "node:assert";
import { describe, it } from "node:test";
import { Text } from "../src/components/text.ts";

describe("Text", () => {
	it("computes and reuses wrapped selection joiners while treating empty text as no geometry", () => {
		const wrapped = new Text("abcdefgh", 1, 0);
		const joiner = wrapped.getSelectionJoinerAfterRow(0, 5);
		assert.strictEqual(joiner, "");
		assert.strictEqual(wrapped.getSelectionJoinerAfterRow(0, 5), joiner);
		assert.strictEqual(wrapped.getSelectionJoinerAfterRow(99, 8), undefined);

		assert.strictEqual(new Text("", 1, 0).getSelectionJoinerAfterRow(0, 20), undefined);
		assert.strictEqual(new Text("   ", 1, 0).getSelectionJoinerAfterRow(0, 20), undefined);
	});

	it("keeps its wrapped lines when the same text is set again", () => {
		const text = new Text("hello world", 0, 0);
		const lines = text.render(5);
		text.setText("hello world");
		assert.strictEqual(text.render(5), lines);
	});
});
