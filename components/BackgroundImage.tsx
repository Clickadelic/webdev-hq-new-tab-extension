import { useEffect, useState } from "react";
import { useImageStore } from "@/stores/use-image-store";

import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface BackgroundImageProps {
	classNames?: string;
	creditsPosition?: "left" | "center" | "right";
	children: React.ReactNode;
}

const BackgroundImage = ({ classNames, creditsPosition, children }: BackgroundImageProps) => {
	const imageUrl = useImageStore(state => state.imageUrl);
	const credit = useImageStore(state => state.credit);
	const setImage = useImageStore(state => state.setImage);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);

	useEffect(() => {
		let cancelRequest: (() => void) | undefined;
		const loadImage = () => {
			cancelRequest?.();
			let canceled = false;
			cancelRequest = () => { canceled = true; };
			chrome.runtime.sendMessage({ action: "getRandomImage" }, response => {
				if (canceled) return;
				if (chrome.runtime.lastError || !response || response.error) {
					console.error("Error loading image:", chrome.runtime.lastError?.message || response?.error);
					toast.error(chrome.i18n.getMessage("images_fetch_error"));
					return;
				}

				const url = response.data?.urls?.raw || response.data?.urls?.full || response.data?.urls?.regular;
				if (!url) {
					console.error("No valid image URL received.");
					toast.error(chrome.i18n.getMessage("images_fetch_error"));
					return;
				}
				const low = response.data?.urls?.small || response.data?.urls?.thumb;
				setPreviewUrl(low || null);

				const author = response.data?.user?.name || "Unknown";
				const authorUrl = response.data?.user?.links?.html || "#";
				const unsplashUrl = response.data?.links?.html || "#";

				const img = new Image();
				img.onload = () => {
					if (canceled) return;
					setImage(url, { author, authorUrl, unsplashUrl });
				};
				img.onerror = () => {
					if (canceled) return;
					console.error("Failed to preload image:", url);
					toast.error(chrome.i18n.getMessage("images_fetch_error"));
				};
				img.src = url;
			});
		};
		const onStorageChanged = (changes: { [key: string]: chrome.storage.StorageChange }, area: string) => {
			if (area === "local" && (changes.imageSelection || changes.imageCache || changes.pinnedImage)) loadImage();
		};
		chrome.storage.onChanged.addListener(onStorageChanged);
		loadImage();

		return () => {
			cancelRequest?.();
			chrome.storage.onChanged.removeListener(onStorageChanged);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className={cn("relative min-h-screen overflow-hidden", classNames)}>
			{/* Blurred low-res preview layer */}
			<div
				aria-hidden
				className="absolute inset-0 bg-cover bg-center bg-no-repeat"
				style={{
					backgroundImage: previewUrl ? `url(${previewUrl})` : undefined,
					filter: "blur(16px) brightness(0.9)",
					transform: "scale(1.06)",
					transition: "opacity 200ms ease-out",
					opacity: previewUrl ? 1 : 0
				}}
			/>
			{/* Hi-res layer fades in after preload */}
			<div
				aria-hidden
				className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out"
				style={{
					backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
					opacity: imageUrl ? 1 : 0
				}}
			/>
			<div className="relative z-10 min-h-screen">{children}</div>
			{credit && (
				<div className={cn("bg-white/30 dark:bg-neutral-900/30 backdrop-blur px-3 py-2 rounded", creditsPosition === "center" ? "absolute bottom-4 left-1/2 z-20 -translate-x-1/2" : "absolute bottom-4 left-4 z-20")}>
					<p className="text-xs text-white space-x-1">
						<a href={credit.unsplashUrl} target="_blank" rel="noreferrer" className="underline hover:text-primary" title={chrome.i18n.getMessage("photo_by", "Photo by")}>
							{chrome.i18n.getMessage("photo_by", "Photo by")}
						</a>
						<a href={credit.authorUrl} target="_blank" rel="noreferrer" className="underline hover:text-primary" title={chrome.i18n.getMessage("author")}>
							{credit.author}
						</a>
						<span>{chrome.i18n.getMessage("on", "on")}</span>
						<a href={credit.unsplashUrl} target="_blank" rel="noreferrer" className="underline hover:text-primary" title={chrome.i18n.getMessage("unsplash")}>
							Unsplash
						</a>
					</p>
				</div>
			)}
		</div>
	);
};

export default BackgroundImage;
