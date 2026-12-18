import { defaultImageSelection, imageRequestPath, isImageSelection } from "./image-collections.ts";
import type { CreditInfo } from "../stores/use-image-store";

export interface ImageResponse {
	data: {
		urls: { raw?: string; full?: string; regular?: string; small?: string; thumb?: string };
		user?: { name?: string; links?: { html?: string } };
		links?: { html?: string };
	};
}

export type PinnedImage = { url: string; credit: CreditInfo };

export function isPinnedImage(value: unknown): value is PinnedImage {
	if (!value || typeof value !== "object" || !("url" in value) || typeof value.url !== "string" || !value.url ||
		!("credit" in value) || !value.credit || typeof value.credit !== "object") return false;
	const credit = value.credit;
	return "author" in credit && typeof credit.author === "string" &&
		"authorUrl" in credit && typeof credit.authorUrl === "string" &&
		"unsplashUrl" in credit && typeof credit.unsplashUrl === "string";
}

function pinnedResponse(image: PinnedImage): ImageResponse {
	return {
		data: {
			urls: { raw: image.url },
			user: { name: image.credit.author, links: { html: image.credit.authorUrl } },
			links: { html: image.credit.unsplashUrl }
		}
	};
}

export function createBackgroundImageService(
	storage: {
		get: (keys: string[]) => Promise<Record<string, unknown>>;
		set: (values: Record<string, unknown>) => Promise<void>;
	},
	fetchImage: (path: string, fresh: boolean) => Promise<ImageResponse>,
	today: () => string = () => new Date().toISOString().split("T")[0] ?? ""
) {
	const pending = new Map<string, Promise<ImageResponse>>();

	async function getImage(options: { shuffle?: boolean; currentUrl?: string } = {}): Promise<ImageResponse> {
		const stored = await storage.get(["imageSelection", "imageCache", "pinnedImage"]);
		const selection = stored.imageSelection ?? defaultImageSelection;
		if (!isImageSelection(selection)) throw new Error("Invalid saved image selection");
		if (stored.pinnedImage != null && !isPinnedImage(stored.pinnedImage)) throw new Error("Invalid pinned image");
		if (!options.shuffle && isPinnedImage(stored.pinnedImage)) return pinnedResponse(stored.pinnedImage);

		const path = imageRequestPath(selection);
		const key = `${today()}:${path}`;
		const active = pending.get(key);
		if (!options.shuffle && active) return active;
		const cache = stored.imageCache as { key?: string; response?: ImageResponse } | undefined;
		if (!options.shuffle && cache?.key === key && cache.response) return cache.response;

		let request!: Promise<ImageResponse>;
		request = (async () => {
			let image: ImageResponse | undefined;
			for (let attempt = 0; attempt < (options.shuffle ? 3 : 1); attempt++) {
				image = await fetchImage(path, !!options.shuffle);
				const url = image.data.urls.raw || image.data.urls.full || image.data.urls.regular;
				if (!url) throw new Error("Invalid image service response");
				if (!options.shuffle || !options.currentUrl || url !== options.currentUrl) break;
				image = undefined;
			}
			if (!image) throw new Error("Could not find a different background image");

			const latest = await storage.get(["imageSelection", "pinnedImage"]);
			const latestSelection = latest.imageSelection ?? defaultImageSelection;
			if (!isImageSelection(latestSelection)) throw new Error("Invalid saved image selection");
			if (imageRequestPath(latestSelection) !== path || pending.get(key) !== request ||
				(!options.shuffle && latest.pinnedImage != null)) return getImage();

			await storage.set({
				imageCache: { key, response: image },
				...(options.shuffle ? { pinnedImage: null } : {})
			});
			return image;
		})();
		pending.set(key, request);
		try {
			return await request;
		} finally {
			if (pending.get(key) === request) pending.delete(key);
		}
	}

	return { getImage };
}
