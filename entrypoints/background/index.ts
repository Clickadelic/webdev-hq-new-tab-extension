import { createBackgroundImageService, type ImageResponse } from "@/lib/background-images";

export default defineBackground(() => {
	const apiBase = `${import.meta.env.WXT_HOMEPAGE_URL}/api/${import.meta.env.WXT_API_VERSION ?? "v1"}/unsplash/image`;
	const images = createBackgroundImageService(chrome.storage.local, async (path, fresh) => {
		const url = new URL(`${apiBase}/${path}`);
		if (fresh) url.searchParams.set("fresh", "1");
		const response = await fetch(url, { cache: "no-store" });
		if (!response.ok) throw new Error(`Image service returned ${response.status}`);
		const json: ImageResponse = await response.json();
		if (!json?.data?.urls || !(json.data.urls.full || json.data.urls.raw || json.data.urls.regular)) {
			throw new Error("Invalid image service response");
		}
		return json;
	});

	chrome.runtime.onInstalled.addListener(() => {
		images.getImage().catch(error => console.error("Error fetching background image:", error));
	});

	chrome.tabs.onUpdated.addListener((_tabId, changeInfo) => {
		if (changeInfo.status === "complete") {
			images.getImage().catch(error => console.error("Error updating background image:", error));
		}
	});

	chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
		if (message.action === "getRandomImage" || message.action === "shuffleImage") {
			images.getImage(message.action === "shuffleImage" ? {
				shuffle: true,
				currentUrl: typeof message.currentUrl === "string" ? message.currentUrl : undefined
			} : {})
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
		if(message.action === "deleteUserHistory") {
			chrome.storage.local.remove("userHistory", () => {
				if (chrome.runtime.lastError) {
					console.error("Error deleting user history:", chrome.runtime.lastError);
					sendResponse({ error: "delete_failed" });
				} else {
					sendResponse({ success: true });
				}
			});
			return true;
		}
	});
});
