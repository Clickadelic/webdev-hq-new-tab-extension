import { strict as assert } from "node:assert";
import { test } from "node:test";
import { dateFormats, formatDate, isDateFormat, nextDateFormat, type DateFormat } from "./date-formats.ts";

test("formats the same date in the default, US, and European styles", () => {
	const date = new Date(2026, 2, 4, 12);
	assert.equal(formatDate(date, "default", "en-US"), "Mar 04, 2026");
	assert.equal(formatDate(date, "default", "de-DE"), "04. März 2026");
	assert.equal(formatDate(date, "us-short", "de-DE"), "03/04/2026");
	assert.equal(formatDate(date, "us-long", "de-DE"), "March 4, 2026");
	assert.equal(formatDate(date, "eu-short", "en-US"), "04/03/2026");
	assert.equal(formatDate(date, "eu-long", "en-US"), "4 March 2026");
});

test("cycles through every format and returns to the default", () => {
	let format: DateFormat = dateFormats[0];
	for (const expected of [...dateFormats.slice(1), dateFormats[0]]) {
		format = nextDateFormat(format);
		assert.equal(format, expected);
	}
});

test("rejects invalid saved formats", () => {
	assert.equal(isDateFormat("us-short"), true);
	assert.equal(isDateFormat("unknown"), false);
	assert.equal(isDateFormat(null), false);
});
