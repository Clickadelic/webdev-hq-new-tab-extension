import { strict as assert } from "node:assert";
import { test } from "node:test";
import { imageRequestPath, isImageSelection, parseCollectionIds } from "./image-collections.ts";

test("builds requests for automatic and explicit seasons", () => {
	assert.equal(imageRequestPath({ type: "season", value: "current" }), "seasonal");
	assert.equal(imageRequestPath({ type: "season", value: "autumn" }), "seasonal?season=autumn");
});

test("rejects malformed saved selections", () => {
	assert.equal(isImageSelection({ type: "season", value: "invalid" }), false);
	assert.equal(isImageSelection({ type: "custom", value: "" }), false);
	assert.equal(isImageSelection({ type: "custom", value: "123,abc" }), true);
});

test("builds collection requests and normalizes custom IDs", () => {
	assert.deepEqual(parseCollectionIds(" 123, abc_-, ,123 "), ["123", "abc_-"]);
	assert.equal(imageRequestPath({ type: "collection", value: "abc_-" }), "general?collections=abc_-");
	assert.equal(imageRequestPath({ type: "custom", value: "123,abc_-" }), "general?collections=123%2Cabc_-");
});
