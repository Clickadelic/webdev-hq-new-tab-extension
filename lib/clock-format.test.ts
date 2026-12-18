import { strict as assert } from "node:assert";
import { test } from "node:test";
import { formatClock, isClockFormat, nextClockFormat } from "./clock-format.ts";

test("formats midnight, noon and afternoon in 12-hour and 24-hour time", () => {
	assert.equal(formatClock(new Date(2026, 2, 4, 0, 5), "en-US", "12"), "12:05 AM");
	assert.equal(formatClock(new Date(2026, 2, 4, 0, 5), "en-US", "24"), "00:05");
	assert.equal(formatClock(new Date(2026, 2, 4, 12, 5), "en-US", "12"), "12:05 PM");
	assert.equal(formatClock(new Date(2026, 2, 4, 15, 5), "en-US", "24"), "15:05");
	assert.equal(formatClock(new Date(2026, 2, 4, 15, 5), "de-DE", "24"), "15:05 Uhr");
});

test("uses a German suffix only with German 24-hour time, including locale defaults", () => {
	const date = new Date(2026, 2, 4, 13, 0);
	assert.equal(formatClock(date, "de-DE", "default"), "13:00 Uhr");
	assert.equal(formatClock(date, "de-DE", "24"), "13:00 Uhr");
	assert.equal(formatClock(date, "de-DE", "12"), new Intl.DateTimeFormat("de-DE", { hour: "numeric", minute: "2-digit", hourCycle: "h12" }).format(date));
	assert.equal(formatClock(date, "de-DE-u-hc-h12", "default"), new Intl.DateTimeFormat("de-DE-u-hc-h12", { hour: "numeric", minute: "2-digit" }).format(date));
	assert.equal(formatClock(date, "de-AT", "24"), "13:00 Uhr");
	assert.equal(formatClock(date, "en-US", "default"), "1:00 PM");
	assert.equal(formatClock(date, "en-US", "12"), "1:00 PM");
	assert.equal(formatClock(date, "en-US", "24"), "13:00");
	assert.equal(formatClock(date, "fr-FR", "24"), "13:00");
});

test("preserves the locale default until the first toggle, then alternates formats", () => {
	const date = new Date(2026, 2, 4, 15, 5);
	assert.equal(formatClock(date, "en-US", "default"), new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date));
	assert.equal(nextClockFormat("default", "en-US"), "24");
	assert.equal(nextClockFormat("default", "de-DE"), "12");
	assert.equal(nextClockFormat("12", "en-US"), "24");
	assert.equal(nextClockFormat("24", "en-US"), "12");
	assert.equal(isClockFormat("12"), true);
	assert.equal(isClockFormat("invalid"), false);
});
