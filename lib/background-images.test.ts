import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createBackgroundImageService, type ImageResponse } from "./background-images.ts";

const image = (url: string): ImageResponse => ({ data: { urls: { raw: url } } });
const pin = { url: "pinned", credit: { author: "Photographer", authorUrl: "author", unsplashUrl: "photo" } };

function storage(initial: Record<string, unknown> = {}) {
	const values = { ...initial };
	return {
		values,
		async get() { return { ...values }; },
		async set(update: Record<string, unknown>) { Object.assign(values, update); }
	};
}

test("a pinned image and its credit survive new days without fetching", async () => {
	const saved = storage({ pinnedImage: pin });
	const service = createBackgroundImageService(saved, async () => { throw new Error("unexpected fetch"); }, () => "2030-01-02");
	const result = await service.getImage();
	assert.equal(result.data.urls.raw, "pinned");
	assert.equal(result.data.user?.name, "Photographer");
	assert.equal(result.data.user?.links?.html, "author");
	assert.equal(result.data.links?.html, "photo");
});

test("shuffle bypasses the daily cache, retries the current image, and unpins only after success", async () => {
	const saved = storage({ pinnedImage: pin, imageCache: { key: "2030-01-01:seasonal", response: image("old") } });
	const calls: { path: string; fresh: boolean }[] = [];
	const service = createBackgroundImageService(saved, async (path, fresh) => {
		calls.push({ path, fresh });
		return image(calls.length === 1 ? "pinned" : "new");
	}, () => "2030-01-01");
	assert.equal((await service.getImage({ shuffle: true, currentUrl: "pinned" })).data.urls.raw, "new");
	assert.deepEqual(calls, [{ path: "seasonal", fresh: true }, { path: "seasonal", fresh: true }]);
	assert.equal(saved.values.pinnedImage, null);
	assert.equal((await service.getImage()).data.urls.raw, "new");
	assert.equal(calls.length, 2);
});

test("a failed shuffle keeps the pin and daily cache intact", async () => {
	const cached = { key: "2030-01-01:seasonal", response: image("old") };
	const saved = storage({ pinnedImage: pin, imageCache: cached });
	let attempts = 0;
	const service = createBackgroundImageService(saved, async () => {
		attempts++;
		return image("pinned");
	}, () => "2030-01-01");
	await assert.rejects(service.getImage({ shuffle: true, currentUrl: "pinned" }), /different/);
	assert.equal(attempts, 3);
	assert.deepEqual(saved.values.pinnedImage, pin);
	assert.deepEqual(saved.values.imageCache, cached);
});

test("a network failure during shuffle preserves the pinned image", async () => {
	const saved = storage({ pinnedImage: pin });
	const service = createBackgroundImageService(saved, async () => { throw new Error("offline"); }, () => "2030-01-01");
	await assert.rejects(service.getImage({ shuffle: true, currentUrl: "pinned" }), /offline/);
	assert.deepEqual(saved.values.pinnedImage, pin);
});

test("unpinning resumes the daily image for the selected collection", async () => {
	const saved = storage({ pinnedImage: pin, imageSelection: { type: "collection", value: "123" } });
	const calls: string[] = [];
	const service = createBackgroundImageService(saved, async path => {
		calls.push(path);
		return image("collection");
	}, () => "2030-01-02");
	assert.equal((await service.getImage()).data.urls.raw, "pinned");
	await saved.set({ pinnedImage: null });
	assert.equal((await service.getImage()).data.urls.raw, "collection");
	assert.deepEqual(calls, ["general?collections=123"]);
});

test("pinning while an image is being fetched keeps the pinned image", async () => {
	const saved = storage();
	let complete!: (result: ImageResponse) => void;
	const service = createBackgroundImageService(saved, () => new Promise(resolve => { complete = resolve; }), () => "2030-01-01");
	const loading = service.getImage();
	await Promise.resolve();
	await saved.set({ pinnedImage: pin });
	complete(image("old request"));
	assert.equal((await loading).data.urls.raw, "pinned");
	assert.equal(saved.values.imageCache, undefined);
});

test("a stale request cannot overwrite a newer shuffle", async () => {
	const saved = storage();
	let complete!: (result: ImageResponse) => void;
	let calls = 0;
	const service = createBackgroundImageService(saved, async () => {
		calls++;
		return calls === 1 ? new Promise(resolve => { complete = resolve; }) : image("shuffled");
	}, () => "2030-01-01");
	const loading = service.getImage();
	await Promise.resolve();
	await service.getImage({ shuffle: true, currentUrl: "old" });
	complete(image("stale"));
	assert.equal((await loading).data.urls.raw, "shuffled");
	assert.equal((await service.getImage()).data.urls.raw, "shuffled");
});

test("a collection change during a fetch discards the old result", async () => {
	const saved = storage();
	let complete!: (result: ImageResponse) => void;
	const service = createBackgroundImageService(saved, async path => path === "seasonal"
		? new Promise(resolve => { complete = resolve; })
		: image("collection"), () => "2030-01-01");
	const loading = service.getImage();
	await Promise.resolve();
	await saved.set({ imageSelection: { type: "collection", value: "123" }, pinnedImage: null });
	complete(image("stale"));
	assert.equal((await loading).data.urls.raw, "collection");
	assert.equal((await service.getImage()).data.urls.raw, "collection");
});
