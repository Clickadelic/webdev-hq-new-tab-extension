import { defaultImageSelection, imageRequestPath, isImageSelection } from "@/lib/image-collections";

interface ImageResponse {
	data: {
		urls: { raw?: string; full?: string; regular?: string; small?: string; thumb?: string };
		user?: { name?: string; links?: { html?: string } };
		links?: { html?: string };
	};
}

export default defineBackground(() => {
	const apiBase = `${import.meta.env.WXT_HOMEPAGE_URL}/api/${import.meta.env.WXT_API_VERSION ?? "v1"}/unsplash/image`;
	const pending = new Map<string, Promise<ImageResponse>>();

	async function fetchImage(): Promise<ImageResponse> {
		const stored = await chrome.storage.local.get(["imageSelection", "imageCache"]);
		const imageSelection = stored.imageSelection ?? defaultImageSelection;
		if (!isImageSelection(imageSelection)) throw new Error("Invalid saved image selection");
		const imageCache = stored.imageCache as { key: string; response: ImageResponse } | undefined;
		const today = new Date().toISOString().split("T")[0];
		const path = imageRequestPath(imageSelection);
		const key = `${today}:${path}`;
		if (imageCache?.key === key) return imageCache.response;

		const existing = pending.get(key);
		if (existing) return existing;

		const request = (async () => {
			const response = await fetch(`${apiBase}/${path}`);
			if (!response.ok) throw new Error(`Image service returned ${response.status}`);
			const json: ImageResponse = await response.json();
			if (!json?.data?.urls || !(json.data.urls.full || json.data.urls.raw || json.data.urls.regular)) {
				throw new Error("Invalid image service response");
			}
			await chrome.storage.local.set({ imageCache: { key, response: json } });
			return json;
		})();
		pending.set(key, request);
		try {
			return await request;
		} finally {
			pending.delete(key);
		}
	}

	chrome.runtime.onInstalled.addListener(() => {
		fetchImage().catch(error => console.error("Error fetching background image:", error));
	});

	chrome.tabs.onUpdated.addListener((_tabId, changeInfo) => {
		if (changeInfo.status === "complete") {
			fetchImage().catch(error => console.error("Error updating background image:", error));
		}
	});

	chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
		if (message.action === "getRandomImage") {
			fetchImage()
				.then(sendResponse)
				.catch(error => {
					console.error("Error fetching background image:", error);
					sendResponse({ error: "fetch_failed" });
				});
			return true;
		}
		if (message.action === "getImageCollections") {
			fetch(`${apiBase}/collections`)
				.then(response => {
					if (!response.ok) throw new Error(`Collection service returned ${response.status}`);
					return response.json();
				})
				.then(sendResponse)
				.catch(error => {
					console.error("Error fetching image collections:", error);
					sendResponse({ error: "fetch_failed" });
				});
			return true;
		}
	});
});
